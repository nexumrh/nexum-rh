/* =====================================================================
   NEXUM RH: pesquisa de clima do mês, anônima, com o painel por loja (27/12/2026).
   - Portal (modulos/portal-clima-27dez.js): nota de 0 a 10 e comentário opcional, uma vez por mês.
   - Aqui, em Portal > Pesquisas: ligar/desligar, dia em que abre, participação do mês em andamento,
     resultado por loja dos meses fechados, evolução dos últimos meses e comentários (sem loja e sem nome).
   - Anônima de verdade (regras COLAR-TUDO-27-dez-v17): o RH não lê quem respondeu; as somas da loja só
     aparecem depois que o mês acaba e com 3 respostas ou mais; o gestor não vê (só admin e rh).
   - Com a pesquisa ligada, o termômetro antigo (1 a 5) para de abrir sozinho e o quadro dele some.
   - Quando a pesquisa abre, o RH (admin ou rh) manda um aviso no celular dos funcionários, uma vez por mês.
   Voltar: tirar a linha <script src="modulos/rh-clima-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rhClima27 || typeof vPortal !== 'function') return;
  window.__rhClima27 = true;
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { } };
  const tx = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MIN = 3;
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const agoraBR = () => new Date(Date.now() - 3 * 3600e3);
  const mesBR = () => agoraBR().toISOString().slice(0, 7);
  const somaMes = (m, n) => { const a = +m.slice(0, 4), b = +m.slice(5, 7) - 1 + n; const d = new Date(Date.UTC(a, b, 1)); return d.toISOString().slice(0, 7); };
  const nomeMes = m => MESES[+m.slice(5, 7) - 1];
  const curto = m => nomeMes(m).slice(0, 3);
  const num = v => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const cfg = () => { const c = ((window.S && S.data && S.data.config) || {}).clima || {}; return { on: c.on !== false, dia: Math.min(28, Math.max(1, +c.dia || 20)) }; };
  const podeVer = () => { try { return typeof can === 'function' && can('admin', 'rh'); } catch (e) { return false; } };
  const fbOk = () => typeof FB_ON !== 'undefined' && FB_ON && window.FB && FB.db && FB.tid;
  const lojas = () => { const l = (((S.data || {}).config || {}).lojas || []).map(x => ({ id: x.id, nome: x.nome || 'Loja' })); l.push({ id: 'geral', nome: l.length ? 'Sem loja no cadastro' : 'Empresa' }); return l; };

  const css = document.createElement('style');
  css.textContent = '#cl27r .cl-top{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}#cl27r h2{margin:0}' +
    '#cl27r .cl-ic{flex:none;width:40px;height:40px;border-radius:12px;background:#EEF3FF;color:var(--pri,#1F5FE8);display:flex;align-items:center;justify-content:center}' +
    '#cl27r .cl-cfg{display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:13.5px}#cl27r .cl-cfg select{min-height:36px;padding:4px 8px}' +
    '#cl27r .cl-and{display:flex;gap:10px;align-items:center;background:#F5F8FF;border:1px solid #DCE5F7;border-radius:12px;padding:10px 14px;margin:14px 0;font-size:14px;line-height:1.45}' +
    '#cl27r .cl-and svg{flex:none;color:var(--pri,#1F5FE8)}#cl27r .cl-meses{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 14px}' +
    '#cl27r .cl-meses button{border:1px solid var(--line,#E2E7F1);background:#fff;border-radius:999px;padding:6px 14px;font:inherit;font-size:13px;cursor:pointer;color:inherit;min-height:34px}' +
    '#cl27r .cl-meses button.on{background:var(--pri,#1F5FE8);border-color:var(--pri,#1F5FE8);color:#fff;font-weight:600}' +
    '#cl27r .cl-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}#cl27r .cl-k div{border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:10px 12px}' +
    '#cl27r .cl-k b{display:block;font-size:22px;line-height:1.2}#cl27r .cl-k span{font-size:12.5px;color:#5A6680}' +
    '#cl27r table{width:100%;border-collapse:collapse;font-size:14px}#cl27r th{text-align:left;font-size:12px;color:#5A6680;font-weight:600;padding:6px 8px;border-bottom:1px solid var(--line,#E2E7F1)}' +
    '#cl27r td{padding:9px 8px;border-bottom:1px solid var(--line,#EEF1F7);vertical-align:middle}#cl27r .cl-bar{display:flex;height:10px;border-radius:6px;overflow:hidden;background:#EEF1F7;min-width:120px}' +
    '#cl27r .cl-bar i{display:block;height:100%}#cl27r .cl-r{background:#D93025}#cl27r .cl-a{background:#E8912D}#cl27r .cl-g{background:#0F9D58}' +
    '#cl27r .cl-esc{color:#5A6680;font-size:13px}#cl27r .cl-sobe{color:#0F7A45;font-weight:600}#cl27r .cl-desce{color:#C5221F;font-weight:600}' +
    '#cl27r .cl-ev{display:flex;gap:12px;align-items:flex-end;height:120px;margin:8px 0 4px}#cl27r .cl-ev div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;height:100%;font-size:12px}' +
    '#cl27r .cl-ev em{display:block;width:100%;max-width:46px;border-radius:7px 7px 0 0;font-style:normal}' +
    '#cl27r .cl-com{list-style:none;margin:0;padding:0;display:grid;gap:8px}#cl27r .cl-com li{border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:10px 12px;white-space:pre-wrap;font-size:14px;line-height:1.45}' +
    '#cl27r h3{font-size:15px;margin:18px 0 8px}#cl27r .cl-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:#5A6680;margin-top:8px}#cl27r .cl-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}' +
    '@media(max-width:720px){#cl27r .cl-k{grid-template-columns:repeat(2,minmax(0,1fr))}#cl27r .cl-tab{overflow-x:auto}}';
  document.head.appendChild(css);
  const SV = (p, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = SV('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>');
  const IC_REL = SV('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 18);
  const IC_CAD = SV('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 16);

  /* ---------- leitura (com cache na sessão) ---------- */
  const cache = {};
  // as regras v17 aceitam regrasVersao/2026-12-27a: sem elas o Portal não consegue gravar a resposta
  let regrasP = null;
  const regrasOk = () => regrasP || (regrasP = fbOk() ? FB.db.doc('regrasVersao/2026-12-27a').get().then(() => true, () => { regrasP = null; return false; }) : Promise.resolve(false));
  function lerAgg(m) {
    const k = 'a' + m;
    if (cache[k]) return cache[k];
    return (cache[k] = Promise.all(lojas().map(l => FB.col('climaAgg').doc(m + '_' + l.id).get()
      .then(d => d.exists ? { loja: l, ok: true, d: d.data() } : { loja: l, ok: false })
      .catch(() => ({ loja: l, ok: false })))));
  }
  function lerConta(m, fresco) {
    const k = 'c' + m;
    if (cache[k] && !fresco) return cache[k];
    return (cache[k] = FB.col('climaConta').doc(m).get().then(d => d.exists ? (+d.data().n || 0) : 0).catch(() => null));
  }
  function lerCom(m) {
    const k = 'm' + m;
    if (cache[k]) return cache[k];
    return (cache[k] = FB.col('climaCom').where('mes', '==', m).limit(300).get()
      .then(s => s.docs.map(d => String(d.data().texto || '')).filter(Boolean).sort(() => Math.random() - .5))
      .catch(() => null));
  }
  function resumo(lst) {
    const v = lst.filter(x => x.ok), t = { n: 0, soma: 0, r: 0, a: 0, g: 0 };
    v.forEach(x => { const d = x.d, h = d.h || {}; t.n += +d.n || 0; t.soma += +d.soma || 0; for (let i = 0; i <= 10; i++) { const q = +h[i] || 0; if (i <= 6) t.r += q; else if (i <= 8) t.a += q; else t.g += q; } });
    t.media = t.n ? t.soma / t.n : null; t.lojasVis = v.length;
    return t;
  }
  const faixa = d => { const h = d.h || {}; let r = 0, a = 0, g = 0; for (let i = 0; i <= 10; i++) { const q = +h[i] || 0; if (i <= 6) r += q; else if (i <= 8) a += q; else g += q; } return { r, a, g }; };
  const corMedia = v => v == null ? 'var(--line,#E2E7F1)' : v >= 8 ? '#0F9D58' : v >= 7 ? '#E8912D' : '#D93025';

  /* ---------- quadro ---------- */
  let mesSel = null;
  function quadroBase() {
    const c = cfg(), m = mesBR(), dias = [1, 5, 10, 15, 20, 25];
    return `<section class="panel" id="cl27r"><div class="cl-top"><span class="cl-ic">${IC}</span><div style="flex:1;min-width:220px"><h2>Pesquisa de clima do mês</h2>
      <p class="hint" style="margin:4px 0 0">Nota de 0 a 10 pelo Portal, com comentário opcional. Anônima: o sistema não guarda quem deu qual nota. O resultado do mês aparece no dia 1º do mês seguinte, só das lojas com ${MIN} respostas ou mais.</p></div>
      <div class="cl-cfg"><label class="row" style="gap:6px"><input type="checkbox" id="cl27-on" ${c.on ? 'checked' : ''}> Ligada</label>
      <label class="row" style="gap:6px">Abre no dia <select class="inp" id="cl27-dia" ${c.on ? '' : 'disabled'}>${dias.map(d => `<option value="${d}" ${d === c.dia ? 'selected' : ''}>${d}</option>`).join('')}</select></label></div></div>
      <div id="cl27-and" class="cl-and">${IC_REL}<span>Carregando…</span></div>
      <div id="cl27-res"><p class="hint">Carregando o resultado…</p></div></section>`;
  }

  function montar(t) {
    if (!podeVer() || !t || t.querySelector('#cl27r')) return;
    const ref = t.querySelector('#tm35') || t.querySelector(':scope > .tabs');
    if (ref) ref.insertAdjacentHTML(ref.id === 'tm35' ? 'beforebegin' : 'afterend', quadroBase());
    else t.insertAdjacentHTML('afterbegin', quadroBase());
    const q = t.querySelector('#cl27r');
    const tm = t.querySelector('#tm35');
    const esconderTermo = () => { if (tm) regrasOk().then(ok => { tm.style.display = ok && cfg().on ? 'none' : ''; }); };
    esconderTermo();
    const ed = typeof podeEditar === 'function' ? podeEditar() : true;
    const on = q.querySelector('#cl27-on'), dia = q.querySelector('#cl27-dia');
    if (!ed) { on.disabled = true; dia.disabled = true; }
    on.onchange = () => {
      S.data.config.clima = Object.assign({}, S.data.config.clima || {}, { on: on.checked, dia: +dia.value || 20 });
      save('config');
      try { audit(on.checked ? 'Ligou a pesquisa de clima do mês' : 'Desligou a pesquisa de clima do mês'); } catch (e) { eng(e); }
      toast(on.checked ? `A pesquisa abre no Portal todo dia ${dia.value}.` : 'Pesquisa de clima desligada.');
      dia.disabled = !on.checked;
      esconderTermo();
      andamento(q); avisarAbertura();
    };
    dia.onchange = () => {
      S.data.config.clima = Object.assign({}, S.data.config.clima || {}, { on: true, dia: +dia.value || 20 });
      save('config');
      try { audit(`Pesquisa de clima: abre no dia ${dia.value}`); } catch (e) { eng(e); }
      toast(`A pesquisa abre no Portal todo dia ${dia.value}.`);
      andamento(q); avisarAbertura();
    };
    if (!fbOk()) {
      q.querySelector('#cl27-and').innerHTML = `${IC_REL}<span>Na demonstração, a pesquisa não guarda respostas.</span>`;
      q.querySelector('#cl27-res').innerHTML = '';
      return;
    }
    andamento(q);
    resultado(q);
  }

  async function andamento(q) {
    const box = q.querySelector('#cl27-and'); if (!box) return;
    const c = cfg(), m = mesBR();
    if (!c.on) { box.innerHTML = `${IC_REL}<span>A pesquisa está desligada: o Portal não mostra a pergunta.</span>`; return; }
    if (!fbOk()) return;
    if (!(await regrasOk())) { box.innerHTML = `${IC_REL}<span>A pesquisa começa quando as regras novas do Firebase forem coladas (pacote de 27/12). Até lá o Portal não mostra a pergunta.</span>`; return; }
    const n = await lerConta(m, true);
    const tot = (S.data.colab || []).filter(x => x.status !== 'desligado' && x.status !== 'admissao').length;
    const abre = agoraBR().getUTCDate() >= c.dia;
    const fim = `O resultado de ${nomeMes(m)} aparece em 1º de ${nomeMes(somaMes(m, 1))}.`;
    box.innerHTML = `${IC_REL}<span>${n == null ? `Para a pesquisa funcionar, as regras novas do Firebase precisam estar coladas.`
      : abre ? `<b>${nomeMes(m)[0].toUpperCase() + nomeMes(m).slice(1)} em andamento:</b> ${n} de ${tot} funcionário${tot === 1 ? '' : 's'} responderam até agora (${pct(n, tot)}%). ${fim}`
        : `A pesquisa de ${nomeMes(m)} abre no Portal no dia ${c.dia}. ${n ? `${n} já responderam. ` : ''}${fim}`}</span>`;
  }

  async function resultado(q) {
    const box = q.querySelector('#cl27-res'); if (!box) return;
    const atual = mesBR(), meses = Array.from({ length: 6 }, (_, i) => somaMes(atual, -1 - i));
    const dados = await Promise.all(meses.map(m => lerAgg(m).then(l => ({ m, l, r: resumo(l) }))));
    if (!q.isConnected) return;
    const comDado = dados.filter(x => x.r.n > 0);
    if (!comDado.length) {
      box.innerHTML = `<p class="hint" style="margin:0">${IC_CAD} Ainda não há resultado de um mês fechado com ${MIN} respostas ou mais numa loja. O primeiro aparece no dia 1º do mês seguinte à primeira pesquisa.</p>`;
      return;
    }
    if (!mesSel || !dados.some(x => x.m === mesSel)) mesSel = comDado[0].m;
    const sel = dados.find(x => x.m === mesSel), ant = dados.find(x => x.m === somaMes(mesSel, -1));
    const r = sel.r, conta = await lerConta(mesSel);
    const coms = await lerCom(mesSel);
    if (!q.isConnected) return;
    const ordem = dados.slice().reverse();
    const linhas = sel.l.filter(x => x.loja.id !== 'geral' || x.ok).map(x => {
      if (!x.ok) return `<tr><td>${tx(x.loja.nome)}</td><td colspan="4" class="cl-esc">${IC_CAD} Menos de ${MIN} respostas: escondido para proteger quem respondeu</td></tr>`;
      const d = x.d, md = d.soma / d.n, f = faixa(d);
      const a = ant && ant.l.find(y => y.loja.id === x.loja.id && y.ok);
      const mda = a ? a.d.soma / a.d.n : null, dif = mda == null ? null : md - mda;
      const var_ = dif == null ? '<span class="cl-esc">—</span>' : Math.abs(dif) < .05 ? '<span class="cl-esc">igual</span>' : `<span class="${dif > 0 ? 'cl-sobe' : 'cl-desce'}">${dif > 0 ? '+' : '−'}${num(Math.abs(dif))}</span>`;
      return `<tr><td>${tx(x.loja.nome)}</td><td><b style="color:${corMedia(md)}">${num(md)}</b></td><td>${d.n}</td>
        <td><div class="cl-bar" title="${f.r} de 0 a 6, ${f.a} de 7 a 8, ${f.g} de 9 a 10"><i class="cl-r" style="width:${pct(f.r, d.n)}%"></i><i class="cl-a" style="width:${pct(f.a, d.n)}%"></i><i class="cl-g" style="width:${pct(f.g, d.n)}%"></i></div></td><td>${var_}</td></tr>`;
    }).join('');
    const escondidas = sel.l.filter(x => !x.ok && x.loja.id !== 'geral').length;
    box.innerHTML = `<div class="cl-meses" role="tablist" aria-label="Mês">${ordem.map(x => `<button type="button" data-m="${x.m}" class="${x.m === mesSel ? 'on' : ''}" ${x.r.n ? '' : 'title="Sem resultado"'}>${nomeMes(x.m)[0].toUpperCase() + nomeMes(x.m).slice(1)}</button>`).join('')}</div>
      <div class="cl-k"><div><b style="color:${corMedia(r.media)}">${r.media == null ? '—' : num(r.media)}</b><span>média de 0 a 10</span></div>
        <div><b>${conta == null ? r.n : conta}</b><span>pessoas responderam</span></div>
        <div><b>${pct(r.g, r.n)}%</b><span>muito satisfeitos (9 e 10)</span></div>
        <div><b>${pct(r.r, r.n)}%</b><span>insatisfeitos (0 a 6)</span></div></div>
      ${escondidas ? `<p class="hint" style="margin:-4px 0 10px">A média, os satisfeitos e os insatisfeitos contam só as lojas que aparecem abaixo (com ${MIN} respostas ou mais).</p>` : ''}
      <div class="cl-tab"><table><thead><tr><th>Loja</th><th>Média</th><th>Respostas</th><th>Notas</th><th>Mês anterior</th></tr></thead><tbody>${linhas}</tbody></table></div>
      <div class="cl-leg"><span><i class="cl-r"></i>0 a 6</span><span><i class="cl-a"></i>7 a 8</span><span><i class="cl-g"></i>9 a 10</span></div>
      <h3>Evolução da média</h3>
      <div class="cl-ev">${ordem.map(x => `<div><b>${x.r.media == null ? '—' : num(x.r.media)}</b><em style="background:${corMedia(x.r.media)};height:${x.r.media == null ? 4 : Math.max(6, x.r.media / 10 * 100)}%"></em><span class="hint">${curto(x.m)}</span></div>`).join('')}</div>
      <h3>Comentários de ${nomeMes(mesSel)}</h3>
      ${coms == null ? `<p class="hint">Os comentários aparecem quando ${MIN} pessoas ou mais respondem no mês.</p>`
        : coms.length ? `<p class="hint" style="margin:-2px 0 8px">Sem nome, sem loja e sem a nota, em ordem aleatória.</p><ul class="cl-com">${coms.map(c => `<li>${tx(c)}</li>`).join('')}</ul>`
          : '<p class="hint">Ninguém deixou comentário neste mês.</p>'}`;
    box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mesSel = b.dataset.m; resultado(q); });
  }

  /* ---------- Portal > Pesquisas ---------- */
  const oV = vPortal;
  vPortal = function (t, a) {
    const r = oV.apply(this, arguments);
    try { if ('pesq' === (a || S.portalAba)) montar(t); } catch (e) { eng(e); }
    return r;
  };

  /* ---------- abertura do mês: desliga o termômetro antigo e avisa no celular ---------- */
  let feito = '', checando = false, regrasSim = false;
  function avisarAbertura() {
    try {
      if (!window.S || !S.tenant || !S.data || !S.data.config || !podeVer()) return false;
      if (typeof podeEditar === 'function' && !podeEditar()) return true;
      if (!fbOk()) return true;
      if (!regrasSim) {
        if (!checando) { checando = true; regrasOk().then(ok => { checando = false; if (ok) { regrasSim = true; avisarAbertura(); } }); }
        return true;
      }
      const c = cfg(), m = mesBR(), conf = S.data.config;
      if (feito === m + (c.on ? '1' : '0') + c.dia) return true;
      let mudou = false;
      if (c.on && conf.termometro !== false) { conf.termometro = false; mudou = true; }
      if (c.on && agoraBR().getUTCDate() >= c.dia && conf.climaAviso !== m) {
        conf.climaAviso = m; mudou = true;
        try { pushEnviar({ todos: !0 }, 'Pesquisa de clima do mês', 'Dê uma nota de 0 a 10 para o seu mês. Ninguém fica sabendo quem respondeu.', PUSH_PORTAL, 'clima-' + m); } catch (e) { eng(e); }
        try { audit(`Pesquisa de clima de ${nomeMes(m)} aberta no Portal`); } catch (e) { eng(e); }
      }
      if (mudou) save('config');
      feito = m + (c.on ? '1' : '0') + c.dia;
      return true;
    } catch (e) { eng(e); return true; }
  }
  let tent = 0;
  const tm = setInterval(() => { if (avisarAbertura() || ++tent > 600) clearInterval(tm); }, 1000);
  setInterval(avisarAbertura, 30 * 60e3);
})();
