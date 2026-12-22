/* NEXUM RH · Resumo semanal por e-mail em Configurações > Empresa (22/12/2026)
   Toda segunda-feira, a partir das 8h, o servidor do NEXUM PAY manda ao e-mail da empresa um resumo curto: quem não bateu
   ponto na semana, documentos sem assinar, pedidos do Portal esperando resposta e o que vem na próxima semana (férias,
   experiência e aniversários). Aqui o administrador liga/desliga, escolhe até 5 e-mails, vê a prévia e manda agora.
   Rota /api/rh/resumoSemanal do NEXUM PAY, com o login do RH. Para tirar: apague a linha do script no index.html
   (e em src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof vConfig !== 'function' || typeof S === 'undefined') return;
  const ESC = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const DH = (t) => (t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
  const ICO = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  let payUrl = '';
  async function urlPay() {
    if (payUrl) return payUrl;
    try { const x = await FB.db.doc('plataforma/publico').get(); payUrl = String((x.exists && x.data().payUrl) || '').replace(/\/+$/, ''); } catch (er) { /* segue */ }
    if (!payUrl) { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(); payUrl = String(j.api || '').replace(/\/+$/, ''); } catch (er) { /* segue */ } }
    return payUrl || 'https://nexumpay.wevellenerrera21.workers.dev';
  }
  async function chamar(d) {
    if (typeof window.__rhResumoTeste === 'function') return window.__rhResumoTeste(d);
    if (typeof FB_ON === 'undefined' || !FB_ON || !FB.auth || !FB.auth.currentUser) throw new Error('Entre de novo no NEXUM RH.');
    const tok = await FB.auth.currentUser.getIdToken();
    const r = await fetch(`${await urlPay()}/api/rh/resumoSemanal`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(d || {}) });
    let j = {}; try { j = await r.json(); } catch (er) { /* sem corpo */ }
    if (!r.ok) throw new Error(r.status === 404 ? 'O servidor do NEXUM PAY ainda é a versão antiga. Peça à NEXUM para atualizar.' : (j.erro || 'O NEXUM PAY não respondeu. Tente de novo em instantes.'));
    return j;
  }
  const st = document.createElement('style');
  st.textContent = `#rs-sem .rs-top{display:flex;gap:12px;align-items:center;margin-bottom:10px}#rs-sem .rs-top span{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:#E0E7FF;color:#3730A3;flex:none}
#rs-sem .rs-sw{display:flex;gap:8px;align-items:center;font-weight:600;margin:6px 0 10px}#rs-sem .rs-bts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
#rs-sem .rs-prev{margin-top:12px;border:1px solid var(--line,#E2E8F0);border-radius:12px;padding:12px 14px;font-size:13.5px;line-height:1.55}#rs-sem .rs-prev h4{margin:10px 0 4px;font-size:12px;text-transform:uppercase;letter-spacing:.04em;opacity:.7}
#rs-sem .rs-prev ul{margin:0;padding-left:18px}#rs-sem .rs-ult{font-size:12.5px;opacity:.8;margin-top:6px}`;
  document.head.appendChild(st);

  function prev(r) {
    const s = r.resumo || {};
    return `<div class="rs-prev"><b>Prévia</b> · ${s.ativos || 0} funcionário(s) ativo(s), semana de ${ESC(String(s.de || '').split('-').reverse().join('/'))} a ${ESC(String(s.ate || '').split('-').reverse().join('/'))}
      ${(s.secoes || []).length ? s.secoes.map((x) => `<h4>${ESC(x.titulo)}</h4><ul>${x.linhas.map((l) => `<li>${ESC(l)}</li>`).join('')}</ul>`).join('') : '<p style="margin:8px 0 0">Nenhuma pendência nesta semana.</p>'}</div>`;
  }
  function desenhar(box, r, aberto) {
    const c = r.config || {}, u = c.ultimo, adm = S.user && S.user.role === 'admin';
    box.innerHTML = `<div class="rs-top"><span>${ICO}</span><div><b>Resumo semanal por e-mail</b><div class="muted" style="font-size:13px">Toda segunda-feira, a partir das 8h: quem não bateu ponto, documentos sem assinar, pedidos do Portal e o que vem na próxima semana.</div></div></div>
      <label class="rs-sw"><input type="checkbox" id="rs-lig" ${c.ligado !== false ? 'checked' : ''} ${adm ? '' : 'disabled'}> Receber o resumo semanal</label>
      <div class="fld full"><label for="rs-em">E-mails (até 5, separados por vírgula). Em branco: ${ESC(r.emailCadastro || 'e-mail do cadastro')}</label><input class="inp" id="rs-em" value="${ESC((c.emails || []).join(', '))}" ${adm ? '' : 'disabled'} placeholder="${ESC(r.emailCadastro || '')}"></div>
      ${u ? `<div class="rs-ult">Último envio: ${ESC(DH(u.em))} · ${u.ok ? 'entregue para ' + ESC((u.para || []).join(', ')) : 'não enviado (' + ESC(u.motivo || 'erro') + ')'}</div>` : ''}
      <div class="rs-bts">${adm ? '<button class="btn" id="rs-salvar">Salvar</button><button class="btn ghost" id="rs-enviar">Enviar agora</button>' : ''}<button class="btn ghost" id="rs-ver">${aberto ? 'Esconder prévia' : 'Ver prévia'}</button></div>
      <div id="rs-p">${aberto ? prev(r) : ''}</div>`;
    const t = (m) => (typeof toast === 'function' ? toast(m) : alert(m));
    const emails = () => box.querySelector('#rs-em').value.split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean);
    const ocupado = async (b, fn) => { const tx = b.textContent; b.disabled = true; b.textContent = 'Aguarde…'; try { await fn(); } catch (er) { t(er.message); b.disabled = false; b.textContent = tx; } };
    box.querySelector('#rs-ver').onclick = () => desenhar(box, r, !aberto);
    const bs = box.querySelector('#rs-salvar'); if (bs) bs.onclick = () => ocupado(bs, async () => { const n = await chamar({ acao: 'salvar', ligado: box.querySelector('#rs-lig').checked, emails: emails() }); desenhar(box, n, aberto); t(n.config.ligado ? 'Resumo semanal ligado.' : 'Resumo semanal desligado.'); });
    const be = box.querySelector('#rs-enviar'); if (be) be.onclick = () => ocupado(be, async () => { const n = await chamar({ acao: 'enviar' }); t(n.ok ? 'Resumo enviado. Confira a caixa de entrada.' : 'Não foi possível enviar agora.'); desenhar(box, await chamar({}), aberto); });
  }
  async function painel(o) {
    if (!o || o.querySelector('#rs-sem')) return;
    const box = document.createElement('section'); box.className = 'panel'; box.id = 'rs-sem'; box.style.marginTop = '14px';
    box.innerHTML = '<div class="muted">Carregando o resumo semanal…</div>';
    o.appendChild(box);
    try { desenhar(box, await chamar({}), false); } catch (er) { box.innerHTML = `<div class="rs-top"><span>${ICO}</span><div><b>Resumo semanal por e-mail</b><div class="muted" style="font-size:13px">${ESC(er.message)}</div></div></div>`; }
  }
  const vc = vConfig;
  vConfig = function (a, e) {
    const aba = e || S.cfgAba || 'empresa';
    const r = vc.apply(this, arguments);
    try { if (aba === 'empresa' && S.user && !S.user.contador && ['admin', 'rh'].includes(S.user.role)) { const o = a && a.querySelector ? a.querySelector('#cf') : null; if (o) setTimeout(() => painel(o), 0); } } catch (err) { console.warn('[NEXUM resumo semanal]', err); }
    return r;
  };
})();
