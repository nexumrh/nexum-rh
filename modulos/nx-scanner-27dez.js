/* NEXUM: escanear documento pela câmera (27/12/2026). Usado pelo NEXUM RH e pelo Portal do Colaborador.
   window.nxScanner.abrir({ titulo, maxPaginas }) abre a câmera (ou a câmera do celular, ou um arquivo),
   acha as bordas da folha sozinho, deixa ajustar os 4 cantos, endireita a folha, melhora a leitura
   (tira a sombra e clareia o fundo) e devolve um PDF de até 4 páginas:
     { pdf: 'data:application/pdf;base64,...', paginas, bytes, capa: 'data:image/jpeg...' (1ª página, para a IA ler), nome }
   ou null se a pessoa fechar. Nada é enviado daqui: quem chama decide onde guardar.
   Não usa biblioteca de fora: o recorte, a correção de perspectiva e o PDF são feitos aqui.
   [27/12 tarde] No computador, o caminho principal é o QR code: a pessoa lê com o celular, escaneia pela página
   escanear.html e o PDF volta sozinho para a mesma tela (coleção scanQR: envio de uso único, 10 minutos, só quem
   gerou lê). A webcam e o arquivo continuam como opção. Sem a regra scanQR colada, o QR não aparece e abre a câmera como antes.
   Para voltar: tirar a linha <script> deste arquivo (e as dos módulos que usam: rh-documentos-camera-27dez.js, portal-documentos-camera-27dez.js). */
