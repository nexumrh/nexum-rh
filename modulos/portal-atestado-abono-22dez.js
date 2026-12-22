/* NEXUM Portal: enviar atestado pelo celular e ver o abono no ponto — 22/12/2026
   - Comprovantes: escolher "Atestado (dias)" ou "Declaração de horas" (consulta, exame), com o horário;
     a leitura da IA também preenche o horário da declaração;
   - lista de enviados e Atestados mostram "Abonado no ponto", o período e a resposta do RH.
   Depende de modulos/nx-atestado-abono-22dez.js. Voltar: tirar a linha <script> deste arquivo do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__ptAbono22 || typeof vComprov !== 'function') return; window.__ptAbono22 = 1;
  const AB = () => window.nxAbono || { horas: () => null, horasTxt: () => '' };
  const fdx = d => d ? d.split('-').reverse().join('/') : '—';
  const somaD = (s, n) => { const [a, b, c] = s.split('-').map(Number); const d = new Date(a, b - 1, c + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const css = document.createElement('style');
  css.textContent = '.pab22-m{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 4px}.pab22-m button{border:1.5px solid #D6DEEC;background:#fff;border-radius:12px;padding:10px 8px;font:inherit;font-size:14px;cursor:pointer;color:inherit;text-align:center;min-height:48px;line-height:1.25}' +
    '.pab22-m button small{display:block;font-size:12px;color:#5A6680;font-weight:400}.pab22-m button.on{border-color:var(--pri,#1F5FE8);background:#EEF3FF;font-weight:600}' +
    '.pab22-i{display:flex;gap:10px;align-items:flex-start;border:1px solid #CFE3D6;background:#F2FAF5;border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:13.5px;line-height:1.45}.pab22-i svg{flex:none;color:#0F5132;margin-top:1px}' +
    '.pab22-p{font-size:12.5px;color:#0F5132;margin-top:2px}';
  document.head.appendChild(css);
  const IC = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M8.5 14.5l2.5 2.5 4.5-4.5"/></svg>';
  const INFO = `<div class="pab22-i">${IC}<span>Quando o RH aprova, os dias (ou as horas da declaração) ficam <b>abonados no seu ponto</b>: não contam como falta nem atraso e não descontam do banco de horas.</span></div>`;

  function periodo(d, horas, dias) {
    if (horas) return `${fdx(d)} · ${horas}`;
    const n = +dias || 0;
    return n > 1 ? `${fdx(d)} a ${fdx(somaD(d, n - 1))} · ${n} dias` : `${fdx(d)} · ${n === 1 ? '1 dia' : 'sem afastamento'}`;
  }
  function pill(st) {
    return st === 'aprovada' ? '<span class="pill ok">Abonado no ponto</span>' : st === 'recusada' ? '<span class="pill bad">Recusado</span>' : '<span class="pill warn">Com o RH</span>';
  }

  /* --- Comprovantes: tipo do documento e horário da declaração --- */
  const oC = vComprov;
  vComprov = function (v) {
    const r = oC.apply(this, arguments);
    try { montar(v); } catch (e) { console.warn('[abono]', e); }
    return r;
  };
  function montar(v) {
    const f = v.querySelector('#cp-f'); if (!f || f.querySelector('.pab22-m')) return;
    const painel = f.closest('.panel');
    painel.querySelector('h2')?.insertAdjacentHTML('afterend', INFO);
    f.insertAdjacentHTML('afterbegin', `<div class="fld full"><span class="hint" style="display:block;margin-bottom:6px">O que você vai enviar?</span><div class="pab22-m" role="group" aria-label="Tipo do documento">
      <button type="button" data-pab="dias" class="on">Atestado<small>dias de afastamento</small></button><button type="button" data-pab="horas">Declaração de horas<small>consulta ou exame</small></button></div></div>`);
    const nF = f.querySelector('#cp-n').closest('.fld');
    nF.insertAdjacentHTML('afterend', `<div class="fld" data-pabh hidden style="display:none"><label for="pab-hi">Das</label><input class="inp" type="time" id="pab-hi" name="hIni"></div><div class="fld" data-pabh hidden style="display:none"><label for="pab-hf">Até</label><input class="inp" type="time" id="pab-hf" name="hFim"></div><input type="hidden" name="horas" id="pab-h" value="">`);
    const lblD = f.querySelector('label[for="cp-d"]');
    const modo = m => {
      f.querySelectorAll('[data-pab]').forEach(b => b.classList.toggle('on', b.dataset.pab === m));
      const h = m === 'horas';
      nF.style.display = h ? 'none' : ''; f.querySelectorAll('[data-pabh]').forEach(x => { x.hidden = !h; x.style.display = h ? '' : 'none'; });
      if (lblD) lblD.textContent = h ? 'Dia da consulta' : 'Primeiro dia do afastamento';
      const n = f.querySelector('#cp-n');
      if (h) n.value = 0; else if (!(+n.value >= 1)) n.value = 1;
      f.dataset.pabmodo = m;
    };
    f.querySelectorAll('[data-pab]').forEach(b => b.onclick = () => modo(b.dataset.pab));
    modo('dias');
    /* a IA preencheu? se for declaração com horário, troca para horas */
    const ia = f.querySelector('#cp39');
    if (ia) new MutationObserver(() => {
      let j = null; try { j = JSON.parse((f.querySelector('#cp39-ia') || {}).value || 'null'); } catch (e) { }
      if (!j || f.dataset.iaAplic === j.em) return; f.dataset.iaAplic = j.em || '1';
      const h = AB().horas(j.horas);
      if (j.tipo === 'declaracao' && h) {
        modo('horas');
        f.querySelector('#pab-hi').value = String(Math.floor(h[0] / 60)).padStart(2, '0') + ':' + String(h[0] % 60).padStart(2, '0');
        f.querySelector('#pab-hf').value = String(Math.floor(h[1] / 60)).padStart(2, '0') + ':' + String(h[1] % 60).padStart(2, '0');
      } else if (j.tipo === 'declaracao') modo('horas');
      else if (j.tipo === 'atestado') { const n = f.querySelector('#cp-n').value; modo('dias'); f.querySelector('#cp-n').value = Math.max(1, +n || 1); }
    }).observe(ia, { childList: true, subtree: true });
    /* conferir antes de enviar (roda antes do botão original) */
    painel.addEventListener('click', ev => {
      if (!ev.target.closest || !ev.target.closest('#cp-ok')) return;
      const hid = f.querySelector('#pab-h');
      if (f.dataset.pabmodo === 'horas') {
        const a = f.querySelector('#pab-hi').value, b = f.querySelector('#pab-hf').value;
        if (!a || !b || b <= a) { ev.stopPropagation(); ev.preventDefault(); toast('Informe o horário da declaração: o "até" precisa ser depois do "das".', true); return; }
        f.querySelector('#cp-n').value = 0; hid.value = `${a} às ${b}`;
      } else {
        hid.value = '';
        if (!(parseInt(f.querySelector('#cp-n').value) >= 1)) { ev.stopPropagation(); ev.preventDefault(); toast('Informe quantos dias de afastamento o atestado dá (1 ou mais).', true); return; }
      }
    }, true);
    /* lista de enviados com período, status e resposta do RH */
    const lista = [...v.querySelectorAll('.panel')].find(p => /Enviados/.test(p.querySelector('h2')?.textContent || ''));
    if (lista) {
      const e = G('solic').filter(a => a.colabId === me() && a.tipo === 'atestado').sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || ''));
      if (e.length) lista.innerHTML = `<h2>Enviados</h2><ul class="list">${e.map(a => { const d = a.dados || {}, ht = AB().horasTxt(d); return `<li><div class="t"><div>${esc(periodo(d.data, ht, d.dias))}</div><div>${esc(d.obs || (ht ? 'Declaração de comparecimento' : 'Atestado'))}</div>${a.resposta ? `<div class="pab22-p" style="color:inherit">RH: ${esc(a.resposta)}</div>` : ''}</div>${pill(a.status)}</li>`; }).join('')}</ul>`;
    }
  }

  /* --- Atestados: período e "Abonado no ponto" --- */
  if (typeof vOcorrP === 'function') {
    const oO = vOcorrP;
    vOcorrP = function (v) {
      const r = oO.apply(this, arguments);
      try {
        const pn = [...v.querySelectorAll('.panel')].find(p => /^Atestados/.test(p.querySelector('h2')?.textContent || ''));
        if (!pn || pn.querySelector('.pab22-i')) return r;
        pn.querySelector('.panel-head')?.insertAdjacentHTML('afterend', INFO);
        const t = G('ocorr').filter(a => a.colabId === me() && a.tipo === 'atestado').sort((a, b) => (b.data || '').localeCompare(a.data || ''));
        const ul = pn.querySelector('ul.list');
        if (ul && t.length) ul.innerHTML = t.map(a => { const ht = AB().horasTxt(a); return `<li><div class="t"><div>${esc(periodo(a.inicio || a.data, ht, a.dias))}</div><div>${esc(a.desc || '')}</div></div><span class="pill ok">Abonado no ponto</span></li>`; }).join('');
      } catch (e) { console.warn('[abono]', e); }
      return r;
    };
  }
})();
