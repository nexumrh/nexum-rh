async function novoTenant(a, e) {
    const o = e || a.empresa.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 12) || "empresa";
    let t = e || o + Math.floor(100 + 900 * Math.random());
    const s = Store.tenants();
    for (;!e && s.some(a => a.id === t); ) t = o + Math.floor(100 + 900 * Math.random());
    const i = {
        id: t,
        nome: a.empresa,
        cnpj: a.cnpj || "",
        telefone: a.telefone || "",
        email: a.email || "",
        aceiteTermos: {
            versao: "1.0",
            em: (new Date).toISOString()
        },
        plano: a.plano || "profissional",
        trial: !0,
        criadoEm: iso(hoje()),
        expira: iso(addD(hoje(), NEXUM.trialDias))
    };
    return Store.saveTenants([ ...s.filter(a => a.id !== t), i ]), Store.set(t, "users", [ {
        id: uid(),
        nome: a.nome,
        email: a.email,
        role: "admin",
        hash: await sha(t + ":" + a.senha),
        ativo: !0
    } ]), Store.set(t, "config", {
        empresa: {
            nome: a.empresa,
            cnpj: a.cnpj || "",
            cidade: "",
            endereco: "",
            responsavel: a.nome
        },
        tabelas: JSON.parse(JSON.stringify(TAB_PADRAO)),
        jornada: 44
    }), [ "colab", "ponto", "ferias", "folhas", "ocorr", "audit" ].forEach(a => Store.set(t, a, [])), 
    i;
}

function entrar(a, e) {
    S.tenant = a, S.user = e, localStorage.setItem("nexum:ultimo", a.id), sessionStorage.setItem("nexum:sess", JSON.stringify({
        t: a.id,
        u: e.id
    })), load(), stopNet(), renderApp();
}

function sair() {
    {
        const a = document.getElementById("ct-bar");
        a && a.remove();
    }
    sessionStorage.removeItem("nexum:sess"), S.tenant = S.user = null, FB_ON && (FB.fechar(), 
    FB.auth.signOut()), renderAuth();
}

async function fbCriarEmpresa(a, e) {
    const o = e.querySelector("button[type=submit]");
    o.disabled = !0, FB.criando = !0;
    try {
        const e = await FB.auth.createUserWithEmailAndPassword(a.email, a.senha), o = e.user.uid, t = (a.empresa.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 10) || "empresa") + Math.random().toString(36).slice(2, 6), s = FB.db.batch();
        s.set(FB.db.doc(`tenants/${t}`), {
            nome: a.empresa,
            cnpj: a.cnpj || "",
            telefone: a.telefone || "",
            email: a.email,
            aceiteTermos: {
                versao: "1.0",
                em: (new Date).toISOString()
            },
            plano: a.plano || "profissional",
            trial: !0,
            criadoEm: iso(hoje()),
            ownerUid: o,
            expiraTs: firebase.firestore.Timestamp.fromDate(addD(hoje(), NEXUM.trialDias))
        }), s.set(FB.db.doc(`users/${o}`), {
            tenantId: t,
            tipo: "rh",
            role: "admin",
            nome: a.nome,
            email: a.email,
            ativo: !0
        }), await s.commit();
        const i = FB.db.batch();
        i.set(FB.db.doc(`tenants/${t}/meta/config`), FB.enc({
            empresa: {
                nome: a.empresa,
                cnpj: a.cnpj || "",
                cidade: "",
                endereco: "",
                responsavel: a.nome
            },
            tabelas: JSON.parse(JSON.stringify(TAB_PADRAO)),
            jornada: 44
        })), i.set(FB.db.doc(`tenants/${t}/users/${o}`), {
            id: o,
            nome: a.nome,
            email: a.email,
            role: "admin",
            ativo: !0
        }), await i.commit(), FB.criando = !1, await fbEntrarRH(e.user), toast(`Empresa criada. Código para o portal dos colaboradores: ${t}`);
    } catch (a) {
        FB.criando = !1, toast(FB.erro(a), !0), o.disabled = !1;
    }
}

async function fbEntrarRH(a) {
    try {
        const e = await FB.db.doc(`users/${a.uid}`).get();
        if (e.exists && "contador" === e.data().tipo) return !1 === e.data().ativo ? (await FB.auth.signOut(), 
        toast("Seu acesso de contador foi bloqueado.", !0)) : painelContador(a, e.data());
        if (!e.exists || "rh" !== e.data().tipo) return await FB.auth.signOut(), toast("Este login não é de um usuário do RH. Colaboradores entram pelo Portal.", !0);
        const o = e.data();
        if (!1 === o.ativo) return await FB.auth.signOut(), toast("Seu acesso foi bloqueado pelo administrador.", !0);
        const t = await FB.db.doc(`tenants/${o.tenantId}`).get(), s = FB.tenant(t), i = t.data() || {};
        if (await FB.abrir(s.id, COLS), !(i.ownerUid !== a.uid || FB.cache.config && FB.cache.config.tabelas)) try {
            const e = {
                empresa: {
                    nome: i.nome || "",
                    cnpj: i.cnpj || "",
                    cidade: i.cidade || "",
                    endereco: "",
                    responsavel: o.nome
                },
                tabelas: JSON.parse(JSON.stringify(TAB_PADRAO)),
                jornada: 44,
                ...FB.cache.config || {}
            };
            if (await FB.db.doc(`tenants/${s.id}/meta/config`).set(FB.enc(e)), FB.cache.config = e, 
            !(FB.cache.users || []).some(e => e.id === a.uid)) {
                const e = {
                    id: a.uid,
                    nome: o.nome,
                    email: o.email,
                    role: "admin",
                    ativo: !0
                };
                await FB.db.doc(`tenants/${s.id}/users/${a.uid}`).set(e), FB.cache.users = [ ...FB.cache.users || [], e ];
            }
            setTimeout(() => toast(`Bem-vindo(a)! Código da empresa para o Portal do Colaborador: ${s.id}`), 600);
        } catch (a) {
            console.warn("[NEXUM] preparar empresa", a);
        }
        entrar(s, {
            id: a.uid,
            nome: o.nome,
            email: o.email,
            role: o.role,
            ativo: !0
        }), FB.unTenant && FB.unTenant(), FB.unTenant = FB.db.doc(`tenants/${s.id}`).onSnapshot(a => {
            if (!a.exists || !S.tenant || S.tenant.id !== s.id) return;
            const e = FB.tenant(a), o = [ "plano", "trial", "suspenso", "bloqueado", "expira" ].some(a => e[a] !== S.tenant[a]);
            Object.assign(S.tenant, e), o && (renderApp(), toast(licenca().ativa ? "Sua licença foi atualizada." : "A licença desta empresa mudou."));
        }, () => {});
    } catch (a) {
        FB.falhou(a), await FB.auth.signOut();
    }
}

let netRAF = null;

function startNet() {
    const a = $("#net");
    if (!a) return;
    const e = a.getContext("2d"), o = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t, s, i;
    const n = () => {
        const o = a.getBoundingClientRect(), n = devicePixelRatio || 1;
        t = o.width, s = o.height, a.width = t * n, a.height = s * n, e.setTransform(n, 0, 0, n, 0, 0);
        const r = Math.round(t * s / 11e3);
        i = Array.from({
            length: r
        }, () => ({
            x: Math.random() * t,
            y: Math.random() * s,
            vx: .25 * (Math.random() - .5),
            vy: .25 * (Math.random() - .5),
            r: Math.random() < .12 ? 3 : 1.6
        }));
    }, r = () => {
        e.clearRect(0, 0, t, s);
        for (const a of i) o || (a.x += a.vx, a.y += a.vy, (a.x < 0 || a.x > t) && (a.vx *= -1), 
        (a.y < 0 || a.y > s) && (a.vy *= -1));
        for (let a = 0; a < i.length; a++) for (let o = a + 1; o < i.length; o++) {
            const t = i[a], s = i[o], n = Math.hypot(t.x - s.x, t.y - s.y);
            n < 120 && (e.strokeStyle = `rgba(77,141,255,${.35 * (1 - n / 120)})`, e.lineWidth = 1, 
            e.beginPath(), e.moveTo(t.x, t.y), e.lineTo(s.x, s.y), e.stroke());
        }
        for (const a of i) e.fillStyle = a.r > 2 ? "#4D8DFF" : "rgba(255,255,255,.55)", 
        e.beginPath(), e.arc(a.x, a.y, a.r, 0, 7), e.fill();
        o || (netRAF = requestAnimationFrame(r));
    };
    n(), r(), window.onresize = () => {
        n(), o && r();
    };
}

