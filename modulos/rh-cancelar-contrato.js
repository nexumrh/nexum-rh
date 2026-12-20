/* NEXUM RH · Cancelar contrato em Configurações > Plano (20/12/2026)
   Só o administrador. Pergunta ao servidor do NEXUM PAY (rota /api/rh/cancelamento, com o login do RH) se há multa
   pelo prazo que falta e, com a palavra CANCELAR digitada, cancela: o NEXUM PAY cria o boleto da multa no Asaas,
   manda o termo e o boleto por e-mail, bloqueia a empresa e os logins e avisa o suporte.
   Para tirar, apague a linha do script dele no index.html (e em src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof vConfig !== 'function' || typeof S === 'undefined') return;
  const ESC = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const BRL = (v) => (typeof brl === 'function' ? brl(v) : 'R$ ' + (+v || 0).toFixed(2).replace('.', ','));
  const DT = (d) => String(d || '').slice(0, 10).split('-').reverse().join('/');
  const ICO = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/></svg>';
  const ALERTA = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/></svg>';
  let payUrl = '';
  async function urlPay() {
    if (payUrl) return payUrl;
    try { const x = await FB.db.doc('plataforma/publico').get(); payUrl = String((x.exists && x.data().payUrl) || '').replace(/\/+$/, ''); } catch (er) { /* segue */ }
    if (!payUrl) { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(); payUrl = String(j.api || '').replace(/\/+$/, ''); } catch (er) { /* segue */ } }
    return payUrl || 'https://nexumpay.wevellenerrera21.workers.dev';
  }
  async function chamar(d) {
    if (typeof window.__rhCancelTeste === 'function') return window.__rhCancelTeste(d);
    if (typeof FB_ON === 'undefined' || !FB_ON || !FB.auth || !FB.auth.currentUser) throw new Error('Entre de novo no NEXUM RH.');
    const tok = await FB.auth.currentUser.getIdToken();
    const r = await fetch(`${await urlPay()}/api/rh/cancelamento`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(d || {}) });
    let j = {}; try { j = await r.json(); } catch (er) { /* sem corpo */ }
    if (!r.ok) throw new Error(j.erro || 'O NEXUM PAY não respondeu. Tente de novo em instantes.');
    return j;
  }
  function painel(o) {
    if (!o || o.querySelector('#canc-rh')) return;
    const box = document.createElement('section');
    box.className = 'panel'; box.id = 'canc-rh'; box.style.cssText = 'border:1px solid #FECACA';
    const trial = S.tenant && S.tenant.trial;
    box.innerHTML = `<div class="row" style="gap:12px;align-items:center;flex-wrap:wrap"><span style="width:40px;height:40px;border-radius:12px;background:#FEE2E2;color:#B91C1C;display:grid;place-items:center;flex:none">${ICO}</span>
      <div style="flex:1;min-width:220px"><h2 style="margin:0">Cancelar contrato</h2><p class="hint" style="margin:2px 0 0">${trial ? 'Durante o teste grátis não há contrato para cancelar: se não contratar um plano, o acesso termina sozinho no fim do teste.' : 'Veja antes se há multa das mensalidades que faltam da fidelidade no contrato. O cancelamento encerra o acesso de todos os usuários da empresa.'}</p></div>
      ${trial ? '' : '<button type="button" class="btn ghost" id="canc-ver" style="color:#B91C1C;border-color:#FECACA">Ver como fica e cancelar</button>'}</div><div id="canc-corpo"></div>`;
    o.appendChild(box);
    const b = box.querySelector('#canc-ver'); if (b) b.onclick = () => abrir(box.querySelector('#canc-corpo'), b);
  }
  async function abrir(el, btn) {
    btn.disabled = true; el.innerHTML = '<p class="hint" style="margin:12px 0 0">Consultando o NEXUM PAY…</p>';
    let p;
    try { p = (await chamar({})).previa; } catch (e) { el.innerHTML = `<p class="hint" style="margin:12px 0 0;color:#B91C1C">${ESC(e.message)}</p>`; btn.disabled = false; return; }
    btn.style.display = 'none';
    el.innerHTML = `<div style="margin-top:14px;border:1px solid ${p.multa > 0 ? '#FECACA' : '#BBF7D0'};background:${p.multa > 0 ? '#FEF2F2' : '#F0FDF4'};border-radius:12px;padding:14px">
        <div class="row" style="justify-content:space-between;align-items:center;gap:10px"><b>${p.multa > 0 ? 'Multa por encerramento antecipado' : 'Sem multa'}</b><b style="font-size:22px;color:${p.multa > 0 ? '#B91C1C' : '#15803D'}">${p.multa > 0 ? BRL(p.multa) : 'R$ 0,00'}</b></div>
        <p class="hint" style="margin:6px 0 0">${ESC(p.explicacao)}</p></div>
      <p class="hint" style="margin:12px 0 4px">Ao confirmar:</p>
      <ul class="hint" style="margin:0 0 12px;padding-left:18px;line-height:1.7"><li>todos os logins da empresa no NEXUM RH (RH, Portal do Colaborador e celulares de ponto) e no NEXUM PAY param de entrar na hora;</li>${p.multa > 0 ? `<li>o boleto da multa chega no e-mail da empresa, com vencimento em ${DT(p.vencimentoMulta)}, e a nota fiscal chega depois do pagamento;</li>` : ''}<li>o termo de encerramento em PDF chega no mesmo e-mail;</li><li>mensalidades já vencidas continuam devidas. Para uma cópia dos dados, peça ao suporte em até 90 dias.</li></ul>
      <div style="display:flex;gap:8px;align-items:flex-start;background:#FFF7ED;border:1px solid #FED7AA;color:#9A3412;border-radius:10px;padding:10px 12px;margin-bottom:12px">${ALERTA}<span>Antes de cancelar, baixe o que precisar (holerites, espelhos de ponto, documentos). Depois do cancelamento ninguém da empresa consegue entrar.</span></div>
      <label class="lbl">Motivo (opcional)</label><input class="inp" id="canc-mot" maxlength="300" placeholder="Conte para a gente por que está saindo">
      <label class="lbl" style="margin-top:10px">Para confirmar, digite CANCELAR</label><input class="inp" id="canc-conf" autocomplete="off" placeholder="CANCELAR">
      <div class="row" style="gap:8px;margin-top:12px;justify-content:flex-end"><button type="button" class="btn ghost" id="canc-volta">Voltar</button><button type="button" class="btn" id="canc-ok" disabled style="background:#DC2626;border-color:#DC2626">Cancelar contrato</button></div>`;
    const ok = el.querySelector('#canc-ok'), conf = el.querySelector('#canc-conf');
    conf.oninput = () => (ok.disabled = conf.value.trim().toUpperCase() !== 'CANCELAR');
    el.querySelector('#canc-volta').onclick = () => { el.innerHTML = ''; btn.style.display = ''; btn.disabled = false; };
    ok.onclick = async () => {
      ok.disabled = true; ok.textContent = 'Cancelando…';
      try {
        const r = await chamar({ acao: 'cancelar', confirmacao: conf.value, motivo: el.querySelector('#canc-mot').value.trim() });
        el.innerHTML = `<div style="margin-top:14px;border:1px solid #BBF7D0;background:#F0FDF4;border-radius:12px;padding:14px"><b>Contrato cancelado.</b><p class="hint" style="margin:6px 0 0">O termo de encerramento${r.multa > 0 ? ' e o boleto da multa' : ''} foram enviados para o e-mail da empresa. O acesso termina agora.</p>${r.fatura && r.fatura.invoiceUrl ? `<p style="margin:10px 0 0"><a class="btn" href="${ESC(r.fatura.invoiceUrl)}" target="_blank" rel="noopener">Pagar a multa</a></p>` : ''}</div>`;
        setTimeout(() => { try { if (typeof FB !== 'undefined' && FB.auth) FB.auth.signOut(); } catch (e) { /* segue */ } location.reload(); }, 15000);
      } catch (e) { toast(e.message, true); ok.disabled = false; ok.textContent = 'Cancelar contrato'; }
    };
  }
  const vc = vConfig;
  vConfig = function (a, e) {
    const r = vc.apply(this, arguments);
    try { if ((e || S.cfgAba) === 'plano' && S.user && S.user.role === 'admin' && !S.user.contador) { const o = a && a.querySelector ? a.querySelector('#cf') : null; if (o) setTimeout(() => painel(o), 0); } } catch (err) { console.warn('[NEXUM cancelar contrato]', err); }
    return r;
  };
})();
