/* Item 6: eventos do eSocial em XML, no leiaute oficial S-1.3, para o contador importar e transmitir.
   O NEXUM não assina nem transmite nada. Gera S-2200 (admissão), S-2206 (alteração de contrato),
   S-2230 (afastamento), S-2299 (desligamento) e S-1200 (remuneração do mês, a partir da folha fechada).
   Onde falta um dado que o eSocial exige, o sistema avisa e deixa preencher antes de baixar. */
(function () {
  'use strict';
  if (typeof eventosESocial !== 'function') return;
  const VERSAO = 'v_S_01_03_00', VERPROC = 'NEXUM-RH-1.0';
  const NS = { 'S-2200': 'evtAdmissao', 'S-2206': 'evtAltContratual', 'S-2230': 'evtAfastTemp', 'S-2299': 'evtDeslig', 'S-1200': 'evtRemun' };
  const so = (s) => String(s == null ? '' : s).replace(/\D/g, '');
  const x = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
  const tag = (n, v) => (v === undefined || v === null || v === '' ? '' : `<${n}>${x(v)}</${n}>`);
  const grupo = (n, dentro) => (dentro ? `<${n}>${dentro}</${n}>` : '');
  const valor = (v) => (Math.round(+v * 100) / 100).toFixed(2);
  const cfg = () => Object.assign({ tpAmb: '1', codLotacao: 'LOT01', cnpjSind: '' }, nxCfg().esocial || {});
  const empresa = () => S.data.config.empresa || {};
  const cnpj = () => so(empresa().cnpj);
  let seq = 0;
  function idEvento() {
    const d = new Date(), p = (n, t = 2) => String(n).padStart(t, '0');
    seq = (seq % 99999) + 1;
    return 'ID1' + cnpj().slice(0, 8).padEnd(14, '0') + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()) + p(seq, 5);
  }
  const cabecalho = (extra = '') => `<ideEvento><indRetif>1</indRetif>${extra}<tpAmb>${x(cfg().tpAmb)}</tpAmb><procEmi>1</procEmi><verProc>${VERPROC}</verProc></ideEvento><ideEmpregador><tpInsc>1</tpInsc><nrInsc>${cnpj().slice(0, 8)}</nrInsc></ideEmpregador>`;
  const envelope = (evt, corpo) => `<?xml version="1.0" encoding="UTF-8"?>\n<eSocial xmlns="http://www.esocial.gov.br/schema/evt/${NS[evt]}/${VERSAO}"><${NS[evt]} Id="${idEvento()}">${corpo}</${NS[evt]}></eSocial>\n`;

  // ---------- dados do trabalhador (o que o cadastro não tem fica em esocialDados) ----------
  const ED = (c) => c.esocialDados || {};
  // Tipo de jornada do eSocial (tpJornada): códigos 13 a 19 da escala 5x2 valem desde 01/12/2026 (NT S-1.3 08/2026)
  const TP_JORNADA = {
    '13': 'Um DSR sempre no domingo e outro em dia fixo da semana',
    '14': 'Um DSR sempre no domingo e outro em dia variável',
    '15': 'Dois DSR em dias variáveis, com coincidência periódica com o domingo',
    '16': 'Dois DSR em dias fixos, distintos do domingo, com folga extra periódica no domingo',
    '17': 'Dois DSR em dias variáveis, nunca no domingo',
    '18': 'Dois DSR em dias fixos da semana, nunca no domingo',
    '19': 'Regime compensatório diferente do 5x2, previsto em convenção, acordo ou portaria, com média mínima de duas folgas semanais',
    '9': 'Demais tipos de jornada (código antigo)',
  };
  const matricula = (c) => c.matricula || String(c.id || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 30);
  const cidadeUF = (c) => { const m = String(c.cidade || '').match(/^(.*?)[\s/-]+([A-Za-z]{2})$/); return m ? { cidade: m[1].trim(), uf: m[2].toUpperCase() } : { cidade: c.cidade || '', uf: '' }; };
  function grauInstr(c) {
    if (ED(c).grauInstr) return ED(c).grauInstr;
    const t = String(c.escolaridade || '').toLowerCase();
    if (!t) return '';
    if (/doutor/.test(t)) return '12'; if (/mestr/.test(t)) return '11'; if (/p[oó]s/.test(t)) return '10';
    if (/superior/.test(t)) return /incomplet|cursando/.test(t) ? '08' : '09';
    if (/m[eé]dio/.test(t)) return /incomplet|cursando/.test(t) ? '06' : '07';
    if (/fundamental/.test(t)) return /incomplet|cursando/.test(t) ? '04' : '05';
    if (/analfab/.test(t)) return '01';
    return '';
  }
  function estCiv(c) {
    if (ED(c).estCiv) return ED(c).estCiv;
    const t = String(c.estadoCivil || '').toLowerCase();
    return /solteir/.test(t) ? '1' : /casad|uni[aã]o/.test(t) ? '2' : /divorc|separ/.test(t) ? '3' : /vi[uú]v/.test(t) ? '5' : '';
  }
  const categoria = (c) => ({ clt: '101', experiencia: '101', determinado: '102', aprendiz: '103', estagio: '901' }[c.tipo] || '101');
  function horas(c, data) {
    // horas da escala do funcionário, sem passar do limite da lei na data (EC 141/2026: 42h desde 16/12/2026, 40h a partir de 16/12/2027)
    const lim = typeof limiteSemanalMin === 'function' ? limiteSemanalMin(data) : 2640;
    try { const e = typeof escalaDe === 'function' ? escalaDe(c, S.data.config) : null; const m = e && typeof semanalMin === 'function' ? semanalMin(e) : 0; if (m > 0) return Math.round(Math.min(m, lim) / 60 * 100) / 100; } catch (e) { }
    return Math.min(+S.data.config.jornada || +empresa().jornada || 44, lim / 60);
  }

  // o que falta para cada evento (nome do campo para o formulário, texto para a pessoa)
  const CAMPOS = {
    sexo: ['Sexo', [['M', 'Masculino'], ['F', 'Feminino']]],
    racaCor: ['Raça/cor (autodeclarada)', [['1', 'Branca'], ['2', 'Preta'], ['3', 'Parda'], ['4', 'Amarela'], ['5', 'Indígena'], ['6', 'Não informado']]],
    estCiv: ['Estado civil', [['1', 'Solteiro(a)'], ['2', 'Casado(a) ou união estável'], ['3', 'Divorciado(a) ou separado(a)'], ['5', 'Viúvo(a)']]],
    grauInstr: ['Escolaridade', [['01', 'Analfabeto'], ['02', 'Até o 5º ano incompleto'], ['03', '5º ano completo'], ['04', '6º ao 9º ano'], ['05', 'Fundamental completo'], ['06', 'Médio incompleto'], ['07', 'Médio completo'], ['08', 'Superior incompleto'], ['09', 'Superior completo'], ['10', 'Pós-graduação'], ['11', 'Mestrado'], ['12', 'Doutorado']]],
    codMunic: ['Código IBGE do município (7 dígitos)', null],
    nrLograd: ['Número do endereço', null],
    bairro: ['Bairro', null],
    tpJornada: ['Tipo de jornada no eSocial (confira com o contador)', Object.keys(TP_JORNADA).filter((k) => k !== '9').map((k) => [k, `${k} - ${TP_JORNADA[k]}`])],
  };
  function faltando(c, evt, data) {
    const f = [];
    if (!cpfValido(c.cpf || '')) f.push(['cpf', 'CPF válido no cadastro']);
    if (evt === 'S-2200') {
      if (!c.nascimento) f.push(['nascimento', 'Data de nascimento no cadastro']);
      if (!ED(c).sexo) f.push(['sexo']);
      if (!ED(c).racaCor) f.push(['racaCor']);
      if (!grauInstr(c)) f.push(['grauInstr']);
      if (!so(c.cep) || so(c.cep).length !== 8) f.push(['cep', 'CEP no cadastro']);
      if (!/^\d{7}$/.test(ED(c).codMunic || '')) f.push(['codMunic']);
      if (!c.cbo) f.push(['cbo', 'CBO do cargo no cadastro']);
    }
    if (['S-2200', 'S-2206'].includes(evt) && !so(cfg().cnpjSind)) f.push(['cnpjSind', 'CNPJ do sindicato da categoria (vale para a empresa)']);
    if (['S-2200', 'S-2206'].includes(evt) && (!data || data >= '2026-12-16') && !tpJornada(c, data).cod) f.push(['tpJornada']);
    return f;
  }
  const faltaEmpresa = () => (so(cnpj()).length === 14 ? [] : [['cnpjEmp', 'CNPJ da empresa em Configurações > Empresa']]);

  // Tipo de jornada do eSocial (tpJornada). Desde 01/12/2026 (NT S-1.3 08/2026) valem os códigos 13 a 19 da escala 5x2.
  // O RH ou o contador pode fixar o código no cadastro (esocialDados.tpJornada) ou na escala (escala.tpJornada).
  function escalaNaData(c, data) {
    try { return data && typeof escalaDoDia === 'function' ? escalaDoDia(c, data, S.data.config) : escalaDe(c, S.data.config); } catch (e) { return null; }
  }
  // { cod, auto } : auto = o NEXUM deduziu pela escala (dias fixos); sem dedução, cod = '' (o RH escolhe)
  function tpJornada(c, data) {
    const e = escalaNaData(c, data) || {};
    if (ED(c).tpJornada) return { cod: ED(c).tpJornada, auto: false };
    if (e.tpJornada) return { cod: e.tpJornada, auto: false };
    if (e.tipo === 'semanal' && Array.isArray(e.dias)) {
      const folgas = [0, 1, 2, 3, 4, 5, 6].filter((i) => !e.dias[i]);
      if (folgas.length >= 2 && folgas.includes(0)) return { cod: '13', auto: true };
      if (folgas.length >= 2) return { cod: '18', auto: true };
    }
    return { cod: '', auto: false };
  }
  window.nxTpJornada = tpJornada;
  window.NX_TP_JORNADA = TP_JORNADA;

  // ---------- geradores ----------
  function blocoContrato(c, data) {
    return `<infoContrato>${tag('nmCargo', String(c.cargo || '').slice(0, 100))}${tag('CBOCargo', so(c.cbo).slice(0, 6))}${tag('codCateg', categoria(c))}`
      + `<remuneracao><vrSalFx>${valor(c.salario)}</vrSalFx><undSalFixo>5</undSalFixo></remuneracao>`
      + `<duracao><tpContr>${c.tipo === 'experiencia' || c.tipo === 'determinado' ? 2 : 1}</tpContr>${c.tipo === 'experiencia' && c.admissao ? tag('dtTerm', iso(addD(pd(c.admissao), 89))) : ''}</duracao>`
      + `<localTrabalho><localTrabGeral><tpInsc>1</tpInsc><nrInsc>${cnpj()}</nrInsc></localTrabGeral></localTrabalho>`
      + `<horContratual><qtdHrsSem>${horas(c, data)}</qtdHrsSem><tpJornada>${tpJornada(c, data).cod || '9'}</tpJornada><tmpParc>0</tmpParc><horNoturno>N</horNoturno>${tag('dscJorn', (escalaNaData(c, data) || {}).nome || 'Conforme escala da empresa')}</horContratual></infoContrato>`;
  }
  // "Rua A, 10 - Centro" ou "Rua A, 10, Centro" -> logradouro, número e bairro
  function partesEnd(c) {
    const t = String(c.endereco || '').trim(), m = t.match(/^(.*?)[,\s]+(n[ºo°.]*\s*)?(\d+[A-Za-z]?|s\/?n)\b\s*(?:[-,]\s*(.*))?$/i);
    if (m) return { lograd: m[1].trim(), num: m[3].toUpperCase().replace('SN', 'S/N'), bairro: (m[4] || '').split(/\s+-\s+|,/)[0].trim() };
    const p = t.split(','); return { lograd: p[0].trim(), num: '', bairro: (p[1] || '').trim() };
  }
  function s2200(c) {
    const e = ED(c), end = cidadeUF(c), cep = so(c.cep);
    const deps = (c.dependentesLista || []).map((d) => `<dependente>${tag('tpDep', d.tpDep || (/filh/i.test(d.parentesco || '') ? '03' : /c[oô]njuge|espos|marid/i.test(d.parentesco || '') ? '01' : '99'))}${tag('nmDep', d.nome)}${tag('dtNascto', d.nascimento)}${tag('cpfDep', so(d.cpf))}${tag('sexoDep', d.sexo)}<depIRRF>${d.ir ? 'S' : 'N'}</depIRRF><depSF>${d.sf ? 'S' : 'N'}</depSF><incTrab>N</incTrab></dependente>`).join('');
    return envelope('S-2200', cabecalho()
      + `<trabalhador>${tag('cpfTrab', so(c.cpf))}${tag('nmTrab', c.nome)}${tag('sexo', e.sexo)}${tag('racaCor', e.racaCor)}${tag('estCiv', estCiv(c))}${tag('grauInstr', grauInstr(c))}`
      + `<nascimento>${tag('dtNascto', c.nascimento)}<paisNascto>105</paisNascto><paisNac>105</paisNac></nascimento>`
      + `<endereco><brasil>${tag('dscLograd', partesEnd(c).lograd.slice(0, 100))}${tag('nrLograd', e.nrLograd || partesEnd(c).num || 'S/N')}${tag('bairro', (e.bairro || partesEnd(c).bairro).slice(0, 90))}${tag('cep', cep)}${tag('codMunic', e.codMunic)}${tag('uf', end.uf)}</brasil></endereco>`
      + deps + grupo('contato', tag('fonePrinc', so(c.telefone).slice(0, 13)) + tag('emailPrinc', c.email)) + `</trabalhador>`
      + `<vinculo>${tag('matricula', matricula(c))}<tpRegTrab>1</tpRegTrab><tpRegPrev>1</tpRegPrev><cadIni>N</cadIni>`
      + `<infoRegimeTrab><infoCeletista>${tag('dtAdm', c.admissao)}<tpAdmissao>1</tpAdmissao><indAdmissao>1</indAdmissao><tpRegJor>1</tpRegJor><natAtividade>1</natAtividade>${tag('cnpjSindCategProf', so(cfg().cnpjSind))}</infoCeletista></infoRegimeTrab>`
      + blocoContrato(c, c.admissao) + `</vinculo>`);
  }
  function s2206(c, data) {
    return envelope('S-2206', cabecalho() + `<ideVinculo>${tag('cpfTrab', so(c.cpf))}${tag('matricula', matricula(c))}</ideVinculo>`
      + `<altContratual>${tag('dtAlteracao', data)}<vinculo><tpRegPrev>1</tpRegPrev></vinculo>`
      + `<infoRegimeTrab><infoCeletista><tpRegJor>1</tpRegJor><natAtividade>1</natAtividade>${tag('cnpjSindCategProf', so(cfg().cnpjSind))}</infoCeletista></infoRegimeTrab>`
      + blocoContrato(c, data) + `</altContratual>`);
  }
  const MOT_AFAST = { afast_inss: (o) => (o.especie === 'B91' ? '01' : '03'), lic_maternidade: () => '17' };
  function s2230(c, o) {
    const ini = o.inicio || o.data, fim = o.fim || o.termino;
    return envelope('S-2230', cabecalho() + `<ideVinculo>${tag('cpfTrab', so(c.cpf))}${tag('matricula', matricula(c))}</ideVinculo>`
      + `<infoAfastamento><iniAfastamento>${tag('dtIniAfast', ini)}${tag('codMotAfast', MOT_AFAST[o.tipo](o))}</iniAfastamento>${fim ? `<fimAfastamento>${tag('dtTermAfast', fim)}</fimAfastamento>` : ''}</infoAfastamento>`);
  }
  const MOT_DESL = { jc: '01', sjc: '02', antexp_emp: '03', antexp_col: '04', fimexp: '06', pd: '07', acordo: '33' };
  function motivoDeslig(c) {
    if (c.motivoDesligCod) return c.motivoDesligCod;
    const k = Object.keys(MOTIVOS).find((k) => MOTIVOS[k] === c.motivoDeslig);
    return k ? MOT_DESL[k] : '';
  }
  function s2299(c) {
    const r = c.rescisao || {}, prov = (r.prov || []).map((p) => p[0]).join(' ');
    const api = /Aviso prévio indenizado/.test(prov);
    const proj = ((r.info || r.outros || []).find((i) => /Data projetada/.test(i[0])) || [])[1];
    const projIso = proj && /^\d{2}\/\d{2}\/\d{4}$/.test(proj) ? proj.split('/').reverse().join('-') : '';
    return envelope('S-2299', cabecalho() + `<ideVinculo>${tag('cpfTrab', so(c.cpf))}${tag('matricula', matricula(c))}</ideVinculo>`
      + `<infoDeslig>${tag('mtvDeslig', motivoDeslig(c))}${tag('dtDeslig', c.desligamento)}<indPagtoAPI>${api ? 'S' : 'N'}</indPagtoAPI>${api ? tag('dtProjFimAPI', projIso) : ''}<pensAlim>0</pensAlim></infoDeslig>`);
  }
  function s1200(comp, item) {
    const c = colabById(item.colabId) || {}, mapa = S.data.config.mapaContabil || {};
    const linhas = linhasHolerite(item, folhaItem(item));
    const verbas = linhas.map(([cod, , ref, p, d]) => {
      const k = String(cod).replace(/\D/g, '').padStart(3, '0').slice(0, 3), v = +p || +d; if (!v) return '';
      const q = parseFloat(String(ref || '').replace(',', '.'));
      return `<itensRemun>${tag('codRubr', mapa[k] || k)}<ideTabRubr>NEXUM</ideTabRubr>${isFinite(q) && !/%/.test(ref) && q > 0 ? tag('qtdRubr', q) : ''}<vrRubr>${valor(v)}</vrRubr><indApurIR>0</indApurIR></itensRemun>`;
    }).join('');
    return envelope('S-1200', cabecalho(`<indApuracao>1</indApuracao>${tag('perApur', comp)}`)
      + `<ideTrabalhador>${tag('cpfTrab', so(c.cpf))}</ideTrabalhador>`
      + `<dmDev><ideDmDev>${x(comp.replace('-', '') + 'M')}</ideDmDev>${tag('codCateg', categoria(c))}<infoPerApur><ideEstabLot><tpInsc>1</tpInsc><nrInsc>${cnpj()}</nrInsc>${tag('codLotacao', cfg().codLotacao)}<remunPerApur>${tag('matricula', matricula(c))}${verbas}<infoAgNocivo><grauExp>1</grauExp></infoAgNocivo></remunPerApur></ideEstabLot></infoPerApur></dmDev>`);
  }

  // evento da lista de prazos -> { evt, xml(), falta[] } ou null quando não gera
  function preparar(ev) {
    const c = ev.c, k = ev.k, evt = k.split(':')[0];
    let xml = null;
    if (evt === 'S-2200') xml = () => s2200(c);
    else if (evt === 'S-2206') xml = () => s2206(c, k.split(':')[1]);
    else if (evt === 'S-2299') { xml = () => s2299(c); }
    else if (evt === 'S-2230') { const o = S.data.ocorr.find((o) => o.id === k.split(':')[1]); if (!o || !MOT_AFAST[o.tipo]) return null; xml = () => s2230(c, o); }
    else return null;
    const falta = faltaEmpresa().concat(faltando(c, evt, evt === 'S-2206' ? k.split(':')[1] : evt === 'S-2200' ? c.admissao : null));
    if (evt === 'S-2299' && !motivoDeslig(c)) falta.push(['motivoDesligCod', 'Motivo do desligamento']);
    return { ev, evt, c, xml, falta, nome: `${evt}_${so(c.cpf) || c.id}_${(k.split(':')[1] || (evt === 'S-2299' ? c.desligamento : c.admissao) || '').replace(/\W/g, '')}.xml` };
  }
  window.nxEsocialPreparar = preparar;
  window.nxEsocialBaixar = (lista) => baixarEventos(lista);
  // troca de escala também é alteração de contrato (S-2206), com o mesmo prazo: dia 15 do mês seguinte
  // (para a 5x2 da EC 141/2026, o governo deu até 15/01/2027: gov.br/esocial, notícia de 27/11/2026)
  const eventosOriginal = eventosESocial;
  eventosESocial = function () {
    const lista = eventosOriginal.apply(this, arguments);
    try {
      S.data.colab.forEach((c) => {
        if (c.status === 'desligado') return;
        (c.historico || []).filter((h) => h.tipo === 'escala' && h.data && diffD(pd(h.data), hoje()) <= 60).forEach((h) => {
          const k = `S-2206:${h.data}:escala`, t = pd(h.data);
          if (lista.some((e) => e.c === c && e.k === k)) return;
          lista.push({ c, k, t: 'S-2206 Alteração de jornada (escala)', prazo: iso(new Date(t.getFullYear(), t.getMonth() + 1, 15)), info: 'Até o dia 15 do mês seguinte. Na troca para a 5x2, o prazo do governo é 15/01/2027.', feito: (c.esocial || {})[k] });
        });
      });
    } catch (e) { console.warn('[NEXUM eSocial] escala', e); }
    return lista;
  };
  window.nxEsocialS1200 = s1200;

  // ---------- telas ----------
  function formFaltas(lista, aoSalvar) {
    const cs = [...new Map(lista.map((p) => [p.c.id, p.c])).values()];
    const campoEmp = lista.some((p) => p.falta.some((f) => f[0] === 'cnpjSind'));
    const linha = (c) => {
      const fs = [...new Set(lista.filter((p) => p.c.id === c.id).flatMap((p) => p.falta.map((f) => f[0])))];
      const inp = fs.map((f) => {
        if (f === 'cnpjSind' || f === 'cnpjEmp') return '';
        if (f === 'cbo') return `<div class="fld"><label>CBO do cargo (6 números)</label><input class="inp" inputmode="numeric" maxlength="7" data-es-c="${c.id}" data-es-f="cbo" value="${nxEsc(c.cbo || '')}"></div>`;
        if (f === 'motivoDesligCod') return `<div class="fld"><label>Motivo do desligamento</label><select class="inp" data-es-c="${c.id}" data-es-f="motivoDesligCod">${opts([['', 'Escolha'], ...Object.keys(MOTIVOS).map((k) => [MOT_DESL[k], MOTIVOS[k]])], '')}</select></div>`;
        const d = CAMPOS[f];
        if (!d) return `<div class="hint full">Falta: ${nxEsc(lista.flatMap((p) => p.falta).find((z) => z[0] === f)[1])} (corrija no cadastro do colaborador).</div>`;
        return d[1] ? `<div class="fld"><label>${d[0]}</label><select class="inp" data-es-c="${c.id}" data-es-f="${f}">${opts([['', 'Escolha'], ...d[1]], ED(c)[f] || '')}</select></div>`
          : `<div class="fld"><label>${d[0]}</label><input class="inp" data-es-c="${c.id}" data-es-f="${f}" value="${nxEsc(ED(c)[f] || '')}"></div>`;
      }).join('');
      return inp ? `<fieldset style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:0 0 10px"><legend style="font-weight:700;padding:0 6px">${nxEsc(c.nome)}</legend><div class="grid">${inp}</div></fieldset>` : '';
    };
    const emp = lista.some((p) => p.falta.some((f) => f[0] === 'cnpjEmp'));
    modal('Dados que faltam para o eSocial', `<p class="hint" style="margin-top:0">O eSocial exige estes dados. Eles ficam guardados no cadastro e não precisam ser preenchidos de novo.</p>
      ${emp ? '<p class="note">Cadastre o CNPJ da empresa em Configurações > Empresa antes de gerar os arquivos.</p>' : ''}
      ${campoEmp ? `<div class="fld"><label for="es-sind">CNPJ do sindicato da categoria</label><input class="inp" id="es-sind" data-mask="cnpj" value="${nxEsc(cfg().cnpjSind)}"></div>` : ''}
      ${cs.map(linha).join('')}<p class="hint">Código IBGE do município: consulte em ibge.gov.br ("Códigos dos municípios"). Ex.: Foz do Iguaçu/PR = 4108304.</p>`, {
      size: 'lg',
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="es-ok">Salvar e gerar</button>',
      onMount: (m) => {
        typeof masks === 'function' && masks(m);
        $('#es-ok', m).onclick = () => {
          $$('[data-es-f]', m).forEach((i) => {
            const c = colabById(i.dataset.esC), f = i.dataset.esF, v = i.value.trim(); if (!c) return;
            if (f === 'motivoDesligCod') { if (v) c.motivoDesligCod = v; return; }
            if (f === 'cbo') { if (so(v).length === 6) c.cbo = so(v); return; }
            c.esocialDados = Object.assign({}, c.esocialDados || {}, { [f]: f === 'codMunic' ? so(v) : v });
          });
          save('colab');
          const s = $('#es-sind', m); if (s) nxCfgSalvar({ esocial: Object.assign(cfg(), { cnpjSind: so(s.value) }) });
          closeModal(); aoSalvar();
        };
      },
    });
  }
  function baixarEventos(lista, refeito) {
    const corrigivel = (f) => !!CAMPOS[f] || f === 'cnpjSind' || f === 'motivoDesligCod' || f === 'cbo';
    const pend = lista.filter((p) => p.falta.length);
    const aqui = pend.filter((p) => p.falta.some((f) => corrigivel(f[0])));
    if (aqui.length && !refeito) return formFaltas(aqui, () => baixarEventos(lista.map((p) => preparar(p.ev)), true));
    if (pend.length) {
      const fora = [...new Set(pend.flatMap((p) => p.falta.filter((f) => !corrigivel(f[0])).map((f) => `${f[1]} (${p.c.nome})`)))];
      return toast('Ainda falta: ' + (fora.length ? fora.join('; ') : 'preencher os dados pedidos') + '.', !0);
    }
    const arqs = lista.map((p) => ({ nome: p.nome, conteudo: p.xml() }));
    if (arqs.length === 1) nxBaixar(arqs[0].nome, arqs[0].conteudo, 'application/xml');
    else nxBaixar(`eSocial_${iso(hoje())}.zip`, nxZip(arqs), 'application/zip');
    audit(`Gerou ${arqs.length} arquivo(s) XML do eSocial para o contador`);
    toast(`${arqs.length} arquivo(s) do eSocial gerado(s). Envie ao contador para importar e transmitir.`);
  }

  if (typeof vObrig === 'function') {
    const vo = vObrig;
    vObrig = function (a, e) {
      const r = vo.apply(this, arguments);
      try {
        if (S.obAba !== 'es') return r;
        const evs = eventosESocial(), linhas = $$('#ob-b tbody tr', a);
        const prep = evs.map(preparar);
        linhas.forEach((tr, i) => {
          const p = prep[i], td = tr.lastElementChild; if (!p || !td) return;
          const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sec sm'; b.style.marginLeft = '8px';
          b.innerHTML = `${nxIco('arquivo', 14)} XML`; b.title = 'Baixar o XML deste evento para o contador';
          b.onclick = () => baixarEventos([p]); td.appendChild(b);
        });
        const abertos = prep.filter((p, i) => p && !evs[i].feito);
        const box = $('#ob-b', a);
        if (box && abertos.length) {
          const d = document.createElement('div'); d.className = 'row'; d.style.cssText = 'margin:0 0 12px;gap:10px;flex-wrap:wrap';
          d.innerHTML = `<button class="btn" id="es-todos">${nxIco('baixar', 16)} Baixar XML dos ${abertos.length} evento(s) não enviados</button><span class="hint">Leiaute S-1.3. O contador importa, assina e transmite. O NEXUM não envia nada ao governo.</span>`;
          box.prepend(d); $('#es-todos', d).onclick = () => baixarEventos(abertos);
        }
      } catch (err) { console.warn('[NEXUM eSocial]', err); }
      return r;
    };
  }
  // S-1200 na folha fechada
  window.nxEsocialFolha = function (comp) {
    const f = S.data.folhas.find((f) => !f.tipo && f.comp === comp);
    if (!f || !f.fechada) return toast('Feche a folha do mês antes de gerar o S-1200.', !0);
    const falta = faltaEmpresa(); if (falta.length) return toast('Corrija primeiro: ' + falta.map((z) => z[1]).join('; ') + '.', !0);
    const sem = f.itens.filter((i) => !cpfValido((colabById(i.colabId) || {}).cpf || ''));
    if (sem.length) return toast(`Sem CPF válido no cadastro: ${sem.map((i) => i.nome).join(', ')}.`, !0);
    const arqs = f.itens.map((i) => ({ nome: `S-1200_${comp}_${so((colabById(i.colabId) || {}).cpf)}.xml`, conteudo: s1200(comp, i) }));
    nxBaixar(`eSocial_S-1200_${comp}.zip`, nxZip(arqs), 'application/zip');
    audit(`Gerou o S-1200 de ${mesNome(comp)} (${arqs.length} trabalhador(es)) para o contador`);
    toast(`S-1200 de ${mesNome(comp)} gerado. Os códigos das rubricas seguem o mapa da Exportação para a contabilidade.`);
  };
  window.nxAcoesFolha = window.nxAcoesFolha || [];
  window.nxAcoesFolha.push({ id: 'nx-es1200', nome: 'XML do eSocial (S-1200)', icone: 'arquivo', fn: (comp) => nxEsocialFolha(comp) });
})();