function stopNet() {
    netRAF && cancelAnimationFrame(netRAF), netRAF = null, window.onresize = null;
}

function renderApp() {
    setTimeout(suporteIniciar, 0), setTimeout(avisosChecar, 400);
    const a = licenca();
    if (a.bloqueada) return telaBloqueio(a);
    const e = NAV.filter(a => a[2].includes(S.user.role));
    e.some(a => a[0] === S.view) || (S.view = e[0][0]);
    let o = "";
    if (DEMO ? o = `<div class="banner" style="background:#EEF3FF;color:#1C2E7A"><b>Demonstração:</b> os dados são fictícios e ficam só neste navegador. Mexa à vontade. <a href="${location.pathname}#criar" onclick="setTimeout(()=>location.reload(),30)" style="color:inherit;font-weight:700">Criar minha conta grátis</a> · <a href="${NEXUM.site}#planos" style="color:inherit;font-weight:700">Ver planos</a></div>` : a.suspenso ? o = `<div class="banner bad">O acesso desta empresa está suspenso. O sistema está em modo somente leitura. ${NEXUM.suporte ? `Fale com o suporte: <a href="https://wa.me/55${NEXUM.suporte.replace(/\D/g, "")}" target="_blank" rel="noopener" style="color:inherit;font-weight:700">WhatsApp</a>.` : "Fale com o suporte da NEXUM."}</div>` : a.ativa ? a.tolerancia ? o = `<div class="banner">Pagamento pendente: a licença venceu em ${fd(S.tenant.expira)}. O sistema funciona normalmente até ${addD(pd(S.tenant.expira), REGUA.tolerancia).toLocaleDateString("pt-BR")}; depois, fica somente para consulta. ${can("admin") ? linkPagar() ? `<a href="${linkPagar()}" target="_blank" rel="noopener" style="color:inherit;font-weight:700">Pagar agora</a>` : "Renove em Configurações > Plano." : "Avise o administrador."}</div>` : a.trial && a.dias <= 5 && (o = `<div class="banner">Seu teste grátis termina em ${a.dias} dia${1 === a.dias ? "" : "s"}.</div>`) : o = `<div class="banner bad">Sua licença venceu em ${fd(S.tenant.expira)}. O sistema está em modo somente leitura e o ponto pelo portal está suspenso. Em ${addD(pd(S.tenant.expira), REGUA.leitura + 1).toLocaleDateString("pt-BR")}, o acesso será bloqueado. ${can("admin") ? linkPagar() ? `<a href="${linkPagar()}" target="_blank" rel="noopener" style="color:inherit;font-weight:700">Pagar agora</a> ou renove em Configurações > Plano.` : "Renove em Configurações > Plano." : "Fale com o administrador."}</div>`, 
    !o && S.tenant.cobrancaAberta && S.tenant.cobrancaAberta.fatura && can("admin")) {
        const a = S.tenant.cobrancaAberta;
        o = `<div class="banner" style="background:#EAF1FF;border-color:#C9D6F2;color:#14203D">A cobrança da renovação já está disponível: <b>${brl(+a.valor || 0)}</b>, vence em ${fd(a.vencimento)}. Pague com PIX, boleto ou cartão e a renovação é automática. <a href="${esc(a.fatura)}" target="_blank" rel="noopener" style="color:#1F5FE8;font-weight:700">Pagar agora</a></div>`;
    }
    $("#root").innerHTML = `\n  <div class="app">\n    <aside class="side" id="side">\n      <div class="brand"><img class="marca" src="${LOGO_MARCA}" alt="NEXUM"><span class="brand-sub">RH</span></div>\n      <nav class="nav" id="nav">${menuHTML(e)}</nav>\n      <div class="side-foot">\n        <div class="who">${esc(S.user.nome)}</div><div class="role">${ROLES[S.user.role]} · ${esc(S.tenant.nome)}</div>\n        <div class="nav" style="margin-top:10px"><button id="b-sair">${I.p(ICO.sair)}<span>Sair</span></button></div>\n      </div>\n    </aside>\n    <div class="main">\n      ${o}\n      <header class="top">\n        <button class="menu-btn" id="b-menu" aria-label="Abrir menu" style="width:36px;height:36px">${I.p(ICO.menu)}</button>\n        <h1 id="t-view"></h1>${FB_ON ? '<span class="sync" id="t-sync"></span>' : ""}<span class="sp"></span>\n        <div class="busca"><input class="inp" id="q-glob" placeholder="Buscar colaborador" aria-label="Buscar colaborador" autocomplete="off"><div class="busca-res hidden" id="q-res"></div></div>\n        <select class="tb hidden" id="b-loja" aria-label="Filtrar por loja"></select>\n        <button class="tb" id="b-busca" title="Atalho: Ctrl+K">Ir para…</button><button class="tb" id="b-aten">Atenção <span class="bdg" id="bdg-aten"></span></button>\n        <button class="tb b-instalar${instalado() ? " hidden" : ""}" id="b-inst" title="Instalar o NEXUM RH como aplicativo">Instalar app</button>\n        <button class="tb" id="b-tema" aria-label="Alternar modo escuro">◐</button>\n        ${can("admin", "rh") && podeEditar() ? '<button class="tb" id="b-portal"></button>' : ""}\n        <span class="pill ${a.ativa ? a.trial ? "warn" : "ok" : "bad"}">${a.plano.nome}${a.trial ? " · teste" : ""}</span>\n      </header>\n      <main class="content"><div class="wrap" id="view"></div></main>\n    </div>\n  </div>`, 
    $$(".side .nav button[data-v]").forEach(a => a.onclick = () => go(a.dataset.v)), 
    $$(".side .nav-g").forEach(a => a.onclick = e => {
        e.stopPropagation(), abrirGrupo(a.parentElement.dataset.g);
    }), $("#b-sair").onclick = sair, $("#b-menu").onclick = a => {
        a.stopPropagation(), $("#side").classList.toggle("open");
    }, document.onclick = a => {
        const e = $("#side");
        e && e.classList.contains("open") && !e.contains(a.target) && e.classList.remove("open");
    }, go(S.view), atualizarBadge(), montarTopo(), registrarLoginRH(), sincDiretorio(), 
    carregarPlataforma();
}

const CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>', grupoDe = a => (NAV.find(e => e[0] === a) || [])[3] || "";

function gruposAbertos() {
    try {
        return JSON.parse(localStorage.getItem("nexum:menu")) || null;
    } catch (a) {
        return null;
    }
}

function menuHTML(a) {
    a = a.reduce((a, e) => {
        const o = e[3];
        if (o && a.length && a[a.length - 1][3] !== o) {
            let t = -1;
            if (a.forEach((a, e) => {
                a[3] === o && (t = e);
            }), t >= 0) return a.splice(t + 1, 0, e), a;
        }
        return a.push(e), a;
    }, []);
    const e = gruposAbertos(), o = grupoDe(S.view), t = ([a, e]) => `<button data-v="${a}" class="${S.view === a ? "on" : ""}">${I.p(ICO[a])}<span>${e}</span><span class="bdg" id="bdg-${a}"></span></button>`;
    let s = "", i = 0;
    for (;i < a.length; ) {
        const n = a[i][3];
        if (!n) {
            s += t(a[i]), i++;
            continue;
        }
        const r = [];
        for (;i < a.length && a[i][3] === n; ) r.push(a[i++]);
        const d = n === o || !!e && e.includes(n), l = "g-" + n.normalize("NFD").replace(/[^A-Za-z]/g, "").toLowerCase();
        s += `<div class="nav-sec${d ? " aberto" : ""}" data-g="${n}"><button class="nav-g" aria-expanded="${d}" aria-controls="${l}"><span>${n}</span><span class="bdg bdg-g"></span>${CHEV}</button><div class="nav-itens" id="${l}"><div>${r.map(t).join("")}</div></div></div>`;
    }
    return s;
}

function abrirGrupo(a, e) {
    const o = $(`.nav-sec[data-g="${a}"]`);
    if (!o) return;
    const t = void 0 === e ? !o.classList.contains("aberto") : e;
    o.classList.toggle("aberto", t), $(".nav-g", o).setAttribute("aria-expanded", t), 
    localStorage.setItem("nexum:menu", JSON.stringify($$(".nav-sec.aberto").map(a => a.dataset.g)));
}

