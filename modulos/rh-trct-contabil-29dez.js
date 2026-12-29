/* NEXUM RH · TRCT no padrão de escritório de contabilidade (29/12/2026)
   Troca só o desenho do Termo de Rescisão do Contrato de Trabalho. Os valores continuam vindo do cálculo da
   rescisão (calcResc) e do desligamento registrado; nada aqui calcula verba nova.
   - Quadro único preto e cinza, campos numerados de 01 a 32 como no modelo oficial do TRCT.
   - Verbas em três colunas (Rubrica | Valor) com os códigos do modelo (50 a 99), deduções (100 a 115),
     total bruto, total de deduções, valor líquido e o líquido por extenso.
   - Código de afastamento (campo 27) e categoria (campo 30) preenchidos pelo motivo e pelo regime.
   - Informações complementares (FGTS, seguro-desemprego, prazo de pagamento), quitação e formalização
     (local e data, empregador, trabalhador, responsável legal e assistência quando houver).
   - Ao imprimir, avisa o que falta no cadastro para o TRCT sair completo (endereço da empresa, PIS, CEP...).
   Vale para os três lugares que geram o TRCT: Demissão > Calculadora (Imprimir TRCT), Demissão > Processos
   (Imprimir TRCT) e o TRCT mandado ao Portal e por e-mail (rh-desligamento.js usa o mesmo trctProf).
   Documentos já enviados ao Portal continuam como foram enviados.
   Voltar: tirar a linha <script src="modulos/rh-trct-contabil-29dez.js"> do index.html e do src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (window.__nxTrct29) return;
  window.__nxTrct29 = true;
  if (typeof window.trctProf !== 'function') return;

  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const V = (v) => (+v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const D = (d) => { if (!d) return ''; const s = String(d); const x = new Date(s.length > 10 ? s : s + 'T12:00'); return isNaN(x) ? '' : x.toLocaleDateString('pt-BR'); };
  const numero = (v) => (typeof num === 'function' ? num(v) : +String(v || '').replace(/\./g, '').replace(',', '.') || 0);
  const codigo = (s) => (typeof nxCodigo === 'function' ? nxCodigo(s) : String(s).split('').reduce((a, c) => (31 * a + c.charCodeAt(0)) >>> 0, 7).toString(36).toUpperCase().slice(0, 8));

  const AFAST = (typeof COD_AFAST !== 'undefined' && COD_AFAST) || {
    sjc: ['02', 'Rescisão sem justa causa por iniciativa do empregador'], pd: ['07', 'Rescisão por iniciativa do empregado'],
    jc: ['01', 'Rescisão com justa causa por iniciativa do empregador'], acordo: ['33', 'Rescisão por acordo entre as partes (art. 484-A)'],
    fimexp: ['06', 'Término do contrato a termo (experiência)'], antexp_emp: ['03', 'Rescisão antecipada do contrato a termo pelo empregador (art. 479)'],
    antexp_col: ['04', 'Rescisão antecipada do contrato a termo pelo empregado (art. 480)'],
  };
  const MOT = (typeof MOTIVOS !== 'undefined' && MOTIVOS) || {};
  // o desligamento registrado guarda só o texto do motivo; volta para a chave
  const chaveMotivo = (txt) => Object.keys(MOT).find((k) => MOT[k] === txt) || Object.keys(AFAST).find((k) => AFAST[k][1] === txt) || '';
  const TIPO = {
    clt: 'Contrato de trabalho por prazo indeterminado',
    experiencia: 'Contrato de trabalho por prazo determinado (experiência)',
    aprendiz: 'Contrato de aprendizagem (prazo determinado)',
    estagio: 'Estágio (não é contrato de emprego)',
  };
  const CATEG = { clt: '101 · Empregado geral', experiencia: '101 · Empregado geral', aprendiz: '103 · Aprendiz' };
  const munUf = (txt) => {
    const s = String(txt || '').trim(); if (!s) return ['', ''];
    const m = s.match(/^(.*?)\s*[\/\-–,]\s*([A-Za-z]{2})$/);
    return m ? [m[1].trim(), m[2].toUpperCase()] : [s, ''];
  };

  /* ---------- verbas: do texto do cálculo para o código do modelo ---------- */
  const PROV = [
    ['50', 'Saldo de salário'], ['51', 'Comissões'], ['52', 'Gratificação'],
    ['53', 'Adicional de insalubridade'], ['54', 'Adicional de periculosidade'], ['55', 'Adicional noturno'],
    ['56', 'Horas extras'], ['57', 'Gorjetas'], ['58', 'Descanso semanal remunerado (DSR)'],
    ['59', 'Reflexo do DSR sobre salário variável'], ['60', 'Multa art. 477, § 8º, da CLT'], ['61', 'Multa art. 479 da CLT'],
    ['62', 'Salário-família'], ['63', '13º salário proporcional'], ['64', '13º salário exercício anterior'],
    ['65', 'Férias proporcionais'], ['66', 'Férias vencidas'], ['68', 'Terço constitucional de férias'],
    ['69', 'Aviso prévio indenizado'], ['70', '13º salário (aviso prévio indenizado)'], ['71', 'Férias (aviso prévio indenizado)'],
  ];
  const DED = [
    ['100', 'Pensão alimentícia'], ['101', 'Adiantamento salarial'], ['102', 'Adiantamento de 13º salário'],
    ['103', 'Aviso prévio indenizado'], ['104', 'Multa art. 480 da CLT'], ['105', 'Empréstimo em consignação'],
    ['112.1', 'Previdência social'], ['112.2', 'Previdência social sobre 13º salário'], ['114.1', 'IRRF'],
    ['114.2', 'IRRF sobre 13º salário'], ['115.1', 'Outros descontos'],
  ];
  function codProv(t) {
    const s = String(t || '').toLowerCase();
    if (/^saldo de sal/.test(s)) return '50';
    if (/comiss/.test(s)) return '51';
    if (/gratifica/.test(s)) return '52';
    if (/insalubr/.test(s)) return '53';
    if (/periculos/.test(s)) return '54';
    if (/noturno/.test(s)) return '55';
    if (/horas? extras?/.test(s)) return '56';
    if (/gorjeta/.test(s)) return '57';
    if (/reflexo.*dsr/.test(s)) return '59';
    if (/\bdsr\b|descanso semanal/.test(s)) return '58';
    if (/477/.test(s)) return '60';
    if (/479/.test(s)) return '61';
    if (/sal[aá]rio[- ]fam/.test(s)) return '62';
    if (/^13/.test(s) && /anterior/.test(s)) return '64';
    if (/^13/.test(s)) return '63';
    if (/^1\/3|ter[cç]o/.test(s)) return '68';
    if (/f[ée]rias vencidas/.test(s)) return '66';
    if (/f[ée]rias/.test(s)) return '65';
    if (/aviso pr[ée]vio/.test(s)) return '69';
    return '';
  }
  function codDed(t) {
    const s = String(t || '').toLowerCase();
    if (/pens[aã]o/.test(s)) return '100';
    if (/adiantamento/.test(s) && /13/.test(s)) return '102';
    if (/adiantamento|vale\b/.test(s)) return '101';
    if (/aviso pr[ée]vio/.test(s)) return '103';
    if (/480/.test(s)) return '104';
    if (/consigna|empr[ée]stimo/.test(s)) return '105';
    if (/inss|previd/.test(s)) return /13/.test(s) ? '112.2' : '112.1';
    if (/irrf|imposto de renda/.test(s)) return /13/.test(s) ? '114.2' : '114.1';
    if (/outros descontos/.test(s)) return '115.1';
    return '';
  }
  // detalhe entre parênteses do cálculo ("2 dias", "5/12"), para não perder a informação
  function detalhe(t, cod) {
    const s = String(t || '');
    const p = (s.match(/\(([^)]*)\)/) || [])[1] || '';
    if (cod === '69' && /50%/.test(s)) return ['50%', p].filter(Boolean).join(', ');
    if (cod === '69' && /proporcional/i.test(s)) return ['proporcional', p].filter(Boolean).join(', ');
    if (cod === '61' || cod === '104') return p;
    if (cod === '103' && /não cumprido/i.test(s)) return 'não cumprido' + (p ? ', ' + p : '');
    if (/^\d+\/12$/.test(p)) return p + ' avos';
    return p;
  }
  function montar(lista, ref, qual) {
    const m = {}, extra = [];
    (lista || []).forEach((it) => {
      const t = it && it[0], v = numero(it && it[1]);
      const c = qual(t);
      if (!c) { extra.push({ cod: '', nome: String(t || ''), det: '', v }); return; }
      const x = m[c] || (m[c] = { v: 0, det: [] });
      x.v += v; const d = detalhe(t, c); if (d) x.det.push(d);
    });
    const linhas = ref.map(([c, n]) => ({ cod: c, nome: n, det: m[c] ? m[c].det.join(' + ') : '', v: m[c] ? m[c].v : 0 }));
    return linhas.concat(extra);
  }

  /* ---------- valor por extenso ---------- */
  const U = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const DZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const CT = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  function ate999(n) {
    if (n === 100) return 'cem';
    const c = Math.floor(n / 100), r = n % 100, p = [];
    if (c) p.push(CT[c]);
    if (r) p.push(r < 20 ? U[r] : DZ[Math.floor(r / 10)] + (r % 10 ? ' e ' + U[r % 10] : ''));
    return p.join(' e ');
  }
  function inteiro(n) {
    if (!n) return 'zero';
    const g = [Math.floor(n / 1e9) % 1000, Math.floor(n / 1e6) % 1000, Math.floor(n / 1e3) % 1000, n % 1000];
    const nomes = [['bilhão', 'bilhões'], ['milhão', 'milhões'], ['mil', 'mil'], ['', '']];
    const partes = [];
    g.forEach((v, i) => {
      if (!v) return;
      let t = i === 2 && v === 1 ? 'mil' : ate999(v) + (nomes[i][0] ? ' ' + (v === 1 ? nomes[i][0] : nomes[i][1]) : '');
      partes.push({ t, v });
    });
    return partes.map((p, i) => (i === 0 ? '' : (p.v < 100 || p.v % 100 === 0) && i === partes.length - 1 ? ' e ' : ' ') + p.t).join('');
  }
  function extenso(valor) {
    const tot = Math.round(Math.abs(+valor || 0) * 100), r = Math.floor(tot / 100), c = tot % 100;
    let s = '';
    if (r || !c) {
      const t = inteiro(r);
      s = t + (r % 1e6 === 0 && r >= 1e6 ? ' de reais' : r === 1 ? ' real' : ' reais');
    }
    if (c) s += (s ? ' e ' : '') + inteiro(c) + (c === 1 ? ' centavo' : ' centavos');
    return s;
  }
  window.nxValorExtenso = extenso;

  /* ---------- o que falta no cadastro ---------- */
  let FALTA = [];
  function faltas(c, e) {
    const f = [], nome = (c && c.nome) || 'o trabalhador';
    if (!e.cnpj) f.push('CNPJ da empresa');
    if (!e.endereco) f.push('endereço da empresa');
    if (!e.cidade) f.push('cidade/UF da empresa');
    if (!c.pis) f.push(`PIS de ${nome}`);
    if (!c.cpf) f.push(`CPF de ${nome}`);
    if (!c.endereco) f.push(`endereço de ${nome}`);
    if (!c.cep) f.push(`CEP de ${nome}`);
    if (!c.mae) f.push(`nome da mãe de ${nome}`);
    if (!c.nascimento) f.push(`data de nascimento de ${nome}`);
    return f;
  }

  /* ---------- estilo (tudo preso em .tc29 para não vazar no Portal) ---------- */
  const CSS = `<style>
.dp.tc29{font-family:Arial,Helvetica,sans-serif;color:#000;font-size:9.5px;line-height:1.3;max-width:760px;margin:0 auto;background:#fff}
.dp.tc29 *{box-sizing:border-box}
.dp.tc29 table{width:100%;border-collapse:collapse;table-layout:fixed;margin:0;font-size:9.5px}
.dp.tc29 td,.dp.tc29 th{border:1px solid #000;padding:2px 4px 2px;vertical-align:top;text-align:left;background:#fff;color:#000}
.dp.tc29 .t9moldura{border:1.6px solid #000}
.dp.tc29 .t9moldura>table td,.dp.tc29 .t9moldura>table th{border-color:#000}
.dp.tc29 .t9cab td{border:0;border-bottom:1.6px solid #000;padding:4px 8px;vertical-align:middle}
.dp.tc29 .t9cab .t9lg{width:110px}.dp.tc29 .t9cab .t9lg img{max-height:38px;max-width:100px;display:block}
.dp.tc29 .t9cab .t9tt{text-align:center}.dp.tc29 .t9cab .t9tt b{display:block;font-size:14px;letter-spacing:.06em}
.dp.tc29 .t9cab .t9tt span{display:block;font-size:8.5px;color:#333;margin-top:2px;letter-spacing:.02em}
.dp.tc29 .t9cab .t9ct{width:130px;text-align:right;font-size:8px;color:#333;line-height:1.45}.dp.tc29 .t9cab .t9ct b{color:#000;font-size:9px}
.dp.tc29 th.t9sec,.dp.tc29 td.t9sec{background:#D9D9D9;text-align:center;font-weight:700;font-size:9px;letter-spacing:.08em;text-transform:uppercase;padding:2px 4px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.dp.tc29 td.t9sub{background:#EFEFEF;font-weight:700;font-size:8.5px;letter-spacing:.05em;text-transform:uppercase;padding:2px 4px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.dp.tc29 .t9l{display:block;font-size:7.2px;color:#333;text-transform:uppercase;letter-spacing:.02em;line-height:1.2}
.dp.tc29 .t9l i{font-style:normal;font-weight:700;color:#000;margin-right:3px}
.dp.tc29 .t9v{display:block;font-size:9.6px;font-weight:700;min-height:11px;margin-top:0;word-break:break-word}
.dp.tc29 .t9vr td{height:19px}
.dp.tc29 .t9rb{font-size:8.3px;line-height:1.25}.dp.tc29 .t9rb i{font-style:normal;font-weight:700;margin-right:3px}
.dp.tc29 .t9rb small{color:#444;font-size:7.4px;white-space:nowrap}
.dp.tc29 .t9rv{text-align:right;white-space:nowrap;font-size:8.8px;font-variant-numeric:tabular-nums;vertical-align:bottom}
.dp.tc29 .t9rv.t9z{color:#555}
.dp.tc29 .t9cv td{border-top:1px solid #000}
.dp.tc29 .t9hd td{background:#EFEFEF;font-weight:700;font-size:7.8px;text-transform:uppercase;letter-spacing:.03em;padding:2px 4px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.dp.tc29 .t9hd td.t9rv{text-align:right}
.dp.tc29 .t9tot td{font-weight:700;font-size:9.4px}.dp.tc29 .t9tot td.t9lbt{text-align:right;text-transform:uppercase;letter-spacing:.04em;font-size:8.6px;background:#EFEFEF;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.dp.tc29 .t9liq td{font-size:11px;font-weight:800}.dp.tc29 .t9liq td.t9lbt{font-size:9.4px}
.dp.tc29 .t9ext{font-size:8.6px;font-weight:400;font-style:italic}
.dp.tc29 .t9ic td{font-size:8.4px}
.dp.tc29 .t9txt{font-size:8.6px;text-align:justify;padding:4px 6px;line-height:1.4}
.dp.tc29 .t9ass td{height:40px;vertical-align:bottom;text-align:center;font-size:8.2px;padding:4px 8px 4px}
.dp.tc29 .t9ass .t9ln{border-top:1px solid #000;padding-top:3px;margin:0 6px}
.dp.tc29 .t9ass .t9ln b{display:block;font-size:8.6px}.dp.tc29 .t9ass small{display:block;color:#333;font-size:7.4px;text-align:left;margin-bottom:auto}
.dp.tc29 .t9ass td .t9tp{display:block;text-align:left;font-size:7.2px;color:#333;text-transform:uppercase;margin:0 0 16px}
.dp.tc29 .t9ass td .t9tp i{font-style:normal;font-weight:700;color:#000;margin-right:3px}
.dp.tc29 .t9rod{display:flex;justify-content:space-between;gap:10px;font-size:7.6px;color:#333;margin-top:5px;padding-top:3px}
.dp.tc29 .t9rod b{color:#000}
.dp.tc29 .t9min{font-size:7.4px;color:#444;margin:3px 0 0;text-align:justify}
.dp.tc29 .t9blq{page-break-inside:avoid;break-inside:avoid}
@media print{.dp.tc29{max-width:none;zoom:.97}}
</style>`;

  const cel = (n, rot, val, span) => `<td colspan="${span || 1}"><span class="t9l"><i>${n}</i>${rot}</span><span class="t9v">${val == null || val === '' ? '&nbsp;' : val}</span></td>`;
  const colg = (n) => `<colgroup>${'<col>'.repeat(n)}</colgroup>`;

  function grade(linhas, ultima) {
    // 3 pares Rubrica | Valor por linha
    const L = linhas.slice();
    while (L.length % 3) L.push(null);
    const td = (x) => x
      ? `<td colspan="3" class="t9rb"><i>${x.cod || '—'}</i>${E(x.nome)}${x.det ? ` <small>(${E(x.det)})</small>` : ''}</td><td class="t9rv${x.v ? '' : ' t9z'}">${V(x.v)}</td>`
      : '<td colspan="3" class="t9rb">&nbsp;</td><td class="t9rv">&nbsp;</td>';
    let h = '';
    for (let i = 0; i < L.length; i += 3) h += `<tr class="t9cv">${td(L[i])}${td(L[i + 1])}${td(L[i + 2])}</tr>`;
    return h + (ultima || '');
  }

  function documento(c, e, d) {
    // c = colaborador, e = empresa, d = {motivo, adm, dem, sal, dataAviso, pensao, tipo, res:{prov,desc,info,liq}, assinatura}
    const af = AFAST[d.motivo] || ['', d.motivoTxt || ''];
    const res = d.res || {};
    const prov = montar(res.prov, PROV, codProv), ded = montar(res.desc, DED, codDed);
    const tb = Math.round((res.prov || []).reduce((a, x) => a + numero(x[1]), 0) * 100) / 100;
    const td = Math.round((res.desc || []).reduce((a, x) => a + numero(x[1]), 0) * 100) / 100;
    const liq = res.liq != null && res.liq !== '' ? numero(res.liq) : Math.round((tb - td) * 100) / 100;
    const [eMun, eUf] = munUf(e.cidade), [cMun, cUf] = munUf(c.cidade);
    const emp = E(e.nome || (typeof S !== 'undefined' && S.tenant && S.tenant.nome) || '');
    const cnpj = E(e.cnpj || (typeof S !== 'undefined' && S.tenant && S.tenant.cnpj) || '');
    const ctps = c.ctps ? E(c.ctps) : (c.cpf ? `Digital · ${E(c.cpf)}` : '');
    const ctrl = codigo((c.cpf || c.id || c.nome || '') + (d.dem || '') + liq);
    const hojeTxt = new Date().toLocaleDateString('pt-BR');
    const agora = new Date().toLocaleString('pt-BR');
    const logo = e.logo ? `<img src="${e.logo}" alt="">` : '';

    const info = [];
    if (c.cargo) info.push(['Cargo', E(c.cargo)]);
    if (c.cbo) info.push(['CBO', E(c.cbo)]);
    (res.info || []).forEach((x) => info.push([E(x[0]), typeof x[1] === 'number' ? 'R$ ' + V(x[1]) : E(x[1])]));
    info.push(['Recolhimento do FGTS e da multa', 'Guia do FGTS Digital']);
    while (info.length % 4) info.push(['', '']);
    let infoH = '';
    for (let i = 0; i < info.length; i += 4) infoH += '<tr class="t9ic">' + info.slice(i, i + 4).map((x) => `<td colspan="3"><span class="t9l">${x[0] || '&nbsp;'}</span><span class="t9v">${x[1] || '&nbsp;'}</span></td>`).join('') + '</tr>';

    const cidadeAss = E(eMun ? `${eMun}${eUf ? '/' + eUf : ''}` : (e.cidade || ''));
    const assin = d.assinatura || `<tr class="t9ass">
        <td colspan="4"><span class="t9tp"><i>57</i>Carimbo e assinatura do empregador ou preposto</span><div class="t9ln"><b>${emp || '&nbsp;'}</b>CNPJ ${cnpj || '—'}</div></td>
        <td colspan="4"><span class="t9tp"><i>58</i>Assinatura do trabalhador</span><div class="t9ln"><b>${E(c.nome || '')}</b>CPF ${E(c.cpf || '—')}</div></td>
        <td colspan="4"><span class="t9tp"><i>59</i>Assinatura do responsável legal do trabalhador</span><div class="t9ln"><b>&nbsp;</b>Somente para trabalhador menor de 18 anos</div></td></tr>`;

    return `${CSS}<div class="dp tc29"><div class="t9moldura">
<table class="t9cab"><tr><td class="t9lg">${logo || '&nbsp;'}</td><td class="t9tt"><b>TERMO DE RESCISÃO DO CONTRATO DE TRABALHO</b><span>Art. 477 da Consolidação das Leis do Trabalho · TRCT</span></td><td class="t9ct">Código de controle<br><b>${ctrl}</b><br>Emitido em ${hojeTxt}</td></tr></table>
<table class="t9blq">${colg(12)}
<tr><th colspan="12" class="t9sec">Identificação do empregador</th></tr>
<tr class="t9vr">${cel('01', 'CNPJ/CEI', cnpj, 3)}${cel('02', 'Razão social / nome', emp, 9)}</tr>
<tr class="t9vr">${cel('03', 'Endereço (logradouro, nº, andar, apartamento)', E(e.endereco || ''), 8)}${cel('04', 'Bairro', E(e.bairro || ''), 4)}</tr>
<tr class="t9vr">${cel('05', 'Município', E(eMun), 4)}${cel('06', 'UF', E(eUf), 1)}${cel('07', 'CEP', E(e.cep || ''), 2)}${cel('08', 'CNAE', E(e.cnae || ''), 2)}${cel('09', 'CNPJ/CEI tomador/obra', E(e.tomador || ''), 3)}</tr>
</table>
<table class="t9blq">${colg(12)}
<tr><th colspan="12" class="t9sec">Identificação do trabalhador</th></tr>
<tr class="t9vr">${cel('10', 'PIS/PASEP', E(c.pis || ''), 3)}${cel('11', 'Nome', E(c.nome || ''), 9)}</tr>
<tr class="t9vr">${cel('12', 'Endereço (logradouro, nº, andar, apartamento)', E(c.endereco || ''), 8)}${cel('13', 'Bairro', E(c.bairro || ''), 4)}</tr>
<tr class="t9vr">${cel('14', 'Município', E(cMun), 4)}${cel('15', 'UF', E(cUf), 1)}${cel('16', 'CEP', E(c.cep || ''), 2)}${cel('17', 'CTPS (nº, série, UF)', ctps, 3)}${cel('18', 'CPF', E(c.cpf || ''), 2)}</tr>
<tr class="t9vr">${cel('19', 'Data de nascimento', D(c.nascimento), 3)}${cel('20', 'Nome da mãe', E(c.mae || ''), 9)}</tr>
</table>
<table class="t9blq">${colg(12)}
<tr><th colspan="12" class="t9sec">Dados do contrato</th></tr>
<tr class="t9vr">${cel('21', 'Tipo de contrato', E(TIPO[d.tipo] || d.tipoTxt || ''), 6)}${cel('22', 'Causa do afastamento', E(af[1]), 6)}</tr>
<tr class="t9vr">${cel('23', 'Remuneração mês anterior', d.sal ? 'R$ ' + V(d.sal) : '', 3)}${cel('24', 'Data de admissão', D(d.adm), 2)}${cel('25', 'Data do aviso prévio', D(d.dataAviso), 2)}${cel('26', 'Data de afastamento', D(d.dem), 2)}${cel('27', 'Código de afastamento', E(af[0]), 3)}</tr>
<tr class="t9vr">${cel('28', 'Pensão alimentícia (%) (TRCT)', d.pensao ? E(d.pensao) : '0,00', 2)}${cel('29', 'Pensão alimentícia (%) (saque do FGTS)', d.pensaoFgts ? E(d.pensaoFgts) : '0,00', 2)}${cel('30', 'Categoria do trabalhador', E(CATEG[d.tipo] || ''), 4)}${cel('31', 'Código sindical', E(e.codSindical || ''), 4)}</tr>
<tr class="t9vr">${cel('32', 'CNPJ e nome da entidade sindical laboral', E(e.sindicato || ''), 12)}</tr>
</table>
<table class="t9blq">${colg(12)}
<tr><th colspan="12" class="t9sec">Discriminação das verbas rescisórias</th></tr>
<tr><td colspan="12" class="t9sub">Verbas rescisórias</td></tr>
<tr class="t9hd"><td colspan="3">Rubrica</td><td class="t9rv">Valor</td><td colspan="3">Rubrica</td><td class="t9rv">Valor</td><td colspan="3">Rubrica</td><td class="t9rv">Valor</td></tr>
${grade(prov, `<tr class="t9cv t9tot"><td colspan="4" class="t9rb">&nbsp;</td><td colspan="3" class="t9rb"><i>99</i>Ajuste do saldo devedor</td><td class="t9rv t9z">0,00</td><td colspan="3" class="t9lbt">Total bruto</td><td class="t9rv">${V(tb)}</td></tr>`)}
<tr><td colspan="12" class="t9sub">Deduções</td></tr>
<tr class="t9hd"><td colspan="3">Desconto</td><td class="t9rv">Valor</td><td colspan="3">Desconto</td><td class="t9rv">Valor</td><td colspan="3">Desconto</td><td class="t9rv">Valor</td></tr>
${grade(ded)}
<tr class="t9tot"><td colspan="8" rowspan="2" class="t9ext"><span class="t9l" style="font-style:normal">Valor líquido por extenso</span>${E(extenso(liq))}</td><td colspan="3" class="t9lbt">Total de deduções</td><td class="t9rv">${V(td)}</td></tr>
<tr class="t9tot t9liq"><td colspan="3" class="t9lbt">Valor líquido</td><td class="t9rv">${V(liq)}</td></tr>
</table>
${infoH ? `<table class="t9blq">${colg(12)}<tr><th colspan="12" class="t9sec">Informações complementares</th></tr>${infoH}</table>` : ''}
<table class="t9blq">${colg(12)}
<tr><th colspan="12" class="t9sec">Formalização da rescisão</th></tr>
<tr><td colspan="12" class="t9txt">Foi realizada a rescisão do contrato de trabalho do trabalhador acima qualificado, nos termos do art. 477 da CLT, com o pagamento da quantia líquida de <b>R$ ${V(liq)}</b> (${E(extenso(liq))}), no prazo de 10 (dez) dias contados do término do contrato (art. 477, § 6º, da CLT). A quitação dada pelo trabalhador refere-se exclusivamente às parcelas e aos valores discriminados neste termo (Súmula 330 do TST).</td></tr>
<tr class="t9vr">${cel('56', 'Local e data do recebimento', `${cidadeAss ? cidadeAss + ', ' : ''}______ / ______ / __________`, 12)}</tr>
${assin}
<tr class="t9ass"><td colspan="6"><span class="t9tp">Assistência na rescisão (quando houver) · carimbo e assinatura do assistente</span><div class="t9ln">Nome e documento do assistente</div></td><td colspan="6"><span class="t9tp">Órgão ou entidade que prestou a assistência</span><div class="t9ln">Nome e CNPJ</div></td></tr>
</table>
</div>
<div class="t9rod"><span>Documento emitido pelo <b>NEXUM RH</b> · ${agora} · Valores em reais (R$)</span><span>Código de controle <b>${ctrl}</b></span></div>
</div>`;
  }

  /* ---------- troca as duas funções que geram o TRCT ---------- */
  const tpAntigo = window.trctProf, thAntigo = window.trctHTML;
  window.__nxTrctAntigo = { trctProf: tpAntigo, trctHTML: thAntigo };

  // Calculadora, Portal e e-mail: trctProf(colab, empresa, dadosDoFormulario, resultadoDoCalculo, opcoes)
  window.trctProf = function (a, e, o, t, s) {
    try {
      a = a || {}; e = e || {}; o = o || {}; t = t || {};
      FALTA = faltas(a, e);
      const tipo = a.tipo || Object.keys(TIPO).find((k) => (typeof TIPOS_CONTRATO !== 'undefined' && TIPOS_CONTRATO[k]) === o.tipoContrato) || '';
      return documento(a, e, {
        motivo: o.motivo, adm: o.adm || a.admissao, dem: o.dem, sal: numero(o.sal) || numero(a.salario),
        dataAviso: o.dataAviso, pensao: o.pensao, tipo, tipoTxt: o.tipoContrato, res: t,
        assinatura: s && s.assinatura,
      });
    } catch (err) { console.warn('TRCT novo falhou, usando o anterior', err); return tpAntigo.apply(this, arguments); }
  };

  // Demissão > Processos: trctHTML(colab com a rescisão registrada)
  if (typeof thAntigo === 'function') {
    window.trctHTML = function (c) {
      try {
        c = c || {};
        const e = (typeof S !== 'undefined' && S.data && S.data.config && S.data.config.empresa) || {};
        FALTA = faltas(c, e);
        return documento(c, e, {
          motivo: chaveMotivo(c.motivoDeslig), motivoTxt: c.motivoDeslig || '', adm: c.admissao, dem: c.desligamento,
          sal: numero(c.salario), tipo: c.tipo, res: c.rescisao || { prov: [], desc: [], liq: 0 },
        });
      } catch (err) { console.warn('TRCT novo falhou, usando o anterior', err); return thAntigo.apply(this, arguments); }
    };
  }

  // ao abrir o TRCT para imprimir, avisa o que falta no cadastro
  const pdAntigo = window.printDoc;
  if (typeof pdAntigo === 'function') {
    window.printDoc = function (titulo) {
      const r = pdAntigo.apply(this, arguments);
      if (titulo === 'TRCT' && FALTA.length && typeof toast === 'function') {
        const l = FALTA.slice(0, 6).join(', ') + (FALTA.length > 6 ? ` e mais ${FALTA.length - 6}` : '');
        setTimeout(() => toast(`TRCT aberto. Para sair completo, falta no cadastro: ${l}.`), 400);
      }
      return r;
    };
  }
})();
