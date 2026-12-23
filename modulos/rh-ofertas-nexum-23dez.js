/* =====================================================================
   NEXUM RH: ofertas da NEXUM nos Avisos (23/12/2026, pedido da Wevellen).
   A equipe da NEXUM manda pelo CRM uma oferta para a empresa (Plano
   Fidelidade, upgrade de plano ou proposta com link). Ela chega no sino de
   Avisos do administrador, com o cartão de aviso, e abre numa janela com o
   resumo e o botão para ver a oferta (NEXUM PAY ou proposta online).
   Lê tenants/{empresa}/ofertasNexum (status enviada, ainda na validade) e
   grava só a data em que o administrador viu (vistoRhEm).
   Voltar: tirar a linha <script src="modulos/rh-ofertas-nexum-23dez.js">.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rhOf23) return;
  window.__rhOf23 = true;
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { } };
  const tx = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const real = v => 'R$ ' + (+v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const hoje = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const dataBR = s => { try { return new Date(String(s).slice(0, 10) + 'T12:00:00').toLocaleDateString('pt-BR'); } catch (e) { return s; } };
  const NOMES = { essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial' };
  const TIPO = { fidelidade: 'Plano Fidelidade', upgrade: 'Upgrade de plano', proposta: 'Proposta' };
  // só abre links da própria NEXUM (NEXUM PAY e proposta online)
  const linkOk = u => /^https:\/\/(pay|vendas|rh)\.nexumdp\.com\.br\//.test(String(u || ''));
  let lig = false, L = [];
  function ligar() {
    try {
      if (lig || typeof FB_ON === 'undefined' || !FB_ON || !FB.tid || !window.S || !S.user || S.user.role !== 'admin') return;
      lig = true;
      FB.db.collection(`tenants/${FB.tid}/ofertasNexum`).where('status', '==', 'enviada').onSnapshot(s => receber(s.docs.map(d => ({ id: d.id, ...d.data() }))), () => { lig = false; });
    } catch (e) { lig = false; eng(e); }
  }
  function receber(lista) {
    L = lista.filter(o => o && o.status === 'enviada' && !(o.canais && o.canais.rh === false) && (!o.validade || o.validade >= hoje()));
    L.forEach(o => { try { notificar({ id: 'of_' + o.id, tipo: 'nexum', titulo: 'Oferta da NEXUM: ' + (o.titulo || TIPO[o.tipo] || ''), texto: String(o.texto || '').slice(0, 200), rota: 'oferta:' + o.id, botao: 'Ver a oferta' }); } catch (e) { eng(e); } });
  }
  setInterval(ligar, 4000); setTimeout(ligar, 1500);
  if (typeof notifAcao === 'function') {
    const _na = notifAcao;
    notifAcao = function (a) { if (a && /^oferta:/.test(String(a.rota || ''))) return abrir(String(a.rota).slice(7)); return _na.apply(this, arguments); };
  }
  function abrir(id) {
    const o = L.find(x => x.id === id);
    if (!o) { try { toast('Esta oferta não está mais disponível.'); } catch (e) { eng(e); } return; }
    const kv = [o.plano ? ['Plano', NOMES[o.plano] || o.plano] : null, o.cheio && o.cheio > o.mensal ? ['De', real(o.cheio)] : null, o.mensal ? ['Mensalidade', real(o.mensal)] : null, o.meses > 1 ? [o.tipo === 'fidelidade' ? 'Permanência' : 'Período', o.meses + ' meses'] : null, o.meses > 1 && o.tipo !== 'fidelidade' && o.total ? ['Total', real(o.total)] : null, o.validade ? ['Vale até', dataBR(o.validade)] : null].filter(Boolean);
    modal('Oferta da NEXUM', `<div style="display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:12px;background:linear-gradient(135deg,#0A1733,#16306B);color:#fff;margin-bottom:14px"><div style="width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.1);color:#E9CF7A;flex:none"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg></div><div><b style="display:block">${tx(o.titulo || TIPO[o.tipo] || 'Oferta')}</b><span style="font-size:12.5px;opacity:.8">${tx(TIPO[o.tipo] || 'Oferta')} · enviada em ${new Date(o.criadoEm).toLocaleDateString('pt-BR')}</span></div></div>
      ${kv.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-bottom:14px">${kv.map(([k, v]) => `<div style="border:1px solid var(--line,#E2E1EC);border-radius:12px;padding:8px 12px"><span style="display:block;font-size:11.5px;color:var(--mut,#696784)">${tx(k)}</span><b>${tx(v)}</b></div>`).join('')}</div>` : ''}
      <p style="white-space:pre-wrap;margin:0;line-height:1.55">${tx(o.texto || '')}</p>`,
      { foot: `<button class="btn sec" data-close>Agora não</button>${linkOk(o.link) ? `<a class="btn" style="text-decoration:none" href="${tx(o.link)}" target="_blank" rel="noopener" id="of-ver">${o.tipo === 'fidelidade' ? 'Escolher no NEXUM PAY' : 'Ver a proposta'}</a>` : ''}` });
    if (!o.vistoRhEm && typeof FB_ON !== 'undefined' && FB_ON) FB.db.doc(`tenants/${FB.tid}/ofertasNexum/${o.id}`).update({ vistoRhEm: new Date().toISOString() }).then(() => { o.vistoRhEm = 1; }).catch(eng);
  }
  window.rhOfertasNexum = { lista: () => L.slice(), receber, abrir };
})();