function atualizarBadge() {
    const a = (a, e) => {
        const o = $("#bdg-" + a);
        o && (o.textContent = e || "");
    };
    a("portal", S.data.solic.filter(a => "pendente" === a.status).length), a("chat", S.data.chat.filter(a => "colab" === a.de && !a.lido).length), 
    a("bio", revisoesPend().length + S.data.faces.filter(a => "pendente" === a.status).length + S.data.dispositivos.reduce((a, e) => a + Object.keys(e.pedidos || {}).length, 0)), 
    a("adm", S.data.admis.filter(a => "andamento" === a.status).length), $$(".nav-sec").forEach(a => {
        const e = $$(".nav-itens .bdg", a).reduce((a, e) => a + (parseInt(e.textContent) || 0), 0);
        $(".bdg-g", a).textContent = e || "";
    });
}

function go(a) {
    if (!document.getElementById("view")) return;
    clearInterval(S.timer), clearInterval(S.relogio), S.view = a, $$(".side .nav button[data-v]").forEach(e => e.classList.toggle("on", e.dataset.v === a)), 
    grupoDe(a) && !$(`.nav-sec[data-g="${grupoDe(a)}"].aberto`) && abrirGrupo(grupoDe(a), !0), 
    $("#side").classList.remove("open"), $("#t-view").textContent = (NAV.find(e => e[0] === a) || [])[1] || "";
    const e = $("#view");
    e.innerHTML = "", {
        dash: a => {
            vDash(a), atalhosDash(a);
        },
        tempo: vTempo,
        colab: vColab,
        ponto: vPonto,
        bio: vBio,
        atest: a => vOcorr(a, "", {
            tipo: "atestado"
        }),
        desemp: vDesempenho,
        atend: vAtend,
        ferias: a => {
            vFerias(a), podeEditar() && (a.insertAdjacentHTML("afterbegin", '<div class="row end" style="margin-bottom:10px"><button class="btn sec" id="fe-col">Férias coletivas</button></div>'), 
            $("#fe-col", a).onclick = feriasColetivas);
        },
        bh: a => {
            vPortal(a, "bh", !0), painelAcoesBH(a);
        },
        abs: vAbs,
        adv: a => vOcorr(a, "", {
            tipo: "advertencia"
        }),
        susp: a => vOcorr(a, "", {
            tipo: "suspensao"
        }),
        com: a => vPortal(a, "avisos", !0),
        chat: a => vPortal(a, "chat", !0),
        portal: a => {
            vPortal(a), painelPedSenha(a);
        },
        fin: vFin,
        adiant: a => {
            vAdiant(a), painelLimiteVale(a);
        },
        folha: a => {
            vFolha(a), $("#fm-b", a) || (a.insertAdjacentHTML("afterbegin", '<div class="row" style="margin-bottom:12px"><span class="sp"></span><button class="btn sec" id="fm-c2">Enviar ao contador</button><button class="btn" id="fm-b">Fechamento do mês</button></div>'), 
            $("#fm-b", a).onclick = () => fechamentoGuiado(S.folhaComp || compPadrao()), $("#fm-c2", a).onclick = () => modalContador(S.folhaComp || compPadrao()));
        },
        recr: a => painelTercRH(a),
        adm: a => {
            vAdm(a), painelAdmRec(a);
        },
        resc: a => {
            vDem(a), painelPrazosResc(a), painelPortalDeslig(a), a.insertAdjacentHTML("afterbegin", '<div class="row" style="margin-bottom:12px"><b>Central do desligamento</b><span class="sp"></span><button class="btn sec sm" id="rs-av">Aviso prévio</button><button class="btn sec sm" id="rs-np">Não prorrogação da experiência</button><button class="btn sec sm" id="rs-cd">Carta de dispensa</button><button class="btn sec sm" id="rs-13">Calculadora de 13º</button><button class="btn sec sm" id="rs-ra">Reativar desligado</button></div><p class="hint" style="margin:-4px 0 12px">Abaixo fica a calculadora de rescisão: ao registrar, ela gera o TRCT completo e a carta da modalidade escolhida e envia ao portal.</p>'), 
            $("#rs-av", a).onclick = () => modalDocsResc("aviso"), $("#rs-np", a).onclick = () => modalDocsResc("naoprorrog"), 
            $("#rs-cd", a).onclick = modalCartaDispensa, $("#rs-13", a).onclick = modal13, $("#rs-ra", a).onclick = modalReativar;
        },
        afast: vAfast,
        benef: a => vBenef(a),
        jornada: a => vJornada(a),
        sst: a => {
            vSST(a), painelExames(a);
        },
        obrig: a => vObrig(a),
        ia: vIA,
        agenda: vAgenda,
        docs: vTpl,
        relat: a => {
            vRelat(a), painelLojas(a), painelSaidas(a), a.insertAdjacentHTML("afterbegin", '<div class="row" style="margin-bottom:14px"><span class="hint">Arquivos e documentos legais</span><span class="sp"></span><button class="btn" id="rl-rs">Resumo do mês</button><button class="btn sec" id="rl-ct">Pacote do contador</button><button class="btn sec" id="rl-ir">Informes de rendimentos</button><button class="btn sec" id="rl-afd">Arquivos fiscais do ponto (AFD/AEJ)</button></div>'), 
            $("#rl-afd", a).onclick = modalFiscal, $("#rl-rs", a).onclick = () => modalResumo(), 
            $("#rl-ct", a).onclick = () => modal("Pacote do contador", `<p class="hint" style="margin-top:0">Uma planilha com folha, admissões, desligamentos, férias, afastamentos, pensões e vale-transporte do mês, pronta para o contador importar ou conferir.</p><input class="inp" type="month" id="pc-c" value="${iso(addM(hoje(), -1)).slice(0, 7)}" style="width:auto">`, {
                foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pc-ok">Baixar planilha</button>',
                onMount: a => $("#pc-ok", a).onclick = async () => {
                    try {
                        await pacoteContador($("#pc-c", a).value), closeModal();
                    } catch (a) {
                        toast("Não foi possível carregar o gerador de planilhas. Verifique a internet.", !0);
                    }
                }
            }), $("#rl-ir", a).onclick = modalInformes;
        },
        venc: vVenc,
        trein: vTrein,
        loja: vLoja,
        reuniao: vReunioes,
        planfer: a => vPlanFer(a),
        conv: vConv,
        comis: a => vComis(a),
        etica: vEtica,
        audit: vAudit,
        ocorr: a => vOcorr(a, "", {
            contratados: !0
        }),
        config: vConfig,
        onb: vOnb,
        risco: vRisco,
        leis: vLeis,
        escdom: vEscDom,
        patri: vPatri,
        compras: vCompras,
        consig: vConsig,
        quebra: vQuebra,
        expcont: vExpCont,
        ranking: vRanking,
        elogios: vElogios,
        clube: vClube,
        psi: a => vPsi(a),
        passivo: vPassivo,
        exfunc: vExFunc,
        sug: vSug
    }[a](e), atualizarBadge(), $(".content").scrollTop = 0;
}

function vDash(a) {
    const e = ativos(), o = hoje(), t = o.getMonth(), s = S.data.colab.filter(a => {
        const e = pd(a.admissao);
        return e && e.getMonth() === t && e.getFullYear() === o.getFullYear();
    }).length, i = e.reduce((a, e) => a + num(e.salario), 0), n = alertasGerais(), r = e.filter(a => a.nascimento && pd(a.nascimento).getMonth() === t).sort((a, e) => pd(a.nascimento).getDate() - pd(e.nascimento).getDate()), d = S.data.ocorr.slice().sort((a, e) => e.data.localeCompare(a.data)).slice(0, 5);
    a.innerHTML = `\n    <div class="kpis">\n      <div class="kpi"><b>${e.length}</b><span>colaboradores ativos</span></div>\n      <div class="kpi"><b>${s}</b><span>admissões neste mês</span></div>\n      <div class="kpi"><b>${n.filter(a => "mut" !== a.cls).length}</b><span>prazos pedindo atenção</span></div>\n      <div class="kpi"><b style="font-size:22px">${brl(i)}</b><span>salários base somados</span></div>\n    </div>\n    <div class="cols">\n      <section class="panel"><h2>Precisa de atenção</h2>\n        ${n.length ? `<ul class="list lista-aten">${n.slice(0, 10).map(a => `<li class="link" style="cursor:pointer" data-go="${a.v || ""}|${a.aba || ""}"><span class="pill ${a.cls}">${"bad" === a.cls ? "Vencido" : "warn" === a.cls ? "Prazo" : "Cadastro"}</span><div class="t"><div>${esc(a.t)}</div><div>${esc(a.s)}</div></div></li>`).join("")}</ul>` : '<div class="empty"><b>Tudo em dia</b>Nenhum prazo de experiência, férias ou cadastro pendente.</div>'}\n      </section>\n      <div>\n        <section class="panel"><h2>Aniversariantes do mês</h2>\n          ${r.length ? `<ul class="list">${r.map(a => `<li>${avatar(a)}<div class="t"><div>${esc(a.nome)}</div><div>${pd(a.nascimento).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long"
    })}</div></div></li>`).join("")}</ul>` : '<div class="empty">Ninguém faz aniversário este mês.</div>'}\n        </section>\n        <section class="panel"><h2>Últimas ocorrências</h2>\n          ${d.length ? `<ul class="list">${d.map(a => `<li><div class="t"><div>${esc((colabById(a.colabId) || {}).nome || "Colaborador removido")}</div><div>${TIPOS_OCORR[a.tipo]} · ${fd(a.data)}</div></div></li>`).join("")}</ul>` : '<div class="empty">Nenhuma ocorrência registrada.</div>'}\n        </section>\n      </div>\n    </div>`, 
    a.insertAdjacentHTML("afterbegin", painelPassos()), ligarPassos(a), $$("[data-go]", a).forEach(a => a.onclick = () => {
        const [e, o] = a.dataset.go.split("|");
        e && (o && (S.bioAba = o, "audit" === e && (S.audAba = o)), go(e));
    });
}