(function () {
  'use strict';
  if (window.nxScanner) return;

  const LIMITE = 690000;      // tamanho máximo do PDF em caracteres (data URL): cabe num registro do banco
  const LADO_MAX = 2400;      // foto de entrada reduzida para este lado maior
  const TIPOS = [
    ['rg', 'RG (identidade)'], ['cnh', 'CNH'], ['cpf', 'CPF'], ['ctps', 'Carteira de trabalho (CTPS)'],
    ['titulo', 'Título de eleitor'], ['reservista', 'Certificado de reservista'], ['comprovante', 'Comprovante de residência'],
    ['certidao', 'Certidão de nascimento ou casamento'], ['dependente', 'Documento de dependente'],
    ['escolaridade', 'Comprovante de escolaridade'], ['atestado', 'Atestado médico'], ['aso', 'ASO (exame ocupacional)'],
    ['vacina', 'Cartão de vacina'], ['bancario', 'Dados bancários'], ['outro', 'Outro documento']
  ];
  const nomeTipo = (k) => (TIPOS.find((t) => t[0] === k) || [k, 'Documento'])[1];

  const svg = (p, s) => `<svg width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    fechar: '<path d="M18 6 6 18M6 6l12 12"/>',
    cam: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>',
    arq: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 18v-6M9 15l3-3 3 3"/>',
    girar: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    refazer: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    cortar: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
    inteira: '<rect x="3" y="3" width="18" height="18" rx="2"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    cel: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    web: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><circle cx="12" cy="10" r="2"/>'
  };

  const css = document.createElement('style');
  css.id = 'sc27-css';
  css.textContent = `
.sc27{position:fixed;inset:0;z-index:100050;background:#0B1220;color:#fff;display:flex;flex-direction:column;font-family:inherit;-webkit-user-select:none;user-select:none}
.sc27 *{box-sizing:border-box}
.sc27-top{display:flex;align-items:center;gap:10px;padding:12px 14px;padding-top:max(12px,env(safe-area-inset-top));background:rgba(255,255,255,.04)}
.sc27-top b{flex:1;font-size:16px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sc27-top small{display:block;font-weight:400;font-size:12.5px;color:#AFC0DD}
.sc27-x{all:unset;cursor:pointer;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.1)}
.sc27-x:focus-visible,.sc27-bt:focus-visible,.sc27-sh:focus-visible,.sc27-ch:focus-visible,.sc27-th:focus-visible{outline:3px solid #7FA8FF;outline-offset:2px}
.sc27-st{flex:1;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;min-height:0}
.sc27-st video{max-width:100%;max-height:100%;object-fit:contain;background:#000}
.sc27-guia{position:absolute;inset:8% 10%;border:2px dashed rgba(255,255,255,.55);border-radius:14px;pointer-events:none}
.sc27-dica{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:rgba(0,0,0,.55);padding:7px 14px;border-radius:999px;font-size:13px;white-space:nowrap;max-width:92%;overflow:hidden;text-overflow:ellipsis}
.sc27-bar{display:flex;align-items:center;justify-content:center;gap:10px;padding:14px;padding-bottom:max(14px,env(safe-area-inset-bottom));flex-wrap:wrap;background:rgba(255,255,255,.04)}
.sc27-bt{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:7px;padding:11px 16px;border-radius:12px;background:rgba(255,255,255,.12);font-size:14.5px;font-weight:600;line-height:1}
.sc27-bt.pri{background:#2E6BE6}.sc27-bt.pri:hover{background:#2558C2}.sc27-bt:hover{background:rgba(255,255,255,.2)}
.sc27-bt[disabled]{opacity:.45;pointer-events:none}
.sc27-sh{all:unset;cursor:pointer;width:72px;height:72px;border-radius:50%;border:5px solid #fff;display:flex;align-items:center;justify-content:center}
.sc27-sh span{width:54px;height:54px;border-radius:50%;background:#fff;transition:transform .1s}.sc27-sh:active span{transform:scale(.88)}
.sc27-sem{max-width:420px;text-align:center;padding:20px;display:flex;flex-direction:column;gap:14px;align-items:center}
.sc27-sem p{margin:0;color:#C9D5EA;font-size:14.5px;line-height:1.5}
.sc27-sem .sc27-bt{width:100%;justify-content:center;padding:15px}
.sc27-aj{position:relative;touch-action:none}
.sc27-aj canvas{display:block}
.sc27-aj svg{position:absolute;inset:0;overflow:visible}
.sc27-aj polygon{fill:rgba(46,107,230,.18);stroke:#5B8CFF;stroke-width:2}
.sc27-aj circle{fill:#fff;stroke:#2E6BE6;stroke-width:3;cursor:grab;touch-action:none}
.sc27-rev{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;height:100%;padding:10px}
.sc27-rev .sc27-pv{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;width:100%}
.sc27-rev .sc27-pv img{max-width:100%;max-height:100%;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.4);border-radius:4px}
.sc27-chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.sc27-ch{all:unset;cursor:pointer;padding:7px 13px;border-radius:999px;border:1px solid rgba(255,255,255,.3);font-size:13px}
.sc27-ch.on{background:#fff;color:#0B1220;border-color:#fff;font-weight:600}
.sc27-ths{display:flex;gap:8px;overflow-x:auto;max-width:100%;padding:2px}
.sc27-th{all:unset;cursor:pointer;flex:none;width:52px;height:68px;border-radius:6px;border:2px solid transparent;background:#fff center/cover no-repeat;position:relative}
.sc27-th.on{border-color:#5B8CFF}.sc27-th i{position:absolute;right:2px;bottom:2px;background:#0B1220;color:#fff;font-style:normal;font-size:11px;padding:0 5px;border-radius:6px}
.sc27-esp{position:absolute;inset:0;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:rgba(11,18,32,.75);font-size:15px}
.sc27-gira{width:36px;height:36px;border-radius:50%;border:4px solid rgba(255,255,255,.25);border-top-color:#fff;animation:sc27g 1s linear infinite}
@keyframes sc27g{to{transform:rotate(360deg)}}
.sc27-err{color:#FFB4BE;font-size:13.5px;text-align:center;padding:0 12px}
@media (max-width:560px){.sc27-bt{padding:11px 12px;font-size:13.5px}.sc27-bar{gap:8px}}
.sc27-qr{display:flex;gap:36px;align-items:center;justify-content:center;flex-wrap:wrap;padding:20px;max-width:900px}
.sc27-qrc{background:#fff;border-radius:18px;padding:14px;width:300px;height:300px;flex:none;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.sc27-qrc svg{width:100%;height:100%;display:block}.sc27-qrc.venceu svg{opacity:.15}
.sc27-pas{max-width:380px;display:flex;flex-direction:column;gap:14px}.sc27-pas h3{margin:0;font-size:20px}
.sc27-pas ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:12px}.sc27-pas li{display:flex;gap:12px;align-items:flex-start;font-size:15px;line-height:1.45;color:#DDE6F5}
.sc27-pas li b.n{flex:none;width:28px;height:28px;border-radius:50%;background:#2E6BE6;color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px}
.sc27-est{display:flex;gap:10px;align-items:center;font-size:14px;color:#AFC0DD;background:rgba(255,255,255,.06);border-radius:12px;padding:10px 12px}
.sc27-est .sc27-gira{width:18px;height:18px;border-width:3px;flex:none}.sc27-est.venceu{color:#FFB4BE}
.sc27-pas small{color:#8FA3C4;font-size:12.5px;line-height:1.45}`;
  document.head.appendChild(css);

  /* ---------------- imagem ---------------- */
  const novoCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  function reduzir(fonte, w, h, max) {
    const k = Math.min(1, max / Math.max(w, h));
    const c = novoCanvas(w * k, h * k);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(fonte, 0, 0, c.width, c.height);
    return c;
  }
  const lerArquivo = (f) => new Promise((ok, falha) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => falha(r.error); r.readAsDataURL(f); });
  const carregarImg = (src) => new Promise((ok, falha) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => falha(new Error('Não consegui abrir a imagem.')); i.src = src; });
  function girar90(c) {
    const r = novoCanvas(c.height, c.width), g = r.getContext('2d');
    g.translate(r.width, 0); g.rotate(Math.PI / 2); g.drawImage(c, 0, 0);
    return r;
  }

  /* Acha os 4 cantos da folha: a folha costuma ser a maior parte clara e sem cor da foto. */
  function detectar(c) {
    const W = c.width, H = c.height;
    const k = Math.min(1, 320 / Math.max(W, H));
    const w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
    const p = reduzir(c, W, H, 320).getContext('2d').getImageData(0, 0, w, h).data;
    const v = new Uint8ClampedArray(w * h);
    for (let i = 0, j = 0; i < v.length; i++, j += 4) {
      const r = p[j], g = p[j + 1], b = p[j + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      v[i] = Math.max(0, (0.299 * r + 0.587 * g + 0.114 * b) - 0.6 * (mx - mn));
    }
    // suaviza 3x3
    const s = new Uint8ClampedArray(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let t = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < h && xx >= 0 && xx < w) { t += v[yy * w + xx]; n++; } }
      s[y * w + x] = t / n;
    }
    // limiar de Otsu
    const hist = new Array(256).fill(0); for (let i = 0; i < s.length; i++) hist[s[i]]++;
    let soma = 0; for (let i = 0; i < 256; i++) soma += i * hist[i];
    let sB = 0, wB = 0, melhor = 0, lim = 128;
    for (let i = 0; i < 256; i++) {
      wB += hist[i]; if (!wB) continue; const wF = s.length - wB; if (!wF) break;
      sB += i * hist[i]; const mB = sB / wB, mF = (soma - sB) / wF, d = wB * wF * (mB - mF) * (mB - mF);
      if (d > melhor) { melhor = d; lim = i; }
    }
    // maior região clara ligada
    const rot = new Int32Array(w * h).fill(-1); let maior = -1, tamMaior = 0; const fila = new Int32Array(w * h);
    for (let i0 = 0; i0 < s.length; i0++) {
      if (s[i0] <= lim || rot[i0] !== -1) continue;
      let ini = 0, fim = 0; fila[fim++] = i0; rot[i0] = i0; let n = 0;
      while (ini < fim) {
        const i = fila[ini++]; n++; const x = i % w, y = (i / w) | 0;
        const viz = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
        for (const q of viz) if (q >= 0 && rot[q] === -1 && s[q] > lim) { rot[q] = i0; fila[fim++] = q; }
      }
      if (n > tamMaior) { tamMaior = n; maior = i0; }
    }
    const inteira = () => { const mx = W * 0.04, my = H * 0.04; return [[mx, my], [W - mx, my], [W - mx, H - my], [mx, H - my]]; };
    if (maior < 0 || tamMaior < w * h * 0.12) return { cantos: inteira(), achou: false };
    let tl = null, tr = null, br = null, bl = null, a = Infinity, b = -Infinity, c2 = -Infinity, d = Infinity;
    for (let i = 0; i < rot.length; i++) {
      if (rot[i] !== maior) continue; const x = i % w, y = (i / w) | 0;
      if (x + y < a) { a = x + y; tl = [x, y]; }
      if (x + y > b) { b = x + y; br = [x, y]; }
      if (x - y > c2) { c2 = x - y; tr = [x, y]; }
      if (x - y < d) { d = x - y; bl = [x, y]; }
    }
    const cantos = [tl, tr, br, bl].map(([x, y]) => [Math.min(W, (x + 0.5) / k), Math.min(H, (y + 0.5) / k)]);
    const area = Math.abs(areaQuad(cantos)) / (W * H);
    // ocupou a foto toda (fundo claro) ou pouco demais: usa a foto inteira
    if (area < 0.15 || area > 0.97) return { cantos: inteira(), achou: false };
    return { cantos, achou: true };
  }
  function areaQuad(q) { let s = 0; for (let i = 0; i < 4; i++) { const [x1, y1] = q[i], [x2, y2] = q[(i + 1) % 4]; s += x1 * y2 - x2 * y1; } return s / 2; }
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  /* homografia: retângulo de saída -> quadrilátero da foto */
  function homografia(src, dst) {
    const A = [], B = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = src[i], [u, v] = dst[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v);
    }
    const n = 8;
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]];
      const piv = A[c][c] || 1e-12;
      for (let r = 0; r < n; r++) {
        if (r === c) continue; const f = A[r][c] / piv; if (!f) continue;
        for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; B[r] -= f * B[c];
      }
    }
    const h = B.map((b, i) => b / (A[i][i] || 1e-12)); h.push(1);
    return h;
  }
  function recortar(c, q) {
    const larg = Math.max(dist(q[0], q[1]), dist(q[3], q[2])), alt = Math.max(dist(q[0], q[3]), dist(q[1], q[2]));
    const k = Math.min(1, 1700 / Math.max(larg, alt));
    const w = Math.max(20, Math.round(larg * k)), h = Math.max(20, Math.round(alt * k));
    const H = homografia([[0, 0], [w, 0], [w, h], [0, h]], q);
    const sw = c.width, shh = c.height;
    const src = c.getContext('2d').getImageData(0, 0, sw, shh).data;
    const out = novoCanvas(w, h), g = out.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const X = x + 0.5, Y = y + 0.5, z = H[6] * X + H[7] * Y + 1;
        let u = (H[0] * X + H[1] * Y + H[2]) / z - 0.5, v = (H[3] * X + H[4] * Y + H[5]) / z - 0.5;
        if (u < 0) u = 0; if (v < 0) v = 0; if (u > sw - 1.001) u = sw - 1.001; if (v > shh - 1.001) v = shh - 1.001;
        const x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0;
        const i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4, o = (y * w + x) * 4;
        for (let ch = 0; ch < 3; ch++) {
          const a0 = src[i00 + ch] + (src[i10 + ch] - src[i00 + ch]) * fx;
          const a1 = src[i01 + ch] + (src[i11 + ch] - src[i01 + ch]) * fx;
          d[o + ch] = a0 + (a1 - a0) * fy;
        }
        d[o + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    return out;
  }

  /* melhora a leitura: tira a sombra (divide pelo fundo estimado) e aumenta o contraste */
  function tratar(c, modo) {
    if (modo === 'cor') return c;
    const w = c.width, h = c.height;
    // fundo: imagem bem pequena, com dilatação (o texto escuro some) e desfoque
    const pw = Math.max(4, Math.round(w / 24)), ph = Math.max(4, Math.round(h / 24));
    const pc = reduzir(c, w, h, Math.max(pw, ph)), pg = pc.getContext('2d');
    const pd0 = pg.getImageData(0, 0, pc.width, pc.height);
    for (let rep = 0; rep < 2; rep++) {
      const a = pd0.data, cp = new Uint8ClampedArray(a), W2 = pc.width, H2 = pc.height;
      for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
        for (let ch = 0; ch < 3; ch++) {
          let m = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = Math.min(H2 - 1, Math.max(0, y + dy)), xx = Math.min(W2 - 1, Math.max(0, x + dx)); const q = cp[(yy * W2 + xx) * 4 + ch]; if (q > m) m = q; }
          a[(y * W2 + x) * 4 + ch] = m;
        }
      }
    }
    pg.putImageData(pd0, 0, 0);
    const fc = novoCanvas(w, h), fg = fc.getContext('2d'); fg.imageSmoothingQuality = 'high'; fg.filter = 'blur(2px)';
    fg.drawImage(pc, 0, 0, w, h);
    const fundo = fg.getImageData(0, 0, w, h).data;
    const out = novoCanvas(w, h), og = out.getContext('2d'); og.drawImage(c, 0, 0);
    const im = og.getImageData(0, 0, w, h), d = im.data;
    const curva = new Uint8ClampedArray(256);
    const pb = modo === 'pb';
    for (let i = 0; i < 256; i++) curva[i] = pb ? Math.max(0, Math.min(255, (i - 70) * 255 / (232 - 70))) : Math.max(0, Math.min(255, (i - 25) * 255 / (238 - 25)));
    for (let i = 0; i < d.length; i += 4) {
      if (pb) {
        const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2], fl = 0.299 * fundo[i] + 0.587 * fundo[i + 1] + 0.114 * fundo[i + 2];
        const n = curva[Math.min(255, Math.round(l * 245 / Math.max(fl, 40)))];
        d[i] = d[i + 1] = d[i + 2] = n;
      } else {
        for (let ch = 0; ch < 3; ch++) d[i + ch] = curva[Math.min(255, Math.round(d[i + ch] * 245 / Math.max(fundo[i + ch], 40)))];
      }
    }
    og.putImageData(im, 0, 0);
    return out;
  }

  /* ---------------- PDF (imagens JPEG, uma por página) ---------------- */
  function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
  function deB64(s) { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; }
  function montarPDF(imgs) {
    const enc = new TextEncoder(), partes = [], offs = []; let tam = 0;
    const poe = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); tam += b.length; };
    const obj = (n, f) => { offs[n] = tam; poe(`${n} 0 obj\n`); f(); poe('\nendobj\n'); };
    poe('%PDF-1.4\n'); poe(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    const n = imgs.length, kids = imgs.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
    obj(1, () => poe('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => poe(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`));
    imgs.forEach((im, i) => {
      const W = 595.28, H = Math.round(W * im.h / im.w * 100) / 100, p = 3 + i * 3;
      const cont = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
      obj(p, () => poe(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`));
      obj(p + 1, () => poe(`<< /Length ${cont.length} >>\nstream\n${cont}\nendstream`));
      obj(p + 2, () => { poe(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`); poe(im.bytes); poe('\nendstream'); });
    });
    const tot = 3 + n * 3, xref = tam;
    poe(`xref\n0 ${tot}\n0000000000 65535 f \n`);
    for (let i = 1; i < tot; i++) poe(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
    poe(`trailer\n<< /Size ${tot} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    const u = new Uint8Array(tam); let o = 0; partes.forEach((b) => { u.set(b, o); o += b.length; });
    return u;
  }
  function jpeg(c, lado, q) {
    const r = reduzir(c, c.width, c.height, lado);
    const url = r.toDataURL('image/jpeg', q);
    return { w: r.width, h: r.height, bytes: deB64(url.split(',')[1]) };
  }
  /* gera o PDF no menor tamanho que ainda fica legível, até caber no limite */
  function pdfDePaginas(canvases) {
    const tent = [[1600, 0.72], [1450, 0.64], [1300, 0.58], [1150, 0.52], [1000, 0.48], [850, 0.42], [720, 0.4]];
    for (const [lado, q] of tent) {
      const imgs = canvases.map((c) => jpeg(c, lado, q));
      const u = montarPDF(imgs);
      const url = 'data:application/pdf;base64,' + b64(u);
      if (url.length <= LIMITE) return { pdf: url, bytes: u.length };
    }
    throw new Error('O documento ficou grande demais. Tente com menos páginas.');
  }

  /* ---------------- ponte computador -> celular (QR code) ---------------- */
  const ehCelular = () => {
    try {
      const ua = navigator.userAgent || '';
      if (/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua))) return true;
      return !!(window.matchMedia && matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820);
    } catch (e) { return false; }
  };
  const idSeguro = (n) => { const a = new Uint8Array(n), c = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'; crypto.getRandomValues(a); return [...a].map((x) => c[x % c.length]).join(''); };
  const VALE_MIN = 10;
  const ponte = {
    pode() {
      try { return !!(typeof FB !== 'undefined' && FB && FB.db && FB.auth && FB.auth.currentUser && FB.tid && typeof firebase !== 'undefined' && firebase.firestore && typeof qrcode === 'function'); } catch (e) { return false; }
    },
    col: () => FB.db.collection('scanQR'),
    async criar(titulo) {
      const id = idSeguro(32), uid = FB.auth.currentUser.uid, expira = new Date(Date.now() + VALE_MIN * 60e3);
      await ponte.col().doc(id).set({ id, tid: FB.tid, uid, titulo: String(titulo || 'Documento').slice(0, 80), status: 'aguardando', criadoEm: firebase.firestore.FieldValue.serverTimestamp(), expira: firebase.firestore.Timestamp.fromDate(expira) });
      ponte.limpar(uid, id);
      const u = new URL('escanear.html', location.href); u.search = '?s=' + id; u.hash = '';
      return { id, url: u.href, expira };
    },
    ouvir: (id, ok, erro) => ponte.col().doc(id).onSnapshot((s) => { if (s.exists) ok(s.data()); }, erro || (() => { })),
    apagar: (id) => { try { return ponte.col().doc(id).delete().catch(() => { }); } catch (e) { return Promise.resolve(); } },
    // envios antigos da mesma pessoa que ninguém usou: apaga
    limpar(uid, menos) {
      try {
        ponte.col().where('uid', '==', uid).get().then((s) => s.docs.forEach((d) => {
          const x = d.data() || {}, ex = x.expira && x.expira.toDate ? x.expira.toDate() : null;
          if (d.id !== menos && (!ex || ex < new Date() || x.status === 'enviado')) d.ref.delete().catch(() => { });
        })).catch(() => { });
      } catch (e) { /* ok */ }
    }
  };
  /* primeira página do PDF (JPEG) para a IA ler, quando o PDF foi feito pelo scanner */
  function capaDoPDF(url) {
    try {
      const u = deB64(String(url).split(',')[1]);
      let txt = ''; for (let i = 0; i < Math.min(u.length, 4000); i++) txt += String.fromCharCode(u[i]);
      const m = txt.match(/\/Filter \/DCTDecode \/Length (\d+) >>\nstream\n/); if (!m) return null;
      const ini = m.index + m[0].length, n = +m[1];
      return 'data:image/jpeg;base64,' + b64(u.subarray(ini, ini + n));
    } catch (e) { return null; }
  }

  /* ---------------- tela ---------------- */
  function abrir(opts) {
    opts = opts || {};
    const maxPag = Math.max(1, Math.min(6, +opts.maxPaginas || 4));
    const titulo = String(opts.titulo || 'Escanear documento');
    return new Promise((resolver) => {
      const raiz = document.createElement('div');
      raiz.className = 'sc27'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-label', titulo);
      raiz.innerHTML = `<div class="sc27-top"><b>${esc(titulo)}<small id="sc27-sub"></small></b><button type="button" class="sc27-x" id="sc27-x" aria-label="Fechar">${svg(I.fechar, 22)}</button></div>
        <div class="sc27-st" id="sc27-st"></div><div class="sc27-bar" id="sc27-bar"></div>
        <input type="file" accept="image/*" capture="environment" id="sc27-fc" hidden><input type="file" accept="image/*,application/pdf" id="sc27-fa" hidden>`;
      document.body.appendChild(raiz);
      const Q = (s) => raiz.querySelector(s);
      const st = Q('#sc27-st'), bar = Q('#sc27-bar'), sub = Q('#sc27-sub');
      let stream = null, bruta = null, cantos = null, achou = false;
      const paginas = []; let atual = 0;
      let ocupado = false;
      const ant = document.activeElement;
      let usarQR = !opts.semQR && !ehCelular() && ponte.pode();
      let sessao = null, desliga = null, relogio = null, escolheuWebcam = false;
      const encerrarSessao = (apagar) => {
        if (desliga) { try { desliga(); } catch (e) { /* ok */ } desliga = null; }
        clearInterval(relogio); relogio = null;
        if (sessao && apagar) ponte.apagar(sessao.id);
        sessao = null;
      };

      const pararCamera = () => { if (stream) { stream.getTracks().forEach((t) => { try { t.stop(); } catch (e) { /* ok */ } }); stream = null; } };
      const fechar = (r) => {
        encerrarSessao(true); pararCamera(); document.removeEventListener('keydown', tecla, true); raiz.remove();
        try { if (ant && ant.focus) ant.focus(); } catch (e) { /* ok */ }
        resolver(r || null);
      };
      const perguntaFechar = () => {
        if (!paginas.length || window.confirm('Fechar sem guardar as páginas escaneadas?')) fechar(null);
      };
      function tecla(e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); perguntaFechar(); } }
      document.addEventListener('keydown', tecla, true);
      Q('#sc27-x').onclick = perguntaFechar;
      const espera = (txt) => { const d = document.createElement('div'); d.className = 'sc27-esp'; d.innerHTML = `<span class="sc27-gira"></span><span>${esc(txt)}</span>`; st.appendChild(d); return d; };
      const setSub = (t) => { sub.textContent = t || ''; };
      const erroNaTela = (msg) => { const p = document.createElement('p'); p.className = 'sc27-err'; p.textContent = msg; bar.prepend(p); setTimeout(() => p.remove(), 6000); };

      // ---- 1) câmera ----
      async function telaCamera(webcam) {
        if (usarQR && !webcam && !escolheuWebcam && !paginas.length) return telaQR();
        bruta = null; cantos = null;
        setSub(paginas.length ? `Página ${paginas.length + 1} de até ${maxPag}` : 'Aponte para a folha, em cima de uma mesa escura, com boa luz');
        st.innerHTML = ''; bar.innerHTML = '';
        const temCam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !window.__nxScannerSemCamera;
        if (temCam) {
          st.innerHTML = '<video id="sc27-v" autoplay playsinline muted></video><div class="sc27-guia"></div><div class="sc27-dica">A folha inteira dentro da moldura</div>';
          bar.innerHTML = `<button type="button" class="sc27-bt" id="sc27-a">${svg(I.arq, 18)}Arquivo</button><button type="button" class="sc27-sh" id="sc27-s" aria-label="Tirar foto"><span></span></button>` +
            (usarQR && !paginas.length ? `<button type="button" class="sc27-bt" id="sc27-qrv">${svg(I.cel, 18)}Usar o celular (QR code)</button>` : ehCelular() ? `<button type="button" class="sc27-bt" id="sc27-c">${svg(I.cam, 18)}Câmera do celular</button>` : '');
          if (paginas.length) bar.insertAdjacentHTML('beforeend', `<button type="button" class="sc27-bt" id="sc27-vr">Voltar às páginas</button>`);
          ligarArquivos();
          if (Q('#sc27-qrv')) Q('#sc27-qrv').onclick = () => { escolheuWebcam = false; telaQR(); };
          const v = Q('#sc27-v');
          try {
            pararCamera();
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
            if (!raiz.isConnected) return pararCamera();
            v.srcObject = stream; await v.play().catch(() => { });
          } catch (e) {
            return telaSemCamera('Não consegui abrir a câmera aqui. Você pode tirar a foto com a câmera do celular ou escolher um arquivo.');
          }
          Q('#sc27-s').onclick = () => {
            if (!v.videoWidth) return erroNaTela('A câmera ainda está abrindo. Tente de novo.');
            const c = novoCanvas(v.videoWidth, v.videoHeight); c.getContext('2d').drawImage(v, 0, 0);
            pararCamera(); usarFoto(reduzir(c, c.width, c.height, LADO_MAX));
          };
          Q('#sc27-s').focus();
        } else telaSemCamera('');
      }
      // ---- 0) computador: QR code para escanear pelo celular ----
      async function telaQR() {
        encerrarSessao(true); pararCamera();
        setSub('Escaneie pelo celular: a foto sai melhor e o arquivo aparece aqui');
        st.innerHTML = ''; espera('Gerando o código...');
        bar.innerHTML = `<button type="button" class="sc27-bt" id="sc27-wc">${svg(I.web, 18)}Usar a webcam deste computador</button><button type="button" class="sc27-bt" id="sc27-a">${svg(I.arq, 18)}Escolher arquivo</button>`;
        ligarArquivos();
        Q('#sc27-wc').onclick = () => { escolheuWebcam = true; encerrarSessao(true); telaCamera(true); };
        let s;
        try { s = await ponte.criar(titulo); } catch (e) { console.warn('[NEXUM] scanQR', e); usarQR = false; return telaCamera(true); }
        if (!raiz.isConnected) { ponte.apagar(s.id); return; }
        sessao = s;
        let svgQR = '';
        try { const q = qrcode(0, 'M'); q.addData(s.url); q.make(); svgQR = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (e) { encerrarSessao(true); usarQR = false; return telaCamera(true); }
        st.innerHTML = `<div class="sc27-qr"><div class="sc27-qrc" id="sc27-qrc" role="img" aria-label="QR code para escanear pelo celular">${svgQR}</div>
          <div class="sc27-pas"><h3>Escaneie pelo celular</h3><ol><li><b class="n">1</b><span>Abra a câmera do celular e aponte para o código.</span></li><li><b class="n">2</b><span>Toque no link que aparecer e fotografe o documento.</span></li><li><b class="n">3</b><span>O PDF aparece aqui sozinho. Não precisa entrar no sistema pelo celular.</span></li></ol>
          <div class="sc27-est" id="sc27-est" aria-live="polite"><span class="sc27-gira"></span><span id="sc27-et">Aguardando o celular</span></div>
          <small>O código serve só para este envio, vale ${VALE_MIN} minutos e só esta tela recebe o arquivo.</small></div></div>`;
        const et = Q('#sc27-et');
        const tick = () => {
          if (!sessao) return;
          const r = Math.max(0, Math.round((sessao.expira - Date.now()) / 1000));
          if (r > 0) { et.textContent = `Aguardando o celular · vale mais ${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; return; }
          encerrarSessao(true);
          Q('#sc27-qrc').classList.add('venceu'); Q('#sc27-est').classList.add('venceu');
          Q('#sc27-est').innerHTML = `<span>O código venceu.</span><button type="button" class="sc27-bt pri" id="sc27-nv" style="padding:8px 12px;margin-left:auto">Gerar outro código</button>`;
          Q('#sc27-nv').onclick = () => telaQR(); Q('#sc27-nv').focus();
        };
        tick(); relogio = setInterval(tick, 1000);
        desliga = ponte.ouvir(s.id, (d) => {
          if (!sessao || d.status !== 'enviado' || !d.pdf) return;
          const id = sessao.id; encerrarSessao(false); ponte.apagar(id);
          espera('Documento recebido do celular');
          setTimeout(() => fechar({ pdf: d.pdf, paginas: Math.max(1, +d.paginas || 1), bytes: Math.round(String(d.pdf).length * 0.75), capa: capaDoPDF(d.pdf), nome: 'documento.pdf', origem: 'celular' }), 500);
        });
        Q('#sc27-wc').focus();
      }
      function telaSemCamera(msg) {
        pararCamera();
        st.innerHTML = `<div class="sc27-sem">${svg(I.doc, 44)}<p>${esc(msg || 'Tire a foto da folha inteira, em cima de uma mesa escura e com boa luz. O sistema recorta e endireita sozinho.')}</p>
          <button type="button" class="sc27-bt pri" id="sc27-c">${svg(I.cam, 20)}Tirar foto</button><button type="button" class="sc27-bt" id="sc27-a">${svg(I.arq, 20)}Escolher arquivo (foto ou PDF)</button>${paginas.length ? '<button type="button" class="sc27-bt" id="sc27-vr">Voltar às páginas</button>' : ''}${usarQR && !paginas.length ? `<button type="button" class="sc27-bt" id="sc27-qrv">${svg(I.cel, 20)}Usar o celular (QR code)</button>` : ''}</div>`;
        bar.innerHTML = '';
        ligarArquivos();
        if (Q('#sc27-qrv')) Q('#sc27-qrv').onclick = () => { escolheuWebcam = false; telaQR(); };
        Q('#sc27-c').focus();
      }
      function ligarArquivos() {
        const fc = Q('#sc27-fc'), fa = Q('#sc27-fa');
        const bc = Q('#sc27-c'), ba = Q('#sc27-a'), vr = Q('#sc27-vr');
        if (bc) bc.onclick = () => { fc.value = ''; fc.click(); };
        if (ba) ba.onclick = () => { fa.value = ''; fa.click(); };
        if (vr) vr.onclick = () => { pararCamera(); telaRevisao(); };
        fc.onchange = () => fc.files[0] && abrirArquivo(fc.files[0]);
        fa.onchange = () => fa.files[0] && abrirArquivo(fa.files[0]);
      }
      async function abrirArquivo(f) {
        if (ocupado) return;
        try {
          if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '')) {
            if (paginas.length) return erroNaTela('Para juntar com as páginas escaneadas, use fotos. Um PDF pronto vai sozinho.');
            const url = await lerArquivo(f);
            const d = url.replace(/^data:[^,]*,/, 'data:application/pdf;base64,');
            if (d.length > LIMITE) return erroNaTela('Este PDF é grande demais (o máximo é cerca de 500 KB). Tire as fotos pela câmera, que o sistema deixa menor.');
            let pg = 1; try { pg = Math.max(1, (atob(d.split(',')[1]).match(/\/Type\s*\/Page[^s]/g) || []).length); } catch (e) { /* ok */ }
            pararCamera();
            return fechar({ pdf: d, paginas: pg, bytes: Math.round(d.length * 0.75), capa: null, nome: String(f.name || 'documento.pdf').slice(0, 90), origem: 'arquivo' });
          }
          if (!/^image\//.test(f.type || '') && !/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name || '')) return erroNaTela('Escolha uma foto ou um PDF.');
          ocupado = true;
          const img = await carregarImg(await lerArquivo(f));
          pararCamera();
          usarFoto(reduzir(img, img.naturalWidth || img.width, img.naturalHeight || img.height, LADO_MAX));
        } catch (e) { erroNaTela('Não consegui abrir este arquivo. Tente outra foto.'); }
        finally { ocupado = false; }
      }

      // ---- 2) ajuste dos cantos ----
      function usarFoto(c) {
        bruta = c;
        const r = detectar(c); cantos = r.cantos; achou = r.achou;
        telaAjuste();
      }
      function telaAjuste() {
        setSub(achou ? 'Confira os cantos da folha. Arraste os pontos para ajustar.' : 'Não achei as bordas sozinho. Arraste os 4 pontos até os cantos da folha.');
        st.innerHTML = '<div class="sc27-aj" id="sc27-aj"><canvas id="sc27-cv"></canvas><svg id="sc27-sv"></svg></div>';
        bar.innerHTML = `<button type="button" class="sc27-bt" id="sc27-rf">${svg(I.refazer, 18)}Refazer</button><button type="button" class="sc27-bt" id="sc27-gi">${svg(I.girar, 18)}Girar</button><button type="button" class="sc27-bt" id="sc27-in">${svg(I.inteira, 18)}Foto inteira</button><button type="button" class="sc27-bt pri" id="sc27-ok">${svg(I.cortar, 18)}Recortar</button>`;
        const cv = Q('#sc27-cv'), sv = Q('#sc27-sv'), aj = Q('#sc27-aj');
        const caber = () => {
          const mw = st.clientWidth - 24, mh = st.clientHeight - 24;
          const k = Math.min(mw / bruta.width, mh / bruta.height, 1);
          cv.width = Math.round(bruta.width * k); cv.height = Math.round(bruta.height * k);
          cv.getContext('2d').drawImage(bruta, 0, 0, cv.width, cv.height);
          aj.style.width = cv.width + 'px'; aj.style.height = cv.height + 'px';
          sv.setAttribute('width', cv.width); sv.setAttribute('height', cv.height); sv.setAttribute('viewBox', `0 0 ${cv.width} ${cv.height}`);
          return k;
        };
        let k = caber();
        const desenhar = () => {
          sv.innerHTML = `<polygon points="${cantos.map(([x, y]) => `${x * k},${y * k}`).join(' ')}"/>` +
            cantos.map(([x, y], i) => `<circle data-c="${i}" cx="${x * k}" cy="${y * k}" r="14" tabindex="0" aria-label="Canto ${['superior esquerdo', 'superior direito', 'inferior direito', 'inferior esquerdo'][i]}"/>`).join('');
          sv.querySelectorAll('circle').forEach((ci) => {
            ci.onpointerdown = (e) => {
              e.preventDefault(); const i = +ci.dataset.c; try { ci.setPointerCapture(e.pointerId); } catch (er) { /* ok */ }
              const mover = (ev) => {
                const r = sv.getBoundingClientRect();
                cantos[i] = [Math.max(0, Math.min(bruta.width, (ev.clientX - r.left) / k)), Math.max(0, Math.min(bruta.height, (ev.clientY - r.top) / k))];
                ci.setAttribute('cx', cantos[i][0] * k); ci.setAttribute('cy', cantos[i][1] * k);
                sv.querySelector('polygon').setAttribute('points', cantos.map(([x, y]) => `${x * k},${y * k}`).join(' '));
              };
              const soltar = () => { ci.removeEventListener('pointermove', mover); ci.removeEventListener('pointerup', soltar); ci.removeEventListener('pointercancel', soltar); };
              ci.addEventListener('pointermove', mover); ci.addEventListener('pointerup', soltar); ci.addEventListener('pointercancel', soltar);
            };
            ci.onkeydown = (e) => {
              const i = +ci.dataset.c, p = 8 / k, d = { ArrowLeft: [-p, 0], ArrowRight: [p, 0], ArrowUp: [0, -p], ArrowDown: [0, p] }[e.key];
              if (!d) return; e.preventDefault();
              cantos[i] = [Math.max(0, Math.min(bruta.width, cantos[i][0] + d[0])), Math.max(0, Math.min(bruta.height, cantos[i][1] + d[1]))];
              desenhar(); sv.querySelector(`circle[data-c="${i}"]`).focus();
            };
          });
        };
        desenhar();
        Q('#sc27-rf').onclick = () => telaCamera();
        Q('#sc27-gi').onclick = () => { bruta = girar90(bruta); const r = detectar(bruta); cantos = r.cantos; achou = r.achou; k = caber(); desenhar(); };
        Q('#sc27-in').onclick = () => { cantos = [[0, 0], [bruta.width, 0], [bruta.width, bruta.height], [0, bruta.height]]; desenhar(); };
        Q('#sc27-ok').onclick = () => {
          if (Math.abs(areaQuad(cantos)) < bruta.width * bruta.height * 0.02) return erroNaTela('A área marcada está pequena demais.');
          const e = espera('Endireitando a folha...');
          setTimeout(() => {
            try {
              const cort = recortar(bruta, cantos);
              const modo = paginas.length ? paginas[paginas.length - 1].modo : 'realce';
              paginas.push({ c: cort, modo, t: tratar(cort, modo) });
              atual = paginas.length - 1; bruta = null;
              telaRevisao();
            } catch (er) { e.remove(); erroNaTela('Não consegui recortar. Tente a foto inteira.'); }
          }, 30);
        };
        Q('#sc27-ok').focus();
      }

      // ---- 3) revisão das páginas ----
      function telaRevisao() {
        if (!paginas.length) return telaCamera();
        atual = Math.min(atual, paginas.length - 1);
        const pg = paginas[atual];
        setSub(`${paginas.length} página${paginas.length > 1 ? 's' : ''}${paginas.length > 1 ? ` · vendo a ${atual + 1}` : ''}`);
        st.innerHTML = `<div class="sc27-rev"><div class="sc27-pv"><img id="sc27-img" alt="Página ${atual + 1} recortada"></div>
          <div class="sc27-chips" role="group" aria-label="Aparência">${[['realce', 'Realçado'], ['cor', 'Cores originais'], ['pb', 'Preto e branco']].map(([m, n]) => `<button type="button" class="sc27-ch${pg.modo === m ? ' on' : ''}" data-m="${m}" aria-pressed="${pg.modo === m}">${n}</button>`).join('')}</div>
          ${paginas.length > 1 ? `<div class="sc27-ths">${paginas.map((p, i) => `<button type="button" class="sc27-th${i === atual ? ' on' : ''}" data-p="${i}" aria-label="Página ${i + 1}"><i>${i + 1}</i></button>`).join('')}</div>` : ''}</div>`;
        Q('#sc27-img').src = reduzir(pg.t, pg.t.width, pg.t.height, 1400).toDataURL('image/jpeg', 0.85);
        raiz.querySelectorAll('.sc27-th').forEach((b) => { const p = paginas[+b.dataset.p]; b.style.backgroundImage = `url(${reduzir(p.t, p.t.width, p.t.height, 120).toDataURL('image/jpeg', 0.7)})`; b.onclick = () => { atual = +b.dataset.p; telaRevisao(); }; });
        raiz.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => {
          if (pg.modo === b.dataset.m) return;
          const e = espera('Aplicando...');
          setTimeout(() => { pg.modo = b.dataset.m; pg.t = tratar(pg.c, pg.modo); e.remove(); telaRevisao(); }, 30);
        });
        bar.innerHTML = `<button type="button" class="sc27-bt" id="sc27-ap">${svg(I.lixo, 18)}Apagar página</button><button type="button" class="sc27-bt" id="sc27-ad" ${paginas.length >= maxPag ? 'disabled' : ''}>${svg(I.mais, 18)}Adicionar página</button><button type="button" class="sc27-bt pri" id="sc27-fim">${svg(I.ok, 18)}Concluir</button>`;
        Q('#sc27-ap').onclick = () => { paginas.splice(atual, 1); atual = Math.max(0, atual - 1); paginas.length ? telaRevisao() : telaCamera(); };
        Q('#sc27-ad').onclick = () => telaCamera();
        Q('#sc27-fim').onclick = () => {
          const e = espera('Gerando o PDF...');
          setTimeout(() => {
            try {
              const r = pdfDePaginas(paginas.map((p) => p.t));
              const capa = reduzir(paginas[0].t, paginas[0].t.width, paginas[0].t.height, 1600).toDataURL('image/jpeg', 0.8);
              fechar({ pdf: r.pdf, paginas: paginas.length, bytes: r.bytes, capa, nome: 'documento.pdf', origem: 'camera' });
            } catch (er) { e.remove(); erroNaTela(er.message || 'Não consegui gerar o PDF.'); }
          }, 30);
        };
        Q('#sc27-fim').focus();
      }

      telaCamera();
    });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /* abre o PDF numa aba nova (o navegador mostra; no celular, baixa) */
  function verPDF(dataUrl, nome) {
    try {
      const u = URL.createObjectURL(new Blob([deB64(String(dataUrl).split(',')[1])], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener';
      if (/iPhone|iPad|Android/i.test(navigator.userAgent)) a.download = String(nome || 'documento.pdf').replace(/[\\/:*?"<>|]+/g, '-');
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 120000);
    } catch (e) { console.warn('[NEXUM] verPDF', e); }
  }

  window.nxScanner = { abrir, verPDF, TIPOS, nomeTipo, ponte, capaDoPDF, ehCelular, _t: { detectar, recortar, tratar, montarPDF, pdfDePaginas, homografia } };
})();
