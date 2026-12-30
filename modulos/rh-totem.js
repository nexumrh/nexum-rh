/* Celular de ponto (15/12): o totem saiu de dentro do RH, porque abria o sistema inteiro e travava o computador.
   O ponto da loja agora é o app separado NEXUM Ponto (ponto.html), instalado pelo link no celular ou tablet da
   empresa: rosto com prova de vida ou carteirinha digital, só dentro da loja.
   O endereço antigo totem.html (e index.html?totem=1) passa a abrir o app novo.

   30/12:
   - Acesso de cada loja: o administrador cria, para cada loja, uma senha. O login é o nome da loja (com o código da
     empresa), sem e-mail de ninguém. Por trás fica um login do perfil Só ponto preso àquela loja (users/{uid}.loja), com
     um e-mail interno que ninguém usa; o app acha esse login por logins/{sha('ponto:'+empresa+':'+nome da loja)}, que
     qualquer um só consegue ler sabendo a empresa e a loja. A senha fica só no Firebase Auth (guardada com hash, que
     também limita as tentativas); o app ainda pede 1 minuto de espera a cada 5 senhas erradas. O link da loja já
     leva a empresa e a loja: o gerente só digita a senha. Trocar a senha cria um login interno novo e desliga o anterior
     (a senha de um login só muda com a senha antiga, que o NEXUM não guarda).
   - Regras do ponto (config.nx.ponto): bater também pelo Portal ou só pelo celular da loja, e horário para bater o ponto
     (vale para os dois). O Portal aplica em modulos/portal-ponto-regras-30dez.js e o app em ponto.html.
   - A senha de saída e as regras são gravadas esperando a resposta do banco: a mensagem de "salvo" só aparece se gravou. */
