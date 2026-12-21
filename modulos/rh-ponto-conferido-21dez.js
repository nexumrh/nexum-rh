/* NEXUM RH - Ponto Biométrico IA: "Conferido" no IA Monitor e nas Falhas de biometria (21/12/2026)
   O RH marca um aviso (ou todos) como conferido e o número vermelho da aba diminui.
   Nada é apagado: o aviso do monitor some da lista (dá para ver os conferidos e desfazer),
   a falha de biometria continua na lista com a foto, só marcada como conferida.
   Grava em meta/config (campo conferidos), que o RH já pode gravar: sem regra nova no Firestore.
   Não mexe no reconhecimento, na prova de vida, nos cálculos do ponto nem no fechamento.
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof vBio !== 'function' || typeof anomalias !== 'function') return;

  const ICK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"/></svg>';
  const ICKK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/></svg>';

  const st = document.createElement('style');
  st.id = 'cf21-css';
  st.textContent = `
#bi .cf21-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:-4px 0 14px}
#bi .cf21-bar .hint{margin:0}
#bi .cf21-ok{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
#bi .cf21-ok svg{flex:none}
#bi .list li.cf21-feito{opacity:.62}
#bi .list li.cf21-feito:hover{opacity:1}
#bi .cf21-tag{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--ok);background:var(--ok-s);border-radius:8px;padding:3px 9px;white-space:nowrap}
#bi .cf21-tag svg{width:13px;height:13px}
#bi .cf21-desf{font-size:12.5px}
#bi .cf21-vazio{text-align:center;padding:30px 16px;color:var(--mut)}
#bi .cf21-vazio b{display:block;color:var(--txt);margin-bottom:4px;font-size:15.5px}
#bi .cf21-vazio i{display:grid;place-items:center;width:48px;height:48px;margin:0 auto 12px;border-radius:14px;background:var(--ok-s);color:var(--ok)}
#bi .cf21-vazio i svg{width:24px;height:24px}
@media (max-width:640px){#bi .list li:has(.cf21-ok,.cf21-tag){flex-wrap:wrap;row-gap:8px}#bi .list li:has(.cf21-ok,.cf21-tag)>.t{flex:1 1 calc(100% - 64px)}#bi .list li:has(.cf21-ok,.cf21-tag)>.t+*{margin-left:auto}#bi .cf21-bar .btn{flex:1 1 auto}}
`;
  document.head.appendChild(st);

  const pode = () => { try { return podeEditar() && !(S.user && S.user.contador); } catch (e) { return false; } };
  const mapa = () => { const c = (S.data.config && S.data.config.conferidos) || {}; return { m: c.m || {}, f: c.f || {} }; };
  const chM = (a) => `${a.c.id}|${a.data}|${a.t}`;
  const chF = (a) => a.id || `${a.colabId || '-'}|${a.em}`;
  const quando = (v) => { const [em, por] = String(v || '').split('|'); const d = em ? new Date(em) : null; return { por: por || '', txt: d && !isNaN(d) ? d.toLocaleDateString('pt-BR') + ' às ' + d.toTimeString().slice(0, 5) : '' }; };
  const monPend = () => anomalias(30).filter((a) => 'bad' === a.g && !mapa().m[chM(a)]).length;
  const falPend = () => { const lim = iso(addD(hoje(), -7)); const f = mapa().f; return (S.data.bioFalhas || []).filter((a) => a.em >= lim && !f[chF(a)]).length; };

  function marcar(tipo, chaves, feito) {
    if (!chaves.length) return;
    const cfg = S.data.config;
    const c = { ...(cfg.conferidos || {}) };
    const g = { ...(c[tipo] || {}) };
    const v = `${new Date().toISOString()}|${(S.user && S.user.nome) || ''}`;
    chaves.forEach((k) => { if (feito) g[k] = v; else delete g[k]; });
    // limpeza: avisos com mais de 45 dias e falhas que não existem mais
    if (tipo === 'm') { const lim = iso(addD(hoje(), -45)); Object.keys(g).forEach((k) => { if ((k.split('|')[1] || '') < lim) delete g[k]; }); }
    if (tipo === 'f') { const ex = new Set((S.data.bioFalhas || []).map(chF)); Object.keys(g).forEach((k) => { if (!ex.has(k)) delete g[k]; }); }
    c[tipo] = g;
    cfg.conferidos = c;
    save('config');
    try { audit(`${feito ? 'Marcou' : 'Desfez'} ${chaves.length} ${tipo === 'm' ? (chaves.length === 1 ? 'aviso do IA Monitor' : 'avisos do IA Monitor') : (chaves.length === 1 ? 'falha de biometria' : 'falhas de biometria')} ${feito ? 'como conferido' : 'conferido'}`); } catch (e) { self.__eng && __eng(e); }
  }

  function badges(box) {
    const set = (k, n) => {
      const b = box.querySelector(`.tabs button[data-a="${k}"]`);
      if (!b) return;
      let s = b.querySelector('.bdg');
      if (!n) { if (s) s.remove(); return; }
      if (!s) { b.insertAdjacentHTML('beforeend', ' <span class="bdg" style="margin:0 0 0 4px"></span>'); s = b.querySelector('.bdg'); }
      s.textContent = n;
    };
    set('monitor', monPend());
    set('falhas', falPend());
  }

  function telaMonitor(box, r) {
    const todas = anomalias(30), m = mapa().m, filtro = S.monFiltro || 'todos';
    const vis = todas.filter((a) => 'todos' === filtro || a.g === filtro).slice(0, 200);
    const lis = Array.from(r.querySelectorAll('.list > li'));
    const pend = todas.filter((a) => !m[chM(a)]);
    // contagens dos filtros sem os conferidos
    const cont = { todos: pend.length, bad: pend.filter((a) => 'bad' === a.g).length, warn: pend.filter((a) => 'warn' === a.g).length };
    r.querySelectorAll('[data-mf]').forEach((b) => { const n = cont[b.dataset.mf]; if (n != null) b.textContent = b.textContent.replace(/\(\d+\)/, `(${n})`); });
    const ver = !!S.monVerCf, nCf = todas.filter((a) => m[chM(a)]).length;
    const pendVis = [];
    if (lis.length === vis.length) {
      lis.forEach((li, i) => {
        const a = vis[i], k = chM(a), v = m[k];
        if (v) {
          if (!ver) { li.style.display = 'none'; li.dataset.cf21 = 'oculto'; return; }
          const q = quando(v);
          li.classList.add('cf21-feito');
          li.insertAdjacentHTML('beforeend', `<span class="cf21-tag" title="${esc(q.por ? 'Conferido por ' + q.por + ' em ' + q.txt : 'Conferido')}">${ICK}Conferido</span>${pode() ? `<button class="btn ghost sm cf21-desf" data-cfm-des="${i}">Desfazer</button>` : ''}`);
        } else {
          pendVis.push(k);
          if (pode()) li.insertAdjacentHTML('beforeend', `<button class="btn sec sm cf21-ok" data-cfm="${i}" title="Marcar como conferido">${ICK}Conferido</button>`);
        }
      });
    }
    const sec = r.querySelector('section.panel');
    if (sec && lis.length && lis.every((li) => li.dataset.cf21 === 'oculto')) {
      sec.insertAdjacentHTML('beforebegin', `<div class="panel cf21-vazio"><i>${ICKK.replace('width="15" height="15"', '')}</i><b>Tudo conferido</b>Os avisos deste filtro já foram conferidos pelo RH. Eles continuam guardados e aparecem em "Ver conferidos".</div>`);
      sec.style.display = 'none';
    }
    const linha = r.querySelector(':scope > .row');
    if (linha) {
      linha.insertAdjacentHTML('afterend', `<div class="cf21-bar">${pode() && pendVis.length ? `<button class="btn sec sm cf21-ok" id="cf21-tm">${ICKK}Marcar todos como conferidos (${pendVis.length})</button>` : ''}${nCf ? `<button class="btn ghost sm" id="cf21-ver">${ver ? 'Esconder conferidos' : `Ver conferidos (${nCf})`}</button>` : ''}</div>`);
    }
    const refaz = () => vBio(box, 'monitor');
    r.querySelectorAll('[data-cfm]').forEach((b) => b.onclick = () => { marcar('m', [chM(vis[+b.dataset.cfm])], true); toast('Aviso marcado como conferido.'); refaz(); });
    r.querySelectorAll('[data-cfm-des]').forEach((b) => b.onclick = () => { marcar('m', [chM(vis[+b.dataset.cfmDes])], false); toast('Aviso voltou para a lista.'); refaz(); });
    const tm = r.querySelector('#cf21-tm');
    if (tm) tm.onclick = () => { marcar('m', pendVis, true); toast(`${pendVis.length} ${pendVis.length === 1 ? 'aviso marcado' : 'avisos marcados'} como conferidos.`); refaz(); };
    const vb = r.querySelector('#cf21-ver');
    if (vb) vb.onclick = () => { S.monVerCf = !S.monVerCf; refaz(); };
  }

  function telaFalhas(box, r) {
    const lista = (S.data.bioFalhas || []).slice().sort((a, e) => e.em.localeCompare(a.em)).slice(0, 150);
    const f = mapa().f;
    const lis = Array.from(r.querySelectorAll('.list > li'));
    const pend = [];
    if (lis.length === lista.length) {
      lis.forEach((li, i) => {
        const a = lista[i], k = chF(a), v = f[k];
        if (v) {
          const q = quando(v);
          li.classList.add('cf21-feito');
          li.insertAdjacentHTML('beforeend', `<span class="cf21-tag" title="${esc(q.por ? 'Conferido por ' + q.por + ' em ' + q.txt : 'Conferido')}">${ICK}Conferido</span>${pode() ? `<button class="btn ghost sm cf21-desf" data-cff-des="${i}">Desfazer</button>` : ''}`);
        } else {
          pend.push(k);
          if (pode()) li.insertAdjacentHTML('beforeend', `<button class="btn sec sm cf21-ok" data-cff="${i}" title="Marcar como conferido">${ICK}Conferido</button>`);
        }
      });
    }
    const linha = r.querySelector(':scope > .row');
    if (linha && pode() && pend.length) {
      const sp = linha.querySelector('.sp');
      const html = `<button class="btn sec sm cf21-ok" id="cf21-tf">${ICKK}Marcar todas como conferidas (${pend.length})</button>`;
      if (sp) sp.insertAdjacentHTML('afterend', html); else linha.insertAdjacentHTML('beforeend', html);
    }
    const refaz = () => vBio(box, 'falhas');
    r.querySelectorAll('[data-cff]').forEach((b) => b.onclick = () => { marcar('f', [chF(lista[+b.dataset.cff])], true); toast('Falha marcada como conferida.'); refaz(); });
    r.querySelectorAll('[data-cff-des]').forEach((b) => b.onclick = () => { marcar('f', [chF(lista[+b.dataset.cffDes])], false); toast('Falha voltou a contar.'); refaz(); });
    const tf = r.querySelector('#cf21-tf');
    if (tf) tf.onclick = () => { marcar('f', pend, true); toast(`${pend.length} ${pend.length === 1 ? 'falha marcada' : 'falhas marcadas'} como conferidas.`); refaz(); };
  }

  const vBioAntes = vBio;
  vBio = function (a, e) {
    const o = vBioAntes.apply(this, arguments);
    try {
      const aba = S.bioAba || e || 'hoje';
      badges(a);
      const r = a && a.querySelector('#bi');
      if (r && aba === 'monitor') telaMonitor(a, r);
      if (r && aba === 'falhas') telaFalhas(a, r);
    } catch (err) { self.__eng && __eng(err); }
    return o;
  };
})();
