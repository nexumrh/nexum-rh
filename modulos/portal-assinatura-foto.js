/* NEXUM · Portal: assinar documentos com uma foto só (15/12/2026)
   Antes: aceitar um documento, holerite ou advertência abria a câmera da biometria com 2 desafios
   (virar o rosto, abrir a boca). Agora é uma foto só, com a data e a hora marcadas nela.
   Quem tem o rosto aprovado continua tendo a foto conferida com o rosto cadastrado, sem passo a mais.
   Não mexe no cadastro facial nem no ponto: só troca confirmarComRosto (usada apenas nas assinaturas). */
(function () {
  'use strict';
  if (typeof confirmarComRosto !== 'function' || typeof BIO !== 'object') return;
  const HINT = 'Tire uma foto do rosto para assinar. Ela fica guardada com a data e a hora, e o RH vê junto do documento.';

  function carimbar(ctx, w, h, quando) {
    const txt = quando.toLocaleString('pt-BR');
    const fs = Math.max(12, Math.round(w / 26));
    ctx.font = `600 ${fs}px Arial, sans-serif`;
    const pad = Math.round(fs * 0.45), tw = ctx.measureText(txt).width;
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(w - tw - pad * 3, h - fs - pad * 3, tw + pad * 2, fs + pad * 2);
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'top';
    ctx.fillText(txt, w - tw - pad * 2, h - fs - pad * 2);
  }

  // Abre a câmera e devolve { foto (jpeg espelhado, com data e hora), cru (canvas sem espelho, para conferir o rosto) }
  function tirarFoto(titulo, dica) {
    return new Promise(async (fim) => {
      let st;
      try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 } }, audio: false }); }
      catch (e) { toast('Libere a câmera do navegador para assinar com foto.', true); return fim(null); }
      let feito = false;
      const parar = () => st.getTracks().forEach((t) => t.stop());
      modal(titulo, `<p class="hint" style="margin-top:0">${esc(dica)}</p>` +
        '<div id="af-box" style="position:relative;width:100%;aspect-ratio:4/3;border-radius:10px;overflow:hidden;background:#000;-webkit-mask-image:-webkit-radial-gradient(white,black)"><video id="af-v" autoplay playsinline muted style="width:100%;height:100%;object-fit:cover;transform:scaleX(-1);display:block"></video></div>' +
        '<p class="hint" style="margin-bottom:0">Enquadre o rosto, com luz de frente, e toque em Tirar foto e assinar.</p>', {
        size: 'sm',
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="af-t">Tirar foto e assinar</button>',
        onMount: (m) => {
          const v = $('#af-v', m); v.srcObject = st;
          let prev = null;
          BIO.esperarVideo(v).then(() => { if (document.contains(v) && BIO.previa) prev = BIO.previa(v, $('#af-box', m)); });
          const vigia = setInterval(() => { if (!document.contains(v)) { clearInterval(vigia); prev && prev(); if (!feito) { parar(); fim(null); } } }, 300);
          $('#af-t', m).onclick = () => {
            if (!v.videoWidth) return toast('Aguarde a câmera abrir.', true);
            const quando = new Date();
            const cw = Math.min(640, v.videoWidth), chh = Math.round(cw * v.videoHeight / v.videoWidth);
            const cru = document.createElement('canvas'); cru.width = cw; cru.height = chh;
            cru.getContext('2d').drawImage(v, 0, 0, cw, chh);
            const w = Math.min(480, v.videoWidth), h = Math.round(w * v.videoHeight / v.videoWidth);
            const c = document.createElement('canvas'); c.width = w; c.height = h;
            const ctx = c.getContext('2d');
            ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1); ctx.drawImage(v, 0, 0, w, h); ctx.restore();
            carimbar(ctx, w, h, quando);
            feito = true; clearInterval(vigia); prev && prev(); parar(); closeModal(true);
            fim({ foto: c.toDataURL('image/jpeg', 0.72), cru, em: quando.toISOString() });
          };
        }
      });
    });
  }

  async function conferir(cru) {
    await BIO.carregar();
    const r = await BIO.descrever(cru);
    return r && r.detection && r.detection.score > 0.5 ? BIO.vetor(r.descriptor) : null;
  }

  window.nxAssinarComFoto = async function (titulo) {
    const face = G('faces').find((f) => f.colabId === me() && f.status === 'aprovado');
    if (!face) {
      const f = await tirarFoto(titulo, HINT);
      return f ? { metodo: 'foto', foto: f.foto, fotoEm: f.em } : null;
    }
    try { BIO.preCarregar && BIO.preCarregar(); } catch (e) { /* segue */ }
    for (let tent = 1; tent <= 3; tent++) {
      const f = await tirarFoto(titulo, HINT);
      if (!f) return null;
      toast('Conferindo a foto…');
      let d = null;
      try { d = await conferir(f.cru); }
      catch (e) { toast('O reconhecimento facial não carregou. Verifique a internet.', true); return null; }
      if (!d) { toast(`Não encontramos seu rosto na foto. Tente com luz de frente. Tentativa ${tent} de 3.`, true); continue; }
      const s = BIO.avaliar([d], face.descs);
      if (s.ok) return { metodo: 'facial', foto: f.foto, fotoEm: f.em, dist: +s.d.toFixed(3) };
      toast(`Não confirmamos que é você. Tentativa ${tent} de 3.`, true);
    }
    return null;
  };

  // Todas as assinaturas (documento, holerite, advertência e suspensão) passam por aqui.
  confirmarComRosto = window.nxAssinarComFoto;
  fotoAceite = window.nxAssinarComFoto;
})();
