/* NEXUM RH · telas com visual de alto padrão (22/12/2026)
   Pedido dela: melhorar as telas Contratos e documentos, Cartão Ponto, Férias, Reuniões por vídeo,
   Holerite, Demissão, Admissão e a janela Nova admissão, com cara de empresa de alto padrão.
   22/12 à tarde: também Adiantamentos & Vales (adiant) e Financeiro (fin).
   Este arquivo só muda a APARÊNCIA:
   - faixa de abertura escura em cada tela, com um resumo em números e os botões principais;
   - painéis, abas, tabelas, campos, botões, avisos e etiquetas com acabamento novo;
   - a janela Nova admissão com seções, área de foto dos documentos e rodapé novo.
   Os números do resumo só são CONTADOS a partir do que a tela já mostra ou do que já está carregado;
   nada é gravado no banco, nenhum cálculo (folha, rescisão, férias, ponto) muda, e os botões
   originais são só mudados de lugar, com os mesmos comandos. Biometria e câmera não são tocadas.
   Para voltar:
   - uma tela só: tirar o nome dela da lista TELAS abaixo;
   - tudo, sem mexer no código: abrir o sistema com ?visual=antigo;
   - tudo, de vez: tirar a linha <script src="modulos/rh-telas-alto-padrao-22dez.js"> do index.html
     (e do src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof go !== 'function') return;
  try { if (/[?&]visual=antigo\b/.test(location.search)) return; } catch (e) { }

  /* Cada tela pode ser desligada sozinha: é só tirar o nome dela daqui. */
  const TELAS = ['docs', 'ponto', 'ferias', 'reuniao', 'folha', 'resc', 'adm', 'janela-admissao', 'adiant', 'fin'];
  const LIG = new Set(TELAS);

  const D = document;
  const $1 = (s, r) => (r || D).querySelector(s);
  const $all = (s, r) => Array.from((r || D).querySelectorAll(s));
  const E = (v) => (typeof esc === 'function' ? esc(v) : String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const svg = (p, c) => `<svg class="${c || 'ap-svg'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    pena: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    pessoas: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    pasta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alerta: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5M12 18h.01"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    aviao: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"/>',
    video: '<path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    ata: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>',
    dinheiro: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    grafico: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
    saida: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    entrada: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5M15 12H3"/>',
    calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h4"/>',
    carta: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    voltar: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    cadeado: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"/><circle cx="12" cy="13" r="3.5"/>',
    usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    maleta: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20"/>',
    escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    raio: '<path d="M13 2 3 14h9l-1 8 10-12h-9Z"/>',
    ajuste: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>',
    setor: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    cofre: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M12 9v-1M15 12h1M7 20v1M17 20v1"/>'
  };

  const num = (t) => { const m = String(t || '').match(/\d+/); return m ? +m[0] : 0; };
  const hojeIso = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const brIso = (t) => { const m = String(t || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
  const seguro = (f, padrao) => { try { const v = f(); return v == null ? padrao : v; } catch (e) { return padrao; } };
  const ativosN = () => seguro(() => (typeof ativos === 'function' ? ativos().length : null), null);
  const linhas = (tabela) => (tabela ? $all('tbody > tr', tabela).filter((tr) => tr.children.length > 1) : []);
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  /* ---------------- estilo ---------------- */
  const CSS = `
#view.ap22{--ap-ink:#0A1733;--ap-ink2:#13244D;--ap-line:var(--line);--ap-sh:0 1px 2px rgba(10,23,51,.04),0 10px 28px -16px rgba(10,23,51,.18);--ap-gold:#C9A45C}
#view.ap22 .ap-hero{position:relative;overflow:hidden;border-radius:20px;padding:24px 26px 22px;margin:0 0 22px;color:#fff;
  background:radial-gradient(120% 140% at 100% 0%,rgba(46,147,255,.30) 0%,rgba(46,147,255,0) 46%),radial-gradient(90% 120% at 0% 100%,rgba(18,80,212,.35) 0%,rgba(18,80,212,0) 55%),linear-gradient(135deg,#071230 0%,#0C1D45 45%,#123073 100%);
  box-shadow:0 18px 40px -22px rgba(7,18,48,.65);isolation:isolate}
#view.ap22 .ap-hero::before{content:"";position:absolute;inset:0;z-index:-1;opacity:.5;
  background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:32px 32px;
  -webkit-mask-image:linear-gradient(110deg,transparent 30%,#000 100%);mask-image:linear-gradient(110deg,transparent 30%,#000 100%)}
#view.ap22 .ap-hero::after{content:"";position:absolute;left:26px;right:26px;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.85),transparent)}
#view.ap22 .ap-hero-top{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap}
#view.ap22 .ap-hero-tx{flex:1;min-width:240px}
#view.ap22 .ap-eye{display:inline-flex;align-items:center;gap:8px;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#E6CF9E}
#view.ap22 .ap-eye i{width:6px;height:6px;border-radius:50%;background:var(--ap-gold);box-shadow:0 0 0 4px rgba(201,164,92,.18)}
#view.ap22 .ap-hero-tx p{margin:8px 0 0;font-size:14.5px;line-height:1.55;color:rgba(235,241,255,.82);max-width:720px}
#view.ap22 .ap-hero-act{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:flex-end}
#view.ap22 .ap-hero-act:empty{display:none}
#view.ap22 .ap-hero .btn{min-height:42px;border-radius:12px;padding:10px 18px;font-weight:650;background:#fff;color:#0A1733;border:1px solid #fff;box-shadow:0 8px 22px -10px rgba(0,0,0,.55)}
#view.ap22 .ap-hero .btn:hover{background:#EEF3FF}
#view.ap22 .ap-hero .btn.sec,#view.ap22 .ap-hero .btn.ghost{background:rgba(255,255,255,.07);color:#fff;border-color:rgba(255,255,255,.22);box-shadow:none;backdrop-filter:blur(6px)}
#view.ap22 .ap-hero .btn.sec:hover,#view.ap22 .ap-hero .btn.ghost:hover{background:rgba(255,255,255,.14)}
#view.ap22 .ap-hero .btn svg{width:17px;height:17px}
#view.ap22 .ap-kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin-top:20px}
#view.ap22 .ap-kpi{display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.10);min-width:0}
#view.ap22 .ap-kpi .ap-ki{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.10);color:#BFD5FF}
#view.ap22 .ap-kpi .ap-ki svg{width:20px;height:20px}
#view.ap22 .ap-kpi.t-ok .ap-ki{background:rgba(59,212,140,.16);color:#7BE7B5}
#view.ap22 .ap-kpi.t-warn .ap-ki{background:rgba(242,179,74,.16);color:#F6CC7E}
#view.ap22 .ap-kpi.t-gold .ap-ki{background:rgba(201,164,92,.18);color:#E6CF9E}
#view.ap22 .ap-kv{min-width:0}
#view.ap22 .ap-kv b{display:block;font-size:23px;line-height:1.15;font-weight:700;letter-spacing:-.02em;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#view.ap22 .ap-kv span{display:block;font-size:11.5px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:rgba(214,226,250,.72);margin-top:2px}
#view.ap22 .ap-kv small{display:block;font-size:12.5px;color:rgba(214,226,250,.62);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#view.ap22 .ap-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:20px}
#view.ap22 .ap-tiles .btn{justify-content:flex-start;gap:12px;min-height:58px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.06);color:#fff;border:1px solid rgba(255,255,255,.12);box-shadow:none;white-space:normal;text-align:left;line-height:1.3}
#view.ap22 .ap-tiles .btn:hover{background:rgba(255,255,255,.13);border-color:rgba(255,255,255,.24)}
#view.ap22 .ap-tiles .btn .ap-ti{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.10);color:#BFD5FF}
#view.ap22 .ap-tiles .btn .ap-ti svg{width:18px;height:18px}
#view.ap22 .ap-oculto{display:none!important}

/* painéis */
#view.ap22 .panel{border-radius:18px;border:1px solid var(--ap-line);box-shadow:var(--ap-sh);padding:24px;margin-bottom:20px;background:var(--card)}
#view.ap22 .panel>h2,#view.ap22 .panel .panel-head>h2,#view.ap22 .panel>.row h2{font-size:17px;font-weight:700;letter-spacing:-.015em;color:var(--txt)}
#view.ap22 .ap-h{display:flex;align-items:center;gap:12px;margin:0 0 18px;padding-bottom:16px;border-bottom:1px solid var(--line2)}
#view.ap22 .ap-h .ap-hi{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:var(--pri);background:var(--pri-s);box-shadow:inset 0 0 0 1px rgba(26,92,255,.10)}
#view.ap22 .ap-h .ap-hi svg{width:19px;height:19px}
#view.ap22 .ap-h h2{margin:0!important}
#view.ap22 .ap-h .sp{flex:1}
#view.ap22 .panel-head.ap-h{margin-bottom:18px}
#view.ap22 .ap-hrow{align-items:center!important}
#view.ap22 .ap-hrow>.ap-hi{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:var(--pri);background:var(--pri-s);box-shadow:inset 0 0 0 1px rgba(26,92,255,.10);align-self:flex-start}
#view.ap22 .ap-hrow>.ap-hi svg{width:19px;height:19px}

/* abas */
#view.ap22 .tabs{display:inline-flex;gap:4px;border:1px solid var(--line);border-radius:14px;background:var(--card);padding:5px;margin:0 0 20px;box-shadow:0 1px 2px rgba(10,23,51,.04);max-width:100%}
#view.ap22 .tabs button{border:0!important;margin:0;border-radius:10px;padding:9px 16px;color:var(--mut);font-weight:600;min-height:40px}
#view.ap22 .tabs button:hover{background:var(--hover);color:var(--txt)}
#view.ap22 .tabs button.on::after{display:none}
#view.ap22 .tabs button.on{background:linear-gradient(180deg,#0F2557,#0A1733);color:#fff;box-shadow:0 6px 16px -8px rgba(10,23,51,.6)}
#view.ap22 .t49{display:inline-flex;width:auto;max-width:100%;border-radius:14px;padding:5px;background:var(--card);box-shadow:0 1px 2px rgba(10,23,51,.04)}
#view.ap22 .t49 button{min-height:40px}
#view.ap22 .t49 button.on{background:linear-gradient(180deg,#0F2557,#0A1733);color:#fff;box-shadow:0 6px 16px -8px rgba(10,23,51,.6)}
html[data-theme="dark"] #view.ap22 .tabs button.on,html[data-theme="dark"] #view.ap22 .t49 button.on{background:linear-gradient(180deg,#2A5BD8,#1A47B8)}

/* campos e botões */
#view.ap22 .fld label{font-size:12.5px;font-weight:650;color:var(--txt);opacity:.78;letter-spacing:.01em;margin-bottom:6px}
#view.ap22 .inp{min-height:46px;border-radius:12px;border:1px solid var(--line);background-color:var(--card);padding:10px 14px;transition:border-color .15s,box-shadow .15s}
#view.ap22 .inp:hover{border-color:#C9CEE0}
#view.ap22 .inp:focus{outline:none;border-color:var(--pri);box-shadow:0 0 0 4px rgba(26,92,255,.14)}
#view.ap22 td input.inp{min-height:36px;border-radius:9px;padding:6px 10px}
#view.ap22 .grid{gap:16px 18px}
#view.ap22 .btn{border-radius:12px;min-height:42px;padding:10px 18px;font-weight:650;letter-spacing:.005em;transition:transform .12s,box-shadow .15s,background .15s}
#view.ap22 .btn:not(.sec):not(.ghost){background:linear-gradient(180deg,#2B6BFF 0%,#1A5CFF 55%,#1450E6 100%);border-color:#1450E6;box-shadow:0 1px 0 rgba(255,255,255,.25) inset,0 8px 18px -10px rgba(26,92,255,.8)}
#view.ap22 .btn:not(.sec):not(.ghost):hover{transform:translateY(-1px);box-shadow:0 1px 0 rgba(255,255,255,.25) inset,0 12px 24px -12px rgba(26,92,255,.9)}
#view.ap22 .btn.sec{background:var(--card);border-color:var(--line);color:var(--txt);box-shadow:0 1px 2px rgba(10,23,51,.05)}
#view.ap22 .btn.sec:hover{border-color:#C3CAE0;background:var(--hover)}
#view.ap22 .btn.sm{min-height:36px;padding:7px 14px;border-radius:10px;font-size:13.5px}
#view.ap22 .btn.ghost{border-radius:10px}
#view.ap22 .ap-hero .btn:not(.sec):not(.ghost){background:#fff;border-color:#fff;color:#0A1733;transform:none}

/* tabelas */
#view.ap22 .tbl-wrap{border-radius:14px;border:1px solid var(--line);box-shadow:none;overflow:auto}
#view.ap22 .tbl-wrap table{border-collapse:separate;border-spacing:0;width:100%}
#view.ap22 .tbl-wrap th{background:var(--soft);font-size:11.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--mut);padding:13px 16px;border-bottom:1px solid var(--line)}
#view.ap22 .tbl-wrap td{padding:14px 16px;border-bottom:1px solid var(--line2);vertical-align:middle}
#view.ap22 .tbl-wrap tbody tr:last-child td{border-bottom:0}
#view.ap22 .tbl-wrap tbody tr{transition:background .12s}
#view.ap22 .tbl-wrap tbody tr:hover td{background:var(--hover)}
#view.ap22 .tbl-wrap tfoot td,#view.ap22 .tbl-wrap tfoot th{background:var(--soft);font-weight:700;border-top:1px solid var(--line);padding:14px 16px;color:var(--txt)}
#view.ap22 .name-cell .av,#view.ap22 .ap-av{flex:none;width:38px!important;height:38px!important;border-radius:12px;display:grid;place-items:center;font-size:13px;font-weight:700;color:#fff;background:linear-gradient(135deg,#2E6BFF,#0C2C7A);box-shadow:0 6px 14px -8px rgba(12,44,122,.8)}
#view.ap22 .name-cell b{font-weight:650}
#view.ap22 .name-cell small{color:var(--mut)}

/* etiquetas, avisos e vazios */
#view.ap22 .pill{padding:4px 11px 4px 9px;font-weight:650;font-size:12.5px;border:1px solid rgba(26,92,255,.14)}
#view.ap22 .pill::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.85}
#view.ap22 .pill.ok{background:var(--ok-s);color:var(--ok);border-color:rgba(14,138,95,.18)}
#view.ap22 .pill.warn{background:var(--warn-s);color:var(--warn);border-color:rgba(168,106,18,.2)}
#view.ap22 .pill.bad{background:var(--bad-s);color:var(--bad);border-color:rgba(194,59,59,.2)}
#view.ap22 p.note{position:relative;margin:16px 0 0;padding:12px 14px 12px 44px;border-radius:12px;background:var(--soft);border:1px solid var(--line2);font-size:13px;line-height:1.55;color:var(--mut)}
#view.ap22 p.note::before{content:"";position:absolute;left:14px;top:12px;width:18px;height:18px;background:var(--pri);opacity:.75;
  -webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M12 11v5M12 8h.01'/%3E%3C/svg%3E") center/contain no-repeat;
  mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M12 11v5M12 8h.01'/%3E%3C/svg%3E") center/contain no-repeat}
#view.ap22 p.note+p.note{margin-top:8px}
#view.ap22 .panel.empty,#view.ap22 .empty{border-radius:18px}
#view.ap22 .panel.empty{border-style:dashed;box-shadow:none;background:linear-gradient(180deg,var(--card),var(--soft))}
#view.ap22 .banner{border-radius:14px!important;border:1px solid rgba(168,106,18,.22)}

/* Contratos: assinaturas pendentes */
#view.ap22 #as36{border-left:0!important;position:relative;overflow:hidden;background:linear-gradient(90deg,var(--warn-s) 0%,var(--card) 42%)}
#view.ap22 #as36::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,#F2B34A,#C9A45C)}
#view.ap22 #as36 details summary{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);font-weight:600;font-size:13.5px;list-style:none}
#view.ap22 #as36 details summary::-webkit-details-marker{display:none}
#view.ap22 #as36 details summary::before{content:"";width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform .15s}
#view.ap22 #as36 details[open] summary::before{transform:rotate(45deg)}
#view.ap22 #as36 .list li{border-radius:10px}
#view.ap22 .ap-alerta{flex:none;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;background:rgba(242,179,74,.18);color:var(--warn)}
#view.ap22 .ap-alerta svg{width:21px;height:21px}

/* Holerite: passos */
#view.ap22 .fp36{border-radius:18px;padding:8px;gap:4px;box-shadow:var(--ap-sh);margin-bottom:20px}
#view.ap22 .fp36 button{border-radius:12px;padding:12px 14px;gap:12px}
#view.ap22 .fp36 button i{width:34px;height:34px;font-size:14px}
#view.ap22 .fp36 button span{display:grid;gap:2px;color:var(--txt);font-weight:650}
#view.ap22 .fp36 button small{color:var(--mut);font-weight:500;font-size:12.5px}
#view.ap22 .fp36 button:not(:last-child)::after{content:"";position:absolute;right:-2px;top:50%;width:14px;height:2px;border-radius:2px;background:var(--line)}
#view.ap22 .fp36 button.at{background:var(--pri-s)}

/* Reuniões: lista */
#view.ap22 .ap-reun ul.list{display:grid;gap:10px;padding:0;margin:0}
#view.ap22 .ap-reun ul.list>li{display:flex;align-items:center;gap:14px;padding:14px 16px;border:1px solid var(--line);border-radius:14px;background:var(--card);transition:border-color .15s,box-shadow .15s}
#view.ap22 .ap-reun ul.list>li:hover{border-color:#C3CAE0;box-shadow:0 8px 20px -14px rgba(10,23,51,.35)}
#view.ap22 .ap-reun ul.list>li>.t{flex:1;min-width:0}
#view.ap22 .ap-reun ul.list>li>.t>div:first-child{font-size:15px}
#view.ap22 .ap-reun ul.list>li>.t>div:last-child{color:var(--mut);font-size:13px;margin-top:2px}
#view.ap22 .ap-ri{flex:none;width:44px;height:44px;border-radius:13px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#2E6BFF,#0C2C7A)}
#view.ap22 .ap-ri svg{width:20px;height:20px}
#view.ap22 li[data-ap-st="encerrada"] .ap-ri{background:linear-gradient(135deg,#7C8AA8,#3F4C69)}
#view.ap22 .ap-st{flex:none;font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px;background:var(--pri-s);color:var(--pri-d)}
#view.ap22 li[data-ap-st="encerrada"] .ap-st{background:var(--soft);color:var(--mut);border:1px solid var(--line)}

/* Demissão */
#view.ap22 .cols{gap:20px;align-items:start}
#view.ap22 #r-res{min-height:220px}
#view.ap22 .ap-resc-res{position:sticky;top:12px}

/* Admissão: processos */
#view.ap22 .panel.adm{transition:border-color .15s,box-shadow .15s}
#view.ap22 .panel.adm:hover{border-color:#C3CAE0;box-shadow:0 14px 30px -20px rgba(10,23,51,.45)}
#view.ap22 .panel.adm .bar{height:8px;border-radius:99px;background:var(--line2);overflow:hidden}
#view.ap22 .panel.adm .bar i{border-radius:99px;background:linear-gradient(90deg,#2E6BFF,#0C2C7A)}

/* Adiantamentos & Vales */
#view.ap22 #lv-p{padding:24px!important}
#view.ap22 #lv-p>.row:first-child{align-items:center;gap:14px!important}
#view.ap22 #lv-p .ap-lvi{flex:none;width:42px;height:42px;border-radius:13px;display:grid;place-items:center;color:var(--pri);background:var(--pri-s);box-shadow:inset 0 0 0 1px rgba(26,92,255,.10)}
#view.ap22 #lv-p .ap-lvi svg{width:20px;height:20px}
#view.ap22 #lv-p>.row:first-child>span:first-of-type>b{font-size:17px;font-weight:700;letter-spacing:-.015em}
#view.ap22 #lv-p label.row{padding:8px 14px;border-radius:12px;border:1px solid var(--line);background:var(--soft)}
#view.ap22 #lv-p label.row input{width:17px;height:17px;accent-color:#1A5CFF}
#view.ap22 #lv50{margin-top:18px!important;padding-top:18px!important;border-top:1px solid var(--line2)!important;gap:12px!important;align-items:center}
#view.ap22 #lv50>.hint:last-child{position:relative;padding:12px 14px 12px 14px;border-radius:12px;background:var(--soft);border:1px solid var(--line2);font-size:13px;line-height:1.55}
/* Financeiro */
#view.ap22 .ap-filtros{padding:12px 14px;border-radius:16px;border:1px solid var(--line);background:var(--card);box-shadow:0 1px 2px rgba(10,23,51,.04);margin-bottom:20px!important;gap:10px}
#view.ap22 .ap-filtros .inp{min-height:42px}
#view.ap22 .panel .bar{height:10px;border-radius:99px;background:var(--line2);overflow:hidden;margin-top:8px}
#view.ap22 .panel .bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#2E6BFF,#0C2C7A)}
#view.ap22 .ap-setor>div[style]{padding:12px 0;border-bottom:1px solid var(--line2);margin:0!important}
#view.ap22 .ap-setor>div[style]:last-child{border-bottom:0}
#view.ap22 .ap-descontar>b{display:block;font-size:30px!important;font-weight:700;letter-spacing:-.02em;color:var(--txt)}
#view.ap22 .ap-hero .btn:disabled{opacity:.55;cursor:not-allowed}

@media (max-width:760px){
  #view.ap22 .ap-hero{padding:18px 16px;border-radius:16px;margin-bottom:16px}
  #view.ap22 .ap-hero-act{justify-content:stretch;width:100%}
  #view.ap22 .ap-hero-act .btn{flex:1 1 auto}
  #view.ap22 .ap-kpis{grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
  #view.ap22 .ap-kpi{padding:12px;gap:10px}
  #view.ap22 .ap-kpi .ap-ki{width:34px;height:34px;border-radius:10px}
  #view.ap22 .ap-kv b{font-size:16px;white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:normal}
  #view.ap22 .ap-reun ul.list>li{flex-wrap:wrap}
  #view.ap22 .ap-reun ul.list>li>.t{flex:1 1 calc(100% - 60px)}
  #view.ap22 .ap-reun ul.list>li>.ap-st{margin-left:58px}
  #view.ap22 .ap-kv span{font-size:10.5px}
  #view.ap22 .ap-kv small{display:none}
  #view.ap22 .ap-tiles{grid-template-columns:1fr 1fr}
  #view.ap22 .panel{padding:18px;border-radius:16px}
  #view.ap22 .tabs,#view.ap22 .t49{display:flex;width:100%}
  #view.ap22 .ap-resc-res{position:static}
}
@media print{#view.ap22 .ap-hero{display:none!important}}

/* janela Nova admissão */
#modal-root .modal.ap-mod{max-width:820px;border-radius:22px!important}
#modal-root .modal.ap-mod .modal-h{padding:22px 26px;background:linear-gradient(135deg,#071230,#123073);color:#fff;border-bottom:0;position:relative}
#modal-root .modal.ap-mod .modal-h::after{content:"";position:absolute;left:26px;right:26px;bottom:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.85),transparent)}
#modal-root .modal.ap-mod .modal-h h3{color:#fff;font-size:19px;letter-spacing:-.015em}
#modal-root .modal.ap-mod .modal-h small{color:rgba(214,226,250,.75)}
#modal-root .modal.ap-mod .modal-h .nx-mh-ic{background:rgba(255,255,255,.12)!important;color:#fff!important;border-color:rgba(255,255,255,.18)!important}
#modal-root .modal.ap-mod .modal-h .x{color:#fff;background:rgba(255,255,255,.10);border-radius:12px;border:1px solid rgba(255,255,255,.18)}
#modal-root .modal.ap-mod .modal-b{padding:22px 26px}
#modal-root .modal.ap-mod .fd-box{border-radius:16px;padding:16px 18px;border:1.5px dashed rgba(26,92,255,.45);background:linear-gradient(135deg,rgba(26,92,255,.07),rgba(26,92,255,.02));gap:16px;margin-bottom:8px}
#modal-root .modal.ap-mod .fd-box b{font-size:15px}
#modal-root .modal.ap-mod .fd-box span{font-size:13px;line-height:1.5}
#modal-root .modal.ap-mod .ap-fdi{flex:none;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#2E6BFF,#0C2C7A);box-shadow:0 10px 20px -10px rgba(12,44,122,.9)}
#modal-root .modal.ap-mod .ap-fdi svg{width:23px;height:23px}
#modal-root .modal.ap-mod .fd-box .btn{border-radius:12px;min-height:42px;padding:10px 16px}
#modal-root .modal.ap-mod .grid{gap:14px 16px}
#modal-root .modal.ap-mod .ap-sec{grid-column:1/-1;display:flex;align-items:center;gap:10px;margin:10px 0 -2px;font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}
#modal-root .modal.ap-mod .ap-sec::after{content:"";flex:1;height:1px;background:var(--line2)}
#modal-root .modal.ap-mod .ap-sec svg{width:16px;height:16px;color:var(--pri)}
#modal-root .modal.ap-mod .fld label{font-size:12.5px;font-weight:650;opacity:.8}
#modal-root .modal.ap-mod .inp{min-height:46px;border-radius:12px;padding:10px 14px}
#modal-root .modal.ap-mod .inp:focus{outline:none;border-color:var(--pri);box-shadow:0 0 0 4px rgba(26,92,255,.14)}
#modal-root .modal.ap-mod .ap-toggle{display:flex!important;gap:12px!important;align-items:flex-start!important;padding:14px 16px;border-radius:14px;border:1px solid var(--line);background:var(--soft);color:var(--txt)!important;cursor:pointer;margin-top:4px}
#modal-root .modal.ap-mod .ap-toggle input{width:18px;height:18px;margin-top:2px!important;accent-color:#1A5CFF;flex:none}
#modal-root .modal.ap-mod .ap-toggle{flex-wrap:nowrap!important}
#modal-root .modal.ap-mod .ap-toggle span{flex:1;min-width:0;font-size:13.5px;line-height:1.5}
#modal-root .modal.ap-mod .ap-toggle span b{display:block;font-size:14px;margin-bottom:2px}
#modal-root .modal.ap-mod .modal-f{padding:16px 26px;background:var(--soft);border-top:1px solid var(--line)}
#modal-root .modal.ap-mod .modal-f .btn{border-radius:12px;min-height:44px;padding:10px 20px}
#modal-root .modal.ap-mod .modal-f .btn:not(.sec){background:linear-gradient(180deg,#2B6BFF,#1450E6);box-shadow:0 10px 22px -12px rgba(26,92,255,.9)}
@media (max-width:760px){#modal-root .modal.ap-mod .modal-h,#modal-root .modal.ap-mod .modal-b{padding-left:18px;padding-right:18px}}
`;

  function poeCss() {
    if (D.getElementById('ap22-css')) return;
    const st = D.createElement('style');
    st.id = 'ap22-css';
    st.textContent = CSS;
    D.head.appendChild(st);
  }

  /* ---------------- partes comuns ---------------- */
  const kpi = (k) => `<div class="ap-kpi ${k.t ? 't-' + k.t : ''}" data-ap-k="${E(k.id)}"><span class="ap-ki">${svg(I[k.ic] || I.info)}</span><div class="ap-kv"><b>${E(String(k.v).replace(/\u00a0/g, ' '))}</b><span>${E(k.l)}</span>${k.s ? `<small>${E(k.s)}</small>` : ''}</div></div>`;

  function hero(view, cfg) {
    let h = $1(':scope > .ap-hero', view);
    if (!h) {
      h = D.createElement('section');
      h.className = 'ap-hero';
      h.setAttribute('aria-label', 'Resumo da tela');
      h.innerHTML = `<div class="ap-hero-top"><div class="ap-hero-tx"><span class="ap-eye"><i></i><span class="ap-eye-t"></span></span><p class="ap-desc"></p></div><div class="ap-hero-act"></div></div><div class="ap-kpis"></div><div class="ap-tiles ap-oculto"></div>`;
      view.prepend(h);
    } else if (view.firstElementChild !== h) view.prepend(h);
    const eye = $1('.ap-eye-t', h); if (eye.textContent !== cfg.eye) eye.textContent = cfg.eye;
    const desc = $1('.ap-desc', h); if (cfg.desc && desc.textContent !== cfg.desc) desc.textContent = cfg.desc;
    if (cfg.kpis) {
      const html = cfg.kpis.filter(Boolean).map(kpi).join('');
      const box = $1('.ap-kpis', h);
      if (box.dataset.h !== html) { box.innerHTML = html; box.dataset.h = html; }
      box.classList.toggle('ap-oculto', !html);
    }
    return h;
  }
  /* muda o botão original de lugar (mesmo elemento, mesmos comandos) */
  function moverPara(alvo, el, icone) {
    if (!el || !alvo || el.parentNode === alvo) return;
    if (icone && !el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', svg(I[icone]));
    alvo.appendChild(el);
  }
  function esconder(el) { if (el && !el.classList.contains('ap-oculto')) el.classList.add('ap-oculto'); }
  function vazioSe(el) { if (el && !el.querySelector('button,input,select,a')) esconder(el); }

  const ICO_SEC = [
    [/gerar contrato/i, 'pena'], [/enviados|assinad/i, 'doc'], [/regimento/i, 'lista'], [/template/i, 'pasta'],
    [/pontualidade/i, 'estrela'], [/espelho/i, 'cal'], [/controle de per/i, 'cal'], [/programadas|concedidas/i, 'aviao'],
    [/planejamento/i, 'grafico'], [/dados do desligamento/i, 'usuario'], [/resultado/i, 'calc'], [/processo/i, 'lista'],
    [/coletivas/i, 'sol'], [/empresari/i, 'maleta'], [/custo por funcion/i, 'pessoas'], [/por setor/i, 'setor'], [/a descontar/i, 'cofre']
  ];
  function iconesPaineis(view) {
    $all('section.panel', view).forEach((p) => {
      if (p.id === 'as36' || p.classList.contains('empty') || p.classList.contains('adm')) return;
      let h2 = null, alvo = null;
      const ph = $1(':scope > .panel-head', p);
      if (ph && $1('h2', ph)) { h2 = $1('h2', ph); alvo = ph; }
      else if ($1(':scope > h2', p)) { h2 = $1(':scope > h2', p); }
      if (!h2) {
        const r = $1(':scope > .row', p), h = r && $1(':scope > div > h2', r);
        if (h && !h.dataset.ap) {
          h.dataset.ap = '1';
          const k2 = (ICO_SEC.find(([re]) => re.test(h.textContent)) || [0, 'doc'])[1];
          r.classList.add('ap-hrow');
          r.insertAdjacentHTML('afterbegin', `<span class="ap-hi">${svg(I[k2])}</span>`);
        }
        return;
      }
      if (h2.dataset.ap) return;
      h2.dataset.ap = '1';
      const k = (ICO_SEC.find(([re]) => re.test(h2.textContent)) || [0, 'doc'])[1];
      if (alvo) {
        alvo.classList.add('ap-h');
        alvo.insertAdjacentHTML('afterbegin', `<span class="ap-hi">${svg(I[k])}</span>`);
      } else {
        const w = D.createElement('div');
        w.className = 'ap-h';
        w.innerHTML = `<span class="ap-hi">${svg(I[k])}</span>`;
        h2.parentNode.insertBefore(w, h2);
        w.appendChild(h2);
      }
    });
  }

  /* ---------------- telas ---------------- */
  const TELA = {
    docs(view) {
      const sel = $1('#d-m', view), cs = $1('#d-c', view);
      const pend = seguro(() => (typeof r36Pendentes === 'function' ? r36Pendentes() : []), []);
      const pessoas = new Set(pend.map((p) => p.c && p.c.id)).size;
      const assinados = seguro(() => (S.data.docs || []).filter((d) => d.status === 'assinado').length, 0);
      const cache = view._apDocs || (view._apDocs = {});
      if (sel) cache.modelos = sel.querySelectorAll('option').length;
      const at = ativosN();
      hero(view, {
        eye: 'Gestão de documentos',
        desc: 'Gere contratos, termos e aditivos com os dados da empresa, envie para assinatura no Portal e acompanhe quem já assinou.',
        kpis: [
          cache.modelos ? { id: 'mod', ic: 'doc', v: cache.modelos, l: 'Modelos prontos', s: 'baseados na CLT' } : null,
          { id: 'pend', ic: 'pena', v: pend.length, l: 'Aguardando assinatura', s: pend.length ? `${pessoas} ${pessoas === 1 ? 'pessoa' : 'pessoas'}` : 'nada pendente', t: pend.length ? 'warn' : 'ok' },
          { id: 'ass', ic: 'escudo', v: assinados, l: 'Documentos assinados', t: 'ok' },
          at != null ? { id: 'at', ic: 'pessoas', v: at, l: 'Funcionários ativos', s: cs ? 'disponíveis para gerar' : '' } : null
        ]
      });
      const as = $1('#as36', view);
      if (as && !as.dataset.ap) {
        as.dataset.ap = '1';
        const row = $1(':scope > .row', as);
        if (row) row.insertAdjacentHTML('afterbegin', `<span class="ap-alerta">${svg(I.alerta)}</span>`);
      }
    },
    ponto(view) {
      const act = $1('.ap-hero-act', hero(view, { eye: 'Controle de jornada', desc: 'Marcações do dia, espelho mensal e pontualidade da equipe, num lugar só.' }));
      const barra = $1('#afd65', view);
      if (barra) { $all(':scope > button', barra).forEach((b) => moverPara(act, b)); vazioSe(barra); }
      const body = $1('#p-body', view), cache = view._apPonto || (view._apPonto = {});
      const tb = body && $1('table', body);
      const dia = $1('#p-dia', view);
      if (tb && dia) {
        const ls = linhas(tb);
        const com = ls.filter((tr) => tr.children[1] && !/sem marca/i.test(tr.children[1].textContent)).length;
        cache.total = ls.length; cache.com = com;
        cache.data = dia.value ? dia.value.split('-').reverse().join('/') : '';
      }
      const ps = $1('#ps35 table', view);
      if (ps) {
        const ls = linhas(ps);
        cache.ps = ls.length;
        cache.cem = ls.filter((tr) => { const m = (tr.children[1] || {}).textContent.match(/(\d+)\s*de\s*(\d+)/); return m && m[1] === m[2] && +m[2] > 0; }).length;
      }
      if (cache.total != null) {
        hero(view, {
          eye: 'Controle de jornada', kpis: [
            { id: 'eq', ic: 'pessoas', v: cache.total, l: 'Na lista do dia', s: cache.data },
            { id: 'com', ic: 'ok', v: cache.com, l: 'Com marcação', t: 'ok' },
            { id: 'sem', ic: 'relogio', v: cache.total - cache.com, l: 'Sem marcação', t: cache.total - cache.com ? 'warn' : 'ok' },
            cache.ps != null ? { id: 'cem', ic: 'estrela', v: `${cache.cem} de ${cache.ps}`, l: 'Pontualidade 100%', s: 'nesta semana', t: 'gold' } : null
          ]
        });
      }
    },
    ferias(view) {
      const h = hero(view, { eye: 'Gestão de férias', desc: 'Períodos aquisitivos, programação, avisos e recibos de férias de toda a equipe.' });
      const nova = $1('#fc65-n', view), velho = $1('#fe-col', view);
      if (nova && velho) esconder(velho.closest('.row') || velho);
      const pan = $all('section.panel', view);
      const ctrl = pan.find((p) => /controle de per/i.test(p.textContent.slice(0, 200)));
      const prog = pan.find((p) => /programadas/i.test(p.textContent.slice(0, 200)));
      const cache = view._apFer || (view._apFer = {});
      if (ctrl) {
        const ls = linhas($1('table', ctrl));
        cache.n = ls.length;
        cache.at = ls.filter((tr) => tr.querySelector('.pill.warn,.pill.bad')).length;
      }
      if (prog) {
        const ls = linhas($1('table', prog)), hj = hojeIso();
        cache.prog = ls.length;
        cache.prox = ls.filter((tr) => { const d = brIso((tr.children[1] || {}).textContent); return d && d >= hj; }).length;
      }
      if (cache.n != null) {
        hero(view, {
          eye: 'Gestão de férias', kpis: [
            { id: 'n', ic: 'pessoas', v: cache.n, l: 'Funcionários', s: 'com período controlado' },
            { id: 'at', ic: 'alerta', v: cache.at, l: 'Pedem atenção', s: cache.at ? 'prazo para conceder' : 'tudo em dia', t: cache.at ? 'warn' : 'ok' },
            cache.prog != null ? { id: 'prox', ic: 'aviao', v: cache.prox, l: 'Próximas saídas', s: 'programadas', t: 'gold' } : null,
            cache.prog != null ? { id: 'prog', ic: 'cal', v: cache.prog, l: 'Férias registradas', s: 'programadas e concedidas' } : null
          ]
        });
      }
      void h;
    },
    reuniao(view) {
      const topo = $all(':scope > .row', view).find((r) => r.querySelector('#ru-n') || /sala com c[aâ]mera/i.test(r.textContent));
      const txt = topo && $1('.hint', topo);
      const h = hero(view, { eye: 'Comunicação por vídeo', desc: (txt && txt.textContent.trim()) || 'Sala com câmera, bate-papo e envio de arquivos, para conversar com um funcionário à distância. Ele entra pelo portal.' });
      const act = $1('.ap-hero-act', h);
      moverPara(act, $1('#ru-n', view), 'video');
      if (topo) esconder(topo);
      const lis = $all('section.panel ul.list > li', view);
      const sec = lis.length ? lis[0].closest('section.panel') : null;
      if (sec) sec.classList.add('ap-reun');
      let ag = 0, enc = 0, atas = 0;
      lis.forEach((li) => {
        const t = $1('.t', li);
        const linha2 = t && t.children[1] ? t.children[1].textContent : '';
        const st = /encerrada/i.test(linha2) ? 'encerrada' : 'agendada';
        st === 'encerrada' ? enc++ : ag++;
        if (Array.from(li.querySelectorAll('[data-at37]')).some((b) => /^\s*ata\s*$/i.test(b.textContent))) atas++;
        if (!li.dataset.apSt) {
          li.dataset.apSt = st;
          li.insertAdjacentHTML('afterbegin', `<span class="ap-ri">${svg(I.video)}</span>`);
          if (t) t.insertAdjacentHTML('afterend', `<span class="ap-st">${st === 'encerrada' ? 'Encerrada' : 'Agendada'}</span>`);
        }
      });
      hero(view, {
        eye: 'Comunicação por vídeo', kpis: [
          { id: 'tot', ic: 'video', v: lis.length, l: 'Reuniões', s: 'no histórico' },
          { id: 'ag', ic: 'cal', v: ag, l: 'Agendadas', t: ag ? 'gold' : '' },
          { id: 'enc', ic: 'ok', v: enc, l: 'Encerradas', t: 'ok' },
          { id: 'ata', ic: 'ata', v: atas, l: 'Com ata gerada' }
        ]
      });
    },
    folha(view) {
      const h = hero(view, { eye: 'Folha de pagamento', desc: 'A folha do mês do começo ao fim: ponto, conferência e fechamento, holerites no Portal, pagamento e assinaturas.' });
      const act = $1('.ap-hero-act', h);
      const b1 = $1('#fm-c2', view), b2 = $1('#fm-b', view);
      const linhaTopo = (b2 || b1) && (b2 || b1).parentNode !== act ? (b2 || b1).parentNode : null;
      moverPara(act, b1, 'carta'); moverPara(act, b2, 'ok');
      if (linhaTopo && linhaTopo !== view) vazioSe(linhaTopo);
      const comp = $1('#fo-comp', view);
      let compTx = '';
      if (comp && /^\d{4}-\d{2}$/.test(comp.value)) { const [a, m] = comp.value.split('-'); compTx = `${MESES[+m - 1]} de ${a}`; }
      const pill = $1('#fo-acts .pill', view);
      const tb = $1('#fo-body table', view);
      let liquido = '', n = null;
      if (tb) {
        const ths = $all('thead th', tb);
        const iL = ths.findIndex((th) => /l[ií]quido/i.test(th.textContent));
        const ft = $1('tfoot tr', tb);
        if (ft && iL >= 0 && ft.children[iL]) liquido = ft.children[iL].textContent.trim();
        n = linhas(tb).filter((tr) => tr.dataset.fc || tr.querySelector('b')).length;
      }
      const passos = $all('#fp36 button', view);
      const feitos = passos.filter((b) => b.classList.contains('ok') || b.classList.contains('feito') || /✓/.test((b.querySelector('i') || {}).textContent || '')).length;
      const sit = pill ? pill.textContent.trim() : (tb ? '' : 'Não gerada');
      hero(view, {
        eye: 'Folha de pagamento', kpis: [
          compTx ? { id: 'comp', ic: 'cal', v: compTx.charAt(0).toUpperCase() + compTx.split(' de ')[0].slice(1), l: 'Competência', s: compTx.split(' de ')[1] + (sit ? ` · ${sit}` : ''), t: 'gold' } : null,
          liquido ? { id: 'liq', ic: 'dinheiro', v: liquido, l: 'Líquido a pagar', s: 'total da folha', t: 'ok' } : null,
          n != null ? { id: 'n', ic: 'pessoas', v: n, l: 'Funcionários na folha' } : null,
          passos.length ? { id: 'pas', ic: 'grafico', v: `${feitos} de ${passos.length}`, l: 'Etapas concluídas', t: feitos === passos.length ? 'ok' : '' } : null
        ]
      });
    },
    resc(view) {
      const topo = $all(':scope > .row', view).find((r) => r.querySelector('#rs-av,#rs-np,#rs-cd,#rs-13,#rs-ra'));
      const dica = topo && topo.nextElementSibling && topo.nextElementSibling.matches('p.hint') ? topo.nextElementSibling : null;
      const h = hero(view, { eye: 'Central do desligamento', desc: (dica && dica.textContent.trim()) || 'Calculadora de rescisão com TRCT completo, carta da modalidade escolhida e envio ao Portal.' });
      const tiles = $1('.ap-tiles', h);
      [['#rs-av', 'relogio'], ['#rs-np', 'cal'], ['#rs-cd', 'carta'], ['#rs-13', 'calc'], ['#rs-ra', 'voltar']].forEach(([s, ic]) => {
        const b = $1(s, view);
        if (b && b.parentNode !== tiles) {
          if (!b.querySelector('.ap-ti')) b.insertAdjacentHTML('afterbegin', `<span class="ap-ti">${svg(I[ic])}</span>`);
          tiles.appendChild(b);
        }
      });
      tiles.classList.toggle('ap-oculto', !tiles.children.length);
      if (topo) vazioSe(topo);
      if (dica) esconder(dica);
      const ex = seguro(() => S.data.colab.filter((c) => c.status === 'desligado' && (typeof noEscopoLoja !== 'function' || noEscopoLoja(c))).length, null);
      const at = ativosN();
      hero(view, {
        eye: 'Central do desligamento', kpis: [
          at != null ? { id: 'at', ic: 'pessoas', v: at, l: 'Funcionários ativos', s: 'na empresa hoje' } : null,
          ex != null ? { id: 'ex', ic: 'saida', v: ex, l: 'Ex-funcionários', s: 'desligamentos registrados' } : null
        ]
      });
      const res = $1('#r-res', view);
      const pr = res && res.closest('section.panel');
      if (pr) pr.classList.add('ap-resc-res');
    },
    adm(view) {
      const topo = $all(':scope > .row', view).find((r) => r.querySelector('#ad-n'));
      const txt = topo && $1('.hint', topo);
      const h = hero(view, { eye: 'Admissão de funcionários', desc: (txt && txt.textContent.trim()) || 'Checklist de documentos, exame admissional e prazo do eSocial de cada contratação.' });
      const act = $1('.ap-hero-act', h);
      if (topo) {
        moverPara(act, $1('#ad-n', topo), 'entrada');
        ['#ad-imp', '#ad-rs', '#sc-ad'].forEach((s) => moverPara(act, $1(s, topo)));
        $all('button', topo).forEach((b) => moverPara(act, b));
        esconder(topo);
      }
      const procs = $all('.panel.adm', view);
      const conc = procs.filter((p) => p.querySelector('.pill.ok')).length;
      const breve = procs.filter((p) => p.querySelector('.pill.warn')).length;
      const atras = procs.filter((p) => p.querySelector('.pill.bad')).length;
      if ($1('.t49 button.on[data-t49="adm"]', view) || !$1('.t49', view)) {
        hero(view, {
          eye: 'Admissão de funcionários', kpis: [
            { id: 'and', ic: 'entrada', v: procs.length - conc, l: 'Em andamento' },
            { id: 'br', ic: 'cal', v: breve, l: 'Começam em breve', t: breve ? 'gold' : '' },
            { id: 'atr', ic: 'alerta', v: atras, l: 'Início já passou', t: atras ? 'warn' : 'ok' },
            { id: 'ok', ic: 'ok', v: conc, l: 'Admitidos', t: 'ok' }
          ]
        });
      }
    },
    adiant(view) {
      const topo = $all(':scope > .row', view).find((r) => r.querySelector('#ad-n,#ad-ex'));
      const txt = topo && $1('.hint', topo);
      const h = hero(view, { eye: 'Adiantamentos e vales', desc: 'Adiantamentos, vales e empréstimos de cada funcionário. ' + ((txt && txt.textContent.trim()) || 'As parcelas entram automaticamente como desconto ao gerar a folha do mês.') });
      const act = $1('.ap-hero-act', h);
      if (topo) { moverPara(act, $1('#ad-ex', topo), 'lista'); moverPara(act, $1('#ad-n', topo), 'dinheiro'); vazioSe(topo); if (!topo.querySelector('button')) esconder(topo); }
      const lv = $1('#lv-p', view);
      if (lv && !lv.dataset.ap) {
        lv.dataset.ap = '1';
        const r = $1(':scope > .row', lv);
        if (r) r.insertAdjacentHTML('afterbegin', `<span class="ap-lvi">${svg(I.ajuste)}</span>`);
      }
      const tb = $all('.tbl-wrap table', view).find((t) => /parcelas/i.test(($1('thead', t) || {}).textContent || ''));
      const ls = linhas(tb);
      const ths = tb ? $all('thead th', tb) : [];
      const iV = ths.findIndex((th) => /valor/i.test(th.textContent));
      const brl2 = (t) => { const m = String(t || '').replace(/\s/g, '').match(/-?[\d.]+,\d{2}/); return m ? +m[0].replace(/\./g, '').replace(',', '.') : 0; };
      let total = 0;
      if (iV >= 0) ls.forEach((tr) => { total += brl2((tr.children[iV] || {}).textContent); });
      const aberto = ls.filter((tr) => tr.querySelector('.pill.warn')).length;
      const quit = ls.filter((tr) => tr.querySelector('.pill.ok')).length;
      const lib = $1('#lv-l', view), pct = $1('#lv-v', view);
      const fmt = (v) => (typeof brl === 'function' ? brl(v) : 'R$ ' + v.toFixed(2).replace('.', ','));
      hero(view, {
        eye: 'Adiantamentos e vales', kpis: [
          { id: 'tot', ic: 'dinheiro', v: fmt(total), l: 'Total lançado', s: `${ls.length} ${ls.length === 1 ? 'lançamento' : 'lançamentos'}`, t: 'gold' },
          { id: 'ab', ic: 'relogio', v: aberto, l: 'Com parcelas a descontar', t: aberto ? 'warn' : 'ok' },
          { id: 'q', ic: 'ok', v: quit, l: 'Quitados', t: 'ok' },
          lib ? { id: 'lv', ic: 'ajuste', v: lib.checked ? `Até ${pct && pct.value ? pct.value : '—'}%` : 'Desligado', l: 'Pedidos pelo Portal', s: lib.checked ? 'do salário por mês' : 'ninguém pede pelo Portal' } : null
        ]
      });
    },
    fin(view) {
      const topo = $all(':scope > .row', view).find((r) => r.querySelector('#fi-c,#fi-gp'));
      const h = hero(view, { eye: 'Custos com pessoal', desc: 'Folha bruta, encargos e provisões de férias e 13º do mês, por funcionário e por setor.' });
      const act = $1('.ap-hero-act', h);
      if (topo) {
        topo.classList.add('ap-filtros');
        moverPara(act, $1('#fi-gp', topo), 'doc');
      }
      const kp = $1(':scope > .kpis', view);
      if (kp) {
        const ic = ['dinheiro', 'grafico', 'cal', 'pessoas'];
        const ks = $all('.kpi', kp).map((k, i) => ({ id: 'k' + i, ic: ic[i] || 'info', v: ($1('b', k) || {}).textContent || '', l: ($1('span', k) || {}).textContent || '', t: i === 3 ? 'gold' : '' }));
        hero(view, { eye: 'Custos com pessoal', kpis: ks });
        esconder(kp);
      }
      $all('section.panel', view).forEach((p) => {
        const t = (p.querySelector('h2') || {}).textContent || '';
        if (/por setor/i.test(t)) p.classList.add('ap-setor');
        if (/a descontar/i.test(t)) p.classList.add('ap-descontar');
      });
    }
  };

  /* ---------------- aplicação ---------------- */
  let pendente = 0, obs = null;
  function aplicar() {
    pendente = 0;
    const view = D.getElementById('view');
    if (!view) return;
    const v = S.view;
    const ligada = LIG.has(v) && TELA[v];
    if (!ligada) {
      if (view.classList.contains('ap22')) { view.classList.remove('ap22'); Array.from(view.classList).filter((c) => /^ap-v-/.test(c)).forEach((c) => view.classList.remove(c)); }
      return;
    }
    if (obs) obs.disconnect();
    try {
      poeCss();
      view.classList.add('ap22');
      Array.from(view.classList).filter((c) => /^ap-v-/.test(c) && c !== 'ap-v-' + v).forEach((c) => view.classList.remove(c));
      view.classList.add('ap-v-' + v);
      if (view._apV !== v) { view._apV = v; delete view._apDocs; delete view._apPonto; delete view._apFer; }
      TELA[v](view);
      iconesPaineis(view);
    } catch (e) { try { console.warn('[ap22]', e); } catch (x) { } }
    observar();
  }
  function agendar() { if (!pendente) pendente = setTimeout(aplicar, 40); }
  function observar() {
    const view = D.getElementById('view');
    if (!view) return;
    if (!obs) obs = new MutationObserver(agendar);
    obs.observe(view, { childList: true, subtree: true });
  }

  const goAntes = go;
  go = function (v) {
    const r = goAntes.apply(this, arguments);
    const view = D.getElementById('view');
    if (view && view._apV !== v) { delete view._apDocs; delete view._apPonto; delete view._apFer; }
    agendar();
    setTimeout(agendar, 120);
    return r;
  };

  /* janela Nova admissão */
  function janelaAdmissao() {
    if (!LIG.has('janela-admissao')) return;
    const m = $1('#modal-root .modal[aria-label="Nova admissão"]:not(.ap-mod)');
    if (!m || !$1('#nd-n', m)) return;
    poeCss();
    m.classList.add('ap-mod');
    const fd = $1('.fd-box', m);
    if (fd && !$1('.ap-fdi', fd)) fd.insertAdjacentHTML('afterbegin', `<span class="ap-fdi">${svg(I.camera)}</span>`);
    const sec = (antesDe, ic, t) => {
      const f = antesDe && antesDe.closest('.fld');
      if (f && !(f.previousElementSibling && f.previousElementSibling.classList.contains('ap-sec'))) f.insertAdjacentHTML('beforebegin', `<div class="ap-sec">${svg(I[ic])}${t}</div>`);
    };
    sec($1('#nd-n', m), 'usuario', 'Dados pessoais');
    sec($1('#nd-c', m), 'maleta', 'Cargo e contrato');
    const ck = $1('#nd-dig', m), lab = ck && ck.closest('label');
    if (lab && !lab.classList.contains('ap-toggle')) {
      lab.classList.add('ap-toggle');
      lab.classList.remove('hint');
      const sec2 = D.createElement('div');
      sec2.className = 'ap-sec';
      sec2.innerHTML = `${svg(I.raio)}Portal do Colaborador`;
      lab.parentNode.insertBefore(sec2, lab);
    }
  }
  const raizModal = D.getElementById('modal-root');
  if (raizModal) new MutationObserver(() => { try { janelaAdmissao(); } catch (e) { } }).observe(raizModal, { childList: true, subtree: true });

  agendar();
  setTimeout(agendar, 400);
})();
