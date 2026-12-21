/* NEXUM · Documentos com visual novo: advertência e suspensão (21/12/2026)
   Vale no Portal do Colaborador e no RH.
   - Conserta a tela que abria a advertência "quebrada" (logo gigante, título colado, tabelas sem borda):
     o estilo dos documentos não chegava na janela de leitura, e a caixa de confirmação usa o mesmo nome (.nxd).
   - Visual novo, de empresa grande: faixa azul-marinho com o logo, número, data do fato e emissão em quadros,
     seções com marcador colorido (âmbar na advertência, vermelho na suspensão), dados em cartões, assinaturas limpas.
   - No Portal, a advertência e a suspensão abrem com um resumo no topo (o que aconteceu, a medida, o período
     da suspensão e o dia de voltar ao trabalho) e o lembrete de que assinar confirma só o recebimento.
   - O PDF (Baixar PDF / Imprimir) da advertência e da suspensão sai com o mesmo visual.
   Não muda o texto do documento, a assinatura, o código de verificação nem a biometria.
   Para voltar como era: tirar a linha <script src="modulos/nx-doc-disciplinar-21dez.js..."> do nexum_portal.html
   e do index.html (e de src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (window.__nxDocDisc21) return;
  window.__nxDocDisc21 = true;

  const Q = (s, r) => (r || document).querySelector(s);
  const QQ = (s, r) => [...(r || document).querySelectorAll(s)];
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const svg = (p, s) => `<svg width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    alerta: '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17.2h.01"/>',
    pausa: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    volta: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>',
    lei: '<path d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0zM8 21h8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    moeda: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.5-.8-1.5-1.3-2.8-1.3-1.7 0-2.8.9-2.8 2.1 0 2.9 5.8 1.5 5.8 4.3 0 1.3-1.2 2.2-3 2.2-1.4 0-2.5-.6-3-1.5M12 6.5v1.4M12 16.6v1.4"/>',
  };

  /* ---------- estilo do documento (dois prefixos: janela de leitura e PDF) ---------- */
  function regras(R, B) {
    // R = raiz do documento (.nxd); B = caixa que envolve
    return `
${B}{--nxa:#1A5CFF;--nxa-s:#EAF1FF}
${B}.nxdm-adv{--nxa:#C2610C;--nxa-s:#FFF4E5}
${B}.nxdm-sus{--nxa:#C0261E;--nxa-s:#FDECEC}
${R}{font-family:"Inter",var(--f,system-ui),-apple-system,"Segoe UI",Roboto,Arial,sans-serif!important;color:#0F172A!important;font-size:13px!important;line-height:1.55!important;max-width:760px!important;width:auto!important;margin:0 auto!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;animation:none!important;-webkit-print-color-adjust:exact;print-color-adjust:exact;text-align:left}
${R} p{white-space:normal!important;color:inherit;font-size:inherit;line-height:inherit;margin:0 0 8px}
${R} .nxb{display:flex!important;align-items:center;justify-content:space-between;gap:18px;position:relative;overflow:hidden;background:linear-gradient(135deg,#081633 0%,#0E2A63 58%,#173F92 100%)!important;color:#fff!important;padding:20px 26px 22px!important;border-radius:16px 16px 0 0!important;margin:0!important}
${R} .nxb::before{content:"";position:absolute;right:-60px;top:-80px;width:220px;height:220px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.10),transparent);pointer-events:none}
${R} .nxb::after{content:"";position:absolute;left:0;right:0;bottom:0;height:4px;background:var(--nxa)}
${R} .nxb img{height:30px!important;width:auto!important;max-width:150px!important;display:block!important;flex:none;position:relative}
${R} .nxb .t{flex:1;min-width:0;text-align:right!important;position:relative}
${R} .nxb .t b{display:block!important;font-size:16.5px!important;font-weight:800;letter-spacing:.06em;text-transform:uppercase;line-height:1.25;color:#fff}
${R} .nxb .t span{display:block!important;font-size:11.5px!important;opacity:.78;margin-top:4px;letter-spacing:.01em}
${R} .nxf{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border:1px solid #E2E8F0!important;border-top:0!important;border-radius:0 0 16px 16px!important;background:#F8FAFC!important;padding:0!important;margin:0 0 6px!important;overflow:hidden}
${R} .nxf span{display:block!important;padding:11px 18px!important;font-size:10.5px!important;font-weight:600;text-transform:uppercase;letter-spacing:.07em;color:#64748B!important;border-right:1px solid #E2E8F0;line-height:1.35}
${R} .nxf span:last-child{border-right:0}
${R} .nxf span b{display:block!important;font-size:14px!important;font-weight:750;text-transform:none;letter-spacing:0;color:#0F172A!important;margin-top:3px}
${R} .nxq{display:flex!important;align-items:center;gap:10px;background:transparent!important;border:0!important;padding:0!important;margin:24px 0 10px!important;font-size:11px!important;font-weight:800!important;letter-spacing:.11em!important;text-transform:uppercase;color:#0B1E4A!important}
${R} .nxq::before{content:"";flex:none;width:4px;height:15px;border-radius:4px;background:var(--nxa)}
${R} .nxq::after{content:"";flex:1;height:1px;background:#E2E8F0}
${R} table{width:100%!important;border-collapse:separate!important;border-spacing:0!important}
${R} .nxc{border:1px solid #E2E8F0!important;border-radius:12px!important;overflow:hidden;background:#fff!important;margin:0!important}
${R} .nxc + .nxc{margin-top:8px!important}
${R} .nxc td{border:0!important;border-right:1px solid #EEF2F7!important;border-bottom:1px solid #EEF2F7!important;padding:10px 14px!important;vertical-align:top;background:#fff!important;font-size:13px!important;line-height:1.45!important;color:#0F172A!important}
${R} .nxc td:last-child{border-right:0!important}
${R} .nxc tr:last-child td{border-bottom:0!important}
${R} .nxc td small{display:block!important;font-size:10px!important;font-weight:650;text-transform:uppercase;letter-spacing:.07em;color:#64748B!important;margin:0 0 3px!important}
${R} .nxc td b{font-size:13.5px!important;font-weight:700;color:#0F172A}
${R} .nxtag{display:inline-flex!important;align-items:center;gap:6px;padding:3px 11px!important;border-radius:999px!important;font-size:11.5px!important;font-weight:750!important;letter-spacing:.02em}
${R} .nxtag::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
${R} .nxtag.adv{background:#FFF4E5!important;color:#9A4A00!important}
${R} .nxtag.sus{background:#FDECEC!important;color:#B42318!important}
${R} .nxo{border:0!important;padding:0 2px!important;font-size:13.5px!important;line-height:1.72!important;color:#1E293B!important;text-align:justify;hyphens:auto}
${R} .nxo p{margin:0 0 8px}
${R} .nxo p:last-child{margin-bottom:0}
${R} .nxo b{color:#0F172A}
${R} .nxt{border:1px solid #E2E8F0!important;border-radius:12px!important;overflow:hidden}
${R} .nxt th{background:#F1F5F9!important;color:#334155!important;font-size:10px!important;font-weight:750;text-transform:uppercase;letter-spacing:.06em;padding:8px 10px!important;border:0!important;border-bottom:1px solid #E2E8F0!important;text-align:left}
${R} .nxt td{border:0!important;border-bottom:1px solid #EEF2F7!important;padding:7px 10px!important;font-size:12px!important;color:#0F172A}
${R} .nxt tr:last-child td{border-bottom:0!important}
${R} .nxt td.n,${R} .nxt th.n{text-align:right!important;font-variant-numeric:tabular-nums}
${R} .nxt td.c,${R} .nxt th.c{text-align:center!important}
${R} .nxt tfoot td{background:#F8FAFC!important;font-weight:750;border-top:1px solid #E2E8F0!important}
${R} .nxk{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));border:1px solid #E2E8F0!important;border-radius:12px!important;overflow:hidden;margin-top:8px}
${R} .nxk div{padding:10px 14px!important;border-right:1px solid #EEF2F7!important}
${R} .nxk div:last-child{border-right:0!important}
${R} .nxk span{display:block;font-size:10px!important;font-weight:650;text-transform:uppercase;letter-spacing:.07em;color:#64748B!important}
${R} .nxk b{font-size:16px!important;color:#0B1E4A!important}
${R} .nxs{display:flex!important;gap:36px!important;margin-top:56px!important;page-break-inside:avoid}
${R} .nxs div{flex:1;text-align:center;border:0!important;border-top:1.5px solid #0F172A!important;padding-top:9px!important;font-size:12.5px!important;font-weight:650;color:#0F172A}
${R} .nxs small{display:block!important;color:#64748B!important;font-size:11px!important;font-weight:450;margin-top:3px}
${R} .nxsel{display:inline-flex;border:1.5px solid #0F8A5F;color:#0F8A5F;border-radius:8px;padding:5px 12px;font-size:11px;font-weight:750;margin-top:12px}
${R} .nxr{display:flex!important;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-top:26px!important;padding-top:10px!important;border-top:1px solid #E2E8F0!important;font-size:10px!important;color:#64748B!important}
${R} .nxr b{color:#0B1E4A}
${R} > div[style*="border:1.5px solid"]{border-radius:12px!important;padding:12px 14px!important}
`;
  }
  // tela pequena: os cartões de dados viram 2 colunas
  function regrasCel(R) {
    return `
${R} .nxb{padding:16px 18px 18px!important;gap:12px;flex-wrap:wrap}
${R} .nxb img{height:24px!important}
${R} .nxb .t{flex-basis:100%;text-align:left!important}
${R} .nxb .t b{font-size:14.5px!important}
${R} .nxf{grid-template-columns:1fr 1fr}
${R} .nxf span{padding:9px 12px!important;border-bottom:1px solid #E2E8F0}
${R} .nxf span:nth-child(2n){border-right:0}
${R} .nxc,${R} .nxc tbody{display:block!important}
${R} .nxc tr{display:grid!important;grid-template-columns:1fr 1fr}
${R} .nxc td{display:block!important;border-bottom:1px solid #EEF2F7!important;padding:9px 12px!important;min-width:0;overflow-wrap:anywhere}
${R} .nxc td[colspan]{grid-column:1 / -1}
${R} .nxc td:nth-child(2n){border-right:0!important}
${R} .nxc tr:last-child td{border-bottom:1px solid #EEF2F7!important}
${R} .nxc tr:last-child td:last-child,${R} .nxc tr:last-child td:nth-last-child(2):nth-child(odd){border-bottom:0!important}
${R} .nxo{text-align:left;font-size:13.5px!important}
${R} .nxs{gap:16px!important;margin-top:44px!important}
${R} .nxs div{font-size:11.5px!important}
`;
  }

  // janela de leitura (Portal e RH): vence o estilo da janela nova de documentos e a caixa de confirmação
  const RV = '#modal-root .doc-prev.nxdm.nxdm .nxd.nxd', BV = '#modal-root .doc-prev.nxdm';
  // PDF e impressão: o documento vai dentro de <div class="nxdm ...">
  const RP = '.nxdm.nxdm.nxdm .nxd.nxd', BP = '.nxdm.nxdm.nxdm';

  const cssTela = `${regras(RV, BV)}
#modal-root .doc-prev.nxdm.nxdm{padding:34px 38px 36px!important;font-size:13px!important;line-height:1.55!important;letter-spacing:0!important}
#modal-root .doc-prev.nxdm.nxdm::before{display:none}
@media (max-width:640px){${regrasCel(RV)}
#modal-root .doc-prev.nxdm.nxdm{padding:12px 10px 20px!important;border-radius:12px!important}}
/* resumo no topo (Portal) */
.nxdm-res{max-width:760px;margin:0 auto 18px;border-radius:16px;border:1px solid var(--line,#E2E8F0);background:var(--card,#fff);overflow:hidden;box-shadow:0 1px 2px rgba(16,24,40,.04),0 10px 28px -18px rgba(16,24,40,.25)}
.nxdm-res .h{display:flex;align-items:center;gap:14px;padding:16px 18px;background:linear-gradient(0deg,var(--card,#fff),var(--nxa-s,#EAF1FF))}
.nxdm-res .h span.nxdm-i{margin:0;flex:none;width:44px;height:44px;border-radius:13px;display:grid;place-items:center;background:var(--nxa,#1A5CFF);color:#fff;box-shadow:0 8px 18px -8px var(--nxa,#1A5CFF)}
.nxdm-res .h b{display:block;font-size:16px;line-height:1.3;color:var(--txt,#0F172A)}
.nxdm-res .h span{display:block;font-size:13px;color:var(--mut,#5B6680);margin-top:2px}
.nxdm-res .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border-top:1px solid var(--line,#E2E8F0)}
.nxdm-res .g div{display:flex;gap:10px;align-items:flex-start;padding:12px 16px;border-right:1px solid var(--line,#E2E8F0)}
.nxdm-res .g div:last-child{border-right:0}
.nxdm-res .g svg{flex:none;color:var(--nxa,#1A5CFF);margin-top:1px}
.nxdm-res .g small{display:block;font-size:10.5px;font-weight:650;text-transform:uppercase;letter-spacing:.07em;color:var(--mut,#64748B)}
.nxdm-res .g strong{display:block;font-size:14px;font-weight:700;color:var(--txt,#0F172A);margin-top:2px}
.nxdm-res .nt{margin:0!important;display:flex;gap:10px;align-items:flex-start;padding:12px 16px;border-top:1px solid var(--line,#E2E8F0);font-size:13px;line-height:1.5;color:var(--mut,#475569);background:var(--bg2,#F8FAFC)}
.nxdm-res .nt svg{flex:none;color:#1A5CFF;margin-top:1px}
.nxdm-res.adv{--nxa:#C2610C;--nxa-s:#FFF4E5}.nxdm-res.sus{--nxa:#C0261E;--nxa-s:#FDECEC}
html.nxdark .nxdm-res{background:#0F1A30;border-color:#24304B}html.nxdark .nxdm-res .h{background:linear-gradient(0deg,#0F1A30,#172440)}
html.nxdark .nxdm-res .h b,html.nxdark .nxdm-res .g strong{color:#EAF1FF}html.nxdark .nxdm-res .g div,html.nxdark .nxdm-res .g,html.nxdark .nxdm-res .nt{border-color:#24304B}html.nxdark .nxdm-res .nt{background:#0B1222;color:#AFC0DE}
@media (max-width:640px){.nxdm-res{margin:0 0 12px;border-radius:14px}.nxdm-res .g{grid-template-columns:1fr 1fr}.nxdm-res .g div{padding:10px 12px;border-bottom:1px solid var(--line,#E2E8F0)}.nxdm-res .g div:nth-child(2n){border-right:0}.nxdm-res .h{padding:14px}}
.nxdl .nxdl-ico.nxdm-ic-adv{background:#FFF4E5;color:#B54708}.nxdl .nxdl-ico.nxdm-ic-sus{background:#FDECEC;color:#C0261E}
`;
  const cssPdf = `${regras(RP, BP)}@media (max-width:640px){${regrasCel(RP)}}`;

  const st = document.createElement('style');
  st.id = 'nxdm-css';
  st.textContent = cssTela;
  document.head.appendChild(st);

  const tipoDe = (raiz) => (Q('.nxtag.sus', raiz) ? 'sus' : Q('.nxtag.adv', raiz) ? 'adv' : '');
  const tipoHtml = (h) => (/class="nxtag sus"/.test(h) ? 'sus' : /class="nxtag adv"/.test(h) ? 'adv' : '');

  /* ---------- resumo da medida (só no Portal) ---------- */
  const ehPortal = () => { try { return typeof P !== 'undefined' && !!(P && P.c); } catch (e) { return false; } };
  function celula(raiz, rotulo) {
    const sm = QQ('.nxc td small', raiz).find((s) => s.textContent.trim().toLowerCase() === rotulo);
    if (!sm) return '';
    const td = sm.closest('td');
    return td ? td.textContent.replace(sm.textContent, '').trim() : '';
  }
  function resumo(dp, nxd, tipo) {
    if (!ehPortal() || Q('.nxdm-res', dp)) return;
    const sus = tipo === 'sus';
    const motivo = celula(nxd, 'motivo');
    const txt = nxd.textContent.replace(/\s+/g, ' ');
    const fato = ((QQ('.nxf span', nxd).find((s) => /data do fato/i.test(s.textContent)) || {}).textContent || '').replace(/data do fato/i, '').trim();
    const cards = [];
    if (sus) {
      const per = celula(nxd, 'período');
      const dias = (txt.match(/por (\d+) dias?/i) || [])[1];
      const volta = (txt.match(/retornar ao trabalho em (\d{2}\/\d{2}\/\d{4})/i) || [])[1];
      if (per) cards.push([I.cal, 'Afastamento', per]);
      if (volta) cards.push([I.volta, 'Volta ao trabalho', volta]);
      if (dias) cards.push([I.moeda, 'Dias sem salário', `${dias} dia${+dias > 1 ? 's' : ''}`]);
    } else {
      if (fato) cards.push([I.cal, 'Data do fato', fato]);
      const base = celula(nxd, 'base legal');
      if (base) cards.push([I.lei, 'Base legal', base]);
    }
    if (sus && fato) cards.unshift([I.cal, 'Data do fato', fato]);
    const div = document.createElement('section');
    div.className = 'nxdm-res ' + tipo;
    div.setAttribute('aria-label', 'Resumo da medida');
    div.innerHTML = `<div class="h"><span class="nxdm-i">${svg(sus ? I.pausa : I.alerta, 22)}</span><div><b>${sus ? 'Suspensão disciplinar' : 'Advertência por escrito'}</b><span>${E(motivo || (sus ? 'Medida disciplinar com afastamento' : 'Medida disciplinar de orientação'))}</span></div></div>
      ${cards.length ? `<div class="g">${cards.map(([ic, r, v]) => `<div>${svg(ic, 18)}<span><small>${E(r)}</small><strong>${E(v)}</strong></span></div>`).join('')}</div>` : ''}
      <p class="nt">${svg(I.info, 18)}<span>Assinar confirma só que você recebeu o comunicado, não que concorda com ele. Se quiser, registre a sua versão dos fatos ao recusar ou fale com o RH pelo chat.</span></p>`;
    dp.parentNode.insertBefore(div, dp);
  }

  function marcarIcone(dp, tipo) {
    const m = dp.closest('.modal');
    const ic = m && Q('.nxdl-ico', m);
    if (ic && tipo && !ic.classList.contains('ok') && !ic.classList.contains('bad')) {
      ic.classList.add('nxdm-ic-' + tipo);
      ic.innerHTML = svg(tipo === 'sus' ? I.pausa : I.alerta, 22);
    }
  }

  function preparar() {
    QQ('#modal-root .doc-prev').forEach((dp) => {
      const nxd = Q('.nxd', dp);
      if (!nxd || !Q('.nxb', nxd)) return;
      if (!dp.classList.contains('nxdm')) {
        const tipo = tipoDe(nxd);
        dp.classList.add('nxdm');
        if (tipo) dp.classList.add('nxdm-' + tipo);
        if (tipo) { resumo(dp, nxd, tipo); marcarIcone(dp, tipo); }
      } else if (dp.classList.contains('nxdm-adv') || dp.classList.contains('nxdm-sus')) {
        marcarIcone(dp, dp.classList.contains('nxdm-sus') ? 'sus' : 'adv');
      }
    });
  }
  let tm = null;
  const obs = new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(preparar, 30); });
  const ligar = () => { const mr = document.getElementById('modal-root') || document.body; obs.observe(mr, { childList: true, subtree: true }); };
  if (document.body) ligar(); else document.addEventListener('DOMContentLoaded', ligar);

  /* ---------- PDF e impressão com o mesmo visual ---------- */
  const embrulhar = (h, todos) => {
    const s = String(h || '');
    if (!/class="nxd"/.test(s) || /class="nxdm /.test(s)) return h;
    const t = tipoHtml(s);
    if (!t && !todos) return h;
    return `<style>${cssPdf}</style><div class="nxdm ${t ? 'nxdm-' + t : ''}">${s}</div>`;
  };
  window.NXDM = { embrulhar, css: () => cssPdf };
  try {
    if (typeof printDoc === 'function') {
      const o = printDoc;
      // eslint-disable-next-line no-global-assign
      printDoc = function (t, h) { const a = [...arguments]; try { a[1] = embrulhar(h, false); } catch (e) { self.__eng && __eng(e); } return o.apply(this, a); };
    }
  } catch (e) { self.__eng && __eng(e); }
  try {
    if (typeof baixarPDF === 'function') {
      const o = baixarPDF;
      // eslint-disable-next-line no-global-assign
      baixarPDF = function (t, h) { const a = [...arguments]; try { a[1] = embrulhar(h, true); } catch (e) { self.__eng && __eng(e); } return o.apply(this, a); };
    }
  } catch (e) { self.__eng && __eng(e); }
})();
