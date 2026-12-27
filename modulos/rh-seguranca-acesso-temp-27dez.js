/* Link de acesso temporário (27/12/2026, item 13).
   Quando a pessoa do RH perdeu o acesso ao e-mail da verificação em duas etapas, a equipe NEXUM pede e a
   proprietária aprova um link de uso único que vale 1 hora (Painel do Dono > Sessões e acessos).
   Quem abre o link entra com o e-mail e a senha de sempre; o servidor do Nexum Pay confere o link e libera
   só aquela entrada (grava ok2 = hora deste login, como o código do e-mail faz). O link sai da barra de
   endereço assim que a página abre e fica só nesta aba. Precisa do servidor do Nexum Pay do pacote v18.
   Voltar: tirar a linha <script src="modulos/rh-seguranca-acesso-temp-27dez.js">. */
(function () {
  'use strict';
  if (window.__nxAcTemp27 || typeof FB === 'undefined' || typeof FB_ON === 'undefined' || !FB_ON || typeof fbEntrarRH !== 'function') return;
  window.__nxAcTemp27 = true;
  const CH = 'nx:acessoTemp';
  const ico = (n) => (typeof nxIco === 'function' ? nxIco(n) : '');
  // 1) guarda o código e limpa a barra de endereço (não fica no histórico nem em print)
  try {
    const u = new URL(location.href), c = u.searchParams.get('acessoTemp');
    if (c) {
      sessionStorage.setItem(CH, JSON.stringify({ c: c.slice(0, 120), em: Date.now() }));
      u.searchParams.delete('acessoTemp');
      history.replaceState(null, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + u.hash);
    }
  } catch (e) { /* segue */ }
  const ler = () => { try { const x = JSON.parse(sessionStorage.getItem(CH) || 'null'); return x && x.c && Date.now() - x.em < 3 * 3600e3 ? x.c : ''; } catch (e) { return ''; } };
  const apagar = () => { try { sessionStorage.removeItem(CH); } catch (e) { /* segue */ } };

  let faixa = null;
  function mostrar(txt, ruim) {
    if (faixa) faixa.remove();
    faixa = document.createElement('div'); faixa.setAttribute('role', ruim ? 'alert' : 'status');
    faixa.style.cssText = `position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99999;display:flex;gap:10px;align-items:flex-start;max-width:min(560px,92vw);padding:12px 16px;border-radius:12px;font:14px/1.45 Arial,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.18);background:${ruim ? '#FDECEF' : '#EAF0FD'};color:${ruim ? '#7A1426' : '#0E1A4A'}`;
    faixa.innerHTML = `<span style="flex:none;display:flex">${ico(ruim ? 'alerta' : 'escudo')}</span><span style="flex:1"></span><button type="button" aria-label="Fechar" style="background:none;border:0;font-size:18px;line-height:1;cursor:pointer;color:inherit">×</button>`;
    faixa.children[1].textContent = txt;
    faixa.querySelector('button').onclick = () => { faixa.remove(); faixa = null; };
    document.body.appendChild(faixa);
  }
  if (ler() && !(FB.auth && FB.auth.currentUser)) setTimeout(() => mostrar('Você abriu um link de acesso temporário da NEXUM. Entre com o seu e-mail e a sua senha: desta vez o código do e-mail não será pedido.'), 600);

  let payUrl = '';
  async function urlPay() {
    if (payUrl) return payUrl;
    try { const x = await FB.db.doc('plataforma/publico').get(); payUrl = String((x.exists && x.data().payUrl) || '').replace(/\/+$/, ''); } catch (e) { /* segue */ }
    if (!payUrl) { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(); payUrl = String(j.api || '').replace(/\/+$/, ''); } catch (e) { /* segue */ } }
    return payUrl || 'https://nexumpay.wevellenerrera21.workers.dev';
  }
  async function usar(u, codigo) {
    const tok = await u.getIdToken();
    let r; try { r = await fetch((await urlPay()) + '/api/rh/acessoTemp', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ codigo }) }); }
    catch (e) { throw new Error('Sem conexão para conferir o link. Confira a internet e abra o link de novo.'); }
    let j = {}; try { j = await r.json(); } catch (e) { /* sem corpo */ }
    if (r.status === 404) throw new Error('O link de acesso temporário ainda não funciona. Fale com o suporte NEXUM.');
    if (!r.ok) throw new Error(j.erro || 'Não foi possível conferir o link.');
    return j;
  }

  // 2) depois da senha, antes da tela do código: usa o link uma vez
  let usando = false;
  async function aplicar(u, codigo) {
    // devolve true se liberou a entrada
    usando = true; apagar();
    try {
      const p = await FB.db.doc(`users/${u.uid}`).get();
      const d = p.exists ? p.data() : {};
      if (d.tipo !== 'rh' || d.exige2 !== true) { if (faixa) { faixa.remove(); faixa = null; } return false; }
      await usar(u, codigo);
      if (faixa) { faixa.remove(); faixa = null; }
      setTimeout(() => { try { if (typeof toast === 'function') toast('Entrada liberada pelo acesso temporário. Nas próximas vezes o código do e-mail volta a ser pedido.'); } catch (e) { /* segue */ } }, 1500);
      return true;
    } catch (e) {
      setTimeout(() => mostrar((e && e.message) || 'Não foi possível usar o link.', true), 300);
      return false;
    } finally { usando = false; }
  }
  // login que já estava aberto e parado na tela do código quando o link foi aberto
  async function jaAberto() {
    const u = FB.auth && FB.auth.currentUser, codigo = ler();
    if (!u || !codigo || usando) return;
    if (!document.getElementById('sg-env')) return;
    if (await aplicar(u, codigo)) location.reload();
  }
  [1200, 3000, 6000].forEach((t) => setTimeout(jaAberto, t));
  const entrarAntes = fbEntrarRH;
  fbEntrarRH = async function (u) {
    const codigo = ler();
    if (codigo && u && !usando) await aplicar(u, codigo);
    return entrarAntes.apply(this, arguments);
  };
})();
