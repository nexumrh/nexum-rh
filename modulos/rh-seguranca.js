/* Segurança do NEXUM RH (14/12):
   - Verificação em duas etapas: a empresa liga em Configurações > Segurança. Com ela ligada, quem entra no RH
     digita um código que chega no e-mail do login. O código é feito e conferido pelo servidor, e as regras do banco
     só liberam os dados da empresa depois dele. Desligada (padrão), nada muda.
   - Saída por inatividade: sem mexer no sistema pelo tempo escolhido, o RH avisa e sai sozinho. Padrão: desligada.
   Ninguém fica trancado de surpresa: para ligar, o administrador confirma um código antes. */
(function () {
  'use strict';
  if (typeof FB_ON === 'undefined' || !FB_ON || typeof fbEntrarRH !== 'function') return;
  const seg = () => ((typeof S !== 'undefined' && S.data && S.data.config && S.data.config.nx) || {}).seguranca || {};
  const ico = (n) => (typeof nxIco === 'function' ? nxIco(n) : '');
  const e = (s) => (typeof nxEsc === 'function' ? nxEsc(s) : String(s));

  async function horaLogin(u) {
    try { return Number((await u.getIdTokenResult()).claims.auth_time) || 0; } catch (err) { return 0; }
  }

  // ---------- tela do código ----------
  function telaCodigo(u, para) {
    return new Promise((resolve) => {
      const root = document.getElementById('root');
      root.innerHTML = `<main style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#F3F5FB">
<section class="panel" style="max-width:440px;width:100%;padding:30px 28px">
<div style="width:56px;height:56px;border-radius:50%;background:#EAF0FD;color:#1250d4;display:flex;align-items:center;justify-content:center;margin:0 0 14px">${ico('escudo')}</div>
<h1 style="font-size:22px;margin:0 0 8px">Verificação em duas etapas</h1>
<p class="hint" id="sg-msg" style="margin:0 0 16px">Sua empresa pede um código a cada entrada. Ele chega no e-mail ${e(u.email || '')}.</p>
<button class="btn" id="sg-env" style="width:100%">Enviar o código</button>
<form id="sg-f" style="display:none;margin-top:14px"><label class="hint" for="sg-c">Código de 6 números</label>
<input class="inp" id="sg-c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" style="font-size:22px;letter-spacing:6px;text-align:center;margin:6px 0 12px">
<button class="btn" type="submit" style="width:100%">Entrar</button></form>
<p id="sg-err" role="alert" style="color:var(--bad,#C62D46);margin:12px 0 0;min-height:1em"></p>
<div class="row" style="gap:10px;margin-top:10px"><button class="btn ghost sm" id="sg-re" style="display:none">Mandar outro código</button><span class="sp" style="flex:1"></span><button class="btn ghost sm" id="sg-sair">Sair</button></div>
<p class="hint" style="font-size:12.5px;margin:16px 0 0">Sem acesso a este e-mail? Peça ao administrador da empresa para desligar a verificação, ou fale com o suporte NEXUM.</p>
</section></main>`;
      const $s = (id) => document.getElementById(id), err = (t) => { $s('sg-err').textContent = t || ''; };
      const enviar = async () => {
        err(''); $s('sg-env').disabled = $s('sg-re').disabled = true;
        try {
          const r = await nxApi('/api/dupla/enviar', { sistema: 'rh' });
          $s('sg-msg').textContent = `Mandamos um código para ${r.para}. Ele vale por 10 minutos. Confira também a caixa de spam.`;
          $s('sg-env').style.display = 'none'; $s('sg-f').style.display = ''; $s('sg-re').style.display = ''; $s('sg-c').focus();
        } catch (x) { err(x.message || 'Não foi possível mandar o código.'); }
        $s('sg-env').disabled = $s('sg-re').disabled = false;
      };
      $s('sg-env').onclick = enviar; $s('sg-re').onclick = enviar;
      $s('sg-f').onsubmit = async (ev) => {
        ev.preventDefault(); err('');
        const c = $s('sg-c').value.replace(/\D/g, '');
        if (c.length !== 6) return err('Digite os 6 números do código.');
        const b = $s('sg-f').querySelector('button'); b.disabled = true;
        try { await nxApi('/api/dupla/confirmar', { sistema: 'rh', codigo: c }); resolve(true); }
        catch (x) { err(x.message || 'Código não conferido.'); b.disabled = false; }
      };
      $s('sg-sair').onclick = async () => { try { await FB.auth.signOut(); } catch (x) { /* segue */ } if (typeof renderAuth === 'function') renderAuth(); };
      if (para === 'auto') enviar();
    });
  }
  window.nxTelaCodigo = telaCodigo;

  // ---------- entrada: pede o código quando o perfil exige ----------
  async function precisaCodigo(u) {
    try {
      const d = await FB.db.doc(`users/${u.uid}`).get();
      if (!d.exists) return false;
      const p = d.data();
      if (p.tipo !== 'rh' || p.ativo === false || p.exige2 !== true) return false;
      const at = await horaLogin(u);
      return !at || p.ok2 !== at;
    } catch (x) { return false; }
  }
  const entrarOriginal = fbEntrarRH;
  fbEntrarRH = async function (u) {
    if (await precisaCodigo(u)) {
      await telaCodigo(u, 'auto');
      if (!FB.auth.currentUser || FB.auth.currentUser.uid !== u.uid) return;
    }
    return entrarOriginal.apply(this, arguments);
  };
  // com o sistema aberto: se a verificação for ligada agora (ou o sistema entrou antes deste arquivo carregar), pede o código
  let vigia = null, vigiaUid = null, pedindo = false;
  async function conferirAgora() {
    const u = FB.auth.currentUser;
    if (pedindo || !u || !S.user || !(await precisaCodigo(u))) return;
    pedindo = true;
    S.tenant = S.user = null; FB.fechar();
    try { await telaCodigo(u, 'auto'); } finally { pedindo = false; }
    if (FB.auth.currentUser && FB.auth.currentUser.uid === u.uid) entrarOriginal(u);
  }
  FB.auth.onAuthStateChanged((u) => {
    if (vigia && (!u || u.uid !== vigiaUid)) { try { vigia(); } catch (x) { /* segue */ } vigia = null; vigiaUid = null; }
    if (u && !vigia) { vigiaUid = u.uid; vigia = FB.db.doc(`users/${u.uid}`).onSnapshot(() => { setTimeout(conferirAgora, 300); }, () => { }); }
  });

  // ---------- perfis de login da empresa acompanham a escolha ----------
  async function sincronizar(liga, forcar) {
    if (!S.tenant || !S.user || S.user.contador || S.user.role !== 'admin') return 0;
    const ids = (S.data.users || []).map((x) => x && x.id).filter(Boolean);
    let n = 0;
    for (const id of ids) {
      try {
        const ref = FB.db.doc(`users/${id}`), d = await ref.get();
        if (!d.exists || d.data().tipo !== 'rh' || d.data().tenantId !== S.tenant.id) continue;
        if (liga && !forcar && d.data().exige2Pausa === true) continue; // a NEXUM desligou para este login (sem acesso ao e-mail)
        if ((d.data().exige2 === true) === liga && !(forcar && d.data().exige2Pausa === true)) continue;
        await ref.update(forcar ? { exige2: liga, exige2Pausa: false } : { exige2: liga }); n++;
      } catch (x) { console.warn('[NEXUM] duas etapas', id, x && x.code); }
    }
    return n;
  }
  window.nxSincronizarDupla = sincronizar;
  setInterval(() => { try { if (S.user && S.user.role === 'admin' && seg().dupla) sincronizar(true); } catch (x) { /* segue */ } }, 10 * 60000);
  setTimeout(function rodar() { try { if (S.user && S.user.role === 'admin' && seg().dupla) sincronizar(true); else if (!S.user) setTimeout(rodar, 5000); } catch (x) { /* segue */ } }, 8000);

  // versão das regras do Firestore que seguram os dados até o código (firestore.rules)
  const REGRAS_DUPLA = '2026-12-14b';

  // ---------- saída por inatividade ----------
  let ultimo = Date.now(), avisoEl = null;
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach((t) => addEventListener(t, () => { ultimo = Date.now(); if (avisoEl) { avisoEl.remove(); avisoEl = null; } }, { passive: true, capture: true }));
  setInterval(() => {
    try {
      const min = +(seg().inativoMin || 0);
      if (!min || !S.user || document.getElementById('sg-env')) return;
      // totem de ponto aberto (rosto, QR ou crachá): o tablet fica parado de propósito, então não conta inatividade
      if (document.querySelector('.totem, #cb66')) { ultimo = Date.now(); if (avisoEl) { avisoEl.remove(); avisoEl = null; } return; }
      const parado = (Date.now() - ultimo) / 1000;
      if (parado >= min * 60) { if (avisoEl) { avisoEl.remove(); avisoEl = null; } if (typeof audit === 'function') { try { audit('Saiu por inatividade'); } catch (x) { /* segue */ } } sair(); setTimeout(() => toast(`Você saiu porque ficou ${min} minutos sem usar o sistema.`), 400); return; }
      if (parado >= min * 60 - 60 && !avisoEl) {
        avisoEl = document.createElement('div');
        avisoEl.setAttribute('role', 'alert');
        avisoEl.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#0E1A4A;color:#fff;padding:14px 18px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);display:flex;gap:12px;align-items:center;max-width:92vw';
        avisoEl.innerHTML = `${ico('relogio')}<span>Por segurança, o sistema vai sair em 1 minuto por falta de uso.</span><button class="btn sm" type="button">Continuar aqui</button>`;
        avisoEl.querySelector('button').onclick = () => { ultimo = Date.now(); avisoEl.remove(); avisoEl = null; };
        document.body.appendChild(avisoEl);
      }
    } catch (x) { /* segue */ }
  }, 5000);

  const FUSOS = [['America/Sao_Paulo', 'Brasília (padrão)'], ['America/Noronha', 'Fernando de Noronha (uma hora a mais)'], ['America/Manaus', 'Amazonas, Mato Grosso, Mato Grosso do Sul, Rondônia, Roraima (uma hora a menos)'], ['America/Rio_Branco', 'Acre (duas horas a menos)']];
  const fusoAtual = () => { try { return nxCfg().fuso || 'America/Sao_Paulo'; } catch (x) { return 'America/Sao_Paulo'; } };

  // ---------- Configurações > Segurança ----------
  window.NX_ABAS = window.NX_ABAS || [];
  NX_ABAS.push({
    id: 'seguranca', nome: 'Segurança',
    pode: () => S.user && S.user.role === 'admin' && !S.user.contador,
    render(o) {
      const s = seg(), lig = !!s.dupla, min = +(s.inativoMin || 0);
      o.innerHTML = `<section class="panel"><h2 style="margin:0 0 6px">${ico('escudo')} Verificação em duas etapas</h2>
<p class="hint" style="margin:0 0 12px">Com ela ligada, todos os usuários do RH desta empresa digitam, a cada entrada, um código que chega no e-mail do login. O Portal do Colaborador não muda.</p>
<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:200px"><b>${lig ? 'Ligada' : 'Desligada'}</b></span>
<button class="btn ${lig ? 'ghost' : ''} sm" id="sg-dupla">${lig ? 'Desligar' : 'Ligar'}</button></div>
<p class="hint" id="sg-dmsg" style="margin:10px 0 0">${lig ? 'Quem foi cadastrado depois também passa a receber o código quando o administrador entrar no sistema.' : 'Para ligar, você recebe um código agora e confirma. Assim a gente sabe que o e-mail chega antes de pedir para todos.'}</p></section>
<section class="panel"><h2 style="margin:0 0 6px">${ico('relogio')} Saída por inatividade</h2>
<p class="hint" style="margin:0 0 12px">Sem mexer no sistema por este tempo, o RH avisa 1 minuto antes e sai sozinho. Vale para todos os usuários do RH desta empresa.</p>
<div class="row" style="gap:10px;align-items:center"><label for="sg-min">Sair depois de</label>
<select class="inp" id="sg-min" style="width:auto">${[[0, 'Nunca (desligado)'], [15, '15 minutos'], [30, '30 minutos'], [60, '1 hora'], [120, '2 horas']].map(([v, t]) => `<option value="${v}" ${v === min ? 'selected' : ''}>${t}</option>`).join('')}</select>
<button class="btn sm" id="sg-min-ok">Salvar</button></div>
<p class="hint" style="margin:10px 0 0">Com o totem de ponto aberto, o tempo não conta: o tablet fica parado de propósito.</p></section>
<section class="panel"><h2 style="margin:0 0 6px">${ico('relogio')} Fuso do ponto pelo celular</h2>
<p class="hint" style="margin:0 0 12px">A hora da batida vem do servidor e é escrita neste fuso, mesmo que o celular do funcionário esteja num fuso errado.</p>
<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><label for="sg-fuso">Fuso</label>
<select class="inp" id="sg-fuso" style="width:auto">${FUSOS.map(([v, t]) => `<option value="${v}" ${v === fusoAtual() ? 'selected' : ''}>${t}</option>`).join('')}</select>
<button class="btn sm" id="sg-fuso-ok">Salvar</button></div></section>`;
      o.querySelector('#sg-fuso-ok').onclick = () => {
        const v = o.querySelector('#sg-fuso').value;
        nxCfgSalvar({ fuso: v });
        audit(`Fuso do ponto: ${v}`);
        toast('Fuso do ponto salvo.');
      };
      o.querySelector('#sg-min-ok').onclick = () => {
        const v = +o.querySelector('#sg-min').value || 0;
        nxCfgSalvar({ seguranca: Object.assign({}, seg(), { inativoMin: v }) });
        audit(v ? `Ligou a saída por inatividade (${v} minutos)` : 'Desligou a saída por inatividade');
        toast(v ? `Pronto: o sistema sai depois de ${v} minutos sem uso.` : 'Saída por inatividade desligada.');
      };
      o.querySelector('#sg-dupla').onclick = async () => {
        const msg = o.querySelector('#sg-dmsg');
        if (lig) {
          confirmar('Desligar a verificação em duas etapas para todos os usuários do RH desta empresa?', async () => {
            nxCfgSalvar({ seguranca: Object.assign({}, seg(), { dupla: false }) });
            const n = await sincronizar(false, true);
            audit('Desligou a verificação em duas etapas');
            toast(`Verificação em duas etapas desligada${n ? ` (${n} usuário${n > 1 ? 's' : ''})` : ''}.`);
            vConfig(o.parentElement, 'seguranca');
          }, 'Desligar', true);
          return;
        }
        // ligar: primeiro o administrador confirma um código
        modal('Ligar a verificação em duas etapas', `<p style="margin:0 0 10px" id="sgm-t">Vamos mandar um código para ${e(FB.auth.currentUser && FB.auth.currentUser.email)}.</p>
<form id="sgm-f" style="display:none"><input class="inp" id="sgm-c" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="Código de 6 números" style="font-size:20px;letter-spacing:5px;text-align:center"></form>
<p id="sgm-e" role="alert" style="color:var(--bad,#C62D46);margin:10px 0 0"></p>`, {
          size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="sgm-ok">Enviar o código</button>',
          onMount: (m) => {
            let enviado = false;
            const ok = m.querySelector('#sgm-ok'), er = (t) => { m.querySelector('#sgm-e').textContent = t || ''; };
            const confirmarCodigo = async () => {
              const c = m.querySelector('#sgm-c').value.replace(/\D/g, '');
              if (c.length !== 6) return er('Digite os 6 números do código.');
              ok.disabled = true;
              try {
                await nxApi('/api/dupla/confirmar', { sistema: 'rh', codigo: c });
                nxCfgSalvar({ seguranca: Object.assign({}, seg(), { dupla: true }) });
                const n = await sincronizar(true, true);
                audit('Ligou a verificação em duas etapas');
                closeModal(!0);
                toast(`Verificação em duas etapas ligada para ${n || 'todos os'} usuário${n === 1 ? '' : 's'} do RH.`);
                vConfig(o.parentElement, 'seguranca');
              } catch (x) { er(x.message || 'Código não conferido.'); ok.disabled = false; }
            };
            m.querySelector('#sgm-f').onsubmit = (ev) => { ev.preventDefault(); confirmarCodigo(); };
            ok.onclick = async () => {
              if (enviado) return confirmarCodigo();
              ok.disabled = true; er('');
              // só liga se as regras novas do banco já estiverem publicadas (são elas que seguram os dados até o código)
              try { await FB.db.doc('regrasVersao/' + REGRAS_DUPLA).get(); }
              catch (x) { er('As regras novas do banco ainda não foram publicadas no Firebase. Sem elas, a verificação não protege os dados. Fale com o suporte NEXUM.'); ok.disabled = false; return; }
              try {
                const r = await nxApi('/api/dupla/enviar', { sistema: 'rh', ligar: true });
                enviado = true; m.querySelector('#sgm-t').textContent = `Código mandado para ${r.para}. Digite abaixo para confirmar e ligar.`;
                m.querySelector('#sgm-f').style.display = ''; m.querySelector('#sgm-c').focus(); ok.textContent = 'Confirmar e ligar';
              } catch (x) { er(x.message || 'Não foi possível mandar o código.'); }
              ok.disabled = false;
            };
          },
        });
        if (msg) msg.textContent = '';
      };
    },
  });
})();