const TIPOS_CONTRATO = {
    clt: "CLT prazo indeterminado",
    experiencia: "Experiência (45 + 45 dias)",
    estagio: "Estágio",
    aprendiz: "Jovem aprendiz",
    pj: "Autônomo / PJ"
};

function vColab(a, e = {
    q: "",
    st: "ativo"
}) {
    const o = S.data.colab.filter(a => noEscopoLoja(a) && ("todos" === e.st || ("ativo" === e.st ? "desligado" !== a.status : "desligado" === a.status)) && (!e.q || [ a.nome, a.cargo, a.depto, a.cpf ].join(" ").toLowerCase().includes(e.q.toLowerCase()))).sort((a, e) => a.nome.localeCompare(e.nome)), t = licenca(), s = podeEditar() && can("admin", "rh");
    S.sel = S.sel || new Set, [ ...S.sel ].forEach(a => {
        colabById(a) || S.sel.delete(a);
    });
    const i = [ ...S.sel ].map(colabById).filter(Boolean);
    a.innerHTML = `${s && i.length ? `<div class="lote-bar"><b>${i.length} selecionado${i.length > 1 ? "s" : ""}</b><span class="sp"></span><button class="btn sec sm" data-lote="portal">Liberar portal</button><button class="btn sec sm" data-lote="escala">Mudar escala</button><button class="btn sec sm" data-lote="reajuste">Reajuste salarial</button><button class="btn sec sm" data-lote="doc">Enviar documento</button><button class="btn sec sm" data-lote="csv">Exportar</button><button class="btn ghost sm" data-lote="limpar">Limpar seleção</button></div>` : ""}\n    <div class="row" style="margin-bottom:16px">\n      <input class="inp" id="c-q" placeholder="Buscar por nome, cargo, setor ou CPF" value="${esc(e.q)}" style="max-width:340px" aria-label="Buscar colaborador">\n      <select class="inp" id="c-st" style="width:auto" aria-label="Situação">${opts([ [ "ativo", "Ativos" ], [ "desligado", "Desligados" ], [ "todos", "Todos" ] ], e.st)}</select>\n      <span class="sp"></span>\n      <span class="hint">${ativos().length} de ${t.plano.limite > 9999 ? "∞" : t.plano.limite} no plano</span>\n      ${podeEditar() && can("admin", "rh") ? '<button class="btn sec" id="c-imp">Importar planilha</button><button class="btn" id="c-novo">Cadastrar colaborador</button>' : ""}\n    </div>\n    ${o.length ? `<div class="tbl-wrap"><table>\n      <thead><tr>${s ? `<th style="width:34px"><input type="checkbox" id="c-all" aria-label="Selecionar todos" ${o.length && o.every(a => S.sel.has(a.id)) ? "checked" : ""}></th>` : ""}<th>Colaborador</th><th>Setor</th><th>Contrato</th><th>Admissão</th><th class="n">Salário</th><th>Situação</th><th></th></tr></thead>\n      <tbody>${o.map(a => `<tr class="${S.sel.has(a.id) ? "sel" : ""}">${s ? `<td><input type="checkbox" data-sel="${a.id}" aria-label="Selecionar ${esc(a.nome)}" ${S.sel.has(a.id) ? "checked" : ""}></td>` : ""}\n        <td><div class="name-cell">${avatar(a)}<div><b>${esc(a.nome)}</b><small>${esc(a.cargo || "—")}${a.loja ? " · " + esc(((S.data.config.lojas || []).find(e => e.id === a.loja) || {}).nome || "") : ""}</small>${faltando(a).length ? `<small style="color:var(--warn)">cadastro ${pctCadastro(a)}% · faltam ${faltando(a).length} dados</small>` : ""}</div></div></td>\n        <td>${esc(a.depto || "—")}</td><td>${esc((TIPOS_CONTRATO[a.tipo] || "").split(" (")[0])}<div class="hint">${esc(escalaDe(a, S.data.config).nome)}</div></td><td>${fd(a.admissao)}</td>\n        <td class="n">${can("gestor") ? "•••" : brl(a.salario)}</td>\n        <td>${"desligado" === a.status ? '<span class="pill mut">Desligado</span>' : "afastado" === a.status ? '<span class="pill warn">Afastado</span>' : '<span class="pill ok">Ativo</span>'}</td>\n        <td class="n"><button class="btn ghost sm" data-ver="${a.id}">Abrir</button></td></tr>`).join("")}</tbody></table></div>` : `<div class="panel empty"><b>${S.data.colab.length ? "Nenhum resultado" : "Nenhum colaborador cadastrado"}</b>${S.data.colab.length ? "Ajuste a busca ou a situação selecionada." : "Cadastre o primeiro colaborador para começar a usar ponto, férias e folha."}</div>`}`;
    const n = $("#c-q", a);
    n.oninput = () => {
        const o = n.selectionStart;
        vColab(a, {
            ...e,
            q: n.value
        });
        const t = $("#c-q", a);
        t.focus(), t.setSelectionRange(o, o);
    }, $("#c-st", a).onchange = o => vColab(a, {
        ...e,
        st: o.target.value
    });
    const r = $("#c-novo", a);
    r && (r.onclick = () => formColab());
    const d = $("#c-imp", a);
    d && (d.onclick = importarColab), $$("[data-ver]", a).forEach(a => a.onclick = () => verColab(a.dataset.ver));
    const l = () => vColab(a, e);
    $$("[data-sel]", a).forEach(a => a.onchange = () => {
        a.checked ? S.sel.add(a.dataset.sel) : S.sel.delete(a.dataset.sel), l();
    });
    const c = $("#c-all", a);
    c && (c.onchange = () => {
        o.forEach(a => c.checked ? S.sel.add(a.id) : S.sel.delete(a.id)), l();
    }), $$("[data-lote]", a).forEach(a => a.onclick = () => {
        const e = a.dataset.lote, o = [ ...S.sel ].map(colabById).filter(Boolean);
        return "limpar" === e ? (S.sel.clear(), l()) : "escala" === e ? loteEscala(o, l) : "reajuste" === e ? loteReajuste(o, l) : "portal" === e ? lotePortal(o, l) : "doc" === e ? loteDoc(o) : void ("csv" === e && baixar(`funcionarios_${iso(hoje())}.csv`, "\ufeffNome;CPF;Cargo;Setor;Admissão;Contrato;Escala;Salário;Telefone;E-mail\n" + o.map(a => [ a.nome, a.cpf, a.cargo, a.depto, fd(a.admissao), (TIPOS_CONTRATO[a.tipo] || "").split(" (")[0], escalaDe(a, S.data.config).nome, String(num(a.salario)).replace(".", ","), a.telefone, a.email ].map(a => `"${String(a || "").replace(/"/g, '""')}"`).join(";")).join("\n"), "text/csv;charset=utf-8"));
    });
}

