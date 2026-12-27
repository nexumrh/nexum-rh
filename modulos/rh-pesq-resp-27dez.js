/* =====================================================================
   NEXUM RH: respostas das pesquisas (clima, eNPS, termômetro) em pesqResp — 27/12/2026.
   Antes as respostas ficavam dentro da pesquisa (pesq), que todo funcionário consegue ler.
   Com as regras COLAR-TUDO-27-dez-v18 (regrasVersao 2026-12-27b):
   - o Portal grava cada resposta em pesqResp (só o RH lê);
   - quando o admin ou o perfil rh abre o sistema, as respostas antigas são copiadas para pesqResp
     (ids m_<pesquisa>_<n>, repetir não duplica) e saem de dentro das pesquisas;
   - as telas continuam lendo p.respostas: aqui ela vira uma propriedade que não é gravada no banco
     (não enumerável), montada a partir de pesqResp.
   Sem as regras v18, nada muda. A NR-1 não muda (já usava psiResp).
   Voltar: tirar a linha <script src="modulos/rh-pesq-resp-27dez.js"> do index.html e do src/rh/index.modelo.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rhPesqResp27) return;
  window.__rhPesqResp27 = true;
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { } };
  const fbOk = () => typeof FB_ON !== 'undefined' && FB_ON && window.FB && FB.db && FB.tid;
  const papel = (...r) => { try { return typeof can === 'function' && can(...r); } catch (e) { return false; } };
  let tid = null, regrasP = null, unsub = null, ver = 0, migrado = false, migrando = false;
  const R = new Map(); // pesq -> [respostas]
  const regrasOk = () => regrasP || (regrasP = FB.db.doc('regrasVersao/2026-12-27b').get().then(() => true, () => { regrasP = null; return false; }));

  const resp = d => { const o = { notas: Array.isArray(d.notas) ? d.notas : [], comentario: d.comentario || '' }; if (d.loja) o.loja = d.loja; return o; };
  const legado = p => { const ds = Object.getOwnPropertyDescriptor(p, 'respostas'); return !!(ds && ds.enumerable && Array.isArray(ds.value) && ds.value.length); };

  function aplicar() {
    const L = (window.S && S.data && S.data.pesq) || [];
    L.forEach(p => {
      if (!p || p.tipo === 'nr1' || p.__pr27 === ver) return;
      if (legado(p) && !migrado) return; // ainda não copiada: deixa como está para não perder nada ao salvar
      Object.defineProperty(p, 'respostas', { value: (R.get(String(p.id)) || []).slice(), writable: true, enumerable: false, configurable: true });
      Object.defineProperty(p, '__pr27', { value: ver, writable: true, enumerable: false, configurable: true });
    });
  }

  async function migrar() {
    if (migrando || migrado) return;
    if (!(papel('admin', 'rh') && (typeof podeEditar !== 'function' || podeEditar()))) return;
    const L = ((S.data && S.data.pesq) || []).filter(p => p && p.tipo !== 'nr1' && legado(p));
    if (!L.length) { migrado = true; return; }
    migrando = true;
    try {
      const ops = [];
      L.forEach(p => p.respostas.forEach((r, i) => { const id = `m_${p.id}_${i}`; const d = { id, pesq: String(p.id), ...resp(r || {}) }; ops.push([id, d]); }));
      for (let i = 0; i < ops.length; i += 400) {
        const b = FB.db.batch();
        ops.slice(i, i + 400).forEach(([id, d]) => b.set(FB.col('pesqResp').doc(id), d));
        await b.commit();
      }
      ops.forEach(([, d]) => { const k = d.pesq, a = R.get(k) || []; if (!a.some(x => x.__id === d.id)) { const o = resp(d); Object.defineProperty(o, '__id', { value: d.id }); a.push(o); } R.set(k, a); });
      migrado = true; ver++;
      aplicar();
      save('pesq'); // grava as pesquisas sem as respostas dentro
      try { audit(`Respostas de ${L.length} pesquisa(s) movidas para fora da pesquisa (só o RH lê)`); } catch (e) { eng(e); }
    } catch (e) { eng(e); console.warn('[pesqResp] mudança', e); }
    migrando = false;
  }

  function ligar() {
    try {
      if (!fbOk() || !window.S || !S.tenant || !S.data || !S.user) return;
      if (!papel('admin', 'rh', 'gestor')) return;
      if (tid === FB.tid && unsub) { aplicar(); return; }
      if (unsub) { try { unsub(); } catch (e) { } unsub = null; }
      tid = FB.tid; R.clear(); migrado = false; ver++;
      regrasOk().then(ok => {
        if (!ok || unsub || tid !== FB.tid) return;
        let primeira = true;
        unsub = FB.col('pesqResp').onSnapshot(s => {
          R.clear();
          s.docs.forEach(d => { const x = d.data(), k = String(x.pesq || ''); if (!k) return; const o = resp(x); Object.defineProperty(o, '__id', { value: d.id }); (R.get(k) || R.set(k, []).get(k)).push(o); });
          ver++; aplicar();
          if (primeira) { primeira = false; migrar(); }
        }, e => { eng(e); try { unsub && unsub(); } catch (x) { } unsub = null; regrasP = null; });
      });
    } catch (e) { eng(e); }
  }
  setInterval(ligar, 1500); setTimeout(ligar, 500);
})();
