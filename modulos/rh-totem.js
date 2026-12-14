/* Totem separado (14/12): o tablet da loja abre rh.nexumdp.com.br/totem.html, entra com o login do RH uma vez
   e fica só na tela do ponto. Para sair do totem, pede a senha de saída que o RH cria em Ponto > Tablet só de ponto.
   O reconhecimento facial é o mesmo do modo totem (função modoTotem), sem nenhuma mudança. */
(function () {
  'use strict';
  if (typeof modoTotem !== 'function' || typeof renderApp !== 'function') return;
  const CHAVE = 'nx_totem_tablet';
  const ico = (n) => (typeof nxIco === 'function' ? nxIco(n) : '');
  const cfg = () => (typeof nxCfg === 'function' ? nxCfg() : {});
  const ligado = () => { try { return localStorage.getItem(CHAVE) === '1'; } catch (x) { return false; } };
  const ligar = (v) => { try { v ? localStorage.setItem(CHAVE, '1') : localStorage.removeItem(CHAVE); } catch (x) { /* sem armazenamento */ } };
  try { if (/[?&]totem=1\b/.test(location.search)) ligar(true); } catch (x) { /* segue */ }

  async function hash(pin) {
    const t = new TextEncoder().encode('nx-totem:' + pin);
    const b = await crypto.subtle.digest('SHA-256', t);
    return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
  }

  // Na tela de login do tablet: aviso de que este aparelho é o totem.
  const ra = typeof renderAuth === 'function' ? renderAuth : null;
  if (ra) {
    renderAuth = function () {
      const r = ra.apply(this, arguments);
      try {
        if (ligado() && !document.getElementById('tt-tab-av')) {
          const d = document.createElement('div');
          d.id = 'tt-tab-av';
          d.setAttribute('role', 'status');
          d.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:60;background:#0E1A3A;color:#fff;border-radius:12px;padding:10px 16px;font-size:14px;max-width:92vw;box-shadow:0 6px 24px rgba(0,0,0,.25);display:flex;gap:10px;align-items:center';
          d.innerHTML = `${ico('relogio')}<span>Tablet de ponto: entre com o login do RH da loja. Depois disso, só a tela do ponto fica aberta.</span>`;
          document.body.appendChild(d);
        }
      } catch (x) { /* segue */ }
      return r;
    };
  }

  // Se o totem não abrir (por exemplo, nenhum rosto aprovado ainda), o tablet mostra uma tela de espera
  // por cima do RH, para ninguém mexer no sistema por ali.
  async function abrir() {
    const w = document.getElementById('tt-espera'); if (w) w.remove();
    if (!ligado() || document.querySelector('.totem')) return;
    try { await modoTotem(); } catch (x) { /* mostra a espera */ }
    setTimeout(() => { if (ligado() && !document.querySelector('.totem')) espera(); }, 400);
  }
  function espera() {
    if (document.getElementById('tt-espera')) return;
    const d = document.createElement('div');
    d.id = 'tt-espera'; d.className = 'totem';
    d.innerHTML = `<div class="totem-top"><div class="totem-h">Ponto</div><span class="sp"></span><button class="btn sec sm" id="tt-sair">Sair do totem</button></div>
<div class="totem-body"><div class="totem-msg" role="status">O ponto ainda não pode abrir neste tablet. O RH precisa aprovar os rostos em Ponto Biométrico &gt; Biometria.</div>
<button class="btn" id="tt-de-novo">Tentar de novo</button></div>`;
    document.body.appendChild(d);
    d.querySelector('#tt-de-novo').onclick = abrir;
    d.querySelector('#tt-sair').onclick = () => d.remove();
  }

  // Depois do login, o tablet abre direto o totem.
  let tentou = false;
  const ap = renderApp;
  renderApp = function () {
    const r = ap.apply(this, arguments);
    try { const av = document.getElementById('tt-tab-av'); if (av) av.remove(); } catch (x) { /* segue */ }
    if (ligado() && !tentou) {
      tentou = true;
      setTimeout(abrir, 600);
    }
    return r;
  };

  // O RH pode já estar aberto quando este arquivo carrega (sessão guardada no aparelho).
  setTimeout(() => {
    if (ligado() && !tentou && typeof S !== 'undefined' && S.user && document.querySelector('.side')) { tentou = true; abrir(); }
  }, 900);

  // Botão "Sair do totem": no tablet, pede a senha de saída. O aparelho só deixa de ser tablet de ponto
  // quando o totem fecha de fato (a pessoa ainda confirma "Sair do modo totem?").
  let saindo = false;
  function pedirSenha(sairOriginal) {
    const h = cfg().totemPin;
    if (!h) { saindo = true; return sairOriginal(); }
    const t = document.querySelector('.totem');
    if (!t || t.querySelector('#tt-pin')) return;
    const box = document.createElement('form');
    box.id = 'tt-pin';
    box.style.cssText = 'position:absolute;inset:0;z-index:5;background:rgba(9,16,40,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px';
    box.innerHTML = `<div style="font-size:22px;font-weight:700">Senha de saída do totem</div>
<input id="tt-pin-c" type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="Senha de saída" style="font-size:26px;letter-spacing:8px;text-align:center;width:220px;padding:10px;border-radius:12px;border:0">
<div id="tt-pin-e" role="alert" style="color:#FF8A8A;min-height:1.2em"></div>
<div style="display:flex;gap:10px"><button type="button" class="btn sec" id="tt-pin-v">Voltar ao ponto</button><button class="btn" type="submit">Sair do totem</button></div>`;
    t.appendChild(box);
    const c = box.querySelector('#tt-pin-c');
    c.focus();
    let erros = 0;
    box.querySelector('#tt-pin-v').onclick = () => box.remove();
    box.onsubmit = async (ev) => {
      ev.preventDefault();
      if ((await hash(c.value.replace(/\D/g, ''))) === h) { box.remove(); saindo = true; sairOriginal(); return; }
      erros++;
      c.value = '';
      box.querySelector('#tt-pin-e').textContent = erros >= 3 ? 'Senha errada. Peça a senha ao RH da loja.' : 'Senha errada.';
    };
  }

  function ajustarTotem(t) {
    if (!ligado() || t.dataset.tablet) return;
    const b = t.querySelector('#tt-sair');
    if (!b || typeof b.onclick !== 'function') return;
    t.dataset.tablet = '1';
    const orig = b.onclick;
    // O sair original pede "Sair do modo totem?" e fecha a câmera. No tablet, a senha vem antes dele.
    b.onclick = () => pedirSenha(orig);
  }

  // Botão no Ponto do RH para preparar o tablet.
  function botaoConfig() {
    const tt = document.getElementById('tr-totem');
    if (!tt || document.getElementById('tr-tablet')) return;
    tt.insertAdjacentHTML('beforebegin', `<button class="btn sec" id="tr-tablet">${ico('relogio')} Celular de ponto</button>`);
    document.getElementById('tr-tablet').onclick = modalTablet;
  }

  function modalTablet() {
    const tem = !!cfg().totemPin;
    const url = 'https://rh.nexumdp.com.br/totem.html', app = 'https://rh.nexumdp.com.br/ponto.html';
    modal('Celular ou tablet de ponto', `<p><b>Recomendado: app NEXUM Ponto.</b> No celular ou tablet da loja, abra <b>${app}</b>, toque em Instalar e entre com um login do RH (de preferência um usuário só para a loja, perfil Gestor). Ele é leve, confere a localização do aparelho com a da loja e aceita o rosto ou a carteirinha digital do Portal. A loja precisa ter a localização marcada em Configurações > Lojas.</p>
<p class="hint">Totem completo do RH (mais pesado): ${url}</p>
<p>Para sair do app ou do totem, é preciso digitar a senha de saída. Crie uma senha de 4 a 8 números e guarde com o responsável pela loja.</p>
<label class="hint" for="tb-pin">${tem ? 'Trocar a senha de saída' : 'Senha de saída'}</label>
<input class="inp" id="tb-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" style="font-size:20px;letter-spacing:6px;max-width:220px">
<p class="hint" style="margin-top:10px">${tem ? 'Já existe uma senha de saída.' : 'Sem senha de saída, qualquer pessoa pode trocar a loja ou sair no aparelho.'} Este aparelho: ${ligado() ? 'está marcado como tablet de ponto.' : 'não é tablet de ponto.'}</p>`, {
      size: 'sm',
      foot: `${tem ? '<button class="btn ghost" id="tb-tira">Tirar a senha</button>' : ''}<button class="btn sec" data-close>Fechar</button><button class="btn" id="tb-ok">Salvar a senha</button>`,
      onMount: (m) => {
        m.querySelector('#tb-ok').onclick = async () => {
          const v = m.querySelector('#tb-pin').value.replace(/\D/g, '');
          if (v.length < 4 || v.length > 8) return toast('A senha precisa ter de 4 a 8 números.', true);
          nxCfgSalvar({ totemPin: await hash(v) });
          if (typeof audit === 'function') audit('Senha de saída do totem salva');
          closeModal(); toast('Senha de saída salva.');
        };
        const tira = m.querySelector('#tb-tira');
        if (tira) tira.onclick = () => { nxCfgSalvar({ totemPin: '' }); if (typeof audit === 'function') audit('Senha de saída do totem retirada'); closeModal(); toast('Senha de saída retirada.'); };
      },
    });
  }

  new MutationObserver(() => {
    const t = document.querySelector('.totem');
    if (t) ajustarTotem(t);
    else if (saindo) { saindo = false; ligar(false); }
    botaoConfig();
  }).observe(document.body, { childList: true, subtree: true });

  window.nxTotemTablet = { ligado, ligar, hash };
})();
