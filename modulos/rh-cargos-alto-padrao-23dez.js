/* NEXUM RH · Cargos e salários com visual de grande empresa (23/12/2026)
   Pedido dela: deixar a tela Financeiro > Cargos e salários mais profissional, no padrão de grandes empresas.
   Este arquivo só muda a APARÊNCIA da tela (rota "cargos"):
   - faixa de abertura escura com o resumo em números e o botão Nova faixa;
   - quadro "Enquadramento da equipe" com a barra de quem está dentro, abaixo, acima ou sem faixa;
   - tabela das faixas com a posição de cada pessoa na faixa e a amplitude de cada cargo;
   - estado vazio com o passo a passo e "Cargos sem faixa" com o número de pessoas em cada cargo.
   Os números são lidos do que a tela já mostra e dos dados já carregados; nada é gravado no banco,
   nenhum cálculo muda e os botões originais são os mesmos (só mudam de lugar ou de acabamento).
   Para voltar: tirar a linha <script src="modulos/rh-cargos-alto-padrao-23dez.js"> do index.html
   (e do src/rh/index.modelo.html), ou abrir o sistema com ?visual=antigo. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof go !== 'function') return;
  try { if (/[?&]visual=antigo\b/.test(location.search)) return; } catch (e) { }

  const ROTA = 'cargos';
  const D = document;
  const $1 = (s, r) => (r || D).querySelector(s);
  const $all = (s, r) => Array.from((r || D).querySelectorAll(s));
  const E = (v) => (typeof esc === 'function' ? esc(v) : String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const seguro = (f, padrao) => { try { const v = f(); return v == null ? padrao : v; } catch (e) { return padrao; } };
  const n0 = (v) => { const x = typeof num === 'function' ? num(v) : +v; return isFinite(x) ? x : 0; };
  const reais = (v) => (typeof brl === 'function' ? brl(v) : 'R$ ' + (+v || 0).toFixed(2).replace('.', ','));
  const igual = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
  const svg = (p, c) => `<svg class="${c || 'cs-svg'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    maleta: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    baixo: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    cima: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    alerta: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5M12 18h.01"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    pena: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    escada: '<path d="M3 21h4v-5h4v-5h4V6h6"/><path d="M3 21V3"/>',
    pessoas: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    barras: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    regua: '<rect x="2" y="8" width="20" height="8" rx="2"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><path d="M7.5 7.5h.01"/>'
  };

  const CSS = `
#view.cs23{--cs-ink:#0A1733;--cs-gold:#C9A45C;--cs-sh:0 1px 2px rgba(10,23,51,.04),0 10px 28px -16px rgba(10,23,51,.18);--cs-ok:#12A06E;--cs-bad:#D24545;--cs-warn:#D08A1E;--cs-gray:#8A94AD}
#view.cs23 .cs-oculto{display:none!important}
#view.cs23 .cs-hero{position:relative;overflow:hidden;border-radius:20px;padding:24px 26px 22px;margin:0 0 22px;color:#fff;isolation:isolate;
  background:radial-gradient(120% 140% at 100% 0%,rgba(46,147,255,.30) 0%,rgba(46,147,255,0) 46%),radial-gradient(90% 120% at 0% 100%,rgba(18,80,212,.35) 0%,rgba(18,80,212,0) 55%),linear-gradient(135deg,#071230 0%,#0C1D45 45%,#123073 100%);
  box-shadow:0 18px 40px -22px rgba(7,18,48,.65)}
#view.cs23 .cs-hero::before{content:"";position:absolute;inset:0;z-index:-1;opacity:.5;
  background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:32px 32px;
  -webkit-mask-image:linear-gradient(110deg,transparent 30%,#000 100%);mask-image:linear-gradient(110deg,transparent 30%,#000 100%)}
#view.cs23 .cs-hero::after{content:"";position:absolute;left:26px;right:26px;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.85),transparent)}
#view.cs23 .cs-top{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap}
#view.cs23 .cs-tx{flex:1;min-width:240px}
#view.cs23 .cs-eye{display:inline-flex;align-items:center;gap:8px;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#E6CF9E}
#view.cs23 .cs-eye i{width:6px;height:6px;border-radius:50%;background:var(--cs-gold);box-shadow:0 0 0 4px rgba(201,164,92,.18)}
#view.cs23 .cs-tx h2{margin:10px 0 0;font-size:24px;line-height:1.2;font-weight:700;letter-spacing:-.02em;color:#fff}
#view.cs23 .cs-tx p{margin:8px 0 0;font-size:14.5px;line-height:1.55;color:rgba(235,241,255,.82);max-width:720px}
#view.cs23 .cs-act{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:flex-end}
#view.cs23 .cs-act:empty{display:none}
#view.cs23 .cs-hero .btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;border-radius:12px;padding:10px 18px;font-weight:650;background:#fff;color:#0A1733;border:1px solid #fff;box-shadow:0 8px 22px -10px rgba(0,0,0,.55)}
#view.cs23 .cs-hero .btn:hover{background:#EEF3FF}
#view.cs23 .cs-hero .btn svg{width:17px;height:17px}
#view.cs23 .cs-kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-top:20px}
#view.cs23 .cs-kpi{display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.10);min-width:0}
#view.cs23 .cs-ki{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.10);color:#BFD5FF}
#view.cs23 .cs-ki svg{width:20px;height:20px}
#view.cs23 .cs-kpi.t-ok .cs-ki{background:rgba(59,212,140,.16);color:#7BE7B5}
#view.cs23 .cs-kpi.t-bad .cs-ki{background:rgba(255,107,107,.16);color:#FF9C9C}
#view.cs23 .cs-kpi.t-warn .cs-ki{background:rgba(242,179,74,.16);color:#F6CC7E}
#view.cs23 .cs-kpi.t-gold .cs-ki{background:rgba(201,164,92,.18);color:#E6CF9E}
#view.cs23 .cs-kv{min-width:0}
#view.cs23 .cs-kv b{display:block;font-size:23px;line-height:1.15;font-weight:700;letter-spacing:-.02em;color:#fff;white-space:nowrap}
#view.cs23 .cs-kv span{display:block;font-size:11.5px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:rgba(214,226,250,.72);margin-top:2px}
#view.cs23 .cs-kv small{display:block;font-size:12.5px;color:rgba(214,226,250,.62);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

#view.cs23 .panel{border-radius:18px;border:1px solid var(--line);box-shadow:var(--cs-sh);padding:24px;margin-bottom:20px;background:var(--card)}
#view.cs23 .cs-h{display:flex;align-items:center;gap:12px;margin:0 0 18px;padding-bottom:16px;border-bottom:1px solid var(--line2);flex-wrap:wrap}
#view.cs23 .cs-hi{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:var(--pri);background:var(--pri-s);box-shadow:inset 0 0 0 1px rgba(26,92,255,.10)}
#view.cs23 .cs-hi svg{width:20px;height:20px}
#view.cs23 .cs-ht{flex:1;min-width:200px}
#view.cs23 .cs-ht h2{margin:0!important;font-size:17px;font-weight:700;letter-spacing:-.015em;color:var(--txt);display:flex;align-items:center;gap:8px}
#view.cs23 .cs-ht p{margin:3px 0 0;font-size:13px;line-height:1.5;color:var(--mut)}
#view.cs23 .cs-cont{display:inline-grid;place-items:center;min-width:24px;height:22px;padding:0 7px;border-radius:99px;font-size:12px;font-weight:700;background:var(--soft);color:var(--mut);border:1px solid var(--line)}
#view.cs23 .panel-head.cs-h h2{flex:none!important}

/* enquadramento */
#view.cs23 .cs-dist{display:flex;height:14px;border-radius:99px;overflow:hidden;background:var(--line2);gap:2px}
#view.cs23 .cs-dist i{display:block;height:100%;min-width:4px}
#view.cs23 .cs-c-ok{background:linear-gradient(90deg,#1BB57D,#0E8A5F)}
#view.cs23 .cs-c-bad{background:linear-gradient(90deg,#E96060,#C23B3B)}
#view.cs23 .cs-c-warn{background:linear-gradient(90deg,#F2B34A,#C98418)}
#view.cs23 .cs-c-gray{background:linear-gradient(90deg,#B3BBCE,#8A94AD)}
#view.cs23 .cs-leg{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:16px}
#view.cs23 .cs-leg>div{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:12px;border:1px solid var(--line2);background:var(--soft)}
#view.cs23 .cs-leg .cs-dot{flex:none;width:10px;height:10px;border-radius:50%}
#view.cs23 .cs-leg b{font-size:18px;font-weight:700;letter-spacing:-.01em;color:var(--txt)}
#view.cs23 .cs-leg span{display:block;font-size:12.5px;color:var(--mut)}
#view.cs23 .cs-leg em{margin-left:auto;font-style:normal;font-size:12.5px;font-weight:700;color:var(--mut)}

