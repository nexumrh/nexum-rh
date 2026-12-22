/* NEXUM RH · Programação anual de férias (22/12/2026)
   Botão "Programação do ano" na tela Férias. Abre o quadro do ano por loja: uma linha por funcionário, os 12 meses,
   as férias já programadas e o mês-limite do período concessivo. Avisa:
   - férias perto de vencer em dobro (saldo em aberto e nada programado antes do limite), com o mês sugerido;
   - duas pessoas da mesma loja e da mesma função de férias ao mesmo tempo.
   Só mostra (não grava nada); para programar continua o botão "Programar férias".
   Para tirar: apague a linha do script no index.html (e em src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof vFerias !== 'function' || typeof S === 'undefined' || typeof statusFerias !== 'function') return;
  const ESC = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const MES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const MESL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const isoD = (d) => { const x = d instanceof Date ? d : new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const pdL = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const somaD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fdL = (d) => (d ? isoD(d).split('-').reverse().join('/') : '—');
  const ICO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M7 13h3M7 17h3M14 13h3"/></svg>';
  const st = document.createElement('style');
  st.textContent = `.fa-g{width:100%;border-collapse:separate;border-spacing:0;font-size:12.5px}.fa-g th{font-size:11px;text-transform:uppercase;letter-spacing:.04em;opacity:.7;padding:6px 2px;text-align:center;background:var(--card,#fff)}.fa-wrap .fa-g th{position:sticky;top:0;z-index:1}
.fa-g th:first-child,.fa-g td:first-child{text-align:left;padding-right:10px;white-space:nowrap;max-width:190px;overflow:hidden;text-overflow:ellipsis}
.fa-g td{padding:3px 2px;border-bottom:1px solid var(--line,#EEF2F7)}.fa-c{height:22px;border-radius:5px;background:var(--bg2,#F1F5F9);position:relative}
.fa-c.on{background:#2563EB}.fa-c.sug{background:repeating-linear-gradient(135deg,#93C5FD 0 4px,#DBEAFE 4px 8px)}.fa-pl{margin:4px 0 12px;font-size:13.5px}.fa-pl summary{cursor:pointer;padding:6px 0}.fa-c.on.conf{background:#DC2626}.fa-c .lim{position:absolute;inset:-3px 40% -3px auto;width:3px;border-radius:2px;background:#D97706}
.fa-loja td{font-weight:700;padding-top:12px;font-size:12px;text-transform:uppercase;letter-spacing:.04em;opacity:.8}
.fa-leg{display:flex;flex-wrap:wrap;gap:14px;font-size:12.5px;margin:4px 0 12px}.fa-leg i{display:inline-block;width:14px;height:10px;border-radius:3px;margin-right:5px;vertical-align:middle}
.fa-al{border-radius:12px;padding:10px 12px;margin-bottom:8px;font-size:13.5px;line-height:1.5}.fa-al.bad{background:#FEF2F2;color:#7F1D1D}.fa-al.warn{background:#FFFBEB;color:#78350F}.fa-al.ok{background:#F0FDF4;color:#14532D}
.fa-top{display:flex;gap:8px;align-items:center;margin-bottom:10px}.fa-wrap{max-height:52vh;overflow:auto}`;
  document.head.appendChild(st);

  function periodos(colabId) {
    return (S.data.ferias || []).filter((f) => f.colabId === colabId && f.inicio).map((f) => { const i = pdL(f.inicio); return { i, f: somaD(i, (Number(f.dias) || 30) - 1), id: f.id }; }).filter((p) => p.i);
  }
  const cruza = (a, b) => a.i <= b.f && b.i <= a.f;

  function analisar(ano) {
    const lista = (typeof ativos === 'function' ? ativos() : S.data.colab).filter((c) => c.tipo !== 'pj').sort((a, b) => String(a.loja || '').localeCompare(String(b.loja || '')) || a.nome.localeCompare(b.nome));
    const per = new Map(lista.map((c) => [c.id, periodos(c.id)]));
    const conflitos = [], vencer = [], hojeD = (typeof hoje === 'function' ? hoje() : new Date());
    // conflitos: mesma loja e mesmo cargo, férias que se cruzam
    for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) {
      const a = lista[i], b = lista[j];
      if ((a.loja || '') !== (b.loja || '') || String(a.cargo || '').toLowerCase() !== String(b.cargo || '').toLowerCase() || !a.cargo) continue;
      for (const pa of per.get(a.id)) for (const pb of per.get(b.id)) if (cruza(pa, pb) && (pa.i.getFullYear() === ano || pa.f.getFullYear() === ano)) conflitos.push({ a, b, i: pa.i > pb.i ? pa.i : pb.i, ids: [a.id, b.id], pa, pb });
    }
    // perto de vencer em dobro: saldo em aberto e nada programado antes do limite
    for (const c of lista) {
      const s = statusFerias(c); if (!s || !s.saldo || !s.limite) continue;
      const lim = s.limite instanceof Date ? s.limite : pdL(s.limite); if (!lim) continue;
      const futuras = per.get(c.id).filter((p) => p.i >= hojeD && p.i <= lim);
      if (futuras.length) continue;
      if (lim > somaD(hojeD, 365)) continue; // só o que vence nos próximos 12 meses (ou já venceu)
      vencer.push({ c, lim, saldo: s.saldo, sug: null, vencida: lim < hojeD });
    }
    vencer.sort((a, b) => a.lim - b.lim);
    // mês sugerido (quem vence primeiro escolhe primeiro): o mês com menos gente da mesma loja de férias, nunca junto com
    // alguém da mesma função, terminando antes do limite; as sugestões já dadas contam como ocupadas para as próximas.
    const sugeridas = new Map();
    const ocupados = (o) => [...(per.get(o.id) || []), ...(sugeridas.get(o.id) || [])];
    for (const v of vencer) {
      const c = v.c; let melhor = null;
      for (let k = 1; k <= 14; k++) {
        const ini = new Date(hojeD.getFullYear(), hojeD.getMonth() + k, 1), fim = somaD(ini, Math.min(v.saldo, 30) - 1);
        if (fim > v.lim && !v.vencida) break;
        let nota = 0, mesmaFuncao = false;
        for (const o of lista) {
          if (o.id === c.id || (o.loja || '') !== (c.loja || '')) continue;
          if (!ocupados(o).some((p) => cruza(p, { i: ini, f: fim }))) continue;
          nota += 1;
          if (c.cargo && String(o.cargo || '').toLowerCase() === String(c.cargo).toLowerCase()) mesmaFuncao = true;
        }
        if (mesmaFuncao) continue;
        if (!melhor || nota < melhor.nota) melhor = { ini, fim, nota };
        if (v.vencida) break; // já venceu: o primeiro mês livre
      }
      if (melhor) { v.sug = melhor.ini; sugeridas.set(c.id, [{ i: melhor.ini, f: melhor.fim, id: 'sug' }]); }
    }
    return { lista, per, conflitos, vencer, sugeridas };
  }

  function quadro(ano) {
    const r = analisar(ano), confIds = new Set();
    r.conflitos.forEach((x) => { x.pa && confIds.add(x.a.id + '|' + x.pa.id); x.pb && confIds.add(x.b.id + '|' + x.pb.id); });
    let loja = null;
    const linhas = r.lista.map((c) => {
      const s = statusFerias(c), lim = s && s.saldo && s.limite ? (s.limite instanceof Date ? s.limite : pdL(s.limite)) : null;
      const cab = (c.loja || '') !== loja ? ((loja = c.loja || ''), `<tr class="fa-loja"><td colspan="13">${ESC(loja || 'Sem loja')}</td></tr>`) : '';
      const cel = MES.map((_, m) => {
        const i = new Date(ano, m, 1), f = new Date(ano, m + 1, 0);
        const ps = r.per.get(c.id).filter((p) => cruza(p, { i, f }));
        const conf = ps.some((p) => confIds.has(c.id + '|' + p.id));
        const sg = !ps.length && (r.sugeridas.get(c.id) || []).some((p) => cruza(p, { i, f }));
        const temLim = lim && lim.getFullYear() === ano && lim.getMonth() === m;
        return `<td><div class="fa-c ${ps.length ? 'on' : ''} ${conf ? 'conf' : ''} ${sg ? 'sug' : ''}" title="${ps.map((p) => fdL(p.i) + ' a ' + fdL(p.f)).join(', ')}${temLim ? (ps.length ? ' · ' : '') + 'limite ' + fdL(lim) : ''}">${temLim ? '<span class="lim"></span>' : ''}</div></td>`;
      }).join('');
      return `${cab}<tr><td title="${ESC(c.nome)} · ${ESC(c.cargo || '')}">${ESC(c.nome)}<div class="muted" style="font-size:11px">${ESC(c.cargo || '')}</div></td>${cel}</tr>`;
    }).join('');
    const hojeD = (typeof hoje === 'function' ? hoje() : new Date()), urg = somaD(hojeD, 120);
    const txtSug = (v) => (v.sug ? `${MESL[v.sug.getMonth()]} de ${v.sug.getFullYear()}` : 'sem mês livre antes do limite');
    const al = [
      ...r.vencer.filter((v) => v.vencida || v.lim <= urg).map((v) => `<div class="fa-al ${v.vencida ? 'bad' : 'warn'}"><b>${ESC(v.c.nome)}</b>: ${v.saldo} dias em aberto, ${v.vencida ? 'venceram em' : 'limite em'} ${fdL(v.lim)}${v.vencida ? ' (já em dobro)' : ''}. Sugestão: ${txtSug(v)}.</div>`),
      ...r.conflitos.slice(0, 20).map((x) => `<div class="fa-al bad"><b>${ESC(x.a.nome)}</b> e <b>${ESC(x.b.nome)}</b> (${ESC(x.a.cargo)}${x.a.loja ? ', ' + ESC(x.a.loja) : ''}) de férias ao mesmo tempo a partir de ${fdL(x.i)}.</div>`),
    ];
    const plano = r.vencer.filter((v) => !(v.vencida || v.lim <= urg));
    const tabPlano = plano.length ? `<details class="fa-pl"><summary><b>Sugestão para quem tem saldo</b> · ${plano.length} pessoa(s), espalhadas para não esvaziar a loja</summary><table class="fa-g" style="margin-top:6px"><thead><tr><th>Funcionário</th><th style="text-align:left">Saldo</th><th style="text-align:left">Limite</th><th style="text-align:left">Sair em</th></tr></thead><tbody>${plano.map((v) => `<tr><td>${ESC(v.c.nome)}</td><td>${v.saldo} dias</td><td>${fdL(v.lim)}</td><td>${txtSug(v)}</td></tr>`).join('')}</tbody></table></details>` : '';
    return `<div class="fa-top"><button class="btn ghost sm" data-fa="${ano - 1}">‹ ${ano - 1}</button><b style="flex:1;text-align:center;font-size:16px">${ano}</b><button class="btn ghost sm" data-fa="${ano + 1}">${ano + 1} ›</button></div>
      ${al.length ? al.join('') : '<div class="fa-al ok">Nenhum aviso urgente: ninguém vence nos próximos 4 meses e nenhuma férias cruzada na mesma função.</div>'}
      ${tabPlano}
      <div class="fa-leg"><span><i style="background:#2563EB"></i>Férias programadas</span><span><i style="background:#DC2626"></i>Cruza com colega da mesma função</span><span><i style="background:repeating-linear-gradient(135deg,#93C5FD 0 4px,#DBEAFE 4px 8px)"></i>Sugestão</span><span><i style="background:#D97706;width:4px"></i>Limite do período concessivo</span></div>
      <div class="fa-wrap">${r.lista.length ? `<table class="fa-g"><thead><tr><th>Funcionário</th>${MES.map((m) => `<th>${m}</th>`).join('')}</tr></thead><tbody>${linhas}</tbody></table>` : '<p class="muted">Nenhum funcionário CLT ativo.</p>'}</div>`;
  }

  function abrir(ano) {
    const corpo = () => quadro(ano);
    modal('Programação anual de férias', `<div id="fa-corpo">${corpo()}</div>`, {
      size: 'lg', foot: (typeof podeEditar === 'function' && podeEditar() && typeof can === 'function' && can('admin', 'rh')) ? '<button class="btn" id="fa-prog">Programar férias</button>' : '',
      onMount: (m) => {
        const ligar = () => m.querySelectorAll('[data-fa]').forEach((b) => (b.onclick = () => { ano = Number(b.dataset.fa); m.querySelector('#fa-corpo').innerHTML = corpo(); ligar(); }));
        ligar();
        const p = m.querySelector('#fa-prog'); if (p) p.onclick = () => { closeModal(); setTimeout(() => { const b = document.getElementById('f-prog'); if (b) b.click(); }, 60); };
      },
    });
  }

  const vf = vFerias;
  vFerias = function (a) {
    const r = vf.apply(this, arguments);
    try {
      const h = a && a.querySelector ? a.querySelector('.panel-head') : null;
      if (h && !h.querySelector('#f-ano')) {
        const b = document.createElement('button'); b.className = 'btn ghost'; b.id = 'f-ano'; b.innerHTML = ICO + ' Programação do ano'; b.style.marginRight = '8px';
        b.onclick = () => abrir((typeof hoje === 'function' ? hoje() : new Date()).getFullYear());
        const prog = h.querySelector('#f-prog'); prog ? h.insertBefore(b, prog) : h.appendChild(b);
      }
    } catch (err) { console.warn('[NEXUM férias do ano]', err); }
    return r;
  };
})();
