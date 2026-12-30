/* Chat da assistente virtual (OLIVIA no NEXUM RH e no Portal do Colaborador, OLY no Recrutamento), 30/12/2026.
   Pedido dela: o bloco grande de botões embaixo de cada resposta empurrava a resposta para cima e atrapalhava a leitura.
   1) Sai o botão "Quero uma resposta mais completa" (em todos os lugares do chat).
   2) Depois de uma resposta, aparece só "Essa resposta ajudou?" (Ajudou / Não ajudou). As perguntas sugeridas,
      o menu de assuntos e "Meus atendimentos" ficam guardados e só aparecem se a pessoa tocar em "Não ajudou".
      Depois do "Ajudou", aparece só a nota de 1 a 5. Quando não há pergunta na tela (boas-vindas, assunto escolhido
      no menu, depois da nota), o chat continua mostrando as opções como antes. O ícone de menu do topo continua.
   3) Quando chega uma resposta nova, o chat para no começo dela (e não no fim dos botões), para ler do início.
      Se a pessoa rolou a conversa, uma atualização do atendimento não a joga mais para o fim.
   Não muda protocolo, avaliação, chamada de uma pessoa do RH/atendente nem nada salvo.
   Para voltar ao jeito anterior: tirar a linha <script src="...chat-enxuto-30dez.js"> da página. */
(function () {
  'use strict';
  var D = document;

  function sobre(el, c) { return c.scrollTop + (el.getBoundingClientRect().top - c.getBoundingClientRect().top); }

  function ligar(cfg) {
    var base = cfg.get();
    if (typeof base !== 'function') return false;
    var antes = { chave: '', top: 0, ultimo: '', aberto: false };

    // Está "depois do Não ajudou" até a pessoa escrever algo novo ou chegar outra resposta.
    function depoisDoNao(o) {
      var ms = o.msgs || [], i = -1;
      for (var k = ms.length - 1; k >= 0; k--) if (ms[k].fb === 'nao') { i = k; break; }
      if (i < 0) return false;
      for (var j = i + 1; j < ms.length; j++) if (!ms[j].fb && !ms[j].fbq) return false;
      return true;
    }

    cfg.set(function () {
      var p = D.getElementById('sup-p'), c0 = p && p.querySelector('.sp-c'), topAntes = c0 ? c0.scrollTop : 0;
      var r = base.apply(this, arguments);
      try {
        p = D.getElementById('sup-p'); if (!p) return r;
        p.querySelectorAll('[' + cfg.attr + '="completa"]').forEach(function (x) { x.remove(); });
        var c = p.querySelector('.sp-c'), o = cfg.doc();
        if (!c || !o || cfg.lista()) { antes.chave = ''; return r; }
        var ms = o.msgs || [], ult = ms[ms.length - 1] || {}, ops = c.querySelector('.sp-ops');
        var etapa = cfg.etapa(o), pergunta = etapa === 'pergunta' || etapa === 'nota', nao = depoisDoNao(o) || etapa === 'motivo';
        // menu aberto antes de uma resposta nova fecha: depois da resposta, ele só volta no "Não ajudou"
        if (pergunta && !nao && cfg.menu(o)) cfg.fechar();
        var aberto = nao || cfg.menu(o);

        // 2) só a pergunta "Essa resposta ajudou?" (ou a nota) enquanto ela estiver na tela
        if (ops && o.status === 'bot' && !aberto && pergunta) {
          var fb = ops.querySelector('.sp-fb');
          if (fb) Array.prototype.slice.call(ops.children).forEach(function (x) { if (x !== fb) x.remove(); });
        }

        // 3) rolagem: começo da resposta nova; sem novidade, fica onde a pessoa estava
        var id = String(ult.id || ult.em || '') + '|' + ms.length, dig = !!c.querySelector('.sp-dig');
        var chave = cfg.prot(o) + '|' + id + '|' + (dig ? 1 : 0) + '|' + (aberto ? 1 : 0) + '|' + etapa;
        var fundo = c.scrollHeight - c.clientHeight;
        if (antes.chave && chave === antes.chave) {
          c.scrollTop = Math.min(topAntes, fundo);
        } else if (!dig && antes.chave.split('|')[0] === String(cfg.prot(o)) && id !== antes.ultimo && ult.de === 'bot') {
          var bots = c.querySelectorAll('.sp-m.bot'), el = bots[bots.length - 1];
          if (el) c.scrollTop = Math.min(fundo, Math.max(0, sobre(el, c) - 8));
        } else if (!dig && aberto && !antes.aberto && ops && id === antes.ultimo) {
          c.scrollTop = Math.min(fundo, Math.max(0, sobre(ops, c) - 8));
        }
        antes.chave = chave; antes.ultimo = id; antes.aberto = aberto;
      } catch (e) { console.warn('[NEXUM chat enxuto]', e); }
      return r;
    });
    return true;
  }

  // NEXUM RH (suporte da OLIVIA para o cliente) e Recrutamento (OLY): supRender / SUP
  if (typeof SUP !== 'undefined' && typeof supRender === 'function' && typeof supFbEtapa === 'function') ligar({
    get: function () { return supRender; }, set: function (f) { supRender = f; }, attr: 'data-sp',
    doc: function () { return SUP.doc; },
    lista: function () { return SUP.tela === 'lista'; },
    menu: function (o) { return SUP.menu === o.protocolo; }, fechar: function () { SUP.menu = null; },
    etapa: function (o) { return supFbEtapa(o) || ''; },
    prot: function (o) { return o.protocolo; }
  });
  // Portal do Colaborador (Atendimento RH com a OLIVIA): atdRender / ATD
  if (typeof ATD !== 'undefined' && typeof atdRender === 'function' && typeof atdFbEtapa === 'function' && typeof atdDoc === 'function') ligar({
    get: function () { return atdRender; }, set: function (f) { atdRender = f; }, attr: 'data-at',
    doc: function () { return atdDoc(); },
    lista: function () { return ATD.tela === 'lista'; },
    menu: function (o) { return ATD.menu === o.id; }, fechar: function () { ATD.menu = null; },
    etapa: function (o) { return atdFbEtapa(o) || ''; },
    prot: function (o) { return o.id; }
  });
})();
