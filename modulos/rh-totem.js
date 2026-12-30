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
  const ehRH = () => typeof can === 'function' && can('admin', 'rh');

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

  /* ---------- tela principal: um modal só, com abas (30/12, pedido da Wevellen: "modal dentro do RH") ---------- */
  const ABAS = [['lojas', 'Lojas e acesso'], ['aparelhos', 'Aparelhos'], ['regras', 'Regras e senha'], ['recados', 'Recados'], ['emerg', 'Código de emergência'], ['just', 'Justificativas'], ['recusas', 'Recusas']];
  function abasHtml(aba) {
    const vis = ehEditor() ? ABAS.filter((x) => x[0] !== 'recusas' || ehRH()) : ABAS.slice(0, 1);
    return vis.length > 1 ? `<div class="tabs" role="tablist" style="margin:-4px 0 14px;flex-wrap:wrap">${vis.map(([k, t]) => `<button type="button" role="tab" data-cp-aba="${k}" aria-selected="${k === aba}" class="${k === aba ? 'on' : ''}">${t}</button>`).join('')}</div>` : '';
  }
  function ligarAbas(m) { m.querySelectorAll('[data-cp-aba]').forEach((b) => { b.onclick = () => { closeModal(); appPonto(b.dataset.cpAba); }; }); }
  function appPonto(aba) {
    if (typeof modal !== 'function') { window.open(APP, '_blank', 'noopener'); return; }
    aba = ABAS.some((x) => x[0] === aba) ? aba : (window.__nxCpAba || 'lojas');
    if (aba !== 'lojas' && !ehEditor()) aba = 'lojas';
    window.__nxCpAba = aba;
    if (aba === 'recusas' && !ehRH()) aba = 'lojas';
    window.__nxCpAba = aba;
    if (aba === 'recados' || aba === 'emerg') return pontoExtras(aba);
    if (aba === 'aparelhos') return abaAparelhos();
    if (aba === 'recusas') return abaRecusas();
    if (aba === 'just') return abaJust();
    const c = cfg(), tem = !!c.totemPin, regras = c.ponto || {}, h = regras.horario || {};
    const lojas = lojasCfg(), acessos = c.acessosLoja || {};
    const semMapa = lojas.filter((l) => !(+l.lat && +l.lng)).map((l) => l.nome);
    const admin = ehAdmin() && fbOn(), editor = ehEditor();
    const hojeD = typeof iso === 'function' && typeof hoje === 'function' ? iso(hoje()) : new Date().toISOString().slice(0, 10);
    const batidasHoje = (nome) => ((S.data && S.data.ponto) || []).filter((p) => p && p.data === hojeD).reduce((n, p) => n + Object.keys(p.ev || {}).filter((h) => ((p.ev || {})[h] || {}).loja === nome).length, 0);
    const tarde = new Date().getHours() >= 11;
    const linhas = lojas.map((l) => {
      const a = acessos[l.id], nb = a ? batidasHoje(l.nome) : 0;
      return `<div class="row" style="justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line,#E2E1EC);flex-wrap:wrap">
<div style="min-width:160px"><b>${escH(l.nome)}</b><div class="hint" style="font-size:12.5px">${a ? 'Acesso criado: login pelo nome da loja' : 'Sem acesso criado'}${+l.lat && +l.lng ? '' : ' · sem localização marcada'}</div>${a ? `<div class="hint" style="font-size:12.5px${!nb && tarde ? ';color:#B4232A;font-weight:600' : ''}">${nb ? `Hoje: ${nb} batida${nb > 1 ? 's' : ''} no celular da loja` : tarde ? 'Nenhuma batida no celular da loja hoje' : 'Ainda sem batidas hoje'}</div>` : ''}</div>
<div style="display:flex;gap:6px;flex-wrap:wrap">${a ? `<button class="btn sm" data-al-ver="${escH(l.id)}">Link da loja</button>${admin ? `<button class="btn sec sm" data-al-troca="${escH(l.id)}">Trocar a senha</button><button class="btn ghost sm" data-al-des="${escH(l.id)}">Desligar</button>` : ''}` : (admin ? `<button class="btn sm" data-al-novo="${escH(l.id)}">Criar acesso</button>` : '')}</div></div>`;
    }).join('');
    modal('Celular de ponto', `${abasHtml(aba)}${aba === 'lojas' ? `<p style="margin-top:0">O ponto da loja é batido no app <b>NEXUM Ponto</b>, separado do RH. Cada loja tem o seu link e a sua senha, sem e-mail: o gerente abre o link da loja no celular da loja, instala o app e entra só com a senha.</p>
<section><h3 style="margin:6px 0">Acesso de cada loja</h3>
${lojas.length ? linhas : '<p class="hint">Nenhuma loja cadastrada. Cadastre em Configurações &gt; Lojas.</p>'}
${admin ? '' : '<p class="hint" style="margin-top:8px">Só o administrador cria e troca o acesso das lojas.</p>'}
${semMapa.length ? `<p class="hint" style="margin-top:8px"><b>Sem localização marcada:</b> ${semMapa.map(escH).join(', ')}. Marque em Configurações &gt; Lojas: sem ela o app não aceita o ponto.</p>` : ''}
<p class="hint" style="margin-top:8px">O funcionário bate pelo rosto ou mostrando a carteirinha digital do Portal. Fora do raio da loja, o ponto não é aceito. Depois de bater, o comprovante aparece na tela e fica no Portal do Colaborador dele.</p></section>` : ''}
${editor && aba === 'regras' ? `<section><h3 style="margin:0 0 6px">Regras do ponto</h3>
<label class="check-row"><input type="checkbox" id="rp-portal" ${regras.portal === false ? '' : 'checked'}> <span><b>Permitir bater o ponto pelo Portal do Colaborador</b><br><span class="hint">Desmarcado, o ponto só é batido no celular da loja. O Portal continua mostrando o espelho e os comprovantes.</span></span></label>
<label class="check-row"><input type="checkbox" id="rp-h" ${h.ativo ? 'checked' : ''}> <span><b>Limitar o horário para bater o ponto</b><br><span class="hint">Vale para o Portal e para o celular da loja. Pode passar da meia-noite (ex.: das 22:00 às 06:00).</span></span></label>
<label class="check-row"><input type="checkbox" id="rp-x" ${regras.extraPin === true ? 'checked' : ''}> <span><b>Hora extra no celular da loja precisa da senha do gerente</b><br><span class="hint">Quando alguém sai mais de 10 minutos depois do horário da escala, o app pede a senha de saída (a senha do gerente). Sem a senha, o ponto é registrado do mesmo jeito e vai para Justificativas.</span></span></label>
<div class="row" style="gap:8px;align-items:center"><label class="hint" for="rp-i">Das</label><input class="inp" type="time" id="rp-i" value="${escH(h.ini || '06:00')}" style="width:auto"><label class="hint" for="rp-f">às</label><input class="inp" type="time" id="rp-f" value="${escH(h.fim || '23:00')}" style="width:auto"><button class="btn sm" id="rp-ok">Salvar regras</button></div></section>
<hr style="border:0;border-top:1px solid var(--line,#E2E1EC);margin:16px 0">
<label class="hint" for="tb-pin">${tem ? 'Trocar a senha de saída do app' : 'Senha de saída do app (4 a 8 números)'}</label>
<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input class="inp" id="tb-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" style="font-size:20px;letter-spacing:6px;max-width:200px"><button class="btn sm" id="tb-ok">Salvar a senha</button>${tem ? '<button class="btn ghost sm" id="tb-tira">Tirar a senha</button>' : ''}</div>
<p class="hint" style="margin:6px 0 0">${tem ? 'Já existe uma senha de saída. Ela é pedida para trocar a loja ou sair do app no aparelho.' : 'Sem senha, qualquer pessoa pode trocar a loja ou sair do app no aparelho. Este aviso aparece só aqui no RH.'}</p>` : ''}`, {
      size: 'lg',
      foot: `${typeof abrirLeitor66 === 'function' ? '<button class="btn ghost" id="ap-bip">Leitor USB de bipagem</button>' : ''}${typeof imprimirCrachas66 === 'function' && typeof can === 'function' && can('admin', 'rh') ? '<button class="btn ghost" id="ap-cr">Imprimir crachás</button>' : ''}<button class="btn sec" data-close>Fechar</button>`,
      onMount: (m) => {
        ligarAbas(m);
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
            const r = await salvarNx({ ponto: Object.assign({}, cfg().ponto || {}, { portal: m.querySelector('#rp-portal').checked, extraPin: !!(m.querySelector('#rp-x') && m.querySelector('#rp-x').checked), horario: { ativo, ini: ini || '06:00', fim: fim || '23:00' } }) });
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

  /* ---------- [30/12] recados para o app e código de emergência ----------
     Recados (config.nx.recados): da loja aparecem na tela inicial do celular de ponto; de uma pessoa aparecem só no
     comprovante dela, depois que ela bate. Código de emergência (config.nx.emergencia[loja]): 6 números que o RH gera
     quando a câmera falha; no app, o gerente digita o código e escolhe a pessoa; a batida vai sem foto e marcada para
     conferência. O código fica guardado só como hash e vence sozinho; 5 erros no app pedem 2 minutos de espera. */
  const hojeIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const maisDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const brData = (iso) => (iso ? iso.split('-').reverse().join('/') : '');
  const colabsAtivos = () => ((S.data && S.data.colab) || []).filter((c) => c && c.id && c.status !== 'desligado').sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  const recadosVivos = () => (cfg().recados || []).filter((r) => r && r.texto && (!r.ate || r.ate >= hojeIso()));
  const emergVivo = (lojaId) => { const e = (cfg().emergencia || {})[lojaId]; return e && e.ate && new Date(e.ate).getTime() > Date.now() ? e : null; };
  function paraDe(r) {
    if (r.colabId) { const c = ((S.data && S.data.colab) || []).find((x) => String(x.id) === String(r.colabId)); return c ? c.nome : 'Pessoa desligada'; }
    if (r.loja) { const l = lojasCfg().find((x) => String(x.id) === String(r.loja)); return l ? `Loja ${l.nome}` : 'Loja removida'; }
    return 'Todas as lojas';
  }
  async function gerarEmergencia(loja, horas) {
    const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000, cod = String(n).padStart(6, '0');
    const h = await sha(`nx-emerg:${String(S.tenant.id).toLowerCase()}:${loja.id}:${cod}`);
    const ate = new Date(); if (horas === 'dia') ate.setHours(23, 59, 0, 0); else ate.setTime(Date.now() + (+horas) * 36e5);
    const em = Object.assign({}, cfg().emergencia || {});
    em[loja.id] = { h, ate: ate.toISOString(), por: (S.user && S.user.nome) || '', em: new Date().toISOString() };
    const r = await salvarNx({ emergencia: em });
    if (typeof audit === 'function') audit(`Gerou código de emergência do ponto para a loja ${loja.nome}, válido até ${ate.toLocaleString('pt-BR')}`);
    return { cod, ate, r };
  }
  function pontoExtras(aba) {
    aba = aba === 'emerg' ? 'emerg' : 'recados';
    const lojas = lojasCfg(), rec = recadosVivos(), colabs = colabsAtivos();
    const linhasRec = rec.length ? rec.map((r) => `<div class="row" style="justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--line,#E2E1EC);align-items:flex-start"><div style="min-width:0"><div style="white-space:pre-wrap">${escH(r.texto)}</div><div class="hint" style="font-size:12.5px">${escH(paraDe(r))}${r.ate ? ` · até ${escH(brData(r.ate))}` : ''}${r.por ? ` · por ${escH(r.por)}` : ''}</div></div><button class="btn ghost sm" data-rc-del="${escH(r.id)}">Tirar</button></div>`).join('') : '<p class="hint">Nenhum recado no ar.</p>';
    const linhasEm = lojas.map((l) => { const e = emergVivo(l.id); return `<div class="row" style="justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--line,#E2E1EC);align-items:center;flex-wrap:wrap"><div><b>${escH(l.nome)}</b><div class="hint" style="font-size:12.5px">${e ? `Código ativo até ${escH(new Date(e.ate).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))}${e.por ? ` · gerado por ${escH(e.por)}` : ''}` : 'Sem código ativo'}</div></div><div style="display:flex;gap:6px">${e ? `<button class="btn ghost sm" data-em-del="${escH(l.id)}">Cancelar o código</button>` : `<button class="btn sm" data-em-novo="${escH(l.id)}">Gerar código</button>`}</div></div>`; }).join('');
    modal('Celular de ponto', `${abasHtml(aba)}${aba === 'recados' ? `<section><h3 style="margin:0 0 6px">Recados no celular de ponto</h3>
<p class="hint" style="margin-top:0">Recado para a loja aparece na tela do app. Recado para uma pessoa aparece só no comprovante dela, logo depois que ela bate. A tela da loja é vista por todos: não escreva assunto pessoal ou de saúde.</p>
${linhasRec}
<div class="fld" style="margin-top:10px"><label for="rc-t">Novo recado (até 200 letras)</label><textarea class="inp" id="rc-t" maxlength="200" rows="2"></textarea></div>
<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end"><div class="fld" style="flex:1;min-width:180px"><label for="rc-p">Para</label><select class="inp" id="rc-p"><option value="">Todas as lojas</option>${lojas.map((l) => `<option value="l:${escH(l.id)}">Loja ${escH(l.nome)}</option>`).join('')}<optgroup label="Uma pessoa">${colabs.map((c) => `<option value="c:${escH(c.id)}">${escH(c.nome)}</option>`).join('')}</optgroup></select></div>
<div class="fld"><label for="rc-a">Até</label><input class="inp" id="rc-a" type="date" value="${maisDias(7)}" min="${hojeIso()}"></div><button class="btn" id="rc-ok">Pôr no ar</button></div></section>` : `<section><h3 style="margin:0 0 6px">Código de emergência</h3>
<p class="hint" style="margin-top:0">Para quando a câmera do celular da loja não funcionar. O gerente toca em "Câmera com problema?", digita o código e escolhe a pessoa. A batida fica sem foto e marcada para conferência do RH. O código vence sozinho.</p>
<div class="row" style="gap:8px;align-items:center;margin-bottom:6px"><label class="hint" for="em-v">Validade do código</label><select class="inp" id="em-v" style="width:auto"><option value="4">4 horas</option><option value="dia" selected>Até o fim do dia</option><option value="12">12 horas</option></select></div>
${lojas.length ? linhasEm : '<p class="hint">Nenhuma loja cadastrada.</p>'}</section>`}`, {
      size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>',
      onMount: (m) => {
        ligarAbas(m);
        const ok = m.querySelector('#rc-ok');
        if (ok) ok.onclick = async () => {
          const texto = m.querySelector('#rc-t').value.trim().replace(/\s+\n/g, '\n').slice(0, 200), para = m.querySelector('#rc-p').value, ate = m.querySelector('#rc-a').value;
          if (!texto) return toast('Escreva o recado.', true);
          if (!ate || ate < hojeIso()) return toast('Escolha até quando o recado fica no ar.', true);
          const r = { id: novoCodigo().toLowerCase(), texto, ate, ini: hojeIso(), em: new Date().toISOString(), por: (S.user && S.user.nome) || '' };
          if (para.startsWith('l:')) r.loja = para.slice(2); else if (para.startsWith('c:')) r.colabId = para.slice(2);
          ok.disabled = true;
          try {
            const res = await salvarNx({ recados: recadosVivos().concat(r).slice(-40) });
            if (typeof audit === 'function') audit(`Pôs recado no celular de ponto (${paraDe(r)})`);
            toast(msgSalvo(res, 'Recado no ar.')); closeModal(); appPonto(aba);
          } catch (e) { ok.disabled = false; toast(msgErro(e), true); }
        };
        m.querySelectorAll('[data-rc-del]').forEach((b) => { b.onclick = async () => {
          try { const res = await salvarNx({ recados: recadosVivos().filter((r) => r.id !== b.dataset.rcDel) }); if (typeof audit === 'function') audit('Tirou recado do celular de ponto'); toast(msgSalvo(res, 'Recado retirado.')); closeModal(); appPonto(aba); }
          catch (e) { toast(msgErro(e), true); }
        }; });
        m.querySelectorAll('[data-em-novo]').forEach((b) => { b.onclick = async () => {
          const l = lojas.find((x) => String(x.id) === b.dataset.emNovo); if (!l) return;
          b.disabled = true;
          try {
            const g = await gerarEmergencia(l, m.querySelector('#em-v').value);
            closeModal();
            modal(`Código de emergência · ${escH(l.nome)}`, `<p style="margin-top:0">Passe este código ao gerente da loja:</p><div style="font-family:monospace;font-size:34px;letter-spacing:8px;font-weight:700;text-align:center;margin:10px 0">${escH(g.cod)}</div><p class="hint">Vale até ${escH(g.ate.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))}. Depois de fechar, o código não aparece mais aqui. ${g.r === 'fila' ? 'Sem internet agora: o código passa a valer quando a conexão voltar.' : ''}</p>`, { size: 'sm', foot: '<button class="btn" id="em-f">Fechar</button>', onMount: (mm) => { mm.querySelector('#em-f').onclick = () => { closeModal(); appPonto(aba); }; } });
          } catch (e) { b.disabled = false; toast(msgErro(e), true); }
        }; });
        m.querySelectorAll('[data-em-del]').forEach((b) => { b.onclick = async () => {
          const l = lojas.find((x) => String(x.id) === b.dataset.emDel); if (!l) return;
          try { const em = Object.assign({}, cfg().emergencia || {}); delete em[l.id]; const res = await salvarNx({ emergencia: em }); if (typeof audit === 'function') audit(`Cancelou o código de emergência do ponto da loja ${l.nome}`); toast(msgSalvo(res, 'Código cancelado.')); closeModal(); appPonto(aba); }
          catch (e) { toast(msgErro(e), true); }
        }; });
      },
    });
  }

  /* ---------- [30/12] aparelhos da loja e recusas ----------
     Cada celular que abre o app NEXUM Ponto se registra em pontoAparelhos (pendente). Aqui o RH dá nome, aprova ou bloqueia,
     e vê quando cada um foi visto pela última vez, a bateria e as batidas guardadas sem internet. Com "Só aceitar aparelhos
     aprovados" ligado, o celular novo espera a aprovação. Precisa das regras novas do Firebase (bloco de 30/12). */
  const aparelhos = () => ((S.data && S.data.pontoAparelhos) || []).filter((a) => a && a.id);
  const lojaNome = (id) => { const l = lojasCfg().find((x) => String(x.id) === String(id)); return l ? l.nome : 'Sem loja'; };
  function haQuanto(iso) {
    if (!iso) return 'nunca';
    const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (m < 2) return 'agora'; if (m < 60) return `há ${m} min`; const h = Math.round(m / 60); if (h < 48) return `há ${h} h`; return `há ${Math.round(h / 24)} dias`;
  }
  async function mudarAparelho(id, campos) {
    const a = aparelhos().find((x) => x.id === id); if (!a) return;
    const novo = Object.assign({}, campos, { porRh: (S.user && S.user.nome) || '', mudouEm: new Date().toISOString() });
    if (fbOn()) await FB.db.doc(`tenants/${S.tenant.id}/pontoAparelhos/${id}`).update(novo);
    Object.assign(a, novo); if (!fbOn()) save('pontoAparelhos');
  }
  function abaAparelhos() {
    const regras = cfg().ponto || {}, lista = aparelhos().slice().sort((a, b) => (a.status === 'pendente' ? 0 : 1) - (b.status === 'pendente' ? 0 : 1) || String(b.visto || '').localeCompare(String(a.visto || '')));
    const linha = (a) => {
      const st = a.status === 'aprovado' ? '<span class="pill ok">Aprovado</span>' : a.status === 'bloqueado' ? '<span class="pill bad">Bloqueado</span>' : '<span class="pill warn">Esperando aprovação</span>';
      const bat = a.bateria != null ? ` · bateria ${a.bateria}%${a.carregando ? ' carregando' : ''}` : '';
      const parado = a.visto && Date.now() - new Date(a.visto).getTime() > 36e5 * 3;
      return `<div class="row" style="justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid var(--line,#E2E1EC);align-items:center;flex-wrap:wrap">
<div style="min-width:200px"><b>${escH(a.nome || 'Sem nome')}</b> ${st}<div class="hint" style="font-size:12.5px">${escH(lojaNome(a.loja))} · ${escH(a.so || '')} · código ${escH(String(a.id).slice(0, 6).toUpperCase())}</div>
<div class="hint" style="font-size:12.5px${parado ? ';color:#B4232A' : ''}">Visto ${escH(haQuanto(a.visto))}${bat}${a.fila ? ` · ${a.fila} batida(s) esperando internet` : ''}</div></div>
<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sec sm" data-ap-nome="${escH(a.id)}">Dar nome</button>${a.status !== 'aprovado' ? `<button class="btn sm" data-ap-ok="${escH(a.id)}">Aprovar</button>` : ''}${a.status !== 'bloqueado' ? `<button class="btn ghost sm" data-ap-bl="${escH(a.id)}">Bloquear</button>` : ''}</div></div>`;
    };
    modal('Celular de ponto', `${abasHtml('aparelhos')}<p style="margin-top:0">Cada celular que abre o app de ponto aparece aqui. Dê um nome para saber qual é qual, aprove os da empresa e bloqueie o que não deve bater ponto.</p>
<label class="check-row"><input type="checkbox" id="ap-exige" ${regras.aprovarAparelho === true ? 'checked' : ''}> <span><b>Só aceitar o ponto em aparelhos aprovados pelo RH</b><br><span class="hint">Celular novo fica esperando a aprovação. Ligue depois de aprovar os aparelhos que já estão nas lojas. Aparelho bloqueado nunca bate o ponto, com esta opção ligada ou não.</span></span></label>
${lista.length ? lista.map(linha).join('') : '<p class="hint">Nenhum aparelho ainda. Os aparelhos aparecem aqui depois que as regras novas do Firebase estiverem coladas e o celular da loja abrir o app.</p>'}
<p class="hint" style="margin-top:8px">Visto em vermelho: o celular não dá sinal há mais de 3 horas (pode estar desligado, sem bateria ou sem internet).</p>`, {
      size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>',
      onMount: (m) => {
        ligarAbas(m);
        const ex = m.querySelector('#ap-exige');
        ex.onchange = async () => {
          const liga = ex.checked;
          if (liga && !aparelhos().some((a) => a.status === 'aprovado')) { ex.checked = false; return toast('Aprove pelo menos um aparelho antes de ligar, senão nenhuma loja consegue bater o ponto.', true); }
          try { const r = await salvarNx({ ponto: Object.assign({}, cfg().ponto || {}, { aprovarAparelho: liga }) }); if (typeof audit === 'function') audit(`${liga ? 'Ligou' : 'Desligou'} "só aparelhos aprovados" no celular de ponto`); toast(msgSalvo(r, liga ? 'Agora só aparelhos aprovados batem o ponto.' : 'Qualquer aparelho da loja volta a bater o ponto.')); }
          catch (e) { ex.checked = !liga; toast(msgErro(e), true); }
        };
        const acao = async (id, campos, txt) => { try { await mudarAparelho(id, campos); if (typeof audit === 'function') audit(txt); closeModal(); appPonto('aparelhos'); } catch (e) { toast(msgErro(e), true); } };
        m.querySelectorAll('[data-ap-ok]').forEach((b) => { b.onclick = () => { const a = aparelhos().find((x) => x.id === b.dataset.apOk); acao(b.dataset.apOk, { status: 'aprovado' }, `Aprovou o aparelho de ponto ${(a && a.nome) || b.dataset.apOk.slice(0, 6).toUpperCase()}`); }; });
        m.querySelectorAll('[data-ap-bl]').forEach((b) => { b.onclick = () => { const a = aparelhos().find((x) => x.id === b.dataset.apBl); const go = () => acao(b.dataset.apBl, { status: 'bloqueado' }, `Bloqueou o aparelho de ponto ${(a && a.nome) || b.dataset.apBl.slice(0, 6).toUpperCase()}`); if (typeof confirmar === 'function') confirmar('Bloquear este aparelho? Ele para de bater o ponto na hora.', go); else go(); }; });
        m.querySelectorAll('[data-ap-nome]').forEach((b) => { b.onclick = () => {
          const a = aparelhos().find((x) => x.id === b.dataset.apNome); if (!a) return;
          closeModal();
          modal('Nome do aparelho', `<div class="fld"><label for="an-n">Nome (ex.: Celular do caixa, Tablet da entrada)</label><input class="inp" id="an-n" maxlength="40" value="${escH(a.nome || '')}"></div>`, { size: 'sm', foot: '<button class="btn sec" id="an-v">Voltar</button><button class="btn" id="an-ok">Salvar</button>', onMount: (mm) => {
            mm.querySelector('#an-v').onclick = () => { closeModal(); appPonto('aparelhos'); };
            mm.querySelector('#an-ok').onclick = async () => { const n = mm.querySelector('#an-n').value.trim().slice(0, 40); try { await mudarAparelho(a.id, { nome: n }); closeModal(); appPonto('aparelhos'); } catch (e) { toast(msgErro(e), true); } };
          } });
        }; });
      },
    });
  }
  function abaRecusas() {
    const desde = new Date(Date.now() - 30 * 864e5).toISOString(), sete = new Date(Date.now() - 7 * 864e5).toISOString();
    const lista = ((S.data && S.data.bioFalhas) || []).filter((f) => f && f.origem === 'loja' && String(f.em || '') >= desde).sort((a, b) => String(b.em).localeCompare(String(a.em)));
    const por = {}; lista.forEach((f) => { const k = f.loja || 'Sem loja'; por[k] = por[k] || { n: 0, n7: 0 }; por[k].n++; if (String(f.em) >= sete) por[k].n7++; });
    const resumo = Object.keys(por).sort((a, b) => por[b].n - por[a].n).map((k) => `<tr><td>${escH(k)}</td><td style="text-align:right">${por[k].n7}</td><td style="text-align:right">${por[k].n}</td></tr>`).join('');
    const itens = lista.slice(0, 24).map((f) => `<div style="display:flex;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line,#E2E1EC)">${f.foto ? `<img src="${escH(f.foto)}" alt="" style="width:46px;height:60px;object-fit:cover;border-radius:8px">` : '<div style="width:46px;height:60px;border-radius:8px;background:var(--line,#E2E1EC)"></div>'}<div><b>${escH(f.loja || 'Sem loja')}</b> · ${escH(new Date(f.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))}<div class="hint" style="font-size:12.5px">${escH(f.motivo || 'Rosto não reconhecido')}</div></div></div>`).join('');
    modal('Celular de ponto', `${abasHtml('recusas')}<p style="margin-top:0">Tentativas de ponto pelo rosto que o celular da loja recusou nos últimos 30 dias. Muitas recusas na mesma loja costumam ser luz ruim, câmera suja ou rosto cadastrado com foto antiga.</p>
${lista.length ? `<div class="tbl-wrap"><table><thead><tr><th>Loja</th><th style="text-align:right">7 dias</th><th style="text-align:right">30 dias</th></tr></thead><tbody>${resumo}</tbody></table></div><h3 style="margin:14px 0 4px">Últimas recusas</h3>${itens}` : '<p class="hint">Nenhuma recusa nos últimos 30 dias.</p>'}
<p class="hint" style="margin-top:8px">Só o administrador e o RH veem esta aba. A foto vai só nas 3 primeiras recusas a cada 10 minutos, e as recusas são apagadas sozinhas depois de 30 dias (LGPD).</p>`, { size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>', onMount: (m) => ligarAbas(m) });
  }
  /* ---------- [30/12] justificativas: atraso com motivo e hora extra vindos do celular da loja ----------
     O app anota em ponto.ev[hora].atraso {min, motivo} e ponto.ev[hora].extra {min, autorizada}. Aqui o RH aceita ou não;
     a decisão fica em ev[hora].just {status, por, em}. O ponto em si nunca muda. */
  function itensJust() {
    const desde = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), out = [];
    ((S.data && S.data.ponto) || []).forEach((p) => {
      if (!p || String(p.data || '') < desde) return;
      Object.keys(p.ev || {}).forEach((h) => { const e = p.ev[h] || {}; if (e.atraso || e.extra) out.push({ p, h, e }); });
    });
    return out.sort((a, b) => (a.e.just ? 1 : 0) - (b.e.just ? 1 : 0) || String(b.p.data + b.h).localeCompare(String(a.p.data + a.h)));
  }
  function abaJust() {
    const lista = itensJust().slice(0, 60), nome = (id) => { const c = ((S.data && S.data.colab) || []).find((x) => String(x.id) === String(id)); return c ? c.nome : 'Funcionário'; };
    const linha = (x, i) => {
      const e = x.e, txt = e.atraso ? `Atraso de ${e.atraso.min} min${e.atraso.motivo ? `: ${escH(e.atraso.motivo)}` : ' (sem motivo)'}` : `Hora extra de ${e.extra.min} min${e.extra.autorizada === true ? ', autorizada com a senha do gerente' : e.extra.autorizada === false ? ', sem a senha do gerente' : ''}`;
      const st = e.just ? `<span class="pill ${e.just.status === 'aceita' ? 'ok' : 'bad'}">${e.just.status === 'aceita' ? 'Aceita' : 'Não aceita'}</span>` : '<span class="pill warn">Para conferir</span>';
      return `<div class="row" style="justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--line,#E2E1EC);align-items:center;flex-wrap:wrap"><div style="min-width:200px"><b>${escH(nome(x.p.colabId))}</b> ${st}<div class="hint" style="font-size:12.5px">${escH(String(x.p.data).split('-').reverse().join('/'))} às ${escH(x.h)}${e.loja ? ' · ' + escH(e.loja) : ''} · ${txt}</div></div>
<div style="display:flex;gap:6px">${e.just ? '' : `<button class="btn sm" data-js-ok="${i}">Aceitar</button><button class="btn ghost sm" data-js-no="${i}">Não aceitar</button>`}</div></div>`;
    };
    modal('Celular de ponto', `${abasHtml('just')}<p style="margin-top:0">Atrasos com o motivo que a pessoa escolheu no celular da loja e horas extras dos últimos 30 dias. Aceitar ou não aceitar fica anotado; o ponto em si não muda.</p>
${lista.length ? lista.map(linha).join('') : '<p class="hint">Nada para conferir. O celular da loja pergunta o motivo quando a pessoa entra mais de 10 minutos depois do horário da escala.</p>'}
<p class="hint" style="margin-top:8px">O celular da loja só sabe a escala se o RH abrir o sistema pelo menos uma vez a cada 14 dias (a escala vai junto com a ficha de ponto).</p>`, {
      size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>',
      onMount: (m) => {
        ligarAbas(m);
        const decidir = async (i, status) => {
          const x = lista[i]; if (!x) return;
          x.p.ev = Object.assign({}, x.p.ev); x.p.ev[x.h] = Object.assign({}, x.p.ev[x.h], { just: { status, por: (S.user && S.user.nome) || '', em: new Date().toISOString() } });
          try { save('ponto'); if (typeof audit === 'function') audit(`${status === 'aceita' ? 'Aceitou' : 'Não aceitou'} justificativa do celular de ponto (${nome(x.p.colabId)}, ${x.p.data} ${x.h})`); closeModal(); appPonto('just'); } catch (e) { toast(msgErro(e), true); }
        };
        m.querySelectorAll('[data-js-ok]').forEach((b) => { b.onclick = () => decidir(+b.dataset.jsOk, 'aceita'); });
        m.querySelectorAll('[data-js-no]').forEach((b) => { b.onclick = () => decidir(+b.dataset.jsNo, 'recusada'); });
      },
    });
  }

  /* recusas e falhas de biometria com mais de 30 dias saem do banco (uma vez por sessão, só quem edita) */
  let limpouFalhas = false;
  function limparFalhasVelhas() {
    if (limpouFalhas || typeof S === 'undefined' || !S.data || !Array.isArray(S.data.bioFalhas) || !S.user || !ehRH()) return;
    limpouFalhas = true;
    const desde = new Date(Date.now() - 30 * 864e5).toISOString();
    const fica = S.data.bioFalhas.filter((f) => !f || String(f.em || '') >= desde);
    if (fica.length !== S.data.bioFalhas.length) { S.data.bioFalhas = fica; try { save('bioFalhas'); } catch (e) { /* tenta na próxima sessão */ } }
  }
  setInterval(() => { try { limparFalhasVelhas(); } catch (e) { /* segue */ } }, 60000);

  /* item próprio no menu (EQUIPE, depois do Ponto Biométrico): abre o modal sem trocar de tela */
  try {
    if (typeof COLS !== 'undefined' && Array.isArray(COLS) && !COLS.includes('pontoAparelhos')) COLS.push('pontoAparelhos');
    if (typeof NAV !== 'undefined' && Array.isArray(NAV) && !NAV.some((x) => x[0] === 'celponto')) {
      const i = NAV.findIndex((x) => x[0] === 'bio');
      NAV.splice(i >= 0 ? i + 1 : NAV.length, 0, ['celponto', 'Celular de ponto', typeof R_EQ !== 'undefined' ? R_EQ : ['admin', 'rh', 'gestor'], 'EQUIPE']);
      if (typeof ICO !== 'undefined' && !ICO.celponto) ICO.celponto = '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/><circle cx="12" cy="10" r="3"/><path d="M9.5 14.5c.7-.6 1.5-.9 2.5-.9s1.8.3 2.5.9"/>';
    }
    if (typeof go === 'function' && !go.__celponto) {
      const ir = go;
      go = function (v) { if (v === 'celponto') { setTimeout(() => appPonto(), 0); return; } return ir.apply(this, arguments); };
      go.__celponto = true;
    }
  } catch (x) { /* sem menu: o botão Celular de ponto do Cartão Ponto continua abrindo */ }

  window.nxAppPonto = appPonto;
  window.nxPontoExtras = pontoExtras;
  window.nxTotemTablet = { ligado: () => false, ligar: () => {}, hash };
})();
