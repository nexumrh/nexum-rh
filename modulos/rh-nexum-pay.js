/* NEXUM PAY no NEXUM RH: quando a NEXUM libera o Nexum Pay da empresa, chega um aviso (avisosPlataforma com
   nexumPay: true e soAdmin: true). O aviso não guarda a senha: a janela ganha o botão "Ver matrícula e senha", que
   pergunta ao servidor do Nexum Pay (rota /api/rh/acessoPay, com o login do RH). O servidor só responde para o
   administrador ativo da própria empresa. Quem não é administrador nem vê o aviso. */
(function () {
  'use strict';
  if (typeof AvisosDB === 'undefined' || typeof avisoJanela !== 'function') return;
  const ehAdmin = () => !!(S.user && S.user.role === 'admin' && !S.user.contador);
  const ICO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/></svg>';
  const COPIAR = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
  document.head.insertAdjacentHTML('beforeend', '<style id="np-rh-css">.np-rh{margin-top:14px;border:1px solid #DCE6FA;background:#F3F7FF;border-radius:12px;padding:14px}.np-rh .np-l{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px dashed #D5DEF2}.np-rh .np-l:last-of-type{border-bottom:0}.np-rh small{color:#5A6680;font-size:12px}.np-rh b{font-size:17px;letter-spacing:.03em}.np-rh .np-c{border:1px solid #C9D5EA;background:#fff;border-radius:8px;padding:5px 8px;cursor:pointer;display:inline-flex;align-items:center;gap:5px;font:inherit;font-size:12.5px;color:#1F3B7A}.np-rh .np-h{font-size:12.5px;color:#5A6680;margin:8px 0 0}#np-fx{position:fixed;left:20px;z-index:850;display:flex;align-items:center;gap:8px;background:#fff;color:#14203D;border:1px solid #1663F055;border-left:4px solid #1663F0;border-radius:10px;padding:10px 14px;font:inherit;font-size:13.5px;box-shadow:0 8px 24px rgba(11,30,74,.18);cursor:pointer;max-width:340px;text-align:left}</style>');

  // quem não é administrador não recebe os avisos do Nexum Pay
  const listaOriginal = AvisosDB.lista;
  AvisosDB.lista = async function () {
    const l = await listaOriginal.apply(this, arguments);
    return ehAdmin() ? l : l.filter((a) => !(a && a.soAdmin));
  };

  let payUrl = '';
  async function urlPay() {
    if (payUrl) return payUrl;
    try { const x = await FB.db.doc('plataforma/publico').get(); payUrl = String((x.exists && x.data().payUrl) || '').replace(/\/+$/, ''); } catch (er) { /* segue */ }
    if (!payUrl) { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(); payUrl = String(j.api || '').replace(/\/+$/, ''); } catch (er) { /* segue */ } }
    return payUrl || 'https://nexumpay.wevellenerrera21.workers.dev';
  }
  async function buscarAcesso() {
    if (typeof FB_ON === 'undefined' || !FB_ON || !FB.auth || !FB.auth.currentUser) throw new Error('Entre de novo no NEXUM RH.');
    const tok = await FB.auth.currentUser.getIdToken();
    const r = await fetch(`${await urlPay()}/api/rh/acessoPay`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: '{}' });
    let j = {}; try { j = await r.json(); } catch (er) { /* sem corpo */ }
    if (!r.ok) throw new Error(j.erro || 'O Nexum Pay não respondeu. Tente de novo em instantes.');
    return j;
  }
  const dia = (ms) => { const d = new Date(ms); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR'); };

  function mostrar(box, j) {
    if (!j.liberado) { box.innerHTML = `<p class="np-h" style="margin:0">${esc(j.mensagem || 'O acesso ao Nexum Pay ainda não foi liberado para a sua empresa.')}</p>`; return; }
    const linha = (rot, val, id) => `<div class="np-l"><span><small>${rot}</small><br><b>${esc(val)}</b></span>${id ? `<button type="button" class="np-c" data-np="${id}">${COPIAR} Copiar</button>` : ''}</div>`;
    box.innerHTML = linha('Matrícula', j.matricula, 'm') + (j.senha ? linha('Senha de primeiro acesso', j.senha, 's') : '')
      + `<p class="np-h">${j.senha ? `Vale até ${esc(dia(j.validade))} e só para o primeiro acesso: o Nexum Pay pede para criar a senha definitiva logo em seguida. Guarde com cuidado e não compartilhe.` : esc(j.mensagem || '')}</p>`
      + (j.link ? `<p class="np-h"><a href="${esc(j.link)}" target="_blank" rel="noopener">Abrir o Nexum Pay</a></p>` : '');
    box.querySelectorAll('[data-np]').forEach((b) => (b.onclick = async () => {
      const v = b.dataset.np === 'm' ? j.matricula : j.senha;
      try { await navigator.clipboard.writeText(v); toast('Copiado.'); } catch (er) { toast(v); }
    }));
  }

  const janelaOriginal = avisoJanela;
  avisoJanela = function (a) {
    const jaTinha = !!document.getElementById('av-mod');
    const r = janelaOriginal.apply(this, arguments);
    const m = document.getElementById('av-mod');
    if (jaTinha || !m || !a || !a.nexumPay) return r;
    const txt = m.querySelector('[style*="pre-wrap"]'); if (!txt) return r;
    const box = document.createElement('div'); box.className = 'np-rh';
    if (!ehAdmin()) { box.innerHTML = '<p class="np-h" style="margin:0">A matrícula e a senha aparecem só para o administrador da empresa.</p>'; txt.insertAdjacentElement('afterend', box); return r; }
    box.innerHTML = `<button type="button" class="btn" id="np-ver" style="display:inline-flex;align-items:center;gap:8px">${ICO} Ver matrícula e senha</button>`;
    txt.insertAdjacentElement('afterend', box);
    box.querySelector('#np-ver').onclick = async (ev) => {
      const b = ev.currentTarget; b.disabled = true; b.textContent = 'Buscando…';
      try { mostrar(box, await buscarAcesso()); } catch (er) { box.innerHTML = `<p class="np-h" style="margin:0;color:#C62D46">${esc(er.message)}</p>`; }
    };
    return r;
  };

  // lembrete fixo para o administrador enquanto o aviso do Nexum Pay valer (para ver a senha de novo depois da ciência)
  if (typeof avisoLembrete === 'function') {
    const lembreteOriginal = avisoLembrete;
    avisoLembrete = function () {
      const r = lembreteOriginal.apply(this, arguments);
      try {
        const velho = document.getElementById('np-fx'); if (velho) velho.remove();
        const av = ehAdmin() && (S.avisosAtivos || []).find((x) => x && x.nexumPay);
        if (av) {
          document.body.insertAdjacentHTML('beforeend', `<button id="np-fx" type="button" style="bottom:${document.getElementById('av-fx') ? 72 : 20}px">${ICO}<span><b>NEXUM PAY</b> liberado: ver acesso</span></button>`);
          document.getElementById('np-fx').onclick = () => avisoJanela(av, false);
        }
      } catch (er) { /* segue sem lembrete */ }
      return r;
    };
  }
})();
