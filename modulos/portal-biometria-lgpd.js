/* Item 8 e item 9 (lado do Portal): termo de consentimento da biometria e conferência do rosto no servidor.
   - Antes do primeiro cadastro do rosto (e uma vez para quem já tinha rosto e nunca respondeu), mostra o termo.
   - Quem aceita segue exatamente o fluxo de sempre. Quem não autoriza bate o ponto sem rosto e sem foto,
     e a marcação vai para a revisão do RH com o aviso "Sem biometria: colaborador não autorizou".
   - No Perfil: situação do aceite e botão para retirar o aceite (apaga o cadastro do rosto).
   - Depois de uma batida com rosto, manda o código numérico do rosto para o servidor conferir de novo
     (/api/ponto/rosto). Não atrasa nem impede a batida: se o servidor não responder, nada muda. */
(function () {
  'use strict';
  if (typeof cadastrarRosto !== 'function' || typeof registrarPonto !== 'function') return;
  const VERSAO = '1.0', COL = 'consentimentos';
  try { if (typeof FB !== 'undefined' && FB.PROPRIOS && !FB.PROPRIOS.includes(COL)) FB.PROPRIOS.push(COL); } catch (e) { }

  const meu = () => { try { return G(COL).find((x) => x.colabId === me()) || null; } catch (e) { return null; } };
  const situacao = () => { const c = meu(); return c ? c.biometria : null; };
  const empresa = () => (P.cfg.empresa && P.cfg.empresa.nome) || (P.t && P.t.nome) || 'a empresa';
  function gravar(resp) {
    const reg = { id: me(), colabId: me(), biometria: resp, versao: VERSAO, em: new Date().toISOString(), aparelho: typeof nomeAparelho === 'function' ? nomeAparelho() : '' };
    mut(COL, (l) => { const i = l.findIndex((x) => x.colabId === me()); i >= 0 ? (l[i] = reg) : l.push(reg); });
  }
  function apagarRosto() { mut('faces', (l) => { for (let i = l.length - 1; i >= 0; i--) if (l[i].colabId === me()) l.splice(i, 1); }); }
  window.nxApagarMeuRosto = apagarRosto;

  // pergunta: 'aceito' | 'recusado' | null (fechou sem decidir)
  function termo() {
    return new Promise((ok) => {
      let r = null;
      modal('Uso do seu rosto no ponto', `<div style="display:flex;gap:12px;align-items:flex-start"><span style="flex:none;color:var(--pri,#2563eb)">${nxIco('rosto', 28)}</span><div>
        <p style="margin:0 0 10px">${esc(empresa())} quer usar o reconhecimento do seu rosto para confirmar que é você quem bate o ponto.</p>
        <ul style="margin:0 0 10px;padding-left:18px;line-height:1.5">
          <li>Guardamos um código numérico do rosto e uma foto pequena do cadastro. O rosto é lido no seu celular.</li>
          <li>Esses dados servem só para confirmar o ponto e ficam enquanto você trabalhar na empresa, ou até você retirar o aceite.</li>
          <li>Você pode retirar o aceite quando quiser, em Perfil. O cadastro do rosto é apagado.</li>
          <li>Se não autorizar, você bate o ponto normalmente, sem o rosto, e o RH confere as suas marcações.</li>
        </ul>
        <p class="hint" style="margin:0">Base legal: consentimento, Lei 13.709/2018 (LGPD), art. 11. Termo versão ${VERSAO}.</p></div></div>`, {
        size: 'sm',
        foot: '<button class="btn sec" id="nx-tb-n">Não autorizo</button><button class="btn" id="nx-tb-s">Autorizo</button>',
        onClose: () => ok(r),
        onMount: (m) => { $('#nx-tb-s', m).onclick = () => { r = 'aceito'; closeModal(); }; $('#nx-tb-n', m).onclick = () => { r = 'recusado'; closeModal(); }; },
      });
    });
  }

  // 1) termo antes do cadastro do rosto
  const cadOriginal = cadastrarRosto;
  cadastrarRosto = async function () {
    if (situacao() !== 'aceito') {
      const r = await termo();
      if (!r) return { res: 'cancel' };
      gravar(r);
      if (r !== 'aceito') { toast('Combinado. Você vai bater o ponto sem o rosto e o RH confere as marcações.'); return { res: 'cancel', recusou: true }; }
    }
    return cadOriginal.apply(this, arguments);
  };

  // 2) ponto: quem não autorizou bate sem rosto; captura o código do rosto para a conferência no servidor
  let semBio = false, ultimo = null, novo = null;
  BIO.capturarBase = BIO.capturar; // a câmera de sempre; o módulo só observa o resultado
  BIO.capturar = async function (o) {
    const r = await BIO.capturarBase.apply(BIO, arguments);
    if (o && o.titulo === 'Confirme que é você') ultimo = r && !r.erro && r.descs && r.descs.length ? r.descs[0] : null;
    return r;
  };
  const mutOriginal = mut;
  mut = function (col, fn) {
    if (col !== 'ponto') return mutOriginal.apply(this, arguments);
    return mutOriginal.call(this, col, (lista) => {
      const res = fn(lista);
      try {
        const d = lista.find((x) => x.colabId === me() && x.data === iso(hoje()));
        if (res && d && d.ev) {
          const h = Object.keys(d.ev).filter((k) => d.ev[k] && d.ev[k].origem === 'portal').sort((a, b) => String(d.ev[b].em).localeCompare(String(d.ev[a].em)))[0];
          const ev = h && d.ev[h];
          if (ev && Date.now() - new Date(ev.em).getTime() < 15000) {
            if (semBio) { ev.semBiometria = true; ev.revisao = ['Sem biometria: colaborador não autorizou'].concat(ev.revisao ? String(ev.revisao).split('; ').filter((x) => x !== 'Registrado sem foto') : []).join('; '); }
            else if (ev.bio && ultimo) novo = { pontoId: d.id, hora: h, desc: ultimo };
          }
        }
      } catch (e) { console.warn('[NEXUM]', e); }
      return res;
    });
  };

  const pontoOriginal = registrarPonto;
  registrarPonto = async function () {
    const cfg = P.cfg.bio || {}, facial = (cfg.modo || 'facial') === 'facial';
    if (facial) {
      let s = situacao();
      const temRosto = G('faces').some((x) => x.colabId === me());
      if (!s) { // primeira vez (ou já tinha rosto antes do termo existir): pergunta uma vez
        const r = await termo(); if (!r) return; gravar(r); s = r;
        if (r !== 'aceito' && temRosto) apagarRosto();
      }
      if (s === 'recusado' || s === 'revogado') {
        const antes = P.cfg.bio, fotoOriginal = window.capturarFoto;
        P.cfg.bio = Object.assign({}, cfg, { modo: 'sem-rosto' });
        capturarFoto = async () => null;
        semBio = true;
        try { return await pontoOriginal.apply(this, arguments); }
        finally { P.cfg.bio = antes; capturarFoto = fotoOriginal; semBio = false; }
      }
    }
    ultimo = null; novo = null;
    const r = await pontoOriginal.apply(this, arguments);
    const pedido = novo; ultimo = null; novo = null; window.nxUltimaConferenciaRosto = pedido ? { pontoId: pedido.pontoId, hora: pedido.hora } : null;
    if (pedido && typeof FB_ON !== 'undefined' && FB_ON && typeof nxApi === 'function') conferirNoServidor(pedido, 0);
    return r;
  };
  async function conferirNoServidor(p, tentativa) {
    await new Promise((r) => setTimeout(r, tentativa ? 8000 : 4000)); // espera a marcação chegar ao banco
    try { await nxApi('/api/ponto/rosto', p); }
    catch (e) { if (e && e.status === 404 && tentativa < 2) return conferirNoServidor(p, tentativa + 1); }
  }

  // 3) Perfil: situação do aceite e retirar o aceite
  if (typeof vPerfil === 'function') {
    const perfilOriginal = vPerfil;
    vPerfil = function (a) {
      const r = perfilOriginal.apply(this, arguments);
      try {
        if ($('#nx-cons', a)) return r;
        const s = situacao(), c = meu();
        const sec = document.createElement('section'); sec.className = 'panel'; sec.id = 'nx-cons';
        const txt = s === 'aceito' ? `Você autorizou o uso do seu rosto no ponto em ${new Date(c.em).toLocaleDateString('pt-BR')}.`
          : s === 'recusado' || s === 'revogado' ? 'Você não autorizou o uso do seu rosto. Seu ponto é registrado sem o reconhecimento e o RH confere as marcações.'
            : 'Você ainda não respondeu ao termo do uso do rosto. Ele aparece antes do cadastro do rosto.';
        sec.innerHTML = `<h2 style="display:flex;gap:8px;align-items:center">${nxIco('escudo')} Uso do seu rosto</h2><p class="hint" style="margin:0 0 10px">${txt}</p>
          ${s === 'aceito' ? '<button class="btn sec" id="nx-cons-r">Retirar meu aceite</button>' : s ? '<button class="btn sec" id="nx-cons-a">Autorizar o uso do rosto</button>' : ''}`;
        const lgpd = [...a.querySelectorAll('section.panel h2')].find((h) => /LGPD/.test(h.textContent));
        lgpd ? lgpd.parentElement.before(sec) : a.appendChild(sec);
        const br = $('#nx-cons-r', sec);
        if (br) br.onclick = async () => {
          if (!(await perguntarP('Retirar o aceite? O cadastro do seu rosto será apagado e o ponto passa a ser registrado sem ele, com conferência do RH.', 'Retirar', 'Cancelar'))) return;
          gravar('revogado'); apagarRosto(); toast('Aceite retirado e cadastro do rosto apagado.'); vPerfil(a);
        };
        const ba = $('#nx-cons-a', sec);
        if (ba) ba.onclick = async () => { const x = await cadastrarRosto(!1, !1); vPerfil(a); return x; };
      } catch (e) { console.warn('[NEXUM]', e); }
      return r;
    };
  }
})();
