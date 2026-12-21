/* NEXUM · Portal do Colaborador em formato de app (20/12/2026)
   Só muda a apresentação. Nenhum cálculo, regra de ponto, biometria ou assinatura é alterado:
   as telas continuam sendo desenhadas pelas funções de sempre e este módulo arruma o que elas mostram.
   - Barra inferior com 5 itens: Início, Jornada, Ponto (botão central), Documentos e Mais.
   - Jornada junta escala, espelho, banco de horas e horas extras em abas.
   - Documentos junta documentos, contratos, atestados e comprovantes em abas.
   - Mais: holerites, férias, carteirinha, Fale com o RH, perfil, pedidos rápidos, busca e aparência.
   - Início: card do dia (próxima batida e jornada), um único card de pendências, atalhos e resumo da semana.
     No computador, o Início fica em duas colunas.
   - Meu ponto: relógio e botão juntos, linha do tempo na horizontal e situação da internet discreta.
   - Documentos: abas Pendentes e Concluídos, contador de assinaturas, assinatura só depois de abrir e ler.
   - Perfil: CPF, PIS e banco/PIX mascarados, com botão para mostrar.
   - Holerites: valor líquido em destaque, com botão para ocultar valores.
   - Modo claro e escuro (Mais > Aparência) e texto maior. */
