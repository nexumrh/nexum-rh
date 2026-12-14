/* Item 7: ajuste de ponto guardando a marcação original e o ajuste à parte (Portaria 671).
   Cada dia de ponto passa a ter:
     orig            marcações originais (como vieram do Portal, totem, crachá, relógio) - nunca saem
     incluidas       [{hora, motivo, por, em}] marcações que o RH incluiu
     desconsideradas [{hora, motivo, por, em}] marcações originais que o RH tirou do cálculo
   "marc" continua sendo a jornada tratada (o que o cálculo usa), então nada mais no sistema muda.
   O AFD sai com as marcações originais; o AEJ sai com a jornada tratada (O, I e D com o motivo);
   o espelho mostra os ajustes. */
(function () {
  'use strict';
  const DISPOSITIVO = (ev) => ev && ev.origem && ev.origem !== 'manual';
  const fotos = new Map(); // id do dia -> marcações na última vez que o RH viu
  const chave = (m) => JSON.stringify((m || []).slice().sort());
  const tirarFoto = () => { (S.data && S.data.ponto || []).forEach((p) => fotos.set(p.id, chave(p.marc))); };
  window.nxPontoFoto = tirarFoto;

  function motivoRecente(p, hora) {
    const ev = (p.ev || {})[hora];
    if (ev && ev.revisado === 'anulada') return 'Marcação anulada na revisão' + (ev.revisao ? ': ' + ev.revisao : '');
    if (ev && ev.motivo) return String(ev.motivo);
    const a = (p.ajustes || []).slice(-1)[0], ag = Date.now();
    if (a && a.j && ag - new Date(a.em).getTime() < 60000) return String(a.j);
    if (p.ajustado && p.ajustado.motivo) return String(p.ajustado.motivo);
    return 'Ajuste do RH';
  }
  // registra o que mudou desde a última foto; devolve true se mexeu no documento
  function registrar(p) {
    const antes = fotos.has(p.id) ? JSON.parse(fotos.get(p.id)) : null;
    const agora = (p.marc || []).slice().sort();
    if (antes && chave(antes) === chave(agora)) return false;
    const base = antes || [];
    const quem = (S.user && S.user.nome) || 'RH', em = new Date().toISOString();
    const incl = (p.incluidas || []).slice(), desc = (p.desconsideradas || []).slice();
    const ehIncl = (h) => incl.some((x) => x.hora === h);
    let orig = p.orig ? p.orig.slice() : base.filter((h) => !ehIncl(h));
    const novas = agora.filter((h) => !base.includes(h)), tiradas = base.filter((h) => !agora.includes(h));
    const importacao = !!(p.relogio && Date.now() - new Date(p.relogio.em).getTime() < 60000);
    novas.forEach((h) => {
      const i = desc.findIndex((x) => x.hora === h);
      if (i >= 0) { desc.splice(i, 1); return; } // volta a contar uma original
      if (DISPOSITIVO((p.ev || {})[h]) || importacao) { if (!orig.includes(h)) orig.push(h); return; }
      if (!ehIncl(h)) incl.push({ hora: h, motivo: motivoRecente(p, h), por: quem, em });
    });
    tiradas.forEach((h) => {
      const i = incl.findIndex((x) => x.hora === h);
      if (i >= 0) { incl.splice(i, 1); return; } // o RH desfez uma inclusão dele
      if (!orig.includes(h)) orig.push(h);
      if (!desc.some((x) => x.hora === h)) desc.push({ hora: h, motivo: motivoRecente(p, h), por: quem, em });
    });
    p.orig = orig.sort();
    p.incluidas = incl.sort((a, b) => a.hora.localeCompare(b.hora));
    p.desconsideradas = desc.sort((a, b) => a.hora.localeCompare(b.hora));
    fotos.set(p.id, chave(agora));
    return true;
  }
  window.nxPontoRegistrar = registrar;

  const salvar = save;
  save = function (a) {
    if (a === 'ponto' && S.data && Array.isArray(S.data.ponto) && !(S.user && S.user.contador)) {
      try { S.data.ponto.forEach(registrar); } catch (e) { console.warn('[NEXUM] ajuste de ponto', e); }
    }
    return salvar.apply(this, arguments);
  };
  // dados que chegam do banco (Portal batendo ponto, outro RH ajustando) viram a nova foto
  window.addEventListener('storage', (e) => { if (e.key && /:ponto$/.test(e.key)) setTimeout(tirarFoto, 0); });
  const t0 = setInterval(() => { if (typeof S !== 'undefined' && S.data && S.data.ponto) { tirarFoto(); clearInterval(t0); } }, 300);
  if (typeof renderApp === 'function') { const r = renderApp; renderApp = function () { if (S.data && S.data.ponto) S.data.ponto.forEach((p) => { if (!fotos.has(p.id)) fotos.set(p.id, chave(p.marc)); }); return r.apply(this, arguments); }; }

  // ---------- arquivos fiscais ----------
  const temTrat = (a) => Array.isArray(a.orig) || Array.isArray(a.incluidas) || Array.isArray(a.desconsideradas);
  const origDe = (a) => {
    if (!temTrat(a)) return (a.marc || []).slice();
    const incl = (a.incluidas || []).map((x) => x.hora);
    const s = new Set([...(a.orig || []), ...(a.marc || []).filter((h) => !incl.includes(h)), ...(a.desconsideradas || []).map((x) => x.hora)]);
    return [...s].sort();
  };
  window.nxPontoOriginais = origDe;
  let modo = null;
  const marcOrig = marcacoesPeriodo;
  marcacoesPeriodo = function (ini, fim) {
    const o = [];
    S.data.ponto.filter((p) => p.data >= ini && p.data <= fim).forEach((p) => {
      const c = colabById(p.colabId);
      if (!c || !(c.cpf || '').replace(/\D/g, '')) return;
      const incl = (p.incluidas || []), desc = (p.desconsideradas || []);
      if (modo === 'afd') {
        origDe(p).forEach((h) => o.push({ c, data: p.data, h, ev: (p.ev || {})[h] || {}, ajuste: false }));
      } else {
        (p.marc || []).slice().sort().forEach((h) => {
          const i = incl.find((x) => x.hora === h);
          o.push({ c, data: p.data, h, ev: (p.ev || {})[h] || {}, ajuste: temTrat(p) ? !!i : !!p.ajustado, tipo: i ? 'I' : 'O', motivo: i ? i.motivo : '' });
        });
        if (modo === 'aej') desc.forEach((d) => o.push({ c, data: p.data, h: d.hora, ev: (p.ev || {})[d.hora] || {}, ajuste: true, tipo: 'D', motivo: d.motivo }));
      }
    });
    return o.sort((a, b) => (a.data + a.h).localeCompare(b.data + b.h) || a.c.nome.localeCompare(b.c.nome));
  };
  marcacoesPeriodo.original = marcOrig;
  const afdOrig = gerarAFD;
  gerarAFD = function () { modo = 'afd'; try { return afdOrig.apply(this, arguments); } finally { modo = null; } };

  // AEJ (Anexo VI): mesmo arquivo de antes, agora com o tipo de cada marcação (O original, I incluída, D desconsiderada) e o motivo
  gerarAEJ = function (a, e) {
    const cfgE = S.data.config.empresa || {}, rep = S.data.config.repp || {}, doc = (cfgE.cnpj || '').replace(/\D/g, ''), cfg = S.data.config, linhas = [], cont = {};
    const d = (t, ...c) => { cont[t] = (cont[t] || 0) + 1; linhas.push([t, ...c].map((x) => semAc(x)).join('|')); };
    d('01', doc.length === 11 ? '2' : '1', doc, '', '', cfgE.nome || S.tenant.nome, a, e, dhIso(new Date()), '001');
    d('02', '1', '3', rep.inpi || '');
    modo = 'aej'; let l; try { l = marcacoesPeriodo(a, e); } finally { modo = null; }
    const ids = [...new Set(l.map((x) => x.c.id))], seq = {}, esc = {};
    ids.forEach((id, i) => { const c = colabById(id); seq[id] = String(i + 1); d('03', seq[id], c.cpf.replace(/\D/g, ''), c.nome); });
    ids.forEach((id) => {
      const c = colabById(id), o = escalaDe(c, cfg);
      if (esc[o.id || o.nome]) return;
      esc[o.id || o.nome] = String(Object.keys(esc).length + 1);
      const t = [1, 2, 3, 4, 5, 6, 0].map((dia) => { let x = hoje(); for (; x.getDay() !== dia;) x = addD(x, 1); return turnoDia({ ...c, excecoes: {} }, x, cfg); }).find(Boolean);
      d('04', esc[o.id || o.nome], t ? String(Math.round(semanalMin(o) / 6)) : '0', t ? t.ent.replace(':', '') : '', t && t.ini ? t.ini.replace(':', '') : '', t && t.fim ? t.fim.replace(':', '') : '', t ? t.sai.replace(':', '') : '');
    });
    const n = {};
    l.forEach((x) => {
      const o = escalaDe(x.c, cfg), k = x.c.id + x.data;
      if (x.tipo === 'D') { d('05', seq[x.c.id], `${x.data}T${x.h}:00${fuso()}`, '1', '', '', 'D', esc[o.id || o.nome] || '1', x.motivo || 'Desconsiderada pelo RH'); return; }
      n[k] = (n[k] || 0) + 1;
      const tipo = x.tipo || (x.ajuste ? 'I' : 'O');
      d('05', seq[x.c.id], `${x.data}T${x.h}:00${fuso()}`, '1', n[k] % 2 ? 'E' : 'S', String(Math.ceil(n[k] / 2)), tipo, esc[o.id || o.nome] || '1', tipo === 'I' ? (x.motivo || 'Ajuste aprovado pelo RH') : '');
    });
    S.data.ocorr.filter((o) => ['atestado', 'abono', 'suspensao', 'falta'].includes(o.tipo) && (o.inicio || o.data) <= e && (o.inicio || o.data) >= a && seq[o.colabId])
      .forEach((o) => d('07', seq[o.colabId], o.tipo === 'falta' || o.tipo === 'suspensao' ? '2' : '1', o.inicio || o.data, String(480 * (o.dias || 1)), ''));
    d('08', 'NEXUM RH', (typeof NEXUM !== 'undefined' && NEXUM.versao) || '1', (rep.devDoc || doc).replace(/\D/g, '').length === 11 ? '2' : '1', (rep.devDoc || doc).replace(/\D/g, ''), rep.devNome || 'NEXUM RH', rep.devEmail || '');
    linhas.push(['99', ...['01', '02', '03', '04', '05', '06', '07', '08'].map((t) => String(cont[t] || 0))].join('|'));
    return { txt: linhas.join('\r\n') + '\r\n', n: l.filter((x) => x.tipo !== 'D').length };
  };

  // ---------- espelho: lista os ajustes do mês ----------
  const espOrig = espelhoProf;
  espelhoProf = function (c, comp) {
    const html = espOrig.apply(this, arguments);
    try {
      const linhas = [];
      S.data.ponto.filter((p) => p.colabId === c.id && String(p.data).slice(0, 7) === comp).sort((a, b) => a.data.localeCompare(b.data)).forEach((p) => {
        (p.incluidas || []).forEach((x) => linhas.push([p.data, x.hora, 'Incluída pelo RH', x.motivo, x.por]));
        (p.desconsideradas || []).forEach((x) => linhas.push([p.data, x.hora, 'Desconsiderada (original guardada)', x.motivo, x.por]));
      });
      if (!linhas.length) return html;
      const tab = `<div class="nxq">Ajustes do RH (as marcações originais continuam guardadas)</div><table class="nxt"><thead><tr><th style="width:70px">Dia</th><th class="c" style="width:52px">Hora</th><th>Ajuste</th><th>Motivo</th><th>Por</th></tr></thead><tbody>${linhas.map((l) => `<tr><td>${fd(l[0])}</td><td class="c">${l[1]}</td><td>${nxEsc(l[2])}</td><td>${nxEsc(l[3])}</td><td>${nxEsc(l[4])}</td></tr>`).join('')}</tbody></table>`;
      const i = html.indexOf('<div class="nxq">Resumo</div>');
      return i >= 0 ? html.slice(0, i) + tab + html.slice(i) : html + tab;
    } catch (e) { return html; }
  };
})();
