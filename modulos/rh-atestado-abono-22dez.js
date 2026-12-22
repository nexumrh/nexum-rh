/* NEXUM RH: aprovar atestado do Portal e abonar o ponto — 22/12/2026
   Na tela de decisão de "Atestado / comprovante":
   - quadro "Abono no ponto" com o que vai ser abonado e os campos para corrigir antes de aprovar
     (dias inteiros ou horas de uma declaração de comparecimento);
   - foto do atestado só para Administrador e RH (dado de saúde, LGPD);
   - ao aprovar, a ocorrência guarda as horas (declaração) e a mensagem diz o que ficou abonado.
   Depende de modulos/nx-atestado-abono-22dez.js. Voltar: tirar a linha <script> deste arquivo do index.html. */
(function () {
  'use strict';
  if (window.__rhAbono22 || typeof decidirSolic !== 'function') return; window.__rhAbono22 = 1;
  const AB = () => window.nxAbono || { horas: () => null, horasTxt: () => '' };
  const fdx = d => d ? d.split('-').reverse().join('/') : '—';
  const somaD = (s, n) => { const [a, b, c] = s.split('-').map(Number); const d = new Date(a, b - 1, c + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const podeVerFoto = () => { try { return ['admin', 'rh'].includes(S.user.role); } catch (e) { return false; } };

  const css = document.createElement('style');
  css.textContent = '.ab22{border:1px solid #CFE3D6;background:#F2FAF5;border-radius:12px;padding:12px 14px;margin:0 0 12px}' +
    '.ab22-h{display:flex;align-items:center;gap:8px;font-weight:700;color:#0F5132}.ab22-h svg{flex:none}' +
    '.ab22-r{margin:6px 0 10px;font-size:14px;color:#1B2436}' +
    '.ab22-m{display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap}.ab22-m button{border:1px solid #C9D5EA;background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer;color:#1B2436}' +
    '.ab22-m button.on{background:#0F5132;border-color:#0F5132;color:#fff}' +
    '.ab22-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px 12px}.ab22-g .fld{margin:0}' +
    '.ab22-lg{border:1px dashed #C9D5EA;border-radius:10px;padding:10px 12px;margin:0 0 12px;font-size:13.5px;color:#5A6680;display:flex;gap:8px;align-items:flex-start}';
  document.head.appendChild(css);
  const IC = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M8.5 14.5l2.5 2.5 4.5-4.5"/></svg>';
  const IC_CAD = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="flex:none;margin-top:2px"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

  /* dados do pedido -> estado do quadro */
  function estado(dd) {
    const h = AB().horas(dd);
    return { modo: h || (+dd.dias === 0 && dd.horas) ? 'horas' : 'dias', data: dd.data || '', dias: Math.max(1, +dd.dias || 1),
      hi: h ? String(Math.floor(h[0] / 60)).padStart(2, '0') + ':' + String(h[0] % 60).padStart(2, '0') : '',
      hf: h ? String(Math.floor(h[1] / 60)).padStart(2, '0') + ':' + String(h[1] % 60).padStart(2, '0') : '' };
  }
  function resumo(e) {
    if (!e.data) return 'Informe a data do atestado.';
    if (e.modo === 'horas') return e.hi && e.hf && e.hf > e.hi
      ? `Ao aprovar, as horas de ${e.hi} às ${e.hf} do dia ${fdx(e.data)} ficam abonadas: não contam como atraso nem ficam negativas no banco de horas.`
      : 'Informe o horário da declaração (das e até).';
    const fim = somaD(e.data, e.dias - 1);
    return `Ao aprovar, ${e.dias === 1 ? `o dia ${fdx(e.data)} fica abonado` : `${e.dias} dias (${fdx(e.data)} a ${fdx(fim)}) ficam abonados`} no ponto: não entram como falta, não descontam na folha nem no banco de horas.`;
  }
  function quadro(a) {
    const e = estado(a.dados || {});
    return `<div class="ab22" id="ab22"><div class="ab22-h">${IC}<span>Abono no ponto</span></div><p class="ab22-r" id="ab22-r">${esc(resumo(e))}</p>
      <div class="ab22-m" role="group" aria-label="Tipo do documento"><button type="button" data-ab22="dias" class="${e.modo === 'dias' ? 'on' : ''}">Dias inteiros (atestado)</button><button type="button" data-ab22="horas" class="${e.modo === 'horas' ? 'on' : ''}">Horas (declaração de comparecimento)</button></div>
      <div class="ab22-g"><div class="fld"><label for="ab22-d">${e.modo === 'horas' ? 'Dia' : 'Primeiro dia'}</label><input class="inp" type="date" id="ab22-d" value="${esc(e.data)}"></div>
      <div class="fld" data-ab22f="dias" ${e.modo === 'horas' ? 'hidden style="display:none"' : ''}><label for="ab22-n">Dias</label><input class="inp" type="number" min="1" max="365" id="ab22-n" value="${e.dias}"></div>
      <div class="fld" data-ab22f="horas" ${e.modo === 'dias' ? 'hidden style="display:none"' : ''}><label for="ab22-hi">Das</label><input class="inp" type="time" id="ab22-hi" value="${esc(e.hi)}"></div>
      <div class="fld" data-ab22f="horas" ${e.modo === 'dias' ? 'hidden style="display:none"' : ''}><label for="ab22-hf">Até</label><input class="inp" type="time" id="ab22-hf" value="${esc(e.hf)}"></div></div>
      <p class="hint" style="margin:8px 0 0;font-size:12.5px">Corrija aqui se a data ou os dias do pedido não baterem com o documento.</p></div>`;
  }
  function ler(m) {
    const modo = (m.querySelector('[data-ab22].on') || {}).dataset?.ab22 || 'dias';
    return { modo, data: m.querySelector('#ab22-d').value, dias: Math.max(0, parseInt(m.querySelector('#ab22-n').value) || 0), hi: m.querySelector('#ab22-hi').value, hf: m.querySelector('#ab22-hf').value };
  }
  function ligar(m, a) {
    const box = m.querySelector('#ab22'); if (!box || box.dataset.lig) return; box.dataset.lig = 1;
    const at = () => { const e = ler(m); m.querySelector('#ab22-r').textContent = resumo({ ...e, dias: Math.max(1, e.dias) }); };
    box.querySelectorAll('[data-ab22]').forEach(b => b.onclick = () => {
      box.querySelectorAll('[data-ab22]').forEach(x => x.classList.toggle('on', x === b));
      box.querySelectorAll('[data-ab22f]').forEach(f => { f.hidden = f.dataset.ab22f !== b.dataset.ab22; f.style.display = f.hidden ? 'none' : ''; });
      box.querySelector('label[for="ab22-d"]').textContent = b.dataset.ab22 === 'horas' ? 'Dia' : 'Primeiro dia';
      at();
    });
    box.querySelectorAll('input').forEach(i => i.addEventListener('input', at));
    /* "Usar os dados lidos pela IA": atualiza o quadro com o que a IA preencheu */
    m.addEventListener('click', ev => {
      if (!ev.target.closest || !ev.target.closest('#ats39-u')) return;
      setTimeout(() => {
        const dd = a.dados || {}; let ia = null; try { ia = typeof dd.ia === 'string' ? JSON.parse(dd.ia) : dd.ia; } catch (e) { }
        if (ia && ia.tipo === 'declaracao' && AB().horas(ia.horas)) { dd.horas = AB().horasTxt(ia.horas); dd.dias = 0; }
        const e = estado(dd);
        m.querySelector('#ab22-d').value = e.data; m.querySelector('#ab22-n').value = e.dias; m.querySelector('#ab22-hi').value = e.hi; m.querySelector('#ab22-hf').value = e.hf;
        const alvo = box.querySelector(`[data-ab22="${e.modo}"]`); alvo && alvo.click();
      }, 60);
    });
  }

  /* quadro dentro da decisão */
  if (typeof extraDecisao === 'function') {
    const o = extraDecisao;
    extraDecisao = function (a) {
      let h = o.apply(this, arguments);
      try { if (a && a.tipo === 'atestado') h = quadro(a) + (h || ''); } catch (e) { console.warn(e); }
      return h;
    };
  }
  /* ao aprovar: o que está no quadro vale como dado final do atestado */
  if (typeof validarDecisao === 'function') {
    const o = validarDecisao;
    validarDecisao = function (a, m) {
      if (a && a.tipo === 'atestado' && m && m.querySelector('#ab22')) {
        const e = ler(m), dd = a.dados = { ...(a.dados || {}) };
        if (!e.data) { toast('Informe a data do atestado.', true); return false; }
        if (e.modo === 'horas') {
          if (!e.hi || !e.hf || e.hf <= e.hi) { toast('Informe o horário da declaração: o "até" precisa ser depois do "das".', true); return false; }
          dd.data = e.data; dd.dias = 0; dd.horas = `${e.hi} às ${e.hf}`;
        } else {
          if (!(e.dias >= 1)) { toast('Informe quantos dias o atestado cobre (1 ou mais).', true); return false; }
          dd.data = e.data; dd.dias = e.dias; delete dd.horas;
        }
      }
      return o.apply(this, arguments);
    };
  }
  /* depois de aprovar: horas na ocorrência e mensagem com o que ficou abonado */
  if (typeof aplicarSolic === 'function') {
    const o = aplicarSolic;
    aplicarSolic = function (a) {
      let r = o.apply(this, arguments);
      try {
        if (!a || a.tipo !== 'atestado') return r;
        const oc = S.data.ocorr.find(x => x.solicId === a.id), dd = a.dados || {};
        if (!oc) return r;
        const ht = AB().horasTxt(dd);
        if (ht && !(+dd.dias > 0)) {
          oc.horas = ht; oc.dias = 0;
          if (!/declara/i.test(oc.desc || '')) oc.desc = `Declaração de comparecimento, ${ht}` + (oc.desc && oc.desc !== 'Atestado enviado pelo portal' ? ` · ${oc.desc}` : '');
          r = `Declaração registrada: as horas de ${ht} do dia ${fdx(dd.data)} ficaram abonadas no ponto.`;
        } else if (+dd.dias > 0) {
          const fim = somaD(dd.data, +dd.dias - 1);
          r = `Atestado registrado: ${+dd.dias === 1 ? `o dia ${fdx(dd.data)} ficou abonado` : `${dd.dias} dias (${fdx(dd.data)} a ${fdx(fim)}) ficaram abonados`} no ponto.`;
        }
        save('ocorr');
      } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }
  /* foto do atestado só para Administrador e RH */
  {
    const o = decidirSolic;
    decidirSolic = function (a) {
      const r = o.apply(this, arguments);
      try {
        if (!a || a.tipo !== 'atestado') return r;
        const m = [...document.querySelectorAll('.modal')].pop(); if (!m) return r;
        ligar(m, a);
        if (!podeVerFoto()) {
          const img = m.querySelector('.modal-b img[alt="Anexo"]'), pdf = [...m.querySelectorAll('.modal-b a[download]')].find(x => /anexo|pdf/i.test(x.textContent + x.download));
          [img, pdf && pdf.closest('p'), m.querySelector('#ats39')].forEach(x => x && x.remove());
          if (!m.querySelector('.ab22-lg')) m.querySelector('#ab22')?.insertAdjacentHTML('beforebegin', `<div class="ab22-lg">${IC_CAD}<span>Atestado é dado de saúde: só o Administrador e o RH veem a foto do documento.</span></div>`);
        }
      } catch (e) { console.warn(e); }
      return r;
    };
  }
})();