(function () {
  'use strict';
  const APP = 'https://rh.nexumdp.com.br/ponto.html';
  const DOMINIO = 'ponto.nexum.app';
  const cfg = () => (typeof nxCfg === 'function' ? nxCfg() : {});
  const escH = (s) => (typeof nxEsc === 'function' ? nxEsc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  // Aparelho que era "tablet de ponto" no RH ou link antigo: vai para o app novo.
  try {
    const antigo = localStorage.getItem('nx_totem_tablet') === '1';
    if (antigo) localStorage.removeItem('nx_totem_tablet');
    if (antigo || /[?&]totem=1\b/.test(location.search)) { location.replace('ponto.html'); return; }
  } catch (x) { /* segue */ }

  async function hash(pin) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nx-totem:' + pin));
    return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  const qrDe = (url) => { try { return typeof pixQR === 'function' ? pixQR(url, 4) : ''; } catch (x) { return ''; } };
  const slug = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join(''); }
  const chaveLoja = (nome) => sha(`ponto:${String(S.tenant.id).toLowerCase()}:${slug(nome)}`);
  const linkLoja = (loja) => `${APP}?e=${encodeURIComponent(String(S.tenant.id).toLowerCase())}&loja=${encodeURIComponent(loja.nome)}`;
  const novoCodigo = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(8)); return Array.from(r, (x) => a[x % a.length]).join(''); };
  const lojasCfg = () => ((typeof S !== 'undefined' && S.data && S.data.config && S.data.config.lojas) || []).filter((l) => l && l.id);
  const fbOn = () => typeof FB_ON !== 'undefined' && FB_ON && typeof FB !== 'undefined' && FB.db;
  const ehAdmin = () => typeof can === 'function' && can('admin') && typeof podeEditar === 'function' && podeEditar();
  const ehEditor = () => typeof can === 'function' && can('admin', 'rh', 'gestor') && typeof podeEditar === 'function' && podeEditar();

  /* grava config.nx e espera o banco: true = gravado; 'fila' = sem internet, sobe quando voltar; lança erro se recusado */
  async function salvarNx(parcial) {
    const antes = JSON.parse(JSON.stringify(S.data.config.nx || {}));
    S.data.config.nx = Object.assign({}, antes, parcial);
    if (!fbOn()) { save('config'); return true; }
    try { FB.cache.config = JSON.parse(JSON.stringify(S.data.config)); } catch (x) { /* segue */ }
    const p = FB.db.doc(`tenants/${S.tenant.id}/meta/config`).set(FB.enc(S.data.config));
    try {
      const r = await Promise.race([p.then(() => true), new Promise((ok) => setTimeout(() => ok('fila'), 8000))]);
      if (r === 'fila') p.catch((e) => { console.warn('[NEXUM] config nx', e); });
      return r;
    } catch (e) {
      S.data.config.nx = antes; try { FB.cache.config = JSON.parse(JSON.stringify(S.data.config)); } catch (x) { /* segue */ }
      throw e;
    }
  }
  const msgErro = (e) => (typeof FB !== 'undefined' && FB.erro ? FB.erro(e) : (e && e.message) || 'Não foi possível salvar.');
  const msgSalvo = (r, txt) => (r === 'fila' ? txt + ' Sem internet agora: vai sozinho quando a conexão voltar.' : txt);

  /* ---------- acesso de cada loja ---------- */
  async function criarAcessoLoja(loja, senha) {
    if (!slug(loja.nome)) throw new Error('Dê um nome à loja em Configurações > Lojas antes de criar o acesso.');
    if (lojasCfg().some((x) => String(x.id) !== String(loja.id) && slug(x.nome) === slug(loja.nome))) throw new Error(`Há mais de uma loja com o nome ${loja.nome}. Mude o nome de uma delas em Configurações > Lojas, porque o login é o nome da loja.`);
    const acessos = Object.assign({}, cfg().acessosLoja || {}), antigo = acessos[loja.id];
    let cod = '', uidNovo = '';
    for (let t = 0; t < 4 && !uidNovo; t++) {
      cod = novoCodigo();
      try { uidNovo = await FB.criarLogin(`${cod.toLowerCase()}@${DOMINIO}`, senha); }
      catch (e) { if (!(e && e.code === 'auth/email-already-in-use')) throw e; }
    }
    if (!uidNovo) throw new Error('Não consegui criar o código. Tente de novo.');
    const email = `${cod.toLowerCase()}@${DOMINIO}`, nome = `Celular de ponto · ${loja.nome}`;
    await FB.db.doc(`users/${uidNovo}`).set({ tenantId: S.tenant.id, tipo: 'ponto', role: 'ponto', nome, email, ativo: true, loja: String(loja.id) });
    S.data.users = (S.data.users || []).filter((u) => !(antigo && u.id === antigo.uid));
    S.data.users.push({ id: uidNovo, nome, email, role: 'ponto', ativo: true, loja: String(loja.id) });
    if (antigo && antigo.uid) {
      try { await FB.db.doc(`users/${antigo.uid}`).update({ ativo: false }); } catch (e) { console.warn('[NEXUM] desligar acesso antigo', e); }
      S.data.users.push({ id: antigo.uid, nome: `${nome} (senha antiga)`, email: `${String(antigo.cod).toLowerCase()}@${DOMINIO}`, role: 'ponto', ativo: false, loja: String(loja.id) });
    }
    save('users');
    const chave = await chaveLoja(loja.nome);
    await FB.db.doc(`logins/${chave}`).set({ tid: String(S.tenant.id).toLowerCase(), tipo: 'ponto', email, loja: String(loja.id), nome: loja.nome, ativo: true, em: new Date().toISOString() });
    if (antigo && antigo.chave && antigo.chave !== chave) { try { await FB.db.doc(`logins/${antigo.chave}`).set({ tid: String(S.tenant.id).toLowerCase(), tipo: 'ponto', ativo: false, em: new Date().toISOString() }); } catch (e) { /* segue */ } }
    acessos[loja.id] = { uid: uidNovo, cod, chave, nome: loja.nome, em: new Date().toISOString(), por: (S.user && S.user.nome) || '' };
    await salvarNx({ acessosLoja: acessos });
    if (typeof audit === 'function') audit(`${antigo ? 'Trocou a senha' : 'Criou o acesso'} do celular de ponto da loja ${loja.nome}`);
    return { cod, link: linkLoja(loja) };
  }
  async function desligarAcessoLoja(loja) {
    const acessos = Object.assign({}, cfg().acessosLoja || {}), a = acessos[loja.id];
    if (!a) return;
    try { await FB.db.doc(`users/${a.uid}`).update({ ativo: false }); } catch (e) { console.warn('[NEXUM] desligar acesso', e); }
    if (a.chave) { try { await FB.db.doc(`logins/${a.chave}`).set({ tid: String(S.tenant.id).toLowerCase(), tipo: 'ponto', ativo: false, em: new Date().toISOString() }); } catch (e) { console.warn('[NEXUM] desligar login da loja', e); } }
    (S.data.users || []).forEach((u) => { if (u.id === a.uid) u.ativo = false; });
    save('users');
    delete acessos[loja.id];
    await salvarNx({ acessosLoja: acessos });
    if (typeof audit === 'function') audit(`Desligou o acesso do celular de ponto da loja ${loja.nome}`);
  }
  const mensagemGerente = (loja, senha) => `App de ponto da loja ${loja.nome} (NEXUM Ponto)\n1. No celular da loja, abra: ${linkLoja(loja)}\n2. Instale o app (no iPhone: Compartilhar > Adicionar à Tela de Início).\n3. Entre com a senha${senha ? ` ${senha}` : ' que o RH passou'}. Se o app pedir, a empresa é ${String(S.tenant.id).toLowerCase()} e a loja é ${loja.nome}.\n4. Permita a câmera e a localização.`;
  async function copiar(txt) { try { await navigator.clipboard.writeText(txt); toast('Copiado.'); } catch (x) { toast(txt); } }

  function pedirSenhaLoja(loja, troca) {
    modal(troca ? `Trocar a senha · ${escH(loja.nome)}` : `Acesso da loja ${escH(loja.nome)}`, `
<p class="hint" style="margin-top:0">${troca ? 'Com a senha nova, a senha antiga para de funcionar e o celular da loja precisa entrar de novo com a nova.' : 'Crie a senha que o gerente vai usar para entrar no app de ponto desta loja.'}</p>
<div class="fld"><label for="al-s">Senha (6 caracteres ou mais)</label><input class="inp" id="al-s" type="text" autocomplete="off" maxlength="30"></div>
<div class="fld"><label for="al-c">Repita a senha</label><input class="inp" id="al-c" type="text" autocomplete="off" maxlength="30"></div>`, {
      size: 'sm',
      foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="al-ok">${troca ? 'Trocar a senha' : 'Criar acesso'}</button>`,
      onMount: (m) => {
        const ok = m.querySelector('#al-ok');
        ok.onclick = async () => {
          const s = m.querySelector('#al-s').value.trim();
          if (s.length < 6) return toast('A senha precisa ter 6 caracteres ou mais.', true);
          if (s !== m.querySelector('#al-c').value.trim()) return toast('As senhas não conferem.', true);
          if (typeof navigator !== 'undefined' && navigator.onLine === false) return toast('Sem internet. Para criar o acesso é preciso estar conectado.', true);
          ok.disabled = true; ok.textContent = 'Criando…';
          try {
            const r = await criarAcessoLoja(loja, s);
            closeModal(); mostrarAcesso(loja, s);
          } catch (e) { ok.disabled = false; ok.textContent = troca ? 'Trocar a senha' : 'Criar acesso'; toast(msgErro(e), true); }
        };
      },
    });
  }
  function mostrarAcesso(loja, senha) {
    const link = linkLoja(loja), msg = mensagemGerente(loja, senha), q = qrDe(link);
    modal(`Acesso da loja ${escH(loja.nome)}`, `<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start"><div style="flex:1;min-width:220px">
<div class="res"><div><span class="hint">Empresa</span><b>${escH(String(S.tenant.id).toLowerCase())}</b></div><div><span class="hint">Loja (login)</span><b>${escH(loja.nome)}</b></div>${senha ? `<div><span class="hint">Senha</span><b style="font-family:monospace;font-size:18px">${escH(senha)}</b></div>` : ''}</div>
<p class="hint">${senha ? 'Anote a senha agora: depois ela não aparece mais aqui. ' : ''}Mande o link e a senha ao gerente. Pelo link, o app já abre com a empresa e a loja; o gerente só digita a senha. Ninguém precisa de e-mail.</p>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="ma-c">Copiar mensagem</button><a class="btn sec sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">WhatsApp</a><button class="btn sec sm" id="ma-l">Copiar só o link</button></div></div>
${q ? `<div style="width:170px;flex:none;text-align:center"><div style="border:1px solid var(--line,#E2E1EC);border-radius:14px;padding:8px;background:#fff">${q}</div><div class="hint" style="font-size:12px;margin-top:6px">Aponte a câmera do celular da loja</div></div>` : ''}</div>`, {
      size: 'lg', foot: '<button class="btn sec" id="ma-v">Voltar</button>',
      onMount: (m) => {
        m.querySelector('#ma-c').onclick = () => copiar(msg);
        m.querySelector('#ma-l').onclick = () => copiar(link);
        m.querySelector('#ma-v').onclick = () => { closeModal(); appPonto(); };
      },
    });
  }

  /* ---------- tela principal ---------- */
  function appPonto() {
    if (typeof modal !== 'function') { window.open(APP, '_blank', 'noopener'); return; }
    const c = cfg(), tem = !!c.totemPin, regras = c.ponto || {}, h = regras.horario || {};
    const lojas = lojasCfg(), acessos = c.acessosLoja || {};
    const semMapa = lojas.filter((l) => !(+l.lat && +l.lng)).map((l) => l.nome);
    const admin = ehAdmin() && fbOn(), editor = ehEditor();
    const linhas = lojas.map((l) => {
      const a = acessos[l.id];
      return `<div class="row" style="justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line,#E2E1EC);flex-wrap:wrap">
<div style="min-width:160px"><b>${escH(l.nome)}</b><div class="hint" style="font-size:12.5px">${a ? 'Acesso criado: login pelo nome da loja' : 'Sem acesso criado'}${+l.lat && +l.lng ? '' : ' · sem localização marcada'}</div></div>
<div style="display:flex;gap:6px;flex-wrap:wrap">${a ? `<button class="btn sm" data-al-ver="${escH(l.id)}">Link da loja</button>${admin ? `<button class="btn sec sm" data-al-troca="${escH(l.id)}">Trocar a senha</button><button class="btn ghost sm" data-al-des="${escH(l.id)}">Desligar</button>` : ''}` : (admin ? `<button class="btn sm" data-al-novo="${escH(l.id)}">Criar acesso</button>` : '')}</div></div>`;
    }).join('');
    modal('Celular de ponto', `<p style="margin-top:0">O ponto da loja é batido no app <b>NEXUM Ponto</b>, separado do RH. Cada loja tem o seu link e a sua senha, sem e-mail: o gerente abre o link da loja no celular da loja, instala o app e entra só com a senha.</p>
<section><h3 style="margin:6px 0">Acesso de cada loja</h3>
${lojas.length ? linhas : '<p class="hint">Nenhuma loja cadastrada. Cadastre em Configurações &gt; Lojas.</p>'}
${admin ? '' : '<p class="hint" style="margin-top:8px">Só o administrador cria e troca o acesso das lojas.</p>'}
${semMapa.length ? `<p class="hint" style="margin-top:8px"><b>Sem localização marcada:</b> ${semMapa.map(escH).join(', ')}. Marque em Configurações &gt; Lojas: sem ela o app não aceita o ponto.</p>` : ''}
<p class="hint" style="margin-top:8px">O funcionário bate pelo rosto ou mostrando a carteirinha digital do Portal. Fora do raio da loja, o ponto não é aceito. Depois de bater, o comprovante aparece na tela e fica no Portal do Colaborador dele.</p></section>
${editor ? `<hr style="border:0;border-top:1px solid var(--line,#E2E1EC);margin:16px 0">
<section><h3 style="margin:0 0 6px">Regras do ponto</h3>
<label class="check-row"><input type="checkbox" id="rp-portal" ${regras.portal === false ? '' : 'checked'}> <span><b>Permitir bater o ponto pelo Portal do Colaborador</b><br><span class="hint">Desmarcado, o ponto só é batido no celular da loja. O Portal continua mostrando o espelho e os comprovantes.</span></span></label>
<label class="check-row"><input type="checkbox" id="rp-h" ${h.ativo ? 'checked' : ''}> <span><b>Limitar o horário para bater o ponto</b><br><span class="hint">Vale para o Portal e para o celular da loja. Pode passar da meia-noite (ex.: das 22:00 às 06:00).</span></span></label>
<div class="row" style="gap:8px;align-items:center"><label class="hint" for="rp-i">Das</label><input class="inp" type="time" id="rp-i" value="${escH(h.ini || '06:00')}" style="width:auto"><label class="hint" for="rp-f">às</label><input class="inp" type="time" id="rp-f" value="${escH(h.fim || '23:00')}" style="width:auto"><button class="btn sm" id="rp-ok">Salvar regras</button></div></section>
<hr style="border:0;border-top:1px solid var(--line,#E2E1EC);margin:16px 0">
<label class="hint" for="tb-pin">${tem ? 'Trocar a senha de saída do app' : 'Senha de saída do app (4 a 8 números)'}</label>
<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input class="inp" id="tb-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" style="font-size:20px;letter-spacing:6px;max-width:200px"><button class="btn sm" id="tb-ok">Salvar a senha</button>${tem ? '<button class="btn ghost sm" id="tb-tira">Tirar a senha</button>' : ''}</div>
<p class="hint" style="margin:6px 0 0">${tem ? 'Já existe uma senha de saída. Ela é pedida para trocar a loja ou sair do app no aparelho.' : 'Sem senha, qualquer pessoa pode trocar a loja ou sair do app no aparelho. Este aviso aparece só aqui no RH.'}</p>` : ''}`, {
      size: 'lg',
      foot: `${typeof abrirLeitor66 === 'function' ? '<button class="btn ghost" id="ap-bip">Leitor USB de bipagem</button>' : ''}${typeof imprimirCrachas66 === 'function' && typeof can === 'function' && can('admin', 'rh') ? '<button class="btn ghost" id="ap-cr">Imprimir crachás</button>' : ''}<button class="btn sec" data-close>Fechar</button>`,
      onMount: (m) => {
        const bip = m.querySelector('#ap-bip'); if (bip) bip.onclick = () => { closeModal(); abrirLeitor66('rh'); };
        const cr = m.querySelector('#ap-cr'); if (cr) cr.onclick = () => { closeModal(); imprimirCrachas66(); };
        const achar = (id) => lojas.find((l) => String(l.id) === String(id));
        m.querySelectorAll('[data-al-novo]').forEach((b) => { b.onclick = () => { const l = achar(b.dataset.alNovo); if (l) { closeModal(); pedirSenhaLoja(l, false); } }; });
        m.querySelectorAll('[data-al-troca]').forEach((b) => { b.onclick = () => { const l = achar(b.dataset.alTroca); if (l) { closeModal(); pedirSenhaLoja(l, true); } }; });
        m.querySelectorAll('[data-al-ver]').forEach((b) => { b.onclick = () => { const l = achar(b.dataset.alVer), a = l && (cfg().acessosLoja || {})[l.id]; if (a) { closeModal(); mostrarAcesso(l, ''); } }; });
        m.querySelectorAll('[data-al-des]').forEach((b) => {
          b.onclick = () => {
            const l = achar(b.dataset.alDes); if (!l) return;
            const go = async () => { try { await desligarAcessoLoja(l); toast(`Acesso da loja ${l.nome} desligado.`); closeModal(); appPonto(); } catch (e) { toast(msgErro(e), true); } };
            if (typeof confirmar === 'function') confirmar(`Desligar o acesso do celular de ponto da loja ${l.nome}? O celular da loja sai do app e a senha para de funcionar.`, go); else go();
          };
        });
        const rp = m.querySelector('#rp-ok');
        if (rp) rp.onclick = async () => {
          const ini = m.querySelector('#rp-i').value, fim = m.querySelector('#rp-f').value, ativo = m.querySelector('#rp-h').checked;
          if (ativo && (!ini || !fim || ini === fim)) return toast('Informe o horário de início e de fim, diferentes.', true);
          rp.disabled = true;
          try {
            const r = await salvarNx({ ponto: { portal: m.querySelector('#rp-portal').checked, horario: { ativo, ini: ini || '06:00', fim: fim || '23:00' } } });
            if (typeof audit === 'function') audit('Alterou as regras do ponto (Portal e celular da loja)');
            toast(msgSalvo(r, 'Regras do ponto salvas.'));
          } catch (e) { toast(msgErro(e), true); }
          rp.disabled = false;
        };
        const ok = m.querySelector('#tb-ok');
        if (ok) ok.onclick = async () => {
          const v = m.querySelector('#tb-pin').value.replace(/\D/g, '');
          if (v.length < 4 || v.length > 8) return toast('A senha precisa ter de 4 a 8 números.', true);
          ok.disabled = true;
          try {
            const r = await salvarNx({ totemPin: await hash(v) });
            if (typeof audit === 'function') audit('Senha de saída do app de ponto salva');
            closeModal(); toast(msgSalvo(r, 'Senha de saída salva.'));
          } catch (e) { ok.disabled = false; toast(msgErro(e), true); }
        };
        const tira = m.querySelector('#tb-tira');
        if (tira) tira.onclick = async () => {
          try { const r = await salvarNx({ totemPin: '' }); if (typeof audit === 'function') audit('Senha de saída do app de ponto retirada'); closeModal(); toast(msgSalvo(r, 'Senha de saída retirada.')); }
          catch (e) { toast(msgErro(e), true); }
        };
      },
    });
  }

  window.nxAppPonto = appPonto;
  window.nxTotemTablet = { ligado: () => false, ligar: () => {}, hash };
})();
