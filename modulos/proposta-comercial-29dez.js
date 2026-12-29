/* =====================================================================
   Proposta comercial do CRM e do Painel do Dono em rh.nexumdp.com.br/proposta.html
   (29/12/2026, pedido da Wevellen: "coloca a logo oficial do nexum rh" e "é para abrir
   nesse link aqui", rh.nexumdp.com.br/proposta.html)

   O mesmo proposta.html já mostra a proposta de mudança de plano do NEXUM RH
   (upgradeOfertas, link com ?p=). Este arquivo cuida dos links com ?t= (propostasWeb),
   que antes abriam em vendas.nexumdp.com.br/proposta.html:
     tipo 'nova'     proposta pronta do Painel do Dono (valor de cada mês e aceite)
     tipo 'mudanca'  mudança de plano mandada pelo CRM (assinada aqui mesmo)
     sem tipo        proposta simples do CRM (botão para contratar pelo site)
   O aceite e a assinatura usam a rota de antes do servidor nexumrh (/api/proposta/assinar).
   Dados da contratada: plataforma/publico (Painel do Dono > Dados da plataforma).
   Logo: marca-nexum.webp (a mesma LOGO_MARCA do cabeçalho do NEXUM RH).

   Liga sozinho só quando o link tem ?t= (ou #t=) e não tem ?p=. Marca window.__propCom29
   para o script antigo da página não rodar. Classes com prefixo pc29-.
   Voltar: tirar a linha <script src="modulos/proposta-comercial-29dez.js"> do proposta.html
   (os links ?t= voltam a abrir só em vendas.nexumdp.com.br, que então precisa do
   proposta.html antigo de volta: git revert no nexum-vendas).
   ===================================================================== */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), H = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
  if (Q.get('p') || H.get('p')) return;
  var tok = Q.get('t') || H.get('t') || '';
  if (!tok) { var hr = location.href; try { hr = decodeURIComponent(hr); } catch (e) { } var m = /[?&#;](?:amp;)?t(?:=|%3D)([a-zA-Z0-9]{20,})/.exec(hr); if (m) tok = m[1]; }
  if (!tok) return;
  tok = String(tok).replace(/[^a-zA-Z0-9]/g, '');
  window.__propCom29 = true;

  var PROJ = 'nexum-30044', KEY = 'AIzaSyDdcLJdO2qnmiGsR1EsKFu-uJfs4FRNvA4';
  var FS = 'https://firestore.googleapis.com/v1/projects/' + PROJ + '/databases/(default)/documents/';
  var SRV = 'https://nexumrh.wevellenerrera21.workers.dev', SITE_VENDAS = 'https://vendas.nexumdp.com.br/';
  var CNPJ_PADRAO = '67.160.084/0001-00', WA_PADRAO = '5545998524338';
  var PLANOS = { essencial: ['Ponto Essencial', 'até 10 funcionários, só ponto', 10], profissional: ['Profissional', 'até 50 funcionários', 50], empresa: ['Empresarial', 'funcionários ilimitados', 0], recrutamento: ['NEXUM Recrutamento e Seleção', 'contratado à parte', 0] };
  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var PUB = {}, root = null, cx = null;

  var S = function (d, n) { return '<svg viewBox="0 0 24 24" width="' + (n || 18) + '" height="' + (n || 18) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = {
    doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', feito: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    av: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    cal: '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M8 3v3M16 3v3M3 10h18"/>',
    pessoas: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4.5a3 3 0 0 1 0 6M21 20a5 5 0 0 0-4-4.9"/>',
    selo: '<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
    moeda: '<circle cx="12" cy="12" r="9"/><path d="M15 9.2c-.5-1-1.6-1.6-3-1.6-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.5 0-2.6-.6-3.1-1.7M12 6v1.6M12 16.6V18"/>',
    predio: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M8 7h4M8 11h4M8 15h4M3 21h18"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>', impr: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    wa: '<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a5 5 0 0 1-2.7-2.7l.8-1-1-2z"/>',
    caneta: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', lista: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', carrinho: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L22 8H6"/>'
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function brl(v) { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
  function dt(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); if (m) return m[3] + '/' + m[2] + '/' + m[1]; var d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }); }
  function dtHora(s) { var d = new Date(s); return isNaN(d) ? '' : d.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function mesBR(m) { var a = String(m || '').split('-'); return a.length === 2 ? MESES[+a[1] - 1] + '/' + a[0] : ''; }
  function pct(v) { return String(+v || 0).replace('.', ',') + '%'; }
  function fone(w) { var d = String(w || '').replace(/\D/g, ''); if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2); return d.length === 11 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7) : d.length === 10 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6) : String(w || ''); }
  function val(f) { if (!f) return null; if ('stringValue' in f) return f.stringValue; if ('integerValue' in f) return +f.integerValue; if ('doubleValue' in f) return f.doubleValue; if ('booleanValue' in f) return f.booleanValue; if ('timestampValue' in f) return f.timestampValue; if ('nullValue' in f) return null; if ('mapValue' in f) { var o = {}, fs = f.mapValue.fields || {}; Object.keys(fs).forEach(function (k) { o[k] = val(fs[k]); }); return o; } if ('arrayValue' in f) return (f.arrayValue.values || []).map(val); return null; }
  function obj(doc) { var o = {}, f = (doc && doc.fields) || {}; Object.keys(f).forEach(function (k) { o[k] = val(f[k]); }); return o; }
  function cpfFmt(v) { var d = String(v || '').replace(/\D/g, '').slice(0, 11); return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4'); }
  function cpfOk(c) { var d = String(c || '').replace(/\D/g, ''); if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false; function dv(n) { var s = 0; for (var i = 0; i < n; i++) s += +d[i] * (n + 1 - i); var r = (s * 10) % 11; return r === 10 ? 0 : r; } return dv(9) === +d[9] && dv(10) === +d[10]; }
  function venceuEm(p) { if (!p.validade) return false; var vd = new Date(String(p.validade).length === 10 ? p.validade + 'T23:59:59-03:00' : p.validade); return !isNaN(vd) && vd < new Date(); }
  function waNum() { var d = String(PUB.whatsapp || '').replace(/\D/g, ''); if (d.length === 10 || d.length === 11) d = '55' + d; return d.length >= 12 ? d : WA_PADRAO; }
  function waLink(txt) { return 'https://wa.me/' + waNum() + '?text=' + encodeURIComponent(txt); }

  /* ---------- visual ---------- */
  var CSS = [
    'body.pc29{margin:0;background:#EEF1F7;color:#14203B;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:15px;line-height:1.55;-webkit-font-smoothing:antialiased}',
    'body.pc29>.top,body.pc29>.wrap{display:none!important}',
    '.pc29 *{box-sizing:border-box}',
    '.pc29-top{background:#0B1E4A;background:linear-gradient(115deg,#071637 0%,#0B1E4A 55%,#123A8C 100%);color:#fff;padding:22px 18px 92px;position:relative;overflow:hidden}',
    '.pc29-top:after{content:"";position:absolute;right:-120px;top:-160px;width:420px;height:420px;border-radius:50%;background:radial-gradient(circle,rgba(30,123,255,.28),rgba(30,123,255,0) 70%)}',
    '.pc29-in{max-width:880px;margin:0 auto;position:relative;z-index:1}',
    '.pc29-bar{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}',
    '.pc29-brand{display:flex;align-items:center;gap:12px}.pc29-brand img{height:34px;width:auto;display:block}',
    '.pc29-brand span{border-left:2px solid #1E7BFF;padding-left:11px;font-weight:600;font-size:15px;letter-spacing:.08em;color:rgba(255,255,255,.78);line-height:1.1}',
    '.pc29-num{text-align:right;font-size:12.5px;color:rgba(255,255,255,.72);letter-spacing:.06em;text-transform:uppercase;font-weight:600}.pc29-num b{display:block;color:#fff;font-size:14px;letter-spacing:.02em;text-transform:none;font-weight:700;margin-top:2px}',
    '.pc29-hd{margin-top:34px}.pc29-tag{display:inline-flex;align-items:center;gap:7px;font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#9CC2FF}',
    '.pc29-hd h1{margin:8px 0 6px;font-size:30px;line-height:1.18;letter-spacing:-.015em;font-weight:800}',
    '.pc29-hd p{margin:0;color:rgba(255,255,255,.78);font-size:14.5px}',
    '.pc29-main{max-width:880px;margin:-62px auto 0;padding:0 18px 36px;position:relative;z-index:2}',
    '.pc29-card{background:#fff;border:1px solid #E2E7F1;border-radius:18px;padding:24px 26px;margin-bottom:16px;box-shadow:0 1px 2px rgba(11,30,74,.04),0 14px 36px -20px rgba(11,30,74,.30)}',
    '.pc29-h2{display:flex;align-items:center;gap:10px;margin:0 0 16px;font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#0B1E4A}',
    '.pc29-h2 i{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:#EEF3FF;color:#1F5FE8;font-style:normal}',
    '.pc29-kpis{display:grid;grid-template-columns:1.35fr 1fr 1fr 1fr;gap:0;border:1px solid #E2E7F1;border-radius:14px;overflow:hidden}',
    '.pc29-kpi{padding:16px 18px;border-left:1px solid #E2E7F1;min-width:0}.pc29-kpi:first-child{border-left:0;background:#F5F8FF}',
    '.pc29-kpi small{display:block;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#64708A;margin-bottom:6px}',
    '.pc29-kpi b{display:block;font-size:17px;line-height:1.25;color:#0B1E4A}.pc29-kpi span{display:block;font-size:13px;color:#5B6782;margin-top:3px}',
    '.pc29-kpi.v b{font-size:30px;letter-spacing:-.02em;font-weight:800;white-space:nowrap}.pc29-kpi.v b em{display:block;font-style:normal;font-size:13px;font-weight:600;color:#5B6782;letter-spacing:0;margin-top:2px}',
    '.pc29-kpi s{color:#8A94AB;font-size:13px}',
    '.pc29-eco{display:flex;align-items:center;gap:10px;margin-top:14px;padding:11px 14px;border-radius:12px;background:#ECFDF3;color:#14663A;font-size:14px;font-weight:500}.pc29-eco svg{flex:none}',
    '.pc29-chip{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:700;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.22);margin-top:14px}',
    '.pc29-chip.ok{background:#DCFCE7;color:#15803D;border-color:#BBF7D0}.pc29-chip.av{background:#FEF3C7;color:#92400E;border-color:#FDE68A}',
    '.pc29-partes{display:grid;grid-template-columns:1fr 1fr;gap:14px}',
    '.pc29-parte{border:1px solid #E2E7F1;border-radius:14px;padding:16px 18px}.pc29-parte small{display:block;font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#1F5FE8;margin-bottom:6px}',
    '.pc29-parte b{display:block;font-size:16px;color:#0B1E4A}.pc29-parte div{font-size:13.5px;color:#4A5672;margin-top:3px;overflow-wrap:anywhere}',
    '.pc29-tb{width:100%;border-collapse:collapse}.pc29-tb th{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#64708A;text-align:left;padding:0 0 10px;border-bottom:1px solid #E2E7F1}',
    '.pc29-tb td{padding:14px 0;border-bottom:1px solid #EEF1F6;vertical-align:top}.pc29-tb td+td,.pc29-tb th+th{text-align:right;padding-left:16px;white-space:nowrap}',
    '.pc29-tb td b{color:#0B1E4A;font-size:15px}.pc29-tb td small{display:block;color:#5B6782;font-size:13px;margin-top:2px;white-space:normal}',
    '.pc29-tot{margin-top:6px;display:flex;flex-direction:column;align-items:flex-end;gap:6px;padding-top:12px}',
    '.pc29-tot div{display:flex;gap:22px;justify-content:flex-end;font-size:14.5px;color:#4A5672}.pc29-tot div b{color:#0B1E4A;min-width:110px;text-align:right}',
    '.pc29-tot .g{margin-top:8px;padding-top:12px;border-top:2px solid #0B1E4A;align-items:baseline;color:#0B1E4A;font-weight:700}.pc29-tot .g b{font-size:24px;font-weight:800;letter-spacing:-.01em}',
    '.pc29-mes summary{cursor:pointer;font-weight:700;color:#0B1E4A;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:10px}.pc29-mes summary::-webkit-details-marker{display:none}',
    '.pc29-mes summary span{font-size:13px;font-weight:600;color:#1F5FE8}.pc29-mes[open] summary span.a,.pc29-mes:not([open]) summary span.f{display:none}',
    '.pc29-mes .pc29-tb{margin-top:12px}.pc29-mes .pc29-tb td{padding:9px 0;font-size:14px}',
    '.pc29-cond{list-style:none;margin:0;padding:0;display:grid;gap:10px}.pc29-cond li{display:flex;gap:11px;align-items:flex-start;font-size:14.5px;color:#2C3854}',
    '.pc29-cond li svg{flex:none;margin-top:3px;color:#15803D}',
    '.pc29-obs{white-space:pre-wrap;background:#F7F9FD;border:1px solid #E2E7F1;border-radius:12px;padding:14px 16px;font-size:14.5px;color:#2C3854}',
    '.pc29-aviso{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:14px;background:#FFF7E6;border:1px solid #FCE3B0;color:#7A4B06;margin-bottom:16px}.pc29-aviso svg{flex:none;margin-top:2px}',
    '.pc29-feito{display:flex;gap:14px;align-items:flex-start;padding:16px 18px;border-radius:14px;background:#ECFDF3;border:1px solid #BBF7D0;color:#14532D}.pc29-feito svg{flex:none;color:#15803D}.pc29-feito b{display:block;font-size:16px;margin-bottom:2px}',
    '.pc29-cmp{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:stretch}.pc29-cmp .c{border:1px solid #E2E7F1;border-radius:14px;padding:16px 18px}.pc29-cmp .c.on{border:2px solid #1F5FE8;background:#F5F8FF}',
    '.pc29-cmp .c small{display:block;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#64708A}.pc29-cmp .c b{display:block;font-size:19px;color:#0B1E4A;margin-top:4px}.pc29-cmp .c span{font-size:14px;color:#4A5672}',
    '.pc29-cmp .sx{display:grid;place-items:center;color:#1F5FE8}',
    '.pc29-f{display:grid;gap:14px}.pc29-f label{display:block;font-size:13px;font-weight:600;color:#2C3854;margin-bottom:6px}',
    '.pc29-f input[type=text]{width:100%;min-height:48px;border:1.5px solid #D5DCEA;border-radius:12px;padding:10px 14px;font:inherit;color:#14203B;background:#fff}.pc29-f input[type=text]:focus{outline:none;border-color:#1F5FE8;box-shadow:0 0 0 4px rgba(31,95,232,.14)}',
    '.pc29-g2{display:grid;grid-template-columns:1fr 1fr;gap:14px}',
    '.pc29-f label.pc29-ck{display:flex;gap:11px;align-items:flex-start;font-size:14px;font-weight:400;color:#2C3854;cursor:pointer;margin:0}.pc29-ck input{width:21px;height:21px;flex:none;margin-top:1px;accent-color:#1F5FE8}',
    '.pc29-er{color:#B42318;font-size:14px;font-weight:600;min-height:1px}',
    '.pc29-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:12px 22px;border-radius:12px;border:0;background:#1F5FE8;color:#fff;font:inherit;font-weight:700;font-size:15.5px;cursor:pointer;text-decoration:none;box-shadow:0 8px 20px -10px rgba(31,95,232,.8)}',
    '.pc29-btn:hover{background:#174FCB}.pc29-btn:disabled{opacity:.65;cursor:default}.pc29-btn.s{background:#fff;color:#0B1E4A;border:1.5px solid #D5DCEA;box-shadow:none}.pc29-btn.s:hover{background:#F5F7FB}',
    '.pc29-btn.wa{background:#128C4A;box-shadow:none}.pc29-btn.wa:hover{background:#0F7A40}',
    '.pc29-nota{font-size:12.5px;color:#64708A;margin:0}',
    '.pc29-cf{border:1.5px solid #1F5FE8;background:#F5F8FF;border-radius:14px;padding:14px 16px;display:grid;gap:8px;font-size:14.5px;color:#2C3854}.pc29-cf>b{display:flex;align-items:center;gap:8px;color:#0B1E4A}.pc29-cf>b svg{color:#1F5FE8}.pc29-cf div b{color:#0B1E4A}.pc29-cf .pc29-btn{justify-self:start;min-height:40px;padding:8px 14px;font-size:14px}',
    '.pc29-acoes{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin:6px 0 4px}',
    '.pc29-rod{max-width:880px;margin:0 auto;padding:6px 18px 34px;color:#64708A;font-size:12.5px;text-align:center}',
    '.pc29-rod .l{display:inline-flex;align-items:center;gap:10px;background:#0B1E4A;border-radius:10px;padding:7px 12px;margin-bottom:10px}.pc29-rod .l img{height:20px;display:block}',
    '.pc29-carr{padding:28px 6px}',
    '@media (max-width:760px){.pc29-kpis{grid-template-columns:1fr 1fr}.pc29-kpi:nth-child(odd){border-left:0}.pc29-kpi:nth-child(n+3){border-top:1px solid #E2E7F1}.pc29-kpi:first-child{grid-column:1/-1;border-bottom:1px solid #E2E7F1}.pc29-kpi:nth-child(2){border-left:0;border-top:0}.pc29-kpi:nth-child(3){border-left:1px solid #E2E7F1;border-top:0}.pc29-kpi:nth-child(4){border-left:0;grid-column:1/-1}}',
    '@media (max-width:620px){.pc29-top{padding:18px 16px 84px}.pc29-brand img{height:28px}.pc29-brand span{font-size:13px}.pc29-hd{margin-top:26px}.pc29-hd h1{font-size:24px}.pc29-main{padding:0 12px 28px}.pc29-card{padding:18px 16px;border-radius:16px}.pc29-partes,.pc29-g2{grid-template-columns:1fr}.pc29-cmp{grid-template-columns:1fr}.pc29-cmp .sx{transform:rotate(90deg)}.pc29-tot div b{min-width:96px}.pc29-btn{width:100%}.pc29-num{text-align:left}}',
    '@media print{@page{size:A4;margin:12mm}body.pc29{background:#fff;font-size:12.5px}.pc29-in{max-width:none}.pc29-mes summary span{display:none!important}.pc29-top{padding:14px 18px 18px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.pc29-top:after{display:none}.pc29-hd{margin-top:14px}.pc29-hd h1{font-size:22px}',
    '.pc29-main{margin:12px auto 0;padding:0;max-width:none}.pc29-card{box-shadow:none;border:1px solid #D9DFEA;break-inside:avoid;page-break-inside:avoid;padding:14px 16px;margin-bottom:10px}',
    '.pc29-nao-imp,.pc29-acoes{display:none!important}.pc29-mes .pc29-tb{display:table}.pc29-kpi:first-child,.pc29-eco,.pc29-feito,.pc29-chip,.pc29-h2 i,.pc29-rod .l{-webkit-print-color-adjust:exact;print-color-adjust:exact}.pc29-rod{padding:6px 0 0}}'
  ].join('\n');

  function topo(p) {
    var nome = p.empresa || p.contato || '', tit = p.tipo === 'mudanca' ? 'Mudança de plano' + (nome ? ' da ' + nome : '') : 'Proposta para ' + (nome || 'você');
    var quando = dt(p.criadoEm), por = p.criadoPor ? ' por ' + p.criadoPor : '';
    var chip = '';
    if ((p.aceita && p.aceita.em) || (p.assinada && p.assinada.em)) chip = '<span class="pc29-chip ok">' + S(I.ok, 14) + (p.tipo === 'mudanca' ? 'Assinada' : 'Aceita') + ' em ' + esc(dt((p.aceita && p.aceita.em) || p.assinada.em)) + '</span>';
    else if (venceuEm(p)) chip = '<span class="pc29-chip av">' + S(I.av, 14) + 'Venceu em ' + esc(dt(p.validade)) + '</span>';
    else if (p.validade) chip = '<span class="pc29-chip">' + S(I.cal, 14) + 'Válida até ' + esc(dt(p.validade)) + '</span>';
    return '<header class="pc29-top"><div class="pc29-in"><div class="pc29-bar"><div class="pc29-brand"><img src="marca-nexum.webp" alt="NEXUM" width="134" height="34"><span>RH</span></div>' +
      (p.numero ? '<div class="pc29-num">' + (p.tipo === 'mudanca' ? 'Termo de mudança' : 'Proposta comercial') + '<b>Nº ' + esc(p.numero) + '</b></div>' : '') + '</div>' +
      '<div class="pc29-hd"><span class="pc29-tag">' + S(I.doc, 14) + (p.tipo === 'mudanca' ? 'Mudança de plano' : 'Proposta comercial') + '</span><h1>' + esc(tit) + '</h1><p>' + (quando ? 'Preparada em ' + esc(quando) + esc(por) + '.' : '') + '</p>' + chip + '</div></div></header>';
  }
  function partes(p) {
    var raz = PUB.razao || 'NEXUM RH', cnpj = PUB.cnpj || CNPJ_PADRAO;
    return '<section class="pc29-card"><h2 class="pc29-h2"><i>' + S(I.predio, 16) + '</i>Partes</h2><div class="pc29-partes">' +
      '<div class="pc29-parte"><small>Contratada</small><b>' + esc(raz) + '</b><div>CNPJ ' + esc(cnpj) + '</div>' + (PUB.endereco ? '<div>' + esc(PUB.endereco) + '</div>' : '') + (PUB.email ? '<div>' + esc(PUB.email) + '</div>' : '') + (PUB.whatsapp ? '<div>WhatsApp ' + esc(fone(PUB.whatsapp)) + '</div>' : '') + '<div>rh.nexumdp.com.br</div></div>' +
      '<div class="pc29-parte"><small>Contratante</small><b>' + esc(p.empresa || p.contato || 'A definir') + '</b>' + (p.contato && p.empresa ? '<div>Contato: ' + esc(p.contato) + '</div>' : '') + (p.funcionarios ? '<div>' + esc(p.funcionarios) + (+p.funcionarios === 1 ? ' funcionário' : ' funcionários') + ' hoje</div>' : '') + (p.criadoPor ? '<div>Atendimento: ' + esc(p.criadoPor) + '</div>' : '') + '</div>' +
      '</div></section>';
  }
  function cond(lista) { return '<ul class="pc29-cond">' + lista.map(function (c) { return '<li>' + S(I.ok, 16) + '<span>' + c + '</span></li>'; }).join('') + '</ul>'; }
  function card(ic, t, corpo, cls) { return '<section class="pc29-card' + (cls ? ' ' + cls : '') + '"><h2 class="pc29-h2"><i>' + S(I[ic], 16) + '</i>' + t + '</h2>' + corpo + '</section>'; }
  function rodape() {
    var raz = PUB.razao || 'NEXUM RH', cnpj = PUB.cnpj || CNPJ_PADRAO;
    return '<footer class="pc29-rod"><div class="l"><img src="marca-nexum.webp" alt="NEXUM" width="79" height="20"></div><div>' + esc(raz) + ' · CNPJ ' + esc(cnpj) + ' · rh.nexumdp.com.br</div></footer>';
  }
  function acoes(p) {
    var nome = p.empresa ? ', da ' + p.empresa : '';
    return '<div class="pc29-acoes pc29-nao-imp"><button type="button" class="pc29-btn s" id="pc29-pdf">' + S(I.impr, 18) + 'Baixar em PDF</button>' +
      '<a class="pc29-btn s" href="' + esc(waLink('Olá! Estou com a proposta ' + (p.numero || '') + nome + ' aberta e quero tirar uma dúvida.')) + '" target="_blank" rel="noopener">' + S(I.wa, 18) + 'Tirar dúvidas no WhatsApp</a></div>';
  }
  function feitoHtml(tit, txt) { return '<div class="pc29-feito">' + S(I.feito, 26) + '<div><b>' + tit + '</b>' + txt + '</div></div>'; }
  function formHtml(id, titulo, ck, btn, nota) {
    return '<section class="pc29-card pc29-nao-imp" id="' + id + '-card"><h2 class="pc29-h2"><i>' + S(I.caneta, 16) + '</i>' + titulo + '</h2><form class="pc29-f" id="' + id + '" novalidate>' +
      '<div><label for="' + id + '-n">Seu nome completo</label><input type="text" id="' + id + '-n" autocomplete="name" maxlength="120" required></div>' +
      '<div class="pc29-g2"><div><label for="' + id + '-c">CPF</label><input type="text" id="' + id + '-c" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="000.000.000-00" required></div><div><label for="' + id + '-g">Cargo (opcional)</label><input type="text" id="' + id + '-g" maxlength="60" placeholder="Ex.: sócio, gerente"></div></div>' +
      '<label class="pc29-ck"><input type="checkbox" id="' + id + '-a"><span>' + ck + '</span></label>' +
      '<div class="pc29-er" id="' + id + '-e" role="alert" aria-live="polite"></div><div><button class="pc29-btn" type="submit" id="' + id + '-b">' + S(I.caneta, 18) + btn + '</button></div>' +
      '<p class="pc29-nota">' + nota + '</p></form></section>';
  }
  function ligarForm(id, btn, enviar) {
    var f = document.getElementById(id); if (!f) return;
    var c = document.getElementById(id + '-c'); c.oninput = function () { c.value = cpfFmt(c.value); };
    f.onsubmit = function (e) {
      e.preventDefault(); var er = document.getElementById(id + '-e'), b = document.getElementById(id + '-b'), nome = document.getElementById(id + '-n').value.trim().replace(/\s+/g, ' ');
      er.textContent = '';
      if (nome.length < 5 || nome.indexOf(' ') < 0) { er.textContent = 'Digite o seu nome completo.'; document.getElementById(id + '-n').focus(); return; }
      if (!cpfOk(c.value)) { er.textContent = 'CPF inválido. Confira os números.'; c.focus(); return; }
      if (!document.getElementById(id + '-a').checked) { er.textContent = 'Marque a caixa de que leu e concorda.'; return; }
      /* confirmação: mostra o resumo e só envia no segundo toque */
      var cf = document.getElementById(id + '-cf');
      if (enviar.resumo && (!cf || cf.hidden)) {
        if (!cf) { cf = document.createElement('div'); cf.id = id + '-cf'; cf.className = 'pc29-cf'; b.parentNode.parentNode.insertBefore(cf, b.parentNode); }
        cf.hidden = false; cf.innerHTML = '<b>' + S(I.info, 18) + 'Confira antes de confirmar</b><div>' + enviar.resumo(nome) + '</div><button type="button" class="pc29-btn s" id="' + id + '-vt">Voltar e corrigir</button>';
        document.getElementById(id + '-vt').onclick = function () { cf.hidden = true; b.lastChild.textContent = btn; };
        b.lastChild.textContent = 'Confirmar o aceite'; cf.scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
      }
      b.disabled = true; b.lastChild.textContent = 'Enviando…';
      fetch(SRV + '/api/proposta/assinar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: tok, nome: nome, cpf: c.value.replace(/\D/g, ''), cargo: document.getElementById(id + '-g').value.trim(), aceite: true }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error((j.error && (j.error.message || j.error)) || j.erro || 'Não foi possível enviar agora. Tente de novo em instantes.'); return j; }); })
        .then(function (j) { enviar.ok(j, nome); })
        .catch(function (x) { b.disabled = false; b.lastChild.textContent = btn; if (cf) cf.hidden = true; enviar.erro(x, er, nome); });
    };
  }

  /* ---------- proposta pronta do Painel do Dono (tipo 'nova') ---------- */
  function mostrarNova(p) {
    var venceu = venceuEm(p), pl = PLANOS[p.plano] || null, itens = Array.isArray(p.itens) ? p.itens : [], cada = Array.isArray(p.cada) ? p.cada : [], aceita = p.aceita && p.aceita.em;
    var meses = +p.meses || cada.length || 1, fiel = !!p.fidelidade, cheio = +p.mensalCheio || 0, mensal = +p.mensal || 0, oferta = p.origem === 'oferta';
    var TXT_OK = oferta ? 'Nada foi cobrado agora. A equipe NEXUM confirma a mudança do plano e te avisa. O valor novo vem na próxima fatura do NEXUM PAY.' : 'Nada foi cobrado. A NEXUM vai te mandar o contrato e o link de pagamento pelo WhatsApp ou pelo e-mail.';
    var h = '';
    if (aceita) h += '<section class="pc29-card">' + feitoHtml('Proposta aceita' + (p.aceita.nome ? ' por ' + esc(p.aceita.nome) : ''), (dtHora(p.aceita.em) ? 'Em ' + esc(dtHora(p.aceita.em)) + '. ' : '') + TXT_OK) + '</section>';
    else if (venceu) h += '<div class="pc29-aviso">' + S(I.av, 20) + '<div>Esta proposta valia até ' + esc(dt(p.validade)) + '. Os valores podem ter mudado: peça uma atualização para quem te enviou.</div></div>';
    /* resumo: valor, plano (com o limite), equipe hoje e validade */
    var limite = pl ? (pl[2] ? 'até ' + pl[2] + ' funcionários' : pl[1]) : '';
    var k = '<div class="pc29-kpis">' +
      '<div class="pc29-kpi v"><small>Mensalidade</small><b>' + brl(mensal) + ' <em>por mês</em></b><span>' + (fiel && cheio > mensal ? '<s>' + brl(cheio) + '</s> no plano mensal' : (p.descMeses && p.mensalDepois && p.mensalDepois !== mensal ? 'depois ' + brl(p.mensalDepois) + ' por mês' : 'pagamento pelo NEXUM PAY')) + '</span></div>' +
      '<div class="pc29-kpi"><small>Plano</small><b>' + esc(pl ? pl[0] : (p.plano || '-')) + '</b><span>' + esc(limite) + '</span></div>' +
      (oferta && p.planoAtual ? '<div class="pc29-kpi"><small>Plano hoje</small><b>' + esc((PLANOS[p.planoAtual] || [p.planoAtual])[0]) + '</b><span>' + (p.mensalAtual ? brl(p.mensalAtual) + ' por mês' : '') + '</span></div>' :
      '<div class="pc29-kpi"><small>Sua equipe</small><b>' + (p.funcionarios ? esc(p.funcionarios) + ' funcionário' + (+p.funcionarios === 1 ? '' : 's') : 'A informar') + '</b><span>' + (pl && pl[2] && p.funcionarios ? 'cabem mais ' + Math.max(0, pl[2] - p.funcionarios) + ' no plano' : 'informado na proposta') + '</span></div>') +
      '<div class="pc29-kpi"><small>Contratação</small><b>' + (fiel ? 'Plano Fidelidade' : 'Mensal') + '</b><span>' + (fiel ? esc(p.fielMeses || 12) + ' meses' : 'sem prazo mínimo') + (p.validade && !aceita ? ' · válida até ' + esc(dt(p.validade)) : '') + '</span></div></div>';
    if (+p.economia > 0) k += '<div class="pc29-eco">' + S(I.moeda, 18) + '<span>Com esta proposta, a sua empresa economiza <b>' + brl(p.economia) + '</b> em ' + esc(meses) + ' meses.</span></div>';
    h += '<section class="pc29-card">' + k + '</section>';
    h += partes(p);
    var corpo = '<table class="pc29-tb"><thead><tr><th>Item</th><th>Valor</th></tr></thead><tbody>' + itens.map(function (x) {
      return '<tr><td><b>' + esc(x.n) + '</b><small>' + esc(x.d) + '</small></td><td>' + (x.tipo === 'demanda' ? '<b>sob demanda</b>' : '<b>' + brl(x.v) + '</b><small>' + (x.tipo === 'mensal' ? 'por mês' : 'uma vez') + '</small>') + '</td></tr>';
    }).join('') + '</tbody></table>';
    corpo += '<div class="pc29-tot"><div><span>Mensalidade</span><b>' + brl(mensal) + '</b></div>' + (p.desconto > 0 ? '<div><span>Desconto</span><b>' + pct(p.desconto) + (p.descMeses ? ' nos ' + (p.descMeses === 1 ? 'primeiro mês' : p.descMeses + ' primeiros meses') : '') + '</b></div>' : '') + (p.descMeses && p.mensalDepois && p.mensalDepois !== mensal ? '<div><span>Depois</span><b>' + brl(p.mensalDepois) + ' por mês</b></div>' : '') + (p.unicos ? '<div><span>Extras no primeiro mês</span><b>' + brl(p.unicos) + '</b></div>' : '') + '<div class="g"><span>Total em ' + esc(meses) + (meses === 1 ? ' mês' : ' meses') + '</span><b>' + brl(p.total) + '</b></div></div>';
    h += card('lista', 'O que está incluído', corpo);
    if (cada.length) h += card('cal', 'Valor de cada mês', '<details class="pc29-mes"' + (cada.length <= 12 ? ' open' : '') + '><summary>' + (p.inicio ? 'A partir de ' + esc(mesBR(String(p.inicio).slice(0, 7)) || dt(p.inicio)) : 'Mês a mês') + '<span class="a">Ver os meses</span><span class="f">Esconder</span></summary><table class="pc29-tb"><thead><tr><th>Mês</th><th>Mensalidade</th><th>Total do mês</th></tr></thead><tbody>' + cada.map(function (c) { return '<tr><td>' + esc(mesBR(c.m)) + '</td><td>' + brl(c.v) + (c.x ? '<small>+ ' + brl(c.x) + ' de extras</small>' : '') + '</td><td><b>' + brl(c.t) + '</b></td></tr>'; }).join('') + '</tbody></table></details>');
    h += card('selo', 'Condições', cond(['Pagamento pelo NEXUM PAY, por PIX, boleto ou cartão.', fiel ? 'No Plano Fidelidade de ' + esc(p.fielMeses || 12) + ' meses, sair antes do fim do prazo gera multa igual às mensalidades que faltam, como no contrato do Plano Fidelidade.' : 'Contratação mensal, nas condições do contrato de uso do NEXUM RH.', pl && pl[2] ? 'O plano ' + esc(pl[0]) + ' comporta ' + esc(limite) + '. Se a equipe passar desse número, o NEXUM RH oferece a mudança de plano.' : '', oferta ? 'Aceitar não gera cobrança agora. Depois do aceite, a equipe NEXUM confirma a mudança do plano e o NEXUM PAY cobra o valor novo a partir da próxima fatura em aberto.' : 'Aceitar esta proposta não gera cobrança. Depois do aceite, a NEXUM manda o contrato e o link de pagamento.', oferta ? 'Os dados, funcionários, pontos e documentos da empresa continuam como estão: nada é apagado.' : '', 'Valem o contrato de uso, os termos de uso e a política de privacidade do NEXUM RH (rh.nexumdp.com.br).'].filter(Boolean)));
    if (p.obs) h += card('info', 'Observações', '<div class="pc29-obs">' + esc(p.obs) + '</div>');
    if (!aceita && !venceu) h += formHtml('pc29-nv', 'Aceitar a proposta', 'Li e aceito esta proposta e tenho poderes para representar a empresa. Sei que o aceite não gera cobrança.', 'Aceitar a proposta', 'Ao aceitar, guardamos o seu nome, o CPF, a data, a hora, o endereço de internet (IP) e o aparelho, como prova do aceite (LGPD, art. 7º, V).');
    h += acoes(p);
    pintar(p, h);
    ligarForm('pc29-nv', 'Aceitar a proposta', {
      resumo: function (nome) { return esc(nome) + ', você vai aceitar, em nome de ' + esc(p.empresa || 'sua empresa') + ', o plano <b>' + esc(pl ? pl[0] : p.plano) + '</b> por <b>' + brl(mensal) + ' por mês</b>' + (oferta ? '. A equipe NEXUM confirma a mudança e o valor novo vem na próxima fatura.' : '. Nada é cobrado agora.'); },
      ok: function (j, nome) { var c = document.getElementById('pc29-nv-card'); c.classList.remove('pc29-nao-imp'); c.innerHTML = feitoHtml('Proposta aceita' + (j.ja ? '' : ' por ' + esc(nome)), (dtHora(j.aceitaEm) ? 'Em ' + esc(dtHora(j.aceitaEm)) + '. ' : '') + TXT_OK); c.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
      erro: function (x, er, nome) { var m = x && x.message || String(x);
        if (/não é de mudança de plano|Rota não encontrada/i.test(m)) { er.innerHTML = 'O aceite por esta página ainda não está liberado. Toque no botão abaixo para avisar a NEXUM pelo WhatsApp que você aceita.<br><a class="pc29-btn wa" style="margin-top:10px" href="' + esc(waLink('Olá! Sou ' + nome + (p.empresa ? ', da ' + p.empresa : '') + '. Li e aceito a proposta ' + (p.numero || '') + ' da NEXUM. Endereço: ' + location.href)) + '" target="_blank" rel="noopener">' + S(I.wa, 18) + 'Avisar a NEXUM pelo WhatsApp</a>'; return; }
        er.textContent = x && x.name === 'TypeError' ? 'Sem conexão com a internet. Confira e tente de novo.' : m; }
    });
  }

  /* ---------- mudança de plano mandada pelo CRM (tipo 'mudanca') ---------- */
  function mostrarMudanca(p) {
    var venceu = venceuEm(p), assinada = p.assinada && p.assinada.em, novo = (PLANOS[p.plano] || [p.plano])[0], atual = (PLANOS[p.planoAtual] || [p.planoAtual || 'Plano atual'])[0];
    var desc = +p.desconto || 0, fiel = p.fidelidade && +p.fielMensal ? +p.fielMensal : 0;
    var feito = function (nome, quando, plano) { return feitoHtml('Mudança assinada' + (nome ? ' por ' + esc(nome) : ''), (dtHora(quando) ? 'Em ' + esc(dtHora(quando)) + '. ' : '') + 'O plano da empresa já é o ' + esc((PLANOS[plano] || [plano])[0]) + '. Não precisa fazer mais nada: o valor novo vem na próxima fatura do NEXUM PAY.'); };
    var h = '';
    if (assinada) h += '<section class="pc29-card">' + feito(p.assinada.nome, p.assinada.em, p.plano) + '</section>';
    else if (venceu) h += '<div class="pc29-aviso">' + S(I.av, 20) + '<div>Esta proposta valia até ' + esc(dt(p.validade)) + '. Peça uma proposta nova para quem te enviou.</div></div>';
    h += card('seta', 'O que muda', '<div class="pc29-cmp"><div class="c"><small>Hoje</small><b>' + esc(atual) + '</b><span>' + (p.mensalAtual ? brl(p.mensalAtual) + ' por mês' : '') + '</span></div><div class="sx">' + S(I.seta, 26) + '</div><div class="c on"><small>Plano novo</small><b>' + esc(novo) + '</b><span>' + brl(fiel || p.mensal) + ' por mês' + (desc ? ' · ' + pct(desc) + ' de desconto' : '') + '</span></div></div>');
    h += partes(p);
    h += card('selo', 'Condições', cond([(PLANOS[p.plano] ? 'Plano ' + esc(novo) + ': ' + esc(PLANOS[p.plano][1]) + '.' : ''), fiel ? 'A sua empresa está no Plano Fidelidade: o desconto da fidelidade continua, e a mensalidade fica em ' + brl(fiel) + '.' : '', 'A mudança vale a partir da assinatura. O NEXUM PAY cobra o valor novo a partir da próxima fatura em aberto.', 'Os dados, funcionários, pontos e documentos da empresa continuam como estão: nada é apagado.', 'As demais cláusulas do contrato de uso do NEXUM RH continuam valendo.', p.validade ? 'Proposta válida até ' + esc(dt(p.validade)) + '.' : ''].filter(Boolean)));
    if (!assinada && !venceu) h += formHtml('pc29-md', 'Assinar a mudança', 'Li e concordo com a mudança de plano descrita acima e tenho poderes para representar a empresa.', 'Assinar e mudar o plano', 'Ao assinar, guardamos o seu nome, o CPF, a data, a hora, o endereço de internet (IP) e o aparelho, como prova da assinatura (LGPD, art. 7º, V).');
    h += acoes(p);
    pintar(p, h);
    ligarForm('pc29-md', 'Assinar e mudar o plano', {
      resumo: function (nome) { return esc(nome) + ', você vai mudar o plano de ' + esc(p.empresa || 'sua empresa') + ' para o <b>' + esc(novo) + '</b> por <b>' + brl(fiel || p.mensal) + ' por mês</b>, a partir da próxima fatura.'; },
      ok: function (j, nome) { var c = document.getElementById('pc29-md-card'); c.classList.remove('pc29-nao-imp'); c.innerHTML = feito(j.ja ? '' : nome, j.assinadaEm, j.plano || p.plano); c.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
      erro: function (x, er) { var m = x && x.message || String(x); er.textContent = x && x.name === 'TypeError' ? 'Sem conexão com a internet. Confira e tente de novo.' : /Rota não encontrada/.test(m) ? 'A assinatura por aqui ainda não está liberada. Responda a mensagem de quem te enviou o link que a NEXUM faz a mudança para você.' : m; }
    });
  }

  /* ---------- proposta simples do CRM (sem tipo) ---------- */
  function mostrarSimples(p) {
    var soRs = p.plano === 'recrutamento', pl = PLANOS[p.plano] || null, itens = [], meses = Math.max(1, +p.meses || 1), desc = +p.desconto || 0, venceu = venceuEm(p);
    if (!soRs && pl) itens.push(['NEXUM RH · Plano ' + pl[0], pl[1]]);
    if (p.rs || soRs) itens.push(['NEXUM Recrutamento e Seleção', soRs ? 'contratado à parte' : 'contratado à parte, para usar com o plano']);
    var h = '';
    if (venceu) h += '<div class="pc29-aviso">' + S(I.av, 20) + '<div>Esta proposta valia até ' + esc(dt(p.validade)) + '. Os valores podem ter mudado: peça uma atualização para quem te enviou.</div></div>';
    h += '<section class="pc29-card"><div class="pc29-kpis" style="grid-template-columns:1.35fr 1fr 1fr"><div class="pc29-kpi v"><small>Por mês</small><b>' + brl(p.mensal) + ' <em>por mês</em></b><span>' + (desc > 0 ? pct(desc) + ' de desconto' : 'pagamento pelo NEXUM PAY') + '</span></div><div class="pc29-kpi"><small>Período</small><b>' + (meses === 1 ? 'Mensal' : meses + ' meses') + '</b><span>' + (meses > 1 || desc > 0 ? 'total ' + brl(p.total) : '') + '</span></div><div class="pc29-kpi"><small>Validade</small><b>' + (p.validade ? esc(dt(p.validade)) : 'Sem data') + '</b><span>' + (venceu ? 'vencida' : 'para aceitar') + '</span></div></div></section>';
    h += partes(p);
    h += card('lista', 'O que está incluído', '<table class="pc29-tb"><thead><tr><th>Item</th></tr></thead><tbody>' + itens.map(function (x) { return '<tr><td><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></td></tr>'; }).join('') + '</tbody></table><div class="pc29-tot"><div><span>Por mês</span><b>' + brl(p.mensal) + '</b></div>' + (desc > 0 ? '<div><span>Desconto</span><b>' + pct(desc) + '</b></div>' : '') + (meses > 1 || desc > 0 ? '<div class="g"><span>Total' + (meses > 1 ? ' em ' + meses + ' meses' : '') + '</span><b>' + brl(p.total) + '</b></div>' : '') + '</div>');
    if (p.obs) h += card('info', 'Observações', '<div class="pc29-obs">' + esc(p.obs) + '</div>');
    if (!venceu && !desc && !soRs && pl) h += '<section class="pc29-card pc29-nao-imp" style="text-align:center"><a class="pc29-btn" href="' + SITE_VENDAS + '?comprar=' + encodeURIComponent(p.plano) + (p.rs ? '&rs=1' : '') + (meses === 12 ? '&meses=12' : '') + '">' + S(I.carrinho, 18) + 'Contratar pelo site</a><p class="pc29-nota" style="margin-top:10px">Ou responda a mensagem de quem te enviou a proposta para tirar dúvidas.</p></section>';
    else if (!venceu) h += formHtml('pc29-sp', 'Aceitar a proposta', 'Li e aceito esta proposta e tenho poderes para representar a empresa.', 'Aceitar a proposta', 'Ao aceitar, guardamos o seu nome, o CPF, a data e a hora como prova do aceite (LGPD, art. 7º, V). A NEXUM confirma com você antes de mudar qualquer coisa.');
    h += acoes(p);
    pintar(p, h);
    ligarForm('pc29-sp', 'Aceitar a proposta', {
      resumo: function (nome) { return esc(nome) + ', você vai aceitar, em nome de ' + esc(p.empresa || 'sua empresa') + ', ' + (pl ? 'o plano <b>' + esc(pl[0]) + '</b>' : 'esta proposta') + ' por <b>' + brl(p.mensal) + ' por mês</b>.'; },
      ok: function (j, nome) { var c = document.getElementById('pc29-sp-card'); c.classList.remove('pc29-nao-imp'); c.innerHTML = feitoHtml('Proposta aceita' + (j.ja ? '' : ' por ' + esc(nome)), 'A equipe NEXUM confirma com você e faz a mudança.'); },
      erro: function (x, er, nome) { var m = x && x.message || String(x);
        if (/não é de mudança de plano|Rota não encontrada/i.test(m)) { er.innerHTML = 'Esta proposta é de antes do aceite pelo link. Toque no botão abaixo para avisar a NEXUM pelo WhatsApp que você aceita.<br><a class="pc29-btn wa" style="margin-top:10px" href="' + esc(waLink('Olá! Sou ' + nome + (p.empresa ? ', da ' + p.empresa : '') + '. Li e aceito a proposta ' + (p.numero || '') + ' da NEXUM. Endereço: ' + location.href)) + '" target="_blank" rel="noopener">' + S(I.wa, 18) + 'Avisar a NEXUM pelo WhatsApp</a>'; return; }
        er.textContent = x && x.name === 'TypeError' ? 'Sem conexão com a internet. Confira e tente de novo.' : m; }
    });
  }

  function pintar(p, corpo) {
    document.title = (p.tipo === 'mudanca' ? 'Mudança de plano' : 'Proposta') + ' NEXUM RH' + (p.numero ? ' · ' + p.numero : '');
    root.innerHTML = topo(p) + '<main class="pc29-main">' + corpo + '</main>' + rodape();
    var b = document.getElementById('pc29-pdf'); if (b) b.onclick = function () { print(); };
    if (/aceitar/.test(location.hash) || Q.get('aceitar')) setTimeout(function () { var f = document.querySelector('.pc29-f'); if (f) { f.closest('.pc29-card').scrollIntoView({ behavior: 'smooth', block: 'start' }); var n = f.querySelector('input[type=text]'); if (n) try { n.focus({ preventScroll: true }); } catch (e) { } } }, 350);
  }
  function mostrar(p) { if (p.tipo === 'mudanca') return mostrarMudanca(p); if (p.tipo === 'nova') return mostrarNova(p); return mostrarSimples(p); }

  /* telas de link com problema (mesmas da página antiga: o que é a página, por que não abriu e o que fazer) */
  function erro(tipo) {
    var wa = function (m) { return { rotulo: 'Falar com a NEXUM no WhatsApp', href: waLink(m + ' Endereço: ' + location.href), estilo: 'wa', icone: 'wa' }; };
    var site = { rotulo: 'Conhecer a NEXUM', href: SITE_VENDAS, estilo: 's', icone: 'site' };
    var T = {
      link: { titulo: 'Este link de proposta chegou incompleto', porque: 'Faltou o final do endereço, que é o código da sua proposta. Isso acontece quando o link é copiado pela metade ou quebra em duas linhas na mensagem.',
        passos: ['Volte à mensagem de quem te enviou a proposta e toque no link inteiro.', 'Se o link aparecer quebrado em duas linhas, copie as duas partes juntas e cole no navegador.', 'Se ainda não abrir, peça o link de novo para a NEXUM.'],
        botoes: [wa('Olá! Tentei abrir a proposta comercial da NEXUM, mas o link chegou incompleto. Pode me mandar de novo?'), site] },
      nao: { titulo: 'Não encontramos esta proposta', porque: 'Não existe proposta com este código. Ela pode ter sido substituída por uma proposta mais nova, ou o código no final do link foi alterado ao copiar.',
        passos: ['Procure a mensagem mais recente de quem te enviou a proposta e abra o link que está nela.', 'Confira se o link foi copiado inteiro, até o final.', 'Se não achar, peça uma proposta atualizada para a NEXUM.'],
        botoes: [wa('Olá! Tentei abrir a proposta comercial da NEXUM e apareceu "não encontrada". Pode me mandar o link atualizado?'), site] },
      rede: { titulo: 'Sem conexão com a internet', porque: 'Não conseguimos buscar a sua proposta. A internet do aparelho pode estar desligada ou instável.',
        passos: ['Confira se o Wi-Fi ou os dados móveis estão ligados.', 'Toque em "Tentar de novo".', 'Se continuar assim, tente em outro aparelho ou mais tarde.'],
        botoes: [{ rotulo: 'Tentar de novo', recarregar: true, estilo: 'p' }, wa('Olá! Não estou conseguindo abrir a proposta comercial da NEXUM.')] }
    }[tipo];
    document.title = 'Proposta NEXUM RH · não abriu';
    root.innerHTML = topo({ tipo: 'erro', empresa: '' }).replace('<h1>Proposta para você</h1>', '<h1>Proposta comercial</h1>') + '<main class="pc29-main"><div id="pc29-cx"></div></main>' + rodape();
    T.tipo = tipo; T.sobre = 'Esta página mostra a <b>proposta comercial</b> que a NEXUM preparou para a sua empresa: o plano, o que está incluído e o valor por mês.';
    T.nota = 'Quer ver os planos agora? Eles estão no <a class="nxe-l" href="' + SITE_VENDAS + '">site da NEXUM</a>, com teste grátis de 7 dias.';
    var el = document.getElementById('pc29-cx');
    if (window.NXE && NXE.mostrar) NXE.mostrar(el, T); else el.innerHTML = '<section class="pc29-card"><b>' + esc(T.titulo) + '</b><p>' + esc(T.porque) + '</p></section>';
  }
  function contar(doc, p) {
    var mk = 'nexum:prop:' + tok; try { if (sessionStorage.getItem(mk)) return; sessionStorage.setItem(mk, '1'); } catch (e) { }
    var ag = new Date().toISOString(), n = (+p.aberturas || 0) + 1, fields = { ultimaAberturaEm: { stringValue: ag }, aberturas: { integerValue: String(n) } }, mask = ['ultimaAberturaEm', 'aberturas'];
    if (!p.abertaEm) { fields.abertaEm = { stringValue: ag }; mask.push('abertaEm'); }
    var q = mask.map(function (m) { return 'updateMask.fieldPaths=' + m; }).join('&') + '&currentDocument.updateTime=' + encodeURIComponent(doc.updateTime) + '&key=' + KEY;
    fetch(FS + 'propostasWeb/' + tok + '?' + q, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields }) }).catch(function () { });
  }

  function iniciar() {
    var st = document.createElement('style'); st.id = 'pc29-css'; st.textContent = CSS; document.head.appendChild(st);
    document.body.classList.add('pc29');
    root = document.createElement('div'); root.id = 'pc29'; document.body.insertBefore(root, document.body.firstChild);
    root.innerHTML = topo({ tipo: 'nova', empresa: '' }).replace('<h1>Proposta para você</h1>', '<h1>Abrindo a sua proposta</h1>') + '<main class="pc29-main"><section class="pc29-card pc29-carr"><div class="nxe-car" role="status" aria-live="polite"><div class="nxe-spin" aria-hidden="true"></div><span>Carregando a sua proposta…</span><div class="nxe-sk" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div></section></main>';
    if (tok.length < 20) { erro('link'); return; }
    var pub = fetch(FS + 'plataforma/publico?key=' + KEY).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { PUB = obj(j) || {}; }).catch(function () { });
    var prop = fetch(FS + 'propostasWeb/' + tok + '?key=' + KEY).catch(function () { throw new Error('rede'); }).then(function (r) { if (r.status === 404) throw new Error('404'); if (!r.ok) throw new Error('http'); return r.json(); });
    Promise.all([prop, pub]).then(function (x) { var doc = x[0], p = obj(doc); mostrar(p); contar(doc, p); })
      .catch(function (e) { erro(e && e.message === 'rede' ? 'rede' : 'nao'); });
  }
  window.nxPropComercial29 = { tok: tok };
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
})();