(function () {
  'use strict';
  if (typeof go !== 'function' || typeof renderApp !== 'function' || typeof PNAV === 'undefined') return;
  const Q = (s, r) => (r || document).querySelector(s);
  const QQ = (s, r) => [...(r || document).querySelectorAll(s)];
  const mr = document.getElementById('modal-root');
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const svg = (p, s) => `<svg width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    inicio: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z"/>',
    jornada: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17M8 14h2M14 14h2M8 17h2"/>',
    ponto: '<path d="M12 11c0 3.5-.6 6.4-2 9"/><path d="M8.5 6.6A6 6 0 0 1 18 11c0 2.3-.2 4.4-.8 6.3"/><path d="M6 9.2A6 6 0 0 0 6 11c0 2.6-.6 4.6-1.6 6"/><path d="M15 12c0 3-.5 5.6-1.6 8"/><path d="M9 11a3 3 0 0 1 6 0"/>',
    docs: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    mais: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
    busca: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    sino: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    holerite: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    ferias: '<path d="M4 20h16"/><path d="M12 20V9"/><path d="M12 9c-3.5-3-7-2-8 .5 3-.8 5.5 0 8-.5z"/><path d="M12 9c3.5-3 7-2 8 .5-3-.8-5.5 0-8-.5z"/><path d="M12 9c0-3 1.5-5 4-5"/>',
    carteira: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.5 1.8-2.2 3.2-2.2s2.6.7 3.2 2.2M15 10h3M15 13h3"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    perfil: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.3-3.6 4.2-5.4 7.5-5.4s6.2 1.8 7.5 5.4"/>',
    seta: '<path d="m9 6 6 6-6 6"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.6 2.6L16.2 9.3"/>',
    alerta: '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4.2M12 17v.01"/>',
    rede: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.4a9.5 9.5 0 0 1 13 0M8.6 15.7a5 5 0 0 1 6.8 0"/><circle cx="12" cy="19" r="1"/>',
    semRede: '<path d="M3 3l18 18"/><path d="M8.6 15.7a5 5 0 0 1 6.8 0M5.5 12.4a9.5 9.5 0 0 1 4.3-2.3M12.9 9.9a9.5 9.5 0 0 1 5.6 2.5M2.5 9a14 14 0 0 1 4.4-2.8M11 5.1a14 14 0 0 1 10.5 3.9"/><circle cx="12" cy="19" r="1"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    lua: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    auto: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17A8.5 8.5 0 0 0 12 3.5z" fill="currentColor"/>',
    texto: '<path d="M4 19 9 5l5 14M5.8 14h6.4M15 19l3-8 3 8M15.9 16.6h4.2"/>',
    folga: '<path d="M7 4v3M17 4v3M4 9h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z"/><path d="m9 15 2 2 4-4"/>',
    troca: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    atestado: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6M9 14h6"/>',
    editar: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    olho: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    olhoNao: '<path d="M3 3l18 18"/><path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.8M6.3 6.8C3.8 8.6 2.5 12 2.5 12s3.5 6.5 9.5 6.5a9 9 0 0 0 4.3-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    medalha: '<circle cx="12" cy="15" r="5"/><path d="M8.5 11 6 3h4l2 5 2-5h4l-2.5 8"/><path d="m12 13 .9 1.6 1.8.3-1.3 1.2.3 1.8-1.7-.8-1.7.8.3-1.8-1.3-1.2 1.8-.3z"/>',
    sair: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>',
    lista: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    cafe: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>'
  };
  const ICON = (k) => (typeof ICO !== 'undefined' && ICO[k] ? ICO[k] : I.lista);

  // ---------- Grupos ----------
  const HUBS = {
    jornada: { nome: 'Jornada', itens: [['escala', 'Escala'], ['espelho', 'Espelho'], ['bh', 'Banco de horas'], ['he', 'Horas extras']] },
    documentos: { nome: 'Documentos', itens: [['docs', 'Documentos'], ['contratos', 'Contratos'], ['ocorr', 'Atestados'], ['comprov', 'Comprovantes'], ['regimento', 'Regimento']] }
  };
  const PRINCIPAIS = [['holerites', 'Holerites', I.holerite], ['ferias', 'Férias', I.ferias], ['carteira', 'Carteirinha', I.carteira], ['chat', 'Fale com o RH', I.chat], ['perfil', 'Meu perfil', I.perfil]];
  const temTela = (k) => PNAV.some((x) => x[0] === k);
  const itensHub = (h) => HUBS[h].itens.filter(([k]) => temTela(k));
  function hubDe(v) {
    if (v === 'inicio' || v === 'ponto' || v === 'mais') return v;
    for (const h in HUBS) if (HUBS[h].itens.some((x) => x[0] === v)) return h;
    return 'mais';
  }
  const ultimo = { jornada: null, documentos: null };

  // ---------- Aparência ----------
  const TEMA_K = 'nexum:tema', FONTE_K = 'nexum:fonte';
  const mqEscuro = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function temaAtual() { try { return localStorage.getItem(TEMA_K) || 'claro'; } catch (e) { return 'claro'; } }
  function aplicarTema() {
    const t = temaAtual();
    const escuro = t === 'escuro' || (t === 'auto' && mqEscuro && mqEscuro.matches);
    document.documentElement.classList.toggle('nxdark', !!escuro);
    let f = 'normal'; try { f = localStorage.getItem(FONTE_K) || 'normal'; } catch (e) { /* sem armazenamento */ }
    document.documentElement.classList.toggle('nxg', f === 'grande');
    const m = Q('meta[name="theme-color"]');
    if (m) m.setAttribute('content', escuro ? '#060D1F' : '#0A1733');
  }
  if (mqEscuro && mqEscuro.addEventListener) mqEscuro.addEventListener('change', aplicarTema);
  aplicarTema();

  // ---------- Estilo ----------
  const css = `
html.nxdark{--bg:#0B1222;--card:#121B30;--line:#24304B;--line2:#1B2640;--txt:#E8ECF6;--mut:#9AA5C0;--pri:#4D84FF;--pri-d:#3B73F0;--pri-s:#16264A;--ok:#34C48B;--ok-s:#0F2E25;--warn:#E7A84A;--warn-s:#332713;--bad:#F07070;--bad-s:#3A1B1F;color-scheme:dark}
html.nxdark body{background:var(--bg);color:var(--txt)}
html.nxdark .inp,html.nxdark input,html.nxdark select,html.nxdark textarea{background:#0E1628;color:var(--txt);border-color:var(--line)}
html.nxdark .btn.sec{background:var(--card);color:var(--txt);border-color:var(--line)}
html.nxdark table th{background:#16203A;color:var(--txt)}html.nxdark table td{border-color:var(--line)}
html.nxdark .doc-prev{background:#fff;color:#1B1A2E}
html.nxdark .ec36 button.fo,html.nxdark .ec36 button:not([class]){background:#18223A}
html.nxdark .nx-alca{background:#3A4766}
html.nxdark .alert{color:#F2C27A}html.nxdark .alert.pri{color:#9DBBFF}html.nxdark .alert.bad{color:#F5A3A3}
html.nxdark .msgs{background:#0E1628}html.nxdark .msg{background:#18233D;border-color:var(--line)}html.nxdark .msg.eu{background:var(--pri);border-color:var(--pri)}
html.nxdark #hx-p{background:var(--card)!important;border-color:var(--line)!important}
html.nxdark .ec36 button.fu{color:#56627F}
html.nxdark .em15 .sem.dom,html.nxdark .em15 .d.dm .n{color:#F58A8A}
html.nxdark .em15 .c.T{background:var(--pri-s);color:#9DBBFF}html.nxdark .em15 .c.F{background:#1B2640;color:#AEB8D0}html.nxdark .em15 .c.FR{background:var(--warn-s);color:#F2C27A}html.nxdark .em15 .c.FE{background:#2A1F4A;color:#C4B1FF}
html.nxdark .nxa-s7 .tg.FE{background:#2A1F4A;color:#C4B1FF}
html.nxdark .pill.ok{color:#7BE0B4}html.nxdark .pill.warn{color:#F2C27A}html.nxdark .pill.bad{color:#F5A3A3}
html.nxg body.nxapp .content{zoom:1.12}
body.nxapp{--nxa-r:16px;--nxa-sh:0 1px 2px rgba(10,23,51,.04),0 6px 20px rgba(10,23,51,.06);background:var(--bg)}
html.nxdark body.nxapp{--nxa-sh:0 1px 2px rgba(0,0,0,.3),0 8px 24px rgba(0,0,0,.25)}
body.nxapp .panel{border-radius:var(--nxa-r);border-color:var(--line2);box-shadow:var(--nxa-sh)}
body.nxapp .panel h2{font-size:16px}
body.nxapp .btn{border-radius:12px;min-height:44px}
body.nxapp .btn.sm{min-height:36px;border-radius:10px}
body.nxapp .pill{border-radius:99px}
body.nxapp .top{gap:8px}
body.nxapp .top h1{font-size:19px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#nxa-acoes{display:flex;gap:4px;margin-left:auto}
#nxa-acoes button{width:44px;height:44px;border-radius:12px;border:0;background:transparent;color:var(--txt);display:grid;place-items:center;cursor:pointer;position:relative}
#nxa-acoes button:hover{background:var(--line2)}
#nxa-acoes .bdg{position:absolute;top:5px;right:5px}
#nxa-acoes .bdg:empty{display:none}
#nxa-net-bar{display:none;align-items:center;gap:8px;justify-content:center;background:var(--warn-s);color:var(--warn);font-size:13px;font-weight:600;padding:7px 14px;border-bottom:1px solid var(--line)}
html.nxa-off #nxa-net-bar{display:flex}
/* barra inferior */
@media (max-width:820px){
  body.nxapp .bnav{padding:4px 6px calc(6px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 24px rgba(10,23,51,.06);border-top-color:var(--line2);background:var(--card)}
  body.nxapp .bnav button{min-height:52px;font-size:11px;gap:3px;border-radius:12px}
  body.nxapp .bnav button svg{width:23px;height:23px}
  body.nxapp .bnav button.on{color:var(--pri)}
  body.nxapp .bnav button.on::after{content:"";position:absolute;top:-4px;left:50%;width:20px;height:3px;border-radius:0 0 3px 3px;background:var(--pri);transform:translateX(-50%)}
  body.nxapp .bnav button.nxa-fab::after{display:none}
  body.nxapp .bnav .nxa-fab-c{width:58px;height:58px;margin-top:-26px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#1A5CFF,#0B3FC4);color:#fff;box-shadow:0 8px 20px rgba(26,92,255,.38),0 0 0 5px var(--card)}
  body.nxapp .bnav .nxa-fab-c svg{width:28px;height:28px}
  body.nxapp .bnav button.nxa-fab.on span:not(.nxa-fab-c){color:var(--pri)}
  body.nxapp .bnav .bdg{top:2px}
  body.nxapp .bnav .bdg:empty{display:none}
  body.nxapp .top{padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px 18px;border-bottom-color:var(--line2)}
  body.nxapp .content{padding:16px 14px calc(104px + env(safe-area-inset-bottom,0px))}
}
/* menu lateral (computador) em grupos */
body.nxapp .side .nav .nxa-gt{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.45);padding:14px 12px 4px;font-weight:700}
/* abas dos grupos */
.nxa-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -14px 14px;padding:2px 14px 4px;position:sticky;top:-16px;z-index:5;background:var(--bg)}
.nxa-tabs::-webkit-scrollbar{display:none}
.nxa-tabs button{flex:none;min-height:40px;padding:0 16px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:var(--mut);font-weight:600;font-size:14px;cursor:pointer;display:flex;align-items:center;gap:6px;white-space:nowrap}
.nxa-tabs button.on{background:#0A1733;border-color:#0A1733;color:#fff}
html.nxdark .nxa-tabs button.on{background:var(--pri);border-color:var(--pri)}
.nxa-tabs .bdg:empty{display:none}
@media (min-width:821px){.nxa-tabs{margin:0 0 16px;padding:0;top:-32px;padding-top:2px}}
/* Início */
.nxa-ini{display:block}
body.nxapp #view.nxa-v-inicio{display:flex;flex-direction:column}
body.nxapp #view.nxa-v-inicio>#pv13{order:-1}
.nxa-dia{background:radial-gradient(120% 90% at 100% 0%,#1A3F9E 0%,rgba(26,63,158,0) 55%),linear-gradient(160deg,#0E2050,#0A1733);color:#fff;border-radius:20px;padding:20px 18px 18px;margin-bottom:14px;position:relative;overflow:hidden;box-shadow:0 12px 30px rgba(10,23,51,.22)}
.nxa-dia .nxa-dt{font-size:13px;opacity:.72}.nxa-dia .nxa-dt::first-letter{text-transform:uppercase}
.nxa-dia h2{font-size:22px;letter-spacing:-.02em;margin:2px 0 12px;color:#fff}
.nxa-dia .nxa-jor{display:flex;align-items:center;gap:8px;font-size:14px;opacity:.9;margin-bottom:14px}
.nxa-dia .nxa-jor svg{width:18px;height:18px;opacity:.8}
.nxa-prox{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-bottom:12px}
.nxa-prox small{display:block;font-size:12px;opacity:.7;letter-spacing:.04em;text-transform:uppercase}
.nxa-prox b{font-size:20px;letter-spacing:-.01em}
.nxa-prox .nxa-hr{font-size:30px;font-weight:700;letter-spacing:-.03em;line-height:1}
.nxa-barra{height:6px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden;margin:4px 0 6px}
.nxa-barra i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#4D84FF,#7FB0FF)}
.nxa-trab{display:flex;justify-content:space-between;font-size:12.5px;opacity:.78;margin-bottom:14px}
.nxa-marcs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:16px}
.nxa-marcs div{background:rgba(255,255,255,.08);border-radius:12px;padding:8px 6px;text-align:center}
.nxa-marcs b{display:block;font-size:15px}.nxa-marcs span{font-size:10.5px;opacity:.7;line-height:1.2;display:block}
.nxa-marcs .v b{opacity:.5}
.nxa-dia .btn.nxa-reg{width:100%;min-height:54px;font-size:16px;background:#fff;color:#0A1733;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:8px;border:0}
.nxa-dia .btn.nxa-reg svg{width:22px;height:22px;color:#1A5CFF}
.nxa-net{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;background:rgba(52,196,139,.16);color:#7BE0B4}
.nxa-net svg{width:14px;height:14px}
.nxa-net.off{background:rgba(231,168,74,.18);color:#F2C27A}
.nxa-dia .nxa-net{position:absolute;top:18px;right:16px}
.nxa-card{background:var(--card);border:1px solid var(--line2);border-radius:var(--nxa-r);box-shadow:var(--nxa-sh);padding:16px;margin-bottom:14px}
.nxa-pend{display:flex;align-items:center;gap:14px;width:100%;text-align:left;cursor:pointer;font:inherit;color:inherit}
.nxa-pend .nxa-ic{flex:none;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:var(--warn-s);color:var(--warn)}
.nxa-pend.ok .nxa-ic{background:var(--ok-s);color:var(--ok)}
.nxa-pend .t{flex:1;min-width:0}.nxa-pend .t b{display:block;font-size:16px}
.nxa-pend .t span{display:block;font-size:13.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nxa-pend>svg{flex:none;color:var(--mut)}
.nxa-atalhos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px}
.nxa-atalhos button{display:flex;flex-direction:column;align-items:center;gap:7px;padding:12px 4px 10px;border-radius:16px;border:1px solid var(--line2);background:var(--card);box-shadow:var(--nxa-sh);color:var(--txt);font:inherit;font-size:12px;font-weight:600;cursor:pointer;min-height:80px;position:relative}
.nxa-atalhos .nxa-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri)}
.nxa-atalhos .bdg{position:absolute;top:6px;right:8px}.nxa-atalhos .bdg:empty{display:none}
.nxa-sem h3{font-size:15px;margin:0 0 12px;display:flex;justify-content:space-between;align-items:baseline}
.nxa-sem h3 small{font-weight:500;color:var(--mut);font-size:12.5px}
.nxa-sem .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.nxa-sem .g div{background:var(--bg);border-radius:12px;padding:10px}
.nxa-sem .g span{display:block;font-size:11.5px;color:var(--mut);line-height:1.25}
.nxa-sem .g b{display:block;font-size:17px;margin-top:4px;letter-spacing:-.01em}
.nxa-sem .g b.pos{color:var(--ok)}.nxa-sem .g b.neg{color:var(--bad)}
.nxa-dias{display:flex;gap:6px;margin-top:12px}
.nxa-dias div{flex:1;text-align:center;border-radius:10px;padding:6px 0;font-size:11px;color:var(--mut);background:var(--bg)}
.nxa-dias div b{display:block;font-size:14px;color:var(--txt)}
.nxa-dias div.hj{background:#0A1733;color:rgba(255,255,255,.75)}.nxa-dias div.hj b{color:#fff}
html.nxdark .nxa-dias div.hj{background:var(--pri)}
.nxa-dias div.fo b{color:var(--mut)}
.nxa-dias i{display:block;width:6px;height:6px;border-radius:50%;margin:3px auto 0;background:transparent}
.nxa-dias .ok i{background:var(--ok)}.nxa-dias .fa i{background:var(--bad)}.nxa-dias .at i{background:var(--warn)}.nxa-dias .fe i{background:#A78BFA}
.nxa-oculto{display:none!important}
body.nxapp #view.nxa-v-inicio .inst.inst36 .t{min-width:0}
body.nxapp #view.nxa-v-inicio .inst.inst36 b{white-space:normal;font-size:13.5px;line-height:1.25}
@media (min-width:1000px){
  body.nxapp #view.nxa-v-inicio{max-width:1160px}
  .nxa-ini{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:20px;align-items:start}
  .nxa-ini .c1{position:sticky;top:0}
}
/* lista de pendências no painel */
.nxa-pl{list-style:none;margin:0;padding:0}
.nxa-pl li button{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px 4px;border:0;border-bottom:1px solid var(--line2);background:none;cursor:pointer;font:inherit;color:inherit;min-height:56px}
.nxa-pl li:last-child button{border-bottom:0}
.nxa-pl .nxa-ic{flex:none;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri)}
.nxa-pl .nxa-ic svg{width:20px;height:20px}
.nxa-pl .t{flex:1;min-width:0;font-size:14.5px}
/* Meu ponto */
body.nxapp #view.nxa-v-ponto .clock{padding:18px 18px 20px;border-radius:20px;position:relative}
body.nxapp #view.nxa-v-ponto .clock .hora{font-size:clamp(46px,13vw,64px)}
body.nxapp #view.nxa-v-ponto .clock .data{margin:4px 0 12px}
body.nxapp #view.nxa-v-ponto .clock #pc-reg{width:100%;max-width:420px;min-height:64px;font-size:18px;border-radius:18px;box-shadow:0 10px 24px rgba(26,92,255,.3)}
.nxa-pt-topo{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;text-align:left}
.nxa-pt-topo .nxa-net{background:var(--ok-s);color:var(--ok)}
.nxa-pt-topo .nxa-net.off{background:var(--warn-s);color:var(--warn)}
.nxa-pt-topo .nxa-tn{font-size:12.5px;color:var(--mut);font-weight:600}
body.nxapp #view.nxa-v-ponto .clock .off-st{margin:12px 0 0;font-size:12.5px;padding:8px 12px;border-radius:12px;text-align:left}
body.nxapp #view.nxa-v-ponto .clock .off-st b{font-size:12.5px}
body.nxapp #view.nxa-v-ponto .tl36{display:grid;grid-template-columns:repeat(var(--n,4),1fr);gap:4px;margin-top:6px}
body.nxapp #view.nxa-v-ponto .tl36 li{flex-direction:column;align-items:center;text-align:center;gap:6px;padding:0}
body.nxapp #view.nxa-v-ponto .tl36 li::before{left:calc(50% + 18px);right:calc(-50% + 18px);top:15px;bottom:auto;width:auto;height:2px}
body.nxapp #view.nxa-v-ponto .tl36 li:last-child::before{display:none}
body.nxapp #view.nxa-v-ponto .tl36 b{font-size:15px}
body.nxapp #view.nxa-v-ponto .tl36 span{font-size:11.5px;line-height:1.2;display:block}
/* Escala: mês compacto com pontos coloridos */
body.nxapp #view.nxa-v-escala .em15 .gr .d{min-height:46px;justify-content:center;gap:4px;border-radius:12px}
body.nxapp #view.nxa-v-escala .em15 .gr .d .c{display:none}
body.nxapp #view.nxa-v-escala .em15 .gr .d:not(.vz)::after{content:"";width:7px;height:7px;border-radius:50%;background:transparent;display:block;margin:0 auto}
body.nxapp #view.nxa-v-escala .em15 .gr .d:has(.c.T)::after{background:var(--pri)}
body.nxapp #view.nxa-v-escala .em15 .gr .d:has(.c.F)::after{background:var(--line)}
body.nxapp #view.nxa-v-escala .em15 .gr .d:has(.c.FR){background:var(--warn-s)}
body.nxapp #view.nxa-v-escala .em15 .gr .d:has(.c.FR)::after{background:var(--warn)}
body.nxapp #view.nxa-v-escala .em15 .gr .d:has(.c.FE)::after{background:#8B5CF6}
body.nxapp #view.nxa-v-escala .em15 .leg .c{font-size:0!important;width:9px!important;height:9px;min-width:0;padding:0!important;border-radius:50%;display:inline-block;margin-right:6px;vertical-align:middle}
body.nxapp #view.nxa-v-escala .em15 .leg .c.T{background:var(--pri)}body.nxapp #view.nxa-v-escala .em15 .leg .c.F{background:var(--line)}body.nxapp #view.nxa-v-escala .em15 .leg .c.FR{background:var(--warn)}body.nxapp #view.nxa-v-escala .em15 .leg .c.FE{background:#8B5CF6}
.nxa-s7 h3{font-size:15px;margin:0 0 10px}
.nxa-s7 ul{list-style:none;margin:0;padding:0}
.nxa-s7 li{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid var(--line2)}
.nxa-s7 li:last-child{border-bottom:0}
.nxa-s7 .dd{flex:none;width:46px;text-align:center;border-radius:12px;background:var(--bg);padding:5px 0;font-size:11px;color:var(--mut)}
.nxa-s7 .dd b{display:block;font-size:16px;color:var(--txt)}
.nxa-s7 li.hj .dd{background:#0A1733;color:rgba(255,255,255,.75)}.nxa-s7 li.hj .dd b{color:#fff}
html.nxdark .nxa-s7 li.hj .dd{background:var(--pri)}
.nxa-s7 .t{flex:1;font-weight:600}.nxa-s7 .t small{display:block;font-weight:500;color:var(--mut);font-size:12.5px}
.nxa-s7 .tg{font-size:12px;font-weight:700;border-radius:99px;padding:3px 10px;background:var(--pri-s);color:var(--pri)}
.nxa-s7 .tg.F{background:var(--line2);color:var(--mut)}.nxa-s7 .tg.FR{background:var(--warn-s);color:var(--warn)}.nxa-s7 .tg.FE{background:#EFE9FF;color:#6D3FE0}
/* Espelho */
body.nxapp #view.nxa-v-espelho .ec36 button.nxa-fer{background:var(--warn-s);color:var(--warn)}
.nxa-leg{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.nxa-leg span{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;padding:5px 10px;border-radius:99px;background:var(--bg);color:var(--txt)}
.nxa-leg i{width:9px;height:9px;border-radius:50%;display:inline-block}
body.nxapp #view.nxa-v-espelho .ec36-l{display:none}
/* Chat */
body.nxapp.nxa-em-chat #sup-b{display:none!important}
.nxa-lemb{display:flex;gap:10px;align-items:flex-start;background:var(--warn-s);color:var(--txt);border-radius:14px;padding:10px 12px;margin:10px 10px 0}
.nxa-lemb svg{flex:none;color:var(--warn);margin-top:2px}
.nxa-lemb .t{flex:1;font-size:13.5px;line-height:1.35}
.nxa-lemb .t b{display:block}
.nxa-lemb button{border:0;background:none;color:var(--pri);font:inherit;font-weight:700;font-size:13px;cursor:pointer;padding:4px 0 0;margin-right:12px}
body.nxapp .chat .msg{border-radius:18px}
.nxa-lemb-oc .msg.nxa-lm{display:none}
/* Documentos */
.nxa-dprog{display:flex;align-items:center;gap:14px}
.nxa-dprog .nxa-anel{flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:13px;background:conic-gradient(var(--ok) calc(var(--p)*1%),var(--line2) 0)}
.nxa-dprog .nxa-anel span{width:40px;height:40px;border-radius:50%;background:var(--card);display:grid;place-items:center}
.nxa-dprog b{display:block;font-size:16px}.nxa-dprog small{color:var(--mut);font-size:13px}
.nxa-seg{display:flex;background:var(--line2);border-radius:12px;padding:4px;margin:0 0 12px}
.nxa-seg button{flex:1;min-height:40px;border:0;border-radius:9px;background:transparent;font:inherit;font-weight:600;font-size:14px;color:var(--mut);cursor:pointer}
.nxa-seg button.on{background:var(--card);color:var(--txt);box-shadow:0 1px 3px rgba(10,23,51,.12)}
body.nxapp #view[data-nxv="docs"] .ac-bt,body.nxapp #view[data-nxv="contratos"] .ac-bt{display:none!important}
body.nxapp #view[data-nxv="docs"] li[data-d],body.nxapp #view[data-nxv="contratos"] li[data-d]{gap:12px;min-height:64px;flex-wrap:nowrap!important}
.nxa-dic{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri)}
.nxa-dic.ok{background:var(--ok-s);color:var(--ok)}.nxa-dic.bad{background:var(--bad-s);color:var(--bad)}.nxa-dic.warn{background:var(--warn-s);color:var(--warn)}
.nxa-dic svg{width:20px;height:20px}
.nxa-vazio{text-align:center;padding:28px 16px;color:var(--mut)}
.nxa-vazio .nxa-ic{width:64px;height:64px;border-radius:20px;margin:0 auto 12px;display:grid;place-items:center;background:var(--ok-s);color:var(--ok)}
.nxa-vazio .nxa-ic svg{width:30px;height:30px}
.nxa-vazio b{display:block;color:var(--txt);font-size:15.5px;margin-bottom:4px}
.nxa-leu{display:flex;gap:10px;align-items:flex-start;width:100%;font-weight:600;font-size:14px;line-height:1.35;padding:4px 2px 8px;cursor:pointer}
.nxa-leu input{width:22px;height:22px;flex:none;margin:0;accent-color:#1A5CFF}
/* Mais */
.nxa-busca{display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:0 14px;min-height:48px;margin-bottom:14px}
.nxa-busca input{flex:1;border:0;background:transparent;font:inherit;font-size:15px;min-height:46px;outline:none;color:var(--txt)}
.nxa-busca svg{color:var(--mut)}
.nxa-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.nxa-grid button{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 6px;min-height:92px;border-radius:16px;border:1px solid var(--line2);background:var(--card);box-shadow:var(--nxa-sh);font:inherit;font-size:13px;font-weight:600;color:var(--txt);cursor:pointer;position:relative;text-align:center}
.nxa-grid .nxa-ic{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri)}
.nxa-grid .bdg{position:absolute;top:8px;right:8px}.nxa-grid .bdg:empty{display:none}
.nxa-sec{font-size:12px;letter-spacing:.07em;text-transform:uppercase;color:var(--mut);font-weight:700;margin:18px 4px 8px}
.nxa-lst{background:var(--card);border:1px solid var(--line2);border-radius:var(--nxa-r);box-shadow:var(--nxa-sh);overflow:hidden;margin-bottom:6px}
.nxa-lst button{display:flex;align-items:center;gap:12px;width:100%;min-height:54px;padding:8px 14px;border:0;border-bottom:1px solid var(--line2);background:none;font:inherit;font-size:15px;color:var(--txt);cursor:pointer;text-align:left}
.nxa-lst button:last-child{border-bottom:0}
.nxa-lst .nxa-ic{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--line2);color:var(--txt)}
.nxa-lst .nxa-ic svg{width:19px;height:19px}
.nxa-lst span.t{flex:1}
.nxa-lst .bdg:empty{display:none}
.nxa-lst>svg,.nxa-lst button>svg:last-child{color:var(--mut)}
.nxa-opc{display:flex;background:var(--line2);border-radius:12px;padding:4px;gap:4px}
.nxa-opc button{flex:1;min-height:42px;border:0;border-radius:9px;background:transparent;font:inherit;font-weight:600;font-size:13.5px;color:var(--mut);display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}
.nxa-opc button svg{width:17px;height:17px}
.nxa-opc button.on{background:var(--card);color:var(--txt);box-shadow:0 1px 3px rgba(10,23,51,.12)}
.nxa-ap{padding:14px}
.nxa-ap label{display:block;font-size:13px;color:var(--mut);font-weight:600;margin:0 0 8px}
.nxa-ap .nxa-opc+label{margin-top:14px}
.nxa-res{margin-top:4px}
/* perfil e holerite */
.nxa-mask{display:inline-flex;align-items:center;gap:6px}
.nxa-mask button{border:0;background:var(--line2);color:var(--pri);border-radius:8px;width:32px;height:32px;display:grid;place-items:center;cursor:pointer}
.nxa-mask button svg{width:17px;height:17px}
.nxa-liq{display:flex;align-items:center;justify-content:space-between;gap:10px;background:linear-gradient(160deg,#0E2050,#0A1733);color:#fff;border-radius:18px;padding:16px 18px;margin-bottom:14px}
.nxa-liq small{display:block;opacity:.72;font-size:12.5px}
.nxa-liq b{font-size:28px;letter-spacing:-.02em}
.nxa-liq button{border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:12px;width:44px;height:44px;display:grid;place-items:center;cursor:pointer}
html.nxa-ocultar #view.nxa-v-holerites .nxa-val{filter:blur(7px);user-select:none}
/* férias */
.nxa-aq{margin:4px 0 14px}
.nxa-aq .nxa-barra{background:var(--line2);height:8px}
.nxa-aq .l{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mut)}
/* modais com aparência de app */
body.nxapp .modal{border-radius:20px}
body.nxapp .modal-h h3{font-size:17.5px}
body.nxapp .modal-f .btn{min-height:48px}
@media (max-width:640px){body.nxapp .modal-f{flex-wrap:wrap}body.nxapp .modal-f .btn{flex:1 1 0;min-width:0}body.nxapp .modal-f:has(.btn:nth-of-type(3)) .btn:not(.sec){flex-basis:100%;order:3}}
body.nxapp input[type=file]{font-size:13.5px;color:var(--mut);max-width:100%}
body.nxapp input[type=file]::file-selector-button{border:0;background:var(--pri-s);color:var(--pri);border-radius:10px;padding:10px 14px;margin-right:10px;font:inherit;font-weight:700;cursor:pointer}
body.nxapp .empty{padding:26px 16px}
@media (prefers-reduced-motion:no-preference){
  body.nxapp #view.nxa-anim>*{animation:nxaEntra .22s ease-out both}
  @keyframes nxaEntra{from{opacity:0;transform:translateY(6px)}}
  .nxa-atalhos button:active,.nxa-grid button:active,.nxa-lst button:active,.nxa-pend:active,.bnav button:active{transform:scale(.97)}
}
`;
  const st = document.createElement('style');
  st.id = 'nxa-css';
  st.textContent = css;
  document.head.appendChild(st);

  // ---------- Internet ----------
  const online = () => navigator.onLine !== false;
  function pintarRede() {
    document.documentElement.classList.toggle('nxa-off', !online());
    QQ('.nxa-net').forEach((el) => {
      el.classList.toggle('off', !online());
      el.innerHTML = online() ? `${svg(I.rede, 14)}Online` : `${svg(I.semRede, 14)}Sem internet`;
    });
  }
  window.addEventListener('online', pintarRede);
  window.addEventListener('offline', pintarRede);
  const chipRede = () => `<span class="nxa-net${online() ? '' : ' off'}" role="status">${online() ? svg(I.rede, 14) + 'Online' : svg(I.semRede, 14) + 'Sem internet'}</span>`;

  // ---------- Casca do app ----------
  function setBdg(k, n) { QQ(`[data-bdg="${k}"]`).forEach((e) => { e.textContent = n ? String(n) : ''; }); }
  function contagens() {
    let b = {};
    try { b = pendencias().badge || {}; } catch (e) { /* sem dados ainda */ }
    return {
      jornada: b.espelho || 0,
      nxdocs: (b.docs || 0) + (b.contratos || 0),
      mais: (b.holerites || 0) + (b.chat || 0) + (b.pesq || 0),
      nxnot: (b.inicio || 0) + (b.chat || 0)
    };
  }
  if (typeof badges === 'function') {
    const _badges = badges;
    badges = function () {
      const r = _badges.apply(this, arguments);
      try { const c = contagens(); Object.keys(c).forEach((k) => setBdg(k, c[k])); } catch (e) { console.warn(e); }
      return r;
    };
  }

  function irHub(h) {
    if (h === 'inicio' || h === 'ponto' || h === 'mais') return go(h);
    const lista = itensHub(h);
    const alvo = (ultimo[h] && lista.some((x) => x[0] === ultimo[h])) ? ultimo[h] : (lista[0] || [])[0];
    if (alvo) go(alvo);
  }
  window.nxaIrHub = irHub;

  function agruparSide() {
    const nav = Q('.side .nav');
    if (!nav || nav.dataset.nxa === '1') return;
    const bt = (k) => nav.querySelector(`button[data-v="${k}"]`);
    const grupos = [
      [null, ['inicio', 'ponto']],
      ['Jornada', HUBS.jornada.itens.map((x) => x[0])],
      ['Documentos', HUBS.documentos.itens.map((x) => x[0])],
      ['Pagamentos e você', PRINCIPAIS.map((x) => x[0])]
    ];
    const usados = new Set();
    const frag = document.createDocumentFragment();
    grupos.forEach(([t, ks]) => {
      const bs = ks.map(bt).filter(Boolean);
      if (!bs.length) return;
      if (t) { const h = document.createElement('div'); h.className = 'nxa-gt'; h.textContent = t; frag.appendChild(h); }
      bs.forEach((b) => { usados.add(b); frag.appendChild(b); });
    });
    const resto = QQ('button[data-v]', nav).filter((b) => !usados.has(b));
    if (resto.length) {
      const h = document.createElement('div'); h.className = 'nxa-gt'; h.textContent = 'Outros'; frag.appendChild(h);
      resto.forEach((b) => frag.appendChild(b));
    }
    QQ('.nxa-gt', nav).forEach((x) => x.remove());
    nav.appendChild(frag);
    nav.dataset.nxa = '1';
  }

  function montarCasca() {
    document.body.classList.add('nxapp');
    const bn = Q('.bnav');
    if (bn && bn.dataset.nxa !== '1') {
      const B = [['inicio', 'Início', I.inicio], ['jornada', 'Jornada', I.jornada], ['ponto', 'Ponto', I.ponto], ['documentos', 'Documentos', I.docs], ['mais', 'Mais', I.mais]]
        .filter(([k]) => k === 'mais' || k === 'inicio' || (k === 'ponto' ? temTela('ponto') : itensHub(k).length));
      bn.innerHTML = B.map(([k, n, p]) => k === 'ponto'
        ? `<button data-b="ponto" class="nxa-fab" aria-label="Bater o ponto"><span class="nxa-fab-c">${svg(p, 28)}</span><span>${n}</span></button>`
        : `<button data-b="${k}">${svg(p, 23)}<span>${n}</span><span class="bdg" data-bdg="${k === 'documentos' ? 'nxdocs' : k}"></span></button>`).join('');
      QQ('button', bn).forEach((b) => { b.onclick = () => irHub(b.dataset.b); });
      bn.dataset.nxa = '1';
    }
    const top = Q('.top');
    if (top && !Q('#nxa-acoes', top)) {
      top.insertAdjacentHTML('beforeend', `<div id="nxa-acoes"><button type="button" id="nxa-bus" aria-label="Buscar telas e documentos">${svg(I.busca)}</button><button type="button" id="nxa-not" aria-label="Notificações">${svg(I.sino)}<span class="bdg" data-bdg="nxnot"></span></button></div>`);
      Q('#nxa-bus').onclick = abrirBusca;
      Q('#nxa-not').onclick = abrirNotificacoes;
      top.insertAdjacentHTML('afterend', `<div id="nxa-net-bar" role="status">${svg(I.semRede, 16)}Sem internet. O ponto fica guardado no aparelho e é enviado quando a conexão voltar.</div>`);
    }
    agruparSide();
    pintarRede();
  }
  const _renderApp = renderApp;
  renderApp = function () {
    // monta a casca antes da primeira tela, para o primeiro go() já sair no formato novo
    const r = _renderApp.apply(this, arguments);
    try { montarCasca(); depoisDeIr(P.view); if (typeof badges === 'function') badges(); } catch (e) { console.warn(e); }
    return r;
  };

  // ---------- Navegação ----------
  let obs = null, tObs = null;
  function observar(liga) {
    const v = Q('#view');
    if (obs) obs.disconnect();
    if (!liga || !v) return;
    if (!obs) obs = new MutationObserver(() => { clearTimeout(tObs); tObs = setTimeout(() => arrumar(P.view), 40); });
    obs.observe(v, { childList: true });
  }
  function marcarNav(v) {
    const h = hubDe(v);
    QQ('.bnav button').forEach((b) => b.classList.toggle('on', b.dataset.b === h));
    const tv = Q('#t-view');
    if (tv && HUBS[h]) tv.textContent = HUBS[h].nome;
    if (tv && v === 'mais') tv.textContent = 'Mais';
    if (HUBS[h]) ultimo[h] = v;
  }
  function abasHub(o, v) {
    const h = hubDe(v);
    if (!HUBS[h] || Q(':scope > .nxa-tabs', o)) return;
    const lista = itensHub(h);
    if (lista.length < 2) return;
    let b = {};
    try { b = pendencias().badge || {}; } catch (e) { /* sem dados */ }
    const nav = document.createElement('nav');
    nav.className = 'nxa-tabs';
    nav.setAttribute('aria-label', HUBS[h].nome);
    nav.innerHTML = lista.map(([k, n]) => `<button type="button" data-nxt="${k}" class="${k === v ? 'on' : ''}" ${k === v ? 'aria-current="page"' : ''}>${n}<span class="bdg">${b[k] || ''}</span></button>`).join('');
    QQ('button', nav).forEach((x) => { x.onclick = () => { if (x.dataset.nxt !== P.view) go(x.dataset.nxt); }; });
    o.prepend(nav);
    const on = Q('.on', nav);
    if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* sem rolagem */ } }
  }
  function arrumar(v) {
    const o = Q('#view');
    if (!o || !P || !P.c) return;
    observar(false);
    try {
      o.dataset.nxv = v;
      o.className = o.className.replace(/\bnxa-v-\S+/g, '').trim() + ' nxa-v-' + v;
      abasHub(o, v);
      if (v === 'inicio') inicioApp(o);
      else if (v === 'ponto') pontoApp(o);
      else if (v === 'docs' || v === 'contratos') docsApp(o, v);
      else if (v === 'perfil') perfilApp(o);
      else if (v === 'holerites') holeritesApp(o);
      else if (v === 'ferias') feriasApp(o);
      else if (v === 'escala') escalaApp(o);
      else if (v === 'espelho') espelhoApp(o);
      else if (v === 'chat') chatApp(o);
      document.body.classList.toggle('nxa-em-chat', v === 'chat');
      semEmoji(o);
    } catch (e) { console.warn('[NEXUM app]', e); }
    observar(true);
  }
  let tAnim = null;
  function depoisDeIr(v) {
    const vw = Q('#view');
    if (vw) { vw.classList.add('nxa-anim'); clearTimeout(tAnim); tAnim = setTimeout(() => vw.classList.remove('nxa-anim'), 450); }
    marcarNav(v);
    arrumar(v);
    // algumas partes chegam depois (avisos, pendências, mural): arruma de novo
    [180, 650, 1600].forEach((t) => setTimeout(() => { if (P.view === v) arrumar(v); }, t));
  }
  const _go = go;
  go = function (v) {
    if (v === 'mais') { telaMais(); return; }
    const r = _go.apply(this, arguments);
    try { if (Q('.bnav') && Q('.bnav').dataset.nxa !== '1') montarCasca(); depoisDeIr(P.view); } catch (e) { console.warn(e); }
    return r;
  };

  // ---------- Início ----------
  const ROT = ['Entrada', 'Saída para intervalo', 'Retorno do intervalo', 'Saída'];
  const marcasDe = (d) => { const r = G('ponto').find((x) => x.colabId === me() && x.data === d); return r ? (r.marc || []).filter(Boolean).slice().sort() : []; };
  function minutosHoje(marc) {
    let m = horasTrab(marc.length % 2 ? marc.slice(0, -1) : marc);
    if (marc.length % 2) { const n = new Date(); m += Math.max(0, n.getHours() * 60 + n.getMinutes() - minutos(marc[marc.length - 1])); }
    return m;
  }
  function htmlDia() {
    const hj = hoje(), d = iso(hj), marc = marcasDe(d);
    const t = turnoDia(P.c, hj, P.cfg), fer = feriado(d, P.cfg);
    const h = new Date().getHours(), sau = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const semInt = t && !(+(t.int == null ? 60 : t.int) > 0);
    const rot = semInt ? ['Entrada', 'Saída'] : ROT;
    const prev = t ? (semInt ? [t.ent, t.sai] : [t.ent, null, marc[1] && t.int ? hhmm(new Date(0, 0, 1, 0, minutos(marc[1]) + (+t.int || 0))) : null, t.sai]) : [];
    const n = marc.length;
    const fim = n >= rot.length;
    const jornada = fer ? `Hoje é feriado: ${E(fer)}` : !t ? 'Hoje é sua folga' : `Jornada de hoje: ${t.ent} às ${t.sai}${t.int ? ` · intervalo de ${+t.int} min` : ''}`;
    const prevMin = t ? turnoMin(t) : 0, trab = minutosHoje(marc);
    const pct = prevMin ? Math.min(100, Math.round(trab / prevMin * 100)) : 0;
    const prox = fim ? { l: 'Jornada concluída', h: marc[n - 1] ? `Última às ${marc[n - 1]}` : '' } : { l: rot[n], h: prev[n] ? `Prevista ${prev[n]}` : '' };
    const dt = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
    return `<section class="nxa-dia" id="nxa-dia" aria-label="Seu dia">${chipRede()}
      <div class="nxa-dt">${dt}</div><h2>${sau}, ${E(String(P.c.nome || '').split(' ')[0])}</h2>
      <div class="nxa-jor">${svg(I.jornada, 18)}<span>${jornada}</span></div>
      ${(t || n) ? `<div class="nxa-prox"><div><small>${fim ? 'Hoje' : 'Próxima batida'}</small><b>${prox.l}</b></div><div style="text-align:right"><small>${E(prox.h)}</small><span class="nxa-hr">${hm(trab)}</span></div></div>
      ${prevMin ? `<div class="nxa-barra" aria-hidden="true"><i style="width:${pct}%"></i></div><div class="nxa-trab"><span>Trabalhado hoje</span><span>${hm(trab)} de ${hm(prevMin)}</span></div>` : ''}
      <div class="nxa-marcs">${rot.map((r, i) => `<div class="${marc[i] ? '' : 'v'}"><b>${marc[i] || (prev[i] || '--:--')}</b><span>${r}</span></div>`).join('')}</div>` : ''}
      ${temTela('ponto') ? `<button type="button" class="btn nxa-reg" id="nxa-reg">${svg(I.ponto)}${fim ? 'Ver meu ponto' : 'Registrar ponto'}</button>` : ''}
    </section>`;
  }
  function htmlSemana() {
    const hj = hoje(), seg = addD(hj, -((hj.getDay() + 6) % 7));
    let trab = 0, prevS = 0;
    const dias = [];
    for (let i = 0; i < 7; i++) {
      const dt = addD(seg, i), d = iso(dt), m = marcasDe(d), t = turnoDia(P.c, dt, P.cfg), fe = feriado(d, P.cfg);
      if (dt <= hj) trab += d === iso(hj) ? minutosHoje(m) : (m.length % 2 ? 0 : horasTrab(m));
      if (t) prevS += turnoMin(t);
      let c = '';
      if (typeof p36Dia === 'function' && dt <= hj) { try { c = { ok: 'ok', at: 'at', fa: 'fa' }[p36Dia(dt).c] || ''; } catch (e) { c = ''; } }
      if (fe) c = 'fe';
      dias.push(`<div class="${d === iso(hj) ? 'hj ' : ''}${t ? '' : 'fo '}${c}" title="${fe ? E(fe) : t ? `${t.ent} às ${t.sai}` : 'Folga'}"><span>${dt.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</span><b>${dt.getDate()}</b><i></i></div>`);
    }
    let saldo = null;
    try { saldo = extratoBH(me(), G('ponto'), G('bh'), P.c, P.cfg).saldo; } catch (e) { saldo = null; }
    let folga = '—';
    for (let i = 1; i <= 21; i++) {
      const dt = addD(hj, i);
      if (!turnoDia(P.c, dt, P.cfg)) { const fe = feriado(iso(dt), P.cfg); folga = dt.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }).replace('.', '') + (fe ? ' (feriado)' : ''); break; }
    }
    return `<section class="nxa-card nxa-sem" id="nxa-sem"><h3>Sua semana <small>${seg.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} a ${addD(seg, 6).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</small></h3>
      <div class="g"><div><span>Horas na semana</span><b>${hm(trab)}</b><span>de ${hm(prevS)}</span></div>
      <div><span>Banco de horas</span><b class="${saldo > 0 ? 'pos' : saldo < 0 ? 'neg' : ''}">${saldo == null ? '—' : (saldo > 0 ? '+' : '') + hm(saldo)}</b><span>saldo atual</span></div>
      <div><span>Próxima folga</span><b style="font-size:14.5px">${E(folga)}</b></div></div>
      <div class="nxa-dias" aria-label="Dias da semana">${dias.join('')}</div></section>`;
  }
  const textoAlerta = (a) => QQ(':scope > span', a).find((x) => !x.classList.contains('pf36-i') && x.getAttribute('aria-hidden') !== 'true') || a;
  function alertasInicio(o) {
    const pf = Q('#pf36', o);
    const lista = pf ? QQ('.alert', pf) : QQ(':scope > .alert, :scope > .nxa-ini .alert', o).filter((a) => !a.closest('#nxa-pend'));
    return { pf, lista };
  }
  function abrirPendencias(lista) {
    modal(`Pendências (${lista.length})`, `<p class="hint" style="margin:0 0 6px">Toque em um item para resolver.</p><ul class="nxa-pl">${lista.map((a, i) => {
      const ic = Q('.pf36-i', a);
      const txt = textoAlerta(a);
      return `<li><button type="button" data-pi="${i}"><span class="nxa-ic">${ic ? ic.innerHTML : svg(I.alerta, 20)}</span><span class="t">${txt.innerHTML}</span>${svg(I.seta, 18)}</button></li>`;
    }).join('')}</ul>`, {
      onMount: (m) => QQ('[data-pi]', m).forEach((b) => { b.onclick = () => { const a = lista[+b.dataset.pi]; closeModal(!0); if (a) a.click(); }; })
    });
  }
  function inicioApp(o) {
    if (!Q('.hello', o) && !Q('#nxa-dia', o)) return; // tela de admissão
    let wrap = Q(':scope > .nxa-ini', o);
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'nxa-ini';
      wrap.innerHTML = '<div class="c1"></div><div class="c2"></div>';
      const h0 = Q(':scope > .hello', o);
      h0 ? h0.after(wrap) : o.prepend(wrap);
    }
    const c1 = Q('.c1', wrap), c2 = Q('.c2', wrap);
    const hello = Q('.hello', o);
    if (hello) {
      // a saudação antiga fica escondida no começo da tela: assim o organizador antigo não reordena tudo de novo
      hello.classList.add('nxa-oculto');
      if (o.firstElementChild !== hello) o.prepend(hello);
    }
    if (typeof p36Organizar === 'function') { try { p36Organizar(o); } catch (e) { /* segue */ } }
    if (!Q('#nxa-dia', c1)) {
      c1.insertAdjacentHTML('afterbegin', htmlDia());
      const b = Q('#nxa-reg', c1); if (b) b.onclick = () => go('ponto');
    }
    // pendências num card só
    const { pf, lista } = alertasInicio(o);
    let card = Q('#nxa-pend', c1);
    const assinatura = lista.map((a) => a.textContent).join('|');
    if (!card || card.dataset.sig !== assinatura) {
      if (card) card.remove();
      const n = lista.length;
      const primeiro = n ? textoAlerta(lista[0]).textContent.trim() : '';
      c1.querySelector('#nxa-dia').insertAdjacentHTML('afterend', `<button type="button" class="nxa-card nxa-pend${n ? '' : ' ok'}" id="nxa-pend"><span class="nxa-ic">${svg(n ? I.alerta : I.ok, 24)}</span><span class="t"><b>${n ? `${n} pendência${n > 1 ? 's' : ''}` : 'Tudo em dia'}</b><span>${n ? E(primeiro) + (n > 1 ? ` e mais ${n - 1}` : '') : 'Nenhuma pendência agora.'}</span></span>${n ? svg(I.seta, 20) : ''}</button>`);
      card = Q('#nxa-pend', c1);
      card.dataset.sig = assinatura;
      if (n) card.onclick = () => abrirPendencias(alertasInicio(o).lista);
    }
    if (pf) pf.classList.add('nxa-oculto');
    lista.forEach((a) => a.classList.add('nxa-oculto'));
    // atalhos
    if (!Q('#nxa-at', c1)) {
      const A = [['holerites', 'Holerite', I.holerite], ['espelho', 'Espelho', I.jornada], ['ferias', 'Férias', I.ferias], ['chat', 'Fale com o RH', I.chat], ['carteira', 'Carteirinha', I.carteira], ['perfil', 'Perfil', I.perfil]]
        .filter(([k]) => temTela(k)).slice(0, 4);
      if (A.length) {
        let b = {};
        try { b = pendencias().badge || {}; } catch (e) { /* sem dados */ }
        card.insertAdjacentHTML('afterend', `<nav class="nxa-atalhos" id="nxa-at" aria-label="Atalhos">${A.map(([k, n, p]) => `<button type="button" data-ga="${k}"><span class="nxa-ic">${svg(p, 22)}</span>${n}<span class="bdg">${b[k] || ''}</span></button>`).join('')}</nav>`);
        QQ('[data-ga]', c1).forEach((x) => { x.onclick = () => go(x.dataset.ga); });
      }
    }
    if (!Q('#nxa-sem', c1) && temTela('ponto')) c1.insertAdjacentHTML('beforeend', htmlSemana());
    // o resto vai para a segunda coluna, na ordem em que veio
    QQ(':scope > *', o).forEach((el) => {
      // o aviso de privacidade se recoloca sozinho no topo: fica lá, acima das colunas
      if (el === wrap || el === hello || el.id === 'pv13' || el.id === 'nxa-tabs') return;
      el.__nxaMov = (el.__nxaMov || 0) + 1;
      if (el.__nxaMov > 2) return;
      c2.appendChild(el);
    });
  }

  // ---------- Meu ponto ----------
  function pontoApp(o) {
    const clk = Q('.clock', o);
    if (!clk) return;
    if (!Q('.nxa-pt-topo', clk)) {
      const t = turnoDia(P.c, hoje(), P.cfg), fe = feriado(iso(hoje()), P.cfg);
      let tn = fe ? 'Feriado' : t ? `Escala ${t.ent} às ${t.sai}` : 'Folga hoje';
      if (typeof window.nxEscalaDiaPortal === 'function') { // regra única (nx-escala-dia-21dez.js): exceção do RH vale mais que o feriado
        const r = window.nxEscalaDiaPortal(P.c, P.cfg, hoje(), window.nxEscalaDia.feriasDe(P.c, G('ferias')));
        tn = r.k === 'T' ? `Escala ${r.t.ent} às ${r.t.sai}` : r.k === 'FR' ? 'Feriado' : r.k === 'FE' ? 'Férias' : 'Folga hoje';
      }
      clk.insertAdjacentHTML('afterbegin', `<div class="nxa-pt-topo">${chipRede()}<span class="nxa-tn">${tn}</span></div>`);
    }
    const off = Q('#off-st', o);
    if (off && off.parentNode !== clk) clk.appendChild(off);
    const tl = Q('.tl36', o);
    if (tl) {
      tl.style.setProperty('--n', String(Math.min(6, tl.children.length || 4)));
      const pn = tl.closest('.panel');
      if (pn && pn.previousElementSibling !== clk) clk.after(pn);
    }
  }

  // ---------- Escala: próximos 7 dias em destaque ----------
  function escalaApp(o) {
    if (Q('#nxa-s7', o)) return;
    const ferias = G('ferias').filter((f) => f.colabId === me() && f.inicio && !['cancelada', 'recusada'].includes(f.status));
    const emFerias = (d) => ferias.some((f) => f.inicio <= d && iso(addD(pd(f.inicio), (+f.dias || 30) - 1)) >= d);
    const li = [];
    for (let i = 0; i < 7; i++) {
      const dt = addD(hoje(), i), d = iso(dt);
      let t = turnoDia(P.c, dt, P.cfg), fe = feriado(d, P.cfg), fr = emFerias(d);
      if (typeof window.nxEscalaDiaPortal === 'function') { // regra única (nx-escala-dia-21dez.js), igual à Escala do mês do RH
        const r = window.nxEscalaDiaPortal(P.c, P.cfg, dt, window.nxEscalaDia.feriasDe(P.c, G('ferias')));
        fr = r.k === 'FE'; t = r.k === 'T' ? r.t : null; fe = r.k === 'FR' ? (r.txt.replace(/^Feriado:?\s*/, '') || 'Feriado') : '';
      }
      const k = fr ? 'FE' : fe ? 'FR' : t ? 'T' : 'F';
      const tag = { FE: 'Férias', FR: 'Feriado', T: 'Trabalho', F: 'Folga' }[k];
      const det = fr ? 'Férias' : fe ? E(fe) : t ? `${t.ent} às ${t.sai}` : 'Dia livre';
      li.push(`<li class="${i === 0 ? 'hj' : ''}"><span class="dd">${dt.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}<b>${dt.getDate()}</b></span><span class="t">${i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : dt.toLocaleDateString('pt-BR', { weekday: 'long' }).replace(/^./, (c) => c.toUpperCase())}<small>${det}</small></span><span class="tg ${k}">${tag}</span></li>`);
    }
    const sec = document.createElement('section');
    sec.className = 'nxa-card nxa-s7';
    sec.id = 'nxa-s7';
    sec.innerHTML = `<h3>Próximos 7 dias</h3><ul>${li.join('')}</ul>`;
    const pm = Q('#es-mes', o);
    if (pm) pm.before(sec); else o.appendChild(sec);
  }

  // ---------- Espelho: legenda completa (no horário, atraso, falta, folga, feriado) ----------
  function espelhoApp(o) {
    const cal = Q('#ec36', o);
    if (!cal || typeof p36Dia !== 'function' || Q('.nxa-leg', cal)) return;
    const comp = P.espComp || iso(hoje()).slice(0, 7);
    const [a, m] = comp.split('-').map(Number);
    const n = new Date(a, m, 0).getDate();
    const c = { ok: 0, at: 0, fa: 0, folga: 0, fer: 0, fe: 0 };
    for (let d = 1; d <= n; d++) {
      const dt = new Date(a, m - 1, d);
      if (dt > hoje()) { if (feriado(iso(dt), P.cfg)) { const b = Q(`[data-ed="${d}"]`, cal); if (b) b.classList.add('nxa-fer'); } continue; }
      const r = p36Dia(dt);
      if (r.c === 'ok' || r.c === 'at' || r.c === 'fa') c[r.c]++;
      else if (r.s === 'Feriado') { c.fer++; const b = Q(`[data-ed="${d}"]`, cal); if (b) b.classList.add('nxa-fer'); }
      else if (r.s === 'Folga') c.folga++;
      else if (r.c === 'fo') c.fe++;
    }
    cal.insertAdjacentHTML('beforeend', `<div class="nxa-leg" aria-label="Legenda">
      <span><i style="background:#2BB673"></i>${c.ok} completo${c.ok === 1 ? '' : 's'}</span><span><i style="background:#F2A65A"></i>${c.at} com atraso ou incompleto${c.at === 1 ? '' : 's'}</span><span><i style="background:#E5484D"></i>${c.fa} falta${c.fa === 1 ? '' : 's'}</span>
      <span><i style="background:var(--line)"></i>${c.folga} folga${c.folga === 1 ? '' : 's'}</span><span><i style="background:var(--warn)"></i>${c.fer} feriado${c.fer === 1 ? '' : 's'}</span>${c.fe ? `<span><i style="background:#8B5CF6"></i>${c.fe} férias ou abono</span>` : ''}</div>
      <p class="hint" style="margin:10px 0 0">Falta aparece quando a sua escala previa trabalho e não há batidas no dia. Toque no dia para ver o motivo e justificar.</p>`);
  }

  // ---------- Fale com o RH: lembretes automáticos num aviso só ----------
  let chatObs = null;
  function chatApp(o) {
    const fc = Q('#fale-c', o) || o;
    const agrupar = () => {
      const ms = Q('#ch-m', fc);
      if (!ms) return;
      const lm = QQ('.msg', ms).filter((m) => { const sm = Q('small', m); return sm && /^Lembrete autom/i.test(sm.textContent.trim()); });
      const chat = ms.closest('.chat');
      let av = Q('.nxa-lemb', chat);
      if (lm.length < 2) { if (av) av.remove(); lm.forEach((m) => m.classList.remove('nxa-lm')); return; }
      lm.forEach((m) => m.classList.add('nxa-lm'));
      const ult = Q('small', lm[lm.length - 1]).textContent.replace(/^Lembrete automático\s*·\s*/i, '');
      const txt = `<span class="t"><b>${lm.length} lembretes automáticos</b>Documentos esperando a sua assinatura. Último em ${E(ult)}.<br><button type="button" data-lb="docs">Ver documentos</button><button type="button" data-lb="ver">${ms.classList.contains('nxa-lemb-oc') || !av ? 'Mostrar lembretes' : 'Ocultar lembretes'}</button></span>`;
      if (!av) {
        av = document.createElement('div');
        av.className = 'nxa-lemb';
        chat.insertBefore(av, ms);
        ms.classList.add('nxa-lemb-oc');
      }
      const novo = svg(I.sino, 20) + txt;
      if (av.dataset.k !== String(lm.length) + ult) {
        av.innerHTML = novo;
        av.dataset.k = String(lm.length) + ult;
        Q('[data-lb="docs"]', av).onclick = () => go('docs');
        Q('[data-lb="ver"]', av).onclick = (e) => { const oc = ms.classList.toggle('nxa-lemb-oc'); e.target.textContent = oc ? 'Mostrar lembretes' : 'Ocultar lembretes'; };
      }
    };
    agrupar();
    if (chatObs) chatObs.disconnect();
    chatObs = new MutationObserver(() => { if (P.view === 'chat') setTimeout(agrupar, 30); else chatObs.disconnect(); });
    chatObs.observe(fc, { childList: true, subtree: true });
  }
  // Espelho: explica a falta no painel do dia
  if (mr) new MutationObserver(() => {
    const j = Q('#modal-root #ec36-j');
    if (!j || j.dataset.nxa) return;
    j.dataset.nxa = '1';
    const b = Q('#modal-root .modal-b');
    if (b && /Falta/.test(b.textContent)) b.insertAdjacentHTML('beforeend', '<p class="hint" style="margin:10px 0 0">A sua escala previa trabalho neste dia e o sistema não encontrou batidas. Se você trabalhou, toque em Justificar para o RH conferir.</p>');
  }).observe(mr, { childList: true, subtree: true });

  // ---------- Documentos ----------
  const filtroDocs = { docs: 'pend', contratos: 'pend' };
  function docsApp(o, v) {
    const ul = Q('ul.list', o);
    const cat = v === 'contratos' ? 'contrato' : 'documento';
    const todos = G('docs').filter((a) => a.colabId === me() && (cat === 'contrato' ? a.categoria === 'contrato' : !['contrato', 'comprovante'].includes(a.categoria)));
    if (!todos.length) return; // a tela vazia de sempre já explica
    const pend = todos.filter((d) => d.status === 'pendente');
    const req = todos.filter((d) => d.requer !== false);
    const ass = req.filter((d) => d.status === 'assinado').length;
    const p = req.length ? Math.round(ass / req.length * 100) : 100;
    if (!Q('#nxa-dp', o)) {
      const hd = document.createElement('div');
      hd.id = 'nxa-dp';
      hd.innerHTML = `<section class="nxa-card nxa-dprog"><span class="nxa-anel" style="--p:${p}" aria-hidden="true"><span>${p}%</span></span><div><b>${ass} de ${req.length} assinado${req.length === 1 ? '' : 's'}</b><small>${pend.length ? `${pend.length} esperando você. Abra, leia e assine.` : 'Nada esperando a sua assinatura.'}</small></div></section>
        <div class="nxa-seg" role="tablist"><button type="button" data-fd="pend" role="tab">Pendentes (${pend.length})</button><button type="button" data-fd="feitos" role="tab">Concluídos (${todos.length - pend.length})</button></div>`;
      const tabs = Q(':scope > .nxa-tabs', o);
      tabs ? tabs.after(hd) : o.prepend(hd);
      if (!pend.length) filtroDocs[v] = 'feitos';
      QQ('[data-fd]', hd).forEach((b) => { b.onclick = () => { filtroDocs[v] = b.dataset.fd; docsApp(o, v); }; });
    }
    QQ('[data-fd]', o).forEach((b) => { b.classList.toggle('on', b.dataset.fd === filtroDocs[v]); b.setAttribute('aria-selected', b.dataset.fd === filtroDocs[v] ? 'true' : 'false'); });
    if (!ul) return;
    let vis = 0;
    QQ('li[data-d]', ul).forEach((li) => {
      const d = todos.find((x) => x.id === li.dataset.d);
      const ePend = d && d.status === 'pendente';
      const mostra = filtroDocs[v] === 'pend' ? ePend : !ePend;
      li.classList.toggle('nxa-oculto', !mostra);
      if (mostra) vis++;
      if (!Q('.nxa-dic', li)) {
        const cls = !d ? '' : d.status === 'assinado' ? 'ok' : d.status === 'recusado' ? 'bad' : ePend ? 'warn' : '';
        li.insertAdjacentHTML('afterbegin', `<span class="nxa-dic ${cls}">${svg(d && d.status === 'assinado' ? I.ok : I.docs, 20)}</span>`);
      }
    });
    let vz = Q('#nxa-dvz', o);
    if (!vis) {
      if (!vz) {
        ul.closest('.panel').insertAdjacentHTML('beforebegin', '<div id="nxa-dvz"></div>');
        vz = Q('#nxa-dvz', o);
      }
      vz.innerHTML = filtroDocs[v] === 'pend'
        ? `<div class="nxa-card nxa-vazio"><span class="nxa-ic">${svg(I.ok)}</span><b>Tudo assinado</b>Quando o RH enviar ${cat === 'contrato' ? 'um contrato' : 'um documento'}, ele aparece aqui.</div>`
        : `<div class="nxa-card nxa-vazio"><span class="nxa-ic" style="background:var(--line2);color:var(--mut)">${svg(I.docs)}</span><b>Nada concluído ainda</b>Os ${cat === 'contrato' ? 'contratos' : 'documentos'} assinados ficam guardados aqui.</div>`;
      ul.closest('.panel').classList.add('nxa-oculto');
    } else {
      if (vz) vz.remove();
      ul.closest('.panel').classList.remove('nxa-oculto');
    }
  }
  // Assinar só depois de ler: caixa "Li e concordo" antes do botão de assinar
  function prepararLeitura(m) {
    const bt = Q('#dc-as', m);
    if (!bt || bt.dataset.nxaLeu) return;
    bt.dataset.nxaLeu = '1';
    const f = bt.closest('.modal-f');
    if (!f) return;
    const lb = document.createElement('label');
    lb.className = 'nxa-leu';
    lb.innerHTML = '<input type="checkbox" id="nxa-leu"> <span>Li o documento inteiro e concordo com o que está escrito.</span>';
    f.before(lb);
    lb.style.padding = '10px 20px 4px';
    bt.disabled = true;
    Q('input', lb).onchange = (e) => { bt.disabled = !e.target.checked; };
  }
  if (mr) new MutationObserver(() => { const m = Q('#modal-root .modal'); if (m && Q('#dc-as', m)) prepararLeitura(m); }).observe(mr, { childList: true, subtree: true });

  // ---------- Perfil: mascarar dados sensíveis ----------
  function mascarar(txt, tipo) {
    const s = String(txt || '').trim();
    if (!s || s === '—') return null;
    if (tipo === 'cpf') { const d = s.replace(/\D/g, ''); return d.length === 11 ? `***.${d.slice(3, 6)}.***-**` : '••••••'; }
    if (tipo === 'pis') { const d = s.replace(/\D/g, ''); return d.length >= 4 ? `***.*****.${d.slice(-3, -1)}-*` : '••••••'; }
    return s.length > 4 ? '•••• ' + s.slice(-4) : '••••';
  }
  function perfilApp(o) {
    QQ('tr, .res > div, li, dl > div, .kv > div, .linha', o).forEach((row) => {
      if (row.dataset.nxaM) return;
      const cel = [...row.children];
      if (cel.length < 2) return;
      const rot = cel[0].textContent.trim().toLowerCase();
      const tipo = /^cpf$/.test(rot) ? 'cpf' : /^(pis|pis\/pasep|nis)$/.test(rot) ? 'pis' : /banco|pix/.test(rot) ? 'banco' : null;
      if (!tipo) return;
      const alvo = cel[cel.length - 1];
      const real = alvo.textContent.trim();
      const mask = mascarar(real, tipo);
      row.dataset.nxaM = '1';
      if (!mask) return;
      alvo.innerHTML = `<span class="nxa-mask"><span data-real="${E(real)}" data-mask="${E(mask)}">${E(mask)}</span><button type="button" aria-label="Mostrar ${tipo === 'banco' ? 'banco e PIX' : tipo.toUpperCase()}">${svg(I.olho, 17)}</button></span>`;
      const sp = Q('[data-real]', alvo), b = Q('button', alvo);
      b.onclick = () => {
        const ver = sp.textContent === sp.dataset.mask;
        sp.textContent = ver ? sp.dataset.real : sp.dataset.mask;
        b.innerHTML = svg(ver ? I.olhoNao : I.olho, 17);
        b.setAttribute('aria-label', (ver ? 'Ocultar ' : 'Mostrar ') + (tipo === 'banco' ? 'banco e PIX' : tipo.toUpperCase()));
      };
    });
  }

  // ---------- Holerites: líquido em destaque e ocultar valores ----------
  const OCULTA_K = 'nexum:ocultarValores';
  function holeritesApp(o) {
    let oc = false; try { oc = localStorage.getItem(OCULTA_K) === '1'; } catch (e) { /* sem armazenamento */ }
    document.documentElement.classList.toggle('nxa-ocultar', oc);
    if (Q('#nxa-liq', o)) return;
    let h = null;
    try {
      h = G('holerites').filter((x) => x.colabId === me()).sort((a, b) => String(b.comp).localeCompare(String(a.comp)) || (b.versao || 0) - (a.versao || 0))[0];
    } catch (e) { h = null; }
    if (!h || !h.item || typeof folhaItem !== 'function') return;
    let liq = null;
    try { liq = folhaItem(h.item).liq; } catch (e) { liq = null; }
    if (liq == null) return;
    const div = document.createElement('div');
    div.id = 'nxa-liq';
    div.className = 'nxa-liq';
    div.innerHTML = `<div><small>Líquido de ${E(mesNome(h.comp))}</small><b class="nxa-val">${brl(liq)}</b></div><button type="button" aria-label="${oc ? 'Mostrar valores' : 'Ocultar valores'}">${svg(oc ? I.olhoNao : I.olho)}</button>`;
    o.prepend(div);
    Q('button', div).onclick = () => {
      const novo = !document.documentElement.classList.contains('nxa-ocultar');
      try { localStorage.setItem(OCULTA_K, novo ? '1' : '0'); } catch (e) { /* sem armazenamento */ }
      document.documentElement.classList.toggle('nxa-ocultar', novo);
      Q('button', div).innerHTML = svg(novo ? I.olhoNao : I.olho);
      Q('button', div).setAttribute('aria-label', novo ? 'Mostrar valores' : 'Ocultar valores');
      marcarValores(o);
    };
    marcarValores(o);
  }
  function marcarValores(o) {
    // valores em reais da tela de holerites ficam borrados quando o colaborador oculta
    const walker = document.createTreeWalker(o, NodeFilter.SHOW_TEXT);
    const nos = [];
    while (walker.nextNode()) { const n = walker.currentNode; if (/R\$\s?\d/.test(n.nodeValue) && n.parentElement && !n.parentElement.closest('.nxa-val,button,script,style')) nos.push(n.parentElement); }
    nos.forEach((el) => el.classList.add('nxa-val'));
  }

  // ---------- Férias: progresso do período aquisitivo e motivo da recusa ----------
  function feriasApp(o) {
    if (Q('#nxa-aq', o) || typeof statusFerias !== 'function') return;
    let s;
    try { s = statusFerias(P.c, G('ferias')); } catch (e) { return; }
    const ini = s && (s.saldo ? s.aquis : null);
    const adm = pd(P.c.admissao);
    if (!adm) return;
    // período aquisitivo que está correndo agora
    let a0 = new Date(adm);
    while (addM(a0, 12) <= hoje()) a0 = addM(a0, 12);
    const a1 = addM(a0, 12);
    const pct = Math.max(0, Math.min(100, Math.round((hoje() - a0) / (a1 - a0) * 100)));
    const pn = Q('.panel', o);
    if (!pn) return;
    const res = Q('.res', pn);
    const html = `<div class="nxa-aq" id="nxa-aq"><div class="l"><span>Período aquisitivo atual</span><span>${pct}%</span></div><div class="nxa-barra" aria-hidden="true"><i style="width:${pct}%"></i></div><div class="l"><span>${a0.toLocaleDateString('pt-BR')}</span><span>completa em ${addD(a1, -1).toLocaleDateString('pt-BR')}</span></div></div>`;
    res ? res.insertAdjacentHTML('beforebegin', html) : pn.insertAdjacentHTML('beforeend', html);
    void ini;
    // pedidos recusados: mostra o motivo que o RH escreveu
    const sol = G('solic').filter((x) => x.colabId === me() && x.tipo === 'ferias' && x.status === 'recusada');
    sol.forEach((x) => {
      const mot = x.motivoRecusa || x.motivo || x.resposta || x.obsRH || (x.dados && x.dados.motivoRecusa) || '';
      const li = QQ('li', o).find((l) => l.textContent.includes('Recusada') && l.textContent.includes(fd((x.dados || {}).inicio)));
      if (li && !Q('.nxa-mot', li)) li.insertAdjacentHTML('beforeend', `<div class="nxa-mot hint" style="flex-basis:100%;margin-top:4px">${mot ? 'Motivo do RH: ' + E(mot) : 'O RH não escreveu o motivo. Pergunte em Fale com o RH.'}</div>`);
    });
  }

  // ---------- Sem emoji: troca por ícone ----------
  const EMO = { '🔊': '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>', '🏅': I.medalha };
  function semEmojiTexto(o) {
    const re = /\p{Extended_Pictographic}\uFE0F?/u;
    const w = document.createTreeWalker(o, NodeFilter.SHOW_TEXT);
    const nos = [];
    while (w.nextNode()) { const n = w.currentNode; if (re.test(n.nodeValue) && n.parentElement && !n.parentElement.closest('script,style,textarea,.doc-prev,.chat,[contenteditable]')) nos.push(n); }
    nos.forEach((n) => {
      const partes = n.nodeValue.split(/(\p{Extended_Pictographic}\uFE0F?)/u);
      const frag = document.createDocumentFragment();
      partes.forEach((p) => {
        if (!p) return;
        if (re.test(p)) {
          const k = p.replace('\uFE0F', '');
          if (EMO[k]) { const s = document.createElement('span'); s.innerHTML = svg(EMO[k], 18); s.style.display = 'inline-flex'; s.style.verticalAlign = '-3px'; frag.appendChild(s); }
        } else frag.appendChild(document.createTextNode(p));
      });
      n.replaceWith(frag);
    });
  }
  function semEmoji(o) {
    QQ('span[aria-hidden="true"]', o).forEach((s) => {
      if (s.dataset.nxaE || s.children.length) return;
      const t = s.textContent.trim();
      if (!t || !/\p{Extended_Pictographic}/u.test(t)) return;
      s.dataset.nxaE = '1';
      s.style.fontSize = '';
      s.innerHTML = `<span class="nxa-dic warn" style="width:44px;height:44px">${svg(t.includes('🔊') ? EMO['🔊'] : I.medalha, 24)}</span>`;
    });
    try { semEmojiTexto(o); } catch (e) { /* navegador sem suporte */ }
  }

  // ---------- Mais ----------
  const PEDIDOS = [
    ['folga', 'Pedir folga', I.folga, 'escala', /pedir folga/i],
    ['troca', 'Trocar turno', I.troca, 'escala', /trocar turno/i],
    ['ferias', 'Solicitar férias', I.ferias, 'ferias', /solicitar f[ée]rias/i],
    ['atestado', 'Enviar atestado', I.atestado, 'ocorr', /enviar atestado|novo atestado|enviar/i],
    ['dados', 'Pedir alteração de dados', I.editar, 'perfil', /altera[çc][ãa]o de dados/i]
  ];
  function pedido(i) {
    const p = PEDIDOS[i];
    if (!p) return;
    go(p[3]);
    setTimeout(() => {
      const b = QQ('#view button').find((x) => p[4].test(x.textContent) && x.offsetParent);
      if (b) b.click();
    }, 160);
  }
  function telaMais() {
    P.view = 'mais';
    observar(false);
    QQ('.side .nav button[data-v]').forEach((e) => e.classList.remove('on'));
    marcarNav('mais');
    const o = Q('#view');
    if (!o) return;
    o.innerHTML = '';
    o.dataset.nxv = 'mais';
    o.className = o.className.replace(/\bnxa-v-\S+/g, '').trim() + ' nxa-v-mais';
    let b = {};
    try { b = pendencias().badge || {}; } catch (e) { /* sem dados */ }
    const prin = PRINCIPAIS.filter(([k]) => temTela(k));
    const usados = new Set(['inicio', 'ponto', ...prin.map((x) => x[0]), ...HUBS.jornada.itens.map((x) => x[0]), ...HUBS.documentos.itens.map((x) => x[0])]);
    const outros = PNAV.filter(([k]) => !usados.has(k));
    const ped = PEDIDOS.map((p, i) => [p, i]).filter(([p]) => temTela(p[3]));
    const t = temaAtual();
    let f = 'normal'; try { f = localStorage.getItem(FONTE_K) || 'normal'; } catch (e) { /* sem armazenamento */ }
    o.innerHTML = `<label class="nxa-busca">${svg(I.busca, 20)}<input type="search" id="nxa-q" placeholder="Buscar telas, documentos e holerites" aria-label="Buscar"></label>
      <div id="nxa-res" class="nxa-res"></div>
      <div id="nxa-mc">
      ${prin.length ? `<div class="nxa-grid">${prin.map(([k, n, p]) => `<button type="button" data-gm="${k}"><span class="nxa-ic">${svg(p, 22)}</span>${n}<span class="bdg">${b[k] || ''}</span></button>`).join('')}</div>` : ''}
      ${ped.length ? `<div class="nxa-sec">Pedidos rápidos</div><div class="nxa-lst">${ped.map(([p, i]) => `<button type="button" data-pd="${i}"><span class="nxa-ic">${svg(p[2], 19)}</span><span class="t">${p[1]}</span>${svg(I.seta, 18)}</button>`).join('')}${temTela('perfil') ? `<button type="button" data-gm="solic"><span class="nxa-ic">${svg(I.lista, 19)}</span><span class="t">Minhas solicitações</span>${svg(I.seta, 18)}</button>` : ''}</div>` : ''}
      ${outros.length ? `<div class="nxa-sec">Outros</div><div class="nxa-lst">${outros.map(([k, n]) => `<button type="button" data-gm="${k}"><span class="nxa-ic">${svg(ICON(k), 19)}</span><span class="t">${E(n)}</span><span class="bdg">${b[k] || ''}</span>${svg(I.seta, 18)}</button>`).join('')}</div>` : ''}
      <div class="nxa-sec">Aparência</div>
      <div class="nxa-lst nxa-ap"><label>Tema</label><div class="nxa-opc" role="radiogroup" aria-label="Tema">${[['claro', 'Claro', I.sol], ['escuro', 'Escuro', I.lua], ['auto', 'Automático', I.auto]].map(([k, n, p]) => `<button type="button" role="radio" data-tm="${k}" class="${t === k ? 'on' : ''}" aria-checked="${t === k}">${svg(p, 17)}${n}</button>`).join('')}</div>
        <label>Tamanho do texto</label><div class="nxa-opc" role="radiogroup" aria-label="Tamanho do texto">${[['normal', 'Normal'], ['grande', 'Grande']].map(([k, n]) => `<button type="button" role="radio" data-fs="${k}" class="${f === k ? 'on' : ''}" aria-checked="${f === k}">${svg(I.texto, 17)}${n}</button>`).join('')}</div></div>
      <div class="nxa-lst" style="margin-top:14px"><button type="button" id="nxa-sair"><span class="nxa-ic">${svg(I.sair, 19)}</span><span class="t">Sair</span></button></div>
      </div>`;
    QQ('[data-gm]', o).forEach((x) => { x.onclick = () => go(x.dataset.gm); });
    QQ('[data-pd]', o).forEach((x) => { x.onclick = () => pedido(+x.dataset.pd); });
    QQ('[data-tm]', o).forEach((x) => { x.onclick = () => { try { localStorage.setItem(TEMA_K, x.dataset.tm); } catch (e) { /* sem armazenamento */ } aplicarTema(); telaMais(); }; });
    QQ('[data-fs]', o).forEach((x) => { x.onclick = () => { try { localStorage.setItem(FONTE_K, x.dataset.fs); } catch (e) { /* sem armazenamento */ } aplicarTema(); telaMais(); }; });
    Q('#nxa-sair', o).onclick = () => (typeof sair === 'function' ? sair() : null);
    const inp = Q('#nxa-q', o);
    inp.oninput = () => resultadosBusca(inp.value, Q('#nxa-res', o), Q('#nxa-mc', o));
    const ct = Q('.content'); if (ct) ct.scrollTop = 0;
    if (typeof badges === 'function') badges();
  }

  // ---------- Busca ----------
  const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function itensBusca() {
    const r = PNAV.filter(([k]) => k !== 'inicio').map(([k, n]) => ({ t: n, s: 'Tela', ir: () => go(k), ic: ICON(k) }));
    try {
      G('docs').filter((d) => d.colabId === me()).forEach((d) => r.push({ t: d.titulo, s: d.categoria === 'contrato' ? 'Contrato' : 'Documento', ir: () => go(d.categoria === 'contrato' ? 'contratos' : 'docs'), ic: I.docs }));
      G('holerites').filter((h) => h.colabId === me()).forEach((h) => r.push({ t: 'Holerite de ' + mesNome(h.comp), s: 'Holerite', ir: () => go('holerites'), ic: I.holerite }));
    } catch (e) { /* sem dados */ }
    PEDIDOS.forEach((p, i) => { if (temTela(p[3])) r.push({ t: p[1], s: 'Pedido', ir: () => pedido(i), ic: p[2] }); });
    return r;
  }
  function resultadosBusca(q, box, esconder, aoIr) {
    const t = semAcento(q).trim();
    if (esconder) esconder.classList.toggle('nxa-oculto', !!t);
    if (!t) { box.innerHTML = ''; return; }
    const r = itensBusca().filter((x) => semAcento(x.t).includes(t) || semAcento(x.s).includes(t)).slice(0, 20);
    box.innerHTML = r.length
      ? `<div class="nxa-lst">${r.map((x, i) => `<button type="button" data-br="${i}"><span class="nxa-ic">${svg(x.ic, 19)}</span><span class="t">${E(x.t)}<br><small class="hint">${E(x.s)}</small></span>${svg(I.seta, 18)}</button>`).join('')}</div>`
      : `<div class="nxa-card nxa-vazio"><span class="nxa-ic" style="background:var(--line2);color:var(--mut)">${svg(I.busca)}</span><b>Nada encontrado</b>Tente outra palavra, como "holerite" ou "férias".</div>`;
    QQ('[data-br]', box).forEach((b) => { b.onclick = () => { if (aoIr) aoIr(); r[+b.dataset.br].ir(); }; });
  }
  function abrirBusca() {
    modal('Buscar', `<label class="nxa-busca" style="margin-bottom:10px">${svg(I.busca, 20)}<input type="search" id="nxa-qm" placeholder="Telas, documentos e holerites" aria-label="Buscar"></label><div id="nxa-rm"></div>`, {
      onMount: (m) => {
        const i = Q('#nxa-qm', m);
        i.oninput = () => resultadosBusca(i.value, Q('#nxa-rm', m), null, () => closeModal(!0));
        setTimeout(() => i.focus(), 60);
      }
    });
  }

  // ---------- Notificações ----------
  function abrirNotificacoes() {
    let p = null;
    try { p = pendencias(); } catch (e) { p = null; }
    if (!p) return;
    const av = G('avisos').slice().sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
    const nl = av.filter((a) => !(a.lidos || []).includes(me())), li = av.filter((a) => (a.lidos || []).includes(me()));
    const itens = [];
    p.docs.forEach((d) => itens.push([`Documento para assinar: ${d.titulo}`, 'docs', I.docs]));
    p.contratos.forEach((d) => itens.push([`Contrato para assinar: ${d.titulo}`, 'contratos', I.docs]));
    if (p.chat.length) itens.push([`${p.chat.length} mensage${p.chat.length > 1 ? 'ns' : 'm'} nova${p.chat.length > 1 ? 's' : ''} do RH`, 'chat', I.chat]);
    if (p.hol.length) itens.push([`${p.hol.length} holerite${p.hol.length > 1 ? 's' : ''} para conferir`, 'holerites', I.holerite]);
    if (p.espelho) itens.push([`Assine seu espelho de ponto de ${mesNome(p.espelho)}`, 'espelho', I.jornada]);
    if (p.convites.length) itens.push([`${p.convites.length} convite${p.convites.length > 1 ? 's' : ''} de troca de turno`, 'solic', I.troca]);
    const av1 = (a, lido) => `<li><button type="button" data-av="${E(a.id)}"><span class="nxa-ic" ${lido ? 'style="background:var(--line2);color:var(--mut)"' : ''}>${svg(I.sino, 20)}</span><span class="t"><b>${E(a.titulo)}</b><br><small class="hint">${a.em ? fdt(a.em) : ''}${lido ? ' · lido' : ' · não lido'}</small></span>${svg(I.seta, 18)}</button></li>`;
    modal('Notificações', `${itens.length ? `<div class="nxa-sec" style="margin-top:0">Para você resolver</div><ul class="nxa-pl">${itens.map(([t, k, ic], i) => `<li><button type="button" data-nv="${i}"><span class="nxa-ic">${svg(ic, 20)}</span><span class="t">${E(t)}</span>${svg(I.seta, 18)}</button></li>`).join('')}</ul>` : ''}
      <div class="nxa-sec">Avisos não lidos (${nl.length})</div>${nl.length ? `<ul class="nxa-pl">${nl.map((a) => av1(a, false)).join('')}</ul>` : '<p class="hint" style="margin:0 4px">Nenhum aviso novo.</p>'}
      ${li.length ? `<div class="nxa-sec">Lidos</div><ul class="nxa-pl">${li.slice(0, 15).map((a) => av1(a, true)).join('')}</ul>` : ''}`, {
      onMount: (m) => {
        QQ('[data-nv]', m).forEach((b) => { b.onclick = () => { closeModal(!0); go(itens[+b.dataset.nv][1]); }; });
        QQ('[data-av]', m).forEach((b) => {
          b.onclick = () => {
            closeModal(!0); go('inicio');
            setTimeout(() => {
              const h = QQ('#view h2').find((x) => /Avisos da empresa|Mural/.test(x.textContent));
              const sec = h && h.closest('section');
              if (sec && sec.scrollIntoView) sec.scrollIntoView({ block: 'start', behavior: 'smooth' });
            }, 260);
          };
        });
      }
    });
  }

  // Se o portal já estiver aberto quando este arquivo carregar
  try { if (P && P.c && Q('.app')) { montarCasca(); depoisDeIr(P.view); if (typeof badges === 'function') badges(); } } catch (e) { console.warn(e); }
})();