function formColab(a) {
    const e = a ? colabById(a) : {
        tipo: "clt",
        status: "ativo",
        dependentes: 0,
        admissao: iso(hoje())
    };
    if (!a && ativos().length >= licenca().plano.limite) return toast(`Seu plano permite até ${licenca().plano.limite} colaboradores ativos. Faça upgrade em Configurações.`, !0);
    const o = (a, o, t = "", s = "") => `<div class="fld ${s}"><label for="f-${a}">${o}</label><input class="inp" id="f-${a}" name="${a}" value="${esc(e[a] ?? "")}" ${t}></div>`;
    modal(a ? "Editar colaborador" : "Cadastrar colaborador", `\n    <form id="f-colab" class="grid" novalidate>\n      ${o("nome", "Nome completo", 'required autocomplete="off"', "full")}\n      ${o("cpf", "CPF", 'data-mask="cpf" inputmode="numeric"')}\n      ${o("rg", "RG")}\n      ${o("pis", "PIS/PASEP/NIT")}\n      ${o("nascimento", "Nascimento", 'type="date"')}\n      ${o("mae", "Nome da mãe", "", "full")}\n      ${o("telefone", "Telefone", 'data-mask="tel" inputmode="tel"')}\n      ${o("email", "E-mail", 'type="email"')}\n      <div class="fld"><label for="f-psenha">${a && e.portal && e.portal.ativo ? "Nova senha do portal (em branco mantém a atual)" : "Senha do portal do colaborador"}</label><div class="row" style="flex-wrap:nowrap"><input class="inp" id="f-psenha" autocomplete="new-password" maxlength="30" value="${a && e.portal && e.portal.ativo ? "" : senhaSugerida()}"><button type="button" class="btn ghost sm" id="f-pger">Gerar</button></div><span class="hint">Mínimo de 6 caracteres. Fica fixa até o RH trocar.</span></div>\n      ${o("cep", "CEP", 'data-mask="cep" inputmode="numeric"')}\n      ${o("endereco", "Endereço", "", "full")}\n      ${o("cidade", "Cidade/UF")}\n      ${o("cargo", "Cargo", "required")}\n      ${o("cbo", "CBO")}\n      ${o("depto", "Departamento")}\n      ${o("admissao", "Admissão", 'type="date" required')}\n      <div class="fld"><label for="f-tipo">Regime de contratação</label><select class="inp" id="f-tipo" name="tipo">${opts(Object.entries(TIPOS_CONTRATO), e.tipo)}</select></div>\n      ${(S.data.config.lojas || []).length ? `<div class="fld"><label for="f-loja">Loja</label><select class="inp" id="f-loja" name="loja">${opts([ [ "", "Sem loja definida" ], ...(S.data.config.lojas || []).map(a => [ a.id, a.nome ]) ], e.loja || "")}</select></div>` : ""}\n      <div class="fld"><label for="f-escalaId">Escala de trabalho</label><select class="inp" id="f-escalaId" name="escalaId">${opts(listaEscalas(S.data.config).map(a => [ a.id, a.nome ]), escalaDe(e, S.data.config).id)}</select></div>\n      ${o("salario", "Salário base (R$)", 'inputmode="decimal" required')}\n      ${o("dependentes", "Dependentes para IRRF", 'type="number" min="0" step="1"')}\n      <div class="fld"><label for="f-status">Situação</label><select class="inp" id="f-status" name="status">${opts([ [ "ativo", "Ativo" ], [ "afastado", "Afastado" ], [ "desligado", "Desligado" ] ], e.status)}</select></div>\n      ${o("banco", "Banco / Chave PIX", "", "full")}\n      ${blocoCadastroExtra(e)}\n      <label class="full row hint" style="margin-bottom:6px"><input type="checkbox" name="lgpd" ${e.lgpd ? "checked" : ""}> Colaborador ciente do tratamento dos seus dados pessoais (LGPD)</label>\n    </form>`, {
        foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="f-salvar">${a ? "Salvar alterações" : "Cadastrar"}</button>`,
        onMount: o => {
            masks(o);
            const t = ligarCadastroExtra(o, e);
            $("#f-pger", o).onclick = () => {
                $("#f-psenha", o).value = senhaSugerida();
            }, $("#f-cep", o).addEventListener("blur", async a => {
                const e = a.target.value.replace(/\D/g, "");
                if (8 === e.length) try {
                    const a = await fetch(`https://viacep.com.br/ws/${e}/json/`), t = await a.json();
                    if (t.erro) return toast("CEP não encontrado.", !0);
                    $("#f-endereco", o).value = [ t.logradouro, t.bairro ].filter(Boolean).join(", "), 
                    $("#f-cidade", o).value = `${t.localidade}/${t.uf}`, $("#f-endereco", o).focus();
                } catch (a) {
                    toast("Não foi possível consultar o CEP agora. Preencha o endereço manualmente.", !0);
                }
            }), $("#f-salvar", o).onclick = () => {
                const s = formData($("#f-colab", o)), i = $("#f-psenha", o).value.trim();
                if (i && i.length < 6) return toast("A senha do portal precisa ter pelo menos 6 caracteres.", !0);
                $$(".inp", o).forEach(a => a.classList.remove("err"));
                const n = [];
                if (s.nome || n.push("nome"), s.cargo || n.push("cargo"), s.admissao || n.push("admissao"), 
                num(s.salario) || n.push("salario"), s.cpf && !cpfValido(s.cpf) && n.push("cpf"), 
                s.cpf && S.data.colab.some(e => e.id !== a && e.cpf && e.cpf.replace(/\D/g, "") === s.cpf.replace(/\D/g, "")) && (n.push("cpf"), 
                toast("Já existe um colaborador com este CPF.", !0)), n.length) return n.forEach(a => $(`#f-${a}`, o).classList.add("err")), 
                $(`#f-${n[0]}`, o).focus(), toast(n.includes("cpf") && 1 === n.length ? "CPF inválido. Confira os dígitos." : "Preencha os campos destacados.", !0);
                s.salario = num(s.salario), s.dependentes = parseInt(s.dependentes) || 0;
                const r = t();
                if (!r) return;
                if (Object.assign(s, r), a) {
                    const a = a => (listaEscalas(S.data.config).find(e => e.id === a) || {}).nome;
                    registrarHist(e, "salario", num(e.salario), s.salario), registrarHist(e, "cargo", e.cargo, s.cargo), 
                    escalaDe(e, S.data.config).id !== escalaDe(s, S.data.config).id && guardarEscalaAnterior(e, iso(addD(hoje(), -1))), 
                    registrarHist(e, "escala", a(escalaDe(e, S.data.config).id), a(s.escalaId)), registrarHist(e, "status", e.status, s.status), 
                    Object.assign(e, s), audit(`Editou o cadastro de ${s.nome}`);
                } else S.data.colab.push({
                    id: uid(),
                    ...s,
                    criadoEm: (new Date).toISOString()
                }), audit(`Cadastrou ${s.nome}`);
                const d = a ? colabById(a) : S.data.colab[S.data.colab.length - 1];
                aplicarHorario(d), save("colab"), closeModal(), toast(a ? "Alterações salvas." : "Colaborador cadastrado."), 
                go("colab"), i && ("desligado" === d.status ? toast("Funcionário desligado: o acesso ao portal não foi criado.", !0) : setTimeout(() => gerarAcesso(d, null, i), 250));
            };
        }
    });
}

