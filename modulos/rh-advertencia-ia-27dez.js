/* NEXUM RH · Advertência redigida pela IA (27/12/2026)
   Pedido dela: o RH escreve o fato numa frase, por exemplo "chegou 2h atrasado sem avisar pela 3ª vez no mês",
   e a advertência formal sai pronta, com o fato, a data e as faltas anteriores registradas, para o funcionário
   assinar no Portal. Acaba o modelo de Word.
   Como funciona (janela "Aplicar advertência" / "Aplicar suspensão" / "Registrar ocorrência"):
   - Um quadro no topo da janela recebe a frase. "Montar com a IA" pede à OLIVIA (a IA de sempre, pelo servidor)
     só o que a frase diz: motivo, hora, data (se a frase disser), quem presenciou e o fato em linguagem formal.
   - O resto vem do sistema, não da IA: medidas anteriores (advertências e suspensões já registradas),
     atrasos marcados no ponto e faltas/atrasos registrados em Ocorrências no mesmo período.
     Se a frase diz "3ª vez" e o sistema não tem os registros, aparece um aviso e o documento cita só o registrado.
   - Tudo cai nos campos de sempre da janela, como rascunho: o RH lê, muda o que quiser e vê o documento.
     Nada vai ao funcionário antes do RH marcar "Li e conferi" e clicar em Registrar (que envia ao Portal
     como já acontecia, para quem tem acesso).
   - O registro guarda a frase escrita pelo RH (fraseRH) e a marca redigidaIA.
   Não mexe no documento, na assinatura, no ponto nem na biometria. Sem regra nova no Firebase.
   Para voltar como era: tirar a linha <script src="modulos/rh-advertencia-ia-27dez.js"> do index.html
   e do src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (window.__nxAdvIA27) return;
  if (typeof S === 'undefined' || typeof formDisc !== 'function' || typeof MOTIVOS_DISC === 'undefined' || typeof textoFatos !== 'function') return;
  window.__nxAdvIA27 = 1;

  const D = document;
  const E = (v) => esc(v);
  const svg = (p, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    pena: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    brilho: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="2.5"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    alerta: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5M12 18h.01"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
  };
  const DISC = ['advertencia', 'suspensao'];
  const MES = (ds) => { try { return mesNome(ds.slice(0, 7)); } catch (e) { return ds.slice(0, 7); } };

  /* ---------- registros que estão no sistema ---------- */
  // período a comparar: o mês da data do fato (ou semana / 12 meses, se a frase falar disso)
  function periodo(dataFato, p) {
    const d = pd(dataFato) || hoje();
    if (p === 'semana') { const ini = addD(d, -6); return { ini: iso(ini), fim: dataFato, nome: 'nos 7 dias antes' }; }
    if (p === 'ano') return { ini: iso(addD(d, -365)), fim: dataFato, nome: 'nos últimos 12 meses' };
    return { ini: dataFato.slice(0, 7) + '-01', fim: dataFato, nome: 'em ' + MES(dataFato) };
  }
  const coberto = (colabId, ds) => (S.data.ocorr || []).some((o) => o.colabId === colabId && ['atestado', 'abono'].includes(o.tipo) && o.data && ds >= o.data && ds <= iso(addD(pd(o.data), Math.max(0, (+o.dias || 1) - 1))));
  // atrasos marcados no ponto (antes do dia do fato), com a mesma conta do Cartão Ponto
  function atrasosPonto(c, per) {
    if (typeof atrasoMin !== 'function') return [];
    return (S.data.ponto || []).filter((r) => r.colabId === c.id && r.data >= per.ini && r.data < per.fim && Array.isArray(r.marc) && r.marc.length)
      .map((r) => {
        const m = r.marc.slice().sort(), t = typeof turnoDia === 'function' ? turnoDia(c, pd(r.data), S.data.config) : null;
        // conta como atraso só o que passa da tolerância (igual ao Cartão Ponto); o texto mostra o atraso real
        const real = t && typeof hmMin === 'function' ? hmMin(m[0]) - hmMin(t.ent) : 0;
        return { data: r.data, min: atrasoMin(c, r.data, m) > 0 ? Math.max(real, 1) : 0 };
      })
      .filter((x) => x.min > 0 && !coberto(c.id, x.data))
      .sort((a, b) => a.data.localeCompare(b.data));
  }
  function ocorrDe(c, tipos, per) {
    return (S.data.ocorr || []).filter((o) => o.colabId === c.id && tipos.includes(o.tipo) && o.data >= per.ini && o.data < per.fim).sort((a, b) => a.data.localeCompare(b.data));
  }
  // o que conta como "mesma conduta" no período, por motivo
  function anteriores(c, motivo, per) {
    const out = [];
    if (motivo === 'atraso' || motivo === 'ponto') {
      const vistos = new Set();
      ocorrDe(c, ['atraso'], per).forEach((o) => { vistos.add(o.data); out.push({ data: o.data, txt: `atraso registrado em ${fd(o.data)}` }); });
      atrasosPonto(c, per).forEach((x) => { if (!vistos.has(x.data)) out.push({ data: x.data, txt: `atraso de ${hmTxt(x.min)} no ponto em ${fd(x.data)}`, ponto: 1 }); });
    }
    if (motivo === 'falta' || motivo === 'posto') ocorrDe(c, ['falta'], per).forEach((o) => out.push({ data: o.data, txt: `falta injustificada registrada em ${fd(o.data)}` }));
    // medidas do mesmo motivo no período (as medidas de qualquer motivo já entram no texto padrão)
    return out.sort((a, b) => a.data.localeCompare(b.data));
  }
  const hmTxt = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m} min`);

  /* ---------- IA: só lê a frase ---------- */
  const MOTIVOS = () => Object.entries(MOTIVOS_DISC).map(([k, v]) => `${k} = ${v.t}`).join('\n');
  function prompt(dataForm) {
    const hj = iso(hoje());
    return `Você ajuda o RH de uma empresa brasileira a montar advertências disciplinares. O RH escreveu o fato numa frase.
