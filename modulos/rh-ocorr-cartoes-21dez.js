/* NEXUM RH · Advertências, Suspensões e Ocorrências em cartões (21/12/2026)
   Pedido dela: a tela de Advertências estava "esquisita, nada profissional e moderna" (descrição
   espremida numa coluna estreita e botões espalhados).
   Este arquivo só muda a APARÊNCIA das telas que usam a mesma lista (Advertências, Suspensões
   Disciplinares, Atestados, Ocorrências e Ocorrências de contratados):
   - cada registro vira um cartão (data, funcionário, tipo, situação da ciência, descrição com "Ver mais");
   - os botões ficam juntos no rodapé do cartão (Excluir separado, à direita);
   - filtros por funcionário, período e ciência, números no topo e aviso de reincidência novo.
   Os dados, o documento impresso, a ciência pelo Portal, o e-mail e a exclusão continuam exatamente
   os mesmos: os botões originais são só mudados de lugar (com os mesmos comandos).
   Para voltar ao visual antigo: abrir o sistema com ?visual=antigo, ou tirar a linha
   <script src="modulos/rh-ocorr-cartoes-21dez.js"> do index.html. */
(function () {
  'use strict';
  if (typeof vOcorr !== 'function' || typeof S === 'undefined') return;
  try { if (/[?&]visual=antigo\b/.test(location.search)) return; } catch (e) { }
  const D = document;
  const E = (v) => (typeof esc === 'function' ? esc(v) : String(v == null ? '' : v));
  const svg = (p) => `<svg class="oc-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    env: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    clip: '<path d="m21 11-8.6 8.6a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.6 8.6a2 2 0 0 1-2.8-2.8L15.5 7"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    nao: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
    relo: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    papel: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    alerta: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5M12 18h.01"/>',
    filtro: '<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/>',
    usr: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    seta: '<path d="m6 9 6 6 6-6"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    grupo: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2.2.6 3.5 2.4 3.5 5.4"/>',
    limpar: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  const DISC = ['advertencia', 'suspensao'];
  // cor e ícone de cada tipo (sem emoji)
  const COR = { advertencia: 'warn', suspensao: 'bad', falta: 'bad', atraso: 'warn', elogio: 'ok', atestado: 'pri', abono: 'pri', outro: 'mut' };
  const corTipo = (t) => COR[t] || (/^lic_|afast/.test(t) ? 'pri' : 'mut');
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const filtros = {}; // por tela, para manter a escolha quando a lista é refeita

  function lista(e, o) {
    const cont = typeof CONTRATADOS !== 'undefined' ? CONTRATADOS : [];
    return (S.data.ocorr || []).filter((x) => {
      const c = colabById(x.colabId) || {};
      return (!o || ((!o.tipo || x.tipo === o.tipo) && (!o.contratados || cont.includes(c.tipo)))) && (!e || x.tipo === e);
    }).sort((a, b) => b.data.localeCompare(a.data));
  }
  // mesma regra da ciência que a tela já usa (documento no Portal ou aceite registrado)
  function ciencia(x) {
    if (!DISC.includes(x.tipo)) return null;
    const d = x.docId && (S.data.docs || []).find((z) => z.id === x.docId);
    const t = (S.data.assin || []).filter((z) => z.tipo === 'ocorr' && z.ref === x.id).sort((p, q) => String(q.em).localeCompare(String(p.em)))[0];
    if (d && d.status === 'assinado') return { k: 'ok', em: (d.assinatura || {}).em };
    if (d && d.status === 'recusado') return { k: 'rec' };
    if (t) return t.aceito ? { k: 'ok', em: t.em } : { k: 'rec' };
    if ((colabById(x.colabId) || {}).portal) return { k: 'agu' };
    return { k: 'papel' };
  }
  function chipCiencia(ci) {
    if (!ci) return '';
    if (ci.k === 'ok') return `<span class="oc-chip ok">${svg(I.ok)}Ciente${ci.em ? ' em ' + new Date(ci.em).toLocaleDateString('pt-BR') : ''}</span>`;
    if (ci.k === 'rec') return `<span class="oc-chip bad">${svg(I.nao)}Recusou a ciência</span>`;
    if (ci.k === 'agu') return `<span class="oc-chip warn">${svg(I.relo)}Aguardando ciência</span>`;
    return `<span class="oc-chip mut" title="Sem acesso ao Portal: imprima para assinar">${svg(I.papel)}Ciência no papel</span>`;
  }
  const lojaNome = (id) => { try { const l = ((S.data.config || {}).lojas || []).find((z) => z.id === id); return l ? l.nome : ''; } catch (e) { return ''; } };
  const haDias = (d) => { const n = diffD(pd(d), hoje()); return n <= 0 ? (n === 0 ? 'hoje' : 'agendada') : n === 1 ? 'ontem' : n < 30 ? `há ${n} dias` : n < 365 ? `há ${Math.round(n / 30)} ${Math.round(n / 30) === 1 ? 'mês' : 'meses'}` : `há ${Math.floor(n / 365)} ${Math.floor(n / 365) === 1 ? 'ano' : 'anos'}`; };
  function metas(x) {
    const m = [];
    if (x.num && DISC.includes(x.tipo)) m.push(['Nº', `${x.num}/${String(x.data || '').slice(0, 4)}`]);
    try { if (x.motivo && typeof MOTIVOS_DISC !== 'undefined' && MOTIVOS_DISC[x.motivo]) m.push(['Motivo', MOTIVOS_DISC[x.motivo].t]); } catch (e) { }
    if (x.tipo === 'suspensao' && x.dias) {
      const ini = x.inicio || x.data; const fim = iso(addD(pd(ini), x.dias - 1));
      m.push(['Afastamento', `${x.dias} dia${x.dias === 1 ? '' : 's'}, ${fd(ini)}${x.dias > 1 ? ' a ' + fd(fim) : ''}`]);
    } else if (x.dias && x.tipo !== 'advertencia') m.push(['Dias', String(x.dias)]);
    if (x.hora) m.push(['Horário', x.hora]);
    if (x.local) m.push(['Local', x.local]);
    if (x.testemunhas) m.push(['Testemunhas', x.testemunhas]);
    return m;
  }
  const periodoOk = (x, p) => {
    if (!p) return true; const n = diffD(pd(x.data), hoje());
    if (p === 'ano') return String(x.data).slice(0, 4) === String(hoje().getFullYear());
    return n <= +p;
  };

  function cartoes(a, e, o) {
    if (!a || a.querySelector('.oc-lista')) return;
    const wrap = a.querySelector('.tbl-wrap');
    const tb = wrap && wrap.querySelector('table');
    const itens = lista(e, o);
    const ehDisc = !!(o && DISC.includes(o.tipo)) || itens.some((x) => DISC.includes(x.tipo));
    const chave = (o && (o.tipo || (o.contratados ? 'contr' : ''))) || 'geral';
    const f = filtros[chave] = filtros[chave] || { c: '', p: '', ci: '' };
    const topo = a.firstElementChild; // linha com "N registros" e o botão
    if (topo && topo.classList.contains('row')) topo.classList.add('oc-topo');

    // aviso de reincidência mais elegante (mesma regra: 2 ou mais medidas na lista)
    const ban = [...a.querySelectorAll(':scope > .banner')].find((b) => /Reincid/.test(b.textContent));
    if (ban) {
      const r = {}; itens.forEach((x) => r[x.colabId] = (r[x.colabId] || 0) + 1);
      const rep = Object.entries(r).filter(([, n]) => n >= 2);
      const box = D.createElement('div'); box.className = 'oc-reinc'; box.setAttribute('role', 'note');
      box.innerHTML = `<span class="oc-reinc-i">${svg(I.alerta)}</span><div class="oc-reinc-t"><b>Reincidência</b><span>Avalie a gradação da pena antes da próxima medida.</span></div><div class="oc-reinc-p">${rep.map(([id, n]) => `<button type="button" class="oc-pess" data-ocf="${E(id)}" title="Ver só as medidas de ${E((colabById(id) || {}).nome || '')}"><span class="oc-av sm">${E(iniciais((colabById(id) || {}).nome || '?'))}</span>${E((colabById(id) || {}).nome || '—')}<em>${n} medidas</em></button>`).join('')}</div>`;
      ban.replaceWith(box);
    }
    if (!tb) return; // tela vazia: fica a mensagem original
    const linhas = [...tb.tBodies[0].rows];
    if (linhas.length !== itens.length) return; // por segurança: se não bater, deixa a tabela como está

    // números do topo
    const cis = itens.map(ciencia);
    const n30 = itens.filter((x) => periodoOk(x, '30')).length;
    const stats = [[I.lista, itens.length, itens.length === 1 ? 'registro' : 'registros', '']];
    if (o && o.tipo === 'atestado') stats.push([I.cal, itens.reduce((s, x) => s + (x.dias || 0), 0), 'dias de afastamento', '']);
    stats.push([I.cal, n30, 'nos últimos 30 dias', '']);
    if (ehDisc) {
      const agu = cis.filter((c) => c && c.k === 'agu').length;
      stats.push([I.relo, agu, 'aguardando ciência', agu ? 'warn' : '']);
      const r = {}; itens.filter((x) => DISC.includes(x.tipo)).forEach((x) => r[x.colabId] = (r[x.colabId] || 0) + 1);
      const rep = Object.values(r).filter((n) => n >= 2).length;
      stats.push([I.grupo, rep, rep === 1 ? 'funcionário reincidente' : 'funcionários reincidentes', rep ? 'bad' : '']);
    }
    const st = D.createElement('div'); st.className = 'oc-stats';
    st.innerHTML = stats.map(([ic, v, t, c]) => `<div class="oc-stat ${c}"><span class="oc-stat-i">${svg(ic)}</span><div><b>${v}</b><span>${t}</span></div></div>`).join('');

    // filtros
    const pessoas = [...new Set(itens.map((x) => x.colabId))].map((id) => [id, (colabById(id) || {}).nome || '—']).sort((p, q) => p[1].localeCompare(q[1]));
    const fb = D.createElement('div'); fb.className = 'oc-filtros';
    fb.innerHTML = `<span class="oc-fl-t">${svg(I.filtro)}Filtrar</span>
      <label class="oc-sel"><span class="vh">Funcionário</span>${svg(I.usr)}<select class="inp" data-of="c" aria-label="Funcionário"><option value="">Todos os funcionários</option>${pessoas.map(([id, nm]) => `<option value="${E(id)}" ${f.c === id ? 'selected' : ''}>${E(nm)}</option>`).join('')}</select></label>
      <label class="oc-sel"><span class="vh">Período</span>${svg(I.cal)}<select class="inp" data-of="p" aria-label="Período">${[['', 'Todo o período'], ['30', 'Últimos 30 dias'], ['90', 'Últimos 90 dias'], ['365', 'Últimos 12 meses'], ['ano', 'Este ano']].map(([v, t]) => `<option value="${v}" ${f.p === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${ehDisc ? `<label class="oc-sel"><span class="vh">Ciência</span>${svg(I.ok)}<select class="inp" data-of="ci" aria-label="Ciência">${[['', 'Toda ciência'], ['agu', 'Aguardando ciência'], ['ok', 'Cientes'], ['rec', 'Recusaram'], ['papel', 'Ciência no papel']].map(([v, t]) => `<option value="${v}" ${f.ci === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>` : ''}
      <span class="oc-fl-sp"></span><span class="oc-fl-n" aria-live="polite"></span><button type="button" class="btn ghost sm oc-fl-x" hidden>${svg(I.limpar)}Limpar</button>`;
    // o filtro de tipo que já existia (tela geral e contratados) vai para a mesma barra
    const tipoSel = topo && topo.querySelector('#o-f');
    if (tipoSel) { tipoSel.classList.add('oc-tipo'); const l = D.createElement('label'); l.className = 'oc-sel'; l.innerHTML = svg(I.lista); l.appendChild(tipoSel); fb.insertBefore(l, fb.children[1]); }

    // cartões
    const box = D.createElement('div'); box.className = 'oc-lista';
    itens.forEach((x, i) => {
      const c = colabById(x.colabId) || {}, cor = corTipo(x.tipo), dt = pd(x.data);
      const sub = [c.cargo, lojaNome(c.loja)].filter(Boolean).map(E).join(' · ');
      const ms = metas(x);
      const card = D.createElement('article');
      card.className = `oc-card t-${cor}`; card.dataset.oc = x.id; card.dataset.c = x.colabId; card.dataset.ci = cis[i] ? cis[i].k : '';
      card.innerHTML = `<div class="oc-data" aria-hidden="true"><b>${dt ? String(dt.getDate()).padStart(2, '0') : '—'}</b><span>${dt ? MES[dt.getMonth()] : ''}</span><em>${dt ? dt.getFullYear() : ''}</em></div>
        <div class="oc-corpo">
          <div class="oc-cab">
            <span class="oc-av">${E(iniciais(c.nome || '?'))}</span>
            <div class="oc-quem"><b>${E(c.nome || '—')}</b><span>${sub ? sub + ' · ' : ''}<span class="oc-dt">${fd(x.data)}</span> · ${haDias(x.data)}</span></div>
            <div class="oc-selos"><span class="oc-tipo-s ${cor}">${E((typeof TIPOS_OCORR !== 'undefined' && TIPOS_OCORR[x.tipo]) || x.tipo)}${x.dias && x.tipo !== 'advertencia' ? ` · ${x.dias}d` : ''}</span><span class="oc-st">${chipCiencia(cis[i])}</span></div>
          </div>
          <p class="oc-desc">${E(x.desc || '')}</p>
          <button type="button" class="oc-mais" hidden aria-expanded="false">Ver mais${svg(I.seta)}</button>
          ${ms.length ? `<dl class="oc-meta">${ms.map(([k, v]) => `<div><dt>${E(k)}</dt><dd>${E(v)}</dd></div>`).join('')}</dl>` : ''}
          <div class="oc-pe"><div class="oc-acoes"></div><div class="oc-acoes-fim"></div></div>
        </div>`;
      // os botões originais (com os mesmos comandos) mudam de lugar
      const td = linhas[i].cells[linhas[i].cells.length - 1];
      const ac = card.querySelector('.oc-acoes'), fim = card.querySelector('.oc-acoes-fim');
      [...td.childNodes].forEach((n) => ac.appendChild(n));
      ac.querySelectorAll('[data-del]').forEach((b) => fim.appendChild(b));
      if (!ac.children.length && !fim.children.length) card.querySelector('.oc-pe').remove();
      box.appendChild(card);
    });
    const vazio = D.createElement('div'); vazio.className = 'panel empty oc-vazio'; vazio.hidden = true;
    vazio.innerHTML = '<b>Nenhum registro com esses filtros</b>Mude o funcionário, o período ou a ciência para ver mais.';
    wrap.replaceWith(fb, box, vazio);
    const rb = a.querySelector(':scope > .oc-reinc');
    (rb || fb).before(st);
    arrumar(a);

    // filtrar
    const aplicar = () => {
      let vis = 0;
      box.querySelectorAll('.oc-card').forEach((card) => {
        const x = itens.find((z) => z.id === card.dataset.oc);
        const ok = x && (!f.c || x.colabId === f.c) && periodoOk(x, f.p) && (!f.ci || card.dataset.ci === f.ci);
        card.hidden = !ok; if (ok) vis++;
      });
      vazio.hidden = vis > 0;
      fb.querySelector('.oc-fl-n').textContent = f.c || f.p || f.ci ? `Mostrando ${vis} de ${itens.length}` : '';
      fb.querySelector('.oc-fl-x').hidden = !(f.c || f.p || f.ci);
      a.querySelectorAll('.oc-pess').forEach((b) => b.classList.toggle('on', b.dataset.ocf === f.c));
      requestAnimationFrame(() => medir(box));
    };
    fb.querySelectorAll('[data-of]').forEach((s) => s.onchange = () => { f[s.dataset.of] = s.value; aplicar(); });
    fb.querySelector('.oc-fl-x').onclick = () => { f.c = f.p = f.ci = ''; fb.querySelectorAll('[data-of]').forEach((s) => s.value = ''); aplicar(); };
    a.querySelectorAll('.oc-pess').forEach((b) => b.onclick = () => {
      f.c = f.c === b.dataset.ocf ? '' : b.dataset.ocf; const s = fb.querySelector('[data-of="c"]'); if (s) s.value = f.c; aplicar();
    });
    box.addEventListener('click', (ev) => {
      const m = ev.target.closest('.oc-mais'); if (!m) return;
      const card = m.closest('.oc-card'), aberto = card.classList.toggle('aberto');
      m.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      m.innerHTML = (aberto ? 'Ver menos' : 'Ver mais') + svg(I.seta);
    });
    aplicar();
  }

  // "Ver mais" só aparece quando o texto passa de 3 linhas
  function medir(box) {
    box.querySelectorAll('.oc-card:not([hidden])').forEach((card) => {
      const p = card.querySelector('.oc-desc'), m = card.querySelector('.oc-mais');
      if (!p || !m || card.classList.contains('aberto')) return;
      m.hidden = !(p.scrollHeight > p.clientHeight + 2);
    });
  }
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => D.querySelectorAll('.oc-lista').forEach(medir), 150); });

  // os outros módulos põem botões depois (ciência e e-mail): aqui eles ganham ícone e o lugar certo
  function arrumar(root) {
    root.querySelectorAll('.oc-card').forEach((card) => {
      const ac = card.querySelector('.oc-acoes'); if (!ac) return;
      const czv = ac.querySelector('[data-czv]');
      if (czv) {
        const ok = !/Recusou/.test(czv.textContent);
        czv.className = `oc-chip ${ok ? 'ok' : 'bad'} oc-chip-bt`; czv.removeAttribute('style');
        czv.title = 'Ver o registro da ciência';
        czv.innerHTML = svg(ok ? I.ok : I.nao) + (ok ? czv.textContent.trim() : 'Recusou a ciência');
        const slot = card.querySelector('.oc-st'); slot.innerHTML = ''; slot.appendChild(czv);
      }
      ac.querySelectorAll(':scope > span.hint').forEach((s) => s.remove()); // "aguardando ciência" já está no selo
      const ico = { pr: I.print, env: I.env, anx: I.clip };
      ac.querySelectorAll('button:not([data-oci])').forEach((b) => {
        b.dataset.oci = '1';
        const k = Object.keys(ico).find((z) => b.hasAttribute('data-' + z));
        if (k && !b.querySelector('svg')) b.insertAdjacentHTML('afterbegin', svg(ico[k]));
        if (b.hasAttribute('data-env')) b.title = 'Manda ao Portal do Colaborador para o funcionário dar ciência';
      });
      card.querySelectorAll('.oc-acoes-fim [data-del]:not([data-oci])').forEach((b) => {
        b.dataset.oci = '1'; b.removeAttribute('style'); b.classList.add('oc-del');
        b.innerHTML = svg(I.lixo) + '<span>Excluir</span>'; b.title = 'Excluir este registro';
      });
    });
  }
  let ag = 0;
  new MutationObserver(() => {
    if (ag) return;
    ag = requestAnimationFrame(() => { ag = 0; const v = D.querySelector('.oc-lista'); if (v) try { arrumar(v.parentElement); } catch (e) { console.warn('[ocorr-cartoes]', e); } });
  }).observe(D.documentElement, { childList: true, subtree: true });

  const orig = window.vOcorr;
  window.vOcorr = function (a, e, o) {
    const r = orig.apply(this, arguments);
    try { cartoes(a, e, o); } catch (err) { console.warn('[ocorr-cartoes]', err); }
    return r;
  };

  const css = D.createElement('style'); css.id = 'oc-css-21dez';
  css.textContent = `
.oc-topo>.hint{display:none}
.oc-mais[hidden],.oc-fl-x[hidden],.oc-card[hidden],.oc-vazio[hidden]{display:none!important}
.oc-filtros .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.oc-i{width:16px;height:16px;flex:none}
.oc-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:14px}
.oc-stat{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.oc-stat-i{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:var(--pri-s);color:var(--pri)}
.oc-stat-i .oc-i{width:19px;height:19px}
.oc-stat b{display:block;font-size:20px;line-height:1.1;color:var(--txt)}
.oc-stat span{font-size:12.5px;color:var(--mut)}
.oc-stat.warn .oc-stat-i{background:var(--warn-s);color:var(--warn)}
.oc-stat.bad .oc-stat-i{background:var(--bad-s);color:var(--bad)}
.oc-reinc{display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--warn);border-radius:12px;padding:12px 16px;margin-bottom:14px}
.oc-reinc-i{width:36px;height:36px;border-radius:50%;background:var(--warn-s);color:var(--warn);display:flex;align-items:center;justify-content:center;flex:none}
.oc-reinc-t{flex:1;min-width:200px}.oc-reinc-t b{display:block;color:var(--txt);font-size:14.5px}.oc-reinc-t span{color:var(--mut);font-size:13px}
.oc-reinc-p{display:flex;gap:8px;flex-wrap:wrap}
.oc-pess{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line);background:var(--card);color:var(--txt);border-radius:99px;padding:4px 12px 4px 4px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.oc-pess em{font-style:normal;font-weight:600;font-size:12px;color:var(--warn);background:var(--warn-s);border-radius:99px;padding:1px 8px}
.oc-pess:hover,.oc-pess.on{border-color:var(--warn);box-shadow:0 0 0 3px var(--warn-s)}
.oc-filtros{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:14px}
.oc-fl-t{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);padding:0 4px}
.oc-sel{position:relative;display:inline-flex;align-items:center}
.oc-sel>.oc-i{position:absolute;left:11px;color:var(--mut);pointer-events:none}
.oc-sel select.inp{width:auto;min-width:170px;font-size:14px;padding-left:34px;min-height:38px;border-radius:10px}
.oc-fl-sp{flex:1}.oc-fl-n{font-size:13px;color:var(--mut)}
.oc-fl-x{gap:6px}
.oc-lista{display:flex;flex-direction:column;gap:12px}
.oc-card{display:flex;gap:16px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px;position:relative;box-shadow:0 1px 2px rgba(16,24,40,.04);transition:box-shadow .15s,border-color .15s}
.oc-card:hover{box-shadow:0 6px 20px -8px rgba(16,24,40,.18);border-color:color-mix(in srgb,var(--line) 60%,var(--pri))}
.oc-card::before{content:"";position:absolute;left:-1px;top:14px;bottom:14px;width:4px;border-radius:0 4px 4px 0;background:var(--mut)}
.oc-card.t-warn::before{background:var(--warn)}.oc-card.t-bad::before{background:var(--bad)}.oc-card.t-ok::before{background:var(--ok)}.oc-card.t-pri::before{background:var(--pri)}
.oc-data{flex:none;width:58px;height:64px;border-radius:12px;background:var(--line2);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;color:var(--txt)}
.oc-data b{font-size:22px}.oc-data span{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--mut)}.oc-data em{font-style:normal;font-size:11px;color:var(--mut)}
.oc-corpo{flex:1;min-width:0}
.oc-cab{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.oc-av{width:38px;height:38px;border-radius:50%;background:var(--pri-s);color:var(--pri-d);display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:13.5px;flex:none}
.oc-av.sm{width:26px;height:26px;font-size:11px}
.oc-quem{flex:1;min-width:160px}.oc-quem b{display:block;font-size:15.5px;color:var(--txt)}.oc-quem>span{font-size:12.5px;color:var(--mut)}
.oc-selos{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.oc-tipo-s{display:inline-flex;align-items:center;font-size:12.5px;font-weight:700;padding:4px 11px;border-radius:99px;background:var(--line2);color:var(--mut)}
.oc-tipo-s.warn{background:var(--warn-s);color:var(--warn)}.oc-tipo-s.bad{background:var(--bad-s);color:var(--bad)}.oc-tipo-s.ok{background:var(--ok-s);color:var(--ok)}.oc-tipo-s.pri{background:var(--pri-s);color:var(--pri-d)}
.oc-chip{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;padding:3px 11px 3px 8px;border-radius:99px;border:1px solid var(--line);color:var(--mut);background:var(--card);white-space:nowrap;font-family:inherit;line-height:1.5}
.oc-chip .oc-i{width:15px;height:15px}
.oc-chip.ok{color:var(--ok);border-color:color-mix(in srgb,var(--ok) 35%,transparent);background:var(--ok-s)}
.oc-chip.bad{color:var(--bad);border-color:color-mix(in srgb,var(--bad) 35%,transparent);background:var(--bad-s)}
.oc-chip.warn{color:var(--warn);border-color:color-mix(in srgb,var(--warn) 35%,transparent);background:var(--warn-s)}
.oc-chip-bt{cursor:pointer}.oc-chip-bt:hover{filter:brightness(.96);text-decoration:underline}
.oc-desc{margin:12px 0 0;color:var(--txt);font-size:14px;line-height:1.6;white-space:pre-line;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.oc-card.aberto .oc-desc{display:block;-webkit-line-clamp:unset}
.oc-mais{display:inline-flex;align-items:center;gap:4px;margin-top:4px;padding:2px 0;border:0;background:none;color:var(--pri);font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.oc-mais .oc-i{width:15px;height:15px;transition:transform .15s}.oc-card.aberto .oc-mais .oc-i{transform:rotate(180deg)}
.oc-meta{display:flex;flex-wrap:wrap;gap:6px 18px;margin:10px 0 0;font-size:12.5px}
.oc-meta div{display:flex;gap:6px}.oc-meta dt{color:var(--mut)}.oc-meta dd{margin:0;color:var(--txt);font-weight:600}
.oc-pe{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--line2)}
.oc-acoes{display:flex;flex-wrap:wrap;gap:8px;flex:1}
.oc-acoes-fim{display:flex;gap:8px}
.oc-pe .btn.ghost{border:1px solid var(--line);background:var(--card);color:var(--txt);text-decoration:none;font-weight:600;border-radius:9px;min-height:34px;padding:6px 12px;gap:7px}
.oc-pe .btn.ghost svg{width:16px;height:16px;color:var(--pri)}
.oc-pe .btn.ghost:hover{border-color:var(--pri);color:var(--pri);background:var(--pri-s)}
.oc-pe .btn.ghost.oc-del{color:var(--bad);border-color:transparent;background:none}
.oc-pe .btn.ghost.oc-del svg{color:var(--bad)}
.oc-pe .btn.ghost.oc-del:hover{border-color:color-mix(in srgb,var(--bad) 40%,transparent);background:var(--bad-s);color:var(--bad)}
.oc-vazio{margin-top:0}
@media (max-width:700px){
  .oc-stats{grid-template-columns:1fr 1fr;gap:8px}
  .oc-stat{padding:9px 12px;gap:0;border-radius:10px}.oc-stat-i{display:none}.oc-stat b{font-size:18px}.oc-stat span{font-size:12px;line-height:1.3}
  .oc-reinc{padding:12px;gap:10px;align-items:flex-start}.oc-reinc-i{width:30px;height:30px}.oc-reinc-t{min-width:0}.oc-reinc-p{width:100%}
  .oc-filtros{padding:10px;gap:8px}.oc-fl-t{display:none}
  .oc-sel{flex:1 1 calc(50% - 8px)}.oc-sel:first-of-type{flex-basis:100%}.oc-sel select.inp{width:100%;min-width:0}
  .oc-fl-sp{display:none}
  .oc-card{padding:14px 14px 12px}
  .oc-data{display:none}
  .oc-quem{min-width:0}
  .oc-selos{width:100%}
  .oc-pe{flex-direction:column;align-items:stretch;gap:8px}
  .oc-acoes{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .oc-pe .btn.ghost{width:100%;justify-content:center}
  .oc-acoes-fim{justify-content:center}
}
}
`;
  D.head.appendChild(css);
})();
