/* NEXUM RH · ajustes ligados ao Portal (15/12/2026)
   1) Foto da assinatura: o colaborador agora assina com uma foto só. O RH vê a foto, com data e hora,
      na lista de documentos, em "Documentos e assinaturas" e no certificado do documento assinado (e no PDF).
   2) Regimento interno: lista de quem assinou a ciência pelo Portal e botão "Mandar de novo"
      (para uma pessoa ou para todos). Ao mandar de novo, o item volta no Portal até a pessoa assinar outra vez.
      As assinaturas antigas continuam guardadas e aparecem aqui.
   3) Clube de descontos: botão liga/desliga. Desligado, some do Portal; os parceiros continuam guardados.
   Nada aqui mexe na biometria nem no ponto. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof modal !== 'function') return;
  const ESC = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const quando = (v) => { try { return new Date(v).toLocaleString('pt-BR'); } catch (e) { return ''; } };
  const editaRH = () => (typeof podeEditar !== 'function' || podeEditar()) && (typeof can !== 'function' || can('admin', 'rh'));
  const nomeDe = (id) => ((typeof colabById === 'function' && colabById(id)) || {}).nome || '';

  /* ---------- 1) foto da assinatura ---------- */
  function verFoto(src, titulo, sub) {
    modal(titulo || 'Foto tirada na assinatura', `<img src="${ESC(src)}" alt="Foto tirada na assinatura" style="width:100%;max-width:420px;border-radius:10px;display:block;margin:0 auto 10px">${sub ? `<p class="hint" style="text-align:center;margin:0">${sub}</p>` : ''}`, { size: 'sm' });
  }
  window.nxVerFotoAssinatura = verFoto;
  if (typeof blocoAssin === 'function') {
    const b0 = blocoAssin;
    blocoAssin = function (doc) {
      let h = b0.apply(this, arguments);
      const a = doc && doc.assinatura;
      if (!a || !a.selfie || typeof h !== 'string') return h;
      const velho = `<div><div>Selfie</div><img src="${a.selfie}" alt="Selfie no momento da assinatura" style="height:90px;border-radius:6px"></div>`;
      const novo = `<div><div><b>Foto tirada na assinatura</b></div><img src="${a.selfie}" alt="Foto tirada na assinatura" style="height:150px;border-radius:8px;border:1px solid #bbb;display:block;margin:4px 0"><div style="font-size:10.5px;color:#444">${ESC(quando(a.fotoEm || a.em))}${a.modo === 'facial' ? ' · conferida com o rosto cadastrado' : ''}</div></div>`;
      return h.indexOf(velho) >= 0 ? h.replace(velho, novo) : h;
    };
  }
  function miniatura(d) {
    const a = d.assinatura || {};
    return `<img src="${ESC(a.selfie)}" data-nxf="${ESC(d.id)}" alt="Foto da assinatura" title="Ver a foto da assinatura" style="width:40px;height:40px;object-fit:cover;border-radius:6px;cursor:pointer;vertical-align:middle;margin-left:8px">`;
  }
  function ligarMiniaturas(raiz) {
    $$('[data-nxf]:not([data-nxfl])', raiz).forEach((img) => {
      img.dataset.nxfl = '1';
      img.onclick = (ev) => {
        ev.stopPropagation();
        const d = (S.data.docs || []).find((x) => x.id === img.dataset.nxf);
        if (!d || !d.assinatura) return;
        verFoto(d.assinatura.selfie, d.titulo, `${ESC(d.assinatura.nome || nomeDe(d.colabId))} · ${ESC(quando(d.assinatura.fotoEm || d.assinatura.em))}`);
      };
    });
  }
  function enfeitarDocs() {
    // Portal > Documentos (lista principal) e lista do modelo (J50)
    $$('button[data-vd]').forEach((b) => {
      const d = (S.data.docs || []).find((x) => x.id === b.dataset.vd);
      const tr = b.closest('tr');
      if (!d || !tr || tr.dataset.nxf15 || d.status !== 'assinado' || !d.assinatura || !d.assinatura.selfie) return;
      tr.dataset.nxf15 = '1';
      const velha = tr.querySelector('img[alt="Selfie"]');
      if (velha) { velha.dataset.nxf = d.id; velha.title = 'Ver a foto da assinatura'; velha.style.cursor = 'pointer'; return; }
      const pill = tr.querySelector('.pill.ok');
      if (pill) pill.insertAdjacentHTML('afterend', miniatura(d));
    });
    $$('button[data-vd50]').forEach((b) => {
      const d = (S.data.docs || []).find((x) => x.id === b.dataset.vd50);
      const li = b.closest('li');
      if (!d || !li || li.dataset.nxf15 || d.status !== 'assinado' || !d.assinatura || !d.assinatura.selfie) return;
      li.dataset.nxf15 = '1';
      b.insertAdjacentHTML('beforebegin', miniatura(d).replace('margin-left:8px', 'margin:0 8px'));
    });
    ligarMiniaturas(document);
  }

  /* ---------- 2) regimento interno: quem assinou e mandar de novo ---------- */
  const reenvioDe = (c) => { const a = String((c && c.regimentoReenvio) || ''), b = String(S.data.config.regimentoReenvio || ''); return a > b ? a : b; };
  const assinaturasReg = (c) => (S.data.assin || []).filter((x) => x.colabId === c.id && x.tipo === 'regimento').sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
  function situacaoReg(c) {
    const r = reenvioDe(c), todas = assinaturasReg(c), valida = todas.find((x) => !r || String(x.em || '') >= r);
    return { r, todas, valida, antigas: todas.filter((x) => x !== valida) };
  }
  function painelRegimento(sec) {
    const lista = (typeof ativos === 'function' ? ativos() : S.data.colab).filter((c) => c.portal && c.portal.ativo).sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
    const pode = editaRH();
    const linhas = lista.map((c) => {
      const s = situacaoReg(c);
      const foto = s.valida && (s.valida.selfie || s.valida.foto);
      const sit = s.valida
        ? `<span class="pill ok">Assinou em ${ESC(new Date(s.valida.em).toLocaleDateString('pt-BR'))}</span>${foto ? `<img src="${ESC(foto)}" data-nxra="${ESC(s.valida.id)}" alt="Foto da assinatura" title="Ver a foto" style="width:36px;height:36px;object-fit:cover;border-radius:6px;cursor:pointer;vertical-align:middle;margin-left:8px">` : ''}`
        : `<span class="pill warn">Falta assinar</span>${s.r ? `<div class="hint">Mandado de novo em ${ESC(new Date(s.r).toLocaleDateString('pt-BR'))}</div>` : ''}`;
      const ant = s.antigas.length ? `<div class="hint">Antes: ${s.antigas.map((x) => ESC(new Date(x.em).toLocaleDateString('pt-BR'))).join(', ')}</div>` : '';
      return `<tr><td><b>${ESC(c.nome)}</b>${ant}</td><td>${sit}</td><td class="n">${pode && s.valida ? `<button class="btn ghost sm" data-rg15="${ESC(c.id)}">Mandar de novo</button>` : ''}</td></tr>`;
    }).join('');
    const ok = lista.filter((c) => situacaoReg(c).valida).length;
    sec.innerHTML = `<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:8px"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Ciência pelo Portal</h2><p class="hint" style="margin:0">Depois que a pessoa assina, o Regimento interno sai do menu do Portal dela. Mandando de novo, ele volta até ela assinar outra vez. As assinaturas antigas ficam guardadas.</p></div>${pode && lista.length ? '<button class="btn sec" id="rg15-t">Mandar de novo para todos</button>' : ''}</div>
      <div class="row" style="gap:8px;margin-bottom:10px"><span class="pill ok">${ok} assinaram</span><span class="pill warn">${lista.length - ok} faltam</span></div>
      ${lista.length ? `<div class="tbl-wrap" style="max-height:50vh;overflow:auto"><table><thead><tr><th>Funcionário</th><th>Situação</th><th></th></tr></thead><tbody>${linhas}</tbody></table></div>` : '<div class="panel empty" style="margin:0"><b>Ninguém com acesso ao Portal</b>Quando os funcionários tiverem acesso, a ciência de cada um aparece aqui.</div>'}`;
    const t = $('#rg15-t', sec);
    if (t) t.onclick = () => confirmar('Mandar o regimento de novo para todos? O item volta no Portal de cada um até a pessoa assinar outra vez.', () => {
      S.data.config.regimentoReenvio = new Date().toISOString();
      save('config'); audit('Mandou o regimento interno de novo para todos assinarem');
      toast('Regimento mandado de novo para todos.'); painelRegimento(sec);
    }, 'Mandar de novo');
    $$('[data-rg15]', sec).forEach((b) => b.onclick = () => {
      const c = colabById(b.dataset.rg15); if (!c) return;
      confirmar(`Mandar o regimento de novo para ${ESC(c.nome)}? O item volta no Portal até a pessoa assinar outra vez.`, () => {
        c.regimentoReenvio = new Date().toISOString();
        save('colab'); audit(`Mandou o regimento interno de novo para ${c.nome}`);
        toast(`Regimento mandado de novo para ${c.nome.split(' ')[0]}.`); painelRegimento(sec);
      }, 'Mandar de novo');
    });
    $$('[data-nxra]', sec).forEach((img) => img.onclick = () => {
      const a = (S.data.assin || []).find((x) => x.id === img.dataset.nxra); if (!a) return;
      verFoto(a.selfie || a.foto, 'Ciência do regimento interno', `${ESC(nomeDe(a.colabId))} · ${ESC(quando(a.em))}`);
    });
  }
  function enfeitarRegimento() {
    const ta = document.getElementById('rg-t');
    if (!ta) return;
    const sec = ta.closest('section');
    if (!sec || document.getElementById('rg15')) return;
    const n = document.createElement('section');
    n.className = 'panel'; n.id = 'rg15';
    sec.after(n);
    painelRegimento(n);
  }

  /* ---------- 3) clube de descontos: liga e desliga ---------- */
  function enfeitarClube() {
    if (document.getElementById('cb15')) return;
    const h = $$('section.panel h2').find((x) => x.textContent.trim() === 'Clube de descontos' && x.closest('section').querySelector('.hint') && /Parceiros da cidade/.test(x.closest('section').textContent));
    if (!h) return;
    const sec = h.closest('section');
    const ligado = S.data.config.clubeAtivo !== false, qtd = (S.data.config.clube || []).length, pode = typeof podeEditar !== 'function' || podeEditar();
    const box = document.createElement('div');
    box.id = 'cb15';
    box.style.cssText = 'margin-top:12px;padding-top:12px;border-top:1px solid var(--line,#E5E7EB)';
    box.innerHTML = `<label class="row" style="gap:10px;cursor:${pode ? 'pointer' : 'default'};align-items:center"><input type="checkbox" id="cb15-on" ${ligado ? 'checked' : ''} ${pode ? '' : 'disabled'} style="width:20px;height:20px"><b>Clube de descontos no Portal: <span id="cb15-st">${ligado ? 'ligado' : 'desligado'}</span></b></label>
      <p class="hint" style="margin:4px 0 0" id="cb15-h"></p>`;
    sec.appendChild(box);
    const dica = () => {
      const on = S.data.config.clubeAtivo !== false;
      $('#cb15-st', box).textContent = on ? 'ligado' : 'desligado';
      $('#cb15-h', box).textContent = !on ? 'Desligado: não aparece no Portal. Os parceiros continuam guardados.'
        : qtd ? `Aparece no Portal com ${qtd} parceiro${qtd > 1 ? 's' : ''}.` : 'Ligado, mas só aparece no Portal depois que você cadastrar o primeiro parceiro.';
    };
    dica();
    const cb = $('#cb15-on', box);
    cb.onchange = () => {
      S.data.config.clubeAtivo = cb.checked;
      save('config'); audit((cb.checked ? 'Ligou' : 'Desligou') + ' o clube de descontos no Portal');
      toast(cb.checked ? 'Clube de descontos ligado.' : 'Clube de descontos desligado. Ele sai do Portal.');
      dica();
    };
  }

  let agendado = 0;
  const tudo = () => { try { enfeitarDocs(); } catch (e) { console.warn(e); } try { enfeitarRegimento(); } catch (e) { console.warn(e); } try { enfeitarClube(); } catch (e) { console.warn(e); } };
  new MutationObserver(() => { if (agendado) return; agendado = requestAnimationFrame(() => { agendado = 0; tudo(); }); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
