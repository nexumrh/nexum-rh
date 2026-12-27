/* NEXUM · Portal do Colaborador: Políticas da empresa (27/12/2026)
   Tela "Políticas da empresa" (fica em Outros no menu) com as regras internas que o RH publicou:
   a versão em vigor de cada uma, se a pessoa já aceitou, e o botão para ler e aceitar.
   O aceite é a assinatura de sempre do documento (tela Documentos, com foto). Esta tela só lista os
   documentos de política que o RH mandou para a própria pessoa (campo pol do documento).
   Não mexe em ponto, biometria, assinatura nem em regras do Firebase.
   Para voltar como era: tirar a linha <script src="modulos/portal-politicas-27dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__ppol27) return;
  if (typeof go !== 'function' || typeof PNAV === 'undefined' || typeof P === 'undefined' || typeof G !== 'function') return;
  window.__ppol27 = 1;

  const ID = 'politicas', NOME = 'Políticas da empresa';
  const E = (s) => esc(s);
  const PATH = '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5"/><path d="M8 7h8M8 11h6"/>';
  try { if (typeof ICO === 'object' && ICO && !ICO[ID]) ICO[ID] = PATH; } catch (e) { /* ok */ }
  try {
    const poe = (l) => {
      if (!Array.isArray(l) || l.some((x) => x[0] === ID)) return;
      const i = l.findIndex((x) => x[0] === 'perfil');
      l.splice(i >= 0 ? i : l.length, 0, [ID, NOME]);
    };
    if (typeof PNAV_TODOS !== 'undefined') poe(PNAV_TODOS);
    poe(PNAV);
  } catch (e) { /* ok */ }
  const svg = (p, s) => `<svg width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

  if (!document.getElementById('ppol27-css')) {
    const st = document.createElement('style');
    st.id = 'ppol27-css';
    st.textContent =
      '.pp27-h{display:flex;align-items:flex-start;gap:12px;margin:0 0 6px}.pp27-h h2{margin:0;font-size:17px}.pp27-h p{margin:3px 0 0;color:var(--mut);font-size:13.5px;line-height:1.45}' +
      '.pp27-h .ic{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#EEF3FF;color:#1C3FAA;flex:none}' +
      'html.nxdark .pp27-h .ic{background:rgba(90,130,255,.16);color:#9DB6FF}' +
      '.pp27-l{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}' +
      '.pp27-i{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:11px 12px;background:var(--card)}' +
      '.pp27-i.pend{border-color:#F2D49B;box-shadow:inset 3px 0 0 #E59A1A}' +
      '.pp27-t{flex:1;min-width:0}.pp27-t>b{display:block;font-size:15px}.pp27-t>span{display:block;font-size:13px;color:var(--mut);margin-top:2px}' +
      '@media (max-width:560px){.pp27-i{flex-wrap:wrap}.pp27-i .btn{width:100%}}';
    document.head.appendChild(st);
  }

  const me0 = () => (typeof me === 'function' ? me() : (P.c || {}).id);
  // uma linha por política: o documento da versão mais nova que a pessoa recebeu
  function minhas() {
    const por = {};
    G('docs').filter((d) => d.colabId === me0() && d.pol && d.pol.id).forEach((d) => {
      const k = d.pol.id, a = por[k];
      if (!a || d.pol.v > a.pol.v || (d.pol.v === a.pol.v && String(d.enviadoEm || '') > String(a.enviadoEm || ''))) por[k] = d;
    });
    return Object.values(por).sort((a, b) => (a.status === 'pendente' ? -1 : 1) - (b.status === 'pendente' ? -1 : 1) || String(a.pol.titulo || a.titulo).localeCompare(String(b.pol.titulo || b.titulo)));
  }
  const pend = () => minhas().filter((d) => d.status === 'pendente').length;

  function abrirDoc(id) {
    go('docs');
    let n = 0;
    const tenta = () => { const el = document.querySelector(`#view [data-d="${CSS.escape(id)}"]`); if (el) el.click(); else if (++n < 12) setTimeout(tenta, 120); };
    setTimeout(tenta, 60);
  }

  function vPol(a) {
    const ls = minhas();
    const fdt0 = (s) => (s ? new Date(s).toLocaleDateString('pt-BR') : '');
    a.innerHTML = `<section class="panel"><div class="pp27-h"><span class="ic">${svg(PATH)}</span><div><h2>Regras da empresa</h2><p>As políticas internas que valem para você. Leia cada uma e confirme que conhece as regras. O aceite confirma que você recebeu e leu, e não tira nenhum direito.</p></div></div>
      ${ls.length ? `<ul class="pp27-l">${ls.map((d) => {
        const st = d.status === 'assinado' ? `<span class="pill ok">Aceita em ${fdt0(d.assinatura && d.assinatura.em)}</span>` : d.status === 'recusado' ? '<span class="pill bad">Você recusou</span>' : '<span class="pill warn">Falta aceitar</span>';
        return `<li class="pp27-i${d.status === 'pendente' ? ' pend' : ''}"><div class="pp27-t"><b>${E(d.pol.titulo || d.titulo)}</b><span>Versão ${E(String(d.pol.v))} · recebida em ${fdt0(d.enviadoEm)}</span><span style="margin-top:5px">${st}</span></div><button class="btn ${d.status === 'pendente' ? '' : 'sec'} sm" data-pd="${E(d.id)}">${d.status === 'pendente' ? 'Ler e aceitar' : 'Ler'}</button></li>`;
      }).join('')}</ul>` : '<p class="hint" style="margin:12px 0 0">A empresa ainda não publicou políticas para você. Quando publicar, elas aparecem aqui e em Documentos.</p>'}</section>`;
    $$('[data-pd]', a).forEach((b) => (b.onclick = () => abrirDoc(b.dataset.pd)));
  }

  const g0 = go;
  go = function (v) {
    if (v !== ID) return g0.apply(this, arguments);
    P.view = ID;
    $$('.side .nav button[data-v]').forEach((e) => e.classList.toggle('on', e.dataset.v === ID));
    $$('.bnav button').forEach((x) => x.classList.toggle('on', x.dataset.b === 'mais'));
    const t = $('#t-view'); if (t) t.textContent = NOME;
    const o = $('#view'); if (!o) return;
    o.innerHTML = '';
    try { const bl = typeof portalBloqueado === 'function' ? portalBloqueado(ID) : null; if (bl) { telaBloqueio(o, bl); const ct = $('.content'); if (ct) ct.scrollTop = 0; try { badges(); } catch (e) { /* ok */ } return; } } catch (e) { /* ok */ }
    try { vPol(o); } catch (e) { console.error('[NEXUM políticas]', e); o.innerHTML = '<div class="panel empty"><b>Não foi possível abrir</b>Tente de novo em instantes.</div>'; }
    const ct = $('.content'); if (ct) ct.scrollTop = 0;
    try { badges(); } catch (e) { /* ok */ }
  };

  if (typeof badges === 'function') {
    const b0 = badges;
    badges = function () {
      const r = b0.apply(this, arguments);
      try { const n = P.c ? pend() : 0; document.querySelectorAll(`[data-bdg="${ID}"]`).forEach((e) => (e.textContent = n || '')); } catch (e) { /* sem dados ainda */ }
      return r;
    };
  }
  window.nxPortalPol27 = { minhas, abrirDoc };
})();
