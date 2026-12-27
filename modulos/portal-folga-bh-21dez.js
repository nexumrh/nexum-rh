/* Portal do Colaborador: pedir um dia de folga com o saldo positivo do banco de horas (21/12).
   - Na aba Banco de horas, com 8 horas ou mais a seu favor (descontando o que já está em pedidos em análise),
     aparece "Pedir folga com o banco de horas": escolhe o dia de trabalho, vê quanto sai do banco e manda
     uma mensagem opcional.
   - O pedido vai ao RH como pedido de Folga (Caixa de entrada / Solicitações do NEXUM RH), marcado como
     "com o banco de horas". Aprovado: o dia vira folga na escala e o banco ganha o débito
     "Folga compensada em dd/mm". Recusado: nada muda no saldo, e o pedido aparece como recusado.
   - Quanto sai do banco: a jornada daquele dia na escala (padrão) ou 8h fixas, conforme a configuração
     folgaBH.debito ('jornada' ou '8h') que o RH escolhe na hora de aprovar.
   Nada aqui mexe no ponto, na biometria nem no cálculo do banco de horas.
   Voltar: tirar a linha deste arquivo no nexum_portal.html.
   27/12: textos dizem que o gestor (ou o RH) aprova, e Jornada > Escala ganha o atalho "Pedir folga". */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof G !== 'function' || typeof modal !== 'function' || typeof extratoBH !== 'function' || typeof vBH !== 'function') return;

  const MIN_PEDIR = 480;     // saldo mínimo para pedir: 8 horas
  const DIAS_A_FRENTE = 60;  // dias de trabalho oferecidos, a partir de amanhã
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const H = (m) => hm(m);
  const modo = () => (((P.cfg || {}).folgaBH || {}).debito === '8h' ? '8h' : 'jornada');
  const debito = (turno) => (modo() === '8h' ? MIN_PEDIR : turnoMin(turno));
  const ICO = {
    cal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-4px;margin-right:6px"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M9 15l2 2 4-4"/></svg>',
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>'
  };

  document.head.insertAdjacentHTML('beforeend', `<style>
    .fbh21{border-color:var(--pri,#1F5FE8)}
    .fbh21 .fbh21-top{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}
    .fbh21 .fbh21-top p{margin:4px 0 0;color:var(--mut,#6B7280);font-size:13.5px;line-height:1.5;max-width:560px}
    .fbh21-res{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}
    .fbh21-res div{background:#F5F8FF;border-radius:12px;padding:8px 10px}.fbh21-res span{display:block;font-size:12px;color:var(--mut,#6B7280)}.fbh21-res b{font-size:15px}
    .fbh21-al{display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border-radius:10px;font-size:13px;line-height:1.45;margin:8px 0}
    .fbh21-al svg{flex:none;margin-top:2px}.fbh21-al.bad{background:#FDECEC;color:#B42318}.fbh21-al.inf{background:#F5F8FF;color:#1F2A44}
    .fbh21-mini{font-size:13px;color:var(--mut,#6B7280);margin:0}#fbh-calc{margin-bottom:12px}
  </style>`);

  const meusPedidos = () => G('solic').filter((s) => s.colabId === me() && s.tipo === 'folga' && s.dados && s.dados.bh)
    .sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));

  function situacao() {
    const saldo = extratoBH(me(), G('ponto'), G('bh'), P.c, P.cfg).saldo;
    const pend = meusPedidos().filter((s) => s.status === 'pendente');
    const reservado = pend.reduce((t, s) => t + (+s.dados.min || 0), 0);
    return { saldo, reservado, disp: saldo - reservado, pend };
  }

  function diasPossiveis() {
    const usados = new Set(G('solic').filter((s) => s.colabId === me() && s.tipo === 'folga' && s.status === 'pendente').map((s) => (s.dados || {}).dia));
    const r = [];
    for (let i = 1; i <= DIAS_A_FRENTE; i++) {
      const d = addD(hoje(), i), t = turnoDia(P.c, d, P.cfg);
      if (t && !usados.has(iso(d))) r.push({ dia: iso(d), d, t, min: debito(t) });
    }
    return r;
  }

  function abrirPedido(alvo) {
    const st = situacao();
    if (st.disp < MIN_PEDIR) return toast(`Para pedir folga, o saldo livre precisa ser de 8h00 ou mais. Hoje está em ${H(st.disp)}.`, true);
    const dias = diasPossiveis();
    if (!dias.length) return toast(`Não há dias de trabalho nos próximos ${DIAS_A_FRENTE} dias para pedir.`, true);
    const prim = dias.find((x) => x.min <= st.disp) || dias[0];
    const rot = (x) => x.d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }) + ` · ${x.t.ent} às ${x.t.sai}`;
    modal('Pedir folga com o banco de horas', `
      <div class="fld"><label for="fbh-d">Dia da folga</label><select class="inp" id="fbh-d">${opts(dias.map((x) => [x.dia, rot(x)]), prim.dia)}</select></div>
      <div id="fbh-calc"></div>
      <div class="fld"><label for="fbh-m">Mensagem para o gestor (opcional)</label><input class="inp" id="fbh-m" maxlength="200" placeholder="Ex.: consulta médica, compromisso familiar"></div>
      <p class="hint" style="margin-bottom:0">O banco de horas compensa as horas a mais com folga, conforme o acordo de compensação da empresa (CLT, art. 59, §§ 2º e 5º). O dia só vira folga se o seu gestor ou o RH aprovar. Aprovado, a escala muda sozinha. Se recusarem, seu saldo fica como está.</p>`, {
      size: 'sm',
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="fbh-ok">Enviar pedido</button>',
      onMount: (m) => {
        const sel = $('#fbh-d', m), box = $('#fbh-calc', m), ok = $('#fbh-ok', m);
        const atual = () => dias.find((x) => x.dia === sel.value);
        const calc = () => {
          const x = atual(); if (!x) return;
          const depois = st.disp - x.min, falta = x.min > st.disp;
          box.innerHTML = `<div class="fbh21-res"><div><span>Saldo livre hoje</span><b>${H(st.disp)}</b></div><div><span>Sai do banco</span><b>${H(x.min)}</b></div><div><span>Fica depois</span><b>${H(depois)}</b></div></div>
            <p class="fbh21-mini">${modo() === '8h' ? 'A empresa desconta 8h00 por dia de folga.' : `É a sua jornada nesse dia (${x.t.ent} às ${x.t.sai}${x.t.int ? `, ${+x.t.int} min de intervalo` : ''}).`}${st.reservado ? ` Já tem ${H(st.reservado)} em pedidos em análise, por isso o saldo livre é menor que o saldo atual.` : ''}</p>
            ${falta ? `<div class="fbh21-al bad">${ICO.info}<span>Seu saldo livre não cobre as ${H(x.min)} desse dia. Escolha um dia com jornada menor ou espere juntar mais horas.</span></div>` : ''}`;
          ok.disabled = falta;
        };
        sel.onchange = calc; calc();
        ok.onclick = () => {
          const x = atual(); if (!x) return;
          const st2 = situacao();
          if (st2.disp < MIN_PEDIR || x.min > st2.disp) return toast('Seu saldo mudou e não cobre mais esse dia.', true);
          novaSolic('folga', { dia: x.dia, motivo: $('#fbh-m', m).value.trim().slice(0, 200), bh: true, min: x.min, saldo: st2.saldo, modo: modo() });
          closeModal(true);
          toast('Pedido enviado ao seu gestor. Você acompanha aqui no Banco de horas.');
          try { if (typeof badges === 'function') badges(); } catch (e) { self.__eng && __eng(e); }
          if (alvo && alvo.isConnected) vBH(alvo); else if (!alvo && typeof go === 'function') go(P.view);
        };
      }
    });
  }

  function painel(a) {
    const st = situacao(), ped = meusPedidos();
    const sec = document.createElement('section');
    sec.className = 'panel' + (st.disp >= MIN_PEDIR ? ' fbh21' : '');
    sec.id = 'fbh21';
    let topo = '';
    if (st.disp >= MIN_PEDIR) {
      topo = `<div class="fbh21-top"><div><h2 style="margin:0">Folga com o banco de horas</h2><p>Você tem ${H(st.disp)} livres a seu favor. Com 8 horas ou mais, pode pedir um dia de folga para compensar. O seu gestor ou o RH aprova, e a escala muda sozinha.</p></div><button class="btn" id="fbh21-pedir">${ICO.cal}Pedir folga</button></div>`;
    } else if (st.saldo > 0 || ped.length) {
      topo = `<h2 style="margin:0 0 4px">Folga com o banco de horas</h2><p class="fbh21-mini">Com 8 horas ou mais a seu favor, você pode pedir um dia de folga pelo banco de horas.${st.disp > 0 ? ` Faltam ${H(MIN_PEDIR - st.disp)}.` : ''}${st.reservado ? ` ${H(st.reservado)} já estão em pedidos em análise.` : ''}</p>`;
    } else return null;
    const lista = ped.length ? `<ul class="list" style="margin-top:12px">${ped.slice(0, 8).map((s) => {
      const o = s.dados || {};
      const det = s.status === 'pendente' ? 'A resposta aparece aqui.' : s.status === 'aprovada' ? `${H(+o.min || 0)} saíram do banco${s.resposta ? ' · RH: ' + E(s.resposta) : ''}` : `Seu saldo não mudou${s.resposta ? ' · RH: ' + E(s.resposta) : ''}`;
      return `<li><div class="t"><div>Folga em ${fd(o.dia)} · ${H(+o.min || 0)} do banco</div><div>Pedido em ${fdt(s.criadoEm)} · ${det}</div></div>${stPill(s.status)}</li>`;
    }).join('')}</ul>` : '';
    sec.innerHTML = topo + lista;
    const b = sec.querySelector('#fbh21-pedir'); if (b) b.onclick = () => abrirPedido(a);
    return sec;
  }

  const base = vBH;
  vBH = function (a) {
    const r = base.apply(this, arguments);
    try {
      const sec = painel(a);
      if (sec) {
        const p1 = a.querySelector('section.panel');
        if (p1 && p1.nextSibling) a.insertBefore(sec, p1.nextSibling); else a.appendChild(sec);
      }
    } catch (e) { self.__eng && __eng(e); }
    return r;
  };

  if (typeof resumoSolic === 'function') {
    const rs = resumoSolic;
    resumoSolic = function (s) {
      const r = rs.apply(this, arguments);
      try { if (s && s.tipo === 'folga' && s.dados && s.dados.bh) return `${r} · com o banco de horas (${H(+s.dados.min || 0)})`; } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }

  // 27/12: atalho em Jornada > Escala, para quem tem 8h ou mais livres no banco
  if (typeof vEscala === 'function') {
    const ve = vEscala;
    vEscala = function (a) { // eslint-disable-line no-global-assign
      const r = ve.apply(this, arguments);
      try {
        const st = situacao();
        if (a && st.disp >= MIN_PEDIR && !a.querySelector('#fbh27-esc')) {
          const d = document.createElement('section');
          d.className = 'panel fbh21'; d.id = 'fbh27-esc';
          d.innerHTML = `<div class="fbh21-top"><div><h2 style="margin:0">Folga com o banco de horas</h2><p>Você tem ${H(st.disp)} livres no banco. Escolha um dia de trabalho para folgar: o seu gestor aprova e a escala muda sozinha.</p></div><button class="btn" id="fbh27-pedir">${ICO.cal}Pedir folga</button></div>`;
          a.insertBefore(d, a.firstChild);
          d.querySelector('#fbh27-pedir').onclick = () => abrirPedido(null);
        }
      } catch (e) { self.__eng && __eng(e); }
      return r;
    };
  }

  window.FOLGA_BH21 = { situacao, diasPossiveis, abrirPedido, MIN_PEDIR };
})();
