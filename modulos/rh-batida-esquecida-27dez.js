/* NEXUM RH: aviso de batida esquecida no celular (27/12/2026).
   Configurações > Batida esquecida: a empresa liga ou desliga o aviso e escolhe a tolerância.
   Quem manda o aviso é o servidor da NEXUM (rotina de hora em hora, versão BE-27-dez): avisa pela notificação do Portal
   quem bateu a entrada e não registrou a saída depois do fim da escala, ou não registrou a volta do intervalo.
   O aviso só lembra: nunca registra batida. Grava config.nx.batida = { desligado, min }. Vem ligado, 30 minutos.
   Voltar: tirar a linha deste arquivo do index.html e do src/rh/index.modelo.html (o servidor continua avisando com o padrão). */
(function () {
  'use strict';
  if (typeof NX_ABAS === 'undefined' || typeof nxCfg !== 'function') return;
  const cfg = () => Object.assign({ desligado: false, min: 30 }, nxCfg().batida || {});
  const pode = () => typeof podeEditar === 'function' && podeEditar() && typeof can === 'function' && can('admin', 'rh');
  const E = (s) => (typeof nxEsc === 'function' ? nxEsc(s) : String(s == null ? '' : s));
  const ico = (n) => (typeof nxIco === 'function' ? nxIco(n) : '');
  const caixa = (t, c) => `<div style="margin:6px 0 0 26px;padding:10px 12px;background:var(--bg2,#f3f6fb);border-radius:10px;max-width:560px"><b style="display:block;font-size:13.5px">${E(t)}</b><span class="hint" style="margin:0">${E(c)}</span></div>`;

  NX_ABAS.push({
    id: 'batida', nome: 'Batida esquecida',
    render(o) {
      const k = cfg(), ed = pode(), min = Math.max(10, Math.min(180, +k.min || 30));
      o.innerHTML = `<section class="panel"><h2>${ico('relogio')} Aviso de batida esquecida</h2>
        <p class="hint" style="margin-top:0">Avisa no celular do funcionário quando a saída ou a volta do intervalo não foi registrada. O aviso só lembra: a batida continua sendo feita pela pessoa, no Portal ou no celular de ponto da loja.</p>
        <label class="chk"><input type="checkbox" id="be-on" ${k.desligado === true ? '' : 'checked'} ${ed ? '' : 'disabled'}> Avisar no celular quem esquecer de registrar a saída ou a volta do intervalo</label>
        <div id="be-op" style="margin:12px 0 0;${k.desligado === true ? 'opacity:.55' : ''}">
          <label class="chk" style="cursor:default">Avisar <input class="inp" type="number" min="10" max="180" step="5" id="be-min" value="${min}" style="width:76px;display:inline-block" ${ed ? '' : 'disabled'}> minutos depois do fim da escala ou do fim do intervalo</label>
          <p class="hint" style="margin:10px 0 4px">Exemplos do que chega no celular:</p>
          ${caixa('Você não registrou a saída de hoje', 'Sua escala terminava às 18:00. Se ainda está trabalhando, registre ao sair. Se já saiu, peça o ajuste no Portal com o horário certo.')}
          ${caixa('Você não registrou a volta do intervalo', 'Você saiu para o intervalo às 12:02. Se já voltou, peça o ajuste no Portal com o horário certo. Se já encerrou o dia, desconsidere.')}
          <ul class="hint" style="margin:12px 0 0 6px;padding-left:18px;line-height:1.6">
            <li>Chega para quem ativou as notificações no Portal e deixou os Lembretes de ponto ligados no Perfil.</li>
            <li>Usa a escala do dia de cada pessoa, com as exceções que você lança na Escala do mês. Em dia de folga ou feriado trabalhado, conta a jornada normal a partir da entrada.</li>
            <li>Uma vez por dia para cada tipo de aviso. Não avisa quem tem atestado ou declaração de horas lançados no dia, nem desligados e afastados.</li>
          </ul>
        </div>
        ${ed ? '<div class="row" style="margin-top:16px"><button class="btn" id="be-salvar">Salvar</button></div>' : ''}</section>`;
      const on = o.querySelector('#be-on');
      if (on) on.onchange = () => { o.querySelector('#be-op').style.opacity = on.checked ? '' : '.55'; };
      const bs = o.querySelector('#be-salvar');
      if (bs) bs.onclick = () => {
        const novo = { desligado: !on.checked, min: Math.max(10, Math.min(180, Math.round(+o.querySelector('#be-min').value || 30))) };
        nxCfgSalvar({ batida: novo });
        if (typeof audit === 'function') audit(`Aviso de batida esquecida ${novo.desligado ? 'desligado' : 'ligado, ' + novo.min + ' minutos de tolerância'}`);
        if (typeof toast === 'function') toast(novo.desligado ? 'Salvo. O aviso de batida esquecida não sai mais.' : `Salvo. O aviso sai ${novo.min} minutos depois do horário.`);
      };
    },
  });
})();
