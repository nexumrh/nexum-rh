/* NEXUM RH - Barra de abas do Ponto Biométrico IA (23/12/2026)
   Só a barra de abas: rola com a roda do mouse, arrastando ou pelas setas,
   mostra onde há mais abas (sombra e ponto vermelho quando a pendência está escondida),
   a aba aberta fica sempre à vista, menu "Todas as abas" com busca, atalhos de teclado
   (setas, Home/End e Alt+1 a Alt+9), descrição de cada aba ao parar o mouse
   e a barra fica presa no topo ao descer a tela.
   Não mexe em captura, comparação, prova de vida, cálculos, regras nem no conteúdo das abas:
   cada aba continua abrindo pelo botão original.
   Para voltar: tirar a linha deste arquivo no index.html (e no src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof vBio !== 'function') return;

  const INFO = {
    hoje: 'Quem bateu o ponto hoje, ao vivo',
    cal: 'O mês inteiro de cada funcionário, dia por dia',
    monitor: 'O que a IA percebeu de diferente nas batidas',
    revisao: 'Marcações separadas para você conferir com a foto',
    faces: 'Aprovar o rosto cadastrado pelo Portal',
    mensal: 'Fechar o ponto do mês e gerar o espelho',
    justif: 'Ajustes e atestados mandados pelo Portal',
    geo: 'Mapa das batidas e área permitida de cada loja',
    falhas: 'Tentativas de biometria que não passaram',
    aparelhos: 'Celulares de ponto e pedidos de troca',
    analise: 'Padrões, riscos e sugestões dos últimos 30 dias',
    conf: 'Como o ponto é conferido no Portal e no totem'
  };
  // pendências que pedem ação rápida ficam em vermelho; as outras em amarelo
  const URGENTE = { monitor: 1, falhas: 1 };

  const SV = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const I_ESQ = SV('<path d="m15 18-6-6 6-6"/>');
  const I_DIR = SV('<path d="m9 18 6-6-6-6"/>');
  const I_TODAS = SV('<rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/>');
  const I_BUSCA = SV('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>');

  const css = `
.pa23{position:relative;display:flex;align-items:stretch;gap:0;margin:0 0 20px;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:0 1px 2px rgba(16,24,40,.05),0 6px 18px -14px rgba(10,23,51,.35);z-index:6}
.pa23.pa23-fixa{position:sticky;top:8px}
.pa23.pa23-preso{box-shadow:0 10px 24px -12px rgba(10,23,51,.35),0 1px 2px rgba(16,24,40,.06)}
.pa23.pa23-preso::before{content:"";position:absolute;left:-6px;right:-6px;bottom:calc(100% + 1px);height:10px;background:var(--bg,#F4F4F8);pointer-events:none}
.pa23-vp{position:relative;flex:1;min-width:0;border-radius:15px 0 0 15px;overflow:hidden}
html .pa23 .tabs.pb21-t,html .pa23 .tabs{position:relative;margin:0!important;border:0!important;border-radius:0;background:none;box-shadow:none!important;padding:6px;gap:4px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;scroll-behavior:auto;cursor:default;flex-wrap:nowrap;white-space:nowrap;width:auto;max-width:none}
html .pa23 .tabs::-webkit-scrollbar{display:none}
html .pa23 .tabs.pa23-arr{cursor:grabbing;user-select:none}
html .pa23 .tabs.pa23-arr button{pointer-events:none}
html .pa23 .tabs button{position:relative;z-index:1;flex:none;min-height:40px;padding:8px 14px;border-radius:11px;font-size:14px;font-weight:600;color:var(--mut);background:none!important;box-shadow:none!important;transition:color .2s}
html .pa23 .tabs button:hover{color:var(--txt)}
html .pa23 .tabs button:hover::before{content:"";position:absolute;inset:0;border-radius:11px;background:var(--hover);z-index:-1}
html .pa23 .tabs button.on{color:var(--pri)!important}
html .pa23 .tabs button.on::before{display:none}
html .pa23 .tabs button:focus-visible{outline:2px solid var(--pri);outline-offset:-2px}
html .pa23 .tabs button .bdg{min-width:20px;height:20px;padding:0 6px;font-size:11px;font-weight:700;border-radius:99px;display:inline-grid;place-items:center;background:#F59E0B;color:#fff;box-shadow:none;margin:0 0 0 3px!important}
html .pa23 .tabs button .bdg.pa23-u{background:#E5484D}
.pa23-ind{position:absolute;z-index:0;top:6px;height:40px;left:0;width:0;border-radius:11px;background:var(--pri-s);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--pri) 22%,transparent);pointer-events:none;transition:transform .32s cubic-bezier(.3,.7,.2,1),width .32s cubic-bezier(.3,.7,.2,1)}
.pa23-ind::after{content:"";position:absolute;left:14px;right:14px;bottom:-1px;height:3px;border-radius:3px 3px 0 0;background:var(--pri)}
.pa23-sb{position:absolute;top:0;bottom:0;width:64px;display:flex;align-items:center;z-index:3;pointer-events:none;opacity:0;transition:opacity .2s}
.pa23-sb.e{left:0;justify-content:flex-start;padding-left:6px;background:linear-gradient(90deg,var(--card) 42%,color-mix(in srgb,var(--card) 0%,transparent))}
.pa23-sb.d{right:0;justify-content:flex-end;padding-right:6px;background:linear-gradient(270deg,var(--card) 42%,color-mix(in srgb,var(--card) 0%,transparent))}
.pa23.pa23-l .pa23-sb.e,.pa23.pa23-r .pa23-sb.d{opacity:1}
.pa23.pa23-l .pa23-sb.e .pa23-seta,.pa23.pa23-r .pa23-sb.d .pa23-seta{pointer-events:auto}
.pa23-seta{position:relative;width:32px;height:32px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--txt);display:grid;place-items:center;cursor:pointer;padding:0;box-shadow:0 2px 8px -2px rgba(16,24,40,.18);transition:background .15s,border-color .15s,transform .15s}
.pa23-seta:hover{background:var(--pri-s);border-color:color-mix(in srgb,var(--pri) 35%,var(--line));color:var(--pri)}
.pa23-seta:active{transform:scale(.94)}
.pa23-seta svg{width:17px;height:17px}
.pa23-seta i{position:absolute;top:-2px;right:-2px;width:10px;height:10px;border-radius:50%;background:#E5484D;box-shadow:0 0 0 2px var(--card);display:none}
.pa23-seta.tem i{display:block}
.pa23-lado{display:flex;align-items:center;gap:8px;padding:6px 8px 6px 6px;border-left:1px solid var(--line);flex:none}
.pa23-pos{font-size:12px;font-weight:600;color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap;padding:0 2px}
.pa23-todas{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:8px 13px;border-radius:11px;border:1px solid var(--line);background:var(--soft,var(--card));color:var(--txt);font-size:13.5px;font-weight:650;cursor:pointer;transition:background .15s,border-color .15s,color .15s;white-space:nowrap}
.pa23-todas:hover,.pa23-todas[aria-expanded="true"]{background:var(--pri-s);border-color:color-mix(in srgb,var(--pri) 35%,var(--line));color:var(--pri)}
.pa23-todas svg{width:16px;height:16px;flex:none}
.pa23-todas b{min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:#E5484D;color:#fff;font-size:11px;display:inline-grid;place-items:center}
.pa23-menu{position:fixed;z-index:9000;width:min(560px,calc(100vw - 24px));max-height:min(72vh,560px);display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:0 24px 48px -16px rgba(10,23,51,.35),0 2px 6px rgba(10,23,51,.08);overflow:hidden;animation:pa23m .16s ease-out}
@keyframes pa23m{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.pa23-menu{animation:none}.pa23-ind{transition:none}}
.pa23-mh{display:flex;align-items:center;gap:10px;padding:14px 16px 10px}
.pa23-mh strong{font-size:15px;color:var(--txt);flex:1}
.pa23-mh span{font-size:12px;color:var(--mut)}
.pa23-busca{position:relative;margin:0 16px 10px}
.pa23-busca svg{position:absolute;left:11px;top:50%;width:16px;height:16px;transform:translateY(-50%);color:var(--mut);pointer-events:none}
.pa23-busca input{width:100%;box-sizing:border-box;min-height:40px;border:1px solid var(--line);border-radius:11px;padding:8px 12px 8px 36px;font:inherit;font-size:14px;background:var(--soft,var(--card));color:var(--txt);outline:none}
.pa23-busca input:focus{border-color:var(--pri);box-shadow:0 0 0 3px var(--pri-s);background:var(--card)}
.pa23-lista{list-style:none;margin:0;padding:0 8px 8px;overflow-y:auto;display:grid;grid-template-columns:1fr 1fr;gap:2px}
.pa23-lista li{margin:0}
.pa23-it{width:100%;display:flex;align-items:flex-start;gap:11px;padding:10px;border:0;border-radius:12px;background:none;text-align:left;cursor:pointer;color:var(--txt);font:inherit}
.pa23-it:hover,.pa23-it.foco{background:var(--hover)}
.pa23-it.on{background:var(--pri-s)}
.pa23-it .ic{width:34px;height:34px;border-radius:10px;flex:none;display:grid;place-items:center;background:var(--line2,#EEF1F7);color:var(--mut)}
.pa23-it.on .ic{background:var(--pri);color:#fff}
.pa23-it .ic svg{width:17px;height:17px}
.pa23-it .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.pa23-it .tx b{font-size:13.5px;font-weight:650;display:flex;align-items:center;gap:6px}
.pa23-it .tx small{font-size:12px;color:var(--mut);line-height:1.35;white-space:normal}
.pa23-it .n{min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:#F59E0B;color:#fff;font-size:11px;font-weight:700;display:inline-grid;place-items:center}
.pa23-it .n.pa23-u{background:#E5484D}
.pa23-it kbd{margin-left:auto;align-self:center;font-family:inherit;font-size:11px;font-weight:600;line-height:1;white-space:nowrap;color:var(--mut);border:1px solid var(--line);border-bottom-width:2px;border-radius:6px;padding:3px 6px;background:var(--card)}
.pa23-vazio{grid-column:1/-1;padding:22px;text-align:center;color:var(--mut);font-size:13.5px}
.pa23-rod{display:flex;gap:14px;flex-wrap:wrap;padding:10px 16px;border-top:1px solid var(--line);font-size:12px;color:var(--mut);background:var(--soft,var(--card))}
.pa23-rod kbd{font-family:inherit;font-size:11px;font-weight:600;line-height:1;border:1px solid var(--line);border-bottom-width:2px;border-radius:6px;padding:2px 5px;background:var(--card);color:var(--txt)}
@media (max-width:640px){
  .pa23{border-radius:14px;margin-bottom:14px}
  .pa23-vp{border-radius:13px 0 0 13px}
  .pa23-sb{width:40px}
  .pa23-seta{display:none}
  .pa23-pos,.pa23-todas span{display:none}
  .pa23-todas{padding:8px 10px}
  html .pa23 .tabs button{padding:8px 11px;font-size:13.5px}
  .pa23-lista{grid-template-columns:1fr}
  .pa23-it kbd,.pa23-rod{display:none}
}
`;
  const st = document.createElement('style');
  st.id = 'pa23-css';
  st.textContent = css;
  document.head.appendChild(st);

  let ultimoScroll = 0;   // posição da barra antes de abrir outra aba
  let ultimoInd = null;   // onde estava o destaque da aba aberta
  let menuAberto = null;

  const botoes = (t) => Array.from(t.querySelectorAll('button[data-a]'));
  const nomeAba = (b) => {
    const c = b.cloneNode(true);
    c.querySelectorAll('svg,.bdg').forEach((x) => x.remove());
    return (c.textContent || '').trim();
  };
  const qtdAba = (b) => {
    const s = b.querySelector('.bdg');
    return s ? (parseInt(s.textContent, 10) || 0) : 0;
  };
  const suave = () => !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function fecharMenu() {
    if (!menuAberto) return;
    const { el, btn, off } = menuAberto;
    menuAberto = null;
    off();
    el.remove();
    if (btn && btn.isConnected) btn.setAttribute('aria-expanded', 'false');
  }

  function abrirMenu(btn, t) {
    if (menuAberto) { fecharMenu(); return; }
    const bs = botoes(t);
    const itens = bs.map((b, i) => ({ b, i, k: b.dataset.a, nome: nomeAba(b), n: qtdAba(b), on: b.classList.contains('on'), svg: (b.querySelector('svg') || {}).outerHTML || '' }));
    const pend = itens.reduce((s, x) => s + x.n, 0);
    const el = document.createElement('div');
    el.className = 'pa23-menu';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Todas as abas do Ponto Biométrico IA');
    el.innerHTML = `<div class="pa23-mh"><strong>Todas as abas</strong><span>${itens.length} abas${pend ? ` · ${pend} ${pend === 1 ? 'pendência' : 'pendências'}` : ''}</span></div>
      <div class="pa23-busca">${I_BUSCA}<input type="search" placeholder="Procurar aba" aria-label="Procurar aba" autocomplete="off"></div>
      <ul class="pa23-lista" role="listbox"></ul>
      <div class="pa23-rod"><span><kbd>Alt</kbd> + <kbd>1</kbd> a <kbd>9</kbd> abre a aba direto</span><span><kbd>←</kbd> <kbd>→</kbd> passam de aba na barra</span><span><kbd>Esc</kbd> fecha</span></div>`;
    document.body.appendChild(el);
    const ul = el.querySelector('.pa23-lista');
    const inp = el.querySelector('input');
    let foco = 0;
    let vis = itens;
    const pintar = () => {
      const q = (inp.value || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      vis = itens.filter((x) => !q || (x.nome + ' ' + (INFO[x.k] || '')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q));
      if (foco >= vis.length) foco = 0;
      ul.innerHTML = vis.length ? vis.map((x, j) => `<li><button type="button" role="option" class="pa23-it${x.on ? ' on' : ''}${j === foco ? ' foco' : ''}" data-i="${x.i}" aria-selected="${x.on}">
          <span class="ic">${x.svg}</span><span class="tx"><b>${esc(x.nome)}${x.n ? `<span class="n${URGENTE[x.k] ? ' pa23-u' : ''}">${x.n}</span>` : ''}</b><small>${esc(INFO[x.k] || '')}</small></span>${x.i < 9 ? `<kbd>Alt ${x.i + 1}</kbd>` : ''}</button></li>`).join('')
        : '<li class="pa23-vazio">Nenhuma aba com esse nome.</li>';
    };
    pintar();
    const escolher = (i) => { const b = bs[i]; fecharMenu(); if (b && b.isConnected) b.click(); };
    ul.addEventListener('click', (ev) => { const it = ev.target.closest('.pa23-it'); if (it) escolher(+it.dataset.i); });
    inp.addEventListener('input', () => { foco = 0; pintar(); });
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (!vis.length) return;
        foco = (foco + (ev.key === 'ArrowDown' ? 1 : -1) + vis.length) % vis.length;
        pintar();
        const f = ul.querySelector('.foco');
        if (f) f.scrollIntoView({ block: 'nearest' });
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        if (vis[foco]) escolher(vis[foco].i);
      }
    });
    const pos = () => {
      const r = btn.getBoundingClientRect();
      const w = el.offsetWidth;
      el.style.top = Math.min(r.bottom + 8, window.innerHeight - el.offsetHeight - 12) + 'px';
      el.style.left = Math.max(12, Math.min(r.right - w, window.innerWidth - w - 12)) + 'px';
    };
    pos();
    const fora = (ev) => { if (!el.contains(ev.target) && !btn.contains(ev.target)) fecharMenu(); };
    const tecla = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); fecharMenu(); btn.focus(); } };
    const mudou = () => { if (!btn.isConnected) fecharMenu(); else pos(); };
    document.addEventListener('pointerdown', fora, true);
    document.addEventListener('keydown', tecla, true);
    window.addEventListener('resize', mudou);
    window.addEventListener('scroll', mudou, true);
    menuAberto = { el, btn, off: () => { document.removeEventListener('pointerdown', fora, true); document.removeEventListener('keydown', tecla, true); window.removeEventListener('resize', mudou); window.removeEventListener('scroll', mudou, true); } };
    btn.setAttribute('aria-expanded', 'true');
    if (!window.matchMedia || !matchMedia('(pointer: coarse)').matches) setTimeout(() => inp.focus(), 20);
  }

  function montar(box) {
    const t = box && box.querySelector(':scope > .tabs');
    if (!t || !box.querySelector(':scope > #bi') || t.closest('.pa23')) return;
    fecharMenu();
    const bs = botoes(t);
    if (!bs.length) return;

    // casca: área que rola + setas por cima + botão "Todas as abas"
    const w = document.createElement('div');
    w.className = 'pa23 pa23-fixa';
    w.innerHTML = '<div class="pa23-vp"><div class="pa23-sb e"><button type="button" class="pa23-seta" data-s="-1" aria-label="Ver abas à esquerda" title="Ver abas à esquerda">' + I_ESQ + '<i></i></button></div><div class="pa23-sb d"><button type="button" class="pa23-seta" data-s="1" aria-label="Ver mais abas à direita" title="Ver mais abas à direita">' + I_DIR + '<i></i></button></div></div>'
      + '<div class="pa23-lado"><span class="pa23-pos" aria-live="polite"></span><button type="button" class="pa23-todas" aria-haspopup="dialog" aria-expanded="false" title="Ver todas as abas">' + I_TODAS + '<span>Todas as abas</span></button></div>';
    t.parentNode.insertBefore(w, t);
    const vp = w.querySelector('.pa23-vp');
    vp.insertBefore(t, vp.firstChild);

    // acessibilidade, descrição ao parar o mouse e cor das pendências
    t.setAttribute('role', 'tablist');
    t.setAttribute('aria-label', 'Abas do Ponto Biométrico IA');
    bs.forEach((b, i) => {
      const on = b.classList.contains('on');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      const nm = nomeAba(b);
      const n = qtdAba(b);
      b.title = (INFO[b.dataset.a] ? `${nm}: ${INFO[b.dataset.a]}` : nm) + (n ? ` (${n} ${n === 1 ? 'pendente' : 'pendentes'})` : '') + (i < 9 ? ` · Alt+${i + 1}` : '');
      const s = b.querySelector('.bdg');
      if (s && URGENTE[b.dataset.a]) s.classList.add('pa23-u');
    });
    const ativa = bs.find((b) => b.classList.contains('on')) || bs[0];
    const idx = bs.indexOf(ativa);
    const pend = bs.reduce((s, b) => s + qtdAba(b), 0);
    const pos = w.querySelector('.pa23-pos');
    pos.textContent = `${idx + 1} de ${bs.length}`;
    const tb = w.querySelector('.pa23-todas');
    if (pend) { tb.insertAdjacentHTML('beforeend', `<b>${pend}</b>`); tb.title = `Ver todas as abas (${pend} ${pend === 1 ? 'pendência' : 'pendências'})`; }
    tb.addEventListener('click', () => abrirMenu(tb, t));

    // destaque que desliza da aba anterior para a nova
    const ind = document.createElement('span');
    ind.className = 'pa23-ind';
    ind.setAttribute('aria-hidden', 'true');
    t.insertBefore(ind, t.firstChild);
    const colocar = (b, anim) => {
      if (!anim) ind.style.transition = 'none';
      ind.style.transform = `translateX(${b.offsetLeft}px)`;
      ind.style.width = b.offsetWidth + 'px';
      ind.style.top = b.offsetTop + 'px';
      ind.style.height = b.offsetHeight + 'px';
      if (!anim) { void ind.offsetWidth; ind.style.transition = ''; }
    };

    // setas, sombras e aviso de pendência escondida
    const setaE = w.querySelector('.pa23-seta[data-s="-1"]');
    const setaD = w.querySelector('.pa23-seta[data-s="1"]');
    const atualizar = () => {
      const max = t.scrollWidth - t.clientWidth;
      const x = t.scrollLeft;
      w.classList.toggle('pa23-l', x > 2);
      w.classList.toggle('pa23-r', x < max - 2);
      const ve = x, vd = x + t.clientWidth;
      setaE.classList.toggle('tem', bs.some((b) => qtdAba(b) && b.offsetLeft < ve - 4));
      setaD.classList.toggle('tem', bs.some((b) => qtdAba(b) && b.offsetLeft + b.offsetWidth > vd + 4));
    };
    const rolarPara = (x) => {
      const max = t.scrollWidth - t.clientWidth;
      x = Math.max(0, Math.min(max, x));
      if (t.scrollTo) t.scrollTo({ left: x, behavior: suave() ? 'smooth' : 'auto' }); else t.scrollLeft = x;
    };
    const centrar = (b) => rolarPara(b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2);
    [setaE, setaD].forEach((s) => s.addEventListener('click', () => rolarPara(t.scrollLeft + (+s.dataset.s) * Math.max(160, t.clientWidth * 0.7))));
    t.addEventListener('scroll', () => { ultimoScroll = t.scrollLeft; atualizar(); }, { passive: true });

    // roda do mouse rola para os lados (e deixa a página rolar quando a barra chega no fim)
    t.addEventListener('wheel', (ev) => {
      if (ev.ctrlKey) return;
      const max = t.scrollWidth - t.clientWidth;
      if (max <= 0) return;
      const d = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY;
      if (!d) return;
      const px = ev.deltaMode === 1 ? d * 32 : ev.deltaMode === 2 ? d * t.clientWidth : d;
      if ((px < 0 && t.scrollLeft <= 0) || (px > 0 && t.scrollLeft >= max - 1)) return;
      ev.preventDefault();
      t.scrollLeft += px;
    }, { passive: false });

    // arrastar com o mouse (um clique curto continua abrindo a aba)
    let arr = null;
    t.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType !== 'mouse' || ev.button !== 0 || t.scrollWidth <= t.clientWidth) return;
      arr = { x: ev.clientX, s: t.scrollLeft, mov: false, id: ev.pointerId };
    });
    t.addEventListener('pointermove', (ev) => {
      if (!arr || ev.pointerId !== arr.id) return;
      const dx = ev.clientX - arr.x;
      if (!arr.mov && Math.abs(dx) > 6) {
        arr.mov = true;
        t.classList.add('pa23-arr');
        try { t.setPointerCapture(ev.pointerId); } catch (e) { /* sem captura */ }
      }
      if (arr.mov) t.scrollLeft = arr.s - dx;
    });
    const soltar = (ev) => {
      if (!arr || (ev && ev.pointerId !== arr.id)) return;
      const mexeu = arr.mov;
      arr = null;
      t.classList.remove('pa23-arr');
      if (mexeu) {
        const bloq = (e) => { e.stopPropagation(); e.preventDefault(); };
        t.addEventListener('click', bloq, { capture: true, once: true });
        setTimeout(() => t.removeEventListener('click', bloq, true), 0);
      }
    };
    t.addEventListener('pointerup', soltar);
    t.addEventListener('pointercancel', soltar);

    // teclado na barra: setas passam de aba, Home e End vão para a primeira e a última
    t.addEventListener('keydown', (ev) => {
      const i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      let j = -1;
      if (ev.key === 'ArrowRight') j = (i + 1) % bs.length;
      else if (ev.key === 'ArrowLeft') j = (i - 1 + bs.length) % bs.length;
      else if (ev.key === 'Home') j = 0;
      else if (ev.key === 'End') j = bs.length - 1;
      if (j < 0) return;
      ev.preventDefault();
      bs[j].focus({ preventScroll: true });
      centrar(bs[j]);
    });

    // presa no topo ao descer a tela: desconta o espaço de cima da área que rola
    let rol = w.parentElement;
    while (rol && rol !== document.body && !/(auto|scroll)/.test(getComputedStyle(rol).overflowY)) rol = rol.parentElement;
    if (rol && rol !== document.body) {
      const pad = parseFloat(getComputedStyle(rol).paddingTop) || 0;
      w.style.top = (8 - pad) + 'px';
      const preso = () => {
        if (!w.isConnected) { rol.removeEventListener('scroll', preso); return; }
        const r = w.getBoundingClientRect(), rr = rol.getBoundingClientRect();
        w.classList.toggle('pa23-preso', rol.scrollTop > 0 && r.top <= rr.top + 9.5);
        if (menuAberto && menuAberto.btn === tb) fecharMenu();
      };
      rol.addEventListener('scroll', preso, { passive: true });
      preso();
    }

    // posição inicial: começa onde a barra estava e desliza até a aba aberta
    t.scrollLeft = ultimoScroll;
    if (ultimoInd) {
      ind.style.transition = 'none';
      ind.style.transform = `translateX(${ultimoInd.x}px)`;
      ind.style.width = ultimoInd.w + 'px';
      void ind.offsetWidth;
      ind.style.transition = '';
    }
    requestAnimationFrame(() => {
      if (!t.isConnected) return;
      colocar(ativa, !!ultimoInd && suave());
      ultimoInd = { x: ativa.offsetLeft, w: ativa.offsetWidth };
      const fora = ativa.offsetLeft < t.scrollLeft + 24 || ativa.offsetLeft + ativa.offsetWidth > t.scrollLeft + t.clientWidth - 24;
      if (fora) centrar(ativa);
      atualizar();
    });
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => { if (!t.isConnected) { ro.disconnect(); return; } colocar(ativa, false); ultimoInd = { x: ativa.offsetLeft, w: ativa.offsetWidth }; atualizar(); });
      ro.observe(t);
    } else {
      window.addEventListener('resize', atualizar);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (t.isConnected) { colocar(ativa, false); atualizar(); } });
  }

  // Alt+1 a Alt+9 abrem as abas quando a tela do ponto está aberta
  document.addEventListener('keydown', (ev) => {
    if (!ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    const m = /^Digit([1-9])$/.exec(ev.code || '');
    if (!m) return;
    const t = document.querySelector('.pa23 .tabs');
    if (!t || !t.offsetParent) return;
    if (document.querySelector('#modal-root .ov')) return;
    const b = botoes(t)[+m[1] - 1];
    if (!b) return;
    ev.preventDefault();
    fecharMenu();
    b.click();
  });

  const vBioAntes = vBio;
  vBio = function (a) {
    const o = vBioAntes.apply(this, arguments);
    try { montar(a); } catch (err) { self.__eng && __eng(err); }
    return o;
  };
})();