/* tabela */
#view.cs23 .tbl-wrap{border-radius:14px;border:1px solid var(--line);box-shadow:none;overflow:auto}
#view.cs23 .tbl-wrap table{border-collapse:separate;border-spacing:0;width:100%}
#view.cs23 .tbl-wrap th{background:var(--soft);font-size:11.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--mut);padding:13px 14px;border-bottom:1px solid var(--line);white-space:nowrap}
#view.cs23 .tbl-wrap td{padding:14px 14px;border-bottom:1px solid var(--line2);vertical-align:middle}
#view.cs23 .tbl-wrap tbody tr:last-child td{border-bottom:0}
#view.cs23 .tbl-wrap tbody tr:hover td{background:var(--hover)}
#view.cs23 .tbl-wrap td.n{font-variant-numeric:tabular-nums;white-space:nowrap}
#view.cs23 .cs-cargo{display:flex;align-items:center;gap:12px;min-width:200px}
#view.cs23 .cs-av{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-size:13px;font-weight:700;color:#fff;background:linear-gradient(135deg,#2E6BFF,#0C2C7A);box-shadow:0 6px 14px -8px rgba(12,44,122,.8)}
#view.cs23 .cs-cargo b{font-weight:650;font-size:14.5px}
#view.cs23 .cs-cargo .hint{margin-top:5px;display:inline-flex!important;align-items:center;gap:6px;padding:3px 9px;border-radius:8px;background:var(--bad-s);border:1px solid rgba(194,59,59,.18);font-size:12px;font-weight:600;max-width:270px;line-height:1.4}
#view.cs23 .cs-cargo .hint svg{width:13px;height:13px;flex:none}
#view.cs23 td.cs-med{font-weight:700;color:var(--txt)}
#view.cs23 .cs-pos{min-width:170px}
#view.cs23 .cs-trk>*,#view.cs23 .cs-amp>*{display:block;padding:0!important;margin:0!important;box-sizing:border-box;border-radius:0;background:none;min-height:0;line-height:normal}
#view.cs23 .cs-trk{position:relative;height:26px}
#view.cs23 .cs-trk::before{content:"";position:absolute;left:0;right:0;top:11px;height:4px;border-radius:99px;background:var(--line2)}
#view.cs23 .cs-trk>.cs-fx{position:absolute;top:9px;height:8px;border-radius:99px;background:linear-gradient(90deg,rgba(46,107,255,.28),rgba(12,44,122,.42))}
#view.cs23 .cs-trk>.cs-md{position:absolute;top:5px;width:2px;height:16px;border-radius:2px;background:var(--txt);opacity:.55;transform:translateX(-1px)}
#view.cs23 .cs-trk>.cs-p{position:absolute;top:8px;width:10px;height:10px;border-radius:50%;transform:translateX(-5px);border:2px solid var(--card);box-shadow:0 1px 3px rgba(10,23,51,.35)}
#view.cs23 .cs-trk>.cs-p.ok{background:var(--cs-ok)}#view.cs23 .cs-trk>.cs-p.bad{background:var(--cs-bad)}#view.cs23 .cs-trk>.cs-p.warn{background:var(--cs-warn)}
#view.cs23 .cs-amp{display:flex;justify-content:space-between;gap:8px;font-size:11.5px;color:var(--mut);margin-top:2px;white-space:nowrap}
#view.cs23 .cs-pes>svg{display:block}
#view.cs23 .cs-pes{display:inline-flex;align-items:center;gap:6px;font-weight:650}
#view.cs23 .cs-pes svg{width:15px;height:15px;color:var(--mut)}
#view.cs23 td .btn.cs-tag{display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:4px 11px;border-radius:99px;font-size:12.5px;font-weight:700;border:1px solid transparent;margin:2px 6px 2px 0;background:none}
#view.cs23 td .btn.cs-tag svg{width:13px;height:13px}
#view.cs23 td .btn.cs-tag.bad{background:var(--bad-s);color:var(--bad)!important;border-color:rgba(194,59,59,.2)}
#view.cs23 td .btn.cs-tag.warn{background:var(--warn-s);color:var(--warn)!important;border-color:rgba(168,106,18,.22)}
#view.cs23 td .btn.cs-tag:hover{filter:brightness(.96);text-decoration:underline}
#view.cs23 .pill{display:inline-flex;align-items:center;gap:6px;padding:4px 11px 4px 9px;font-weight:650;font-size:12.5px;border-radius:99px}
#view.cs23 .pill::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.85}
#view.cs23 .pill.ok{background:var(--ok-s);color:var(--ok);border:1px solid rgba(14,138,95,.18)}
#view.cs23 td .btn.cs-ed{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:6px 13px;border-radius:10px;font-size:13px;font-weight:650;background:var(--card);border:1px solid var(--line);color:var(--txt)!important;box-shadow:0 1px 2px rgba(10,23,51,.05)}
#view.cs23 td .btn.cs-ed:hover{border-color:#C3CAE0;background:var(--hover)}
#view.cs23 td .btn.cs-ed svg{width:14px;height:14px}
#view.cs23 .cs-legt{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:12.5px;color:var(--mut);margin-top:14px}
#view.cs23 .cs-legt span{display:inline-flex;align-items:center;gap:6px}
#view.cs23 .cs-legt i{display:inline-block;width:9px;height:9px;border-radius:50%}
#view.cs23 .cs-legt .cs-lf{width:22px;height:8px;border-radius:99px;background:linear-gradient(90deg,rgba(46,107,255,.28),rgba(12,44,122,.42))}
#view.cs23 .cs-legt .cs-lm{width:2px;height:12px;border-radius:2px;background:var(--txt);opacity:.55}