function verColab(a) {
    const e = colabById(a), o = pd(e.admissao), t = [ {
        d: e.admissao,
        t: "Admissão",
        s: `${e.cargo} · ${TIPOS_CONTRATO[e.tipo] || ""}`
    }, ...S.data.ocorr.filter(e => e.colabId === a).map(a => ({
        d: a.data,
        t: TIPOS_OCORR[a.tipo],
        s: a.desc
    })), ...S.data.ferias.filter(e => e.colabId === a).map(a => ({
        d: a.inicio,
        t: "Férias",
        s: `${a.dias} dias até ${fd(iso(addD(pd(a.inicio), a.dias - 1)))}`
    })), ...e.desligamento ? [ {
        d: e.desligamento,
        t: "Desligamento",
        s: e.motivoDeslig || ""
    } ] : [], ...(e.historico || []).map(a => ({
        d: a.data,
        t: {
            salario: "Reajuste salarial",
            cargo: "Mudança de cargo",
            escala: "Mudança de escala",
            status: "Mudança de situação"
        }[a.tipo] || "Alteração",
        s: "salario" === a.tipo ? `${brl(a.de)} → ${brl(a.para)}${a.motivo ? " · " + a.motivo : ""}` : `${a.de || "—"} → ${a.para || "—"}`,
        k: a.tipo
    })), ...S.data.docs.filter(e => e.colabId === a).map(a => ({
        d: (a.assinatura && a.assinatura.em || a.enviadoEm || "").slice(0, 10),
        t: "assinado" === a.status ? "Documento assinado" : "Documento enviado",
        s: a.titulo,
        k: "doc"
    })), ...S.data.faces.filter(e => e.colabId === a).map(a => ({
        d: (a.em || "").slice(0, 10),
        t: "Biometria facial",
        s: !0 !== a.vivo ? "Cadastro antigo, sem prova de vida (refazer)" : "aprovado" === a.status ? "Cadastrada e aprovada (prova de vida)" : "Aguardando aprovação",
        k: "bio"
    })), ...S.data.adiant.filter(e => e.colabId === a).map(a => ({
        d: a.data,
        t: TIPOS_ADI[a.tipo],
        s: `${brl(a.valor)} em ${a.parcelas}x`,
        k: "fin"
    })), ...e.portal && e.portal.em ? [ {
        d: e.portal.em.slice(0, 10),
        t: "Acesso ao portal liberado",
        s: "",
        k: "portal"
    } ] : [] ].filter(a => a.d).sort((a, e) => e.d.localeCompare(a.d)), s = o ? anosEntre(o, hoje()) : 0, i = (a, e) => `<div><span class="hint">${a}</span><span>${esc(e || "—")}</span></div>`, n = podeEditar() && can("admin", "rh");
    modal(e.nome, `\n    <div class="row" style="margin-bottom:18px">${avatar(e, 52)}\n      <div><b style="font-size:17px">${esc(e.cargo)}</b><div class="hint">${esc(e.depto || "Sem setor")} · ${s} ano${1 === s ? "" : "s"} de casa</div></div></div>\n    <div class="cols" style="gap:18px">\n      <div class="res">\n        ${i("CPF", e.cpf)}${i("PIS", e.pis)}${i("Nascimento", fd(e.nascimento))}${i("Telefone", e.telefone)}${i("E-mail", e.email)}\n        ${i("Endereço", [ e.endereco, e.cidade ].filter(Boolean).join(" — "))}${i("Admissão", fd(e.admissao))}\n        ${can("gestor") ? "" : i("Salário", brl(e.salario))}${i("Dependentes IRRF", String(e.dependentes || 0))}${i("LGPD", e.lgpd ? "Ciente" : "Pendente")}\n      </div>\n      <div>${blocoCompletude(e)}${blocoIntegracao(e)}<h3 style="font-size:15px;margin-bottom:12px">Linha do tempo <span class="hint" style="font-weight:400">· ${t.length} evento${1 === t.length ? "" : "s"}</span></h3>\n        ${t.length ? `<ul class="tl" style="max-height:52vh;overflow:auto">${t.map(a => `<li class="tl-${a.k || "x"}"><b>${esc(a.t)}</b> <small>${fd(a.d)}</small><div class="hint">${esc(a.s)}</div></li>`).join("")}</ul>` : '<div class="hint">Sem eventos.</div>'}\n      </div>\n    </div>`, {
        foot: n ? ("desligado" !== e.status ? `<button class="btn sec" id="v-resc">Calcular rescisão</button><button class="btn sec" id="v-portal">${e.portal && e.portal.ativo ? "Nova senha do portal" : "Liberar portal"}</button>` : '<button class="btn sec danger" id="v-del" style="color:#fff">Excluir cadastro</button>') + '<span class="sp"></span><button class="btn" id="v-edit">Editar</button>' : "",
        onMount: o => {
            const t = $("#v-edit", o);
            t && (t.onclick = () => {
                closeModal(), formColab(a);
            });
            const s = $("#v-portal", o);
            s && (s.onclick = () => gerarAcesso(e));
            const i = $("#v-resc", o);
            i && (i.onclick = () => {
                closeModal(), S.rescColab = a, S.demAba = "calc", go("resc");
            });
            const n = $("#v-del", o);
            n && (n.onclick = () => confirmar(`Excluir definitivamente o cadastro de <b>${esc(e.nome)}</b>? Ocorrências e registros ligados a ele deixarão de aparecer com o nome. Guarde os dados conforme o prazo legal antes de excluir.`, () => {
                S.data.colab = S.data.colab.filter(e => e.id !== a), save("colab"), audit(`Excluiu o cadastro de ${e.nome}`), 
                toast("Cadastro excluído."), go("colab");
            }, "Excluir", !0));
        }
    });
}

function horasTrab(a) {
    let e = 0;
    const o = (a || []).slice().sort();
    for (let a = 0; a + 1 < o.length; a += 2) {
        const [t, s] = o[a].split(":").map(Number), [i, n] = o[a + 1].split(":").map(Number);
        e += 60 * i + n - (60 * t + s);
    }
    return e;
}

const hm = a => {
    const e = Math.abs(Math.round(a));
    return (a < 0 ? "−" : "") + Math.floor(e / 60) + "h" + String(e % 60).padStart(2, "0");
};

