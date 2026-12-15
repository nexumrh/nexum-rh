/* NEXUM RH: enviar o link do cadastro da biometria por e-mail.
   - No "Cadastrar biometria" (botão "Enviar link de biometria"), uma segunda opção: "Enviar link por e-mail".
   - Na janela do link (botões "Enviar link" e "Cadastrar" da lista), o botão "Enviar por e-mail".
   O e-mail sai do servidor (Brevo, rota /api/bio/link-email), com o link do Portal montado lá.
   Só muda o jeito de mandar o link: o cadastro no Portal (prova de vida, aprovação do RH) continua igual. */
(function () {
  'use strict';
  if (typeof enviarLinkBio !== 'function') return;
  const ESC = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const EMAIL_OK = (v) => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(v) && v.length <= 120;
  const ICO_EMAIL = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  const temRosto = (c) => !!c && (S.data.faces || []).some((f) => f.colabId === c.id && f.vivo === true);
  const primeiro = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const empresa = () => (S.data.config.empresa || {}).nome || S.tenant.nome;

  function textoMailto(c, recad) {
    const link = linkPortal(recad ? 'rebiometria' : 'biometria');
    const assunto = (recad ? 'Atualize o cadastro do seu rosto' : 'Cadastro do seu rosto para o ponto') + ' · ' + empresa();
    const corpo = `Olá, ${primeiro(c.nome)}! ${recad ? 'Precisamos atualizar o cadastro do seu rosto' : 'Precisamos do cadastro do seu rosto'} para o ponto por reconhecimento facial da ${empresa()}.\n\n1. Abra o link no seu celular: ${link}\n2. Entre com seu CPF e sua senha do portal.\n3. Toque em "Começar", encaixe o rosto no oval e siga as instruções da tela.\n\nLeva menos de um minuto. Depois o RH aprova e o ponto já fica liberado.`;
    return { assunto, corpo };
  }

  /* janela: e-mail do funcionário (já preenchido se houver na ficha) e o botão de enviar */
  function bioEmail(c, recad) {
    if (!c) return;
    if (!(c.portal && c.portal.ativo)) return enviarLinkBio(c); // sem Portal: o RH libera o acesso primeiro (fluxo de sempre)
    const atual = String(c.email || '').trim();
    modal(recad ? 'Enviar por e-mail o link para recadastrar' : 'Enviar link da biometria por e-mail', `
      <p style="margin-top:0">${ESC(primeiro(c.nome))} recebe um e-mail do NEXUM com o link do Portal. Ao abrir no celular e entrar, o cadastro do rosto começa sozinho. Depois é só você aprovar na aba Biometria.</p>
      <div class="fld"><label for="be-e">E-mail de ${ESC(primeiro(c.nome))}</label><input class="inp" id="be-e" type="email" autocomplete="off" value="${ESC(atual)}" placeholder="nome@exemplo.com"></div>
      ${atual ? '' : '<p class="hint" id="be-h" style="margin:4px 0 0">A ficha não tem e-mail. O e-mail digitado aqui também fica guardado na ficha.</p>'}
      <p class="pill bad" id="be-err" style="white-space:normal;display:none"></p>`, {
      size: 'sm',
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn sec" id="be-app" style="display:none">Abrir no meu e-mail</button><button class="btn" id="be-ok">Enviar e-mail</button>',
      onMount: (m) => {
        const inp = $('#be-e', m), err = $('#be-err', m), ok = $('#be-ok', m), app = $('#be-app', m);
        const erro = (t) => { err.textContent = t; err.style.display = t ? '' : 'none'; if (t) { ok.__nxAte = 0; clearTimeout(ok.__nxTm); setTimeout(() => ok.classList.remove('nx-busy'), 300); } };
        app.onclick = () => {
          const v = inp.value.trim(), t = textoMailto(c, recad);
          location.href = `mailto:${encodeURIComponent(v)}?subject=${encodeURIComponent(t.assunto)}&body=${encodeURIComponent(t.corpo)}`;
          audit(`Abriu o e-mail do link de biometria para ${c.nome}`);
        };
        ok.onclick = async () => {
          const v = inp.value.trim().toLowerCase();
          if (!EMAIL_OK(v)) { erro('Digite um e-mail válido.'); inp.focus(); return; }
          erro('');
          if (!atual) { // guarda na ficha quem não tinha e-mail
            const x = colabById(c.id);
            if (x && !String(x.email || '').trim()) { x.email = v; save('colab'); audit(`Guardou o e-mail de ${x.nome} ao enviar o link de biometria`); }
          }
          if (typeof DEMO !== 'undefined' && DEMO || typeof FB_ON !== 'undefined' && !FB_ON) {
            closeModal(); toast('Na demonstração o e-mail não é enviado.'); return;
          }
          ok.disabled = true; ok.textContent = 'Enviando...';
          try {
            await nxApi('/api/bio/link-email', { tid: S.tenant.id, colabId: c.id, para: v, recadastro: !!recad }, { tempo: 20000 });
            audit(`Enviou link de biometria por e-mail para ${c.nome}`);
            closeModal(); toast(`Link enviado para ${v}.`);
          } catch (e) {
            ok.disabled = false; ok.textContent = 'Tentar de novo';
            const s = e && e.status;
            erro(s === 404 || s === 503 || !s
              ? 'O servidor ainda não manda este e-mail. Você pode abrir no seu próprio e-mail, com a mensagem pronta.'
              : (e && e.message) || 'O e-mail não saiu. Tente de novo.');
            if (s === 404 || s === 503 || !s) app.style.display = '';
          }
        };
      },
    });
  }
  window.bioEmail = bioEmail;

  /* janela do link (celular): botão "Enviar por e-mail". O id lb-em faz a versão antiga (abrir o app de e-mail) não aparecer. */
  const orig = enviarLinkBio;
  window.enviarLinkBio = function (c) {
    const r = orig.apply(this, arguments);
    try {
      const raiz = document.getElementById('modal-root'), cp = raiz && raiz.querySelector('#lb-cp');
      if (c && cp && !raiz.querySelector('#lb-em')) {
        cp.insertAdjacentHTML('afterend', '<button class="btn sec" id="lb-em">Enviar por e-mail</button>');
        raiz.querySelector('#lb-em').onclick = () => {
          const l = raiz.querySelector('#lb-l'), recad = !!(l && /rebiometria/.test(l.value));
          closeModal(true); bioEmail(colabById(c.id) || c, recad);
        };
      }
    } catch (e) { self.__eng && __eng(e); }
    return r;
  };

  /* "Cadastrar biometria": segunda opção, ao lado de "Enviar link para o celular" */
  function opcaoEmail(raiz) {
    const cel = raiz.querySelector('#cb-link');
    if (!cel || raiz.querySelector('#cb-email')) return;
    cel.insertAdjacentHTML('afterend', `<button class="bio-op" id="cb-email" type="button"><span class="bio-op-ic">${ICO_EMAIL}</span><b>Enviar link por e-mail</b><span>O link chega no e-mail do funcionário, que cadastra o rosto pelo portal. Depois você confere a foto e aprova.</span></button>`);
    raiz.querySelector('#cb-email').onclick = () => {
      const sel = raiz.querySelector('#cb-c'), c = sel && colabById(sel.value);
      if (!c) return;
      closeModal(true); bioEmail(c, temRosto(c));
    };
  }
  const raiz = document.getElementById('modal-root');
  if (raiz && typeof MutationObserver !== 'undefined') new MutationObserver(() => { try { opcaoEmail(raiz); } catch (e) { self.__eng && __eng(e); } }).observe(raiz, { childList: true, subtree: true });
})();