Leia a frase e responda SOMENTE com um objeto JSON, sem texto antes ou depois, com estas chaves:
"motivo": uma destas chaves (a que melhor descreve a conduta):
${MOTIVOS()}
"data": a data do fato no formato AAAA-MM-DD, só se a frase disser uma data ou "hoje", "ontem", "anteontem" ou um dia da semana (hoje é ${hj}); se não disser, "".
"hora": horário no formato HH:MM, só se a frase disser um horário de relógio; se não disser, "".
"local": o local, só se a frase disser; se não, "".
"testemunhas": nomes de quem presenciou, só se a frase disser; se não, "".
"vezes": se a frase disser quantas vezes isso já aconteceu (por exemplo "pela 3ª vez" = 3, "de novo" sem número = null), o número contando esta vez; se não, null.
"periodo": "semana", "mes" ou "ano" se a frase disser o período dessas vezes; se não, null.
"detalhes": o fato reescrito em português formal, objetivo e impessoal, em terceira pessoa, numa ou duas frases, sem o nome da pessoa, sem a data, sem adjetivos ofensivos, sem opinião e sem contar as vezes anteriores. Não acrescente nada que a frase não diga (nenhum horário, valor, nome, consequência ou artigo de lei).
Se a frase não descrever uma conduta de trabalho, use "motivo": "outro" e "detalhes": "".
A data padrão da janela é ${dataForm || hj}.`;
  }
  function lerJSON(txt) {
    const t = String(txt || '').replace(/```json|```/g, '');
    const i = t.indexOf('{'), j = t.lastIndexOf('}');
    if (i < 0 || j <= i) throw new Error('A IA não devolveu o rascunho no formato esperado. Tente de novo.');
    return JSON.parse(t.slice(i, j + 1));
  }
  const limpa = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n || 600);
  function normaliza(r, dataForm) {
    const o = {};
    o.motivo = MOTIVOS_DISC[r.motivo] ? r.motivo : 'outro';
    o.data = /^\d{4}-\d{2}-\d{2}$/.test(r.data || '') && pd(r.data) && r.data <= iso(hoje()) ? r.data : dataForm;
    o.hora = /^([01]\d|2[0-3]):[0-5]\d$/.test(r.hora || '') ? r.hora : '';
    o.local = limpa(r.local, 120);
    o.testemunhas = limpa(r.testemunhas, 160);
    o.vezes = Number.isInteger(+r.vezes) && +r.vezes > 0 && +r.vezes < 100 && r.vezes !== null && r.vezes !== '' ? +r.vezes : null;
    o.periodo = ['semana', 'mes', 'ano'].includes(r.periodo) ? r.periodo : null;
    o.detalhes = limpa(r.detalhes, 900);
    return o;
  }
  async function perguntar(frase, dataForm) {
    if (typeof perguntarIA !== 'function') throw new Error('A IA não está disponível nesta versão.');
    const txt = await perguntarIA([{ role: 'user', content: 'Frase do RH: ' + frase }], prompt(dataForm));
    return normaliza(lerJSON(txt), dataForm);
  }

  /* ---------- texto final (rascunho) ---------- */
  function montarTexto(c, r, ant, per) {
    let t = textoFatos(c, { motivo: r.motivo, data: r.data, hora: r.hora, local: r.local, testemunhas: r.testemunhas, detalhes: r.detalhes });
    if (ant.length) {
      const frase = ` Constam ainda no sistema ${ant.length} registro${ant.length > 1 ? 's' : ''} anterior${ant.length > 1 ? 'es' : ''} da mesma natureza ${per.nome}: ${ant.map((a) => a.txt).join('; ')}.`;
      const k = t.lastIndexOf(' A conduta contraria');
      t = k > 0 ? t.slice(0, k) + frase + t.slice(k) : t + frase;
    }
    return t;
  }

  /* ---------- quadro na janela ---------- */
  const tipoAtual = (m) => { const s = m && m.querySelector('#o-t'); return s ? s.value : ''; };
  function quadro(m) {
    const body = m.querySelector('.modal-b');
    if (!body) return null;
    let q = body.querySelector('#ai7');
    if (!DISC.includes(tipoAtual(m))) { if (q) q.remove(); return null; }
    if (q) return q;
    body.insertAdjacentHTML('afterbegin', `<section class="ai7" id="ai7" aria-label="Montar a advertência com a IA">
      <div class="ai7-h"><div class="ai7-ic">${svg(I.pena, 20)}</div><div><b>Escreva o que aconteceu numa frase</b><span>A IA monta o documento formal com o fato, a data e o que já está registrado no sistema. Você confere antes de enviar.</span></div></div>
      <div class="ai7-in"><label class="vh" for="ai7-f">O que aconteceu</label><textarea class="inp" id="ai7-f" rows="2" maxlength="600" placeholder="Ex.: chegou 2h atrasado sem avisar pela 3ª vez no mês"></textarea>
      <button type="button" class="btn" id="ai7-go">${svg(I.brilho, 16)}<span>Montar com a IA</span></button></div>
      <div id="ai7-r" aria-live="polite"></div></section>`);
    q = body.querySelector('#ai7');
    const f = q.querySelector('#ai7-f');
    f.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); montar(m); } });
    q.querySelector('#ai7-go').onclick = () => montar(m);
    guardaRegistrar(m);
    return q;
  }

  const setVal = (m, sel, v) => { const el = m.querySelector(sel); if (el && v != null) { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); } };

  async function montar(m) {
    const q = m.querySelector('#ai7'); if (!q) return;
    const frase = limpa(q.querySelector('#ai7-f').value, 600);
    const c = colabById((m.querySelector('#o-c') || {}).value);
    if (!c) return toast('Escolha o funcionário primeiro.', !0);
    if (frase.length < 8) return toast('Escreva o que aconteceu, por exemplo: chegou 2h atrasado sem avisar.', !0);
    const bt = q.querySelector('#ai7-go'), rs = q.querySelector('#ai7-r');
    bt.disabled = !0; bt.querySelector('span').textContent = 'Montando…';
    rs.innerHTML = '<p class="ai7-esp">Lendo a frase e conferindo o histórico do funcionário…</p>';
    let r;
    try { r = await perguntar(frase, (m.querySelector('#o-d') || {}).value || iso(hoje())); }
    catch (e) {
      bt.disabled = !1; bt.querySelector('span').textContent = 'Montar com a IA';
      rs.innerHTML = `<p class="ai7-av bad">${svg(I.alerta, 16)}<span>${E(e && e.message === 'SEM_CHAVE' ? 'Configure a IA em Configurações > Integrações.' : (e && e.message) || 'A IA não respondeu. Tente de novo.')}</span></p>`;
      return;
    }
    bt.disabled = !1; bt.querySelector('span').textContent = 'Montar de novo';
    aplicar(m, c, frase, r);
  }

  function aplicar(m, c, frase, r) {
    const q = m.querySelector('#ai7'), rs = q.querySelector('#ai7-r');
    // campos de sempre
    setVal(m, '#o-d', r.data);
    setVal(m, '#o-mo', r.motivo);
    setVal(m, '#o-h', r.hora);
    setVal(m, '#o-l', r.local);
    setVal(m, '#o-te', r.testemunhas);
    setVal(m, '#o-det', r.detalhes);
    const per = periodo(r.data, r.periodo);
    const ant = anteriores(c, r.motivo, per);
    const med = historicoDisc(c.id).filter((o) => o.data <= r.data);
    const txt = montarTexto(c, r, ant, per);
    setVal(m, '#o-x', txt);
    // conferência: o que veio da frase e o que veio do sistema
    const avisos = [];
    if (r.vezes && r.vezes > 1 && r.vezes - 1 !== ant.length) avisos.push(`A frase diz que é a ${r.vezes}ª vez, mas o sistema tem ${ant.length ? ant.length + ' registro' + (ant.length > 1 ? 's' : '') + ' anterior' + (ant.length > 1 ? 'es' : '') : 'nenhum registro anterior'} da mesma conduta ${per.nome}. O documento cita só o que está registrado. Se houve outras vezes, registre-as em Ocorrências antes, ou escreva no texto.`);
    if (!r.detalhes) avisos.push('A IA não reconheceu uma conduta na frase. Escreva o fato com mais detalhes ou preencha os campos abaixo.');
    if (r.motivo === 'outro' && r.detalhes) avisos.push('O motivo ficou como "Outro motivo". Se houver um motivo da lista que combine, escolha abaixo e clique em Gerar descrição dos fatos.');
    if (r.data && diffD(pd(r.data), hoje()) > 30) avisos.push('O fato tem mais de 30 dias. A punição deve ser imediata ao conhecimento do fato; a demora pode ser entendida como perdão tácito.');
    const temPortal = !!(c.portal && c.portal.ativo);
    rs.innerHTML = `<div class="ai7-ok">${svg(I.ok, 18)}<div><b>Rascunho pronto nos campos abaixo</b><span>Confira e ajuste o que quiser. Nada foi enviado ainda.</span></div></div>
      <div class="ai7-cols"><div><small>Da sua frase</small><ul>
        <li>Motivo: <b>${E(MOTIVOS_DISC[r.motivo].t)}</b></li>
        <li>Data do fato: <b>${fd(r.data)}${r.hora ? ' às ' + E(r.hora) : ''}</b></li>
        ${r.local ? `<li>Local: <b>${E(r.local)}</b></li>` : ''}${r.testemunhas ? `<li>Presenciou: <b>${E(r.testemunhas)}</b></li>` : ''}
      </ul></div><div><small>Registrado no sistema</small><ul>
        <li>Medidas anteriores: <b>${med.length ? med.map((o) => `${TIPOS_OCORR[o.tipo].toLowerCase()} em ${fd(o.data)}`).join(', ') : 'nenhuma'}</b></li>
        ${r.motivo === 'atraso' || r.motivo === 'ponto' || r.motivo === 'falta' || r.motivo === 'posto' ? `<li>${r.motivo === 'falta' || r.motivo === 'posto' ? 'Faltas' : 'Atrasos'} ${E(per.nome)}: <b>${ant.length ? ant.map((a) => fd(a.data)).join(', ') : 'nenhum'}</b></li>` : ''}
      </ul></div></div>
      ${avisos.map((a) => `<p class="ai7-av">${svg(I.alerta, 16)}<span>${E(a)}</span></p>`).join('')}
      <div class="ai7-ac"><button type="button" class="btn sec sm" id="ai7-ver">${svg(I.doc, 16)}<span>Ver o documento</span></button>
      <label class="ai7-ck"><input type="checkbox" id="ai7-ok"> Li e conferi a ${tipoAtual(m) === 'suspensao' ? 'suspensão' : 'advertência'}${temPortal ? ' antes de enviar ao Portal' : ''}</label></div>
      <div id="ai7-prev" hidden></div>`;
    q.dataset.ia = '1'; q.dataset.frase = frase;
    rs.querySelector('#ai7-ver').onclick = () => previa(m);
    rs.querySelector('#ai7-ok').onchange = () => rotuloRegistrar(m);
    rotuloRegistrar(m);
    const x = m.querySelector('#o-x'); if (x) x.classList.add('ai7-pre');
  }

  // documento como vai ficar, montado com os campos como estão agora (depois das mudanças do RH)
  function previa(m) {
    const box = m.querySelector('#ai7-prev'); if (!box) return;
    if (!box.hidden) { box.hidden = !0; box.innerHTML = ''; return; }
    const tipo = tipoAtual(m), c = colabById((m.querySelector('#o-c') || {}).value);
    if (!c || typeof docOcorr !== 'function') return;
    const v = (s) => ((m.querySelector(s) || {}).value || '').trim();
    const data = v('#o-d') || iso(hoje());
    const o = { id: '__previa', colabId: c.id, tipo, data, dias: tipo === 'suspensao' ? (parseInt(v('#o-n')) || 1) : 0, desc: v('#o-x'), motivo: v('#o-mo'), hora: v('#o-h'), local: v('#o-l'), testemunhas: v('#o-te'), inicio: v('#o-ini') || undefined };
    o.num = (S.data.ocorr || []).filter((a) => DISC.includes(a.tipo) && (a.data || '').slice(0, 4) === data.slice(0, 4)).length + 1;
    box.innerHTML = `<div class="doc-prev nxdm ${tipo === 'suspensao' ? 'nxdm-sus' : 'nxdm-adv'} ai7-doc">${docOcorr(o)}</div>`;
    box.hidden = !1;
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function rotuloRegistrar(m) {
    const b = m.querySelector('#o-ok'), q = m.querySelector('#ai7');
    if (!b) return;
    if (!b.dataset.ai7t) b.dataset.ai7t = b.textContent;
    if (!q || q.dataset.ia !== '1') { b.textContent = b.dataset.ai7t; return; }
    const c = colabById((m.querySelector('#o-c') || {}).value);
    b.textContent = c && c.portal && c.portal.ativo ? 'Registrar e enviar para assinar' : 'Registrar';
  }

  // Registrar: com rascunho da IA, só passa depois do "Li e conferi"; depois guarda a frase no registro
  function guardaRegistrar(m) {
    if (m.dataset.ai7g) return;
    m.dataset.ai7g = '1';
    m.addEventListener('click', (ev) => {
      const b = ev.target.closest && ev.target.closest('#o-ok');
      if (!b) return;
      const q = m.querySelector('#ai7');
      if (!q || q.dataset.ia !== '1' || !DISC.includes(tipoAtual(m))) return;
      const ck = q.querySelector('#ai7-ok');
      if (ck && !ck.checked) {
        ev.preventDefault(); ev.stopPropagation();
        toast('Leia o texto montado pela IA e marque "Li e conferi" antes de registrar.', !0);
        ck.closest('label').classList.add('ai7-pisca'); setTimeout(() => ck.closest('label').classList.remove('ai7-pisca'), 1600);
        ck.focus();
        return;
      }
      const antes = new Set((S.data.ocorr || []).map((o) => o.id)), frase = q.dataset.frase || '';
      setTimeout(() => {
        const n = (S.data.ocorr || []).find((o) => !antes.has(o.id));
        if (!n || !DISC.includes(n.tipo)) return;
        n.redigidaIA = !0; n.fraseRH = frase.slice(0, 600);
        try { save('ocorr'); audit(`${TIPOS_OCORR[n.tipo]} de ${(colabById(n.colabId) || {}).nome || ''} montada com a IA a partir da frase do RH e conferida antes de registrar`); } catch (e) { self.__eng && __eng(e); }
      }, 60);
    }, !0);
    const sel = m.querySelector('#o-c'); if (sel) sel.addEventListener('change', () => rotuloRegistrar(m));
  }

  /* ---------- liga na janela de sempre ---------- */
  const orig = formDisc;
  formDisc = function (a, tipo) {
    const r = orig.apply(this, arguments);
    try { const m = a && (a.classList && a.classList.contains('modal') ? a : a.closest && a.closest('.modal')) || a; quadro(m); } catch (e) { console.warn('[advertencia-ia]', e); }
    return r;
  };

  const css = D.createElement('style'); css.id = 'ai7-css';
  css.textContent = `