function vPonto(a, e = iso(hoje()), o = "dia") {
    a.innerHTML = `<div class="tabs"><button class="${"dia" === o ? "on" : ""}" data-a="dia">Registros do dia</button><button class="${"esp" === o ? "on" : ""}" data-a="esp">Espelho mensal</button></div><div id="p-body"></div>`, 
    $$(".tabs button", a).forEach(o => o.onclick = () => vPonto(a, e, o.dataset.a));
    const t = $("#p-body", a);
    if ("dia" === o) {
        const o = a => (S.data.ponto.find(o => o.colabId === a && o.data === e) || {
            marc: []
        }).marc, s = e === iso(hoje());
        t.innerHTML = `\n      <div class="row" style="margin-bottom:16px"><label class="hint" for="p-dia">Data</label><input class="inp" type="date" id="p-dia" value="${e}" style="width:auto"><span class="sp"></span><span class="hint">Jornada contratual: ${jornadaLegalH(e)}h semanais</span></div>\n      ${ativos().length ? `<div class="tbl-wrap"><table><thead><tr><th>Colaborador</th><th>Marcações</th><th class="n">Trabalhado</th><th></th></tr></thead><tbody>\n      ${ativos().sort((a, e) => a.nome.localeCompare(e.nome)).map(a => {
            const t = o(a.id).slice().sort();
            return `<tr>\n        <td><div class="name-cell">${avatar(a)}<div><b>${esc(a.nome)}</b><small>${esc(a.cargo)}</small></div></div></td>\n        <td>${t.length ? t.map(o => {
                const t = ((S.data.ponto.find(o => o.colabId === a.id && o.data === e) || {}).ev || {})[o];
                return !t || "portal" !== t.origem && "codigo" !== t.origem ? `<span class="pill mut" style="margin:2px">${o}</span>` : `<button class="pill ${"codigo" === t.origem ? t.revisao ? "warn" : "pri" : t.semFoto ? "warn" : "ok"}" style="margin:2px;border:0;cursor:pointer" data-ev="${a.id}|${o}" title="${"codigo" === t.origem ? `Código de barras · ${t.aparelho || ""}${t.loja ? " · " + t.loja : ""}` : "Registrado pelo portal"}">${o} · ${"codigo" === t.origem ? "código" + (t.foto ? " · foto" : "") : t.semFoto ? "sem foto" : "foto"}</button>`;
            }).join("") : '<span class="hint">Sem marcações</span>'}${t.length % 2 ? ' <span class="pill warn">Ímpar</span>' : ""}</td>\n        <td class="n">${hm(horasTrab(t))}</td>\n        <td class="n">${podeEditar() ? `<div class="row end">${s ? `<button class="btn sm" data-agora="${a.id}">Marcar agora</button>` : ""}<button class="btn sec sm" data-man="${a.id}">Ajustar</button></div>` : ""}</td></tr>`;
        }).join("")}\n      </tbody></table></div>` : '<div class="panel empty"><b>Sem colaboradores ativos</b>Cadastre colaboradores para registrar o ponto.</div>'}\n      <p class="note">Registros feitos aqui servem como controle interno. Para sistema de ponto eletrônico com validade fiscal, observe os requisitos da Portaria MTP 671/2021 (REP-P).</p>`, 
        $("#p-dia", t).onchange = e => vPonto(a, e.target.value, "dia"), $$("[data-ev]", t).forEach(a => a.onclick = () => {
            const [o, t] = a.dataset.ev.split("|"), s = S.data.ponto.find(a => a.colabId === o && a.data === e).ev[t];
            modal(`Registro de ${t} — ${colabById(o).nome}`, `${s.foto ? `<img src="${s.foto}" alt="Foto do registro" style="width:100%;max-width:260px;border-radius:10px;display:block;margin:0 auto 14px">` : "codigo" === s.origem ? "" : '<p class="pill warn">Registrado sem foto: a câmera não estava disponível.</p>'}<div class="res"><div><span class="hint">Data e hora</span><span>${new Date(s.em).toLocaleString("pt-BR")}</span></div><div><span class="hint">Localização</span><span>${s.geo ? `<a href="https://www.google.com/maps?q=${s.geo.lat},${s.geo.lng}" target="_blank" rel="noopener">${s.geo.lat.toFixed(5)}, ${s.geo.lng.toFixed(5)}</a> (±${s.geo.acc} m)` : "Não informada"}</span></div>${s.srv && "__SRV__" !== s.srv ? `<div><span class="hint">Hora do servidor</span><span>${new Date(s.srv).toLocaleString("pt-BR")}${Math.abs(new Date(s.srv) - new Date(s.em)) > 18e4 ? ' <b style="color:var(--bad)">· relógio do aparelho divergente</b>' : ""}</span></div>` : ""}<div><span class="hint">Origem</span><span>${"codigo" === s.origem ? `Código de barras (${"impresso" === s.cracha ? "crachá impresso" : "carteirinha do Portal"}) · ${esc(s.aparelho || "")}${s.loja ? " · " + esc(s.loja) : ""}${s.por ? " · aberto por " + esc(s.por) : ""}` : "Portal do colaborador"}</span></div>${s.revisao ? `<div><span class="hint">Atenção</span><span style="color:var(--warn)">${esc(s.revisao)}</span></div>` : ""}</div>`, {
                size: "sm"
            });
        });
        const i = (o, t, s) => {
            let i = S.data.ponto.find(a => a.colabId === o && a.data === e);
            i || (i = {
                id: uid(),
                colabId: o,
                data: e,
                marc: []
            }, S.data.ponto.push(i)), i.marc = t, save("ponto"), s && audit(s), vPonto(a, e, "dia");
        };
        $$("[data-agora]", t).forEach(a => a.onclick = () => {
            const e = new Date, t = `${String(e.getHours()).padStart(2, "0")}:${String(e.getMinutes()).padStart(2, "0")}`, s = o(a.dataset.agora);
            if (s.includes(t)) return toast("Marcação já registrada neste minuto.", !0);
            i(a.dataset.agora, [ ...s, t ].sort()), toast(`Marcação ${t} registrada.`);
        }), $$("[data-man]", t).forEach(a => a.onclick = () => {
            const t = colabById(a.dataset.man);
            modal(`Ajustar ponto — ${t.nome}`, `<p class="hint" style="margin-top:0">${fd(e)}. Informe os horários separados por vírgula, ex.: 08:00, 12:00, 13:00, 17:48</p>\n        <div class="fld"><label for="p-marc">Marcações</label><input class="inp" id="p-marc" value="${o(t.id).join(", ")}"></div>\n        <div class="fld"><label for="p-just">Justificativa do ajuste</label><input class="inp" id="p-just" placeholder="Ex.: esqueceu de marcar a saída"></div>`, {
                size: "sm",
                foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="p-ok">Salvar ajuste</button>',
                onMount: a => $("#p-ok", a).onclick = () => {
                    const o = $("#p-marc", a).value.split(/[,;\s]+/).filter(Boolean);
                    return o.some(a => !/^([01]\d|2[0-3]):[0-5]\d$/.test(a)) ? toast("Use o formato HH:MM, por exemplo 08:05.", !0) : $("#p-just", a).value.trim() ? (closeModal(), 
                    i(t.id, [ ...new Set(o) ].sort(), `Ajustou ponto de ${t.nome} em ${fd(e)}: ${$("#p-just", a).value.trim()}`), 
                    void toast("Ajuste salvo.")) : toast("Informe a justificativa do ajuste.", !0);
                }
            });
        });
    } else {
        const o = S.pontoComp || iso(hoje()).slice(0, 7), s = S.pontoColab || (ativos()[0] || {}).id;
        if (t.innerHTML = `<div class="row" style="margin-bottom:16px">\n      <select class="inp" id="e-col" style="max-width:320px" aria-label="Colaborador">${colabOpts(s, !1)}</select>\n      <input class="inp" type="month" id="e-comp" value="${o}" style="width:auto" aria-label="Competência"><span class="sp"></span>\n      <button class="btn sec" id="e-print" ${s ? "" : "disabled"}>Imprimir espelho</button></div><div id="e-tab"></div>`, 
        $("#e-col", t).onchange = o => {
            S.pontoColab = o.target.value, vPonto(a, e, "esp");
        }, $("#e-comp", t).onchange = o => {
            S.pontoComp = o.target.value, vPonto(a, e, "esp");
        }, !s) return void ($("#e-tab", t).innerHTML = '<div class="panel empty">Nenhum colaborador cadastrado.</div>');
        const [i, n] = o.split("-").map(Number), r = new Date(i, n, 0).getDate();
        let d = 0;
        const l = [];
        for (let a = 1; a <= r; a++) {
            const e = new Date(i, n - 1, a), o = iso(e), t = S.data.ponto.find(a => a.colabId === s && a.data === o), r = t ? t.marc.slice().sort() : [], c = horasTrab(r);
            d += c, l.push(`<tr><td>${e.toLocaleDateString("pt-BR", {
                weekday: "short",
                day: "2-digit"
            })}</td><td>${r.join(" · ") || (0 === e.getDay() ? '<span class="hint">Domingo</span>' : "—")}</td><td class="n">${c ? hm(c) : ""}</td></tr>`);
        }
        const c = `<table><thead><tr><th>Dia</th><th>Marcações</th><th class="n">Horas</th></tr></thead><tbody>${l.join("")}</tbody><tfoot><tr><td colspan="2">Total no mês</td><td class="n">${hm(d)}</td></tr></tfoot></table>`;
        $("#e-tab", t).innerHTML = `<div class="tbl-wrap">${c}</div>`, $("#e-print", t).onclick = () => {
            const a = colabById(s);
            printDoc(`Espelho de ponto ${o} · ${a.nome}`, espelhoProf(a, o));
        };
    }
}

function statusFerias(a) {
    const e = pd(a.admissao), o = hoje();
    if (!e || "pj" === a.tipo) return {
        cls: "mut",
        txt: "Não se aplica"
    };
    const t = anosEntre(e, o), s = S.data.ferias.filter(e => e.colabId === a.id).reduce((a, e) => a + num(e.dias) + (e.abono ? 10 : 0), 0), i = 30 * t - s;
    if (0 === t) return {
        cls: "ok",
        txt: "Em aquisição",
        aquis: e,
        limite: addM(e, 24),
        saldo: 0
    };
    const n = Math.floor(s / 30), r = addM(e, 12 * n), d = addD(addM(r, 24), -1);
    if (i <= 0) return {
        cls: "ok",
        txt: "Em dia",
        aquis: addM(e, 12 * t),
        limite: addM(e, 12 * t + 24),
        saldo: 0
    };
    const l = diffD(o, d);
    return {
        cls: l < 0 ? "bad" : l <= 90 ? "warn" : "ok",
        txt: l < 0 ? "Vencidas" : `${i} dias disponíveis`,
        aquis: r,
        limite: d,
        saldo: i
    };
}

function calcFerias(a, e, o, t) {
    const s = num(a.salario), i = r2(s / 30 * e), n = r2(i / 3), r = o ? r2(s / 30 * 10) : 0, d = o ? r2(r / 3) : 0, l = t ? r2(s / 2) : 0, c = i + n, p = calcINSS(c), m = calcIRRF(c, p, a.dependentes);
    return {
        v: i,
        terco: n,
        ab: r,
        abT: d,
        d13: l,
        inss: p,
        irrf: m,
        liq: r2(i + n + r + d + l - p - m)
    };
}

