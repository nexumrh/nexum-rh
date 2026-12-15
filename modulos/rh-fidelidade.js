/* NEXUM RH · Plano Fidelidade em Configurações > Plano (15/12/2026)
   Mostra os preços com desconto (12 meses) e leva o administrador ao NEXUM PAY já com o plano escolhido.
   A adesão, o contrato e o desconto na mensalidade acontecem no NEXUM PAY (o contrato vai em PDF por e-mail).
   Preços: os do servidor do NEXUM PAY (Painel do Dono > Plano Fidelidade); sem servidor, os padrões 89/269/449. */
(function () {
  'use strict';
  if (typeof vConfig !== 'function' || typeof S === 'undefined') return;
  const ESC = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const BRL = (v) => (typeof brl === 'function' ? brl(v) : 'R$ ' + (+v || 0).toFixed(2).replace('.', ','));
  const DT = (d) => String(d || '').slice(0, 10).split('-').reverse().join('/');
  const PAY = 'https://pay.nexumdp.com.br/';
  const PADRAO = { meses: 12, planos: [{ k: 'essencial', nome: 'Ponto Essencial', limite: 10, cheio: 99, fiel: 89 }, { k: 'profissional', nome: 'Profissional', limite: 50, cheio: 299, fiel: 269 }, { k: 'empresa', nome: 'Empresa', limite: 99999, cheio: 499, fiel: 449 }] };
  const ICO = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.6 5 2.6-1.5-7"/></svg>';
  let cache = null;
  async function precos() {
    if (cache) return cache;
    try {
      const pub = await (await fetch('https://firestore.googleapis.com/v1/projects/nexum-30044/databases/(default)/documents/plataforma/publico?key=AIzaSyDdcLJdO2qnmiGsR1EsKFu-uJfs4FRNvA4')).json();
      const url = String(pub.fields?.payUrl?.stringValue || '').replace(/\/+$/, '');
      if (url) { const r = await fetch(url + '/api/fidelidadePrecos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"origem":"NEXUM_RH"}' }); if (r.ok) { const j = await r.json(); if (j.disponivel === false) return (cache = { fora: true }); if (j.planos?.length) return (cache = j); } }
    } catch (e) { }
    return (cache = PADRAO);
  }
  async function painel(o) {
    if (!o || o.querySelector('#fid-rh')) return;
    const f = S.tenant && S.tenant.fidelidade, hj = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10), box = document.createElement('section');
    box.className = 'panel'; box.id = 'fid-rh'; box.style.cssText = 'border:1.5px solid #86EFAC;background:linear-gradient(135deg,#F0FDF4,#fff)';
    if (f && !f.encerradaEm && f.fim >= hj) {
      box.innerHTML = `<div class="row" style="gap:12px;align-items:center"><span style="width:44px;height:44px;border-radius:12px;background:#DCFCE7;color:#15803D;display:grid;place-items:center;flex:none">${ICO}</span><div style="flex:1"><h2 style="margin:0">Plano Fidelidade ativo</h2><p class="hint" style="margin:2px 0 0">Mensalidade de ${BRL(f.mensal)} (sem fidelidade seria ${BRL(f.cheio)}) até ${DT(f.fim)}. O contrato assinado foi enviado por e-mail.</p></div></div>`;
      o.prepend(box); return;
    }
    const p = await precos(); if (p.fora || !o.isConnected) return;
    const adm = typeof can !== 'function' || can('admin'), atual = S.tenant && S.tenant.plano;
    box.innerHTML = `<div class="row" style="gap:12px;align-items:center;margin-bottom:12px"><span style="width:44px;height:44px;border-radius:12px;background:#DCFCE7;color:#15803D;display:grid;place-items:center;flex:none">${ICO}</span><div style="flex:1;min-width:220px"><h2 style="margin:0">Plano Fidelidade: pague menos por mês</h2><p class="hint" style="margin:2px 0 0">Fique ${p.meses} meses com o NEXUM RH e a mensalidade já vem com desconto. Depois volta ao preço normal sozinha. Se sair antes, a multa é só o desconto que faltaria até o fim.</p></div></div>
      <div class="tbl-wrap"><table><thead><tr><th>Plano</th><th class="n">Sem fidelidade</th><th class="n">Com fidelidade</th><th class="n">Economia em ${p.meses} meses</th><th></th></tr></thead><tbody>
      ${p.planos.map((x) => `<tr><td><b>${ESC(x.nome)}</b>${x.k === atual ? ' <span class="pill">Atual</span>' : ''}</td><td class="n"><s class="hint">${BRL(x.cheio)}</s></td><td class="n"><b style="color:#15803D">${BRL(x.fiel)}</b>/mês</td><td class="n">${BRL((x.cheio - x.fiel) * p.meses)}</td><td class="n">${adm ? `<a class="btn sm" href="${PAY}?fidelidade=1&plano=${encodeURIComponent(x.k)}" target="_blank" rel="noopener">Escolher</a>` : ''}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="hint" style="margin:10px 0 0">${adm ? 'Ao escolher, o NEXUM PAY abre com o plano e o desconto. Entre com a matrícula da empresa, assine o contrato e a mensalidade já muda. O contrato chega em PDF no e-mail da empresa.' : 'Só o administrador da empresa pode aderir ao Plano Fidelidade.'}</p>`;
    o.prepend(box);
  }
  const vc = vConfig;
  vConfig = function (a, e) {
    const r = vc.apply(this, arguments);
    try { if ((e || S.cfgAba) === 'plano' && !(S.user && S.user.contador)) { const o = a && a.querySelector ? a.querySelector('#cf') : null; if (o) painel(o); } } catch (err) { console.warn('[NEXUM fidelidade]', err); }
    return r;
  };
})();
