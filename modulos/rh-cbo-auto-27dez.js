/* NEXUM RH · CBO automático pelo cargo (27/12/2026)
   Pedido dela: no cadastro do funcionário, ao escrever o cargo, o sistema tem que colocar o CBO.
   O que faz, só na janela Cadastrar/Editar colaborador (#f-cargo e #f-cbo):
   - ao escrever o cargo, procura o CBO: primeiro em outro funcionário da empresa com o mesmo cargo
     e CBO já preenchido; depois na lista abaixo (CBO 2002, títulos conferidos);
   - se o campo CBO está vazio (ou foi o próprio sistema que preencheu), preenche sozinho e mostra
     o título oficial embaixo para conferir;
   - se a pessoa já digitou um CBO diferente, não troca: só mostra a sugestão com o botão Usar;
   - na conclusão da admissão o cadastro abre com o cargo já escrito: o CBO entra na hora.
   Não grava nada sozinho: o CBO vai para o banco só quando a pessoa clica em Salvar/Cadastrar.
   Voltar: tirar a linha <script src="modulos/rh-cbo-auto-27dez.js"> do index.html e do src/rh/index.modelo.html. */
(function () {
  'use strict';

  // [código, título oficial, padrões no cargo já sem acento e em minúsculas]. Ordem importa: o mais específico antes.
  const LISTA = [
    ['142320', 'Gerente de vendas', [/\bgerente (geral |regional |distrital |nacional )?(de |da |do )?(area de )?vendas\b/, /\bgerente regional\b/]],
    ['142305', 'Gerente comercial', [/\bgerente comercial\b/, /\bencarregado de supermercado\b/]],
    ['142205', 'Gerente de recursos humanos', [/\bgerente (de |do )?(rh|recursos humanos|pessoal|departamento pessoal|dp)\b/]],
    ['142115', 'Gerente financeiro', [/\bgerente (financeir[oa]|de financas|de administracao financeira)\b/]],
    ['142105', 'Gerente administrativo', [/\bgerente administrativ[oa]\b/]],
    ['252210', 'Contador', [/^contador[a]?$/, /\b(analista contabil|analista de contabilidade|contabilista)\b/]],
    ['141415', 'Gerente de loja e supermercado', [/^(sub ?)?gerente( geral)?( (de|da|do) (loja|filial|unidade|varejo|supermercado|mercado|posto de venda))?$/, /\bsubgerente\b/, /\bgerente de (loja|filial|varejo|supermercado)\b/]],
    ['121010', 'Diretor geral de empresa e organizações (exceto de interesse público)', [/^diretor[a]?( geral| executivo| executiva| presidente)?$/]],

    ['520110', 'Supervisor de vendas comercial', [/\b(supervisor|supervisora|coordenador|coordenadora|encarregado|encarregada|lider) (de |da )?(vendas|comercial|loja)\b/, /^supervisor[a]?$/, /\bsupervisor[a]? de vendas\b/]],
    ['354125', 'Assistente de vendas', [/\b(assistente|auxiliar) de vendas\b/]],
    ['521105', 'Vendedor em comércio atacadista', [/\bvendedor[a]? .*atacad/]],
    ['524105', 'Vendedor em domicílio', [/\bvendedor[a]? (porta a porta|em domicilio|de consorcio|de servicos|por catalogo|de plano de saude)\b/]],
    ['521110', 'Vendedor de comércio varejista', [/^vendedor[a]?\b(?! (externo|externa|pracista|tecnico|tecnica|viajante))/, /\bconsultor[a]? de vendas\b/, /\boperador[a]? de vendas\b/, /\bvendedor[a]? interno\b/]],
    ['521115', 'Promotor de vendas', [/^promotor[a]?( de vendas| de merchandising| de produtos)?$/]],
    ['521125', 'Repositor de mercadorias', [/\brepositor/]],
    ['521130', 'Atendente de farmácia - balconista', [/\b(atendente|balconista) de farmacia\b/]],
    ['521135', 'Frentista', [/\bfrentista\b/]],
    ['513435', 'Atendente de lanchonete', [/\blanchonete\b/, /\bchapista\b/, /\b(atendente|auxiliar|ajudante) de bar\b/, /\bcafeteir/, /\bcantineir/]],
    ['521140', 'Atendente de lojas e mercados', [/^atendente( de loja| de lojas| de balcao| comercial| de padaria)?$/, /\bbalconista\b/, /\bauxiliar de loja\b/, /\batendente (de loja|de balcao|de padaria|balconista)\b/]],
    ['421125', 'Operador de caixa', [/\boperador[a]? de caixa\b/, /^caixa( de loja| no comercio)?$/, /\bfiscal de caixa\b/]],

    ['411010', 'Assistente administrativo', [/\bassistente (administrativ[oa]|de escritorio|de compras)\b/, /\bagente administrativ[oa]\b/]],
    ['411005', 'Auxiliar de escritório', [/\bauxiliar (administrativ[oa]|de escritorio|de compras)\b/, /\bescriturari[oa]\b/]],
    ['422105', 'Recepcionista, em geral', [/\brecepcionista\b/]],
    ['422310', 'Operador de telemarketing ativo e receptivo', [/\btelemarketing\b/, /\bteleatendimento\b/, /\boperador[a]? de atendimento telefonico\b/]],
    ['413105', 'Analista de folha de pagamento', [/\b(analista|calculista) de folha( de pagamento)?\b/]],
    ['413110', 'Auxiliar de contabilidade', [/\bauxiliar (contabil|de contabilidade|financeir[oa]|de contas a (pagar|receber)|de custos|de escrituracao fiscal)\b/]],
    ['252405', 'Analista de recursos humanos', [/\banalista de (rh|recursos humanos)\b/]],
    ['252525', 'Analista de crédito (instituições financeiras)', [/\banalista de credito\b/]],
    ['252105', 'Administrador', [/^administrador[a]?$/]],

    ['414125', 'Estoquista', [/\bestoquista\b/, /\b(auxiliar|encarregado|encarregada|controlador|controladora) de estoque\b/]],
    ['414105', 'Almoxarife', [/\balmoxarif/, /\b(auxiliar|controlador) de almoxarifado\b/]],
    ['414140', 'Auxiliar de logística', [/\bauxiliar (operacional )?de logistica\b/]],
    ['784105', 'Embalador, a mão', [/\bembalador/, /\bempacotador/, /\bembrulhador/, /\bensacador/]],
    ['519110', 'Motofretista', [/\bmotoboy\b/, /\bmotofretista\b/, /\bmotoqueir/, /\bentregador[a]? (de|com) moto\b/]],
    ['782510', 'Motorista de caminhão (rotas regionais e internacionais)', [/\bmotorista de caminhao\b/, /\bcaminhoneir/]],
    ['782310', 'Motorista de furgão ou veículo similar', [/\bmotorista (de )?(furgao|van|kombi|entrega|entregas|entregador|utilitario)\b/]],
    ['782305', 'Motorista de carro de passeio', [/\bmotorista (particular|de carro|de automove(l|is)|executivo)\b/, /\bchofer\b/]],

    ['514320', 'Faxineiro', [/\bfaxineir/, /\b(auxiliar|servente) de limpeza\b/, /\bauxiliar de servicos gerais\b/, /^servicos gerais$/]],
    ['517410', 'Porteiro de edifícios', [/\bporteir/, /\bguariteir/]],
    ['517330', 'Vigilante', [/\bvigilante\b/]],
    ['517420', 'Vigia', [/^vigia\b/]],
    ['513405', 'Garçom', [/\bgarcom\b/, /\bgarconete\b/]],
    ['513505', 'Auxiliar nos serviços de alimentação', [/\b(auxiliar|ajudante) de (cozinha|padeiro|confeiteiro|pizzaiolo)\b/, /\blavador[a]? de pratos\b/, /\bsalgadeir/]],
    ['513205', 'Cozinheiro geral', [/\bcozinheir/]],
    ['848305', 'Padeiro', [/^padeir/]],

    ['322205', 'Técnico de enfermagem', [/\btecnic[oa] (de|em) enfermagem\b/]],
    ['322230', 'Auxiliar de enfermagem', [/\bauxiliar de enfermagem\b/]],
    ['223505', 'Enfermeiro', [/^enfermeir/]],

    ['731320', 'Instalador-reparador de linhas e aparelhos de telecomunicações', [/\btecnic[oa] (de |em )?(manutencao de )?(celular|celulares|telefone|telefones|telefonia|smartphone|smartphones)\b/, /\breparador[a]? de (celular|celulares|telefone|telefones)\b/, /\bassistencia tecnica de celular/]],
    ['313220', 'Técnico em manutenção de equipamentos de informática', [/\btecnic[oa] (de |em )?(manutencao de )?(informatica|computador|computadores|equipamentos de informatica)\b/]],
    ['317210', 'Técnico de suporte ao usuário de tecnologia da informação', [/\bsuporte (tecnico|de ti|de informatica)\b/, /\bhelp ?desk\b/, /\bservice desk\b/]],
    ['212405', 'Analista de desenvolvimento de sistemas', [/\banalista de (sistemas|desenvolvimento)\b/, /\bdesenvolvedor[a]?\b/]],
    ['317110', 'Desenvolvedor de sistemas de tecnologia da informação (técnico)', [/\bprogramador[a]?\b/]],
    ['951105', 'Eletricista de manutenção eletroeletrônica', [/\beletricista\b/]]
  ];

  const so = (v) => String(v || '').replace(/\D/g, '');
  const fmt = (d) => (d = so(d)).length === 6 ? d.slice(0, 4) + '-' + d.slice(4) : d;
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/\(?\s*\b(a|o)\s*\)?$/, '').trim();
  const tituloDe = (cod) => { const e = LISTA.find((x) => x[0] === so(cod)); return e ? e[1] : ''; };
  const escH = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function daLista(cargo) {
    const c = norm(cargo);
    if (!c) return null;
    for (const [cod, tit, res] of LISTA) if (res.some((r) => r.test(c))) return { cod, tit, fonte: 'lista' };
    return null;
  }

  function daEmpresa(cargo, idAtual) {
    const c = norm(cargo);
    if (!c) return null;
    let lista = [];
    try { lista = (typeof S !== 'undefined' && S && S.data && S.data.colab) || []; } catch (e) { lista = []; }
    const cont = {};
    lista.forEach((p) => {
      if (!p || p.id === idAtual || norm(p.cargo) !== c) return;
      const d = so(p.cbo);
      if (d.length === 6) cont[d] = (cont[d] || 0) + 1;
    });
    const melhor = Object.entries(cont).sort((a, b) => b[1] - a[1])[0];
    return melhor ? { cod: melhor[0], tit: tituloDe(melhor[0]), fonte: 'empresa' } : null;
  }

  function achar(cargo, idAtual) { return daEmpresa(cargo, idAtual) || daLista(cargo); }

  function ligar(raiz, idAtual) {
    const cargo = raiz.querySelector('#f-cargo'), cbo = raiz.querySelector('#f-cbo');
    if (!cargo || !cbo || cbo.dataset.cboAuto) return;
    cbo.dataset.cboAuto = '1';
    cbo.setAttribute('inputmode', 'numeric');
    cbo.setAttribute('maxlength', '7');
    cbo.setAttribute('placeholder', 'Preenchido pelo cargo');
    const fld = cbo.closest('.fld') || cbo.parentNode;
    const dica = document.createElement('span');
    dica.className = 'hint';
    dica.id = 'f-cbo-dica';
    dica.setAttribute('aria-live', 'polite');
    fld.appendChild(dica);

    let auto = !so(cbo.value);
    let ultimo = '';

    function mostrar() {
      const r = achar(cargo.value, idAtual);
      const atual = so(cbo.value);
      if (!(r && !auto && atual !== r.cod && cargo.value.trim())) delete dica.dataset.sug;
      if (!cargo.value.trim()) { if (auto) cbo.value = ''; dica.innerHTML = ''; return; }
      if (!r) {
        if (auto && ultimo) cbo.value = '';
        ultimo = '';
        dica.textContent = so(cbo.value) ? '' : 'Não encontramos o CBO deste cargo. Digite o código de 6 números.';
        return;
      }
      const origem = r.fonte === 'empresa' ? ' (o mesmo já usado neste cargo na empresa)' : '';
      if (auto) {
        cbo.value = fmt(r.cod);
        ultimo = r.cod;
        dica.textContent = `CBO ${fmt(r.cod)}${r.tit ? ' · ' + r.tit : ''}${origem}. Confira se descreve a função.`;
      } else if (atual !== r.cod) {
        if (dica.dataset.sug === r.cod + '|' + atual && dica.querySelector('#f-cbo-usar')) return;
        dica.dataset.sug = r.cod + '|' + atual;
        dica.innerHTML = `Sugestão para este cargo: <b>${fmt(r.cod)}</b>${r.tit ? ' · ' + escH(r.tit) : ''}${escH(origem)} <button type="button" class="btn ghost sm" id="f-cbo-usar">Usar</button>`;
        const b = dica.querySelector('#f-cbo-usar');
        if (b) {
          b.onmousedown = (e) => e.preventDefault();
          b.onclick = () => { auto = true; mostrar(); cbo.dispatchEvent(new Event('change', { bubbles: true })); };
        }
        return;
      } else {
        const t = tituloDe(atual);
        dica.textContent = t ? `CBO ${fmt(atual)} · ${t}` : '';
      }
    }

    let tm = null;
    cargo.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(mostrar, 250); });
    cargo.addEventListener('change', mostrar);
    cargo.addEventListener('blur', mostrar);
    cbo.addEventListener('input', () => {
      const d = so(cbo.value);
      if (d.length > 6) cbo.value = fmt(d.slice(0, 6));
      auto = !d;
      if (!d) { ultimo = ''; mostrar(); return; }
      const t = tituloDe(d);
      dica.textContent = d.length === 6 ? (t ? `CBO ${fmt(d)} · ${t}` : '') : 'O CBO tem 6 números.';
    });
    cbo.addEventListener('blur', () => { const d = so(cbo.value); if (d.length === 6) cbo.value = fmt(d); });
    mostrar();
  }

  function procurar(idAtual) {
    const m = document.querySelector('#modal-root #f-colab');
    if (m) ligar(m, idAtual);
  }

  if (typeof formColab === 'function') {
    const orig = formColab;
    // eslint-disable-next-line no-global-assign
    formColab = function (id) {
      const r = orig.apply(this, arguments);
      try { procurar(id); } catch (e) { self.__eng && __eng(e); }
      setTimeout(() => { try { procurar(id); } catch (e) { self.__eng && __eng(e); } }, 60);
      return r;
    };
  }
  // reserva: se outro módulo abrir o cadastro por outro caminho
  try {
    const raiz = document.getElementById('modal-root');
    if (raiz && 'MutationObserver' in window) new MutationObserver(() => { const f = raiz.querySelector('#f-colab'); if (f && !raiz.querySelector('#f-cbo[data-cbo-auto]')) ligar(f, null); }).observe(raiz, { childList: true, subtree: true });
  } catch (e) { self.__eng && __eng(e); }

  window.NX_CBO = { achar, daLista, daEmpresa, norm, LISTA };
})();
