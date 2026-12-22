/* NEXUM · Treinamentos em vídeo (aula.html) com visual de alto padrão (22/12/2026)
   Pedido dela: "Melhore e deixe mais profissional" a página de treinamentos.
   Mesmo padrão das telas novas do NEXUM RH: faixa azul-marinho com fio dourado, painéis com ícone,
   tema escuro e celular.
   Este arquivo só muda a APARÊNCIA:
   - não muda aulas, vídeos, narração, ordem, travas, quiz, dúvidas, progresso nem o certificado;
   - os endereços e parâmetros continuam os mesmos (aula.html, ?m=rh, ?a=..., ?t=..., ?n=, ?e=);
   - os botões e campos originais continuam os mesmos (só ganham acabamento ou mudam de lugar);
   - os números do topo são contados a partir do que a página já tem carregado. Nada é gravado.
   Para voltar:
   - sem mexer no código: abrir a página com ?visual=antigo;
   - de vez: tirar a linha <script src="modulos/aula-alto-padrao-22dez.js"> do aula.html. */
(function () {
  'use strict';
  try { if (/[?&]visual=antigo\b/.test(location.search)) return; } catch (e) { }
  if (typeof CAT === 'undefined' || typeof MODS === 'undefined' || typeof trilha !== 'function') return;

  const D = document, app = D.getElementById('app');
  if (!app) return;
  const $1 = (s, r) => (r || D).querySelector(s);
  const $all = (s, r) => Array.from((r || D).querySelectorAll(s));
  const E = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (p, c) => `<svg class="${c || 'ap-svg'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    video: '<path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    trilha: '<path d="M3 6h18M3 12h18M3 18h12"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    medalha: '<circle cx="12" cy="9" r="6"/><path d="m8.5 13.8-1.5 7.2 5-3 5 3-1.5-7.2"/><path d="m10 9 1.5 1.5L14.5 7.5"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    grafico: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    voltar: '<path d="m15 18-6-6 6-6"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    duvida: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.2-2.5 3.9M12 17h.01"/>',
    balao: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
    prova: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/>',
    alerta: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>',
    legenda: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15h4M13 15h4M7 11h10"/>',
    escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'
  };
  const minDe = (arr) => Math.max(1, Math.round(arr.reduce((t, a) => t + ((a && a.dur) || 40), 0) / 60));
  const horas = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h}h${m ? String(m).padStart(2, '0') : ''}` : `${m} min`; };
  const kpi = (ic, v, rot, sub, tom) => `<div class="ap-kpi${tom ? ' t-' + tom : ''}"><span class="ap-ki">${svg(I[ic])}</span><span class="ap-kv"><b>${v}</b><span>${E(rot)}</span>${sub ? `<small>${E(sub)}</small>` : ''}</span></div>`;
  const feitasDe = (m) => { try { const l = JSON.parse(localStorage.getItem('nx-aula-direto-' + m) || '{}'); return l.feitas || {}; } catch (e) { return {}; } };

  /* ---------- estilo ---------- */
  const st = D.createElement('style');
  st.id = 'ap22-aula';
  st.textContent = `
html.ap22{--ap-ink:#0A1733;--ap-gold:#C9A45C;--ap-pri:#1A5CFF;--ap-pri2:#0F47D6;--ap-pri-s:rgba(26,92,255,.09);--ap-sh:0 1px 2px rgba(10,23,51,.04),0 12px 30px -18px rgba(10,23,51,.22);--ap-line2:#edf1f7;--bg:#f3f5f9;--line:#e4e9f1}
@media (prefers-color-scheme:dark){html.ap22:not([data-theme="light"]){--bg:#070d1c;--card:#0f182d;--tx:#e8eefc;--mut:#93a3c2;--line:#1f2b46;--ap-line2:#18233b;--ap-pri-s:rgba(90,140,255,.14);--ap-sh:0 1px 2px rgba(0,0,0,.3),0 14px 34px -20px rgba(0,0,0,.7)}}
html.ap22 body{background:var(--bg);-webkit-font-smoothing:antialiased}
html.ap22 header{position:relative;padding:0;background:linear-gradient(90deg,#060f28,#0A1A40 60%,#0E2556);box-shadow:0 1px 0 rgba(255,255,255,.04),0 10px 30px -18px rgba(3,10,30,.8)}
html.ap22 header::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.75) 30%,rgba(201,164,92,.75) 70%,transparent)}
html.ap22 header .in{max-width:1180px;min-height:64px;padding:0 20px}
html.ap22 header img{height:26px}
html.ap22 header .sub{opacity:1;color:#cfdaf3;font-size:13.5px;font-weight:500;border-left-color:rgba(255,255,255,.18)}
html.ap22 .ap-top-r{margin-left:auto;display:flex;gap:8px;align-items:center}
html.ap22 .ap-chip-top{display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:600;letter-spacing:.02em;color:#E6CF9E;padding:6px 12px;border-radius:99px;border:1px solid rgba(201,164,92,.35);background:rgba(201,164,92,.08)}
html.ap22 .ap-chip-top svg{width:15px;height:15px}
html.ap22 main{max-width:1180px;padding:28px 20px 72px;gap:20px}
html.ap22 .card{border-radius:18px;border-color:var(--line);box-shadow:var(--ap-sh);padding:24px}
html.ap22 .btn{border-radius:12px;min-height:42px;padding:10px 18px;font-weight:650;display:inline-flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(180deg,var(--ap-pri),var(--ap-pri2));box-shadow:0 8px 18px -10px rgba(26,92,255,.7);transition:filter .15s,transform .15s,box-shadow .15s}
html.ap22 .btn:hover:not(:disabled){filter:brightness(1.06)}
html.ap22 .btn:active:not(:disabled){transform:translateY(1px)}
html.ap22 .btn.sec{background:var(--card);color:var(--tx);border:1px solid var(--line);box-shadow:none}
html.ap22 .btn.sec:hover:not(:disabled){filter:none;border-color:#b9c6dc;background:var(--bg)}
html.ap22 .btn:disabled{box-shadow:none}
html.ap22 .btn .ap-svg{width:17px;height:17px}
html.ap22 .btn:focus-visible,html.ap22 .ls button:focus-visible,html.ap22 a:focus-visible{outline:2px solid var(--ap-gold);outline-offset:2px}

/* faixa de abertura */
html.ap22 .ap-hero{position:relative;overflow:hidden;border:0!important;border-radius:22px!important;padding:30px 32px 26px!important;color:#fff;
  background:radial-gradient(120% 140% at 100% 0%,rgba(46,147,255,.30) 0%,rgba(46,147,255,0) 46%),radial-gradient(90% 120% at 0% 100%,rgba(18,80,212,.35) 0%,rgba(18,80,212,0) 55%),linear-gradient(135deg,#071230 0%,#0C1D45 45%,#123073 100%)!important;
  box-shadow:0 22px 44px -24px rgba(7,18,48,.7)!important;isolation:isolate}
html.ap22 .ap-hero::before{content:"";position:absolute;inset:0;z-index:-1;opacity:.55;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:32px 32px;-webkit-mask-image:linear-gradient(110deg,transparent 30%,#000 100%);mask-image:linear-gradient(110deg,transparent 30%,#000 100%)}
html.ap22 .ap-hero::after{content:"";position:absolute;left:32px;right:32px;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.85),transparent)}
html.ap22 .ap-hero-top{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap}
html.ap22 .ap-hero-tx{flex:1;min-width:240px}
html.ap22 .ap-eye{display:inline-flex;align-items:center;gap:8px;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#E6CF9E;margin:0 0 10px}
html.ap22 .ap-eye i{width:6px;height:6px;border-radius:50%;background:var(--ap-gold);box-shadow:0 0 0 4px rgba(201,164,92,.18)}
html.ap22 .ap-hero h1{font-size:30px;line-height:1.15;letter-spacing:-.025em;font-weight:750;margin:0 0 8px;color:#fff}
html.ap22 .ap-hero p.mut,html.ap22 .ap-hero .mut{color:rgba(235,241,255,.82)!important;font-size:15px;line-height:1.6;max-width:720px;margin:0}
html.ap22 .ap-hero a:not(.btn){color:#E6CF9E}
html.ap22 .ap-hero .btn{background:#fff;color:#0A1733;border:1px solid #fff;box-shadow:0 8px 22px -10px rgba(0,0,0,.55)}
html.ap22 .ap-hero .btn:hover{background:#EEF3FF;filter:none}
html.ap22 .ap-hero .btn.sec,html.ap22 .ap-hero .ap-bt-v{background:rgba(255,255,255,.07);color:#fff;border-color:rgba(255,255,255,.22);box-shadow:none;backdrop-filter:blur(6px)}
html.ap22 .ap-hero .btn.sec:hover,html.ap22 .ap-hero .ap-bt-v:hover{background:rgba(255,255,255,.14)}
html.ap22 .ap-bt-v{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:8px 14px 8px 10px;border-radius:12px;border:1px solid;font-weight:600;font-size:14px;text-decoration:none}
html.ap22 .ap-bt-v svg{width:17px;height:17px}
html.ap22 .ap-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:22px}
html.ap22 .ap-kpi{display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.10);min-width:0}
html.ap22 .ap-ki{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.10);color:#BFD5FF}
html.ap22 .ap-ki svg{width:20px;height:20px}
html.ap22 .ap-kpi.t-ok .ap-ki{background:rgba(59,212,140,.16);color:#7BE7B5}
html.ap22 .ap-kpi.t-gold .ap-ki{background:rgba(201,164,92,.18);color:#E6CF9E}
html.ap22 .ap-kv{min-width:0}
html.ap22 .ap-kv b{display:block;font-size:22px;line-height:1.15;font-weight:700;letter-spacing:-.02em;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html.ap22 .ap-kv span{display:block;font-size:11.5px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:rgba(214,226,250,.72);margin-top:2px}
html.ap22 .ap-kv small{display:block;font-size:12.5px;color:rgba(214,226,250,.6);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html.ap22 .ap-oculto{display:none!important}

/* catálogo: busca e resultados */
html.ap22 .hero .bus{max-width:680px;margin-top:22px;border-radius:14px;padding:0 16px;box-shadow:0 14px 30px -16px rgba(0,0,0,.6);border:1px solid #fff}
html.ap22 .hero .bus:focus-within{border-color:var(--ap-gold);box-shadow:0 0 0 4px rgba(201,164,92,.22),0 14px 30px -16px rgba(0,0,0,.6)}
html.ap22 .hero .bus svg{color:#5b6b88}
html.ap22 .hero .bus input{padding:15px 0;font-size:15px}
html.ap22 .hero .res{max-width:680px;border-radius:14px;padding:8px;box-shadow:0 20px 40px -18px rgba(0,0,0,.6)}
html.ap22 .hero .res a{border-radius:10px;padding:10px 12px}
html.ap22 .hero .res .tic.sm{background:linear-gradient(135deg,#0C1D45,#1A47B8);color:#E6CF9E}

/* títulos de seção e painéis */
html.ap22 .ap-sec{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:6px 2px -4px}
html.ap22 .ap-sec h2{margin:0;font-size:19px;font-weight:700;letter-spacing:-.015em}
html.ap22 .ap-sec p{margin:3px 0 0;color:var(--mut);font-size:14px}
html.ap22 .ap-h{display:flex;align-items:center;gap:12px;margin:0 0 18px;padding-bottom:16px;border-bottom:1px solid var(--ap-line2)}
html.ap22 .ap-hi{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:var(--ap-pri);background:var(--ap-pri-s);box-shadow:inset 0 0 0 1px rgba(26,92,255,.10)}
html.ap22 .ap-hi svg{width:20px;height:20px}
html.ap22 .ap-h .ap-ht{flex:1;min-width:0}
html.ap22 .ap-h .ap-ht small{display:block;font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}
html.ap22 .ap-h h2{margin:2px 0 0!important;font-size:18px;font-weight:700;letter-spacing:-.015em;line-height:1.3}
html.ap22 .ap-pill{flex:none;display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:650;padding:5px 11px;border-radius:99px;background:var(--ap-pri-s);color:var(--ap-pri);font-variant-numeric:tabular-nums;white-space:nowrap}
html.ap22 .ap-pill svg{width:14px;height:14px}
html.ap22 .ap-pill.ok{background:rgba(22,163,74,.1);color:#15803d}
@media (prefers-color-scheme:dark){html.ap22:not([data-theme="light"]) .ap-pill{color:#9dbbff}html.ap22:not([data-theme="light"]) .ap-pill.ok{color:#6ee7a6}}

/* catálogo: cartões das trilhas */
html.ap22 .trs{grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}
html.ap22 .tr{padding:0!important;gap:0;overflow:hidden;position:relative}
html.ap22 .tr::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--ap-pri),#5B8CFF);opacity:0;transition:opacity .15s}
html.ap22 .tr:hover,html.ap22 .tr:focus-visible{transform:translateY(-3px);border-color:rgba(26,92,255,.45);box-shadow:0 22px 40px -22px rgba(10,23,51,.38)}
html.ap22 .tr:hover::before,html.ap22 .tr:focus-visible::before{opacity:1}
html.ap22 .ap-tr-c{display:flex;flex-direction:column;gap:10px;padding:22px 22px 18px;flex:1}
html.ap22 .ap-tr-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
html.ap22 .tr .tic{width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#0A1733,#173A86);color:#E6CF9E;box-shadow:inset 0 0 0 1px rgba(201,164,92,.25),0 8px 18px -10px rgba(10,23,51,.6)}
html.ap22 .tr b.ap-tr-t{font-size:17px;font-weight:700;letter-spacing:-.015em;line-height:1.3}
html.ap22 .tr .ap-tr-d{color:var(--mut);font-size:14px;line-height:1.55;flex:1}
html.ap22 .ap-meta{display:flex;flex-wrap:wrap;gap:6px}
html.ap22 .ap-meta span{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:600;color:var(--mut);padding:4px 9px;border-radius:8px;background:var(--bg);border:1px solid var(--ap-line2);font-variant-numeric:tabular-nums}
html.ap22 .ap-meta svg{width:14px;height:14px}
html.ap22 .ap-pg{display:flex;align-items:center;gap:10px;font-size:12.5px;font-weight:600;color:var(--mut);font-variant-numeric:tabular-nums}
html.ap22 .ap-pg i{flex:1;height:6px;border-radius:99px;background:var(--ap-line2);overflow:hidden;position:relative}
html.ap22 .ap-pg i s{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,var(--ap-pri),#C9A45C);border-radius:99px}
html.ap22 .ap-tr-f{display:flex;align-items:center;justify-content:space-between;padding:14px 22px;border-top:1px solid var(--ap-line2);font-weight:650;color:var(--ap-pri);font-size:14.5px}
html.ap22 .ap-tr-f .ap-arr{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--ap-pri-s);transition:background .15s,color .15s}
html.ap22 .ap-tr-f .ap-arr svg{width:16px;height:16px}
html.ap22 .tr:hover .ap-arr{background:var(--ap-pri);color:#fff}

/* página da aula */
html.ap22 .ap-hero .bar{height:8px;margin:20px 0 0;background:rgba(255,255,255,.12)}
html.ap22 .ap-hero .bar i{background:linear-gradient(90deg,#5B8CFF,#C9A45C)}
html.ap22 .grid{grid-template-columns:minmax(0,1fr) 360px;gap:20px}
@media (max-width:900px){html.ap22 .grid{grid-template-columns:1fr}}
html.ap22 .pl video{border-radius:14px;background:#050b1a;box-shadow:0 18px 36px -22px rgba(5,11,26,.8)}
html.ap22 .ct{margin-top:12px;padding:8px;border-radius:14px;background:var(--bg);border:1px solid var(--ap-line2);gap:10px}
html.ap22 .ct #pp{width:44px;height:44px;min-height:44px;padding:0;border-radius:50%}
html.ap22 .ct .btn.sec.sm{width:40px;height:40px;min-height:40px;padding:0;border-radius:11px}
html.ap22 .pb{height:8px}
html.ap22 .pb s{background:rgba(201,164,92,.35)}
html.ap22 .pb i{background:linear-gradient(90deg,var(--ap-pri),#5B8CFF)}
html.ap22 .tm{font-weight:600;min-width:84px;text-align:right}
html.ap22 .pl .msg{display:flex;gap:8px;align-items:flex-start;margin:14px 0 0;padding:10px 12px;border-radius:12px;background:var(--ap-pri-s);color:var(--tx);font-size:13.5px}
html.ap22 .pl .msg::before{content:"";flex:none;width:16px;height:16px;margin-top:1px;background:var(--ap-pri);-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M12 11v5M12 8h.01'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M12 11v5M12 8h.01'/%3E%3C/svg%3E") center/contain no-repeat}
html.ap22 .ap-acoes{margin-top:16px!important;padding-top:16px;border-top:1px solid var(--ap-line2)}
html.ap22 .cont{border-radius:14px;background:linear-gradient(90deg,rgba(26,92,255,.10),rgba(201,164,92,.10));border:1px solid rgba(26,92,255,.18);padding:12px 14px}
html.ap22 .ls{gap:8px;max-height:calc(100vh - 220px);padding-right:4px}
html.ap22 .ls button{padding:11px 12px;border-radius:13px;border-color:var(--ap-line2);transition:border-color .15s,background .15s}
html.ap22 .ls button:not([disabled]):hover{border-color:rgba(26,92,255,.4);background:var(--ap-pri-s)}
html.ap22 .ls .i{flex:0 0 30px;height:30px;font-size:12.5px;background:var(--bg);border:1px solid var(--line);color:var(--mut);font-variant-numeric:tabular-nums}
html.ap22 .ls .ok .i{background:#16a34a;border-color:#16a34a;color:#fff}
html.ap22 .ls .on button{border-color:var(--ap-pri);background:var(--ap-pri-s);box-shadow:inset 3px 0 0 var(--ap-pri)}
html.ap22 .ls .on .i{background:var(--ap-pri);border-color:var(--ap-pri);color:#fff}
html.ap22 .ls .on.ok .i{background:#16a34a;border-color:#16a34a}
html.ap22 .ls .on b::after{content:"Assistindo";display:inline-block;margin-left:8px;padding:1px 7px;border-radius:99px;font-size:10.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;vertical-align:1px;color:#8a6a2c;background:rgba(201,164,92,.18)}
@media (prefers-color-scheme:dark){html.ap22:not([data-theme="light"]) .ls .on b::after{color:#E6CF9E}}
html.ap22 .ls button[disabled]{opacity:.55}
html.ap22 .dv textarea{border-radius:12px;padding:12px 14px;background:var(--bg)}
html.ap22 .dv textarea:focus{outline:0;border-color:var(--ap-pri);box-shadow:0 0 0 4px var(--ap-pri-s)}
html.ap22 .dvl li{border-radius:14px;padding:12px 14px;border-color:var(--ap-line2);background:var(--bg)}

/* quiz */
html.ap22 #qz{padding:24px}
html.ap22 .q{border-radius:16px;border-color:var(--ap-line2);padding:16px 18px 12px;margin:0 0 14px;background:var(--card)}
html.ap22 .q legend{font-size:15.5px;font-weight:650;padding:0 8px}
html.ap22 .q label{padding:10px 12px;margin:4px 0;border-radius:12px;border:1px solid var(--ap-line2);transition:border-color .15s,background .15s;align-items:center}
html.ap22 .q label:hover{border-color:rgba(26,92,255,.35)}
html.ap22 .q label:has(input:checked){border-color:var(--ap-pri);background:var(--ap-pri-s)}
html.ap22 .q input{accent-color:var(--ap-pri);width:17px;height:17px;flex:none}
html.ap22 .q.ok{border-color:#16a34a;box-shadow:inset 3px 0 0 #16a34a}
html.ap22 .q.bad{border-color:#c62d46;box-shadow:inset 3px 0 0 #c62d46}
html.ap22 .q .qx{margin:8px 4px 4px;font-size:13.5px}

/* concluído e erro */
html.ap22 .ap-fim{text-align:left}
html.ap22 .ap-medalha{flex:none;width:72px;height:72px;border-radius:20px;display:grid;place-items:center;color:#0A1733;background:linear-gradient(135deg,#F3DFAE,#C9A45C);box-shadow:0 0 0 6px rgba(201,164,92,.16),0 16px 30px -14px rgba(201,164,92,.7)}
html.ap22 .ap-medalha svg{width:36px;height:36px}
html.ap22 .ap-fim .ap-hero-act{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}
html.ap22 .erro{display:flex;flex-direction:column;align-items:center;gap:6px;padding:48px 24px!important}
html.ap22 .ap-erro-i{width:56px;height:56px;border-radius:16px;display:grid;place-items:center;color:#b45309;background:rgba(245,158,11,.12);margin-bottom:8px}
html.ap22 .ap-erro-i svg{width:28px;height:28px}

@media (max-width:860px){html.ap22 .ap-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){
  html.ap22 main{padding:16px 12px 56px;gap:14px}
  html.ap22 header .in{min-height:56px;padding:0 14px}
  html.ap22 .ap-chip-top{display:none}
  html.ap22 .ap-hero{padding:22px 18px 18px!important;border-radius:18px!important}
  html.ap22 .ap-hero::after{left:18px;right:18px}
  html.ap22 .ap-hero h1{font-size:23px}
  html.ap22 .ap-hero p.mut,html.ap22 .ap-hero .mut{font-size:14px}
  html.ap22 .ap-kpis{gap:8px;margin-top:16px}
  html.ap22 .ap-kpi{padding:10px;gap:9px}
  html.ap22 .ap-ki{width:32px;height:32px;border-radius:10px}
  html.ap22 .ap-ki svg{width:17px;height:17px}
  html.ap22 .ap-kv b{font-size:17px}
  html.ap22 .ap-kv span{font-size:10.5px}
  html.ap22 .ap-kv small{display:none}
  html.ap22 .card{padding:18px}
  html.ap22 .ct{flex-wrap:wrap}
  html.ap22 .ct .pb{order:5;flex-basis:100%}
  html.ap22 .tm{min-width:0;margin-right:auto}
  html.ap22 .ap-fim .ap-hero-top{flex-direction:column;gap:14px}
  html.ap22 .ap-medalha{width:56px;height:56px;border-radius:16px}
  html.ap22 .ap-medalha svg{width:28px;height:28px}
  html.ap22 .ap-fim .ap-hero-act .btn{flex:1 1 auto}
  html.ap22 .ap-acoes .btn{flex:1 1 auto;white-space:nowrap;padding:10px 14px;font-size:14.5px}
}`;
  D.head.appendChild(st);
  D.documentElement.classList.add('ap22');

  /* topo: selo à direita */
  const hin = $1('header .in');
  if (hin && !$1('.ap-top-r', hin)) hin.insertAdjacentHTML('beforeend', `<div class="ap-top-r"><span class="ap-chip-top">${svg(I.legenda)}Aulas com narração e legenda</span></div>`);

  /* ---------- telas ---------- */
  function telaCatalogo(hero) {
    const tr = Object.keys(MODS).map((m) => ({ m, a: trilha(m) })).filter((t) => t.a.length);
    hero.classList.add('ap-hero');
    const tag = $1('.tag', hero);
    if (tag) { tag.className = 'ap-eye'; tag.innerHTML = '<i></i>Central de treinamento NEXUM'; }
    const totMin = minDe(CAT);
    hero.insertAdjacentHTML('beforeend', `<div class="ap-kpis">
      ${kpi('video', CAT.length, 'aulas narradas', 'telas de verdade, com legenda')}
      ${kpi('trilha', tr.length, 'trilhas', 'cada uma em ordem, do começo ao fim')}
      ${kpi('relogio', horas(totMin), 'de conteúdo', 'em aulas curtas')}
      ${kpi('medalha', 'Certificado', 'ao concluir', 'com carga horária', 'gold')}</div>`);
    const trs = $1('.trs');
    if (trs) {
      trs.insertAdjacentHTML('beforebegin', `<div class="ap-sec"><div><h2>Trilhas de treinamento</h2><p>Escolha por onde começar. A próxima aula libera quando a atual termina.</p></div></div>`);
      $all('a.tr', trs).forEach((a) => {
        const m = (a.getAttribute('href') || '').replace(/^.*[?&]m=([^&]+).*$/, '$1');
        if (!MODS[m]) return;
        const aulas = trilha(m), f = feitasDe(m), n = aulas.filter((x) => f[x.id]).length, pct = Math.round(n / aulas.length * 100);
        const ico = $1('.tic', a) ? $1('.tic', a).outerHTML : '';
        a.innerHTML = `<div class="ap-tr-c"><div class="ap-tr-top">${ico}${n ? `<span class="ap-pill${n >= aulas.length ? ' ok' : ''}">${n >= aulas.length ? 'Concluída' : 'Em andamento'}</span>` : ''}</div>
          <b class="ap-tr-t">${E(MODS[m][0])}</b><span class="ap-tr-d">${E(MODS[m][1])}</span>
          <span class="ap-meta"><span>${svg(I.video)}${aulas.length} aulas</span><span>${svg(I.relogio)}${minDe(aulas)} min</span></span>
          ${n ? `<span class="ap-pg"><i><s style="width:${pct}%"></s></i>${pct}%</span>` : ''}</div>
          <span class="ap-tr-f">${n ? (n >= aulas.length ? 'Rever as aulas' : 'Continuar de onde parei') : 'Começar a trilha'}<span class="ap-arr">${svg(I.seta)}</span></span>`;
        a.setAttribute('aria-label', `${MODS[m][0]}: ${aulas.length} aulas, ${minDe(aulas)} minutos${n ? `, ${pct}% feito` : ''}`);
      });
    }
  }

  function telaAula(top) {
    if (typeof L === 'undefined' || !L || !Array.isArray(lista) || !lista.length) return;
    const n = lista.filter((a) => P.feitas[a.id]).length, pct = Math.round(n / lista.length * 100);
    const resta = lista.filter((a) => !P.feitas[a.id]), restaMin = resta.length ? minDe(resta) : 0;
    const temQuiz = typeof QUIZ !== 'undefined' && QUIZ[L.mod] && QUIZ[L.mod].length;
    const quizOk = !temQuiz || (P.quiz && P.quiz.acertos === P.quiz.total);
    top.classList.add('ap-hero');
    const h1 = $1('h1', top), p = $1('p', top), bar = $1('.bar', top), lbl = bar && bar.nextElementSibling;
    if (lbl) lbl.classList.add('ap-oculto');
    const link = p && $1('a[href="aula.html"]', p);
    if (link) link.classList.add('ap-oculto');
    const wrap = D.createElement('div'); wrap.className = 'ap-hero-top';
    const tx = D.createElement('div'); tx.className = 'ap-hero-tx';
    tx.insertAdjacentHTML('beforeend', `<span class="ap-eye"><i></i>Trilha · ${E(MODS[L.mod][0])}</span>`);
    if (h1) tx.appendChild(h1);
    if (p) tx.appendChild(p);
    wrap.appendChild(tx);
    if (link) wrap.insertAdjacentHTML('beforeend', `<a class="ap-bt-v" href="aula.html">${svg(I.voltar)}Todas as trilhas</a>`);
    top.insertBefore(wrap, top.firstChild);
    const cert = n >= lista.length && quizOk ? 'Liberado' : temQuiz ? 'No fim' : 'No fim';
    top.insertAdjacentHTML('beforeend', `<div class="ap-kpis">
      ${kpi('ok', `${n} de ${lista.length}`, 'aulas concluídas', '', 'ok')}
      ${kpi('grafico', pct + '%', 'da trilha', n ? 'progresso salvo' : 'comece pela aula 1')}
      ${kpi('relogio', restaMin ? horas(restaMin) : 'Nenhum', 'tempo restante', restaMin ? 'para terminar as aulas' : 'todas assistidas')}
      ${kpi('medalha', cert, 'certificado', temQuiz ? 'depois do quiz final' : 'ao terminar as aulas', 'gold')}</div>`);
    if (bar) top.appendChild(bar);

    /* player */
    const pl = $1('#pl'), h2 = pl && $1('h2', pl);
    if (h2 && atual) {
      const i = lista.indexOf(atual);
      const head = D.createElement('div'); head.className = 'ap-h';
      head.innerHTML = `<span class="ap-hi">${svg(I.video)}</span><span class="ap-ht"><small>Aula ${i + 1} de ${lista.length}</small></span><span class="ap-pill">${svg(I.relogio)}${Math.max(1, Math.round((atual.dur || 40) / 60))} min</span>`;
      h2.textContent = atual.titulo;
      $1('.ap-ht', head).appendChild(h2);
      pl.insertBefore(head, pl.firstChild);
      const acoes = $1('#dvb') && $1('#dvb').parentElement;
      if (acoes) acoes.classList.add('ap-acoes');
      const dvb = $1('#dvb'); if (dvb) dvb.insertAdjacentHTML('afterbegin', svg(I.duvida));
    }
    /* lista de aulas */
    const ls = $1('.ls'), sec = ls && ls.closest('section'), h2l = sec && $1('h2', sec);
    if (h2l) {
      const head = D.createElement('div'); head.className = 'ap-h';
      head.innerHTML = `<span class="ap-hi">${svg(I.lista)}</span><span class="ap-ht"><small>Conteúdo da trilha</small></span><span class="ap-pill${n >= lista.length ? ' ok' : ''}">${n}/${lista.length}</span>`;
      h2l.textContent = 'Aulas';
      $1('.ap-ht', head).appendChild(h2l);
      sec.insertBefore(head, sec.firstChild);
      const on = $1('.on', ls); if (on) setTimeout(() => { try { ls.scrollTop = Math.max(0, on.offsetTop - ls.offsetTop - 80); } catch (e) { } }, 0);
    }
    /* dúvidas */
    [['#dv', I.balao, 'Enviar dúvida'], ['#mdv', I.balao, 'Respostas']].forEach(([s, ic, rot]) => {
      const c = $1(s), t = c && $1('h2', c); if (!t) return;
      const head = D.createElement('div'); head.className = 'ap-h';
      head.innerHTML = `<span class="ap-hi">${svg(ic)}</span><span class="ap-ht"><small>${rot}</small></span>`;
      $1('.ap-ht', head).appendChild(t); c.insertBefore(head, c.firstChild);
    });
  }

  function telaQuiz(top) {
    top.classList.add('ap-hero');
    const Q = (typeof QUIZ !== 'undefined' && L && QUIZ[L.mod]) || [];
    const h1 = $1('h1', top), p = $1('p', top);
    const tx = D.createElement('div'); tx.className = 'ap-hero-tx';
    tx.insertAdjacentHTML('beforeend', `<span class="ap-eye"><i></i>Avaliação final · ${E(MODS[L.mod][0])}</span>`);
    if (h1) tx.appendChild(h1); if (p) tx.appendChild(p);
    top.insertBefore(tx, top.firstChild);
    top.insertAdjacentHTML('beforeend', `<div class="ap-kpis">
      ${kpi('prova', Q.length, 'perguntas', 'sobre as aulas da trilha')}
      ${kpi('ok', `${lista.length} de ${lista.length}`, 'aulas assistidas', '', 'ok')}
      ${kpi('alerta', 'Todas', 'para passar', 'pode tentar de novo')}
      ${kpi('medalha', 'Certificado', 'ao acertar tudo', '', 'gold')}</div>`);
  }

  function telaFim(card) {
    card.classList.add('ap-hero', 'ap-fim');
    const b = $1('b', card), p = $1('p', card), bts = p && p.nextElementSibling;
    const min = minDe(lista), temQuiz = typeof QUIZ !== 'undefined' && QUIZ[L.mod] && QUIZ[L.mod].length;
    const ult = Object.values(P.feitas || {}).sort().pop();
    const top = D.createElement('div'); top.className = 'ap-hero-top';
    top.innerHTML = `<span class="ap-medalha">${svg(I.medalha)}</span>`;
    const tx = D.createElement('div'); tx.className = 'ap-hero-tx';
    tx.insertAdjacentHTML('beforeend', `<span class="ap-eye"><i></i>Trilha concluída · ${E(MODS[L.mod][0])}</span>`);
    if (b) { const h = D.createElement('h1'); h.textContent = b.textContent; b.replaceWith(h); tx.appendChild(h); }
    if (p) tx.appendChild(p);
    if (bts) { bts.removeAttribute('style'); bts.className = 'ap-hero-act'; tx.appendChild(bts); }
    top.appendChild(tx);
    card.insertBefore(top, card.firstChild);
    card.insertAdjacentHTML('beforeend', `<div class="ap-kpis">
      ${kpi('ok', lista.length, 'aulas assistidas', 'todas até o fim', 'ok')}
      ${kpi('relogio', horas(min), 'carga horária', 'do certificado')}
      ${kpi('prova', temQuiz && P.quiz ? `${P.quiz.acertos} de ${P.quiz.total}` : 'Sem quiz', 'quiz final', temQuiz ? 'acertos' : 'nesta trilha')}
      ${kpi('medalha', ult ? new Date(ult).toLocaleDateString('pt-BR') : 'Hoje', 'concluído em', '', 'gold')}</div>`);
  }

  function telaErro(card) {
    if ($1('.ap-erro-i', card)) return;
    card.insertAdjacentHTML('afterbegin', `<span class="ap-erro-i">${svg(I.alerta)}</span>`);
  }

  /* decide qual tela está aberta e aplica o acabamento uma vez */
  function decorar() {
    const c = app.firstElementChild;
    if (!c || c.dataset.ap22) return;
    try {
      if (c.classList.contains('hero')) telaCatalogo(c);
      else if ($1('#pl', app)) telaAula(c);
      else if ($1('#qz', app)) telaQuiz(c);
      else if (c.classList.contains('fim')) telaFim(c);
      else if (c.classList.contains('erro')) telaErro(c);
      else return;
      c.dataset.ap22 = '1';
    } catch (e) { try { console.warn('visual aulas:', e && e.message); } catch (x) { } }
  }
  decorar();
  new MutationObserver(decorar).observe(app, { childList: true });
})();
