/* NEXUM RH - "Entrar como o cliente": a proprietária da NEXUM abre a empresa de um cliente só para ver (lista 2, 14/12).
   Só leitura: nada é gravado. A entrada fica registrada no histórico da empresa e no histórico da equipe da NEXUM. */
(function () {
  'use strict';
  const CH = 'nx:vercomo';
  try { const q = new URLSearchParams(location.search).get('vercomo'); if (q && /^[A-Za-z0-9_-]{3,60}$/.test(q)) { sessionStorage.setItem(CH, q); history.replaceState(null, '', location.pathname + location.hash); } } catch (e) { }
  const alvo = () => { try { return sessionStorage.getItem(CH) || ''; } catch (e) { return ''; } };
  window.NX_VERCOMO = false;
  let avisado = 0;
  function bloquear() {
    if (window.__nxSoLeitura) return; window.__nxSoLeitura = true;
    const fs = window.firebase && firebase.firestore; if (!fs) return;
    const nao = function () { if (Date.now() - avisado > 4000) { avisado = Date.now(); try { toast('Modo só leitura: nada é salvo enquanto o suporte da NEXUM está vendo esta empresa.', true); } catch (e) { } } const er = new Error('Modo só leitura do suporte da NEXUM.'); er.code = 'nx/so-leitura'; return Promise.reject(er); };
    [[fs.DocumentReference, ['set', 'update', 'delete']], [fs.CollectionReference, ['add']], [fs.WriteBatch, ['commit']], [fs.Firestore, ['runTransaction']]].forEach(([K, ms]) => { if (K && K.prototype) ms.forEach((m) => { if (typeof K.prototype[m] === 'function') K.prototype[m] = nao; }); });
    if (typeof window.nxApi === 'function') window.nxApi = nao;
  }
  async function souDono() { try { await FB.db.doc('plataforma/ia').get(); return true; } catch (e) { return false; } }
  async function entrarVendo(u, tid) {
    if (!(await souDono())) { sessionStorage.removeItem(CH); toast('Este acesso é só da proprietária da NEXUM.', true); return false; }
    const td = await FB.db.doc(`tenants/${tid}`).get();
    if (!td.exists) { sessionStorage.removeItem(CH); toast('Esta empresa não existe mais.', true); return true; }
    const s = FB.tenant(td); await FB.abrir(s.id, COLS);
    const quando = new Date().toISOString(), nome = 'Suporte da NEXUM';
    const reg = { id: 'vc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), em: quando, por: nome, acao: 'O suporte da NEXUM entrou para ver os dados da empresa, só para leitura. Nada foi alterado.' };
    try { await FB.col('audit').doc(reg.id).set(FB.enc(reg)); FB.cache.audit = [reg, ...(FB.cache.audit || [])]; } catch (e) { toast('Não foi possível registrar a entrada no histórico da empresa, então o acesso não foi aberto.', true); sessionStorage.removeItem(CH); return true; }
    try { await FB.db.collection('logEquipe').add({ uid: u.uid, email: u.email || '', nome: 'Proprietária', papel: 'dono', acao: 'vercomo', txt: `Entrou como o cliente (só leitura): ${String(s.nome || tid).slice(0, 200)}`, tid, em: quando }); } catch (e) { }
    bloquear(); window.NX_VERCOMO = true;
    entrar(s, { id: u.uid, nome, email: u.email || '', role: 'leitura', ativo: true, contador: true, suporteNx: true });
    const b = document.getElementById('vc-bar'); if (b) b.remove();
    document.body.insertAdjacentHTML('beforeend', `<div id="vc-bar" role="status"><span>${nxIcoVc()}Suporte da NEXUM vendo <b>${esc(s.nome || tid)}</b> · somente leitura, nada é salvo · a entrada ficou no histórico da empresa</span><button class="btn sm" id="vc-sair">Sair</button></div>`);
    document.getElementById('vc-sair').onclick = () => { try { sessionStorage.removeItem(CH); } catch (e) { } document.getElementById('vc-bar').remove(); try { sair(); } catch (e) { location.reload(); } setTimeout(() => location.reload(), 300); };
    return true;
  }
  const nxIcoVc = () => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  document.head.insertAdjacentHTML('beforeend', '<style>#vc-bar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;display:flex;gap:12px;align-items:center;background:#7A2E00;color:#fff;padding:10px 14px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);font-size:14px;max-width:calc(100vw - 24px)}#vc-bar .btn{background:#fff;color:#7A2E00;border:0}</style>');
  if (typeof fbEntrarRH === 'function') {
    const _f = fbEntrarRH;
    fbEntrarRH = async function (u) {
      const tid = alvo();
      if (tid && u && typeof FB !== 'undefined' && FB && FB.db) { try { if (await entrarVendo(u, tid)) return; } catch (e) { console.warn('[NEXUM] entrar como o cliente', e); try { sessionStorage.removeItem(CH); } catch (x) { } toast('Não foi possível abrir a empresa: ' + (e.code || e.message), true); return; } }
      return _f.apply(this, arguments);
    };
  }
})();
