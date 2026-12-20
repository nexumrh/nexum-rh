/* NEXUM RH · Indique o NEXUM (20/12/2026)
   O cliente indica outra empresa pelo próprio sistema e acompanha cada indicação.
   - Continua o link e o código de indicação que já existiam (mesmo endereço ?ind=).
   - Novo: "Indicar uma empresa" (nome da empresa, contato, WhatsApp, e-mail e observação, com a
     confirmação de que a pessoa indicada sabe que a NEXUM vai entrar em contato). Grava a indicação
     em indicacoes/{id} e um lead com o mesmo código, que a equipe da NEXUM vê no CRM.
   - "Minhas indicações": a situação de cada uma (Nova, Em contato, Demonstração, Em teste,
     Virou cliente, Não fechou) e, se houver prêmio, quando foi entregue.
   - O prêmio vem de plataforma/publico.indicacao (a NEXUM muda no CRM). Sem nada salvo lá,
     continua o texto que já aparecia: 1 mês grátis.
   - Só o administrador e o RH veem (o contador e os outros perfis não).
   Para voltar: tirar a linha <script src="modulos/rh-indicacao-20dez.js"> do index.html e do src/rh/index.modelo.html. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof modal !== 'function') return;
  const D = document;
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const svg = (p, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    presente: svg('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>', 22),
    indicar: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>', 16),
    link: svg('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>', 16),
    wa: svg('<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2-5.4A8.4 8.4 0 1 1 21 11.5z"/>', 16),
    lista: svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', 16)
  };
  const PADRAO = { premioAtivo: true, premio: '1 mês grátis na sua assinatura', regra: 'Lançado na sua licença quando o pagamento da empresa indicada for confirmado.' };
  const SIT = { nova: ['Recebida', 'n'], contato: ['Em contato', 'a'], demo: ['Demonstração', 'a'], teste: ['Em teste', 'a'], cliente: ['Virou cliente', 'ok'], perdida: ['Não fechou', 'x'] };
  const pode = () => !!(S.tenant && S.user && !S.user.contador && typeof can === 'function' && can('admin', 'rh'));
  const online = () => typeof FB_ON !== 'undefined' && FB_ON && typeof FB !== 'undefined' && FB.db;

  D.head.insertAdjacentHTML('beforeend', `<style id="ig2-css">
    #ig-p.ig2{position:relative;overflow:hidden;border:1px solid #D9E3F7;background:linear-gradient(120deg,#F4F8FF,#FFFFFF 62%)}
    .ig2-top{display:flex;gap:14px;align-items:flex-start}.ig2-ico{width:46px;height:46px;border-radius:14px;flex:none;display:grid;place-items:center;background:linear-gradient(135deg,#2E6BFF,#1A3FB8);color:#fff;box-shadow:0 8px 18px rgba(26,63,184,.25)}
    .ig2-top h2{margin:0 0 4px;font-size:18px}.ig2-top p{margin:0}.ig2-ac{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}
    .ig2-cod{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:10px;border:1px dashed #9DB4E8;background:#fff;font-size:13px}.ig2-cod b{font-size:15px;letter-spacing:.04em}
    .ig2-lst{display:grid;gap:8px;margin-top:14px}.ig2-it{display:flex;gap:10px;align-items:center;padding:10px 12px;border:1px solid var(--line,#E3E8F2);border-radius:12px;background:#fff}
    .ig2-it .t{flex:1;min-width:0}.ig2-it .t b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ig2-it .t small{color:#6B7280}
    .ig2-s{font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;white-space:nowrap;background:#EEF3FB;color:#1F3A93}.ig2-s.n{background:#F3F4F6;color:#4B5563}.ig2-s.ok{background:#E7F6EE;color:#13734A}.ig2-s.x{background:#FDECEC;color:#B3261E}
    .ig2-pr{font-size:12px;color:#8A5A00}.ig2-f{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ig2-f .full{grid-column:1/-1}.ig2-ok{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;margin-top:4px}
    .ig2-ok input{margin-top:3px}.ig2-vz{font-size:13px;color:#6B7280;margin:12px 0 0}
    @media (max-width:640px){.ig2-f{grid-template-columns:1fr}.ig2-top{flex-direction:column}}
  </style>`);

  let CFG = null, cfgEm = 0, MINHAS = null, minhasEm = 0;
  async function lerCfg() {
    if (CFG && Date.now() - cfgEm < 10 * 60e3) return CFG;
    if (!online()) return (CFG = PADRAO);
    try { const s = await FB.db.doc('plataforma/publico').get(); const d = s.exists ? s.data() : {}; CFG = d.indicacao ? { ...PADRAO, ...d.indicacao } : PADRAO; } catch (e) { CFG = CFG || PADRAO; }
    cfgEm = Date.now(); return CFG;
  }
  async function lerMinhas(forcar) {
    if (!online() || !S.tenant) return [];
    if (MINHAS && !forcar && Date.now() - minhasEm < 60e3) return MINHAS;
    try { const s = await FB.db.collection('indicacoes').where('tid', '==', S.tenant.id).limit(100).get(); MINHAS = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || ''))); }
    catch (e) { MINHAS = MINHAS || []; }
    minhasEm = Date.now(); return MINHAS;
  }
  const linkDe = () => { const c = String(S.tenant.id).toLowerCase(); return { c, u: `${(typeof NEXUM !== 'undefined' && NEXUM.site) || 'https://vendas.nexumdp.com.br/'}?ind=${encodeURIComponent(c)}` }; };
  const item = (x, cf) => { const s = SIT[x.status] || SIT.nova; return `<div class="ig2-it"><div class="t"><b>${E(x.empresa)}</b><small>${E(x.contato || '')}${x.criadoEm ? ' · indicada em ' + new Date(x.criadoEm).toLocaleDateString('pt-BR') : ''}</small>${cf.premioAtivo && x.status === 'cliente' ? `<div class="ig2-pr">${x.premio ? 'Prêmio entregue em ' + new Date(x.premio.entregueEm).toLocaleDateString('pt-BR') : 'Prêmio: a NEXUM vai entregar'}</div>` : ''}</div><span class="ig2-s ${s[1]}">${s[0]}</span></div>`; };

  async function painel(view) {
    if (!pode() || !view || view.querySelector('#ig-p')) return;
    const sec = D.createElement('section'); sec.className = 'panel ig2'; sec.id = 'ig-p'; view.appendChild(sec);
    const cf = await lerCfg(), l = await lerMinhas(), { c, u } = linkDe();
    if (!sec.isConnected) return;
    const cli = l.filter((x) => x.status === 'cliente').length;
    const txtWa = `Uso o NEXUM RH na ${S.tenant.nome} para ponto pelo rosto, folha e holerites no celular e recomendo. Teste grátis: ${u} (código de indicação ${c})`;
    sec.innerHTML = `<div class="ig2-top"><div class="ig2-ico">${I.presente}</div><div style="flex:1"><h2>${cf.premioAtivo && cf.premio ? `Indique o NEXUM e ganhe ${E(cf.premio)}` : 'Indique o NEXUM para outra empresa'}</h2>
        <p class="hint">${cf.premioAtivo && cf.premio ? E(cf.regra || 'Quando a empresa indicada assinar, a NEXUM te avisa e entrega o prêmio.') : 'Conhece uma empresa que pode usar o NEXUM RH? Indique e a nossa equipe entra em contato com ela.'}</p></div></div>
      <div class="ig2-ac"><button class="btn" id="ig2-nova">${I.indicar}Indicar uma empresa</button><button class="btn sec" id="ig-c">${I.link}Copiar meu link</button><a class="btn sec" href="https://wa.me/?text=${encodeURIComponent(txtWa)}" target="_blank" rel="noopener">${I.wa}Mandar pelo WhatsApp</a><span class="ig2-cod">Seu código: <b>${E(c)}</b></span></div>
      ${l.length ? `<h3 style="margin:16px 0 0;font-size:14px">Minhas indicações <span class="hint" style="font-weight:400">${l.length} no total${cli ? ` · ${cli} ${cli === 1 ? 'virou cliente' : 'viraram clientes'}` : ''}</span></h3><div class="ig2-lst">${l.slice(0, 3).map((x) => item(x, cf)).join('')}</div>${l.length > 3 ? `<button class="btn ghost sm" id="ig2-todas" style="margin-top:8px">${I.lista}Ver todas</button>` : ''}` : '<p class="ig2-vz">Você ainda não indicou nenhuma empresa por aqui.</p>'}`;
    sec.querySelector('#ig-c').onclick = async () => { try { await navigator.clipboard.writeText(u); toast('Link copiado.'); } catch (e) { toast(u); } };
    sec.querySelector('#ig2-nova').onclick = () => formulario(view);
    const td = sec.querySelector('#ig2-todas'); if (td) td.onclick = () => todas(cf);
  }
  function todas(cf) { modal('Minhas indicações', `<div class="ig2-lst" style="margin:0">${(MINHAS || []).map((x) => item(x, cf)).join('')}</div>`, { foot: '<button class="btn sec" data-close>Fechar</button>' }); }

  function formulario(view) {
    if (!online()) return toast('Na demonstração não dá para indicar. Entre com a sua empresa.', true);
    modal('Indicar uma empresa', `<p class="hint" style="margin-top:0">A equipe da NEXUM entra em contato com a empresa indicada e você acompanha aqui a situação de cada indicação.</p>
      <form id="ig2-form" class="ig2-f" novalidate>
        <div class="fld full"><label for="ig2-emp">Nome da empresa indicada</label><input class="inp" id="ig2-emp" name="empresa" maxlength="120" required autocomplete="off"></div>
        <div class="fld"><label for="ig2-cont">Nome do contato</label><input class="inp" id="ig2-cont" name="contato" maxlength="120" required autocomplete="off"></div>
        <div class="fld"><label for="ig2-tel">WhatsApp do contato</label><input class="inp" id="ig2-tel" name="whatsapp" data-mask="tel" inputmode="tel" placeholder="(45) 99999-9999" required></div>
        <div class="fld"><label for="ig2-mail">E-mail <span class="hint">(se souber)</span></label><input class="inp" id="ig2-mail" name="email" type="email" maxlength="120" autocomplete="off"></div>
        <div class="fld"><label for="ig2-fun">Quantos funcionários</label><select class="inp" id="ig2-fun" name="funcionarios"><option value="">Não sei</option><option>1 a 10</option><option>11 a 50</option><option>51 a 100</option><option>Mais de 100</option></select></div>
        <div class="fld full"><label for="ig2-obs">Observação <span class="hint">(opcional)</span></label><textarea class="inp" id="ig2-obs" name="obs" rows="2" maxlength="300" placeholder="Ex.: rede de 3 lojas, ainda faz o ponto no papel"></textarea></div>
        <label class="ig2-ok full"><input type="checkbox" id="ig2-ac" name="ok"><span>A pessoa indicada sabe que a NEXUM vai entrar em contato com ela.</span></label>
      </form>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ig2-env">Enviar indicação</button>', onMount: (m) => {
        try { if (typeof masks === 'function') masks(m); } catch (e) { self.__eng && __eng(e); }
        const bt = m.querySelector('#ig2-env');
        bt.onclick = async () => {
          const v = (id) => m.querySelector(id).value.trim(), emp = v('#ig2-emp'), cont = v('#ig2-cont'), tel = v('#ig2-tel').replace(/\D/g, ''), mail = v('#ig2-mail'), fun = v('#ig2-fun'), obs = v('#ig2-obs');
          if (emp.length < 2) return toast('Escreva o nome da empresa indicada.', true);
          if (cont.length < 2) return toast('Escreva o nome do contato.', true);
          if (tel.length < 10 || tel.length > 11) return toast('Confira o WhatsApp: DDD e número.', true);
          if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return toast('Confira o e-mail ou deixe em branco.', true);
          if (!m.querySelector('#ig2-ac').checked) return toast('Confirme que a pessoa sabe que a NEXUM vai entrar em contato.', true);
          if ((MINHAS || []).some((x) => String(x.whatsapp || '').slice(-8) === tel.slice(-8) && x.status !== 'perdida')) return toast('Você já indicou este WhatsApp. Acompanhe em Minhas indicações.', true);
          bt.disabled = true; bt.textContent = 'Enviando…';
          try {
            const ref = FB.db.collection('indicacoes').doc(), em = new Date().toISOString(), uidA = FB.auth && FB.auth.currentUser ? FB.auth.currentUser.uid : '', autor = String(S.user.nome || '').slice(0, 120);
            const b = FB.db.batch();
            b.set(ref, { tid: S.tenant.id, empresaIndicante: String(S.tenant.nome || '').slice(0, 160), uid: uidA, autor, empresa: emp.slice(0, 120), contato: cont.slice(0, 120), whatsapp: tel, email: mail.slice(0, 120), funcionarios: fun, obs: obs.slice(0, 300), status: 'nova', criadoEm: em, consentimento: true, leadId: ref.id });
            b.set(FB.db.collection('leads').doc(ref.id), { nome: cont.slice(0, 120), whatsapp: tel, empresa: emp.slice(0, 120), funcionarios: fun, resumo: `Indicada por ${String(S.tenant.nome || '').slice(0, 80)} pelo NEXUM RH.${mail ? ' E-mail: ' + mail.slice(0, 80) + '.' : ''}${obs ? ' ' + obs.slice(0, 250) : ''}`.slice(0, 490), plano: '', status: 'novo', origem: 'Indicação pelo NEXUM RH', em, conversa: [], indicadoPor: String(S.tenant.id).slice(0, 59) });
            await b.commit();
            try { if (typeof audit === 'function') audit(`Indicou a empresa ${emp} para a NEXUM`); } catch (e) { self.__eng && __eng(e); }
            closeModal(); toast('Indicação enviada. A equipe da NEXUM vai entrar em contato.');
            MINHAS = null; const p = view && view.querySelector('#ig-p'); if (p) p.remove(); painel(view);
          } catch (e) { bt.disabled = false; bt.textContent = 'Enviar indicação'; toast(e && e.code === 'permission-denied' ? 'Não foi possível enviar agora. Tente de novo mais tarde ou fale com o suporte.' : (typeof FB.erro === 'function' ? FB.erro(e) : 'Não foi possível enviar.'), true); }
        };
      } });
  }

  /* troca o quadro antigo do início (mesmo lugar e mesmo id, para a opção "Esconder do Dashboard" continuar valendo) */
  window.painelIndique = function (view) { try { painel(view); } catch (e) { self.__eng && __eng(e); } };
})();
