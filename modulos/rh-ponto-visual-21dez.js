/* NEXUM RH - Ponto Biométrico IA com visual novo (21/12/2026)
   Só aparência: abas com ícones, relógio em destaque, quadros com ícone e barra,
   indicadores e listas mais limpos, e ajuste para o celular.
   Não mexe em captura, comparação, prova de vida, cálculos de ponto nem regras:
   o arquivo só acrescenta classes e ícones depois que a tela original é desenhada.
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof vBio !== 'function' || typeof vTempo !== 'function') return;

  const P = {
    hoje: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>',
    cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
    monitor: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/>',
    revisao: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    faces: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    mensal: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
    justif: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    geo: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    falhas: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="M12 8v4M12 16h.01"/>',
    aparelhos: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
    analise: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
    conf: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>',
    ok: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
    bad: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5M22 8l-5 5"/>',
    mut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    pri: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M10 14l4 4M14 14l-4 4"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    timer: '<path d="M10 2h4M12 14l3-3"/><circle cx="12" cy="14" r="8"/>',
    baixar: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    ativ: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
    sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>'
  };
  const ic = (k, cls) => P[k] ? `<svg class="${cls || 'pb21-svg'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[k]}</svg>` : '';

  const css = `
html .tabs.pb21-t{gap:4px;border:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--card);border-radius:14px;padding:5px;margin-bottom:20px;box-shadow:var(--sh-xs,0 1px 2px rgba(16,24,40,.05));scrollbar-width:none}
html .tabs.pb21-t::-webkit-scrollbar{display:none}
html .tabs.pb21-t button{display:inline-flex;align-items:center;gap:7px;border:0;border-radius:10px;margin:0;padding:8px 13px;font-size:14px;font-weight:600;color:var(--mut);background:none;transition:background .15s,color .15s}
html .tabs.pb21-t button:hover{background:var(--hover);color:var(--txt)}
html .tabs.pb21-t button.on{background:var(--pri-s);color:var(--pri)}
html .tabs.pb21-t button.on::after{display:none}
html .tabs.pb21-t .pb21-svg{width:16px;height:16px;flex:none;opacity:.85}
html .tabs.pb21-t .bdg{min-width:19px;height:19px;font-size:11px;margin:0 0 0 2px!important;padding:0 6px;background:#E5484D;box-shadow:0 0 0 2px var(--card)}

#bi.pb21 .pb21-svg{width:18px;height:18px;flex:none}
#bi.pb21 .pb21-hero{position:relative;overflow:hidden;align-items:center!important;gap:16px;flex-wrap:wrap;margin-bottom:18px!important;padding:22px 24px;border-radius:18px;color:#fff;background:linear-gradient(130deg,#0A1733 0%,#13244D 52%,#1B3F9C 100%);box-shadow:0 14px 32px -16px rgba(10,23,51,.55)}
#bi.pb21 .pb21-hero::before{content:"";position:absolute;right:-80px;top:-120px;width:340px;height:340px;border-radius:50%;background:radial-gradient(circle,rgba(53,115,255,.45),rgba(53,115,255,0) 68%);pointer-events:none}
#bi.pb21 .pb21-hero::after{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1px);background-size:18px 18px;mask-image:linear-gradient(90deg,transparent 35%,#000);-webkit-mask-image:linear-gradient(90deg,transparent 35%,#000);pointer-events:none}
#bi.pb21 .pb21-hero>*{position:relative;z-index:1}
#bi.pb21 .pb21-hero .hint{color:rgba(255,255,255,.72)!important;font-size:13.5px;font-weight:500}
#bi.pb21 .pb21-hero .relogio{color:#fff;font-size:46px;font-weight:700;letter-spacing:-.03em;line-height:1.05;margin-top:2px;font-variant-numeric:tabular-nums}
#bi.pb21 .pb21-live{display:inline-flex;align-items:center;gap:7px;margin-bottom:8px;padding:4px 11px 4px 9px;border-radius:99px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#fff}
#bi.pb21 .pb21-live i{width:8px;height:8px;border-radius:50%;background:#34D399;box-shadow:0 0 0 0 rgba(52,211,153,.6);animation:pb21p 2s infinite}
@keyframes pb21p{0%{box-shadow:0 0 0 0 rgba(52,211,153,.55)}70%{box-shadow:0 0 0 8px rgba(52,211,153,0)}100%{box-shadow:0 0 0 0 rgba(52,211,153,0)}}
@media (prefers-reduced-motion:reduce){#bi.pb21 .pb21-live i{animation:none}}
#bi.pb21 .pb21-hero #tr-csv::before,#bi.pb21 .pb21-hero #tr-man::before,#bi.pb21 .pb21-hero #tr-totem::before{content:"";width:17px;height:17px;flex:none;background:currentColor;-webkit-mask:var(--pb21-m) center/contain no-repeat;mask:var(--pb21-m) center/contain no-repeat}
#bi.pb21 .pb21-hero #tr-csv{--pb21-m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/%3E%3Cpath d='m7 10 5 5 5-5M12 15V3'/%3E%3C/svg%3E")}
#bi.pb21 .pb21-hero #tr-man{--pb21-m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 20h9'/%3E%3Cpath d='M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z'/%3E%3C/svg%3E")}
#bi.pb21 .pb21-hero #tr-totem{--pb21-m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='14' height='20' x='5' y='2' rx='2'/%3E%3Cpath d='M12 18h.01'/%3E%3C/svg%3E")}
#bi.pb21 .pb21-hero .btn{min-height:42px;padding:9px 16px;border-radius:11px}
#bi.pb21 .pb21-hero .btn.sec{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.2);box-shadow:none}
#bi.pb21 .pb21-hero .btn.sec:hover{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.32)}
#bi.pb21 .pb21-hero .btn:not(.sec){background:#fff;color:#0B47D6;border-color:#fff;box-shadow:0 6px 16px -6px rgba(0,0,0,.45)}
#bi.pb21 .pb21-hero .btn:not(.sec):hover{background:#EEF3FF}

#bi.pb21 .kpi3{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:14px}
#bi.pb21 .kpi3 .k{position:relative;text-align:left;border:1px solid var(--line);border-top:1px solid var(--line);border-radius:16px;padding:18px 20px 16px;box-shadow:var(--sh-sm,0 2px 8px -2px rgba(16,24,40,.06));display:grid;grid-template-columns:auto 1fr;grid-template-areas:"i l" "n n" "f f";align-items:center;column-gap:12px}
#bi.pb21 .kpi3 .k>.pb21-ic{grid-area:i}
#bi.pb21 .kpi3 .k>span{grid-area:l;font-size:12px;letter-spacing:.07em}
#bi.pb21 .kpi3 .k>b{grid-area:n;font-size:38px;font-weight:750;letter-spacing:-.03em;line-height:1;margin:16px 0 12px;color:var(--txt)!important}
#bi.pb21 .kpi3 .k>.pb21-f{grid-area:f}
#bi.pb21 .pb21-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri)}
#bi.pb21 .pb21-ic .pb21-svg{width:20px;height:20px}
#bi.pb21 .kpi3 .ok .pb21-ic{background:var(--ok-s);color:var(--ok)}
#bi.pb21 .kpi3 .bad .pb21-ic{background:var(--bad-s);color:var(--bad)}
#bi.pb21 .kpi3 .mut .pb21-ic{background:var(--line2);color:var(--mut)}
#bi.pb21 .kpi3 .k>.pb21-f{display:flex;flex-direction:column;gap:7px;font-size:12.5px;font-weight:500;letter-spacing:0;text-transform:none;color:var(--mut)}
#bi.pb21 .pb21-bar{display:block;height:6px;border-radius:9px;background:var(--line2);overflow:hidden}
#bi.pb21 .pb21-bar s{display:block;height:100%;border-radius:9px;background:var(--pri);text-decoration:none;transition:width .4s}
#bi.pb21 .kpi3 .ok .pb21-bar s{background:var(--ok)}#bi.pb21 .kpi3 .bad .pb21-bar s{background:var(--bad)}#bi.pb21 .kpi3 .mut .pb21-bar s{background:var(--mut)}

#bi.pb21 .mini-kpis{grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin:0 0 20px}
#bi.pb21 .mk{flex-direction:row;align-items:center;gap:12px;border-radius:14px;padding:12px 14px;box-shadow:var(--sh-xs,0 1px 2px rgba(16,24,40,.05))}
#bi.pb21 .mk .pb21-ic{width:36px;height:36px;border-radius:10px;flex:none}
#bi.pb21 .mk .pb21-ic .pb21-svg{width:18px;height:18px}
#bi.pb21 .mk .pb21-mt{display:flex;flex-direction:column;min-width:0;gap:1px}
#bi.pb21 .mk b{color:var(--txt);font-size:19px;font-weight:750;letter-spacing:-.01em;line-height:1.2}
#bi.pb21 .mk span{font-size:12.5px;line-height:1.3}
#bi.pb21 .mk.alerta{border-color:color-mix(in srgb,var(--warn) 45%,var(--line));background:var(--card);box-shadow:inset 3px 0 0 var(--warn),var(--sh-xs,0 1px 2px rgba(16,24,40,.05))}
#bi.pb21 .mk.alerta .pb21-ic{background:var(--warn-s);color:var(--warn)}
#bi.pb21 .mk.alerta b{color:var(--warn)}
#bi.pb21 .pb21-ic,#bi.pb21 .pb21-svg,#bi.pb21 .pb21-live,#bi.pb21 .pb21-sub{pointer-events:none}

#bi.pb21 .tempo-cols{gap:18px}
#bi.pb21 .panel{border-radius:16px;box-shadow:var(--sh-sm,0 2px 8px -2px rgba(16,24,40,.06))}
#bi.pb21 .tempo-cols>.panel{overflow:hidden}
#bi.pb21 .tempo-h{padding:18px 20px 12px;gap:12px}
#bi.pb21 .pb21-hd{display:flex;align-items:center;gap:12px;min-width:0}
#bi.pb21 .pb21-hd .pb21-ic{width:36px;height:36px;border-radius:10px}
#bi.pb21 .pb21-hd h2{font-size:16.5px;font-weight:700;margin:0!important;letter-spacing:-.01em}
#bi.pb21 .pb21-sub{display:block;font-size:12.5px;color:var(--mut);font-weight:500;margin-top:1px}
#bi.pb21 .tempo-f{gap:8px;padding:2px 20px 14px;align-items:center}
#bi.pb21 .tempo-f .inp{max-width:260px;min-height:38px;border-radius:10px;padding:7px 12px 7px 36px;background:var(--soft) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23696784' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m21 21-4.3-4.3'/%3E%3C/svg%3E") 12px center/16px no-repeat;box-shadow:none}
#bi.pb21 .tempo-f .inp:focus{background-color:var(--card)}
#bi.pb21 .chip{min-height:34px;padding:6px 13px;border-radius:10px;font-size:13px;background:var(--card);transition:background .15s,color .15s,border-color .15s}
#bi.pb21 .chip:hover{border-color:#C6CBDD;color:var(--txt)}
#bi.pb21 .chip.on{background:var(--pri);border-color:var(--pri);color:#fff;box-shadow:0 4px 12px -5px rgba(26,92,255,.6)}
#bi.pb21 .tempo-cols .list{padding:0!important}
#bi.pb21 .tempo-cols>.panel .list li{padding:13px 20px;gap:12px;transition:background .12s}
#bi.pb21 .tempo-cols .list li:hover{background:var(--hover)}
#bi.pb21 .tempo-cols .list .t div:first-child{font-weight:650}
#bi.pb21 .tempo-cols .list .av,#bi.pb21 .tempo-cols .list li>img{box-shadow:0 0 0 2px var(--card),0 0 0 3px var(--line)}
#bi.pb21 .bio-tag{font-size:11.5px;padding:2px 9px;border-radius:7px}
#bi.pb21 .tempo-cols .pill{border-radius:8px;padding:4px 10px}
#bi.pb21 .tempo-cols>.panel .list li>.pill{min-width:92px;justify-content:center}
#bi.pb21 .tempo-cols>div>.panel{padding:18px 20px}
#bi.pb21 .tempo-cols>div>.panel>.pb21-hd{margin-bottom:10px}
#bi.pb21 .tempo-cols>div>.panel .list li{padding:11px 0}
#bi.pb21 .mini-foto.sm{border-radius:10px}
#bi.pb21 .mini-foto.vazia{background:var(--pri-s);color:var(--pri);font-weight:700}
#bi.pb21 .empty{padding:30px 16px;font-size:14px}
#bi.pb21 .empty::before{content:"";display:block;width:48px;height:48px;margin:0 auto 12px;border-radius:14px;background:var(--pri-s) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231A5CFF' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E") center/24px no-repeat}

@media (max-width:1100px){
  #bi.pb21 .mini-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media (max-width:900px){
  #bi.pb21 .kpi3{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:640px){
  html .tabs.pb21-t{border-radius:12px;margin-bottom:14px}
  html .tabs.pb21-t button{padding:8px 11px;font-size:13.5px}
  #bi.pb21 .pb21-hero{padding:18px;border-radius:16px;gap:14px}
  #bi.pb21 .pb21-hero .relogio{font-size:40px}
  #bi.pb21 .pb21-hero>.sp{display:none}
  #bi.pb21 .pb21-hero>.btn{flex:1 1 calc(50% - 8px)}
  #bi.pb21 .pb21-hero>#tr-totem{flex-basis:100%;order:9}
  #bi.pb21 .pb21-hero>div:first-child{flex-basis:100%}
  #bi.pb21 .kpi3{gap:10px}
  #bi.pb21 .kpi3 .k{padding:14px 14px 13px;border-radius:14px}
  #bi.pb21 .kpi3 .k>span{font-size:11px;letter-spacing:.05em}
  #bi.pb21 .kpi3 .k>b{font-size:30px;margin:12px 0 10px}
  #bi.pb21 .pb21-ic{width:34px;height:34px;border-radius:10px}
  #bi.pb21 .mini-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  #bi.pb21 .mini-kpis>.mk:last-child{grid-column:1/-1}
  #bi.pb21 .tempo-h{padding:16px 16px 10px;flex-wrap:wrap}
  #bi.pb21 .tempo-f{flex-wrap:nowrap;overflow-x:auto;padding:2px 16px 12px;scrollbar-width:none}
  #bi.pb21 .tempo-f::-webkit-scrollbar{display:none}
  #bi.pb21 .tempo-f .inp{flex:0 0 190px}
  #bi.pb21 .chip{flex:none;white-space:nowrap}
  #bi.pb21 .tempo-cols>.panel .list li{flex-wrap:wrap;padding:13px 16px}
  #bi.pb21 .tempo-cols>.panel .list li>.t{flex:1 1 calc(100% - 52px)}
  #bi.pb21 .tempo-cols>.panel .list li>.btn:first-of-type{margin-left:48px}
  #bi.pb21 .tempo-cols>.panel .list li>.pill{margin-left:auto}
  #bi.pb21 .tempo-cols>div>.panel{padding:16px}
}
html[data-theme="dark"] #bi.pb21 .pb21-hero{background:linear-gradient(130deg,#0B1630 0%,#132650 55%,#1A3A8E 100%)}
html[data-theme="dark"] #bi.pb21 .pb21-hero .btn:not(.sec){background:#1A5CFF;color:#fff;border-color:#1A5CFF}
`;
  const st = document.createElement('style');
  st.id = 'pb21-css';
  st.textContent = css;
  document.head.appendChild(st);

  function enfeitarAbas(box) {
    try {
      const t = box && box.querySelector(':scope > .tabs');
      if (!t || !box.querySelector(':scope > #bi')) return;
      t.classList.add('pb21-t');
      t.querySelectorAll('button[data-a]').forEach((b) => {
        if (b.querySelector('.pb21-svg')) return;
        const s = ic(b.dataset.a);
        if (s) b.insertAdjacentHTML('afterbegin', s);
      });
      const on = t.querySelector('button.on');
      if (on && on.scrollIntoView && t.scrollWidth > t.clientWidth) {
        const l = on.offsetLeft - (t.clientWidth - on.offsetWidth) / 2;
        t.scrollLeft = Math.max(0, l);
      }
    } catch (err) { self.__eng && __eng(err); }
  }

  function enfeitarHoje(r) {
    try {
      if (!r || r.id !== 'bi') return;
      r.classList.add('pb21');
      const h = r.querySelector('#tr-h');
      const hero = h && h.closest('.row');
      if (hero && !hero.classList.contains('pb21-hero')) {
        hero.classList.add('pb21-hero');
        const esq = h.parentElement;
        if (esq) esq.insertAdjacentHTML('afterbegin', '<div class="pb21-live"><i></i>Ao vivo</div>');
      }
      // total da equipe, lido do filtro "Todos (N)" que a tela já mostra
      let total = 0;
      const todos = r.querySelector('[data-filtro="todos"]');
      const m = todos && /\((\d+)\)/.exec(todos.textContent || '');
      if (m) total = +m[1];
      r.querySelectorAll('.kpi3 .k').forEach((k) => {
        if (k.querySelector('.pb21-ic')) return;
        const tipo = ['ok', 'bad', 'mut', 'pri'].find((c) => k.classList.contains(c)) || 'pri';
        k.insertAdjacentHTML('afterbegin', `<i class="pb21-ic">${ic(tipo)}</i>`);
        const b = k.querySelector('b');
        const n = b ? parseInt(b.textContent, 10) || 0 : 0;
        if (total > 0) {
          const pc = Math.max(0, Math.min(100, Math.round((n / total) * 100)));
          k.insertAdjacentHTML('beforeend', `<span class="pb21-f"><span class="pb21-bar"><s style="width:${pc}%"></s></span>${pc}% da equipe (${total} ${total === 1 ? 'pessoa' : 'pessoas'})</span>`);
        }
      });
      const ics = ['faces', 'relogio', 'olho', 'falhas', 'timer'];
      r.querySelectorAll('.mini-kpis > .mk').forEach((mk, i) => {
        if (mk.querySelector('.pb21-ic')) return;
        const corpo = document.createElement('span');
        corpo.className = 'pb21-mt';
        while (mk.firstChild) corpo.appendChild(mk.firstChild);
        mk.appendChild(corpo);
        mk.insertAdjacentHTML('afterbegin', `<i class="pb21-ic">${ic(ics[i] || 'ativ')}</i>`);
      });
      const th = r.querySelector('.tempo-h > h2');
      if (th && !th.closest('.pb21-hd')) {
        const w = document.createElement('div');
        w.className = 'pb21-hd';
        th.parentElement.insertBefore(w, th);
        w.insertAdjacentHTML('afterbegin', `<i class="pb21-ic">${ic('ativ')}</i>`);
        const tx = document.createElement('div');
        tx.appendChild(th);
        tx.insertAdjacentHTML('beforeend', '<span class="pb21-sub">Atualiza sozinho a cada 30 segundos</span>');
        w.appendChild(tx);
      }
      r.querySelectorAll('.tempo-cols > div > .panel > h2').forEach((h2) => {
        const k = /Atrasad/i.test(h2.textContent) ? 'relogio' : 'hist';
        const w = document.createElement('div');
        w.className = 'pb21-hd';
        h2.parentElement.insertBefore(w, h2);
        w.insertAdjacentHTML('afterbegin', `<i class="pb21-ic">${ic(k)}</i>`);
        w.appendChild(h2);
      });
    } catch (err) { self.__eng && __eng(err); }
  }

  const vTempoAntes = vTempo;
  vTempo = function (a) {
    const o = vTempoAntes.apply(this, arguments);
    enfeitarHoje(a);
    return o;
  };
  const vBioAntes = vBio;
  vBio = function (a) {
    const o = vBioAntes.apply(this, arguments);
    enfeitarAbas(a);
    return o;
  };
})();