/* vazio */
#view.cs23 .cs-vazio{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:28px;align-items:center;padding:28px;border-radius:16px;border:1px dashed rgba(26,92,255,.35);background:linear-gradient(135deg,rgba(26,92,255,.05),rgba(26,92,255,.01))}
#view.cs23 .cs-vi{width:56px;height:56px;border-radius:16px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#2E6BFF,#0C2C7A);box-shadow:0 12px 24px -12px rgba(12,44,122,.9)}
#view.cs23 .cs-vi svg{width:26px;height:26px}
#view.cs23 .cs-vazio h3{margin:16px 0 6px;font-size:19px;font-weight:700;letter-spacing:-.015em;color:var(--txt)}
#view.cs23 .cs-vazio p{margin:0;font-size:14px;line-height:1.6;color:var(--mut);max-width:460px}
#view.cs23 .cs-vazio .btn{margin-top:18px;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:10px 18px;border-radius:12px;font-weight:650}
#view.cs23 .cs-vazio .btn svg{width:17px;height:17px}
#view.cs23 .cs-passos{list-style:none;margin:0;padding:0;display:grid;gap:10px;counter-reset:cs}
#view.cs23 .cs-passos li{display:flex;gap:14px;align-items:flex-start;padding:14px 16px;border-radius:14px;background:var(--card);border:1px solid var(--line);box-shadow:0 1px 2px rgba(10,23,51,.04)}
#view.cs23 .cs-passos li::before{counter-increment:cs;content:counter(cs);flex:none;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;font-size:13px;font-weight:700;color:var(--pri);background:var(--pri-s)}
#view.cs23 .cs-passos b{display:block;font-size:14px;color:var(--txt)}
#view.cs23 .cs-passos span{display:block;font-size:13px;line-height:1.5;color:var(--mut);margin-top:2px}

