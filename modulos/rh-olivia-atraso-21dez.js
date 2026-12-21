/* OLIVIA do NEXUM RH: regra certa da mensalidade em atraso (21/12/2026).
   Antes ela dizia "do 6º ao 15º dia só leitura, a partir do 16º bloqueia" e mandava abrir Configurações > Plano, que não abre
   durante o bloqueio. Agora ela segue a cláusula 8 do contrato (bloqueio no 7º dia, só ponto, suporte e pagamento continuam),
   com o número de dias configurado no Painel do Dono (Régua de cobrança > Dias para bloquear, lido por rh-bloqueio-7dias-21dez.js),
   e sabe a situação da empresa agora (dias de atraso, data do bloqueio ou bloqueada).
   Para voltar: tirar a linha <script src="modulos/rh-olivia-atraso-21dez.js"> do index.html (e de src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof supSistema !== 'function') return;
  var W = window;
  function regraAtraso() {
    var B = W.__nxBloq7, n = (B && B.cfg && +B.cfg.dias) || 7;
    return 'Mensalidade em atraso (regra atual, cláusula 8 do contrato; não existe fase de "somente leitura"): ' +
      'do 1º ao ' + (n - 1) + 'º dia de atraso o NEXUM RH funciona normalmente, com um aviso no topo das telas e o link Pagar agora. ' +
      'A partir do ' + n + 'º dia de atraso, o NEXUM RH e o Portal do Colaborador ficam bloqueados para todos os perfis até o pagamento. ' +
      'Durante o bloqueio continuam funcionando só: o registro de ponto dos funcionários (app NEXUM Ponto e Meu ponto do Portal), este suporte (OLIVIA e atendimento) e o pagamento. ' +
      'A tela de bloqueio mostra o valor, o vencimento e os dias de atraso, e tem os botões Pagar agora, Abrir o NEXUM PAY, Falar com o suporte, Baixar os dados da empresa (só o administrador) e Sair. ' +
      'Só o administrador da empresa vê o valor e paga; os outros perfis devem avisar o administrador. ' +
      'Durante o bloqueio, Configurações > Plano não abre: para pagar, use Pagar agora na tela de bloqueio ou o app NEXUM PAY. ' +
      'Depois do pagamento o acesso volta sozinho: PIX e cartão são confirmados em poucos minutos e boleto em até 3 dias úteis; a tela confere a cada minuto e tem o botão Conferir agora. ' +
      'A partir do 31º dia de atraso o registro de ponto também fica bloqueado. Depois de 90 dias de bloqueio sem pagamento, o contrato é encerrado, com aviso de pelo menos 15 dias antes. ' +
      'Os valores em atraso podem ter multa de 2% e juros de 1% ao mês. Para negociar ou se o pagamento já foi feito e o sistema não liberou, o caso é do atendente.';
  }
  function situacaoAgora() {
    try {
      var B = W.__nxBloq7, s = B && B.situacao && B.situacao();
      if (!s) return '';
      var br = function (iso) { return iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; };
      if (s.bloqueia) return '\nSituação da mensalidade desta empresa agora: vencida em ' + br(s.venc) + ', ' + s.dias + ' dias de atraso, NEXUM RH BLOQUEADO (o usuário está vendo a tela de bloqueio).';
      if (s.dias >= 1) return '\nSituação da mensalidade desta empresa agora: vencida em ' + br(s.venc) + ', ' + s.dias + ' dia' + (s.dias === 1 ? '' : 's') + ' de atraso; o NEXUM RH bloqueia em ' + br(s.bloqueioEm) + ' se não for pago.';
      return '\nSituação da mensalidade desta empresa agora: em dia.';
    } catch (e) { return ''; }
  }
  var _sistema = supSistema;
  supSistema = function () {
    var t = String(_sistema.apply(this, arguments));
    var nova = regraAtraso();
    var r = t.replace(/Sem pagamento: até o 5º dia[^\n]*?backup\./, nova);
    if (r === t) r = t + '\n' + nova;
    return r + situacaoAgora();
  };
  try { if (typeof SUP_ASS !== 'undefined' && SUP_ASS.plano) SUP_ASS.plano.c = 'planos, mensalidade, vencimento, atraso e bloqueio por falta de pagamento, NEXUM PAY, Indique e ganhe'; } catch (e) { }

})();
