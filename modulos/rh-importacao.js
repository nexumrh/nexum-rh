/* Item 13: importação pronta para a implantação levar um dia.
   1) Planilhas exportadas de outros sistemas: reconhece mais nomes de coluna (os títulos mais comuns em exportações de
      sistemas de folha e de ponto) e traz campos que antes ficavam para trás: matrícula, CBO, nome da mãe, endereço,
      cidade, CEP, banco, agência, conta, PIX, dependentes, sexo, estado civil e escolaridade.
   2) Cadastro do eSocial: lê os XML de admissão (S-2200) e de início de estagiário ou sem vínculo (S-2300), soltos ou
      dentro de um .zip, como vêm no download de eventos do eSocial. Usa a mesma conferência da planilha antes de gravar.
      Pega a última alteração contratual (S-2206) de cada pessoa e não importa quem já tem desligamento (S-2299/S-2399).
   Nada é gravado sem a pessoa conferir e clicar em Importar. */
(function () {
  'use strict';
  if (typeof CAMPOS_IMP === 'undefined' || typeof analisarPlanilha !== 'function' || typeof importarColab !== 'function') return;
  const so = (v) => String(v == null ? '' : v).replace(/\D/g, '');
  const txt = (v) => String(v == null ? '' : v).trim().replace(/\s+/g, ' ');

  // ---------- 1) mais nomes de coluna ----------
  const MAIS = {
    nome: ['nomedocolaborador', 'nomecolaborador', 'nomefuncionario', 'nomedoempregado', 'nomeempregado', 'nomecivil', 'trabalhador', 'nomedotrabalhador', 'nmtrab'],
    cpf: ['cpfcolaborador', 'cpfdoempregado', 'cpftrabalhador', 'numerocpf', 'nrcpf', 'cpftrab'],
    cargo: ['cargoatual', 'funcaoatual', 'nomedocargo', 'descricaodocargo', 'desccargo', 'nmcargo'],
    depto: ['departamentoatual', 'centrodecusto', 'centrocusto', 'ccusto', 'equipe', 'time', 'lotacao', 'filial', 'estabelecimento', 'localdetrabalho', 'local'],
    salario: ['salarioatual', 'salariocontratual', 'valorsalario', 'salariomensal', 'remuneracaomensal', 'vrsalfx', 'salariobasemensal'],
    admissao: ['dataadmissao', 'dtadm', 'dataadm', 'admitidoem', 'datadecontratacao', 'datacontratacao', 'contratacao', 'datainicio', 'dtinicio'],
    nascimento: ['datanasc', 'dtnasc', 'nasc', 'dtnascto', 'datadenasc'],
    telefone: ['telefonecelular', 'celularcomddd', 'telefonecomddd', 'numerocelular', 'telefone1', 'celular1', 'foneprinc', 'telefonepessoal'],
    email: ['emailpessoal', 'emailcorporativo', 'emailprincipal', 'enderecodeemail', 'emailprinc', 'emaildocolaborador'],
    tipo: ['tipovinculo', 'vinculoempregaticio', 'categoria', 'regime', 'regimedecontratacao', 'tipodevinculo'],
    pis: ['nis', 'nispis', 'numeropis', 'pisnis', 'pispasepnit', 'nrpis', 'nitpis'],
    rg: ['numerorg', 'carteiradeidentidade', 'nrrg', 'documentoidentidade'],
    escala: ['horariodetrabalho', 'jornadadetrabalho', 'escaladetrabalho', 'turnodetrabalho'],
  };
  CAMPOS_IMP.forEach((f) => (MAIS[f[0]] || []).forEach((s) => { if (!f[2].includes(s)) f[2].push(s); }));
  const NOVOS = [
    ['matricula', 'Matrícula', ['matricula', 'matriculaesocial', 'codigo', 'codigodofuncionario', 'codfuncionario', 'codigodoempregado', 'codempregado', 'cadastro', 'numerocadastro', 'registro', 'chapa', 'id']],
    ['cbo', 'CBO', ['cbo', 'codigocbo', 'cbocargo', 'cbodocargo', 'cbofuncao']],
    ['mae', 'Nome da mãe', ['mae', 'nomedamae', 'nomemae', 'filiacaomae', 'filiacao1']],
    ['endereco', 'Endereço', ['endereco', 'logradouro', 'rua', 'enderecocompleto', 'enderecoresidencial']],
    ['numeroEnd', 'Número', ['numero', 'nr', 'nro', 'numeroendereco', 'nrlograd']],
    ['bairro', 'Bairro', ['bairro']],
    ['cidade', 'Cidade', ['cidade', 'municipio', 'cidadeuf', 'municipiouf']],
    ['uf', 'UF', ['uf', 'estado']],
    ['cep', 'CEP', ['cep', 'codigopostal']],
    ['banco', 'Banco', ['banco', 'codigodobanco', 'codbanco', 'bancopagamento', 'nomedobanco']],
    ['agencia', 'Agência', ['agencia', 'agenciabancaria', 'numeroagencia', 'ag']],
    ['conta', 'Conta', ['conta', 'contacorrente', 'numeroconta', 'contabancaria', 'cc']],
    ['pix', 'Chave PIX', ['pix', 'chavepix', 'chavedopix']],
    ['dependentes', 'Dependentes', ['dependentes', 'qtddependentes', 'qtdedependentes', 'numerodedependentes', 'dependentesir', 'dependentesirrf']],
    ['sexo', 'Sexo', ['sexo', 'genero']],
    ['estadoCivil', 'Estado civil', ['estadocivil']],
    ['escolaridade', 'Escolaridade', ['escolaridade', 'grauinstrucao', 'graudeinstrucao', 'instrucao']],
  ];
  NOVOS.forEach((n) => { if (!CAMPOS_IMP.some((f) => f[0] === n[0])) CAMPOS_IMP.push(n); });

  // a mesma busca de títulos da planilha original, para achar as colunas novas
  function titulos(rows) {
    for (let t = 0; t < Math.min(rows.length, 10); t++) {
      const m = {};
      (rows[t] || []).forEach((v, i) => { const o = normCab(v), f = CAMPOS_IMP.find((a) => a[2].includes(o) || normCab(a[1]) === o); if (f && m[f[0]] == null) m[f[0]] = i; });
      if (Object.keys(m).length >= 2 && m.nome != null) return m;
    }
    return null;
  }
  const sexoDe = (v) => { const t = normCab(v); return /^(m|masc|masculino|homem)$/.test(t) ? 'M' : /^(f|fem|feminino|mulher)$/.test(t) ? 'F' : ''; };

  let extrasEsocial = null; // linha -> dados lidos do XML que não cabem em coluna
  const an0 = analisarPlanilha;
  analisarPlanilha = function (rows) {
    const r = an0.apply(this, arguments);
    if (!r || r.erro || !r.l) return r;
    const m = titulos(rows) || {};
    const g = (row, k) => (m[k] == null ? '' : row[m[k]]);
    r.l.forEach((it) => {
      const row = rows[it.linha - 1] || [], x = {};
      const mat = txt(g(row, 'matricula')); if (mat) x.matricula = mat.slice(0, 30);
      const cbo = so(g(row, 'cbo')); if (cbo) { if (cbo.length === 6) x.cbo = cbo; else it.avisos.push('CBO com menos de 6 dígitos (ignorado)'); }
      const mae = txt(g(row, 'mae')); if (mae) x.mae = mae;
      let end = txt(g(row, 'endereco')); const nr = txt(g(row, 'numeroEnd')), bai = txt(g(row, 'bairro'));
      if (end && nr && !new RegExp('\\b' + nr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(end)) end += ', ' + nr;
      if (end && bai && end.toLowerCase().indexOf(bai.toLowerCase()) < 0) end += ' - ' + bai;
      if (end) x.endereco = end;
      let cid = txt(g(row, 'cidade')); const uf = txt(g(row, 'uf')).toUpperCase();
      if (cid && /^[A-Z]{2}$/.test(uf) && !/[\s/-][A-Za-z]{2}$/.test(cid)) cid += '/' + uf;
      if (cid) x.cidade = cid;
      const cep = so(g(row, 'cep')); if (cep) x.cep = cepFmt(cep.padStart(8, '0'));
      const bc = txt(g(row, 'banco')); if (bc) x.banco = /^\d{1,3}$/.test(bc) ? bc.padStart(3, '0') : bc;
      const ag = txt(g(row, 'agencia')); if (ag) x.agencia = ag;
      const ct = txt(g(row, 'conta')); if (ct) x.conta = ct;
      const px = txt(g(row, 'pix')); if (px) x.pix = px;
      const dp = String(g(row, 'dependentes')).trim(); if (dp !== '' && /^\d{1,2}$/.test(dp)) x.dependentes = +dp;
      const sx = sexoDe(g(row, 'sexo')); const ec = txt(g(row, 'estadoCivil')), esc0 = txt(g(row, 'escolaridade'));
      if (ec) x.estadoCivil = ec; if (esc0) x.escolaridade = esc0;
      if (sx) x.esocialDados = Object.assign({}, x.esocialDados, { sexo: sx });
      if (extrasEsocial && extrasEsocial[it.linha]) {
        const e = extrasEsocial[it.linha];
        if (e.esocialDados) x.esocialDados = Object.assign({}, x.esocialDados, e.esocialDados);
        if (e.dependentesLista) { x.dependentesLista = e.dependentesLista; x.dependentes = e.dependentesLista.filter((d) => d.ir).length; }
        (e.erros || []).forEach((t) => it.erros.push(t));
        (e.avisos || []).forEach((t) => it.avisos.push(t));
        if (e.origem) x.origemImportacao = e.origem;
        if (e.tipo && typeof TIPOS_CONTRATO !== 'undefined' && TIPOS_CONTRATO[e.tipo]) it.c.tipo = e.tipo;
      }
      if (Object.keys(x).length) it.c._imp = x;
    });
    return r;
  };

  // o que o cadastro antigo zera (dependentes: 0) e os campos novos entram na hora de gravar
  const sv0 = save;
  save = function (col) {
    try {
      if (col === 'colab' && S.data && S.data.colab) S.data.colab.forEach((c) => { if (c && c._imp) { const x = c._imp; delete c._imp; Object.assign(c, x); } });
    } catch (e) { console.warn('[NEXUM importação]', e); }
    return sv0.apply(this, arguments);
  };

  // ---------- 2) cadastro do eSocial ----------
  const u16 = (d, o) => d[o] | (d[o + 1] << 8), u32 = (d, o) => (d[o] | (d[o + 1] << 8) | (d[o + 2] << 16) | (d[o + 3] << 24)) >>> 0;
  async function lerZip(buf, fundo) {
    const d = new Uint8Array(buf), out = [];
    let e = -1;
    for (let i = d.length - 22; i >= Math.max(0, d.length - 65558); i--) if (u32(d, i) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('zip');
    let p = u32(d, e + 16); const n = u16(d, e + 10);
    for (let k = 0; k < n; k++) {
      if (u32(d, p) !== 0x02014b50) break;
      const met = u16(d, p + 10), tam = u32(d, p + 20), nl = u16(d, p + 28), xl = u16(d, p + 30), cl = u16(d, p + 32), lo = u32(d, p + 42);
      const nome = new TextDecoder().decode(d.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + xl + cl;
      if (/\/$/.test(nome) || u32(d, lo) !== 0x04034b50) continue;
      const ini = lo + 30 + u16(d, lo + 26) + u16(d, lo + 28), bruto = d.slice(ini, ini + tam);
      let dados;
      if (met === 0) dados = bruto;
      else if (met === 8 && typeof DecompressionStream === 'function') dados = new Uint8Array(await new Response(new Blob([bruto]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      else continue;
      if (/\.zip$/i.test(nome) && !fundo) (await lerZip(dados.buffer, true)).forEach((f) => out.push(f));
      else if (/\.xml$/i.test(nome)) out.push({ nome, dados });
    }
    return out;
  }
  const el = (raiz, nome) => (raiz ? raiz.getElementsByTagNameNS('*', nome)[0] || null : null);
  const tx = (raiz, nome) => { const x = el(raiz, nome); return x ? x.textContent.trim() : ''; };
  const filho = (raiz, nome) => (raiz ? [...raiz.children].find((x) => x.localName === nome) || null : null);
  const PAR = { '01': 'conjuge', '02': 'conjuge', '03': 'filho', '04': 'filho', '06': 'outro', '07': 'outro', '09': 'pais', '10': 'outro', '11': 'outro', '12': 'outro', '99': 'outro' };
  const TPLOG = { R: 'Rua', AV: 'Avenida', AL: 'Alameda', TV: 'Travessa', ROD: 'Rodovia', EST: 'Estrada', PC: 'Praça', Q: 'Quadra', VL: 'Vila', LD: 'Ladeira', SV: 'Servidão' };
  const tipoCateg = (c, dur) => (c === '103' ? 'aprendiz' : /^90[1-6]$/.test(c) ? 'estagio' : /^7\d\d$/.test(c) ? 'pj' : c === '105' || dur === '2' ? 'determinado' : 'clt');
  const UND = { '1': 'hora', '2': 'dia', '3': 'semana', '4': 'quinzena', '6': 'tarefa' };

  function lerEventos(docs) {
    const pessoas = new Map(), alter = new Map(), deslig = new Map();
    docs.forEach((doc) => {
      ['evtAdmissao', 'evtTSVInicio'].forEach((tag) => [...doc.getElementsByTagNameNS('*', tag)].forEach((ev) => {
        const tr = el(ev, 'trabalhador'), cpf = so(tx(tr, 'cpfTrab'));
        if (cpf.length !== 11) return;
        const nasc = el(tr, 'nascimento'), br = el(el(tr, 'endereco'), 'brasil'), ct = filho(tr, 'contato') || el(tr, 'contato');
        const vin = el(ev, 'vinculo'), ic = el(ev, 'infoContrato') || el(ev, 'infoTSVInicio'), rem = el(ic, 'remuneracao');
        const dtAdm = tx(ev, 'dtAdm') || tx(ev, 'dtInicio') || tx(ev, 'dtExercicio');
        const p = {
          cpf, nome: tx(tr, 'nmTrab'), nasc: tx(nasc, 'dtNascto') || tx(tr, 'dtNascto'), sexo: tx(tr, 'sexo'), racaCor: tx(tr, 'racaCor'), estCiv: tx(tr, 'estCiv'), grauInstr: tx(tr, 'grauInstr'),
          tel: tx(ct, 'fonePrinc'), email: tx(ct, 'emailPrinc'), matricula: tx(vin, 'matricula') || tx(ev, 'matricula'), adm: dtAdm,
          cargo: tx(ic, 'nmCargo') || tx(ic, 'nmFuncao'), cbo: tx(ic, 'CBOCargo') || tx(ic, 'CBOFuncao'), categ: tx(ev, 'codCateg'), dur: tx(el(ic, 'duracao'), 'tpContr'),
          sal: tx(rem, 'vrSalFx'), und: tx(rem, 'undSalFixo'), hrs: tx(el(ev, 'horContratual'), 'qtdHrsSem'), pis: tx(tr, 'nisTrab'),
          end: br ? { tp: tx(br, 'tpLograd'), lg: tx(br, 'dscLograd'), nr: tx(br, 'nrLograd'), comp: tx(br, 'complemento'), bairro: tx(br, 'bairro'), cep: tx(br, 'cep'), mun: tx(br, 'codMunic'), uf: tx(br, 'uf') } : null,
          deps: [...(tr ? tr.getElementsByTagNameNS('*', 'dependente') : [])].map((d) => ({ nome: tx(d, 'nmDep'), cpf: tx(d, 'cpfDep'), nasc: tx(d, 'dtNascto'), par: PAR[tx(d, 'tpDep')] || 'outro', ir: tx(d, 'depIRRF') === 'S' })),
          retif: tx(ev, 'indRetif') === '2', origem: tag === 'evtAdmissao' ? 'S-2200' : 'S-2300',
        };
        const ant = pessoas.get(cpf);
        if (!ant || p.retif || !ant.retif) pessoas.set(cpf, p);
      }));
      [...doc.getElementsByTagNameNS('*', 'evtAltContratual')].forEach((ev) => {
        const cpf = so(tx(ev, 'cpfTrab')), dt = tx(ev, 'dtAlteracao'), ic = el(ev, 'infoContrato'), rem = el(ic, 'remuneracao');
        if (!cpf || !dt) return;
        const a = alter.get(cpf);
        if (!a || a.dt <= dt) alter.set(cpf, { dt, cargo: tx(ic, 'nmCargo') || tx(ic, 'nmFuncao'), cbo: tx(ic, 'CBOCargo') || tx(ic, 'CBOFuncao'), sal: tx(rem, 'vrSalFx'), und: tx(rem, 'undSalFixo'), hrs: tx(el(ev, 'horContratual'), 'qtdHrsSem') });
      });
      ['evtDeslig', 'evtTSVTermino'].forEach((tag) => [...doc.getElementsByTagNameNS('*', tag)].forEach((ev) => {
        const cpf = so(tx(ev, 'cpfTrab')); if (cpf) deslig.set(cpf, tx(ev, 'dtDeslig') || tx(ev, 'dtTerm'));
      }));
    });
    return { pessoas, alter, deslig };
  }

  function montarLinhas(ev) {
    const cab = ['nome', 'cpf', 'cargo', 'salario', 'admissao', 'nascimento', 'telefone', 'email', 'tipo', 'pis', 'matricula', 'cbo', 'endereco', 'cidade', 'cep']
      .map((k) => CAMPOS_IMP.find((f) => f[0] === k)[1]);
    const rows = [cab], extras = {};
    [...ev.pessoas.values()].sort((a, b) => a.nome.localeCompare(b.nome)).forEach((p) => {
      const al = ev.alter.get(p.cpf), avisos = [], erros = [];
      if (al && al.dt > (p.adm || '')) { if (al.cargo) p.cargo = al.cargo; if (al.cbo) p.cbo = al.cbo; if (al.sal) { p.sal = al.sal; p.und = al.und; if (al.hrs) p.hrs = al.hrs; } avisos.push('com alteração contratual de ' + fd(al.dt)); }
      let sal = +p.sal || 0;
      if (sal && p.und && p.und !== '5' && p.und !== '7') {
        if (p.und === '1' && +p.hrs) { sal = r2(sal * +p.hrs * 5); avisos.push('salário por hora convertido para o mês (confira)'); }
        else { avisos.push(`salário informado por ${UND[p.und] || 'outra unidade'} (confira)`); }
      }
      if (ev.deslig.has(p.cpf)) erros.push('desligado no eSocial' + (ev.deslig.get(p.cpf) ? ' em ' + fd(ev.deslig.get(p.cpf)) : ''));
      const e = p.end;
      const rua = e ? [TPLOG[e.tp] && !new RegExp('^' + TPLOG[e.tp], 'i').test(e.lg) ? TPLOG[e.tp] : '', e.lg].filter(Boolean).join(' ') : '';
      const endTxt = e ? `${rua}${e.nr ? ', ' + e.nr : ''}${e.comp ? ' ' + e.comp : ''}${e.bairro ? ' - ' + e.bairro : ''}` : '';
      rows.push([p.nome, p.cpf, p.cargo, sal ? String(sal) : '', p.adm, p.nasc, p.tel, p.email, tipoCateg(p.categ, p.dur), p.pis, p.matricula, p.cbo, endTxt, '', e && e.cep ? e.cep : '']);
      const ed = {}; ['sexo', 'racaCor', 'estCiv', 'grauInstr'].forEach((k) => { if (p[k]) ed[k] = p[k]; });
      if (e) { if (e.mun) ed.codMunic = so(e.mun); if (e.nr) ed.nrLograd = e.nr; if (e.bairro) ed.bairro = e.bairro; if (e.uf) ed.uf = e.uf; }
      extras[rows.length] = { tipo: tipoCateg(p.categ, p.dur), esocialDados: ed, dependentesLista: p.deps.length ? p.deps : null, erros, avisos, origem: p.origem };
    });
    return { rows, extras };
  }

  async function lerArquivosEsocial(files) {
    const xmls = [];
    for (const f of files) {
      const buf = await f.arrayBuffer();
      if (/\.zip$/i.test(f.name) || (new Uint8Array(buf)[0] === 0x50 && new Uint8Array(buf)[1] === 0x4b)) (await lerZip(buf)).forEach((x) => xmls.push(x));
      else xmls.push({ nome: f.name, dados: new Uint8Array(buf) });
    }
    const docs = [];
    xmls.forEach((x) => {
      const t = new TextDecoder('utf-8').decode(x.dados);
      const d = new DOMParser().parseFromString(t, 'application/xml');
      if (!d.getElementsByTagName('parsererror').length) docs.push(d);
    });
    return { arquivos: xmls.length, docs };
  }
  window.nxLerEsocial = async function (files) {
    const lidos = await lerArquivosEsocial(files);
    const ev = lerEventos(lidos.docs);
    return { lidos, ev, ...montarLinhas(ev) };
  };

  const imp0 = importarColab;
  importarColab = function () {
    const r = imp0.apply(this, arguments);
    try {
      const m = document.querySelector('#modal-root .modal'), f = m && m.querySelector('#im-f');
      if (!f || m.querySelector('#nx-es-f')) return r;
      const st = m.querySelector('#im-st');
      const res = m.querySelector('.res');
      if (res) res.insertAdjacentHTML('afterend', '<p class="hint" style="margin:-6px 0 12px">Serve também a planilha exportada de outro sistema de folha ou de ponto: os títulos mais usados são reconhecidos, e entram ainda matrícula, CBO, nome da mãe, endereço, banco, agência, conta, PIX e dependentes.</p>');
      f.closest('.row').insertAdjacentHTML('afterend', `<div class="panel" style="margin:14px 0 0;padding:12px 14px"><div class="row" style="gap:10px;flex-wrap:wrap"><span style="color:var(--pri)">${nxIco('importar', 20)}</span><span style="flex:1;min-width:220px"><b>Trazer do eSocial</b><br><span class="hint">Escolha os XML de admissão (S-2200) baixados do eSocial, ou o .zip do download. A matrícula, o CBO, o endereço e os dependentes vêm junto, e quem já foi desligado fica de fora.</span></span><label class="btn sec" style="cursor:pointer">Escolher XML ou ZIP<input type="file" id="nx-es-f" accept=".xml,.zip,text/xml,application/zip" multiple hidden></label></div></div>`);
      m.querySelector('#nx-es-f').onchange = async (e) => {
        const fs = [...e.target.files]; if (!fs.length) return;
        st.textContent = 'Lendo os arquivos do eSocial…';
        try {
          const x = await window.nxLerEsocial(fs);
          if (!x.ev.pessoas.size) { st.textContent = x.lidos.arquivos ? `Li ${x.lidos.arquivos} arquivo(s), mas nenhum é admissão (S-2200) ou início de estagiário (S-2300).` : 'Nenhum XML encontrado nesses arquivos.'; return; }
          extrasEsocial = x.extras;
          let i; try { i = analisarPlanilha(x.rows); } finally { extrasEsocial = null; }
          if (i.erro) { st.textContent = i.erro; return; }
          closeModal(!0);
          previaImportacao(i, `eSocial (${x.lidos.arquivos} arquivo${x.lidos.arquivos === 1 ? '' : 's'})`);
        } catch (err) {
          console.warn('[NEXUM importação]', err);
          st.textContent = err && err.message === 'zip' ? 'Este .zip não abriu. Descompacte no computador e escolha os XML.' : 'Não foi possível ler esses arquivos. Confira se são os XML do eSocial.';
        }
      };
    } catch (e) { console.warn('[NEXUM importação]', e); }
    return r;
  };
})();