.ai7{border:1px solid color-mix(in srgb,var(--pri,#2E6BE6) 30%,var(--line,#E2E8F0));background:linear-gradient(180deg,var(--pri-s,#EEF3FF),var(--card,#fff) 70%);border-radius:14px;padding:14px 16px;margin:0 0 16px}
.ai7 .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.ai7-h{display:flex;gap:12px;align-items:flex-start;margin-bottom:10px}
.ai7-ic{flex:none;width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:var(--pri,#2E6BE6);color:#fff}
#modal-root .ai7 .ai7-ic{display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important}
#modal-root .ai7-ic svg{position:static!important;margin:0!important;width:20px;height:20px;color:#fff!important;stroke:#fff!important;fill:none!important;opacity:1!important}
.ai7-h b{display:block;font-size:15px;color:var(--txt)}.ai7-h span{display:block;font-size:13px;color:var(--mut);margin-top:2px;line-height:1.45}
.ai7-in{display:flex;gap:10px;align-items:stretch}.ai7-in textarea{flex:1;min-height:52px;resize:vertical;font-size:14.5px}
.ai7-in .btn{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;align-self:flex-end}
@media(max-width:640px){.ai7-in{flex-direction:column}.ai7-in .btn{align-self:stretch;justify-content:center}}
.ai7-esp{margin:10px 0 0;font-size:13px;color:var(--mut)}
.ai7-ok{display:flex;gap:10px;align-items:flex-start;margin-top:12px;color:var(--ok,#1E9E62)}.ai7-ok svg{flex:none;margin-top:1px}
.ai7-ok b{display:block;color:var(--txt);font-size:14px}.ai7-ok span{display:block;color:var(--mut);font-size:13px}
.ai7-cols{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}@media(max-width:640px){.ai7-cols{grid-template-columns:1fr}}
.ai7-cols>div{background:var(--card,#fff);border:1px solid var(--line,#E2E8F0);border-radius:10px;padding:9px 12px}
.ai7-cols small{display:block;font-size:10.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--mut);margin-bottom:4px}
.ai7-cols ul{margin:0;padding:0 0 0 16px;font-size:13px;color:var(--txt);line-height:1.55}
.ai7-av{display:flex;gap:8px;align-items:flex-start;margin:10px 0 0;padding:9px 12px;border-radius:10px;background:var(--warn-s,#FFF4E5);color:var(--txt);font-size:13px;line-height:1.45}.ai7-av svg{flex:none;color:var(--warn,#B54708);margin-top:1px}
.ai7-av.bad{background:var(--bad-s,#FDECEF)}.ai7-av.bad svg{color:var(--bad,#C62D46)}
.ai7-ac{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:12px}.ai7-ac .btn{display:inline-flex;align-items:center;gap:6px}
.ai7-ck{display:inline-flex;gap:8px;align-items:center;font-size:13.5px;font-weight:600;color:var(--txt);cursor:pointer;padding:6px 10px;border-radius:9px;border:1px solid var(--line,#E2E8F0);background:var(--card,#fff)}
.ai7-ck input{width:17px;height:17px;margin:0}
.ai7-pisca{border-color:var(--bad,#C62D46);box-shadow:0 0 0 3px var(--bad-s,#FDECEF)}
#ai7-prev{margin-top:12px;max-height:60vh;overflow:auto;border:1px solid var(--line,#E2E8F0);border-radius:12px;background:#fff}
#modal-root #ai7-prev .doc-prev.ai7-doc{margin:0;border:0;box-shadow:none}
textarea.ai7-pre{border-color:color-mix(in srgb,var(--pri,#2E6BE6) 45%,var(--line,#E2E8F0))}
html.nxdark .ai7{background:linear-gradient(180deg,rgba(90,130,255,.14),transparent 70%)}`;
  D.head.appendChild(css);

  window.nxAdvIA27 = { periodo, anteriores, montarTexto, normaliza, lerJSON, prompt };
})();