/* cargos sem faixa */
#view.cs23 .cs-chips{display:flex;gap:10px;flex-wrap:wrap}
#view.cs23 .cs-chips .btn{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:8px 10px 8px 12px;border-radius:12px;border:1px dashed #B9C3DD;background:var(--card);color:var(--txt);font-weight:650;box-shadow:none}
#view.cs23 .cs-chips .btn:hover{border-style:solid;border-color:var(--pri);background:var(--pri-s);color:var(--pri-d)}
#view.cs23 .cs-chips .btn svg{width:16px;height:16px;color:var(--pri)}
#view.cs23 .cs-chips .cs-q{font-size:12px;font-weight:700;padding:2px 8px;border-radius:99px;background:var(--soft);color:var(--mut);border:1px solid var(--line)}
#view.cs23 .cs-nota{display:flex;gap:10px;align-items:flex-start;margin:4px 2px 0;padding:12px 14px;border-radius:12px;background:var(--soft);border:1px solid var(--line2);font-size:13px;line-height:1.55;color:var(--mut)}
#view.cs23 .cs-nota svg{flex:none;width:17px;height:17px;color:var(--pri);margin-top:1px}

@media (max-width:760px){
  #view.cs23 .cs-hero{padding:18px 16px;border-radius:16px;margin-bottom:16px}
  #view.cs23 .cs-tx h2{font-size:20px}
  #view.cs23 .cs-act{justify-content:stretch;width:100%}
  #view.cs23 .cs-act .btn{flex:1 1 auto;justify-content:center}
  #view.cs23 .cs-kpis{grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
  #view.cs23 .cs-kpi{padding:12px;gap:10px}
  #view.cs23 .cs-kpi:last-child:nth-child(odd){grid-column:1/-1}
  #view.cs23 .cs-ki{width:34px;height:34px;border-radius:10px}
  #view.cs23 .cs-kv b{font-size:18px}
  #view.cs23 .cs-kv span{font-size:10.5px}
  #view.cs23 .cs-kv small{display:none}
  #view.cs23 .panel{padding:18px;border-radius:16px}
  #view.cs23 .cs-vazio{grid-template-columns:1fr;padding:20px;gap:18px}
  #view.cs23 .cs-vazio .btn{width:100%;justify-content:center}
  #view.cs23 .cs-leg{grid-template-columns:1fr 1fr}
  #view.cs23 .cs-cargo{min-width:160px}
  #view.cs23 .cs-cargo .hint{max-width:200px}
}
html[data-theme="dark"] #view.cs23 .cs-trk>.cs-fx,html[data-theme="dark"] #view.cs23 .cs-legt .cs-lf{background:linear-gradient(90deg,rgba(110,160,255,.45),rgba(80,130,255,.7))}
html[data-theme="dark"] #view.cs23 .cs-chips .btn{border-color:rgba(255,255,255,.22)}
@media print{#view.cs23 .cs-hero{display:none!important}}
`;

  function poeCss() {
    if (D.getElementById('cs23-css')) return;
    const st = D.createElement('style');
    st.id = 'cs23-css';
    st.textContent = CSS;
    D.head.appendChild(st);
  }

  const kpi = (k) => `<div class="cs-kpi ${k.t ? 't-' + k.t : ''}"><span class="cs-ki">${svg(I[k.ic])}</span><div class="cs-kv"><b>${E(k.v)}</b><span>${E(k.l)}</span>${k.s ? `<small>${E(k.s)}</small>` : ''}</div></div>`;
  const iniciais = (t) => String(t || '').trim().split(/\s+/).filter((w) => w.length > 2 || /^[A-ZÁÉÍÓÚ]/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || String(t || '?').slice(0, 1).toUpperCase();
  const pct = (a, t) => (t ? Math.round((a / t) * 100) : 0);

  /* dados só lidos, iguais aos que a tela usa */
  function dados() {
    const equipe = seguro(() => ativos().filter((a) => a.tipo !== 'pj'), []);
    const faixas = seguro(() => (typeof faixas65 === 'function' ? faixas65() : (S.data.config.cargosSal || [])), []);
    return { equipe, faixas };
  }
  function situacao(p, f) {
    const s = n0(p.salario);
    if (!f || !s) return null;
    return s < n0(f.min) ? 'bad' : (n0(f.max) && s > n0(f.max) ? 'warn' : 'ok');
  }

  function aplicarTela(view) {
    const kp = $1(':scope > .kpis', view);
    const secoes = $all(':scope > section.panel', view);
    const pFaixas = secoes.find((s) => /faixas salariais/i.test((s.querySelector('h2') || {}).textContent || ''));
    const pSem = secoes.find((s) => /cargos sem faixa/i.test((s.querySelector('h2') || {}).textContent || ''));
    if (!kp && !pFaixas) return;
    const { equipe, faixas } = dados();

    /* números: os mesmos quatro do resumo original */
    const vals = kp ? $all('.kpi > b', kp).map((b) => +String(b.textContent).replace(/\D/g, '') || 0) : [0, 0, 0, 0];
    const [dentro, abaixo, acima, semFaixa] = [vals[0] || 0, vals[1] || 0, vals[2] || 0, vals[3] || 0];
    const total = dentro + abaixo + acima + semFaixa;
    const linhasT = pFaixas ? $all('tbody > tr', pFaixas) : [];
    const nSem = pSem ? $all('[data-nc]', pSem).length : 0;

    /* faixa de abertura */
    let h = $1(':scope > .cs-hero', view);
    if (!h) {
      h = D.createElement('section');
      h.className = 'cs-hero';
      h.setAttribute('aria-label', 'Resumo de cargos e salários');
      h.innerHTML = `<div class="cs-top"><div class="cs-tx"><span class="cs-eye"><i></i>Remuneração</span><h2>Estrutura de cargos e salários</h2><p>Faixa salarial de cada cargo e o enquadramento da equipe: quem está dentro da faixa, abaixo do mínimo ou acima do máximo.</p></div><div class="cs-act"></div></div><div class="cs-kpis"></div>`;
      view.prepend(h);
    } else if (view.firstElementChild !== h) view.prepend(h);
    const kh = [
      { ic: 'ok', v: dentro, l: 'Dentro da faixa', s: total ? `${pct(dentro, total)}% da equipe` : '', t: 'ok' },
      { ic: 'baixo', v: abaixo, l: 'Abaixo do mínimo', s: abaixo ? 'pedem ajuste' : 'nenhum caso', t: abaixo ? 'bad' : 'ok' },
      { ic: 'cima', v: acima, l: 'Acima do máximo', s: acima ? 'pedem revisão' : 'nenhum caso', t: acima ? 'warn' : 'ok' },
      { ic: 'tag', v: semFaixa, l: 'Sem faixa', s: nSem ? `em ${nSem} ${nSem === 1 ? 'cargo' : 'cargos'}` : '', t: 'gold' },
      { ic: 'regua', v: faixas.length, l: 'Cargos com faixa', s: (faixas.length + nSem) ? `de ${faixas.length + nSem} cargos` : '' }
    ].map(kpi).join('');
    const kb = $1('.cs-kpis', h);
    if (kb.dataset.h !== kh) { kb.innerHTML = kh; kb.dataset.h = kh; }
    if (kp) kp.classList.add('cs-oculto');

    /* botão Nova faixa (o mesmo, mudado de lugar) */
    const bn = $1('#cs-n', view);
    const act = $1('.cs-act', h);
    if (bn && bn.parentNode !== act) {
      if (!bn.querySelector('svg')) bn.insertAdjacentHTML('afterbegin', svg(I.mais));
      act.appendChild(bn);
    }

    /* enquadramento da equipe */
    let pd = $1(':scope > .cs-enq', view);
    if (total && faixas.length) {
      if (!pd) {
        pd = D.createElement('section');
        pd.className = 'panel cs-enq';
        h.after(pd);
      } else if (pd.previousElementSibling !== h) h.after(pd);
      const seg = [['ok', dentro, 'Dentro da faixa'], ['bad', abaixo, 'Abaixo do mínimo'], ['warn', acima, 'Acima do máximo'], ['gray', semFaixa, 'Cargo sem faixa']];
      const ph = `<div class="cs-h"><span class="cs-hi">${svg(I.barras)}</span><div class="cs-ht"><h2>Enquadramento da equipe</h2><p>${total} ${total === 1 ? 'pessoa ativa' : 'pessoas ativas'} com salário no cadastro, comparadas com a faixa do cargo.</p></div></div>
        <div class="cs-dist" role="img" aria-label="${seg.map(([, v, l]) => `${l}: ${v}`).join(', ')}">${seg.filter(([, v]) => v).map(([c, v, l]) => `<i class="cs-c-${c}" style="flex:${v}" title="${E(l)}: ${v}"></i>`).join('')}</div>
        <div class="cs-leg">${seg.map(([c, v, l]) => `<div><span class="cs-dot cs-c-${c}"></span><div><b>${v}</b><span>${E(l)}</span></div><em>${pct(v, total)}%</em></div>`).join('')}</div>`;
      if (pd.dataset.h !== ph) { pd.innerHTML = ph; pd.dataset.h = ph; }
    } else if (pd) pd.remove();

    /* quadro das faixas */
    if (pFaixas) {
      const head = $1(':scope > .panel-head', pFaixas);
      const h2 = head && $1('h2', head);
      if (head && h2 && !head.dataset.cs) {
        head.dataset.cs = '1';
        head.classList.add('cs-h');
        const wrap = D.createElement('div');
        wrap.className = 'cs-ht';
        h2.style.flex = '';
        head.insertBefore(wrap, h2);
        wrap.appendChild(h2);
        wrap.insertAdjacentHTML('beforeend', '<p>Mínimo, médio e máximo de cada cargo e a posição de cada pessoa dentro da faixa.</p>');
        head.insertAdjacentHTML('afterbegin', `<span class="cs-hi">${svg(I.escada)}</span>`);
      }
      if (h2 && linhasT.length && !$1('.cs-cont', h2)) h2.insertAdjacentHTML('beforeend', `<span class="cs-cont">${linhasT.length}</span>`);

      const tb = $1('table', pFaixas);
      if (tb && !tb.dataset.cs) {
        tb.dataset.cs = '1';
        const thMax = $all('thead th', tb)[3];
        if (thMax) thMax.insertAdjacentHTML('afterend', '<th>Posição na faixa</th>');
        linhasT.forEach((tr, i) => {
          const f = faixas[i];
          const tds = tr.children;
          if (!f || tds.length < 7) return;
          /* cargo */
          const td0 = tds[0];
          const aviso = $1('.hint', td0);
          if (aviso && !aviso.querySelector('svg')) aviso.insertAdjacentHTML('afterbegin', svg(I.alerta));
          const cx = D.createElement('div');
          cx.className = 'cs-cargo';
          cx.innerHTML = `<span class="cs-av">${E(iniciais(f.cargo))}</span><div></div>`;
          while (td0.firstChild) cx.lastChild.appendChild(td0.firstChild);
          td0.appendChild(cx);
          tds[2].classList.add('cs-med');
          /* posição na faixa */
          const mn = n0(f.min), md = n0(f.med), mxR = n0(f.max);
          const mx = mxR > mn ? mxR : Math.max(md, mn) > mn ? Math.max(md, mn) : mn * 1.2 || 1;
          const pessoas = equipe.filter((p) => igual(p.cargo, f.cargo));
          const sal = pessoas.map((p) => n0(p.salario)).filter(Boolean);
          const lo = Math.min(mn, ...sal), hi = Math.max(mx, ...sal);
          const pad = (hi - lo) * 0.08 || mn * 0.05 || 1;
          const a = lo - pad, b = hi + pad;
          const x = (v) => Math.max(1, Math.min(99, ((v - a) / (b - a)) * 100));
          const pts = pessoas.filter((p) => n0(p.salario)).map((p) => `<i class="cs-p ${situacao(p, f)}" style="left:${x(n0(p.salario)).toFixed(1)}%" title="${E(p.nome)}: ${E(reais(n0(p.salario)))}"></i>`).join('');
          const amp = mn && mxR > mn ? Math.round(((mxR - mn) / mn) * 100) : null;
          const td = D.createElement('td');
          td.className = 'cs-pos';
          td.innerHTML = `<div class="cs-trk"><span class="cs-fx" style="left:${x(mn).toFixed(1)}%;width:${Math.max(1, x(mx) - x(mn)).toFixed(1)}%"></span>${md ? `<span class="cs-md" style="left:${x(md).toFixed(1)}%" title="Médio: ${E(reais(md))}"></span>` : ''}${pts}</div><div class="cs-amp"><span>${amp != null ? `Amplitude ${amp}%` : 'Sem máximo'}</span><span>${sal.length ? `${sal.length} ${sal.length === 1 ? 'pessoa' : 'pessoas'}` : 'ninguém no cargo'}</span></div>`;
          tds[3].after(td);
          /* pessoas */
          const tdP = tr.children[5];
          if (tdP && !tdP.querySelector('svg')) tdP.innerHTML = `<span class="cs-pes">${svg(I.pessoas)}${E(tdP.textContent.trim())}</span>`;
          /* situação e editar: mesmos botões, outro acabamento */
          $all('[data-ver]', tr).forEach((bt) => {
            const ruim = /abaixo/i.test(bt.textContent);
            bt.classList.add('cs-tag', ruim ? 'bad' : 'warn');
            bt.style.color = '';
            if (!bt.querySelector('svg')) bt.insertAdjacentHTML('afterbegin', svg(ruim ? I.baixo : I.cima));
          });
          const ed = $1('[data-ed]', tr);
          if (ed) { ed.classList.add('cs-ed'); if (!ed.querySelector('svg')) ed.insertAdjacentHTML('afterbegin', svg(I.pena)); }
        });
        const wrapT = tb.closest('.tbl-wrap') || tb;
        if (!$1('.cs-legt', pFaixas)) wrapT.insertAdjacentHTML('afterend', '<div class="cs-legt"><span><i class="cs-lf"></i>Faixa do cargo (mínimo ao máximo)</span><span><i class="cs-lm"></i>Médio</span><span><i style="background:var(--cs-ok)"></i>Dentro</span><span><i style="background:var(--cs-bad)"></i>Abaixo do mínimo</span><span><i style="background:var(--cs-warn)"></i>Acima do máximo</span></div>');
      }

      /* estado vazio */
      const vz = $1(':scope > .panel.empty', pFaixas);
      if (vz && !$1('.cs-vazio', pFaixas)) {
        vz.classList.add('cs-oculto');
        const pode = !!$1('#cs-n', view);
        const box = D.createElement('div');
        box.className = 'cs-vazio';
        box.innerHTML = `<div><span class="cs-vi">${svg(I.escada)}</span><h3>Monte a estrutura salarial da empresa</h3><p>Cadastre a faixa de cada cargo. O sistema compara com o salário de cada pessoa, mostra quem está fora da faixa e sugere o salário na promoção.</p>${pode ? `<button class="btn" type="button" data-cs-prim>${svg(I.mais)}Cadastrar a primeira faixa</button>` : ''}</div>
          <ol class="cs-passos"><li><div><b>Defina mínimo, médio e máximo</b><span>Um valor para cada cargo, igual ao nome do cadastro dos funcionários.</span></div></li><li><div><b>Veja o enquadramento da equipe</b><span>Quem está dentro da faixa, abaixo do mínimo ou acima do máximo.</span></div></li><li><div><b>Promova com segurança</b><span>Na promoção, o salário sugerido segue a faixa do novo cargo.</span></div></li></ol>`;
        vz.after(box);
        const prim = $1('[data-cs-prim]', box);
        if (prim) prim.onclick = () => { const b = D.getElementById('cs-n'); if (b) b.click(); };
      }
    }

    /* cargos sem faixa */
    if (pSem && !pSem.dataset.cs) {
      pSem.dataset.cs = '1';
      const h2 = $1(':scope > h2', pSem);
      if (h2) {
        const w = D.createElement('div');
        w.className = 'cs-h';
        w.innerHTML = `<span class="cs-hi">${svg(I.tag)}</span><div class="cs-ht"></div>`;
        pSem.insertBefore(w, h2);
        h2.style.marginBottom = '';
        $1('.cs-ht', w).appendChild(h2);
        h2.insertAdjacentHTML('beforeend', `<span class="cs-cont">${nSem}</span>`);
        $1('.cs-ht', w).insertAdjacentHTML('beforeend', '<p>Cargos da equipe que ainda não têm faixa. Clique em um cargo para cadastrar a faixa dele.</p>');
      }
      const row = $1(':scope > .row', pSem);
      if (row) row.classList.add('cs-chips');
      $all('[data-nc]', pSem).forEach((bt) => {
        if (bt.querySelector('svg')) return;
        const q = equipe.filter((p) => igual(p.cargo, bt.dataset.nc)).length;
        bt.insertAdjacentHTML('afterbegin', svg(I.mais));
        bt.insertAdjacentHTML('beforeend', `<span class="cs-q">${q} ${q === 1 ? 'pessoa' : 'pessoas'}</span>`);
      });
    }

    /* nota de rodapé */
    if (!$1(':scope > .cs-nota', view)) view.insertAdjacentHTML('beforeend', `<p class="cs-nota">${svg(I.info)}<span>A comparação usa o salário-base do cadastro de cada pessoa ativa. Funcionários PJ não entram na conta. O filtro de loja do topo também vale para esta tela.</span></p>`);
  }

  /* ---------------- aplicação ---------------- */
  let pendente = 0, obs = null;
  function aplicar() {
    pendente = 0;
    const view = D.getElementById('view');
    if (!view) return;
    if (S.view !== ROTA) { if (view.classList.contains('cs23')) view.classList.remove('cs23'); return; }
    if (obs) obs.disconnect();
    try {
      poeCss();
      view.classList.add('cs23');
      aplicarTela(view);
    } catch (e) { try { console.warn('[cs23]', e); } catch (x) { } }
    observar();
  }
  function agendar() { if (!pendente) pendente = setTimeout(aplicar, 30); }
  function observar() {
    const view = D.getElementById('view');
    if (!view) return;
    if (!obs) obs = new MutationObserver(agendar);
    obs.observe(view, { childList: true, subtree: true });
  }
  const goAntes = go;
  go = function () {
    const r = goAntes.apply(this, arguments);
    agendar();
    setTimeout(agendar, 120);
    return r;
  };
  observar();
  agendar();
})();