function vFerias(a) {
    const e = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome)), o = S.data.ferias.slice().sort((a, e) => e.inicio.localeCompare(a.inicio));
    a.innerHTML = `\n    <section class="panel"><div class="panel-head"><h2>Controle de períodos</h2><span class="sp"></span>${podeEditar() && can("admin", "rh") ? '<button class="btn" id="f-prog">Programar férias</button>' : ""}</div>\n      ${e.length ? `<div class="tbl-wrap"><table><thead><tr><th>Colaborador</th><th>Admissão</th><th>Período em aberto desde</th><th>Conceder até</th><th>Situação</th></tr></thead><tbody>\n      ${e.map(a => {
        const e = statusFerias(a);
        return `<tr><td><b>${esc(a.nome)}</b></td><td>${fd(a.admissao)}</td><td>${e.aquis ? fd(iso(e.aquis)) : "—"}</td><td>${e.limite ? fd(iso(e.limite)) : "—"}</td><td><span class="pill ${e.cls}">${e.txt}</span></td></tr>`;
    }).join("")}\n      </tbody></table></div>` : '<div class="empty">Sem colaboradores CLT ativos.</div>'}\n    </section>\n    <section class="panel"><h2>Férias programadas e concedidas</h2>\n      ${o.length ? `<div class="tbl-wrap"><table><thead><tr><th>Colaborador</th><th>Início</th><th>Retorno</th><th class="n">Dias</th><th class="n">Líquido</th><th></th></tr></thead><tbody>\n      ${o.map(a => {
        const e = colabById(a.colabId) || {
            nome: "—"
        };
        return `<tr><td>${esc(e.nome)}</td><td>${fd(a.inicio)}</td><td>${fd(iso(addD(pd(a.inicio), a.dias)))}</td><td class="n">${a.dias}${a.abono ? " + 10 abono" : ""}</td><td class="n">${(() => {
            try {
                const e = a.calc || colabById(a.colabId) && calcFerias(colabById(a.colabId), a.dias, !!a.abono, !!a.adiant13);
                return e ? brl(e.liq) : "—";
            } catch (a) {
                return "—";
            }
        })()}</td>\n        <td class="n"><button class="btn ghost sm" data-rec="${a.id}">Aviso e recibo</button>${podeEditar() && can("admin", "rh") ? `<button class="btn ghost sm" data-del="${a.id}" style="color:var(--bad)">Excluir</button>` : ""}</td></tr>`;
    }).join("")}\n      </tbody></table></div>` : '<div class="empty"><b>Nenhuma férias programada</b>Programe férias para gerar o aviso e o recibo automaticamente.</div>'}\n      <p class="note">O pagamento das férias deve ocorrer até 2 dias antes do início (CLT, art. 145) e o aviso com 30 dias de antecedência (art. 135).</p>\n    </section>`;
    const t = $("#f-prog", a);
    t && (t.onclick = () => formFerias(a)), $$("[data-del]", a).forEach(e => e.onclick = () => confirmar("Excluir este registro de férias?", () => {
        S.data.ferias = S.data.ferias.filter(a => a.id !== e.dataset.del), save("ferias"), 
        audit("Excluiu registro de férias"), vFerias(a);
    }, "Excluir", !0)), $$("[data-rec]", a).forEach(a => a.onclick = () => {
        const e = S.data.ferias.find(e => e.id === a.dataset.rec), o = colabById(e.colabId);
        if (!o) return toast("Funcionário não encontrado.", !0);
        const t = e.calc || calcFerias(o, e.dias, !!e.abono, !!e.adiant13), s = iso(addD(pd(e.inicio), e.dias - 1));
        printDoc("Aviso e recibo de férias", `<h2>Aviso de férias</h2><p>Comunicamos a <b>${esc(o.nome)}</b>, ${esc(o.cargo)}, CPF ${esc(o.cpf || "—")}, que suas férias serão concedidas de <b>${fd(e.inicio)}</b> a <b>${fd(s)}</b> (${e.dias} dias), retornando ao trabalho em ${fd(iso(addD(pd(e.inicio), e.dias)))}, referentes ao período aquisitivo iniciado em ${fd(e.aquis)}.</p>\n      <div class="ass"><div>Empregador</div><div>Ciente do colaborador</div></div><div class="pb"></div>\n      <h2>Recibo de férias</h2><table><tr><th>Descrição</th><th class="n">Proventos</th><th class="n">Descontos</th></tr>\n      <tr><td>Férias (${e.dias} dias)</td><td class="n">${brl(t.v)}</td><td></td></tr><tr><td>1/3 constitucional</td><td class="n">${brl(t.terco)}</td><td></td></tr>\n      ${e.abono ? `<tr><td>Abono pecuniário (10 dias)</td><td class="n">${brl(t.ab)}</td><td></td></tr><tr><td>1/3 sobre abono</td><td class="n">${brl(t.abT)}</td><td></td></tr>` : ""}\n      ${t.d13 ? `<tr><td>Adiantamento 1ª parcela 13º</td><td class="n">${brl(t.d13)}</td><td></td></tr>` : ""}\n      <tr><td>INSS</td><td></td><td class="n">${brl(t.inss)}</td></tr><tr><td>IRRF</td><td></td><td class="n">${brl(t.irrf)}</td></tr>\n      <tr><th>Líquido a receber</th><th class="n" colspan="2">${brl(t.liq)}</th></tr></table>\n      <p>Recebi a importância líquida acima referente às minhas férias.</p><div class="ass"><div>${esc(o.nome)}</div></div>`);
    });
}

function formFerias(a) {
    if (!ativos().length) return toast("Cadastre colaboradores primeiro.", !0);
    modal("Programar férias", `\n    <div class="grid">\n      <div class="fld full"><label for="fe-c">Colaborador</label><select class="inp" id="fe-c">${colabOpts()}</select></div>\n      <div class="fld"><label for="fe-i">Início</label><input class="inp" type="date" id="fe-i" value="${iso(addD(hoje(), 30))}"></div>\n      <div class="fld"><label for="fe-d">Dias de gozo</label><input class="inp" type="number" id="fe-d" min="5" max="30" value="30"></div>\n      <label class="row hint full"><input type="checkbox" id="fe-ab"> Converter 10 dias em abono pecuniário</label>\n      <label class="row hint full" style="margin:6px 0 14px"><input type="checkbox" id="fe-13"> Adiantar 1ª parcela do 13º</label>\n    </div><div id="fe-res"></div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="fe-ok">Programar férias</button>',
        onMount: e => {
            const o = () => {
                const a = colabById($("#fe-c", e).value), o = $("#fe-ab", e).checked;
                let t = parseInt($("#fe-d", e).value) || 0;
                o && t > 20 && (t = 20, $("#fe-d", e).value = 20);
                const s = calcFerias(a, t, o, $("#fe-13", e).checked), i = statusFerias(a), n = pd($("#fe-i", e).value)?.getDay();
                return $("#fe-res", e).innerHTML = `${i.saldo < t + (o ? 10 : 0) ? `<p class="pill warn" style="margin:0 0 10px">Saldo de férias disponível: ${i.saldo || 0} dias</p>` : ""}\n          ${feriasInicioVedado(a, $("#fe-i", e).value) ? '<p class="pill warn" style="margin:0 0 10px">Início nos 2 dias que antecedem feriado ou repouso semanal é vedado (art. 134, §3º)</p>' : ""}\n          <div class="res"><div class="h"><span>Demonstrativo estimado</span><span></span></div>\n          <div><span>Férias (${t} dias)</span><span>${brl(s.v)}</span></div><div><span>1/3 constitucional</span><span>${brl(s.terco)}</span></div>\n          ${o ? `<div><span>Abono + 1/3</span><span>${brl(s.ab + s.abT)}</span></div>` : ""}${s.d13 ? `<div><span>1ª parcela 13º</span><span>${brl(s.d13)}</span></div>` : ""}\n          <div><span>INSS</span><span>− ${brl(s.inss)}</span></div><div><span>IRRF</span><span>− ${brl(s.irrf)}</span></div>\n          <div class="tot"><span>Líquido</span><span>${brl(s.liq)}</span></div></div>`, 
                {
                    c: a,
                    dias: t,
                    ab: o,
                    k: s,
                    s: i
                };
            };
            $$("input,select", e).forEach(a => a.addEventListener("input", o)), o(), $("#fe-ok", e).onclick = () => {
                const {c: t, dias: s, ab: i, k: n, s: r} = o(), d = $("#fe-i", e).value;
                if (!d || s < 5) return toast("Informe a data de início e ao menos 5 dias.", !0);
                S.data.ferias.push({
                    id: uid(),
                    colabId: t.id,
                    inicio: d,
                    dias: s,
                    abono: i,
                    aquis: r.aquis ? iso(r.aquis) : t.admissao,
                    calc: n
                }), save("ferias"), audit(`Programou férias de ${t.nome} a partir de ${fd(d)}`), 
                closeModal(), toast("Férias programadas."), vFerias(a);
            };
        }
    });
}

function vFolha(a, e) {
    const o = S.folhaAba || "mensal";
    a.innerHTML = `<div class="tabs"><button class="${"mensal" === o ? "on" : ""}" data-a="mensal">Folha mensal</button><button class="${"13" === o ? "on" : ""}" data-a="13">13º salário</button></div><div id="fo-w"></div>`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => {
        S.folhaAba = e.dataset.a, vFolha(a);
    });
    const t = $("#fo-w", a);
    if ("13" === o) return v13(t);
    vFolhaMensal(t, e);
}
