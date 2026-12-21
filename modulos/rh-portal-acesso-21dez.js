/* NEXUM RH · Situação do Portal do Colaborador no topo (21/12/2026)
   Pedido dela: ao lado de "Sincronizado", um botão que mostra se o Portal do Colaborador está
   liberado ou bloqueado agora, com a opção de desbloquear (se bloqueado) ou bloquear (se liberado).
   - A situação considera tudo o que fecha o Portal para o funcionário: o bloqueio feito pelo RH
     e o horário do Portal (Ponto Biométrico IA > Configurar > Acesso ao portal). Antes o botão
     antigo dizia "liberado" fora do horário, enquanto o funcionário via "Portal indisponível".
   - Desbloquear: até o fim do dia ou por 1 hora (fora do horário), ou tirar o bloqueio do RH.
   - Bloquear: com reabertura automática opcional, aviso e o registro de ponto mantido.
   - Pedidos "Pedir desbloqueio ao RH" pendentes aparecem no botão e na janela, com Liberar 1 hora
     e Recusar (o mesmo que "Decidir" em Portal do Colaborador > Solicitações faz).
   - A tela Portal do Colaborador (Caixa de entrada) ganha uma faixa no topo com a situação e o botão.
   Usa só os campos que já existem (config.portal: bloqueado, reabreEm, msg, pontoLivre,
   emergenciaAte, horario). Tudo vai para a auditoria com o nome de quem fez.
   Não mexe na biometria nem no ponto.
   Para voltar: tirar a linha <script src="modulos/rh-portal-acesso-21dez.js"> do index.html. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof modal !== 'function' || typeof estadoPortal !== 'function') return;
  const D = document;
  const E = (v) => (typeof esc === 'function' ? esc(v) : String(v == null ? '' : v));
  const p2 = (n) => String(n).padStart(2, '0');
  const hm = (d) => p2(d.getHours()) + ':' + p2(d.getMinutes());
  const hora = (iso) => { try { return hm(new Date(iso)); } catch (e) { return ''; } };
  const dataHora = (iso) => (typeof fdh === 'function' ? fdh(iso) : new Date(iso).toLocaleString('pt-BR'));
  const svg = (p) => `<svg class="pac-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    aberto: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
    fechado: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    ponto: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
    alerta: '<path d="M12 3l10 18H2z"/><path d="M12 10v5"/><path d="M12 18h.01"/>',
  };

  const usuarioOk = () => !!(S.user && typeof can === 'function' && can('admin', 'rh'));
  const podeMudar = () => usuarioOk() && (typeof podeEditar !== 'function' || podeEditar());
  const cfgP = () => ((S.data && S.data.config && S.data.config.portal) || {});
  const horario = (c) => { const h = (c || cfgP()).horario; return h && h.ativo && h.ini && h.fim ? h : null; };

  /* Mesma regra que o Portal usa para decidir se abre (nexum_portal.html, portalBloqueado). */
  function situacao(c) {
    c = c || cfgP();
    const agora = Date.now();
    const emerg = c.emergenciaAte && agora < Date.parse(c.emergenciaAte) ? c.emergenciaAte : '';
    const manual = !!c.bloqueado && !(c.reabreEm && agora >= Date.parse(c.reabreEm));
    const h = horario(c);
    const t = hm(new Date());
    const fora = !!h && (t < h.ini || t > h.fim);
    const aberto = !!emerg || (!manual && !fora);
    let motivo = '';
    if (!aberto) {
      motivo = manual
        ? `Bloqueado pelo RH${c.reabreEm ? ' até ' + dataHora(c.reabreEm) : ' até alguém desbloquear'}.`
        : `Fora do horário do Portal (das ${h.ini} às ${h.fim}).`;
    }
    return { aberto, emerg, manual, fora, h, motivo, pontoLivre: !manual || c.pontoLivre !== false, reabreEm: c.reabreEm || '', msg: c.msg || '' };
  }
  const pedidos = () => ((S.data && S.data.solic) || []).filter((a) => a && a.tipo === 'desbloqueio' && a.status === 'pendente')
    .sort((a, b) => String(a.criadoEm || '').localeCompare(String(b.criadoEm || '')));
  const liberadosSo = () => ((S.data && S.data.colab) || []).filter((c) => c.status !== 'desligado' && c.portal && c.portal.emergenciaAte && Date.now() < Date.parse(c.portal.emergenciaAte));
  const nomeDe = (id) => (((typeof colabById === 'function' && colabById(id)) || {}).nome || 'Funcionário');

  function rotulo(st) {
    if (!st.aberto) return 'Portal bloqueado';
    if (st.emerg) return 'Portal liberado até ' + hora(st.emerg);
    return 'Portal liberado';
  }

  /* ---------- estilo ---------- */
  if (!D.getElementById('pac21-css')) {
    const st = D.createElement('style');
    st.id = 'pac21-css';
    st.textContent = `
#b-pac21{display:inline-flex;align-items:center;gap:6px;margin-left:8px;border-radius:999px;padding:4px 11px 4px 9px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap;border:1px solid;line-height:1.3;flex:0 0 auto}
#b-pac21 .pac-i{width:15px;height:15px;flex:0 0 auto}
#b-pac21.ok{color:#0E7A43;border-color:#0E7A43;background:#E9F7EF}
#b-pac21.bad{color:#B42318;border-color:#D92D20;background:#FEF0EF}
#b-pac21 .pac-n{background:#F79009;color:#fff;border-radius:999px;font-size:11px;min-width:18px;height:18px;padding:0 5px;display:inline-flex;align-items:center;justify-content:center}
#b-pac21:focus-visible{outline:2px solid var(--pri,#1F5FE8);outline-offset:2px}
[data-theme=dark] #b-pac21.ok{background:rgba(14,122,67,.18);color:#5BD08E;border-color:#5BD08E}
[data-theme=dark] #b-pac21.bad{background:rgba(217,45,32,.18);color:#FF8A80;border-color:#FF8A80}
#b-pac21 .pac-tc{display:none}
@media (max-width:760px){#b-pac21{padding:6px 10px;margin-left:6px}#b-pac21 .pac-t{display:none}#b-pac21 .pac-tc{display:inline}}
.pac-box{display:flex;gap:12px;align-items:flex-start;border-radius:12px;padding:14px;border:1px solid}
.pac-box.ok{background:#E9F7EF;border-color:#A6E0BE;color:#0B5D34}
.pac-box.bad{background:#FEF0EF;border-color:#F5B5AE;color:#8A1C12}
[data-theme=dark] .pac-box.ok{background:rgba(14,122,67,.15);color:#9BE3BA;border-color:rgba(91,208,142,.4)}
[data-theme=dark] .pac-box.bad{background:rgba(217,45,32,.15);color:#FFB4AB;border-color:rgba(255,138,128,.4)}
.pac-box .pac-i{width:26px;height:26px;flex:0 0 auto;margin-top:2px}
.pac-box b{font-size:16px;display:block;margin-bottom:2px}
.pac-lin{display:flex;gap:8px;align-items:flex-start;margin:10px 0 0;font-size:13.5px;color:var(--mut,#5B6475)}
.pac-lin .pac-i{width:16px;height:16px;flex:0 0 auto;margin-top:2px}
.pac-sec{margin-top:18px}
.pac-sec h4{margin:0 0 8px;font-size:14px}
.pac-ped{border:1px solid var(--line,#E3E6EE);border-radius:10px;padding:10px 12px;margin-bottom:8px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.pac-ped .pac-pt{flex:1 1 220px;min-width:0}
.pac-ped .pac-pt div{font-size:12.5px;color:var(--mut,#5B6475);overflow-wrap:anywhere}
.pac-acts{display:flex;gap:8px;flex-wrap:wrap}
.pac-links{display:flex;gap:16px;flex-wrap:wrap;margin-top:18px;font-size:13px}
.pac-links button{background:none;border:0;padding:0;color:var(--pri,#1F5FE8);font:inherit;font-weight:600;cursor:pointer}
.pac-faixa{display:flex;gap:12px;align-items:center;flex-wrap:wrap;border-radius:12px;padding:12px 14px;margin:0 0 14px;border:1px solid}
.pac-faixa.ok{background:#E9F7EF;border-color:#A6E0BE;color:#0B5D34}
.pac-faixa.bad{background:#FEF0EF;border-color:#F5B5AE;color:#8A1C12}
[data-theme=dark] .pac-faixa.ok{background:rgba(14,122,67,.15);color:#9BE3BA;border-color:rgba(91,208,142,.4)}
[data-theme=dark] .pac-faixa.bad{background:rgba(217,45,32,.15);color:#FFB4AB;border-color:rgba(255,138,128,.4)}
.pac-faixa .pac-i{width:22px;height:22px;flex:0 0 auto}
.pac-faixa .pac-ft{flex:1 1 240px;min-width:0;font-size:13.5px}
.pac-faixa .pac-ft b{font-size:14.5px}
@media (max-width:560px){.pac-acts .btn{flex:1 1 100%}.pac-faixa .btn{width:100%}}
`;
    D.head.appendChild(st);
  }

  /* ---------- gravar ---------- */
  function gravar(mudanca, acao) {
    S.data.config.portal = { ...cfgP(), ...mudanca };
    save('config');
    audit(acao);
    if (typeof closeModal === 'function') closeModal();
    atualizar();
    try { if (S.view === 'portal' && typeof go === 'function') go('portal'); } catch (e) { }
    toast(acao + '.');
  }
  const fimDoDia = () => { const d = new Date(); d.setHours(23, 59, 0, 0); return d.toISOString(); };
  const umaHora = () => new Date(Date.now() + 36e5).toISOString();

  function decidir(id, aprovar) {
    const a = (S.data.solic || []).find((x) => x.id === id);
    if (!a || a.status !== 'pendente') { toast('Esse pedido já foi decidido.', true); return abrir(); }
    const c = typeof colabById === 'function' ? colabById(a.colabId) : null;
    let res = '';
    if (aprovar) {
      if (!c) { toast('Funcionário não encontrado.', true); return; }
      res = typeof aplicarSolic === 'function' ? aplicarSolic(a) : '';
    }
    Object.assign(a, { status: aprovar ? 'aprovada' : 'recusada', resposta: '', decididoEm: new Date().toISOString(), decididoPor: S.user.nome });
    save('solic');
    const tipo = (typeof TIPOS_SOLIC !== 'undefined' && TIPOS_SOLIC.desbloqueio) || 'Pedido de desbloqueio do portal';
    audit(`${aprovar ? 'Aprovou' : 'Recusou'} ${tipo} de ${c ? c.nome : '—'}`);
    try { if (typeof atualizarBadge === 'function') atualizarBadge(); } catch (e) { }
    toast(res || (aprovar ? 'Portal aberto para o funcionário por 1 hora.' : 'Pedido recusado.'));
    atualizar();
    abrir();
  }

  /* ---------- janela ---------- */
  function abrir() {
    const st = situacao();
    const ok = podeMudar();
    const peds = pedidos();
    const indiv = liberadosSo();
    const h = st.h;
    let lin = '';
    if (st.aberto && st.emerg) {
      const sem = situacao({ ...cfgP(), emergenciaAte: '' });
      lin += `<div class="pac-lin">${svg(IC.relogio)}<span>Liberado pelo RH até <b>${E(dataHora(st.emerg))}</b>.${sem.aberto ? '' : ' Depois disso ele volta a ficar bloqueado: ' + E(sem.motivo.charAt(0).toLowerCase() + sem.motivo.slice(1))}</span></div>`;
    }
    lin += `<div class="pac-lin">${svg(IC.relogio)}<span>${h ? `Horário do Portal: das <b>${E(h.ini)}</b> às <b>${E(h.fim)}</b>.` : 'Sem horário: o Portal fica aberto o dia todo, a não ser que o RH bloqueie.'}</span></div>`;
    if (!st.aberto) lin += `<div class="pac-lin">${svg(IC.ponto)}<span>${st.pontoLivre ? 'O registro de ponto continua disponível para os funcionários.' : 'O registro de ponto também está bloqueado.'}</span></div>`;
    if (st.manual && st.msg) lin += `<div class="pac-lin">${svg(IC.alerta)}<span>Aviso que os funcionários veem: ${E(st.msg)}</span></div>`;
    if (indiv.length) lin += `<div class="pac-lin">${svg(IC.pessoa)}<span>Liberado só para ${indiv.slice(0, 4).map((c) => `${E(c.nome)} (até ${E(hora(c.portal.emergenciaAte))})`).join(', ')}${indiv.length > 4 ? ` e mais ${indiv.length - 4}` : ''}.</span></div>`;

    let corpo = `<div class="pac-box ${st.aberto ? 'ok' : 'bad'}">${svg(st.aberto ? IC.aberto : IC.fechado)}<div><b>${st.aberto ? 'Liberado agora' : 'Bloqueado agora'}</b>${st.aberto ? 'Os funcionários conseguem entrar no Portal.' : E(st.motivo)}</div></div>${lin}`;

    if (peds.length) {
      corpo += `<div class="pac-sec"><h4>Pedidos de desbloqueio (${peds.length})</h4>${peds.map((a) => `<div class="pac-ped"><div class="pac-pt"><b>${E(nomeDe(a.colabId))}</b><div>${E((a.dados && a.dados.motivo) || '')}</div><div>Pedido em ${E(dataHora(a.criadoEm))}</div></div>${ok ? `<div class="pac-acts"><button class="btn sec sm" data-pacr="${E(a.id)}">Recusar</button><button class="btn sm" data-paca="${E(a.id)}">Liberar 1 hora</button></div>` : ''}</div>`).join('')}<p class="hint" style="margin:4px 0 0">"Liberar 1 hora" abre o Portal só para essa pessoa, por 1 hora.</p></div>`;
    }

    let foot = '<button class="btn sec" data-close>Fechar</button>';
    if (!ok) {
      corpo += `<p class="hint" style="margin-top:16px">${typeof licenca === 'function' && !licenca().ativa ? 'A licença do sistema não está ativa, por isso não dá para mudar o Portal agora. Fale com o suporte da NEXUM.' : 'Só o administrador ou o RH podem bloquear ou desbloquear o Portal.'}</p>`;
    } else if (!st.aberto) {
      if (st.fora) {
        corpo += `<div class="pac-sec"><h4>Desbloquear</h4><p class="hint" style="margin:0">O Portal abre para todos os funcionários agora, mesmo fora do horário${st.manual ? ', e o bloqueio feito pelo RH sai' : ''}. Depois ele volta a seguir o horário.</p></div>`;
        foot += '<button class="btn sec" id="pac-1h">Liberar por 1 hora</button><button class="btn" id="pac-dia">Liberar até o fim do dia</button>';
      } else {
        corpo += `<div class="pac-sec"><h4>Desbloquear</h4><p class="hint" style="margin:0">Desbloquear tira o bloqueio feito pelo RH e o Portal volta a funcionar${st.h ? ' no horário normal' : ''}. "Só por 1 hora" abre agora e depois o bloqueio continua.</p></div>`;
        foot += '<button class="btn sec" id="pac-1hm">Só por 1 hora</button><button class="btn" id="pac-lib">Desbloquear</button>';
      }
    } else if (st.emerg && !situacao({ ...cfgP(), emergenciaAte: '' }).aberto) {
      corpo += `<div class="pac-sec"><h4>Bloquear</h4><p class="hint" style="margin:0">Ao bloquear, os funcionários deixam de entrar no Portal agora (holerites, documentos e pedidos). O registro de ponto continua disponível.</p></div>`;
      foot += '<button class="btn" id="pac-fim" style="background:var(--bad,#D92D20);border-color:var(--bad,#D92D20)">Bloquear agora</button>';
    } else {
      const am = new Date(Date.now() + 864e5);
      const [hh, mm] = (h ? h.ini : '08:00').split(':').map(Number);
      am.setHours(hh || 0, mm || 0, 0, 0);
      const local = new Date(am.getTime() - 6e4 * am.getTimezoneOffset()).toISOString().slice(0, 16);
      corpo += `<div class="pac-sec"><h4>Bloquear</h4>
        <div class="fld"><label for="pac-r">Reabrir sozinho em</label><input class="inp" type="datetime-local" id="pac-r" value="${local}"><span class="hint">Deixe em branco para reabrir só quando alguém desbloquear.</span></div>
        <div class="fld"><label for="pac-m">Aviso para os funcionários (opcional)</label><input class="inp" id="pac-m" maxlength="160" value="${E(cfgP().msg || '')}" placeholder="Ex.: fechamento da folha em andamento"></div>
        <label class="row hint" style="gap:8px;align-items:flex-start"><input type="checkbox" id="pac-p" ${cfgP().pontoLivre !== false ? 'checked' : ''} style="margin-top:4px"> <span>Manter o registro de ponto disponível (recomendado: a empresa deve oferecer meio de registro da jornada, Portaria 671/2021)</span></label>
        <p style="margin:12px 0 0"><b>Ao bloquear, os funcionários deixam de entrar no Portal (holerites, documentos e pedidos) até a data de reabertura ou até alguém desbloquear.</b></p></div>`;
      foot += '<button class="btn" id="pac-blq" style="background:var(--bad,#D92D20);border-color:var(--bad,#D92D20)">Bloquear o Portal</button>';
    }
    corpo += `<div class="pac-links"><button type="button" id="pac-hor">${h ? 'Mudar o horário do Portal' : 'Definir um horário para o Portal'}</button><button type="button" id="pac-sol">Ver todos os pedidos do Portal</button></div>`;

    modal('Portal do Colaborador', corpo, {
      foot,
      onMount: (m) => {
        const q = (s) => m.querySelector(s);
        const on = (s, fn) => { const b = q(s); if (b) b.onclick = fn; };
        on('#pac-dia', () => gravar({ bloqueado: false, reabreEm: '', emergenciaAte: fimDoDia() }, 'Liberou o Portal do Colaborador até o fim do dia (23:59)'));
        on('#pac-1h', () => gravar({ bloqueado: false, reabreEm: '', emergenciaAte: umaHora() }, 'Liberou o Portal do Colaborador por 1 hora'));
        on('#pac-1hm', () => gravar({ emergenciaAte: umaHora() }, 'Liberou o Portal do Colaborador por 1 hora'));
        on('#pac-lib', () => gravar({ bloqueado: false, reabreEm: '', emergenciaAte: '' }, 'Desbloqueou o Portal do Colaborador'));
        on('#pac-fim', () => gravar({ emergenciaAte: '' }, 'Bloqueou o Portal do Colaborador (encerrou a liberação)'));
        on('#pac-blq', () => {
          const r = q('#pac-r').value;
          if (r && Date.parse(r) <= Date.now()) return toast('A data de reabertura precisa ser no futuro.', true);
          const ate = r ? new Date(r).toISOString() : '';
          gravar({ bloqueado: true, reabreEm: ate, msg: q('#pac-m').value.trim(), pontoLivre: q('#pac-p').checked, emergenciaAte: '' },
            'Bloqueou o Portal do Colaborador' + (ate ? ' até ' + dataHora(ate) : ''));
        });
        m.querySelectorAll('[data-paca]').forEach((b) => (b.onclick = () => decidir(b.dataset.paca, true)));
        m.querySelectorAll('[data-pacr]').forEach((b) => (b.onclick = () => decidir(b.dataset.pacr, false)));
        on('#pac-hor', () => { closeModal(); S.bioAba = 'conf'; go('bio'); setTimeout(() => { const el = D.getElementById('pc-h'); if (el) el.scrollIntoView({ block: 'center' }); }, 150); });
        on('#pac-sol', () => { closeModal(); S.portalAba = 'solic'; S.portalFiltro = 'pendente'; go('portal'); });
      },
    });
  }
  window.nxPortalAcesso = abrir;

  /* ---------- botão no topo ---------- */
  function botao() {
    const topo = D.querySelector('header.top');
    if (!topo) return null;
    let b = D.getElementById('b-pac21');
    if (!usuarioOk()) { if (b) b.remove(); return null; }
    if (!b) {
      const ref = D.getElementById('t-sync') || D.getElementById('b-dono49') || D.getElementById('t-view');
      if (!ref || !topo.contains(ref)) return null;
      ref.insertAdjacentHTML('afterend', '<button type="button" id="b-pac21"></button>');
      b = D.getElementById('b-pac21');
      b.onclick = abrir;
    }
    return b;
  }
  function atualizar() {
    let st;
    try { st = situacao(); } catch (e) { return; }
    const b = botao();
    const n = pedidos().length;
    if (b) {
      const txt = rotulo(st);
      b.className = st.aberto ? 'ok' : 'bad';
      b.innerHTML = `${svg(st.aberto ? IC.aberto : IC.fechado)}<span class="pac-t">${E(txt)}</span><span class="pac-tc">Portal</span>${n ? `<span class="pac-n">${n}</span>` : ''}`;
      const tt = txt + (st.motivo ? '. ' + st.motivo : '') + (n ? ` ${n} pedido(s) de desbloqueio.` : '') + ' Clique para ver ou mudar.';
      b.title = tt;
      b.setAttribute('aria-label', tt);
    }
    const velho = D.getElementById('b-portal');
    if (velho) { velho.textContent = rotulo(st); velho.classList.toggle('tb-bad', !st.aberto); velho.classList.toggle('tb-ok', st.aberto); }
    const f = D.getElementById('pac-faixa');
    if (f) pintarFaixa(f, st, n); else { try { faixa(); } catch (e) { } }
  }

  /* O botão antigo "Portal" (hoje no menu do avatar) passa a abrir a mesma janela e a mostrar a mesma situação. */
  try { rotuloPortal = function () { return rotulo(situacao()); }; } catch (e) { }
  try { modalPortalBloq = abrir; } catch (e) { }
  if (typeof atualizarTopo === 'function') {
    const t0 = atualizarTopo;
    atualizarTopo = function () { const r = t0.apply(this, arguments); try { atualizar(); } catch (e) { } return r; };
  }

  /* ---------- faixa na tela Portal do Colaborador ---------- */
  function pintarFaixa(f, st, n) {
    f.className = 'pac-faixa ' + (st.aberto ? 'ok' : 'bad');
    f.innerHTML = `${svg(st.aberto ? IC.aberto : IC.fechado)}<div class="pac-ft"><b>${E(rotulo(st))}</b><div>${st.aberto ? (st.h ? `Horário: das ${E(st.h.ini)} às ${E(st.h.fim)}.` : 'Aberto o dia todo.') : E(st.motivo)}${n ? ` ${n} pedido(s) de desbloqueio esperando.` : ''}</div></div><button type="button" class="btn sm" id="pac-fb">${podeMudar() ? (st.aberto ? 'Bloquear ou ver detalhes' : 'Desbloquear') : 'Ver detalhes'}</button>`;
    const b = f.querySelector('#pac-fb');
    if (b) b.onclick = abrir;
  }
  function faixa() {
    const v = D.getElementById('view');
    if (!v || S.view !== 'portal' || !usuarioOk()) return;
    let f = v.querySelector(':scope > #pac-faixa');
    if (!f) { v.insertAdjacentHTML('afterbegin', '<div id="pac-faixa"></div>'); f = v.querySelector(':scope > #pac-faixa'); }
    pintarFaixa(f, situacao(), pedidos().length);
  }
  if (typeof go === 'function') {
    const g0 = go;
    go = function () { const r = g0.apply(this, arguments); setTimeout(() => { try { faixa(); } catch (e) { } }, 0); setTimeout(() => { try { faixa(); } catch (e) { } }, 400); return r; };
  }

  /* A situação muda com o relógio (horário e liberações com prazo), então confere a cada 30 segundos. */
  setInterval(() => { try { atualizar(); } catch (e) { } }, 30000);
  const obs = setInterval(() => { if (D.querySelector('header.top') && S.user) { atualizar(); } }, 1500);
  setTimeout(() => clearInterval(obs), 60000);
})();
