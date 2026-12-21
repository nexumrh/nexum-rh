/* NEXUM RH · visual novo das telas e janelas (16/12/2026)
   Pedido dela: deixar todas as telas ("modais") e janelas internas mais profissionais, modernas,
   sofisticadas e funcionais. Este arquivo só muda a aparência e o cabeçalho das janelas:
   - topo de cada tela com ícone e o grupo do menu (ex.: Equipe);
   - painéis, indicadores, tabelas, botões, campos, abas, etiquetas e telas vazias com o mesmo acabamento;
   - janelas (modais) com ícone, subtítulo, rodapé fixo e fundo desfocado;
   - cadastro do funcionário dividido em seções (o kit de janelas já mostra o atalho para cada seção).
   Não muda nenhum cálculo, não grava nada no banco e não mexe na biometria nem no ponto
   (a câmera e a tela de captura ficam com o visual de antes). */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof modal !== 'function') return;
  const D = document;
  const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const icoDe = (k) => { try { return (typeof ICO !== 'undefined' && ICO[k]) || ''; } catch (e) { return ''; } };
  const navDe = (k) => { try { return (NAV.find((n) => n[0] === k) || null); } catch (e) { return null; } };
  const hostDe = (k) => { try { return (typeof G49 !== 'undefined' && G49.host && G49.host[k]) || k; } catch (e) { return k; } };
  const GRUPO = { EQUIPE: 'Equipe', 'COMUNICAÇÃO': 'Comunicação', FINANCEIRO: 'Financeiro', 'CONTRATAÇÃO': 'Contratação', FERRAMENTAS: 'Ferramentas' };
  const P = {
    usr: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    rel: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    med: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6V4h8v2M12 10v6M9 13h6"/>',
    alerta: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5M12 18h.01"/>',
    din: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    eng: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    env: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    janela: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>'
  };
  // ícone da janela conforme o assunto do título (primeira regra que bate)
  const REGRAS = [
    [/excluir|apagar|remover|desligar|cancelar|bloquear|estornar|descartar/i, 'lixo', 'bad'],
    [/confirmar|tem certeza|aten[cç][aã]o|aviso|cuidado/i, 'alerta', 'warn'],
    [/funcion[aá]rio|colaborador|candidato|usu[aá]rio|perfil|ficha/i, 'usr'],
    [/contrato|documento|termo|regimento|declara|carta|recibo|aditivo/i, 'doc'],
    [/ponto|batida|marca[cç]|jornada|hora/i, 'rel'],
    [/f[eé]rias/i, 'sol'],
    [/atestado|afastamento|licen[cç]a|exame|sa[uú]de/i, 'med'],
    [/advert|suspens|ocorr[eê]ncia|infra/i, 'alerta', 'warn'],
    [/folha|holerite|sal[aá]rio|pagamento|comiss|adiantamento|vale|reembolso|desconto|benef|pix|13/i, 'din'],
    [/meta|b[oô]nus/i, 'alvo'],
    [/enviar|mandar|e-mail|whatsapp|comunicado/i, 'env'],
    [/escala|agenda|calend|compromisso|reuni/i, 'cal'],
    [/configura|plano|empresa|regras|limite|seguran/i, 'eng'],
    [/ver |visualizar|detalhe|extrato|hist[oó]rico/i, 'olho']
  ];

  /* ---------- 1) estilos ---------- */
  const css = `
body.nx16{--sh-xs:0 1px 2px rgba(16,24,40,.05);--sh-sm:0 1px 2px rgba(16,24,40,.04),0 2px 8px -2px rgba(16,24,40,.06);--sh-md:0 2px 4px -1px rgba(16,24,40,.05),0 10px 24px -6px rgba(16,24,40,.12);--sh-lg:0 24px 64px -12px rgba(8,18,44,.35),0 4px 12px rgba(8,18,44,.08);--rl:16px;--rm:12px;--rsm:10px;--grad:linear-gradient(180deg,#3573FF 0%,#1A5CFF 55%,#1450E8 100%);--ring:0 0 0 4px rgba(26,92,255,.14)}
body.nx16 .content{background:radial-gradient(1200px 400px at 100% -10%,rgba(26,92,255,.05),transparent 60%),var(--bg)}
body.nx16 .content::-webkit-scrollbar,body.nx16 .modal-b::-webkit-scrollbar,body.nx16 .tbl-wrap::-webkit-scrollbar{width:10px;height:10px}
body.nx16 .content::-webkit-scrollbar-thumb,body.nx16 .modal-b::-webkit-scrollbar-thumb,body.nx16 .tbl-wrap::-webkit-scrollbar-thumb{background:#CDD3E3;border-radius:10px;border:3px solid transparent;background-clip:padding-box}
body.nx16 .content::-webkit-scrollbar-thumb:hover{background-color:#AEB6CC}

/* topo da tela: ícone + grupo do menu */
body.nx16 .nx-tt{display:flex;align-items:center;gap:12px;min-width:0}
body.nx16 .nx-tt-ic{width:40px;height:40px;border-radius:12px;flex:none;display:grid;place-items:center;color:#fff;background:linear-gradient(145deg,#2E7BFF,#1450E8 60%,#0B3AB8);box-shadow:0 6px 16px -6px rgba(26,92,255,.6),inset 0 1px 0 rgba(255,255,255,.25)}
body.nx16 .nx-tt-ic svg{width:21px;height:21px}
body.nx16 .nx-tt-ic:empty{display:none}
body.nx16 .nx-tt-tx{display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;column-gap:10px;row-gap:0;min-width:0;line-height:1.15}
body.nx16 .nx-tt-tx small{flex-basis:100%;font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--mut);margin-bottom:2px}
body.nx16 .nx-tt-tx small:empty{display:none}
body.nx16 .top h1#t-view{font-size:19px;font-weight:700;letter-spacing:-.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-width:820px){body.nx16 .nx-tt,body.nx16 .nx-tt-tx{display:contents}body.nx16 .nx-tt-ic,body.nx16 .nx-tt-tx small{display:none!important}}

/* menu lateral */
body.nx16 .side .nav button[data-v]{position:relative;transition:background .15s,color .15s}
body.nx16 .side .nav button[data-v].on{background:linear-gradient(90deg,rgba(46,123,255,.28),rgba(46,123,255,.10));color:#fff;box-shadow:inset 0 0 0 1px rgba(120,160,255,.18)}
body.nx16 .side .nav button[data-v].on::before{content:"";position:absolute;left:-14px;top:9px;bottom:9px;width:3px;border-radius:0 3px 3px 0;background:#4C8DFF}
body.nx16 .side .nav button[data-v].on svg{color:#8DB5FF}

/* painéis */
body.nx16 .panel{border-radius:var(--rl);border-color:var(--line);box-shadow:var(--sh-sm);padding:22px 24px}
body.nx16 .panel h2{font-size:16.5px;font-weight:700;letter-spacing:-.01em}
body.nx16 .panel h3{letter-spacing:-.005em}
body.nx16 .panel .hint{line-height:1.55}
body.nx16 .empty:not(.panel){padding:34px 16px}
/* 21/12: o ícone das telas vazias (.panel.empty::before) ficava em cima do texto porque o padding novo do painel tirava o espaço reservado; agora ele fica no fluxo, centralizado acima do título */
body.nx16 .panel.empty{padding-top:24px}
body.nx16 .panel.empty::before{position:static;display:block;left:auto;top:auto;margin:0 auto 12px}
body.nx16 .empty:not(.panel):not(:has(svg,img,canvas,video))>b:first-child::before{content:"";display:block;width:52px;height:52px;margin:0 auto 12px;border-radius:16px;background:var(--pri-s) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231A5CFF' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M22 12h-6l-2 3h-4l-2-3H2'/%3E%3Cpath d='M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1Z'/%3E%3C/svg%3E") center/26px no-repeat}
body.nx16 .empty b{font-size:15.5px}

/* indicadores */
body.nx16 .kpis{gap:14px;background:transparent;border:0;border-radius:0;overflow:visible}
body.nx16 .kpi{border:1px solid var(--line);border-radius:14px;box-shadow:var(--sh-sm);padding:18px 20px 16px;position:relative;overflow:hidden;transition:box-shadow .2s,transform .2s}
body.nx16 .kpi::after{content:"";position:absolute;right:-30px;top:-30px;width:90px;height:90px;border-radius:50%;background:radial-gradient(circle,rgba(26,92,255,.08),transparent 70%);pointer-events:none}
body.nx16 .kpi b{font-size:27px;font-weight:750;letter-spacing:-.025em;line-height:1.15}
body.nx16 .kpi span{font-size:13px}
body.nx16 .mk{border-radius:var(--rm);box-shadow:var(--sh-xs);padding:12px 16px;transition:border-color .15s,box-shadow .15s,transform .15s}
body.nx16 button.mk:hover{box-shadow:var(--sh-md);transform:translateY(-1px)}

/* tabelas */
body.nx16 .tbl-wrap{border-radius:14px;box-shadow:var(--sh-xs)}
body.nx16 th{font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--mut);padding:11px 14px;background:linear-gradient(180deg,var(--soft),var(--card))}
body.nx16 td{padding:12px 14px}
body.nx16 tbody tr{transition:background .12s}
body.nx16 tbody tr:hover{background:var(--hover)}
body.nx16 tbody tr:hover td:first-child{box-shadow:inset 3px 0 0 var(--pri)}
body.nx16 .doc-prev table th,body.nx16 .doc-prev table td{text-transform:none;letter-spacing:0;background:none;box-shadow:none}
body.nx16 .av{box-shadow:0 0 0 2px var(--card),0 0 0 3px var(--line2)}

/* botões */
body.nx16 .btn{border-radius:var(--rsm);font-weight:650;letter-spacing:.005em;transition:background .15s,box-shadow .15s,transform .12s,border-color .15s;background:var(--grad);box-shadow:0 1px 2px rgba(20,80,232,.25),0 4px 12px -4px rgba(26,92,255,.45),inset 0 1px 0 rgba(255,255,255,.18)}
body.nx16 .btn:hover{background:linear-gradient(180deg,#2B69FF,#124BDB);box-shadow:0 2px 4px rgba(20,80,232,.25),0 8px 18px -6px rgba(26,92,255,.55),inset 0 1px 0 rgba(255,255,255,.18);transform:translateY(-1px)}
body.nx16 .btn:active{transform:translateY(0);box-shadow:0 1px 2px rgba(20,80,232,.25)}
body.nx16 .btn.sec{background:var(--card);color:var(--txt);border-color:var(--line);box-shadow:var(--sh-xs)}
body.nx16 .btn.sec:hover{background:var(--soft);border-color:#C9CEDF;box-shadow:var(--sh-sm)}
body.nx16 .btn.ghost{background:none;box-shadow:none;color:var(--pri)}
body.nx16 .btn.ghost:hover{background:var(--pri-s);transform:none}
body.nx16 .btn.danger{background:linear-gradient(180deg,#DA4A4A,#C23B3B);box-shadow:0 1px 2px rgba(194,59,59,.25),0 4px 12px -4px rgba(194,59,59,.45)}
body.nx16 .btn.danger:hover{background:linear-gradient(180deg,#CF4040,#AD2F2F)}
body.nx16 .btn.sm{border-radius:9px}
body.nx16 .btn:disabled,body.nx16 .btn:disabled:hover{transform:none;box-shadow:none}
body.nx16 .tb{border-radius:10px;transition:background .15s,border-color .15s,box-shadow .15s}
body.nx16 .tb:hover{box-shadow:var(--sh-xs)}

/* campos */
body.nx16 .fld label{font-size:12.5px;font-weight:650;color:var(--txt);opacity:.78}
body.nx16 .inp{border-radius:var(--rsm);min-height:42px;padding:9px 12px;transition:border-color .15s,box-shadow .15s,background .15s;box-shadow:var(--sh-xs)}
body.nx16 .inp:hover:not(:focus):not(:disabled){border-color:#C6CBDD}
body.nx16 .inp:focus{border-color:var(--pri);box-shadow:var(--ring)}
body.nx16 .inp:disabled,body.nx16 .inp[readonly]{background:var(--soft);color:var(--mut)}
body.nx16 select.inp:not([multiple]){appearance:none;-webkit-appearance:none;padding-right:36px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23696784' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 11px center;background-size:16px}
body.nx16 td input.inp{min-height:34px;box-shadow:none}
body.nx16 input[type=checkbox],body.nx16 input[type=radio]{accent-color:var(--pri)}
body.nx16 .busca .inp{border-radius:99px}

/* abas */
body.nx16 .tabs{gap:2px;border-bottom:1px solid var(--line);margin-bottom:22px}
body.nx16 .tabs button{position:relative;border-radius:10px 10px 0 0;padding:11px 15px;transition:color .15s,background .15s}
body.nx16 .tabs button:hover{color:var(--txt);background:var(--hover)}
body.nx16 .tabs button.on{color:var(--pri);border-color:transparent}
body.nx16 .tabs button.on::after{content:"";position:absolute;left:10px;right:10px;bottom:-1px;height:3px;border-radius:3px 3px 0 0;background:var(--grad)}
body.nx16 .t49{border-radius:14px;padding:5px;box-shadow:var(--sh-xs);background:var(--card)}
body.nx16 .t49 button{border-radius:10px;font-weight:650;transition:background .15s,color .15s}
body.nx16 .t49 button:not(.on):hover{background:var(--hover)}
body.nx16 .t49 button.on{background:var(--grad);color:#fff;box-shadow:0 4px 12px -4px rgba(26,92,255,.55)}
body.nx16 .seg{border-radius:12px}
body.nx16 .seg button{border-radius:9px}

/* etiquetas */
body.nx16 .pill{font-size:12px;font-weight:650;padding:3px 10px 3px 9px;box-shadow:inset 0 0 0 1px rgba(26,92,255,.12)}
body.nx16 .pill.ok,body.nx16 .pill.warn,body.nx16 .pill.bad{gap:6px}
body.nx16 .pill.ok::before,body.nx16 .pill.warn::before,body.nx16 .pill.bad::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
body.nx16 .pill.ok{box-shadow:inset 0 0 0 1px rgba(14,138,95,.18)}
body.nx16 .pill.warn{box-shadow:inset 0 0 0 1px rgba(168,106,18,.2)}
body.nx16 .pill.bad{box-shadow:inset 0 0 0 1px rgba(194,59,59,.2)}
body.nx16 .pill.mut{box-shadow:inset 0 0 0 1px rgba(105,103,132,.14)}
body.nx16 .chip{transition:background .15s,border-color .15s,color .15s}
body.nx16 .chip:not(.on):hover{border-color:#C6CBDD;color:var(--txt)}
body.nx16 .chip.on{background:var(--grad);box-shadow:0 3px 10px -4px rgba(26,92,255,.6)}
body.nx16 .banner{font-weight:550}

/* janelas (modais) */
body.nx16 #modal-root .ov{background:rgba(7,16,38,.52);backdrop-filter:blur(6px) saturate(120%);-webkit-backdrop-filter:blur(6px) saturate(120%)}
body.nx16 #modal-root .modal{border-radius:20px;box-shadow:var(--sh-lg);border:1px solid rgba(255,255,255,.6);overflow:hidden}
body.nx16 #modal-root .modal-h{gap:14px;padding:18px 22px 16px 22px;background:linear-gradient(180deg,#F7F9FF,var(--card));border-bottom:1px solid var(--line2)}
body.nx16 #modal-root .modal-h h3{font-size:17.5px;font-weight:700;letter-spacing:-.015em;line-height:1.25}
body.nx16 .nx-mh-ic{width:42px;height:42px;border-radius:13px;flex:none;display:grid;place-items:center;color:var(--pri);background:var(--pri-s);box-shadow:inset 0 0 0 1px rgba(26,92,255,.14)}
body.nx16 .nx-mh-ic svg{width:21px;height:21px}
body.nx16 .nx-mh-ic.bad{color:var(--bad);background:var(--bad-s);box-shadow:inset 0 0 0 1px rgba(194,59,59,.18)}
body.nx16 .nx-mh-ic.warn{color:var(--warn);background:var(--warn-s);box-shadow:inset 0 0 0 1px rgba(168,106,18,.18)}
body.nx16 .nx-mh-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
body.nx16 .nx-mh-tx small{font-size:12px;color:var(--mut);font-weight:550}
body.nx16 .nx-mh-tx small:empty{display:none}
body.nx16 #modal-root .modal-h .x{width:36px;height:36px;display:grid;place-items:center;border-radius:11px;font-size:22px;color:var(--mut);transition:background .15s,color .15s}
body.nx16 #modal-root .modal-h .x:hover{background:var(--line2);color:var(--txt)}
body.nx16 #modal-root .modal-b{padding:22px 24px}
body.nx16 #modal-root .modal-f{background:var(--soft);border-top:1px solid var(--line2);padding:14px 22px;gap:10px}
body.nx16 #modal-root .modal-f .btn{min-width:110px}
body.nx16 #modal-root .modal.sm .modal-b p{font-size:15px;line-height:1.6}
/* seções do formulário */
body.nx16 .nx-sec{grid-column:1/-1;display:flex;align-items:center;gap:10px;margin:10px 0 14px;font-size:12px;font-weight:750;letter-spacing:.08em;text-transform:uppercase;color:var(--pri-d)}
body.nx16 .nx-sec::before{content:attr(data-n);width:22px;height:22px;border-radius:7px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri);font-size:11.5px;letter-spacing:0}
body.nx16 .nx-sec::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--line),transparent)}
body.nx16 .nx-sec:first-child{margin-top:2px}
/* câmera e captura biométrica: visual de antes */
body.nx16 #modal-root .modal:has(video,.bio-cam) .modal-h{background:var(--card)}

/* avisos e caixas de resumo */
body.nx16 .res{border-radius:14px;box-shadow:var(--sh-xs)}
body.nx16 .res .tot{background:linear-gradient(90deg,var(--ink),#16306A)}
body.nx16 .lote-bar{border-radius:14px;box-shadow:var(--sh-sm)}
body.nx16 .toast{border-radius:14px;box-shadow:0 12px 32px -8px rgba(10,23,51,.45);padding:12px 20px}

/* tema escuro */
html[data-theme="dark"] body.nx16{--sh-xs:0 1px 2px rgba(0,0,0,.3);--sh-sm:0 1px 2px rgba(0,0,0,.3),0 4px 12px -4px rgba(0,0,0,.35);--sh-md:0 10px 24px -6px rgba(0,0,0,.5)}
html[data-theme="dark"] body.nx16 .content{background:var(--bg)}
html[data-theme="dark"] body.nx16 #modal-root .modal{border-color:var(--line)}
html[data-theme="dark"] body.nx16 #modal-root .modal-h{background:linear-gradient(180deg,#13213D,var(--card))}
html[data-theme="dark"] body.nx16 .inp:hover:not(:focus):not(:disabled){border-color:#33507F}
html[data-theme="dark"] body.nx16 .btn.sec:hover{border-color:#33507F}
html[data-theme="dark"] body.nx16 .content::-webkit-scrollbar-thumb{background:#2A3E66;border:3px solid transparent;background-clip:padding-box}

@media (max-width:600px){body.nx16 #t-salvo,body.nx16 #t-sync{display:none!important}}
body.nx16 .nx-emo{display:inline-flex;vertical-align:-3px;width:1.1em;height:1.1em}body.nx16 .nx-emo svg{width:100%;height:100%}
@media (prefers-reduced-motion:reduce){body.nx16 *{transition:none!important}}
@media print{body.nx16 .btn,body.nx16 .panel,body.nx16 .kpi,body.nx16 .tbl-wrap{box-shadow:none!important}}
`;
  const st = D.createElement('style');
  st.id = 'nx-visual-16dez';
  st.textContent = css;
  D.head.appendChild(st);
  const ligar = () => D.body && D.body.classList.add('nx16');
  if (D.body) ligar(); else D.addEventListener('DOMContentLoaded', ligar);

  /* ---------- 2) topo da tela: ícone e grupo ---------- */
  function topo() {
    const h1 = D.getElementById('t-view');
    if (!h1) return;
    let box = h1.closest('.nx-tt');
    if (!box) {
      box = D.createElement('div');
      box.className = 'nx-tt';
      box.innerHTML = '<span class="nx-tt-ic"></span><div class="nx-tt-tx"><small></small></div>';
      h1.parentNode.insertBefore(box, h1);
      box.querySelector('.nx-tt-tx').appendChild(h1);
    }
    const v = S.view || '';
    const host = hostDe(v);
    const ic = icoDe(v) || icoDe(host);
    const n = navDe(v) || navDe(host);
    const g = n ? (GRUPO[n[3]] || '') : '';
    const icEl = box.querySelector('.nx-tt-ic');
    const chave = v + '|' + (ic ? 1 : 0);
    if (icEl.dataset.k !== chave) { icEl.innerHTML = ic ? svg(ic) : ''; icEl.dataset.k = chave; }
    const sm = box.querySelector('small');
    if (sm.textContent !== g) sm.textContent = g;
  }
  let obsTopo = null;
  function vigiarTopo() {
    const h1 = D.getElementById('t-view');
    if (!h1) return;
    topo();
    if (obsTopo && obsTopo.__h1 === h1) return;
    if (obsTopo) obsTopo.disconnect();
    obsTopo = new MutationObserver(() => topo());
    obsTopo.__h1 = h1;
    obsTopo.observe(h1, { childList: true, characterData: true, subtree: true });
  }
  // o app redesenha o topo ao trocar de usuário ou de tema: observa o #root e religa
  const raiz = () => D.getElementById('root') || D.body;
  new MutationObserver(() => { const h1 = D.getElementById('t-view'); if (h1 && !h1.closest('.nx-tt')) vigiarTopo(); else if (h1 && obsTopo && obsTopo.__h1 !== h1) vigiarTopo(); }).observe(raiz(), { childList: true, subtree: false });
  if (typeof go === 'function') {
    const go0 = go;
    go = function () { const r = go0.apply(this, arguments); try { vigiarTopo(); } catch (e) { self.__eng && __eng(e); } return r; };
  }
  setTimeout(vigiarTopo, 0);

  /* ---------- 3) janelas: ícone, subtítulo e seções ---------- */
  function iconeJanela(titulo, box) {
    const t = String(titulo || '');
    const perigo = box && box.querySelector('.modal-f .btn.danger');
    if (perigo) return [P.lixo, 'bad'];
    for (const [re, k, cls] of REGRAS) if (re.test(t)) return [P[k], cls || ''];
    const v = S.view || '';
    const ic = icoDe(v) || icoDe(hostDe(v));
    return [ic || P.janela, ''];
  }
  function subtitulo() {
    const v = S.view || '';
    const n = navDe(v) || navDe(hostDe(v));
    if (!n) return '';
    const g = GRUPO[n[3]] || '';
    return g ? `${n[1]} · ${g}` : n[1];
  }
  const SECOES_COLAB = [['nome', 'Dados pessoais'], ['telefone', 'Contato e acesso'], ['cep', 'Endereço'], ['cargo', 'Contrato e cargo'], ['salario', 'Remuneração e pagamento']];
  function secoesColab(box) {
    const form = box.querySelector('#f-colab');
    if (!form || form.querySelector('.nx-sec')) return;
    let n = 0;
    SECOES_COLAB.forEach(([campo, nome]) => {
      const inp = form.querySelector('#f-' + campo);
      const fld = inp && inp.closest('.fld');
      if (!fld || fld.parentNode !== form) return;
      const h = D.createElement('div');
      h.className = 'nx-sec sec-t';
      h.dataset.n = String(++n);
      h.textContent = nome;
      form.insertBefore(h, fld);
    });
  }
  function decorar() {
    const box = D.querySelector('#modal-root .modal');
    if (!box) return;
    const mh = box.querySelector('.modal-h');
    if (mh && !mh.querySelector('.nx-mh-ic')) {
      const h3 = mh.querySelector('h3');
      if (h3) {
        const [p, cls] = iconeJanela(h3.textContent, box);
        const ic = D.createElement('span');
        ic.className = 'nx-mh-ic' + (cls ? ' ' + cls : '');
        ic.innerHTML = svg(p);
        const tx = D.createElement('div');
        tx.className = 'nx-mh-tx';
        mh.insertBefore(ic, h3);
        mh.insertBefore(tx, h3);
        tx.appendChild(h3);
        const sm = D.createElement('small');
        const sub = subtitulo();
        if (sub && sub.indexOf(h3.textContent.trim()) !== 0) sm.textContent = sub;
        tx.appendChild(sm);
      }
    }
    try { secoesColab(box); } catch (e) { self.__eng && __eng(e); }
  }
  const modal0 = modal;
  modal = function () {
    const r = modal0.apply(this, arguments);
    try { decorar(); setTimeout(decorar, 60); } catch (e) { self.__eng && __eng(e); }
    return r;
  };
  // janelas abertas por código que guardou a função antiga: confere quando o #modal-root muda
  const mr = D.getElementById('modal-root');
  if (mr) new MutationObserver(() => { try { decorar(); } catch (e) { self.__eng && __eng(e); } }).observe(mr, { childList: true });

  /* ---------- 4) sem emojis: troca os que aparecem nas telas por ícones ---------- */
  const EMO = {
    '\u{1F3A4}': '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    '\u{1F3C5}': '<circle cx="12" cy="15" r="6"/><path d="M8.5 9.5 6 2h4l2 5 2-5h4l-2.5 7.5"/>',
    '\u{1F947}': '<circle cx="12" cy="15" r="6"/><path d="M8.5 9.5 6 2h4l2 5 2-5h4l-2.5 7.5"/>',
    '\u{1F948}': '<circle cx="12" cy="15" r="6"/><path d="M8.5 9.5 6 2h4l2 5 2-5h4l-2.5 7.5"/>',
    '\u{1F949}': '<circle cx="12" cy="15" r="6"/><path d="M8.5 9.5 6 2h4l2 5 2-5h4l-2.5 7.5"/>'
  };
  const RE_EMO = new RegExp('(' + Object.keys(EMO).join('|') + ')\\uFE0F?', 'u');
  function semEmoji(raiz) {
    if (!raiz) return;
    const w = D.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    const nos = [];
    let n;
    while ((n = w.nextNode())) if (RE_EMO.test(n.nodeValue) && n.parentElement && !n.parentElement.closest('script,style,textarea,input,select,option,.doc-prev,[contenteditable]')) nos.push(n);
    nos.forEach((no) => {
      const partes = no.nodeValue.split(new RegExp('(' + Object.keys(EMO).join('|') + ')\\uFE0F?', 'u'));
      const frag = D.createDocumentFragment();
      partes.forEach((t) => {
        if (EMO[t]) { const s = D.createElement('span'); s.className = 'nx-emo'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = svg(EMO[t]); frag.appendChild(s); }
        else if (t) frag.appendChild(D.createTextNode(t));
      });
      no.parentNode.replaceChild(frag, no);
    });
  }
  let pendEmo = null;
  const agendarEmo = () => { clearTimeout(pendEmo); pendEmo = setTimeout(() => { try { semEmoji(D.querySelector('.top')); semEmoji(D.getElementById('view')); semEmoji(D.getElementById('modal-root')); } catch (e) { self.__eng && __eng(e); } }, 120); };
  new MutationObserver(agendarEmo).observe(D.body || D.documentElement, { childList: true, subtree: true });
  agendarEmo();
  window.nxVisual16 = { topo: vigiarTopo, decorar, semEmoji };
})();
