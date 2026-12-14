/* Item 12: avisos automáticos por WhatsApp (ponto esquecido, holerite disponível, documento para assinar).
   Saem pelo programa NEXUM WhatsApp do CRM NEXUM, pelo servidor da NEXUM (rota /api/whats/avisar e a rotina
   de hora em hora). Tudo vem desligado; a empresa liga em Configurações > WhatsApp automático.
   O texto das mensagens fica no servidor: daqui só sai o pedido "avise sobre o holerite de tal mês". */
(function () {
  'use strict';
  if (typeof NX_ABAS === 'undefined') return;
  const cfg = () => Object.assign({ ligado: false, holerite: false, assinatura: false, esqueceu: false, esqueceuMin: 60 }, nxCfg().whats || {});
  const pode = () => typeof podeEditar === 'function' && podeEditar() && typeof can === 'function' && can('admin', 'rh');
  const tid = () => (typeof FB !== 'undefined' && FB.tid) || (S.tenant && S.tenant.id) || '';
  const online = () => typeof FB_ON !== 'undefined' && FB_ON && !(S.tenant && S.tenant.demo) && !/#demo/.test(location.hash);
  const telOk = (t) => { const d = String(t || '').replace(/\D/g, ''); return d.length === 10 || d.length === 11 || (d.length >= 12 && d.startsWith('55')); };
  const EXEMPLOS = {
    holerite: 'Olá, Ana! Seu holerite de novembro de 2026 já está no Portal do Colaborador da {empresa}. Para ver: (link do portal)',
    assinatura: 'Olá, Ana! A {empresa} enviou um documento para você assinar no Portal do Colaborador: (link do portal)',
    esqueceu: 'Olá, Ana! Ainda não aparece a sua entrada de hoje no ponto da {empresa}. Se você já começou, registre pelo Portal: (link do portal)',
  };

  async function avisar(corpo, rotulo) {
    const k = cfg();
    if (!k.ligado || !k[corpo.tipo] || !online()) return;
    try {
      const r = await nxApi('/api/whats/avisar', Object.assign({ tid: tid() }, corpo), { tempo: 60000 });
      if (r.desligado) return;
      const partes = [`${r.enviados} aviso(s) de ${rotulo} na fila do WhatsApp`];
      if (r.semTelefone) partes.push(`${r.semTelefone} sem celular no cadastro`);
      toast(partes.join('; ') + '.');
      audit(`WhatsApp automático: ${r.enviados} aviso(s) de ${rotulo}`);
    } catch (e) {
      toast(e.status === 404 || !e.status ? 'Os avisos por WhatsApp não saíram: o servidor da NEXUM ainda não está pronto para eles.' : 'Os avisos por WhatsApp não saíram: ' + e.message, !0);
    }
  }
  window.nxWhatsAvisar = avisar;

  // holerite publicado no Portal
  if (typeof publicarHolerites === 'function') {
    const ph = publicarHolerites;
    publicarHolerites = function (f, publicar) {
      const r = ph.apply(this, arguments);
      try { if (publicar && f && f.comp) setTimeout(() => avisar({ tipo: 'holerite', comp: f.comp }, 'holerite'), 2500); } catch (e) { console.warn('[NEXUM whats]', e); }
      return r;
    };
  }
  // documento enviado para assinar: compara os pendentes antes e depois de salvar
  let conhecidos = null;
  const pendentes = () => new Set((S.data.docs || []).filter((d) => d.requer && d.status === 'pendente').map((d) => d.id));
  if (typeof save === 'function') {
    const sv = save;
    save = function (col) {
      const r = sv.apply(this, arguments);
      try {
        if (col === 'docs' && S.data && S.data.docs) {
          const agora = pendentes();
          if (conhecidos) {
            const novos = [...agora].filter((id) => !conhecidos.has(id));
            if (novos.length) setTimeout(() => avisar({ tipo: 'assinatura', docIds: novos }, 'documento para assinar'), 2500);
          }
          conhecidos = agora;
        }
      } catch (e) { console.warn('[NEXUM whats]', e); }
      return r;
    };
  }
  const t0 = setInterval(() => { if (typeof S !== 'undefined' && S.data && S.data.docs) { if (!conhecidos) conhecidos = pendentes(); clearInterval(t0); } }, 500);

  NX_ABAS.push({
    id: 'whats', nome: 'WhatsApp automático',
    render(o) {
      const k = cfg(), ed = pode(), emp = nxEsc(((S.data.config || {}).empresa || {}).nome || 'sua empresa');
      const lista = S.data.colab.filter((c) => c.status !== 'desligado').sort((a, b) => a.nome.localeCompare(b.nome));
      const ex = (t) => `<div class="hint" style="margin:4px 0 0 26px;padding:8px 10px;background:var(--bg2,#f3f6fb);border-radius:8px">${nxEsc(EXEMPLOS[t]).replace('{empresa}', emp)}</div>`;
      const linha = (c) => `<tr><td>${nxEsc(c.nome)}</td><td>${telOk(c.telefone) ? nxEsc(c.telefone) : '<span style="color:var(--warn,#b45309)">Sem celular no cadastro</span>'}</td><td>${c.portal && c.portal.ativo ? 'Sim' : '<span class="hint">Sem acesso</span>'}</td>
        <td><label class="chk" style="margin:0"><input type="checkbox" data-nxwa="${c.id}" ${c.whatsAvisos === false ? '' : 'checked'} ${ed ? '' : 'disabled'}> Recebe</label></td></tr>`;
      o.innerHTML = `<section class="panel"><h2>${nxIco('whats')} WhatsApp automático</h2>
        <p class="hint" style="margin-top:0">Os avisos saem pelo programa NEXUM WhatsApp, o mesmo do CRM NEXUM, para o celular do cadastro do funcionário. Vêm desligados. Depende do servidor da NEXUM no ar.</p>
        <label class="chk"><input type="checkbox" id="nx-wa-on" ${k.ligado ? 'checked' : ''} ${ed ? '' : 'disabled'}> Ligar os avisos por WhatsApp desta empresa</label>
        <div id="nx-wa-op" style="margin:14px 0 0;${k.ligado ? '' : 'opacity:.55'}">
          <label class="chk"><input type="checkbox" id="nx-wa-es" ${k.esqueceu ? 'checked' : ''} ${ed ? '' : 'disabled'}> Ponto esquecido: avisar quem não registrou a entrada <input class="inp" type="number" min="30" max="240" step="15" id="nx-wa-min" value="${+k.esqueceuMin || 60}" style="width:76px;display:inline-block" ${ed ? '' : 'disabled'}> minutos depois do horário da escala</label>${ex('esqueceu')}
          <p class="hint" style="margin:6px 0 12px 26px">Não avisa em domingo ou feriado nacional sem escala, nem quem está de férias, afastado ou com atestado lançado. Uma vez por dia, no máximo.</p>
          <label class="chk"><input type="checkbox" id="nx-wa-ho" ${k.holerite ? 'checked' : ''} ${ed ? '' : 'disabled'}> Holerite disponível: avisar quando você publicar os holerites no Portal</label>${ex('holerite')}
          <label class="chk" style="margin-top:12px"><input type="checkbox" id="nx-wa-as" ${k.assinatura ? 'checked' : ''} ${ed ? '' : 'disabled'}> Documento para assinar: avisar quando você mandar um documento pelo Portal</label>${ex('assinatura')}
        </div>
        ${ed ? '<div class="row" style="margin-top:16px"><button class="btn" id="nx-wa-salvar">Salvar</button></div>' : ''}</section>
        <section class="panel"><h2>Quem recebe</h2>
        <p class="hint" style="margin-top:0">Desmarque quem pediu para não receber mensagens. Quem não tem celular no cadastro ou acesso ao Portal não recebe.</p>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Colaborador</th><th>Celular</th><th>Portal</th><th></th></tr></thead><tbody>${lista.map(linha).join('') || '<tr><td colspan="4" class="hint">Nenhum colaborador ativo.</td></tr>'}</tbody></table></div></section>`;
      const on = o.querySelector('#nx-wa-on'); if (on) on.onchange = () => { o.querySelector('#nx-wa-op').style.opacity = on.checked ? '' : '.55'; };
      o.querySelectorAll('[data-nxwa]').forEach((i) => i.onchange = () => {
        const c = colabById(i.dataset.nxwa); if (!c) return;
        if (i.checked) delete c.whatsAvisos; else c.whatsAvisos = false;
        save('colab'); audit(`WhatsApp automático: ${c.nome} ${i.checked ? 'volta a receber' : 'não recebe mais'} avisos`);
      });
      const bs = o.querySelector('#nx-wa-salvar');
      if (bs) bs.onclick = () => {
        const novo = { ligado: on.checked, esqueceu: o.querySelector('#nx-wa-es').checked, holerite: o.querySelector('#nx-wa-ho').checked, assinatura: o.querySelector('#nx-wa-as').checked, esqueceuMin: Math.max(30, Math.min(240, +o.querySelector('#nx-wa-min').value || 60)) };
        nxCfgSalvar({ whats: novo });
        audit(`WhatsApp automático ${novo.ligado ? 'ligado' : 'desligado'} (ponto esquecido ${novo.esqueceu ? 'sim' : 'não'}, holerite ${novo.holerite ? 'sim' : 'não'}, assinatura ${novo.assinatura ? 'sim' : 'não'})`);
        toast(novo.ligado ? 'Salvo. Os avisos marcados passam a sair pelo WhatsApp.' : 'Salvo. Nenhum aviso automático sai.');
      };
    },
  });
})();
