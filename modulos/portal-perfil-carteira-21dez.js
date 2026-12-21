/* NEXUM Portal: carteirinha e Meu perfil com cara de empresa grande (21/12/2026).
   - Carteirinha: o crachá e o "Ponto pela carteirinha" ficam lado a lado no computador (um embaixo do outro no
     celular). O crachá ganhou foto maior, dados em quadro (matrícula, admissão, setor, loja), situação e um relógio
     com segundos, o que dificulta usar um print. O QR e o código de barras do ponto são os mesmos de antes
     (cbDesenhar66): só mudou a moldura.
   - Meu perfil: topo com capa, foto, nome, cargo, matrícula, loja e tempo de casa; os dados ficam em grupos
     (documentos, pessoais, contato, endereço e pagamento). CPF, PIS e banco continuam escondidos com o olho.
   - Foto do perfil: o próprio colaborador escolhe (galeria ou câmera), em tenants/{t}/fotoPerfil/{colabId}
     { id, colabId, foto, em } (JPEG 480x480). A foto aparece no perfil e na carteirinha.
     NÃO é a foto da biometria: não lê nem grava a coleção faces e não muda o reconhecimento do rosto do ponto.
     Precisa da regra nova "fotoPerfil" no Firestore (bloco próprio). Sem a regra, o Portal avisa e não grava.
   Voltar: tirar a linha deste arquivo no nexum_portal.html. */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof vCarteira !== 'function' || typeof vPerfil !== 'function') return;
  const Q = (s, r) => (r || document).querySelector(s);
  const QQ = (s, r) => [...(r || document).querySelectorAll(s)];
  const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ico = (d, n) => `<svg width="${n || 18}" height="${n || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    cam: '<path d="M14.5 4h-5L7.5 6.5H5A2 2 0 0 0 3 8.5v9A2 2 0 0 0 5 19.5h14a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-2.5z"/><circle cx="12" cy="13" r="3.5"/>',
    img: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    doc: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="12" r="2.5"/><path d="M14 10h4M14 14h4"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    fone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    casa: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    banco: '<path d="M3 10h18M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18M12 3 3 8h18z"/>',
    pasta: '<path d="M20 7h-9l-2-3H4a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1z"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    bolo: '<path d="M4 21h16M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7M12 12V8M12 5.5a1 1 0 0 0 0-2"/><path d="M5 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0"/>',
    escudo: '<path d="M12 3 4 6v6c0 5 3.4 8.6 8 9.9 4.6-1.3 8-4.9 8-9.9V6z"/><path d="m9 12 2 2 4-4"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
    barras: '<path d="M4 5v14M7 5v14M10 5v14M14 5v14M16 5v14M20 5v14"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    ponto: '<path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6v6l4 2"/><path d="M19 2v6h-6"/>',
  };

  /* ---------- foto do perfil (não é a biometria) ---------- */
  const FP = { url: null, carregando: null };
  const chave = () => `nexum:fotoPerfil:${(P.t && P.t.id) || ''}:${typeof me === 'function' ? me() : ''}`;
  const nuvem = () => { try { return typeof FB_ON !== 'undefined' && FB_ON && FB.db && FB.tid; } catch (e) { return false; } };
  try { FP.url = localStorage.getItem(chave()) || null; } catch (e) { FP.url = null; }
  function carregarFoto() {
    if (FP.carregando) return FP.carregando;
    FP.carregando = (async () => {
      let url = null;
      try {
        if (nuvem()) { const d = await FB.col('fotoPerfil').doc(me()).get(); url = d.exists ? (d.data().foto || null) : null; }
        else url = localStorage.getItem(chave()) || null;
      } catch (e) { return FP.url; /* sem permissão ou sem internet: fica a do aparelho */ }
      const mudou = url !== FP.url;
      FP.url = url;
      try { url ? localStorage.setItem(chave(), url) : localStorage.removeItem(chave()); } catch (e) { /* cheio */ }
      if (mudou) trocarFotosNaTela();
      return url;
    })();
    return FP.carregando;
  }
  async function salvarFoto(url) {
    if (nuvem()) {
      if (url) await FB.col('fotoPerfil').doc(me()).set({ id: me(), colabId: me(), foto: url, em: new Date().toISOString() });
      else await FB.col('fotoPerfil').doc(me()).delete();
    }
    FP.url = url || null;
    try { url ? localStorage.setItem(chave(), url) : localStorage.removeItem(chave()); } catch (e) { /* cheio */ }
    trocarFotosNaTela();
  }
  const iniciais = () => E(String(P.c.nome || '').split(' ').filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase());
  const fotoPerfil = () => FP.url || P.c.foto || '';
  function fotoCarteira() {
    if (FP.url) return FP.url;
    if (P.c.foto) return P.c.foto;
    try { return (G('faces').find((x) => x.colabId === me()) || {}).foto || ''; } catch (e) { return ''; }
  }
  function trocarFotosNaTela() {
    QQ('[data-pf21-foto]').forEach((el) => {
      const u = el.dataset.pf21Foto === 'cart' ? fotoCarteira() : fotoPerfil();
      el.innerHTML = u ? `<img src="${E(u)}" alt="Foto de ${E(P.c.nome)}">` : `<span>${iniciais()}</span>`;
    });
    QQ('.pf21-bt').forEach((b) => { b.innerHTML = `${ico(I.cam, 16)} ${FP.url ? 'Trocar foto' : 'Escolher foto'}`; });
  }

  /* recorta no centro, 480x480, JPEG; diminui a qualidade até caber */
  function prepararImagem(arq) {
    return new Promise((ok, falha) => {
      if (!arq || !/^image\//.test(arq.type)) return falha(new Error('Escolha uma foto (JPG, PNG ou HEIC).'));
      const fr = new FileReader();
      fr.onerror = () => falha(new Error('Não consegui ler a foto.'));
      fr.onload = () => {
        const im = new Image();
        im.onerror = () => falha(new Error('Esse formato de foto não abriu aqui. Tente uma foto JPG.'));
        im.onload = () => {
          const L = 480, lado = Math.min(im.naturalWidth, im.naturalHeight);
          const cv = document.createElement('canvas'); cv.width = L; cv.height = L;
          const cx = cv.getContext('2d');
          cx.fillStyle = '#fff'; cx.fillRect(0, 0, L, L);
          cx.drawImage(im, (im.naturalWidth - lado) / 2, (im.naturalHeight - lado) / 2, lado, lado, 0, 0, L, L);
          let q = 0.86, url = cv.toDataURL('image/jpeg', q);
          while (url.length > 180000 && q > 0.4) { q -= 0.08; url = cv.toDataURL('image/jpeg', q); }
          ok(url);
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(arq);
    });
  }

  function abrirFoto() {
    const tem = !!FP.url;
    modal('Foto do perfil', `<div class="pf21-mf">
        <div class="pf21-prev" id="pf21-prev">${fotoPerfil() ? `<img src="${E(fotoPerfil())}" alt="">` : `<span>${iniciais()}</span>`}</div>
        <p class="hint" style="margin:0;text-align:center">A foto aparece no seu perfil e na carteirinha. Use uma foto de rosto, de frente e com boa luz.</p>
        <div class="pf21-mfb">
          <label class="btn sec"><input type="file" accept="image/*" id="pf21-gal" hidden>${ico(I.img, 17)} Escolher da galeria</label>
          <label class="btn sec"><input type="file" accept="image/*" capture="user" id="pf21-cam" hidden>${ico(I.cam, 17)} Tirar foto agora</label>
        </div>
        <p class="pf21-aviso">${ico(I.escudo, 15)} Esta foto não muda o cadastro do rosto do ponto. Para o ponto, o RH aprova o rosto em Meu ponto.</p>
        <p class="hint pf21-er" id="pf21-er" role="alert"></p>
      </div>`, {
      foot: `${tem ? `<button class="btn sec" id="pf21-rm" style="margin-right:auto">${ico(I.lixo, 16)} Remover</button>` : ''}<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pf21-ok" disabled>Salvar foto</button>`,
      onMount: (m) => {
        let nova = null;
        const er = Q('#pf21-er', m), ok = Q('#pf21-ok', m);
        const escolher = async (inp) => {
          er.textContent = '';
          try {
            nova = await prepararImagem(inp.files && inp.files[0]);
            Q('#pf21-prev', m).innerHTML = `<img src="${nova}" alt="Prévia da foto">`;
            ok.disabled = false;
          } catch (e) { er.textContent = e.message; }
          inp.value = '';
        };
        Q('#pf21-gal', m).onchange = (ev) => escolher(ev.target);
        Q('#pf21-cam', m).onchange = (ev) => escolher(ev.target);
        ok.onclick = async () => {
          if (!nova) return;
          ok.disabled = true; ok.textContent = 'Salvando…';
          try { await salvarFoto(nova); closeModal(); toast('Foto do perfil atualizada.'); }
          catch (e) { ok.disabled = false; ok.textContent = 'Salvar foto'; er.textContent = /permission|insufficient/i.test(String(e && (e.code || e.message))) ? 'A empresa ainda não liberou a foto do perfil. Avise o RH.' : 'Não consegui salvar agora. Confira a internet e tente de novo.'; }
        };
        const rm = Q('#pf21-rm', m);
        if (rm) rm.onclick = async () => {
          rm.disabled = true;
          try { await salvarFoto(null); closeModal(); toast('Foto do perfil removida.'); }
          catch (e) { rm.disabled = false; er.textContent = 'Não consegui remover agora. Tente de novo.'; }
        };
      },
    });
  }

  /* ---------- estilos ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style id="pf21-css">
  /* carteirinha */
  .ct-wrap.ct21{max-width:860px;display:grid;grid-template-columns:minmax(0,1fr);gap:18px;align-items:start}
  @media (min-width:900px){.ct-wrap.ct21{grid-template-columns:minmax(300px,370px) minmax(0,1fr)}}
  .ct21 > .hint{grid-column:1/-1;margin:2px 0 0 !important}
  .ct21c{position:relative;border-radius:24px;overflow:hidden;color:#fff;max-width:370px;width:100%;margin:0 auto;
    background:radial-gradient(120% 70% at 100% 0%,rgba(79,134,255,.35),transparent 60%),linear-gradient(160deg,#0D2A6B 0%,#081B47 55%,#050F2B 100%);
    box-shadow:0 24px 60px rgba(5,15,43,.35),0 2px 0 rgba(255,255,255,.06) inset}
  .ct21c::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.5;
    background:repeating-radial-gradient(circle at 100% 0,rgba(255,255,255,.05) 0 1px,transparent 1px 9px)}
  .ct21c::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.10) 47%,transparent 58%);animation:ctb 4.5s linear infinite}
  .ct21c.inativo{filter:grayscale(1)}
  .ct21-h{position:relative;display:flex;align-items:center;gap:10px;padding:16px 18px 0}
  .ct21-h img{height:30px;max-width:90px;object-fit:contain;border-radius:7px;background:#fff;padding:3px}
  .ct21-h .emp{min-width:0;flex:1}
  .ct21-h .emp b{display:block;font-size:14.5px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ct21-h .emp small{display:block;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;opacity:.7;margin-top:2px}
  .ct21-chip{width:34px;height:26px;border-radius:6px;flex:none;background:linear-gradient(135deg,#E9D8A6,#B8954A 55%,#E9D8A6);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
  .ct21-m{position:relative;text-align:center;padding:20px 18px 6px}
  .ct21-f{width:124px;height:124px;margin:0 auto;border-radius:28px;overflow:hidden;display:grid;place-items:center;
    background:rgba(255,255,255,.14);border:3px solid rgba(255,255,255,.9);box-shadow:0 10px 26px rgba(0,0,0,.35)}
  .ct21-f img{width:100%;height:100%;object-fit:cover}
  .ct21-f span{font-size:38px;font-weight:800;letter-spacing:.02em}
  .ct21-m h3{margin:14px 0 2px;font-size:21px;line-height:1.2;color:#fff}
  .ct21-m .cg{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#9CC0FF;font-weight:700}
  .ct21-g{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:1px;margin:16px 18px 0;border-radius:14px;overflow:hidden;background:rgba(255,255,255,.12)}
  .ct21-g div{background:rgba(5,15,43,.55);padding:9px 12px;min-width:0}
  .ct21-g small{display:block;font-size:10px;letter-spacing:.12em;text-transform:uppercase;opacity:.65}
  .ct21-g b{display:block;font-size:13.5px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ct21-b{position:relative;display:flex;align-items:center;gap:14px;padding:16px 18px 18px}
  .ct21-qr{width:84px;height:84px;background:#fff;border-radius:12px;padding:5px;flex:none}
  .ct21-qr svg{width:100%;height:100%;display:block}
  .ct21-st{display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:800;letter-spacing:.08em;color:#7CE0B3}
  .ct21-st i{width:8px;height:8px;border-radius:50%;background:#34D399;box-shadow:0 0 0 0 rgba(52,211,153,.6);animation:ct21p 1.8s infinite}
  .ct21c.inativo .ct21-st{color:#FCA5A5}.ct21c.inativo .ct21-st i{background:#F87171;animation:none}
  @keyframes ct21p{70%{box-shadow:0 0 0 8px rgba(52,211,153,0)}100%{box-shadow:0 0 0 0 rgba(52,211,153,0)}}
  .ct21-rel{display:block;font-variant-numeric:tabular-nums;font-size:13px;margin-top:5px;color:#fff}
  .ct21-b small{display:block;font-size:11px;opacity:.6;margin-top:3px}
  .ct21-r{position:relative;display:flex;justify-content:space-between;gap:10px;padding:10px 18px;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;background:rgba(0,0,0,.22);color:rgba(255,255,255,.62)}
  /* ponto pela carteirinha */
  .ct21 .cb66{margin:0 !important;max-width:none !important;text-align:left;border-radius:24px;padding:0 !important;overflow:hidden;
    background:var(--card,#fff);color:var(--txt,#1B1A2E);border:1px solid var(--line,#E2E1EC);box-shadow:0 18px 44px rgba(10,23,51,.10)}
  .cb21-h{display:flex;gap:12px;align-items:center;padding:18px 20px 14px;border-bottom:1px solid var(--line,#E2E1EC)}
  .cb21-h .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--pri-s,#E8F0FF);color:var(--pri,#1A5CFF);flex:none}
  .cb21-h .ic .mk{width:21px;height:21px;background:currentColor;-webkit-mask:var(--mk) center/contain no-repeat;mask:var(--mk) center/contain no-repeat}
  .cb21-h b{display:block;font-size:16px}
  .cb21-h small{display:block;color:var(--mut,#696784);font-size:12.5px;margin-top:1px}
  .cb21-h .ao{margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:#047857;background:#D1FAE5;border-radius:999px;padding:4px 10px;white-space:nowrap}
  .cb21-h .ao i{width:7px;height:7px;border-radius:50%;background:#10B981}
  .cb21-c{padding:18px 20px 6px;display:flex;flex-direction:column;align-items:center}
  .cb21-c .qr{width:min(210px,60vw) !important;margin:0 auto 12px !important;background:#fff;border-radius:14px;padding:8px;box-shadow:0 0 0 1px #E5E7EB}
  .cb21-c > svg{width:100%;max-width:360px;height:auto;max-height:84px;display:block;background:#fff;border-radius:10px}
  .cb21-t{width:100%;max-width:360px;margin:12px auto 0}
  .cb21-t .tm{height:6px !important;margin:0 0 6px !important}
  .cb21-t .rs{display:flex;justify-content:center;font-variant-numeric:tabular-nums}
  .cb21-l{list-style:none;margin:8px 0 0;padding:14px 20px 18px;display:grid;gap:10px;border-top:1px solid var(--line,#E2E1EC);background:color-mix(in srgb,var(--bg,#F4F4F8) 60%,transparent)}
  .cb21-l li{display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.4;color:var(--txt,#1B1A2E)}
  .cb21-l li span{color:var(--pri,#1A5CFF);flex:none;margin-top:1px}
  .cb66 .er:empty{display:none}
  /* perfil */
  .pf21-hero{position:relative;border-radius:22px;overflow:hidden;background:var(--card,#fff);border:1px solid var(--line,#E2E1EC);box-shadow:0 16px 40px rgba(10,23,51,.08);margin:0 0 16px}
  .pf21-cover{height:112px;background:radial-gradient(90% 140% at 100% 0%,rgba(79,134,255,.55),transparent 60%),linear-gradient(135deg,#0D2A6B,#06153A);position:relative}
  .pf21-cover::after{content:"";position:absolute;inset:0;opacity:.45;background:repeating-radial-gradient(circle at 100% 0,rgba(255,255,255,.06) 0 1px,transparent 1px 10px)}
  .pf21-main{display:flex;gap:18px;align-items:flex-start;padding:0 22px;margin-top:-52px;position:relative;flex-wrap:wrap}
  .pf21-av{position:relative;width:116px;height:116px;flex:none}
  .pf21-av > div{width:100%;height:100%;border-radius:30px;overflow:hidden;display:grid;place-items:center;background:var(--pri-s,#E8F0FF);color:var(--pri-d,#0B47D6);
    border:4px solid var(--card,#fff);box-shadow:0 10px 26px rgba(10,23,51,.18)}
  .pf21-av img{width:100%;height:100%;object-fit:cover}
  .pf21-av span{font-size:36px;font-weight:800}
  .pf21-cam{position:absolute;right:-6px;bottom:-6px;width:38px;height:38px;border-radius:50%;border:3px solid var(--card,#fff);background:var(--pri,#1A5CFF);color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 14px rgba(26,92,255,.35)}
  .pf21-cam:hover{filter:brightness(1.08)}
  .pf21-id{flex:1;min-width:220px;padding-top:62px}
  .pf21-id h2{margin:0;font-size:23px;line-height:1.2;color:var(--txt,#1B1A2E)}
  .pf21-id p{margin:3px 0 0;color:var(--mut,#696784);font-size:14px}
  .pf21-ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
  .pf21-ch span{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;border-radius:999px;padding:4px 10px;background:var(--bg,#F4F4F8);color:var(--txt,#1B1A2E);border:1px solid var(--line,#E2E1EC)}
  .pf21-ch span.ok{background:#D1FAE5;color:#047857;border-color:#A7F3D0}
  .pf21-ch span.ok i{width:7px;height:7px;border-radius:50%;background:#10B981}
  .pf21-bt{margin-top:66px}
  .pf21-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;margin:20px 22px 22px;border-radius:16px;overflow:hidden;background:var(--line,#E2E1EC);border:1px solid var(--line,#E2E1EC)}
  .pf21-st > div{background:var(--card,#fff);padding:12px 14px;display:flex;gap:12px;align-items:center;min-width:0}
  .pf21-st .ic{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--pri-s,#E8F0FF);color:var(--pri,#1A5CFF);flex:none}
  .pf21-st small{display:block;font-size:11.5px;color:var(--mut,#696784)}
  .pf21-st b{display:block;font-size:14.5px;color:var(--txt,#1B1A2E);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .pf21-dados h2{margin:0 0 12px;font-size:17px}
  .pf21-gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px}
  .pf21-gp{border:1px solid var(--line,#E2E1EC);border-radius:16px;padding:12px 14px;background:var(--card,#fff)}
  .pf21-gp h4{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:13px;letter-spacing:.02em;color:var(--txt,#1B1A2E)}
  .pf21-gp h4 span{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:var(--pri-s,#E8F0FF);color:var(--pri,#1A5CFF)}
  .pf21-gp .kv > div{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-top:1px solid var(--line,#E2E1EC);font-size:14px}
  .pf21-gp .kv > div:first-child{border-top:0}
  .pf21-gp .kv > div > span:last-child{color:var(--txt,#1B1A2E);font-weight:600;min-width:0;overflow-wrap:anywhere}
  .nxa-v-perfil > section.panel{border-radius:18px}
  .pf21-mf{display:flex;flex-direction:column;align-items:center;gap:14px}
  .pf21-prev{width:168px;height:168px;border-radius:40px;overflow:hidden;display:grid;place-items:center;background:var(--pri-s,#E8F0FF);color:var(--pri-d,#0B47D6);box-shadow:0 10px 28px rgba(10,23,51,.16)}
  .pf21-prev img{width:100%;height:100%;object-fit:cover}.pf21-prev span{font-size:48px;font-weight:800}
  .pf21-mfb{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
  .pf21-mfb .btn{display:inline-flex;justify-content:center;align-items:center;gap:7px;cursor:pointer}
  .pf21-aviso{display:flex;gap:8px;align-items:flex-start;margin:0;font-size:12.5px;line-height:1.4;color:var(--mut,#696784);background:var(--bg,#F4F4F8);border-radius:12px;padding:10px 12px;width:100%}
  .pf21-aviso svg{flex:none;margin-top:1px;color:var(--pri,#1A5CFF)}
  .pf21-er{color:#B91C1C;margin:0;text-align:center}.pf21-er:empty{display:none}
  @media (max-width:560px){
    .pf21-main{justify-content:center;text-align:center}.pf21-id{min-width:100%;padding-top:4px}.pf21-ch{justify-content:center}.pf21-bt{width:100%;margin-top:0}
    .pf21-st{grid-template-columns:1fr;margin:16px 14px 16px}.pf21-mfb{grid-template-columns:1fr}
  }
  </style>`);

  /* o ícone do topo do ponto não pode ser um <svg>: o código de barras é desenhado no svg da área */
  document.documentElement.style.setProperty('--mk', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${I.ponto}</svg>`)}")`);

  /* ---------- código do ponto: desenha sempre no svg do código de barras ----------
     O desenho antigo procurava o primeiro <svg> da área; depois do primeiro QR, esse primeiro svg passava a ser o do QR
     e o código de barras ficava parado. Aqui o código de barras é marcado (svg.cb21-bar) e muda junto com o QR. */
  if (typeof cbDesenhar66 === 'function' && typeof cbLib66 === 'function' && typeof cbTotp66 === 'function' && typeof CB66 !== 'undefined') {
    cbDesenhar66 = async function (t) {
      if (!t || !document.body.contains(t)) { clearInterval(CB66.t); CB66.t = null; return; }
      const agora = Date.now(), passo = Math.floor(agora / 3e4), falta = 30 - Math.floor((agora % 3e4) / 1e3);
      if (t.dataset.passo !== String(passo)) {
        t.dataset.passo = passo;
        try {
          await cbLib66();
          const cod = `N${P.c.cracha.cod}${await cbTotp66(P.c.cracha.seg, passo)}`;
          const sv = t.querySelector('svg.cb21-bar') || t.querySelector(':scope > svg');
          if (sv) {
            sv.classList.add('cb21-bar');
            JsBarcode(sv, cod, { format: 'CODE128', displayValue: true, fontSize: 13, height: 56, margin: 6, width: 2.2, background: '#ffffff', lineColor: '#000000' });
            sv.classList.add('cb21-bar');
            sv.setAttribute('aria-label', 'Código de barras do ponto');
          }
          const r = t.querySelector('.qr');
          if (r) { try { const q = qrcode(0, 'M'); q.addData(cod); q.make(); r.innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (x) { self.__eng && __eng(x); } }
          const er = t.querySelector('.er'); if (er) er.textContent = '';
        } catch (x) { const er = t.querySelector('.er'); if (er) er.textContent = x.message; }
      }
      const bar = t.querySelector('.tm i'); if (bar) bar.style.width = Math.round((falta / 30) * 100) + '%';
      const rs = t.querySelector('.rs'); if (rs) rs.textContent = `Novo código em ${falta} s`;
    };
  }

  /* ---------- tempo de casa ---------- */
  function tempoCasa(adm) {
    if (!adm) return '';
    const a = new Date(adm + 'T12:00:00'), h = typeof hoje === 'function' ? hoje() : new Date();
    let m = (h.getFullYear() - a.getFullYear()) * 12 + (h.getMonth() - a.getMonth());
    if (h.getDate() < a.getDate()) m--;
    if (m < 0) return 'Começa em ' + fd(adm);
    if (m === 0) { const d = Math.max(0, Math.round((h - a) / 864e5)); return d <= 1 ? 'Primeiro dia' : d + ' dias'; }
    const an = Math.floor(m / 12), me_ = m % 12;
    return [an ? an + (an > 1 ? ' anos' : ' ano') : '', me_ ? me_ + (me_ > 1 ? ' meses' : ' mês') : ''].filter(Boolean).join(' e ');
  }
  const lojaNome = () => ((P.cfg.lojas || []).find((x) => x.id === P.c.loja) || {}).nome || '';
  const matricula = () => P.c.matricula || String(me()).slice(-6).toUpperCase();

  /* ---------- carteirinha ---------- */
  let relT = null;
  function relogio(el) {
    clearInterval(relT);
    const tick = () => {
      if (!el.isConnected) { clearInterval(relT); return; }
      const d = new Date();
      el.textContent = `${d.toLocaleDateString('pt-BR')} · ${d.toLocaleTimeString('pt-BR')}`;
    };
    tick(); relT = setInterval(tick, 1000);
  }
  function montarCarteira(a) {
    const wrap = Q('.ct-wrap', a), velho = wrap && Q('.ct-card', wrap);
    if (!wrap || !velho || Q('.ct21c', wrap)) return;
    const e = P.c, emp = P.cfg.empresa || {}, inat = e.status === 'desligado';
    const qr = (Q('.ct-qr', velho) || {}).innerHTML || '';
    const card = document.createElement('div');
    card.className = 'ct21c' + (inat ? ' inativo' : '');
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', 'Carteirinha de ' + (e.nome || ''));
    card.innerHTML = `<div class="ct21-h">${emp.logo ? `<img src="${E(emp.logo)}" alt="">` : ''}<div class="emp"><b>${E(emp.nome || P.t.nome)}</b><small>Identificação funcional</small></div><span class="ct21-chip" aria-hidden="true"></span></div>
      <div class="ct21-m"><div class="ct21-f" data-pf21-foto="cart"></div><h3>${E(e.nome)}</h3><div class="cg">${E(e.cargo || 'Colaborador')}</div></div>
      <div class="ct21-g"><div><small>Matrícula</small><b>${E(matricula())}</b></div><div><small>Admissão</small><b>${E(fd(e.admissao))}</b></div>
        <div><small>Setor</small><b>${E(e.depto || e.cargo || '—')}</b></div><div><small>Loja</small><b>${E(lojaNome() || '—')}</b></div></div>
      <div class="ct21-b"><div class="ct21-qr" aria-label="QR de identificação">${qr}</div><div style="min-width:0"><span class="ct21-st"><i></i>${inat ? 'INATIVO' : 'COLABORADOR ATIVO'}</span><span class="ct21-rel" aria-live="off"></span><small>Data e hora ao vivo: um print não serve.</small></div></div>
      <div class="ct21-r"><span>Pessoal e intransferível</span><span>${E(String(e.cpf || '').replace(/\D/g, '').length === 11 ? '***.' + String(e.cpf).replace(/\D/g, '').slice(3, 6) + '.***-**' : '')}</span></div>`;
    velho.replaceWith(card);
    wrap.classList.add('ct21');
    trocarFotosNaTela();
    relogio(Q('.ct21-rel', card));
    /* ponto pela carteirinha: mesma área de antes (QR e código de barras do cbDesenhar66), moldura nova */
    const cb = Q('#cb66', wrap);
    if (cb && !cb.dataset.cb21) {
      cb.dataset.cb21 = '1';
      const qrEl = Q('.qr', cb), bar = Q('svg.cb21-bar', cb) || Q(':scope > svg', cb), tm = Q('.tm', cb), rs = Q('.rs', cb), er = Q('.er', cb);
      if (bar) bar.classList.add('cb21-bar');
      QQ(':scope > b, :scope > small:not(.rs)', cb).forEach((x) => x.remove());
      const h = document.createElement('div'); h.className = 'cb21-h';
      h.innerHTML = `<span class="ic"><i class="mk" aria-hidden="true"></i></span><div><b>Ponto pela carteirinha</b><small>Bata o ponto no totem ou no leitor da loja</small></div><span class="ao"><i></i>Ao vivo</span>`;
      const c = document.createElement('div'); c.className = 'cb21-c';
      const t = document.createElement('div'); t.className = 'cb21-t';
      if (qrEl) c.append(qrEl); if (bar) c.append(bar); if (tm) t.append(tm); if (rs) t.append(rs); c.append(t); if (er) c.append(er);
      const l = document.createElement('ul'); l.className = 'cb21-l';
      l.innerHTML = `<li><span>${ico(I.qr, 17)}</span>No totem com câmera, mostre o QR.</li><li><span>${ico(I.barras, 17)}</span>No leitor de bipagem, use o código de barras.</li><li><span>${ico(I.sol, 17)}</span>Deixe o brilho da tela alto. O código muda sozinho a cada 30 segundos.</li>`;
      cb.prepend(h); h.after(c); c.after(l);
    }
    carregarFoto();
  }
  const v0 = vCarteira;
  vCarteira = function (a) {
    const r = v0.apply(this, arguments);
    try { montarCarteira(a); } catch (e) { console.warn('[NEXUM carteirinha]', e); }
    return r;
  };

  /* ---------- Meu perfil ---------- */
  const GRUPOS = [
    ['Documentos', I.doc, /^(cpf|pis)/i],
    ['Dados pessoais', I.pessoa, /^(nascimento|admiss)/i],
    ['Contato', I.fone, /^(telefone|e-mail|email)/i],
    ['Endereço', I.casa, /^(endere|cep)/i],
    ['Pagamento', I.banco, /^(banco|pix)/i],
  ];
  function montarPerfil(a) {
    if (Q('.pf21-hero', a)) return;
    const sec = Q('section.panel', a);
    if (!sec) return;
    const e = P.c;
    const topo = Q(':scope > .row', sec);
    if (topo) topo.remove();
    const loja = lojaNome(), casa = tempoCasa(e.admissao);
    const nasc = e.nascimento ? fd(e.nascimento).slice(0, 5) : '';
    const hero = document.createElement('div');
    hero.className = 'pf21-hero';
    hero.innerHTML = `<div class="pf21-cover"></div>
      <div class="pf21-main">
        <div class="pf21-av"><div data-pf21-foto="perfil"></div><button type="button" class="pf21-cam" aria-label="Trocar a foto do perfil">${ico(I.cam, 18)}</button></div>
        <div class="pf21-id"><h2>${E(e.nome)}</h2><p>${E([e.cargo, e.depto].filter(Boolean).join(' · '))}</p>
          <div class="pf21-ch"><span>Matrícula ${E(matricula())}</span>${loja ? `<span>${E(loja)}</span>` : ''}<span class="${e.status === 'desligado' ? '' : 'ok'}">${e.status === 'desligado' ? 'Desligado' : '<i></i>Ativo'}</span></div></div>
        <button type="button" class="btn sec pf21-bt">${ico(I.cam, 16)} ${FP.url ? 'Trocar foto' : 'Escolher foto'}</button>
      </div>
      <div class="pf21-st">
        <div><span class="ic">${ico(I.relogio, 18)}</span><div style="min-width:0"><small>Na empresa há</small><b>${E(casa || '—')}</b></div></div>
        <div><span class="ic">${ico(I.cal, 18)}</span><div style="min-width:0"><small>Admissão</small><b>${E(fd(e.admissao) || '—')}</b></div></div>
        <div><span class="ic">${ico(I.bolo, 18)}</span><div style="min-width:0"><small>Aniversário</small><b>${E(nasc || '—')}</b></div></div>
      </div>`;
    a.prepend(hero);
    QQ('.pf21-cam, .pf21-bt', hero).forEach((b) => { b.onclick = abrirFoto; });
    /* os dados em grupos (as linhas são as mesmas: o olho do CPF, PIS e banco continua funcionando) */
    const res = Q(':scope > .res', sec);
    if (res) {
      const linhas = [...res.children];
      const box = document.createElement('div');
      box.className = 'pf21-gr';
      const usados = new Set();
      GRUPOS.forEach(([t, ic, re]) => {
        const ls = linhas.filter((l) => !usados.has(l) && re.test((l.firstElementChild || l).textContent.trim()));
        if (!ls.length) return;
        ls.forEach((l) => usados.add(l));
        const g = document.createElement('div'); g.className = 'pf21-gp';
        g.innerHTML = `<h4><span>${ico(ic, 15)}</span>${t}</h4><div class="kv"></div>`;
        ls.forEach((l) => Q('.kv', g).append(l));
        box.append(g);
      });
      const resto = linhas.filter((l) => !usados.has(l));
      if (resto.length) {
        const g = document.createElement('div'); g.className = 'pf21-gp';
        g.innerHTML = `<h4><span>${ico(I.pasta, 15)}</span>Outros</h4><div class="kv"></div>`;
        resto.forEach((l) => Q('.kv', g).append(l));
        box.append(g);
      }
      res.replaceWith(box);
      sec.classList.add('pf21-dados');
      const h = document.createElement('h2'); h.textContent = 'Meus dados';
      sec.prepend(h);
    }
    trocarFotosNaTela();
    carregarFoto().then(() => { const b = Q('.pf21-bt', hero); if (b) b.innerHTML = `${ico(I.cam, 16)} ${FP.url ? 'Trocar foto' : 'Escolher foto'}`; });
  }
  const p0 = vPerfil;
  vPerfil = function (a) {
    const r = p0.apply(this, arguments);
    try { montarPerfil(a); } catch (e) { console.warn('[NEXUM perfil]', e); }
    return r;
  };
  window.__pf21 = { FP, carregarFoto, salvarFoto, prepararImagem, tempoCasa };
})();
