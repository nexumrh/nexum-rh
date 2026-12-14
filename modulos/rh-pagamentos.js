/* Item 11: arquivos de pagamento a partir da folha fechada. O NEXUM só gera o arquivo; quem paga é a empresa,
   enviando o arquivo no internet banking. Nada de dinheiro sai daqui.
   - Remessa CNAB 240 (padrão FEBRABAN, serviço 30 = salários): crédito em conta, TED e PIX.
   - PIX em lote (planilha CSV com nome, CPF, chave e valor), para bancos que aceitam lote por planilha.
   Também mostra os botões de ações novas da folha (nxAcoesFolha), como o XML do S-1200. */
(function () {
  'use strict';
  if (typeof vFolhaMensal !== 'function') return;
  const so = (s) => String(s == null ? '' : s).replace(/\D/g, '');
  const semAcento = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7E]/g, ' ').toUpperCase();
  const A = (s, n) => semAcento(s).slice(0, n).padEnd(n, ' ');
  const N = (v, n) => so(v).slice(-n).padStart(n, '0');
  const cfgBanco = () => Object.assign({ codigo: '', nome: '', agencia: '', agDv: '', conta: '', contaDv: '', convenio: '', versaoArq: '089', versaoLote: '045', nsa: 1 }, nxCfg().banco || {});
  const data8 = (d) => { const z = d instanceof Date ? d : pd(d); return String(z.getDate()).padStart(2, '0') + String(z.getMonth() + 1).padStart(2, '0') + z.getFullYear(); };

  // como cada pessoa recebe
  const TIPO_CHAVE = { cpf: '03', cnpj: '03', telefone: '01', celular: '01', email: '02', 'e-mail': '02', aleatoria: '04', 'aleatória': '04' };
  function destino(c) {
    if (c.pix) {
      let t = String(c.pixTipo || '').toLowerCase(), chave = String(c.pix).trim();
      if (!TIPO_CHAVE[t]) t = /@/.test(chave) ? 'email' : /^[0-9a-f-]{32,36}$/i.test(chave) ? 'aleatoria' : so(chave).length === 11 && cpfValido(chave) ? 'cpf' : so(chave).length === 14 ? 'cnpj' : so(chave).length >= 10 ? 'telefone' : '';
      if (TIPO_CHAVE[t]) {
        if (TIPO_CHAVE[t] === '01') chave = '+55' + so(chave).replace(/^55(?=\d{10,11}$)/, '');
        if (TIPO_CHAVE[t] === '03') chave = so(chave);
        return { forma: '45', tipoChave: TIPO_CHAVE[t], chave, desc: `PIX (${t})` };
      }
    }
    const bancoCod = (String(c.bancoCod || c.banco || '').match(/\b(\d{3})\b/) || [])[1];
    const ag = so(c.agencia), conta = String(c.conta || '').trim();
    if (bancoCod && ag && so(conta)) {
      const m = conta.match(/^(.*?)[-\s]?([0-9xX])$/), num = so(m ? m[1] : conta), dv = m ? m[2].toUpperCase() : '';
      return { forma: bancoCod === cfgBanco().codigo ? '01' : '41', banco: bancoCod, ag, conta: num, contaDv: dv, desc: bancoCod === cfgBanco().codigo ? 'Crédito em conta' : 'TED' };
    }
    return null;
  }
  function listaPagamento(comp) {
    const f = S.data.folhas.find((f) => !f.tipo && f.comp === comp);
    if (!f) return null;
    return f.itens.map((i) => { const c = colabById(i.colabId) || { nome: i.nome }; return { c, i, liq: r2(folhaItem(i).liq), d: destino(c) }; }).filter((x) => x.liq > 0);
  }

  // ---------- CNAB 240 ----------
  function cnab240(lista, dataPag) {
    const b = cfgBanco(), emp = S.data.config.empresa || {}, cnpj = so(emp.cnpj), L = [], agora = new Date();
    const cab = (lote, tipo) => N(b.codigo, 3) + N(lote, 4) + tipo;
    const contaEmp = () => N(b.agencia, 5) + A(b.agDv, 1) + N(b.conta, 12) + A(b.contaDv, 1) + ' ';
    L.push(cab(0, '0') + ' '.repeat(9) + '2' + N(cnpj, 14) + A(b.convenio, 20) + contaEmp() + A(emp.nome, 30) + A(b.nome, 30) + ' '.repeat(10)
      + '1' + data8(agora) + String(agora.getHours()).padStart(2, '0') + String(agora.getMinutes()).padStart(2, '0') + String(agora.getSeconds()).padStart(2, '0')
      + N(b.nsa, 6) + N(b.versaoArq, 3) + '00000' + ' '.repeat(20) + ' '.repeat(20) + ' '.repeat(29));
    const formas = [...new Set(lista.map((x) => x.d.forma))].sort();
    let lote = 0, regs = 1;
    const end = String(emp.endereco || ''), cid = String(emp.cidade || ''), uf = (cid.match(/([A-Za-z]{2})\s*$/) || [])[1] || '';
    formas.forEach((forma) => {
      lote++; const itens = lista.filter((x) => x.d.forma === forma); let n = 0, soma = 0;
      L.push(cab(lote, '1') + 'C' + '30' + forma + N(b.versaoLote, 3) + ' ' + '2' + N(cnpj, 14) + A(b.convenio, 20) + contaEmp() + A(emp.nome, 30)
        + A('SALARIOS ' + data8(dataPag).slice(2), 40) + A(end.split(',')[0], 30) + N((end.match(/\d+/) || ['0'])[0], 5) + A('', 15) + A(cid.replace(/[\s/-]+[A-Za-z]{2}\s*$/, ''), 20)
        + N(so(emp.cep).slice(0, 5), 5) + N(so(emp.cep).slice(5), 3) + A(uf, 2) + '01' + ' '.repeat(6) + ' '.repeat(10));
      itens.forEach((x) => {
        const d = x.d, cpf = so(x.c.cpf), valor = Math.round(x.liq * 100);
        n++; soma += valor;
        const camara = forma === '45' ? '009' : forma === '41' ? '018' : '000';
        const favConta = forma === '45' ? '000' + '00000' + ' ' + '000000000000' + ' ' : N(d.banco, 3) + N(d.ag, 5) + ' ' + N(d.conta, 12) + A(d.contaDv, 1);
        L.push(cab(lote, '3') + N(n * 2 - 1, 5) + 'A' + '0' + '00' + camara + favConta + ' ' + A(x.c.nome, 30) + A(String(x.c.id).slice(0, 20), 20) + data8(dataPag) + 'BRL'
          + '0'.repeat(15) + N(valor, 15) + ' '.repeat(20) + '0'.repeat(8) + '0'.repeat(15) + ' '.repeat(40) + '  ' + (forma === '41' ? '00010' : '     ') + '  ' + '   ' + '0' + ' '.repeat(10));
        const segB = forma === '45'
          ? A(d.tipoChave, 3) + '1' + N(cpf, 14) + A('', 35) + A('SALARIO ' + data8(dataPag).slice(2), 60) + String(d.chave).slice(0, 99).padEnd(99, ' ') + ' '.repeat(6) + '0'.repeat(8)
          : '   ' + '1' + N(cpf, 14) + A('', 30) + N(0, 5) + A('', 15) + A('', 15) + A('', 20) + N(0, 5) + N(0, 3) + A('', 2) + data8(dataPag) + N(valor, 15) + '0'.repeat(15 * 4) + A(String(x.c.id).slice(0, 15), 15) + '0' + '000000' + ' '.repeat(8);
        L.push(cab(lote, '3') + N(n * 2, 5) + 'B' + segB);
      });
      L.push(cab(lote, '5') + ' '.repeat(9) + N(n * 2 + 2, 6) + N(soma, 18) + '0'.repeat(18) + '0'.repeat(6) + ' '.repeat(165) + ' '.repeat(10));
      regs += n * 2 + 2;
    });
    regs += 1;
    L.push(cab(9999, '9') + ' '.repeat(9) + N(lote, 6) + N(regs, 6) + '000000' + ' '.repeat(205));
    const ruins = L.filter((l) => l.length !== 240);
    if (ruins.length) throw new Error('Linha com tamanho errado no CNAB: ' + ruins[0].length);
    return L.join('\r\n') + '\r\n';
  }
  window.nxCnab240 = cnab240;
  window.nxPagamentoDestino = destino;

  function csvPix(lista, dataPag) {
    const q = (s) => `"${String(s == null ? '' : s).replace(/"/g, '""')}"`;
    const linhas = [['Nome', 'CPF', 'Tipo da chave', 'Chave PIX', 'Valor', 'Data', 'Descrição'].join(';')];
    lista.forEach((x) => linhas.push([q(x.c.nome), q(so(x.c.cpf)), q({ '01': 'Telefone', '02': 'E-mail', '03': 'CPF/CNPJ', '04': 'Aleatória' }[x.d.tipoChave]), q(x.d.chave), String(x.liq.toFixed(2)).replace('.', ','), fd(dataPag), q('Salário ' + mesNome(S.folhaComp))].join(';')));
    return '﻿' + linhas.join('\r\n') + '\r\n';
  }

  function telaPagamento(comp) {
    const f = S.data.folhas.find((f) => !f.tipo && f.comp === comp);
    if (!f || !f.fechada) return toast('Feche a folha do mês antes de gerar os arquivos de pagamento.', !0);
    const lista = listaPagamento(comp), b = cfgBanco();
    const pix = lista.filter((x) => x.d && x.d.forma === '45'), conta = lista.filter((x) => x.d && x.d.forma !== '45'), sem = lista.filter((x) => !x.d);
    const tot = (l) => brl(r2(l.reduce((s, x) => s + x.liq, 0)));
    const [ano, mes] = comp.split('-').map(Number), sug = iso(addD(new Date(ano, mes, 1), 4));
    modal(`Pagamento dos salários de ${mesNome(comp)}`, `
      <p class="hint" style="margin-top:0">O NEXUM gera o arquivo; o pagamento só acontece quando a empresa envia o arquivo no internet banking e autoriza. Antes do primeiro uso, peça ao banco para testar (homologar) a remessa CNAB 240.</p>
      <div class="kpis" style="margin-bottom:12px"><div class="kpi"><span>PIX</span><b>${pix.length} · ${tot(pix)}</b></div><div class="kpi"><span>Conta ou TED</span><b>${conta.length} · ${tot(conta)}</b></div><div class="kpi"><span>Sem dados</span><b>${sem.length}${sem.length ? ' · ' + tot(sem) : ''}</b></div></div>
      ${sem.length ? `<p class="note">Sem PIX nem conta completa (banco com código, agência e conta): ${sem.map((x) => nxEsc(x.c.nome)).join(', ')}. Eles ficam fora dos arquivos.</p>` : ''}
      <div class="grid">
        <div class="fld"><label for="pg-dt">Data do pagamento</label><input class="inp" type="date" id="pg-dt" value="${sug}"></div>
        <div class="fld"><label for="pg-bc">Código do banco da empresa</label><input class="inp" id="pg-bc" maxlength="3" inputmode="numeric" value="${nxEsc(b.codigo)}" placeholder="Ex.: 001, 237, 341"></div>
        <div class="fld"><label for="pg-bn">Nome do banco</label><input class="inp" id="pg-bn" value="${nxEsc(b.nome)}"></div>
        <div class="fld"><label for="pg-cv">Convênio de pagamentos (dado pelo banco)</label><input class="inp" id="pg-cv" value="${nxEsc(b.convenio)}"></div>
        <div class="fld"><label for="pg-ag">Agência e dígito</label><div class="row" style="flex-wrap:nowrap"><input class="inp" id="pg-ag" inputmode="numeric" value="${nxEsc(b.agencia)}"><input class="inp" id="pg-agd" maxlength="1" style="width:56px" value="${nxEsc(b.agDv)}"></div></div>
        <div class="fld"><label for="pg-ct">Conta e dígito</label><div class="row" style="flex-wrap:nowrap"><input class="inp" id="pg-ct" inputmode="numeric" value="${nxEsc(b.conta)}"><input class="inp" id="pg-ctd" maxlength="1" style="width:56px" value="${nxEsc(b.contaDv)}"></div></div>
        <div class="fld"><label for="pg-ns">Número do arquivo (sequência)</label><input class="inp" id="pg-ns" type="number" min="1" value="${+b.nsa || 1}"></div>
      </div>`, {
      size: 'lg',
      foot: `<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="pg-csv" ${pix.length ? '' : 'disabled'}>${nxIco('arquivo', 16)} PIX em lote (planilha)</button><button class="btn" id="pg-cnab" ${pix.length + conta.length ? '' : 'disabled'}>${nxIco('banco', 16)} Remessa CNAB 240</button>`,
      onMount: (m) => {
        const ler = () => ({ codigo: so($('#pg-bc', m).value).slice(0, 3), nome: $('#pg-bn', m).value.trim(), convenio: $('#pg-cv', m).value.trim(), agencia: so($('#pg-ag', m).value), agDv: $('#pg-agd', m).value.trim(), conta: so($('#pg-ct', m).value), contaDv: $('#pg-ctd', m).value.trim(), nsa: +$('#pg-ns', m).value || 1 });
        $('#pg-csv', m).onclick = () => {
          const dt = $('#pg-dt', m).value; if (!dt) return toast('Escolha a data do pagamento.', !0);
          nxBaixar(`PIX_salarios_${comp}.csv`, csvPix(pix, dt), 'text/csv'); audit(`Gerou a planilha de PIX em lote dos salários de ${mesNome(comp)} (${pix.length} pessoas)`);
        };
        $('#pg-cnab', m).onclick = () => {
          const dt = $('#pg-dt', m).value, nb = ler();
          if (!dt) return toast('Escolha a data do pagamento.', !0);
          if (nb.codigo.length !== 3 || !nb.agencia || !nb.conta) return toast('Preencha o banco, a agência e a conta da empresa.', !0);
          if (so((S.data.config.empresa || {}).cnpj).length !== 14) return toast('Cadastre o CNPJ da empresa em Configurações > Empresa.', !0);
          nxCfgSalvar({ banco: Object.assign(cfgBanco(), nb) });
          const l = listaPagamento(comp).filter((x) => x.d);
          let txt; try { txt = cnab240(l, dt); } catch (e) { return toast(e.message, !0); }
          nxBaixar(`REM_SALARIOS_${comp.replace('-', '')}_${String(nb.nsa).padStart(4, '0')}.rem`, txt, 'text/plain');
          nxCfgSalvar({ banco: Object.assign(cfgBanco(), { nsa: nb.nsa + 1 }) });
          audit(`Gerou a remessa CNAB 240 dos salários de ${mesNome(comp)} (${l.length} pessoas, arquivo nº ${nb.nsa})`);
          toast('Remessa gerada. Envie o arquivo no internet banking da empresa para autorizar o pagamento.'); closeModal();
        };
      },
    });
  }
  window.nxTelaPagamento = telaPagamento;
  window.nxAcoesFolha = window.nxAcoesFolha || [];
  window.nxAcoesFolha.unshift({ id: 'nx-pag', nome: 'Arquivos de pagamento (CNAB e PIX)', icone: 'banco', fn: (comp) => telaPagamento(comp) });

  // botões novos na folha fechada
  const vfm = vFolhaMensal;
  vFolhaMensal = function (a, e) {
    const r = vfm.apply(this, arguments);
    try {
      const comp = S.folhaComp, f = S.data.folhas.find((f) => !f.tipo && f.comp === comp);
      if (!f || !f.fechada) return r;
      const menu = $('.ma36-m', a) || $('#fo-acts', a); if (!menu) return r;
      (window.nxAcoesFolha || []).forEach((ac) => {
        if ($('#' + ac.id, a)) return;
        const b = document.createElement('button'); b.type = 'button'; b.id = ac.id; b.className = 'btn sec';
        b.innerHTML = `${nxIco(ac.icone, 16)} ${nxEsc(ac.nome)}`; b.onclick = () => ac.fn(comp); menu.appendChild(b);
      });
    } catch (err) { console.warn('[NEXUM pagamentos]', err); }
    return r;
  };
})();
