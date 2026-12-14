const NEXUM = {
    produto: "NEXUM RH",
    recrutamento: {
        nome: "Recrutamento e Seleção",
        preco: 289
    },
    versao: "1.0.0",
    trialDias: 14,
    linkAssinatura: "",
    suporte: "45998524338",
    site: "https://vendas.nexumdp.com.br/",
    ia: {
        groq: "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",
        claude: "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",
        workspace: "wrkspc_01YArvhE44tmUyNbKgyKBTn7",
        modeloClaude: "claude-sonnet-5-5"
    },
    planos: {
        essencial: {
            nome: "Ponto Essencial",
            limite: 10,
            preco: 99
        },
        profissional: {
            nome: "Profissional",
            limite: 50,
            preco: 299
        },
        empresa: {
            nome: "Empresa",
            limite: 99999,
            preco: 499
        }
    },
    pix: {
        chave: "",
        nome: "NEXUM RH",
        cidade: "FOZ DO IGUACU"
    }
}, TAB_PADRAO = {
    ano: 2026,
    salMin: 1621,
    inss: [ [ 1621, .075 ], [ 2902.84, .09 ], [ 4354.27, .12 ], [ 8475.55, .14 ] ],
    irrf: [ [ 2428.8, 0, 0 ], [ 2826.65, .075, 182.16 ], [ 3751.05, .15, 394.16 ], [ 4664.68, .225, 675.49 ], [ 1e12, .275, 908.73 ] ],
    dep: 189.59,
    simplificado: 607.2,
    redutorIsencaoAte: 5e3,
    redutorLimite: 7350,
    redutorA: 978.62,
    redutorB: .133145,
    fgts: .08
}, ROLES = {
    admin: "Administrador",
    rh: "RH",
    gestor: "Gestor",
    leitura: "Somente leitura"
}, COLS = [ "colab", "ponto", "ferias", "folhas", "ocorr", "users", "config", "audit", "avisos", "solic", "docs", "metas", "pesq", "chat", "bh", "assin", "holerites", "acessos", "faces", "bioFalhas", "adiant", "vagas", "cands", "admis", "agenda", "templates", "dispositivos", "externos", "logins", "diretorio", "convites", "comissoes", "avaliacoes", "desempenho", "atend", "denuncias", "pensoes", "propostas", "admdocs", "reunioes", "admRec", "onb", "compras", "consig", "quebras", "escdom", "saidas", "elogios", "ranking" ], FIREBASE_CONFIG = {
    apiKey: "AIzaSyDdcLJdO2qnmiGsR1EsKFu-uJfs4FRNvA4",
    authDomain: "nexum-30044.firebaseapp.com",
    projectId: "nexum-30044",
    storageBucket: "nexum-30044.firebasestorage.app",
    messagingSenderId: "988792881104",
    appId: "1:988792881104:web:c0517c2b62b6e9f14603d5"
}, DEMO = "#demo" === location.hash, FB_ON = !DEMO && !!FIREBASE_CONFIG.apiKey && "undefined" != typeof firebase && "file:" !== location.protocol, FB = {
    tid: null,
    cache: {},
    unsubs: [],
    criando: !1,
    aux: null,
    escopo: null,
    PROPRIOS: [ "ponto", "ferias", "solic", "docs", "metas", "chat", "bh", "assin", "holerites", "acessos", "faces", "bioFalhas", "dispositivos", "externos", "logins", "ocorr", "comissoes", "reunioes" ],
    LIVRES: [ "avisos", "pesq", "diretorio" ],
    init() {
        FB_ON && (FB.app = firebase.initializeApp(FIREBASE_CONFIG, "nexum-rh"), FB.auth = FB.app.auth(), 
        FB.db = FB.app.firestore(), FB.auth.languageCode = "pt-BR");
    },
    col: a => FB.db.collection("tenants").doc(FB.tid).collection(a),
    _aa: a => Array.isArray(a) ? a.some(a => Array.isArray(a) || FB._aa(a)) : !(!a || "object" != typeof a) && Object.values(a).some(FB._aa),
    _ts(a) {
        if (a && "function" == typeof a.toDate) return a.toDate().toISOString();
        if (Array.isArray(a)) return a.map(FB._ts);
        if (a && "object" == typeof a) {
            const e = {};
            for (const o in a) e[o] = FB._ts(a[o]);
            return e;
        }
        return a;
    },
    _srv(a) {
        if ("__SRV__" === a) return firebase.firestore.FieldValue.serverTimestamp();
        if (Array.isArray(a)) return a;
        if (a && "object" == typeof a) {
            const e = {};
            for (const o in a) e[o] = FB._srv(a[o]);
            return e;
        }
        return a;
    },
    enc(a) {
        const e = {};
        for (const o in a) {
            const t = a[o];
            void 0 !== t && (e[o] = FB._aa(t) ? "J" + JSON.stringify(t) : t);
        }
        return FB._srv(JSON.parse(JSON.stringify(e)));
    },
    dec(a) {
        const e = {};
        for (const o in a) {
            const t = a[o];
            e[o] = "string" == typeof t && t.startsWith("J") ? JSON.parse(t.slice(2)) : FB._ts(t);
        }
        return e;
    },
    _st: a => JSON.stringify(a, (a, e) => e && "object" == typeof e && !Array.isArray(e) ? Object.keys(e).sort().reduce((a, o) => (a[o] = e[o], 
    a), {}) : e),
    abrir: (a, e, o) => (FB.fechar(), FB.tid = a, FB.cache = {}, FB.escopo = o || null, 
    Promise.all(e.map(e => new Promise(t => {
        let s = !0;
        const i = (a, o) => {
            if (FB.cache[e] = a, s) return s = !1, t();
            o || FB.notificar(e);
        }, n = a => {
            console.warn("[NEXUM]", e, a.code || a), s && (FB.cache[e] = "config" === e ? {} : [], 
            s = !1, t());
        };
        let r;
        if ("config" === e) r = FB.db.doc(`tenants/${a}/meta/config`).onSnapshot(a => i(a.exists ? FB.dec(a.data()) : {}, a.metadata.hasPendingWrites), n); else if (o && "colab" === e) r = FB.col("colab").doc(o.colabId).onSnapshot(a => i(a.exists ? [ FB.dec(a.data()) ] : [], a.metadata.hasPendingWrites), n); else {
            let a = FB.col(e);
            o && "convites" === e ? a = a.where("partes", "array-contains", o.colabId) : o && FB.PROPRIOS.includes(e) && (a = a.where("colabId", "==", o.colabId)), 
            r = a.onSnapshot(a => i(a.docs.map(a => FB.dec(a.data())), a.metadata.hasPendingWrites), n);
        }
        FB.unsubs.push(r);
    })))),
    fechar() {
        FB.unsubs.forEach(a => {
            try {
                a();
            } catch (a) {}
        }), FB.unsubs = [], FB.tid = null, FB.cache = {};
    },
    notificar(a) {
        window.dispatchEvent(new StorageEvent("storage", {
            key: `nexum:${FB.tid}:${a}`
        }));
    },
    get(a, e) {
        const o = FB.cache[a];
        return void 0 === o ? e : JSON.parse(JSON.stringify(o));
    },
    set(a, e) {
        const o = FB.cache[a];
        FB.cache[a] = JSON.parse(JSON.stringify(e));
        const t = e => {
            FB.cache[a] = o, FB.notificar(a), FB.falhou(e);
        };
        if ("config" === a) return void FB.db.doc(`tenants/${FB.tid}/meta/config`).set(FB.enc(e)).catch(t);
        const s = new Map((o || []).map(a => [ String(a.id), FB._st(a) ])), i = [];
        e.forEach(e => {
            if (!e || !e.id) return;
            const o = String(e.id);
            s.get(o) !== FB._st(e) && i.push(t => t.set(FB.col(a).doc(o), FB.enc(e))), s.delete(o);
        }), s.forEach((e, o) => i.push(e => e.delete(FB.col(a).doc(o)))), (async () => {
            for (let a = 0; a < i.length; a += 400) {
                const e = FB.db.batch();
                i.slice(a, a + 400).forEach(a => a(e)), await e.commit();
            }
        })().catch(t);
    },
    async criarLogin(a, e) {
        FB.aux || (FB.aux = firebase.initializeApp(FIREBASE_CONFIG, "nexum-aux").auth(), 
        await FB.aux.setPersistence(firebase.auth.Auth.Persistence.NONE));
        const o = (await FB.aux.createUserWithEmailAndPassword(a, e)).user.uid;
        return await FB.aux.signOut(), o;
    },
    tenant(a) {
        const e = a.data();
        return {
            id: a.id,
            nome: e.nome,
            cnpj: e.cnpj || "",
            plano: e.plano,
            trial: !!e.trial,
            suspenso: !!e.suspenso,
            bloqueado: !!e.bloqueado,
            recrutamento: !!e.recrutamento,
            completo: !!e.completo,
            cobrancaAberta: e.cobrancaAberta || null,
            criadoEm: e.criadoEm,
            expira: iso(addD(e.expiraTs.toDate(), -1))
        };
    },
    emailColab: (a, e, o) => `c${e}.v${o}.${a}@colab.nexum.app`,
    falhou(a) {
        console.error("[NEXUM]", a), toast(FB.erro(a), !0);
    },
    erro(a) {
        const e = a && a.code || "";
        return {
            "auth/invalid-credential": "E-mail ou senha incorretos.",
            "auth/invalid-login-credentials": "E-mail ou senha incorretos.",
            "auth/wrong-password": "Senha incorreta.",
            "auth/user-not-found": "Usuário não encontrado.",
            "auth/email-already-in-use": "Este e-mail já tem uma conta. Use outro ou recupere a senha.",
            "auth/weak-password": "Senha fraca: use ao menos 6 caracteres.",
            "auth/invalid-email": "E-mail inválido.",
            "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos e tente de novo.",
            "auth/network-request-failed": "Sem conexão com a internet.",
            "auth/requires-recent-login": "Por segurança, saia e entre de novo antes de trocar a senha.",
            "auth/operation-not-allowed": "Ative o login por e-mail/senha no Firebase (Authentication > Sign-in method).",
            "auth/unauthorized-domain": "Adicione este domínio em Authentication > Settings > Authorized domains.",
            "permission-denied": "Sem permissão para esta ação. A licença pode estar expirada ou seu perfil não tem acesso.",
            unavailable: "Sem conexão com o servidor. Tente de novo."
        }[e] || "Erro: " + (a && a.message || e);
    }
};

FB.init();

const Store = {
    k: (a, e) => `nexum:${a}:${e}`,
    get(a, e, o) {
        if (FB_ON && FB.tid === a) return FB.get(e, o);
        try {
            const t = localStorage.getItem(this.k(a, e));
            return t ? JSON.parse(t) : o;
        } catch (a) {
            return o;
        }
    },
    set(a, e, o) {
        if (FB_ON && FB.tid === a) return FB.set(e, o), !0;
        try {
            return localStorage.setItem(this.k(a, e), JSON.stringify(o)), !0;
        } catch (a) {
            return toast("Não foi possível salvar: armazenamento cheio ou bloqueado.", !0), 
            !1;
        }
    },
    tenants() {
        try {
            return JSON.parse(localStorage.getItem("nexum:tenants")) || [];
        } catch (a) {
            return [];
        }
    },
    saveTenants(a) {
        localStorage.setItem("nexum:tenants", JSON.stringify(a));
    },
    wipe(a) {
        COLS.forEach(e => localStorage.removeItem(this.k(a, e)));
    }
}, $ = (a, e = document) => e.querySelector(a), $$ = (a, e = document) => [ ...e.querySelectorAll(a) ], esc = a => String(a ?? "").replace(/[&<>"']/g, a => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
}[a])), r2 = a => Math.round(100 * (+a || 0)) / 100, brl = a => (+a || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
}), num = a => {
    if ("number" == typeof a) return a;
    const e = String(a || "").trim().replace(/\s|R\$/g, "");
    return e && parseFloat(e.includes(",") ? e.replace(/\./g, "").replace(",", ".") : e) || 0;
}, uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), pd = a => {
    if (!a) return null;
    const [e, o, t] = a.split("-").map(Number);
    return new Date(e, o - 1, t);
}, iso = a => `${a.getFullYear()}-${String(a.getMonth() + 1).padStart(2, "0")}-${String(a.getDate()).padStart(2, "0")}`, fd = a => a ? pd(a).toLocaleDateString("pt-BR") : "—", hoje = () => {
    const a = new Date;
    return a.setHours(0, 0, 0, 0), a;
}, addD = (a, e) => {
    const o = new Date(a);
    return o.setDate(o.getDate() + e), o;
}, addM = (a, e) => {
    const o = new Date(a), t = o.getDate();
    return o.setDate(1), o.setMonth(o.getMonth() + e), o.setDate(Math.min(t, new Date(o.getFullYear(), o.getMonth() + 1, 0).getDate())), 
    o;
}, diffD = (a, e) => Math.round((e - a) / 864e5), anosEntre = (a, e) => {
    let o = e.getFullYear() - a.getFullYear();
    return (e.getMonth() < a.getMonth() || e.getMonth() === a.getMonth() && e.getDate() < a.getDate()) && o--, 
    Math.max(0, o);
}, iniciais = a => String(a || "?").trim().split(/\s+/).filter(Boolean).slice(0, 2).map(a => a[0].toUpperCase()).join(""), mesNome = a => {
    const [e, o] = a.split("-");
    return new Date(+e, +o - 1, 1).toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric"
    });
}, cpfFmt = a => a.replace(/\D/g, "").slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2"), cnpjFmt = a => a.replace(/\D/g, "").slice(0, 14).replace(/^(\d{2})(\d)/, "$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1/$2").replace(/(\d{4})(\d)/, "$1-$2"), telFmt = a => {
    const e = a.replace(/\D/g, "").slice(0, 11);
    return e.length > 10 ? e.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3") : e.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "");
}, cepFmt = a => a.replace(/\D/g, "").slice(0, 8).replace(/(\d{5})(\d)/, "$1-$2");

function cpfValido(a) {
    if (11 !== (a = String(a).replace(/\D/g, "")).length || /^(\d)\1+$/.test(a)) return !1;
    let e = 0;
    for (let o = 0; o < 9; o++) e += +a[o] * (10 - o);
    let o = 10 * e % 11 % 10;
    if (o !== +a[9]) return !1;
    e = 0;
    for (let o = 0; o < 10; o++) e += +a[o] * (11 - o);
    return o = 10 * e % 11 % 10, o === +a[10];
}

async function sha(a) {
    const e = await crypto.subtle.digest("SHA-256", (new TextEncoder).encode(a));
    return [ ...new Uint8Array(e) ].map(a => a.toString(16).padStart(2, "0")).join("");
}

const T = () => S.data.config && S.data.config.tabelas || TAB_PADRAO;

function calcINSS(a) {
    let e = 0, o = 0;
    for (const [t, s] of T().inss) a > o && (e += (Math.min(a, t) - o) * s), o = t;
    return r2(e);
}

function calcIRRF(a, e, o) {
    const t = T(), s = Math.max(e + (o || 0) * t.dep, t.simplificado), i = Math.max(0, a - s);
    let n = 0;
    for (const [a, e, o] of t.irrf) if (i <= a) {
        n = i * e - o;
        break;
    }
    return n = Math.max(0, n), a <= t.redutorIsencaoAte ? n = 0 : a <= t.redutorLimite && (n = Math.max(0, n - (t.redutorA - t.redutorB * a))), 
    r2(n);
}

function meses13(a, e) {
    let o = 0;
    const t = e.getFullYear();
    for (let s = 0; s <= e.getMonth(); s++) {
        const i = new Date(Math.max(new Date(t, s, 1), a)), n = new Date(Math.min(new Date(t, s + 1, 0), e));
        n >= i && diffD(i, n) + 1 >= 15 && o++;
    }
    return Math.min(12, o);
}

function periodoAtual(a, e) {
    const o = anosEntre(a, e);
    return {
        ini: addM(a, 12 * o),
        anos: o
    };
}

function mesesFeriasProp(a, e) {
    const {ini: o} = periodoAtual(a, e);
    let t = 0;
    for (let a = 0; a < 12; a++) {
        const s = addM(o, a);
        if (s > e) break;
        const i = addD(addM(o, a + 1), -1);
        diffD(s, i < e ? i : e) + 1 >= 15 && t++;
    }
    return Math.min(12, t);
}

function rubricasPonto(a) {
    const e = a.ponto || {}, o = e.min || {}, t = a => {
        const e = Math.round(a || 0);
        return `${Math.floor(e / 60)}h${String(e % 60).padStart(2, "0")}`;
    }, s = [];
    return num(e.he50) && s.push([ `Horas extras 50% (${t(o.he50)})`, num(e.he50), "p" ]), 
    num(e.he100) && s.push([ `Horas extras 100% (${t(o.he100)})`, num(e.he100), "p" ]), 
    num(e.not) && s.push([ `Adicional noturno 20% (${t(o.not)})`, num(e.not), "p" ]), 
    num(e.dsr) && s.push([ "DSR sobre extras e noturno", num(e.dsr), "p" ]), num(e.faltas) && s.push([ `Faltas (${o.faltas} dia${1 === o.faltas ? "" : "s"})`, num(e.faltas), "d" ]), 
    num(e.dsrFalta) && s.push([ `DSR perdido (${o.semanasFalta} semana${1 === o.semanasFalta ? "" : "s"})`, num(e.dsrFalta), "d" ]), 
    num(e.atraso) && s.push([ `Atrasos (${t(o.atraso)})`, num(e.atraso), "d" ]), s;
}

function folhaItem(a) {
    const e = a.ponto || {}, o = r2(num(a.sal) + num(a.adic) + num(a.adicFix) + num(e.he50) + num(e.he100) + num(e.not) + num(e.dsr)), t = r2(num(e.faltas) + num(e.dsrFalta) + num(e.atraso) + num(a.afastV)), s = Math.max(0, r2(o - t)), i = calcINSS(s), n = calcIRRF(Math.max(0, s - num(a.pensao)), i, a.dep), r = r2(i + n + num(a.desc) + t + num(a.pensao) + num(a.benDesc) + num(a.contrib) + num(a.descExtra));
    return {
        bruto: o,
        base: s,
        dBase: t,
        inss: i,
        irrf: n,
        desc: r,
        liq: r2(o - r + num(a.salFam)),
        pensao: num(a.pensao),
        salFam: num(a.salFam),
        fgts: r2(s * T().fgts)
    };
}

const S = {
    tenant: null,
    user: null,
    view: "dash",
    data: {}
};

function load() {
    COLS.forEach(a => S.data[a] = Store.get(S.tenant.id, a, "config" === a ? {} : []));
}

function save(a) {
    S.user && S.user.contador || (Store.set(S.tenant.id, a, S.data[a]), "colab" === a && sincDiretorio());
}

function audit(a) {
    S.data.audit.unshift({
        id: uid(),
        em: (new Date).toISOString(),
        por: S.user.nome,
        acao: a
    }), S.data.audit = S.data.audit.slice(0, 500), save("audit");
}

const colabById = a => S.data.colab.find(e => e.id === a), ativos = () => S.data.colab.filter(a => "desligado" !== a.status && "admissao" !== a.status && noEscopoLoja(a)), REGUA = {
    tolerancia: 5,
    leitura: 15
};

function linkPagar() {
    return NEXUM.linkAssinatura || (NEXUM.suporte ? `https://wa.me/55${NEXUM.suporte.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá! Quero regularizar o pagamento do NEXUM RH da empresa ${S.tenant.nome}.`)}` : "");
}

function telaBloqueio(a) {
    const e = addD(pd(S.tenant.expira), REGUA.leitura + 1), o = can("admin"), t = linkPagar();
    $("#root").innerHTML = `<main style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#F3F5FB"><section class="panel" style="max-width:520px;text-align:center;padding:34px 30px">\n    <div style="width:64px;height:64px;border-radius:50%;background:#FDECEF;color:#C62D46;display:flex;align-items:center;justify-content:center;margin:0 auto 16px"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>\n    <h1 style="font-size:24px;margin:0 0 10px">${a.manual ? "Acesso bloqueado" : "Acesso bloqueado por falta de pagamento"}</h1>\n    <p style="margin:0 0 8px">${a.manual ? `O acesso de <b>${esc(S.tenant.nome)}</b> ao NEXUM foi bloqueado pela administração da plataforma. O Portal do Colaborador também está bloqueado.` : `A licença de <b>${esc(S.tenant.nome)}</b> venceu em ${fd(S.tenant.expira)} e o sistema está bloqueado desde ${e.toLocaleDateString("pt-BR")}. O Portal do Colaborador também está bloqueado.`}</p>\n    <p class="hint" style="margin:0 0 22px">${o ? "Assim que o pagamento for confirmado, o acesso volta. Enquanto isso, você pode baixar todos os dados da empresa." : "Avise o administrador da empresa para regularizar o pagamento."}</p>\n    <div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap">${o && t ? `<a class="btn" href="${t}" target="_blank" rel="noopener">Pagar agora</a>` : ""}${o ? '<button class="btn sec" id="bq-bk">Baixar backup dos dados</button>' : ""}<button class="btn ghost" id="bq-s">Sair</button></div>\n    <p class="hint" style="margin:22px 0 0;font-size:13px">Conforme o <a href="contrato.html" target="_blank" rel="noopener">contrato de prestação de serviços</a>, após 90 dias de bloqueio o contrato é encerrado e os dados podem ser excluídos, com aviso prévio.</p></section></main>`;
    const s = $("#bq-bk");
    s && (s.onclick = () => fazerBackup()), $("#bq-s").onclick = sair;
}

async function iniciarDemo() {
    const a = "demonexum";
    let e = Store.tenants().find(e => e.id === a);
    if (!e) {
        e = await novoTenant({
            empresa: "Loja Exemplo (demonstração)",
            nome: "Você (demonstração)",
            email: "demo@nexum.app",
            senha: "demo1234",
            cnpj: "11.222.333/0001-81",
            telefone: "45999990000",
            plano: "profissional"
        }, a);
        const o = Store.get(a, "config", {});
        o.passosOcultos = !0, o.backupAuto = !1, o.lojas = [ {
            id: "L1",
            nome: "Loja Centro",
            minimo: 2
        }, {
            id: "L2",
            nome: "Loja Shopping",
            minimo: 2
        } ], o.empresa = {
            ...o.empresa || {},
            cidade: "Foz do Iguaçu/PR",
            endereco: "Av. Brasil, 100 - Centro"
        }, Store.set(a, "config", o);
        const t = [ "529.982.247-25", "111.444.777-35", "390.533.447-05", "714.602.380-01", "268.371.890-42", "934.051.700-56", "612.843.290-07", "087.215.390-30" ], s = [ [ "Adriana Souza", "Vendedora", "L1", 2200, "1996-03-14", "2023-02-01" ], [ "Bruno Martins", "Vendedor", "L1", 2200, "1999-10-21", "2024-05-10" ], [ "Carla Mendes", "Caixa", "L1", 1900, "2001-07-03", "2025-03-03" ], [ "Diego Lima", "Técnico de celulares", "L1", 2800, "1993-10-09", "2022-10-05" ], [ "Elisa Rocha", "Gerente de loja", "L2", 3500, "1990-01-28", "2021-06-15" ], [ "Fábio Nunes", "Vendedor", "L2", 2200, "1998-12-11", "2024-11-04" ], [ "Gabriela Alves", "Vendedora", "L2", 2200, "2000-05-19", "2025-08-11" ], [ "Hugo Pereira", "Estoquista", "L2", 1900, "1997-10-30", "2023-10-02" ] ].map((a, e) => ({
            id: "d" + e,
            nome: a[0],
            cargo: a[1],
            loja: a[2],
            salario: a[3],
            nascimento: a[4],
            admissao: a[5],
            cpf: t[e],
            status: "ativo",
            tipo: "clt",
            escalaId: "segsex",
            dependentes: e % 3 == 0 ? 1 : 0,
            asos: 3 === e ? [] : [ {
                id: "aso" + e,
                tipo: "periodico",
                data: iso(addD(hoje(), -40 - 25 * e)),
                resultado: "apto"
            } ],
            ...3 === e ? {} : {
                asoData: iso(addD(hoje(), -40 - 25 * e))
            },
            telefone: "4599" + String(1e6 + 1234567 * e).slice(0, 7)
        }));
        Store.set(a, "colab", s);
        const i = [];
        for (let a = 1; a <= 16; a++) {
            const e = addD(hoje(), -a);
            e.getDay() && 6 !== e.getDay() && s.forEach((o, t) => {
                if (6 === t && 3 === a) return;
                const s = 2 === t && 2 === a ? "08:17" : "08:0" + t % 5;
                i.push({
                    id: `p${a}_${t}`,
                    colabId: o.id,
                    data: iso(e),
                    marc: [ s, "12:0" + t % 4, "13:0" + t % 4, 1 === t && 4 === a ? "19:40" : "17:4" + t % 9 ],
                    origem: "bio"
                });
            });
        }
        Store.set(a, "ponto", i);
        const n = [];
        s.forEach(a => {
            const e = pd(a.admissao), o = anosEntre(e, hoje());
            for (let t = 0; t < o - 1; t++) n.push({
                id: `fe${a.id}${t}`,
                colabId: a.id,
                inicio: iso(addM(e, 12 * (t + 1) + 2)),
                dias: 30,
                abono: !1,
                aquis: iso(addM(e, 12 * t))
            });
        }), Store.set(a, "ferias", n);
        const r = iso(addD(new Date(hoje().getFullYear(), hoje().getMonth(), 1), -1)).slice(0, 7);
        Store.set(a, "folhas", [ {
            id: "f" + r,
            comp: r,
            fechada: !0,
            itens: s.map(a => ({
                colabId: a.id,
                nome: a.nome,
                cargo: a.cargo,
                sal: a.salario,
                dep: a.dependentes,
                adic: 0,
                desc: 0
            }))
        } ]), Store.set(a, "ocorr", [ {
            id: "o1",
            colabId: "d6",
            tipo: "atestado",
            data: iso(addD(hoje(), -3)),
            dias: 1,
            desc: "Atestado médico de 1 dia."
        } ]), Store.set(a, "solic", [ {
            id: "s1",
            colabId: "d1",
            tipo: "adiantamento",
            dados: {
                valor: 400,
                motivo: "Conserto da moto"
            },
            status: "pendente",
            criadoEm: new Date(Date.now() - 36e5).toISOString()
        }, {
            id: "s2",
            colabId: "d2",
            tipo: "ajuste_ponto",
            dados: {
                data: iso(addD(hoje(), -2)),
                marc: [ "08:00", "12:00", "13:00", "17:48" ],
                motivo: "Esqueci de bater a entrada"
            },
            status: "pendente",
            criadoEm: new Date(Date.now() - 72e5).toISOString()
        } ]), e = Store.tenants().find(e => e.id === a);
    }
    entrar(e, Store.get(a, "users", [])[0]);
}

function publicarMural() {
    if (!(S.tenant && S.data && S.data.colab && podeEditar() && can("admin", "rh"))) return;
    const a = hoje(), e = a.getMonth() + 1, o = a.getFullYear(), t = a => {
        const e = String(a || "").trim().split(/\s+/);
        return e.length > 1 ? `${e[0]} ${e[e.length - 1][0]}.` : e[0];
    }, s = ativos().filter(a => a.nascimento && +a.nascimento.slice(5, 7) === e).map(a => ({
        nome: t(a.nome),
        dia: +a.nascimento.slice(8, 10)
    })).sort((a, e) => a.dia - e.dia), i = ativos().filter(a => a.admissao && +a.admissao.slice(5, 7) === e && o - +a.admissao.slice(0, 4) >= 1).map(a => ({
        nome: t(a.nome),
        dia: +a.admissao.slice(8, 10),
        anos: o - +a.admissao.slice(0, 4)
    })).sort((a, e) => a.dia - e.dia), n = {
        mes: iso(a).slice(0, 7),
        aniv: s,
        casa: i
    };
    JSON.stringify(S.data.config.mural || {}) !== JSON.stringify(n) && (S.data.config.mural = n, 
    save("config"));
}

function painelLimiteVale(a) {
    if (!podeEditar() || $("#lv-p", a)) return;
    const e = (S.data.config.vale || {}).pct ?? 40;
    a.insertAdjacentHTML("afterbegin", `<section class="panel" id="lv-p" style="padding:14px 18px"><div class="row" style="gap:10px"><span style="flex:1"><b>Pedidos de adiantamento pelo portal</b><br><span class="hint">Cada funcionário pode pedir, por mês, até este percentual do salário. Os pedidos chegam em Solicitações para você aprovar.</span></span><label class="hint" for="lv-v">Até</label><input class="inp" id="lv-v" type="number" min="0" max="100" value="${e}" style="width:90px"><span>% do salário</span><button class="btn sm" id="lv-ok">Salvar</button></div></section>`), 
    $("#lv-ok", a).onclick = () => {
        const e = Math.max(0, Math.min(100, parseInt($("#lv-v", a).value) || 0));
        S.data.config.vale = {
            pct: e
        }, save("config"), audit(`Definiu o limite de adiantamento pelo portal em ${e}% do salário`), 
        toast(e ? `Limite salvo: ${e}% do salário por mês.` : "Pedidos de adiantamento pelo portal desligados.");
    };
}

function painelIndique(a) {
    if (!S.tenant || $("#ig-p", a)) return;
    const e = String(S.tenant.id).toLowerCase(), o = `${NEXUM.site}?ind=${e}`, t = `Uso o NEXUM RH na ${S.tenant.nome} para ponto pelo rosto, folha e holerites no celular. Teste grátis: ${o} (código de indicação ${e})`;
    a.insertAdjacentHTML("beforeend", `<section class="panel" id="ig-p"><h2 style="margin-bottom:6px">Indique e ganhe 1 mês grátis</h2><p class="hint" style="margin-top:0">Cada empresa que assinar o NEXUM RH com o seu código dá a você um mês grátis, lançado na sua licença quando o pagamento dela for confirmado.</p>\n    <div class="row" style="gap:10px;align-items:center"><span>Seu código: <b style="font-size:18px;letter-spacing:.04em">${esc(e)}</b></span><span class="sp"></span><button class="btn sec sm" id="ig-c">Copiar link</button><a class="btn sm" href="https://wa.me/?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">Mandar pelo WhatsApp</a></div></section>`), 
    $("#ig-c", a).onclick = async () => {
        try {
            await navigator.clipboard.writeText(o), toast("Link copiado.");
        } catch (a) {
            toast(o);
        }
    };
}

function licenca() {
    const a = S.tenant, e = pd(a.expira), o = diffD(hoje(), e), t = a.trial ? 0 : REGUA.tolerancia, s = !!a.bloqueado;
    return {
        ativa: !s && o >= -t && !a.suspenso,
        tolerancia: !s && o < 0 && o >= -t && !a.suspenso,
        bloqueada: s || o < -REGUA.leitura && !a.suspenso,
        manual: s,
        suspenso: !!a.suspenso,
        dias: o,
        plano: NEXUM.planos[a.plano] || NEXUM.planos.essencial,
        trial: !!a.trial
    };
}

setTimeout(() => {
    try {
        publicarMural();
    } catch (a) {}
}, 7e3), setInterval(() => {
    try {
        publicarMural();
    } catch (a) {}
}, 36e5);

const can = (...a) => a.includes(S.user.role), podeEditar = () => "leitura" !== S.user.role && licenca().ativa;

function toast(a, e) {
    $$(".toast").forEach(a => a.remove());
    const o = document.createElement("div");
    o.className = "toast" + (e ? " bad" : ""), o.textContent = a, o.setAttribute("role", "status"), 
    document.body.appendChild(o), setTimeout(() => o.remove(), 3200);
}

let _onClose = null;

function modal(a, e, {foot: o = "", size: t = "", onMount: s, onClose: i} = {}) {
    closeModal(!0);
    const n = $("#modal-root");
    n.innerHTML = `<div class="ov" data-close><div class="modal ${t}" role="dialog" aria-modal="true" aria-label="${esc(a)}">\n    <div class="modal-h"><h3>${esc(a)}</h3><button class="x" data-close aria-label="Fechar">×</button></div>\n    <div class="modal-b">${e}</div>${o ? `<div class="modal-f">${o}</div>` : ""}</div></div>`;
    $(".ov", n).addEventListener("click", a => {
        a.target.hasAttribute("data-close") && closeModal();
    }), document.addEventListener("keydown", escClose);
    const r = $("input,select,textarea", n);
    r && setTimeout(() => r.focus(), 30), _onClose = i || null, s && s($(".modal", n));
}

function escClose(a) {
    "Escape" === a.key && closeModal();
}

function closeModal(a) {
    const e = _onClose;
    _onClose = null, $("#modal-root").innerHTML = "", document.removeEventListener("keydown", escClose), 
    e && !a && e();
}

function confirmar(a, e, o = "Confirmar", t) {
    modal("Confirmar ação", `<p style="margin:0">${a}</p>`, {
        size: "sm",
        foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn ${t ? "danger" : ""}" id="cf-ok">${esc(o)}</button>`,
        onMount: a => $("#cf-ok", a).onclick = () => {
            closeModal(), e();
        }
    });
}

function formData(a) {
    const e = {};
    return $$("[name]", a).forEach(a => e[a.name] = "checkbox" === a.type ? a.checked : a.value.trim()), 
    e;
}

function opts(a, e) {
    return a.map(([a, o]) => `<option value="${esc(a)}" ${String(a) === String(e) ? "selected" : ""}>${esc(o)}</option>`).join("");
}

function colabOpts(a, e = !0) {
    return opts((e ? ativos() : S.data.colab).slice().sort((a, e) => a.nome.localeCompare(e.nome)).map(a => [ a.id, a.nome ]), a);
}

function masks(a) {
    $$("[data-mask]", a).forEach(a => a.addEventListener("input", () => {
        const e = {
            cpf: cpfFmt,
            cnpj: cnpjFmt,
            tel: telFmt,
            cep: cepFmt
        }[a.dataset.mask];
        e && (a.value = e(a.value));
    }));
}

function printDoc(a, e) {
    const o = S.data.config.empresa || {}, t = /class="(rp|gx|dp|nxd)/.test(e);
    abrirImpressao(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(a)}</title><style>\n    @page{size:A4;margin:12mm 12mm 14mm}*{box-sizing:border-box}\n    body{font-family:Arial,Helvetica,sans-serif;color:#1B2436;margin:26px;font-size:12.5px;line-height:1.55;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n    header.nxh{display:flex;align-items:center;gap:14px;background:linear-gradient(120deg,#0B1E4A,#123A8C);color:#fff;border-radius:8px;padding:12px 16px;margin-bottom:20px}\n    header.nxh .em{flex:1;display:flex;align-items:center;gap:12px}header.nxh .em img{max-height:42px;max-width:140px;background:#fff;border-radius:6px;padding:3px}header.nxh .em b{font-size:14.5px;display:block}header.nxh .em span{font-size:10.5px;opacity:.85;display:block}\n    header.nxh .mk{text-align:right;font-size:10px;opacity:.9}header.nxh .mk img{height:28px;display:block;margin:0 0 3px auto}\n    h2{text-align:center;font-size:16px;text-transform:uppercase;letter-spacing:.05em;color:#0B1E4A;margin:0 0 16px}\n    h3{font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;color:#0B1E4A;background:#EEF3FB;border-left:4px solid #2E6BE6;padding:5px 9px;margin:16px 0 8px}\n    p{text-align:justify;margin:0 0 9px}\n    table{width:100%;border-collapse:collapse;font-size:11.5px;margin:8px 0 12px}th,td{border:1px solid #C9D5EA;padding:5px 8px;text-align:left;vertical-align:top}th{background:#EEF3FB;color:#0B1E4A}td.n,th.n{text-align:right}\n    .ass{margin-top:56px;display:flex;gap:40px}.ass div{flex:1;border-top:1px solid #1B2436;text-align:center;padding-top:5px;font-size:11.5px}.ass small{color:#5A6680;font-size:10px}\n    .pb{page-break-after:always}footer{margin-top:26px;padding-top:7px;border-top:2px solid #0B1E4A;display:flex;justify-content:space-between;font-size:9.5px;color:#5A6680}\n    ${CSS_NXD}@media print{body{margin:0}}@page{@bottom-right{content:"Página " counter(page) " de " counter(pages);font:9px Arial,Helvetica,sans-serif;color:#5A6680}}</style></head><body>\n    ${t ? "" : `<header class="nxh"><div class="em">${o.logo ? `<img src="${o.logo}" alt="">` : ""}<div><b>${esc(o.nome || S.tenant.nome)}</b><span>CNPJ ${esc(o.cnpj || S.tenant.cnpj || "—")}${o.cidade ? " · " + esc(o.cidade) : ""}</span></div></div><div class="mk"><img src="${LOGO_MARCA}" alt="NEXUM RH">${(new Date).toLocaleDateString("pt-BR")}</div></header>`}\n    ${e}${t ? "" : `<footer><span>Documento gerado pelo NEXUM RH · nexumdp.com.br</span><span>${(new Date).toLocaleString("pt-BR")}</span></footer>`}\n    <script>window.onload=()=>setTimeout(()=>window.print(),350)<\/script></body></html>`);
}

function abrirImpressao(a) {
    try {
        const e = URL.createObjectURL(new Blob([ a ], {
            type: "text/html;charset=utf-8"
        })), o = document.createElement("a");
        o.href = e, o.target = "_blank", o.rel = "noopener", document.body.appendChild(o), 
        o.click(), o.remove(), setTimeout(() => URL.revokeObjectURL(e), 18e4);
    } catch (e) {
        const o = window.open("", "_blank");
        if (!o) return toast("Permita pop-ups para imprimir.", !0);
        o.document.write(a), o.document.close();
    }
}

function baixar(a, e, o) {
    const t = document.createElement("a");
    t.href = URL.createObjectURL(new Blob([ e ], {
        type: o
    })), t.download = a, t.click(), setTimeout(() => URL.revokeObjectURL(t.href), 1e3);
}

const LOGO_MARCA = "data:image/webp;base64,UklGRhQkAABXRUJQVlA4WAoAAAAQAAAAvQEAbwAAQUxQSLgSAAAB70eQbfPN3/wDiIgcfblLOOE4YNu4IUj+lP0XtpL0WCCi/xOgE7pL87OSktyQ/FIOjgD+2axAay98UoAkAdp5QLsNLcx4jtImXLHkmWklJeMdoLOYtocHoEey2G6rPGi5te22vZu2Tewbt3ni9pHb2jZ37ZuZJ30ztudItko5/MJtn7itfQE5uwLxjCvNdS2RtCWGsQsCEJckQAJkxpbE0ehsIcuuLzvRbZtfuvSvwIbtnyFJ1p5fRFb1zPRoZ3ZWZ3Zm99i2bduvbdu27WPbtm1r7d1hd1dG/D5UVURmVu17ar9FxAQwaEUnQsiZJarYsiJXSMwO5GWhSLvn0Yf/77yQV14xceBxD7xxvvB9r/4iMS8FRdj1gz9zNm9+BKvuYO/7sR87k+nJK/7mo4QlEGHtR79yAyY6U1leZamB7/3twySE3ZD+63ewFiyK+IxPpJRCDC2r7QC3+aOH0UYx7Rw5//7ksEhR8OQPpbQ1iQBeaUVGv3Vse1KgsG0OPvIAWpgQ4BHvSmlrkhJAYoWthhu+P6UUKc+JO9+CpIUIAe7/5pQmk5SmTLa8qlLi5jegDVQHc+6dZQ0vKHO3n3ggmcAKPFh3OIBEl8HhPnvRwIISd/n5x2IHSrW64tBdyIGO1XL6mEErJG76A4/BOVIqJMsrqJC51S3IonOJ0RoajELiBj/3tEiOrMSVucNZiF7F2joDVUgc+pkf2EUKrMbFGbcli953rA9CMXHwx35oPymIlbjMzW5FDgxwfdcAIj79p354P20Uq/GYuN0hxDDHY9SPYPcv/cyZpCBW5GL/XaLFMEUc4T5EeNaPnUkKomPjFZPMObcgieHGnfRoDjz8MCmIPo1XSErc5jCIATvu6k5h6wATiR6FhFZHgfW77kAMWtZaZ1z1BRxYmQsO34Y2MHSzDuoi8q8EejY2XhGFxM2uD2IRI502739ObPtaJUd0+32IhTQjXCd++GtN7ktIaCXUcPYdyYGFHdGB73RFcF8rY2XOuQlZLKpgO64BmRW5Mnc6A7HYO7Cq1J+x8concMqdRohFXxeLaFa+MgdvRisW3WyLi7D6VeYOh0Esw3H06s3NbXcTWJLj5rsddeAhqMgzNEsLIUlTnnPgFiSxJMXYqECLoSIPIRTlqaAp9WbnqTjLc0R2HyHk3MG0GvVTLgPyLEIcXIjUrh3EYomGMQNXlVwUye6tXGbIIdOt3F0AdsQ8S5IIURtHQfS9zyYoRDunq5jes5Yw2glhYAFGZx3Yb+BKwOHIBma5bm/myB4EQmUejQHPGJMSfYeDeCo0o3DcIG7whMfFEAQSZAXZU5olDEInP/XVkBV++xUvffmrXg0oivimf3zSGuqOWz/qdrdrpoxA8JlPfeniGxDZ9av7UGeRP/pCGwiSrOTf/bdIetB/jwTWR5/zADQoceiv3vqlL33RpPh7/4J15RdYvs3aPAYoRHnId/3fbQFsZH3mec+IqJeYfu9nUpgRgif3JBJe9pKXMciNX/2HRuEzv/OYxz/2Ucx94IN+7Jf20bV43G83zBa2sznjjAM/ORbxdX90wx7MXQ9QemcENz+Lmacefszt0ZDY/pib7t136gGAWwM8Fy0f1kdohgZQH7j7jSg8eO4Tvnednm+xzvy88zBy3J1aDSLywHfKNz2znaQ0L7UT2mvkTsSkcZJmzJYnHNnKEO/ZNvR53CnOaZtNgJRTM5XbxBE0oMkWk2wb2mYT9NaPNmkJsW0bMzwAY+MSaHPbzMupJfZj7BTneQNwG0MYRAoX3Rlz9i41cV6MDVy+GTrhCCmK8pzJRGKkbSa9SNIcielRkKYUImww3M1ECJIEUiSmnyOwhMW4mdGm/gChMoUQ5oUQIQh1B42kOZIAxFBTfOcljbhhtOZNi0uS6sRRRK3z2iYC4YbcS5emVPnYQMzGSYqFPvhnapcREOIUC5noMOMeFrptPpuBQ9AUYc4DV5gtU22PfxFjEH27TFO5yKQtPACRN3ERpF9/d5OWFGEncgyL0G1A3anMA6PlYyhzQ9qmCHEx1QlVmeYngSBmCnUmclmn8oT+TbtFtR/y1ZiXlNi+nRS0COpkPKZ7lw3e4cTncF4/884pFlnp6zWTLNeY+AOsgZht3Nkw01Z/MKFWsHMvWlLTJnoQxmUdj+NABEgDIocv3/lY0557LirC4ehluMSJetkAYpChLEypSvlkb1lc6462vT4OYqDj2Fnvyf3Qbnve9xHaM/dkFWFdfSmed8KqMvkEgJkv1JmpFKbTrc2eUku9lx7xZ04OQqhMHRGbrlRmwC6L9P+wt0Rx43EuAy49FuZMWrrcwsgUDdsdMJn0odzSoZae+KeEBlDdlRiPO+pQKrH+52ONESCEQbMkARlz8hVXyHAYVGYuPSZDxnSoLCBGSt2DOunStG1npt3g2giIDNDGZZ2bCOoil4n6v/0cQ70+teYCJEi5izTBOjphsLlMU+4AaLdwN3CCru1lt5DuChEC7mvaLtvdxNRXMiA3Z6EyxKVEfXIL13kT6/gPEzyUyhldb23SqWy6NaD/B7iqVwVUV5kBKnLb32zlfYeoNHzTW2f+X2yrcoIcPnt7VOEeVOYezOakC3kDdyMQA7eXUc+uQIGePVUszGDlvXtREah9QPqR5k20VUx9+s4VZrB5yt0gUsZVTBCdDV/XOriCEHtabHFwb1YZYfNSvPMsSo2FGLrKjLrDtInqLZbokXYZuRd/k+qmGYDKQgzRszTlGkH2LOD0JldYV1ymtGMbaR7tBDPTA8o1gLoCNjZrJnRv8LASb/sB5eWjKpckvv815AoUelORdTwx6EOgIszVV0SPd5DmTDboWr2obGZFdhGbucyU5zJAw4IPPWR79NLpN/7Icw5QHypUVy7+6rLoGBE42yBshWBDAJKP/P535Hkcptacd1Ic2CDPSC0L2YXLgsqY5JIELlr4992LHfha5Sf/ixaXiRjLer8//T/+b2M7R+b0GuDKHHh0ygZiplQV7sGdFJvPO7uIlBVmZRDFX8sL9p77RE7HutZw/Ml/aUioCBNjkcvUQeqtjZFS5V2HUIW5Em17ltqMA8Wu6NcdqCTx/J8IFWw4CIstMIWZtz2NvFjvvZ/MqVx70PzUv4wTiUpR3oXKYm+xyUXg3fupFd/hVfFXRmy1LIb6gn3/9ru4jEQIkKjd/7Inh7RY77uvyKzhpaYSNT/+z80EQsW0CnJfQ1SFOG2/VWa4jH+Nv3/+SZajpypD+AOq/zvDMVRk2tErnh6rNDDADj/2HLRMVOWSmXb8oS40T2WeWnRx+rasIhzaC0n83j2+QVukioCG0qXyGttARemfOIkpbUcvfbZsasXADdjh+9dZ5hUCnAOhCjQnlOWFUA1wbmMVQbjmciCQ6UEMNk+5LJMTDeXfn56aIqWT0aue4UhlYPhT2IxPvZbwDGzIdU6dzPTQ3AFnUmuOX0EmU+4K92BU1q1bMy7jnlEq0ejVT8vKhDLAQ9MUltd3LxFXqYRZGJjgCvCMLgfXYYwcqMGcf5UyvWTcGTWaCmURWsC4IJBM8Suf1ipTmwEPzDPIMB6hZdW1MKrJpoFcZsAVyX21qakKpBRvVANcvhGqXBZQD6EsTFVqFmtoHlEUb39aqwy4bKHFaJ3lqUFgOlRsG9qyRdzG5TUND/xhvO9MVMMFlstyUWYX3Zt9qKTtgDlso+vxqFUGk8u8SMCe9WUhXOGuAOMKwt23gsvcwV9/p8kmgEFTRnOESVzzEtqiEQ89+cZ10p59qIYrqNxoS8yh7uT1sym+pg9CR9tHDpkOBWhgKmLndrQU6lWmMjKq4LX3zmtl6uBmX2HYDY/efJW4BE7dYdVwUcXxzbI7oa6Cbn6GQ8kVuMrzrB2dhAYyy9FFYvuIpeiqfk3t3lfe75qy0MH+JqaenF3E3kj0/21dCnvXc4WVzysxl5+P5+Xmqz+jtpsUP/pnapkf+BLd2wTjKmUKVeeBVW8PWUtg4KEm7X3tRahGKrFy21uxYK8shSZsXQOH5TIcNq4oCZPzSjC/1IaOwp9c0OR5Du3XMbgbDHE3qtgWUUG9tFBi3LAEXaWyXCMMLok+CKGkXphhr2MgAEcvgbNARaBjl+NZBD7mkhw+9+boLhyPPQdTwLe/PVWpeVgejymPDaZrsfDmjODF61W4BkigAmREqasGbkaY6YC5+Ig4h1pz+RE8y7xToQD00a0uJD6Yi7I/shkNuaxWsSgGRB8emmsQu7EWzag7ow7IlIvyLmITU1/Js0xDqbnqJOPTaoDjm8zO+sDXlUvMNeQmlKnZ4uTxQKn0SqZV5gq0Nkco0rcHpirMmOXeCZOy/q9qGajMblABcGn2tgOowlx9MnjKceM5ZcBNbgJqYghBIcQmwtod10RpDt98g3JvjAPtFDFQ6zKDWTRgx8IF3EfHAvdhl/3414MJGAmMBUbIaBQCbJ54zXkyEHZS2Tbn/WDilNNQGXDxVpgi8z9Hosu411/diuJ9z37qmHLrn09G9wcNWykRA8vWHQjW8WJFoaGxxYB/gv4f/fqQcBhTmbjgVudsilPWXcUVzIoX/JtSBWnzfX/w9Nvd8HpnXv/mD/u5F5yXSGU5nP+fSgAuU5UIX4pjmhE9awHUAZjT0QKJnt0R6swdJHfTzk6TCbeQgbidSuMJpCwO7Mqq4aIZyKc+y6Es5Agw2Ug7mgAkhaKQDv72keCpXNbpgX988b/dkNjTtAfmTvBoFwtsbLkzkbsio26G28yMcdReYhDNmEqx2RKYeU60yiwumUHI9zojhSJwtiLTOSuI2gf/X0xMq6/MdKB/swzluLZAImAWcUKPHsL8dDkBGK9TaTY3MXOvR7XykRmI2+GKac8QHd5iTzBduAMUQwz0bZam13aiRQEJLYDIuDMNxkwSAppt1GcKzcEqa+vyGZjTwFXd79mbybOWo0EamLoSO/awqHZLrUtM6AxILP7mUYzYPqZ6kikVcU8N6PjVGBBsET0Ew8Y2lJntsrBAg+8M2LULLYgucXRnvdoE1I00mBMbTG/fQX2iXHl0VpU5chQDmAsdsnvLkYuvprRiYQ0amntg24iFzPHkn2DKVabukGhZZHP8aqbX11FNS733noLKgOPHmCk+8iWa5F6SlD5wFd17UQAP7QrUmVhfzwtg8eyPhlwxaEPuwK3dX4KTJzGZcYMraTOuErv2u5prTmLA8JEXXU6TkzvKuYF3vWYLF9n2HHtILhPgIcX2sX9M0xlwve3W0GyPCJQ37c//+aSZ03rUi+Hn/wK7IDVPoqH5TkoDSK85hUjwQ168k+KU0gd2E6iP6X5vjlRar3nWCaYjnPVH56WUJpsKqMS2o8hv/SeIovjn/tKa02j7YCJPe15BzGsbDLvJv3J3Yh/sYvDSiOqmffb/UHoR7gFon/ort6b4fkTpZUevkkHCsyR7SoABHX3dUyEgdn/yrI1oEDZC11z4wgNEuozp4b92gx3C80S78weeF6dQhP0/8MarUgKc5igI4Muve8GnUKDYPPa/kRGIxGfxQAL3emVjTBBOfIuBm78IgX7XsIaVJ3Q5ulPMtiSRNz5F6ifkcMt9shXAmRMBRHP47IwlmRo05xqQAHTGGJvCQ6eA6DZk9q2DjWYgpcs3masGOPj4v7jjjU8XhZvf+uL73/epLRSoTHBWyBZI0F5MGghwxjjZUoDYAmhAob3rfYn9iN0MWmyx+DGxmCFS6SljCKLrmE2vigFg72kHD+5YX3M6efLoty+8sAWanFnaYsCZhxLpyZyJh+MU6TgWpd6QVKcQejPzpRnzg+hTqspFQIhNzlRGOZtOQ4k9JKnAZsh5xPWEepreh4Yin+C7UUmaZ9v8/zAHbX3VmQFmjRhqiOi7kWtdDcJJvO6VDDVsG8hWxqx+xQCdIh96EMSByKNTB5GOsSLPDRf9X0MIDNa79qHeAivyDO1LX9kSGfS2hr6zVkV2P3bkHS+4mCgGLZpxb6yM1UsLX/jfjxKzGfy2nagzM8msjEWPCa7639cim+GL03e6M/IxVsfuLif413NOEDILuh7clQMrZHXlRHjH3cc/0WQWd0eDOkmJ1XdO6UvPghhYYLEud5JZKUtd5MCVv7ELBRbb7CHX5cyq2xavvQFEluB+gqtYcTtHPv6crxPFEjSJmMsCq2a7Ikcufu57iYFl+ZUrUJ7hTG7xqqkyQ/uyl29BZnl++P1EtymlEZtCrJqlAjvy3hdcSMws1W+88kvEpmHrnVdiVk/Mz5FvPe/DxGyWqgMv+8P/ff0r/ugfLsWsnq0ZaTJJx/7wFBRYvpHZQaysvZnSK24JkaWsGENoAqvr1KTPPx4acV1sVnP1r64TAtfBOmmcX/A3ELlONuzOn/p1aMR1sjry/ve/hWiuo/XW0yBucV0tVlA4IDYRAABQXQCdASq+AXAAPikUiEMhoSESeiSUGAKEpu3V/6YH+g6/aXHQvxr/p364fKpU37x/afzr+8f+A5Nw1XZ1+G/uv7yf3Xtx+YP+j39r/n37ff2P/////xWeY/+h/1//r/5H2svVj6AH81/sX/Y9pz1Kf7J/xfYI/mP+S/+vso/47/u/6z9//ob/Xv/vf5f99foE/lX9S/5/579wB6hX8A9V/rx/N/wy/UnzL/0H5AdHX7B5Yj9Dxf8AJ/HU1/WP9Vxt9yz/kfUbwEPMvYD/iP9D/yv5KfK9/Kf9r/IfuB/gPZl+Wf5L/v+4H/Gv5t/qP7J+7/+E/////+1714fuB7Ev6iKu4qOWMks9Mkv3WyL0grW7s8hQEmMKYSigUzwh32L8XxNf+4GODP1JAHt3L0l2yzq8NFQ/af6lecScTS7sUGqHZ3mNhI/W3fKWe9ovEDL7+1WpvIeh3pgbJbCSIzre4bqJYQ1Dztq/GQAapL+y1z9pn+1+i49drm425vh0bYUS7zQ/YJqQO53io7tuPBizz1ousl4NwGNZTotcCXMtGH0j7uzIqfDhrsi0GW+2UeDEspBadQt9JWHzWq7zuz5r9qEHrbjqOyQyfEjFrRjtbw+QZAxXpujTcy8RaDo9N/6fvFVTB2RXEbwReUCPK2ilxbpYdYKhbjBxh4mkMC4D1FOH9bO8sKEWGli0VbV5GIlmi3+uynzSaGAQXMjh7GABpZebiNLttVKqXOOw/p1z2jU91arwS8ag664Jam979CEl2wgcb1y6zwb9k8jard4M5x5YH9quq5qXo5zGIuvsGsVoKLOT0qWBkQEzqVN22qqBNeyQAjaIAEvYcvtq8FjDRqJNVMZy1MDUx8mrsF3HSjKn7gtgrA/5dsusc2kLFhqWLv58DclWnzdWpIon0owygs023hg3L8m2XJ9u/nbrb4GupYJgdyY56M4Bc65n1kgaaSg8/2WKI+BJgKHKpRy4In/nUp001Y6cYg/L0l2yzq8vAAD+/2Aw91PSfzuwDGmwxJPXdLAbI+j4Mhsr0+ZCMGCA95JutOGUOlw/iwMXUXa6mVSvKfZpncI66kf/83vVwrlp40H9reqrs3Ye5rzvYg6HDtiWcyOb+H6idTMhleWNfRjZB0ILhmrkG9/z8+Ic2/F9zIvVDNe0Jc9dKL55uV631SGYhF9W6damy3VFbFqXYuBUc0EnkOt4tPUgMrrV8l3Q+cK1fpktXqfflV2vr3nODKV+/JdUgEIvi1pBGCUu71cEqbMfMIxYtsh0vqsvQgjo9N0aEuwDU3oTQNvVN7LT2gZh3rDLqeQqz5q/Fanfwrot0yiirSC+ZQNepE5eqK3kwz7b7sZubN+u1nmpCv+Dr2fPJ/FOzMZYUL2Srol7D7GSD16STvfy8Gpp1/w5J0PcYtP/V1BbUM5xgfT+m6hI+1RAml7n3O7U/8jnlQmcpC3jfqROT+FG0MGv4vBofEx27ka+rhjJhksU+VCMyPTDPqSr63SqAbBFlft4nj+8uQ8QmYr9Qh0kx4DNwqyqD7LjIgjkbAYGr+FwvYHp8RvawsQmiNw1Vee9qnqgVnG6x8Pba/qprKpFNtHphjp1pcfs3CCrCLLvV0+KOCCdEfYU5JmLaOZe9lEmmGdM98RSiRiz0PZ6V7/fnwUCaZ+A/O1XtVzGK5OrUW051LTwEdyQb/0MvivjA6IWfbN6vaf+xIzgKSmaE8BX/KjnrM3pgbbMQ/PTcP1Kv+gNXdSSKGTQY/C9DUEqktxLXEEYrerFIECllR3FeJifgkkOZC3wAAXFm5YaQZ+4oPQ/wfaYbeEAiw0yecmMx0JK8N511ma5fx/8W2XcC/RUQNEjZstxfhs7KNeJfjccxMOzRiRncqlnEurUXKLNH0AjXUZjtGsvMHqf8KP18u+j2Jo5+SN1WIELSXnvs6I5gF7XvSHHPEcdBuygJI0lwrMJsUeVke4mEetJjgZ9IJ8YHTnbYEOhKYE7a2xkJESm5sMKU09DPjFKC/WHEGEXe6+Cz+An5PpvUhCTPwJgZWNm22k6jffbz/IkB8uNv34pOnwrPdEBJipl/YkcuCLmBotJgKKXY6ZJzIHK278qObCcwvDCRsiv9f0WuwOpIpxD0VB5hJ8HF4fZQoFu0aXsZJrNMRXBnOqwRz3cc3jyLdyHxFIe0XyP/orw+N0IkveT6nfis/jnFr0v7odw9ySAlIAirwGJo5qxtBLXPl2vEH77gPDKF6RKGjaJNgxVscFXP7AkbgRABrBNvdm2NiG4JILurznAs2PWWR+XDzWu465+mkCA4tnGByzFiOPrOjxU8z+z5JlcgM7Iz5wVhTzvftkXHic0nCHF9u+RJ2XDB+5e+w5oyzpNIVHMEZVYPEgZzB/Z5c0fG46K5zMzZjBMc3T4ihWl8xE1w12vlRFvkYKZlnzdvKcrl3UqPl5w4A/mX57t6T//dfiSxk1I1V0kFf8vE4dMQsQBfl4Unc2CDBL87x8xoDH50GY/5uAI//NwALL+KjY7owJCmH0vpxwy4PpYMfUB/aoD3emtv4KQB/QfZ3dE4QGBP7fM0uRk08DFHfRP/6fzyc7/w9u8uDbB6rf+4A+r3c+PyUt5L/8WH8C5x5IoFIITkHRHUNuouSe8wZ+qQn+Uz26gQipKT/NwAY/+bgnpOyWAYdYsSYryeEatXeuGT/den/Tz2YMFYEkNTy0+bGeAMf9LpE58nPgQSjoTomjHBpUJGxWXBzlKe9qDvy+A50FctTmMc+9fr7MRmCcScOezC4kJCBNeacND+oXrsWW1+lpW2Va9MjLP0KAgj/Dpxj4bBhNcg/r8ZyzCpyfOAMXqYzMibXjwfGXPiCSqv2rz//rzfAO52AOLpc6p/lu6VDTwB0tR8XyJrRoQkoxuRvOHTeySAT2pYQ74QbWYJTpBfyfrWewcn9357SqKh632ZFq4LsIaiB8aIJ32jMfc2UiEHA0UGqmjJK0eKhRqFbfcXzW1E8eFVkLJ6NhHwgOC6mh2uVa8x80gimcXv2dY7miHxJvrKkqSswALUySWzok6XGwSJjpOrczb3te4mmKIUBdsJX0r/P3v/8Hz8rP9is+8tHS26CA/4wlLa/dvnXG3XhhlcBZPKADcj2fSv8vMAf91YxcN6OTEU+NuNk93eAYAHU2Er44zMd/X7WIDah/KzSTSoXdBxALaSvEHXtl37/WCCN6wJok5LPc5vdM5zcL6cLm8z1hL3MATPzRYYYyvU4NLIjenuvOOob9wz37US/6mz5r821qjd20I58VgsrmMbSj+Om2mqk9PpXYZI06yiHqLdrRfgVi6f3ag5MBlVzufDvSDythI5W77MZkYEsvC0q6XdsN9LWisJkTZv9rr4zpF79kA0CxL9fV3epyj5nZInlxH5izNilAENut0tu85NAn//3PoZSIkeRzFbAvoyf/5Ex44tmlrvfxu+ZDmTyEQnvak+/w3Lj+5lZa2fuxOm+Edgs1Xo4OYcOTSXTkDyOV8whdWV+VgAAAj8UANrBSDEqC/HuqfK+Il5Ou9mWxjQwUm7Zx0moxXu52sOsdvGFSmApZRON8p1Jdw+BSHrJHfKCrTJyqXeU+SU595h1rTcCWsQkKKCykt8934HVuaYsheMRtE0RPOKPt77Gvr1gO8sj/JpL8crlMrLFMA8oju1+90v+KsadJeNcbfryzRDAWNhPNxjJkCG2eBbsee4DTIFnt/dH8G43H1vidronxpaY72KUo/I+3dx+NwWugZdRJid8EexKM2rKYTBu1YTn5rq9HOeG8iNfBm/GnmnzpLyh4rADVgM2/u34iR1vhS+W8KCi5AABkHtVzqd8OIF+t9jngDajxw/akEiu19iEEQ8B+TTs0IEa8m3g2mYz4tWMDrSTZRDP8pLGoYt8Za0dzKO46ii4esZ3tw0OQrNCJ8r/OBmBeF4Ic3PDwet1soytozAatZXmthUV+FC7kzBVo5qEwG3pGE7M0EljhgiseVTJSX471rDzWUdzud9g+UDe/Bkt/5JazMqFlyIoCgQTZL+EWoU0boCpTrH9r77LT7jqPBmSSf1fjf6LYNibIfp2LlKwufoBVlrrRW2xQMPb/d9jv2mSa1oVJKoivN6LhV78hnEllxOQSaQrYMMu//1URGPyTb1wVIIVzoAAW386D9rsAhwvjwCTvJvJv995S27umCT3d6/osLdV1F+ZIp8mAGrb6zpUoysF2rJTMvOyLVPGlyYBZlERch12pMhVopM01l1yB60X3uHwp4RCdA1NFCOcOxup6/HWtN07iqTu8plAHXTaZ4MNs5WgknGfciVfYpf4zdHcoWjFkeRnt2W6LJl6YBGvDlC/L74H3DEqOPFxJbK7WIEnGNJ0yR8RuWW8Z68hWG7y/n8ZmPKISikbxJrWQcNKqu5iXWOB0ue3S3NknCty53YtXDcnzO9Pm1eL4adcwfl0yj8WSJlAdzBLHZVg/1SXhQLiLiVkRgaLKHwRjW9sjugAfV7NKhsW+EC2FtpVtSdm+Du/lyIIwk9XXqk1ZxZWzFb1n8NSz29wuHqBWSCtx01cVTa5uhA99iql1EoBLPPySEpuiOuf+i84WfvLf8+9m6tQ639ed5Vx8xCnPem/4ZjFtogzqasSXvFJUzx94fJdsfd2xBsVVnXn+cBCuFpyl0ha6hOQU9Q5hhGP81JjgcgChXe6+xHe5ztq1sDCprA+CEKPx43AARt+/714k3NoYFJ2ydmRyMoXsJYOBCRMVfoq/7AmRGB98GJ5p7juzGUe/xOK6rDZGVclQT/+cBS9dDf+a+JYqvNgYQIHsLmi9ptbhZaUoHD99zgYhnBzO7SFOEnZ2Vtl5T4KULmuvtm1kOLkOiyfoUSqSJH8VIsapqhp47xYOMejZR+3f89CsbIEowho/yZzeT+iYagxlwVKGP7YZTryLP+N7BthvyjIWLIopKbIqjCjnDnvYsV0Q7hsfbeVE39petruBuksOAS3gSTbY9Et/fL2jTtcrcqXw6QaxWsdoT6vXnl7LzCG1N94V9b/67dhBdU/lyLYSH7QPaod1/o/9THqrFNHp+ug8yGzC6UAkTRT1SkXH6L2uL21RCc0WccM5Qb5kNnDpNYcD66EoC9V7mQ6CRgUqkEvdXkmw4/Fmw1IekRCTcQRN1QPCedIJiSibLS9YNq0rjy9U5108ObjuP0n6ep8LCZI1xonAS1jitZyoGHDj1NMYUYmDyVFKfi3mISpzTB2FfkALekKpNxdMzF9Q3r5VFA45hIPrsrkxOrlQQBNQoaox/jMvWVXh0mj8EJsVr4r+qSK9WjQbUIwNnMoS71ei4Y5m45fFmws+dvAGC5tcyEVeHNrK+2FYAtPoDJRt0N+1MOA2VyB35FEACW18iI0uKM/zgIG0OesKHHYafTwSmVFAC2ygd7cc6u7olNKsqsr4FBbfgE8xX/H3ajrON8u3K3o9YxiJ1+W4st6sHxFKzUSBS83C62sJQ0HY7ch+AEcqZBBJ2Ldpq8RG4k38Oh7jDP+Pu2ogEUDSMMSLhCInJ0RSgR2hVXeVZcrtSfyJBNW/1KERlhQf/q6LZLgzwUWxU+uuK4GDqpnlOsO07nDm7aX95L9DuspXq0PGxMie/0QudsEOrIvvW7P8rTbWpjwkbNUqvoysnb+frmPYy32gFUfJAM2jwoX1uJpA5h984d/0h66fz+fy6D/BAAAJm4yjcAL1yYP/c0epx4oRwMSvjBaolFGSr7hFq8l9Ah+XBjRpjc2kCI7jzCVyjn8mdKv0RgZtcEnX+4aQciGoAIuuucfPWJP8PZ04daGyhwf7+6Pm0xUxCo22iU4twCki7blUWMqsFSyqf8nAWdoOQb4u4M19fCmilN51D+7oTdQAAAAAAAA==", LOGO_SIMBOLO = "data:image/webp;base64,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", LOGO_COMPLETA = "data:image/webp;base64,UklGRmA9AABXRUJQVlA4WAoAAAAQAAAAKgIAbwAAQUxQSNgXAAAB/yckSPD/eGtEpO4TjhpJcqRyv+rjD3h6zgOI6P8E4HwwV/dHAdi+eH7IBw/b34TnvZJMtG98Hm0BoC3Wtn0Tk22aJDNdwsTuWEDbSQB4uhMVMLqS5EU6JGlIMoc9W5PA9k0SoGvC62tNElt6xrbWtlLbuSh5Shfe8kyPuZCeaftMXomkIUk7SaSAPvBUktHzSZ7RQpI+s5J2ZwBAc3QZqV0MYLM1BBASB0g7JEESAHuAlQQA5EMiR4pxJqRt6fjCy3VsXBN/06uD/whf1LYpkhtt23lFZFWz0LbAqGFm5oeZmZmZmZmZmdEeZuZZDw4zrDGNbIEtS2p1d2XEtdFVEZlZ3c+jnq2ImAAGHYITIeTMDqqQ2ItWTJmpgbxTKKR07Wc3f3xJ3luKyce/9Ks/q73l1c/6ADHvCIqJa7/361f5yZ8LaS8pkI59//cvs339X37z7YT5U2g58s1feYiN5gb2khXRt/0CtAi74dLv/xxovhQSB77qaw6RQtNs7SUFeMIf3kAbGgE4R977NJLmKcLq13zzMVKI7C03LP/yhBQaZjs19/u0VcLcRIhf8s0nSEFsT3tGanjIm+3UUJ4zT7gvWXMRhb/8zfcjSUxPaG9ILQ89QRuoDpn7P4Y8B8Etn/WDkBTYaw6MHrMPiS4Dy09fRAMLtHzW90MmUBr2hGROPJ4U6FgtV0UGHZR50o9BpqE84L0fZR5+fyw6lxmP0GCCEk/4nuNkGmrN3q8cH3MFolextMRAgxIP/fbPw3lEvfZ+xNWPJAV6X1tCA1BMPOR7v0DkJrD3HDIPfhAWvYvVZXpXxA/4ri8ekyLdeo8nZh51NWKIZjzqK+BrfvNLFkmBrrW3I448gSyGKeKoJ/Z/41eukILo3Hs5MiceQA4MN672c91nH6YNose9nJB41LWIAYuF1T4mVzKJolft3Yj9j19ADHw87ix88BYker5MFOPuI7j+EbRi6I6LHTVbf8QA8+WhXTgkHnQ9iDlUg7rQn/9HTP1dFhZf+BVod4nEx+xHzKPMCNcFPu9SdH/h8tD7btllGm54NCkwtw2oKj8BcZn8P968qyhz4r5YzPESl/NjZBcNmccdQcyzWcZVGkS+PIR2EXH4sY3FvK9wGd+7hsy1DySJOZdZmAtfJto1lXj0dSB2wjEe3l7r6BGrBHbIRf6fqw48BKnI2zRPmuEa7RZXPpRW7JgjXKL5UJEHIJXY2+I29edsQGGKZ4Wc+1Dj1MHUGHoR9fIMRQ1NIc3YpReOg9gxTYho1jBVJRdFUm/zLNNpyN0FQGtphoJQo3yuhUDPa4cTCmrszNkMeHwgGysBGpacOJqTQWe9+zic28TspGJZnhayB1HvpQB4ikjube1w2qYwiuH2uwE943COIQAB7BDIUzRFYBC641WbEg/9x5tuetZznwtSRM2NP/wQ+lz5ysc/+coWMEgWvP3Np3+SRnzNpxA6C/kp/zTOUpBwjq/5POODzztIAPzCb4kMWmnxez9/HAVpdOM3hbzLWGffyc47Hs1ikKqI6du/PUewkXnTHz0V1Ie8/PwjFttTG25/xlZIT34FA33Lp93e5E9765d8zud81qcz82M/92c/mdCRuOFHvpXqa/Z/5QNzYPUvv7APHnANpU9cvhDT4RMEEM3RJ3yGNCSWbwIIAh6NKfY8BVA/EoHtf412HlYbNEWDqP90Sq996Dd9Wj9w4CgN08X1i+fEIU/iIPLolR8fMh/LRkppVmo9uoOuN5aZKJSpZf1chjF5A3cGGznHGTlcAtDm2AJIEy6kMBz579lqBJDiJfpVxKgjZ9dkcD82GdBL/qtJOxBLC0zxXGyMU5yV20yiTzluBWtaDpsJmCgOg8noV39I1gmaGGfFGHJ7uqP1DdRQ2S7mTGBEG4x6IEgzJCUgMlMRLnkwmkyYrDBVij25pc+gimvGHO7n8IF0DcT0XQR25HGc0s5FoDSEmGn6AIlSAYjBts3ng1fugygPmydxldm4iKhtF/83YSBOyAzbaNrUe9AgrPYC7RKz1YtY+KZ7bTlnSxHh7GyUaMLmre9651kUZsX0OX95z8IbrkVdydf+c5y87dPQG35F7c7ENA/CVSmWAILcD3NsX3gv+PBhFIrQ6bO4hrSJqW0X/+PHgARNi3pxmaaIUrHJQDfwEp3LZbH98t/eDBkkBLYREjbRm7e/5u8hzhD32n9bvupgHweak+MD15B++DVN2qFolom5GUT/BvVR6YGR4s0fCnDt4SwVmfN3haqW+nbx1b+EiLi/XIbocgs8gE1EnxWw/9LJsWwQNgaEAKM4WvbzHkKcBpe2nC+29JhydJrgj39/zDuUWBnTahCqUhWChR6MSobf8o4LwRxfaJsizIfukYvaCfXt4st/gzFCbMu9DHKLAW5RqwqHms04Hou1EWTbEEAC5bx1qaVpz34+zQwyoQl9qLEBVg+gHQrIohmEqzpewF1VapuGRNt8729FtT+Ly4DbUYFo6bI18CNraUT/oSwIUB3rA+i9Ko7HMYyedTJOnIy0LTTaSlfe9z4r9+hU/qtPb8O0MIrNWH1gwCB29EXODGKoY9AAunTqyTl/4uui2hOohg+BZ2xt4g42EuB97ZipoZdK0alhvReLrQ5c06Hzyk/9El2Gh3zZ1y6ErYt/fP8cpkmon+1mx9enTuZBHdHI7s8GXKbYE/C2hyOW74PKDLcz1XiLetMmGZPGTNdwproKxGYPgpYOVeOq7NG5vw1NUpERTvCUv1zR5MCvBabmlG16FZgdX/xh3DnMUlAnKqu3Tv3qJYEAIYxmSAKbrHe+VA553zFUBCHdNs0ZVQkL08CImR5Yx5uoI8NFunVZteW8GXOb6TCE9r4ng85+/CfnuM2IfoUQ4J0NEeahx2Crg+wiqSaH9zwXg+ldHD+YVWadO40dRi2mfisjTmMK+8kd2F2ITTq/BO5A9GxnMl2PJj+06Bi/Gm9TVFA/sjDgnW2grnJnIogOXdZlCDI9OwGII/tcBrp4hmbzzZj6SSaFP3lxSCXqpVKRrk273pURXbo/UGfSs956cGHr8VdkbRM497Fd/B+xrleFDiq9zajEieHeH1eYk3fFX3vapl1hEnIOn/yCpsi9qCyHzkBpA9eJC3SsGtcIRI8xvXolra/dmyngTL8CARqYvRP17DIT5J4yc30MVIT5iN6079OcXCSm5vAZL4xFQ54A7gjlRLVpGUi1ZPfCWyeTDV09BZzdi5kuhi7tNrgIEdVPlx6QzH2pP5UC14UyPAUQxe5FZTaAO4K8VcUEddW7RHZ3cPZS9nhlipNBvQk8tLtt7zzu5eLtVJpx6E+4RMEF2uYaQZoGXjxUx4cQ+yneYrbL1EuuYLs6Y7Je02Y6d08ySH0sNs1ozNSUTKDXFDCAB5X4l+9U3nlU5QJz4ZPuIBchpF40pTgxZOW1a1GZ4TZgH5NZl5hHlU0VxXYRkwkuSajIZUMU3UvXj8LYd+JtWTGqDykzVYOC533xYbzj9Jsf9P4lKo1UobLqwIN/SlYMCJxtBHYIyiCBW7/qD+VpiCMHrCLQ1q2YezMBDBM0f6ZeRaZt0axsXGLKPYA+s58+SZx5zxQU4iiqO5lAEMN/9mexDNpFJg+/pXEFIqrMvYjDH4vo+fw198jTgMP7rDLHjbvJi6+kBRDzWaMac/MpXACkhKeljCg0t1wo6t99xPTwT94M8W03KwNxPPLSMY9SV5MYtqKYw5s+u+Eo3kXSw98BLSoCmlBUripwpmdrvaFU3KvJZcDGOdK+/6EF0aN7cUV11qu/ZJHKrQlx25Yxxbd/wkVcoL4kcFcxh19ZIq49N0eAUVS+8G1feYaOc/jO9Q1nQEN75uc1SVegXeRh72pI4IpyuwjVKfQnFwHHQWXm1Onw+GO3NmxS6bJ+awxIJeFtzxjVkFsitFmUmuX33j/Ro6oM0oxQJif91lPPeOXkPyltw5N8/okvedEdTQjTknNqHUaNSHzcpTsPZZnhP/tzQ8pxxM6uovYh7wwZiXqjba4RQCgboqg+Qf2Z9TP3euB/rNOreuk5h7c+itBUsHmo5WJL7eJtD93qo9pGzM5l8Iif/Lgz3lz+mdPB23LKjDZPfF+MCHB2xkZSI0I6f8dBB2kOAJO+9Pk7i6pctD3Fj3ySUI2EASEVedu8y+FolTm5Ce9+/C+TyrRDgFLzysXgIvPfKxcmFKeFd3wfmjR9uAawZ12/4BAUBGj1/h/7scsXPGkfx0xhaC6dT8kGgwEBAUChwcmeAwNW+4Uru4eAFG9XwBWFNRnwnEFePYHKgFsRAdNjGE42YBdltyNiLEIX/mqdYi+89zsZbYliVahOMC2mb/rFiyGGKAUgNO2FpFE8uGjNULDz4rLNVIElSwKRt9blts1zIchaX7hiJ6kvE9tTxInq7CmhbIeUr1hDNXwEk6l0We5FZV0KWrOgIh52NSoR7/124hYVtaZW26fAYw/e2cg2EEitQ1g9/8GUmS3h1Vve0mZQECBsKYTgNrXH77ceQ2AuDeTAvhW0Y+QqFaFtJKCtwt5m6vPQrCpGrO13heGDmF4HJAFBRUHGAFYBmXJ/B3ErUOkKVANmdhQhR2yhkZvFcO41z5tQaCkvv/xH6Xz1N7/0ghTmwAggi/GYHdP9lCZVkUzArqt06i9UCTa5fl9WEYSNO6l2WegldFApwIgmUhhUtghxi+qqemM87SUXxuN4cRKCQnvPwl3vfu0r3kEoSYkQf4omdRQv/P5rMPMoChcX0Q6RUYW7wqoixFYpF7mDIW5eUllAP3hvuBdWmcP5U7gilR3CPVyFS3LqCrOKZ1U2y8QtALsI1BdoW+KfHnvoqo//zON3K8T8Xc/MF0C4BKxLKbR0nJW3goLmoFQcWvQOEXAPKkK5CtbcuAjX5PD+3w/GEgYEGDRD2K3euC6XBMY3pq+5ELgWl2HOncclYh3PElcr93Bvii9s4hpPQ5huFxZgiykqEu7FmNl6N3Dip7/ifEtc//w3jLIzxcEmOIWusJoW5sMzgH2L3hlErypCrnv2wmZTphrHl388AzSFkcUXXPpU7roHjqAy4Nw9UgHcQ2HgwQesrpIeR5hlziC6wqx1M0bMuYMg8TW/2W56YfL5b4yJymBsehVzqhJWItoJ3E9trmP9yLvWrFmhChZbua+cKV5aoeGx6yc3GR2m1tx6MRSI95Yo85V3R3cT+LokSt5HcE1pg3GFCBkzU72oxkD2NDIpOXLrpZa4yF106dyPwXNRuYh3gnr1QVCNOPQfh0rUAS3DXtwPNHwG5zJr16Iy4E5rlvkAYRYpPv95MXWS4pv/Um0BvBuBu6JhH6iI8RgxTNeAMOU5MF4JS+PFu87iMktGfYi5dRmLeAdwL8414ArEE49QMFVlZtjjJbY3wC3k/QdRDbchz3rLRvAs5N9HnZg/3AguCPwvplYlgmXKNaZ79WYHlW0/uhxw8+G7ooswUi+A7TnIqILjoLnr19SnmlqbeRZhxPTGcDNcecAVho8wM+vDb3MuyLrjvbgD8cEPBjPb4cz/koVdVGliUYh0rirRpag2VzR4a+uDExVZQF9iHqoF+5l/ox7UAbmtCUVdKvbnNIOR0TSBfBquWcwqAnEPnkLMN8kFoLtH5KiyCOEOTGGKL7krZGpdBiwVqGG4Vhe5TuaqdmOrzTeDC7aLXgVmDlUDZjR/mV5VZ7IrOnTZBPdWuLZIscPFU4Erg1WG2jNMz/zDhegSOPxIIDYxBAmJFh51hPKgP0OA1AvNNIcG1bjAuIIq07E5eikRwylqnXsxU+3BuQazOncR99FtdE/F4sTn2JKMBNgIg5AVRpLayQdumra4RGXS971+xA3UOpy/A0+Jt/yLUhlXfsNnrVGqJ3/bgyhP4U2vDmkbvZqGSUqEgKm0CgZoUBd47VqNmiXfWkWvAsQ8qgqF5XkbMXy3nbkqcP13SvT87geBRdNQ7pZf1Z8rcVUNcOEcBrB+dUMuUsYf/Mtve/r9rj86Xjr8wIc+9VFYZehncwTILlIVMIojxUWG7art6kI+fNyjsHDhDjzL9C4zj8Id5PGROevZnYikrnANONFtO3MD7geYxREqgwRuyVxTZe6+m6nyNyxaJcgKQDvZHC9EgBQoNt/6wpC29S3xY//+959M04tQTYe26FQcOUxDOHUalzj0YZu5NKoDL63MV4t6cDfbc1fDbWZy6rwBFgKVYosgjHzoKCrD3LkhT1n9JMqAnIkCcHYIlAced7WYqjKramZg7t0N4vjKpF3fuuWcPMOS+wEJPLyORwtojiJzaNrUg9EAppv1uwjAanQNF5ntfVeiMuDcJAAoX3cNXXqbqFY69GDHNKXWHSjGGOnX5J5y7g44pvVJHp3ZCBjIDjL9SuycYmmZOQ7zAGR3I0B4KGLLbF+MVBs8Qxxbc405kwUgrlrsomOH5jhqmW+VgHtSkNQdV7VtXFg+lclAIhj1IhCgoQl3AuxbRfOSM65wkdQd0Z0M/fwEC5axaloq9y1aZYhTYECETTwIy5FCoxLhwVSrSK5KORO6kjmukbT1AUKGSHIIqYeQN9tNM3zRtTiwwpw63ExtWb9SVxqI4XwSmFXqE5XiWJMrgFPMvOsjhNRbhrtPsgO6zJSbWi8cXDrfdgVevG7h2MF947v+Jia0tM+X7qLHzYWr0sI2DcydAcshax7S6F1/pVxRqT5IbUdDFWeQMQdwhch0eA2ozOLsNPOhNxDIveQc+a/3sdOHssRN35IWbrtNuSsyf/0t3/j13/kksrnx5WOfachdZd7/5cfR8wAPypwmdCbWFjwHKZ78nNNyhcr6NnYHybg3p8g6gswi2cXZtHR6jJxdmU+TAczd//p6otrckRMNH77xvbjIVok1HHmW7SqVmdv+mL43/vmP/+Jv/xzDHTeR6TU9m6lmyE37Dd9D0xlwLR4ejBG14zzL8kMJveRnfhK5IIeTqzR8pnN/+Pw30Iiw8rtfbVEaI90q8NxPoXr9k18bABTgC7/7ieAkSSUmT5Ltd37fARQoDNz/3cyOLDPUwP2yZtCwhMtcBmpiE3tRkFHOgCLgPoiCZIbd+FceQOjB7AMNLTZ0eOpInAHnr0W9sPgLX35VAbxnpMhDbr9wj0HI0wR4mwAD6eRv3ZcIkW/407tHBoSNxLl35G6QV3/jkw8E8Czlhf94hsX2CDz1Sz75BICzZ4QA9pmbPmcMkWJx5RuOtgIhcniz5WGIq95/tJVRwG38b0LuY9dPo18j0O8SQ99KqCrzPf+dyUiS833p2ebQ/ZeyCQInbkHAoRuuMaAiU3EnRLavHBLTMts+6e/I3SCzeHibNUO65y5mx2yWH/HkJz7wxAKFPvm+X/v0I0Ajqg+sJSyErJMM+OBawkhy5g4ypdoNNKSYPuWR6kdm/9AmmGpz19sZsEKiXgyxCXScEF0rJPqNJKA5fvS6Q8tLIW1d3Lj95pPngBBFvUy5h7PLSwPK8RMc6f0oHpADokuFktAbKBR5GwqhLzNbqgmZHqUquwgU5ERlaKLoViqxGa5UYpdZu8CA04gT9C8v7UcDMWmTjp1Ldl8z75I0y7b5/3iKXPwAVm+QmzHDFIpcVpb/r5CTeNZzGWpcRENgy1xeNrughuAcec1TIQ5ELB6kf7N1CV9eIuwCQ8wNN/+ViIHhXrGG+iKC2HM16imLS//4HCsy6MURfWdh9prtwEv+8QyBYYuF6L7Yc3YL//tXb6PJDH9lxephy1yO1u6W0Km/fCEhm3m8Ori7yQZ7zTmTfvvoFsrM6SruLHBZ2t4F1JUT4YWPXvieJjO/K3TcJi5Pj0e7QNfZfucXQxRzvYrVgTKXpQMvfz3a8dRJDpz+wWVCYK4FB+kwicvVawfYjW3xrOshMvfmMLgms5drVOEUedPffpgodkDHDUa5SOLytbQLVOeG2/72DUSxMzq9c4I9xSZl9pAzTP7lphbMTile9d80qU0pjZgEvGdkR179j3cQMzunxf/eeDtN03Dmlevs9aogRz7wN/9NzGZHNZO/+bl/ev6//txfbeG9nplOyRd/Zj8K7LiKTI9ib9gT+8YHQWRHVhNDbAJ7xKnxOz4bGvFRj5nRuR9eJgQ+2tFJY/7htyDy0Y9hH2/5YWjER0He8/rXvZRoPipy84sgbvFRkVZQOCBiJQAAMJEAnQEqKwJwAD4pEodCoaEKHNLsDAFCWJu3V4dm9+A6+DFPZf7V+yn+G/az5hq3/cf7T+lP3r/yPyp7bOv/MS8v/Z/9H/cP3l/0fzY/4Hq9/Vf/X9wj9L/8l/df79/2/8l8aHrZ/dP/O+wn+d/3T/jf573ev89/rv8z7vv7T+0vuAfzn+7f9T2lf+j7FH9q/2f/39w3+Sf1r1cP9p/2v8z+930R/tJ/6/9J+9n0F/y3+p/9r9rf/n8gHoAfvt7jn8A/nf/M7nv+5/hB4Z/3n8luzJ9le1+iD9lXz/nb4I8Aj1n/luEB0r/cegR66fQ/9P/bPyZ9Hb+09EvEA/nf9R/0v28fOH+58MP7V/yfYP/if9G/zH9j/cL/MfS//R/9z/Mfml7Tfy7/Nf+f/K/AL/Hf5z/rP7x+7H+C////4+5z1q/tX/+PcX/T/7zTnqkQ3+W+cn/KCLXU+p+L7T3dkebN0l9GiE8KhJvAEixYACWC6AYZY6echvOQ3nIbzkN5yG85DVT364vjYUssqq2EmapYjal/JeYwVtWlC1wLefu7OL+liBy3hAOw7R1RzwWtqX2K6NJmHFHVRONg+2du+q7lk9oz9TwVb2WLdlTDD81qfD1zCPiUrj4ptJM3FVmlX9zer0gwLuHdOjAJDpre8CNtvLNCeTPUAqAIopKPnP4t7e9U28Vmcmezaqiws+fRKjGh1WBJXVmGMQJtAkmX+iIvl73Wagr1VW989eQRJEsbIJZVDr5jCJo3qqPwU0QdhBw5pNQPFN2usC1STjIbk0Ny7S+0ykJKsQ991NmI05fadKWkwrTCW1vEUs8SmuQYQwDtMZYhWUySEfIA/I0Kh9/V+hHzp0S3WZ4P5g9/SqQ5BD3UGWFP9Y88m+bsoZj50oR8FJfyhA4JGSSiT282vrXJtoZIUGnJqM03YWRTbVD0/+a0prE4v7dyRmwDpb41KD12aI1gg8pxgfFtJ8o7bszKIYW8fUhiiZxYPCiUnOiat82RTQ1sw2x+XVCpRFbzlckIW58uZG/NVU57ebe3sCVigWb1WA90SqX85ddzFB6/w3/17bLyrVLTv1cZrmijv8USAGy7L+QxCJ1qFW2HpCmWnPW54wG3G10vP/RwZ0TStEwG+bZ1GQbHRTqaS1uKFyaXS89fI2GplYp7MHlTK4uHPrJ0jfGO0l4WZQWf4vWBWR/eq0x9z/JtHHGSRBxy0OCSm1GhqX0CYCWXuvmgVh7vwo8YiEZX0623C3xBaoKCnhKqSjicD0mgFKUeEMYSxZBAjfWRKjTsKBQfsnIbHfy7OrAE/vW4c5Rt/Mal7z1g7Wj6L52kQI0tN9hWmuu2ixE6ZL6rZho9Jnn0B78rJ89vEmxurd5U26a9pPVsbn63XUlrL7q02dvVpNSSBybF8QRD7kly7v3UUq5C3ZlmgQ717vFvJevjKUbQM4sQYUBDl5skKUw/IKc81LBXKJ7LsldgLvvllxOwMFn3A8q8/SA0QyTn9hShk5As31xjoCrFZ5P8ZsJ8be4p03E/Gk2FSbCpNhUmwqTTAtXJrQRL5JpAAP7/YBwX/IPJj2JGASr9h5067OdSz2txFYlI+N1oXAe5fk3ay4sY3YUwFif2vir4YTQBOn5yqiPvkLIa5vcqNe8oBgsiBbKgmpbtbB0lVqO/UMihtElhwZWNpu3LKf3Zf+r0AxyVjlp/Cj2uQnEhUB0+dS6tvYgV2s1BJ0g4D1MImZSv5f/tvJOHbGcczziIs0eOeO2Vl4zCqyPaqPCuLo1s/4RiGJ92fc79eHsXtFg0VO5HmVQxA6beBzMVudYTMyu37t9w8AN5OL8zQMr2GRf+i4hYUEHGBt8Tg71zBi6EvXNT1AtHq4L/wNvtPDF5ib2bUyevl+Lf03UK7I+1KSkx6uOcfzGjPq6bGjiN0uM1naokUOOv6CJFq916B6tdB/KxSQs5FbWn7ywuNnQJAP6AjyzMf2sTMpMCFuTdlyFIvvE21eEaAZ64sWlS6DExwg6AmzfCZOjvnUeJJNZpb7R9glNNUTKTOV1Ai+OKs/j65y4MTK3A6hFAwclzpfG4BueC98/BW3doKrKAh6WuDMjVVgWkaUNuR6iGfwvgOgFWLiO1go9PabHFG1lQ/Bg52q4oHNpDO1ElGGwx/kdr1OAKELSp9DwOgiJlM7Q0TUtM1epLCvblVCMuHzUDai+vutBmm1V4F7DSpBh5ikE2NfqJioTjPvyP5DSvMV7OMHpZDSKF3pZmMO1zqjBuY3fcUDdWwveA+V9CGHhmoA9/ukY1dF6g6mVIJxrMd5yTmMkgZcTryHo9Y3jfPZcb5bUR16t8HWAAAAAAAER6UYCmSPn5rDnyGJevH4z2d+WL3/HFN8y14C0kKYhWXk7HpmqD86AFgPsnU+rK8HXQbihmQWSDh5weHh5huMuPQ5iLpnoBeCztqDJ+poMSPbrg5Ix/VQVOnrsKiD4kCXsoHctv54KMW4Kex7YSjPGG/nC64h092j6W87cJ7scEu0Ro4+HzUFDmfnx825GV0jW40YTuRDclZKfinUbFQeSHOY+8hcvJ856piafdY3vTG+4UM8E0p+wQlOr0A9o6sdVZBP9MlD4hnZLSYK59rPksa9iK1GzR0tzV2NkwWBUlSgx79pJKqUaXyRw1xyTHSXzVN1rFUmrPnZjeJDRaGKDsTP1j3ltN06VcPppZTBB4Z83krEMKThweyDbHdtfwuA/uz1n6V7ZgK4tHNrfsPjrH/DMkFRtwK2vSozWTL/PVmI/+qNSVyaBDcgcMFlUtEx3MarO5ypTBhweUvfonU5D1GHjcHhptgjzw8mHpMTXm3iQpPIXZeUah6oS56oVRGcs/56fQzftGDmYT8VHqVZeFFBdN5OCg1F7c++PS6pyJnrxIaMr5iE8IP8LxkDDUemovVh0+bIvCcMTThQQd4aiZASk/WHJ+CYO3XplGv5W5Zlud9BYsijQidbRYgtrEpPUpShkT2PLG0/hatYjbTudLy9+RemHiZLQCzLaTI6D2M9Tf5pC5TakggFsittFgNjHwIuqJW0I2BE+k5mmxlMtxIp2+rTljwWQZXIlaNCXD9v5f/cG6oIiU1F4OGg9J0PfI9b9femLD1nRw3zr+LM+SjggpfPC2N/qsxVGZzZnnsojLOpYY/9sGfY00t3VqjTUS1gQWZ2qhsXnC28TISxwhpsd9CpwRVvl3MbAPtFuDQQaxUIm0I4EA0c4Saj/CyfujXNMVbk1JJ3Y4elOExBJrb2PxKN1/1AGDFXcdnkCzTLMm/AAWfSt6G8yO+5Z/Yau5v14AWeWcdQk6XeYLjCSi+pRPowytuMY4c0QleO8nIJpO4dR5DUV3buK0qmMnjNYha0CQQpikmd0M44ZqeBKgsvvWezkXhB8e3dE8ERcrI2XMXYn9FrRApbbLHaH97mneeVBwWUcYWcegBcis1lhaadxwsy+XBR3RXEd7zw8rxj89w/A4aks4u3f1ITl2561TpNCg6XOilW/G9BpaHItT1AVHVtgvFv+OPXHfQtC0uq111J2QmZivrEUQL3I7TVKNOpFTLpEe84odiaVTOv6KOvDYz/qf5+E58p1ow5n8tmk6llmxJtPg5dtjEUnAHoE33PscvuPzYVOgNPZrqxi9t4gHS/OVv/G0MVkH4aMKbdBB6qrXN3bTWSvt0VUDjj/OGpbWdx9T57Sv4NWZjOnIZVCMeAUlb5/gHwctSN9HWGe2pHC6cPqZd3D7P0vk78B3ITrO6mQ1+d8wxbpRXmX0jRo/sc/2rgIssJlclsldnhODVZlgtl35T+zGmHnuNtdnvo2fECjuUL9+jde0l1Dw8fnaKdoedqFtztSD/6+sQoB3Kl2N6jOwKY7Pt1ZbZZmJ7sNMsv+wZqQwQ7UzlZCrkIYMJnEEluRY0BWqi9yY6Y6PEmp2HydKSmiL9onDZr0mUcfyYmo6SgFzvtIfwl2L11xfNBjXIrP372EWixC4qVYWww/EpR1o9Pvg3WgRDzj+2LFTgMXbAJRNc4hlcaEwPqW69FO6bR7xEGAejxFC21GxFGq5WSs/A2Zr+HP13J5zBM9P6JnfRJ9dATyddPyaDdw8YurknGoKS4Y6AumVxA1mUGipXQ0sKHqNKdUWWw2f6pCwQ+ZyJmk65gnvKbrCls0MzHXYkXnulSQX+4mAXkUBQ0RZSBzXfOdsjisEqovl1ZDU1SYEzk/qDrFk4PADTkH/iKFt1KQ7cv4a8L9Bc3GfopSXROHQZgMeUjwliQNCuzr0jqk0GELRKmGiQcMCQPGaVVm1uOvutfphwwYDeSSy/OwgBxCOpLfo5IybPctknl1uIWfXlSKAaBwrEnstPYNeg41duSrFDk0/koohZUbSIw+us9JOpXPJjnlnUchDUiHDrESqvtuclybEtd8cclhzYa7N7vCnRPyNfF/oRqNNvo/wv25+Ov3kmeeYaC1twgDoDsv0+zd3zTew2TP8PFa+yzlIZPx0B6pNL4L1wd6ehLUW5LmQjb0Y4AmZBHbCOu7i6ieFEWR3u0achCdp/KF84OIHBOIfr8GiMLfj/9qDIK0ibdn/XytXzYsmfEyIELfZ3nseJFwtGKvmpf8uF0iwIGkR3K1hGOcnKflWjWDaO2uiSsbIvWTeyp7CPXyGUx0yESijuI615Voa1gcGzCKwRuO/51pZ9jVVWBh7Ree8xBheUE0CdovKHd97B7wC4VJaxOjDA3++ks9zb9OJ+yyqRnGnC5+vl0Pm0Mj/s7K32qdw6K05HSCXzxFrqRlfzEl//P30myGGVRwa2GA5Ow/rB2nwiha1WovOLcVi64/Ugp7pN2zUFsfhlYn37PwFca0XkVpCT1gmBFE9przwqtsmm6gKgoff/Cx4wAQ2VKyIhR1LAdlIOfz1uUMBJbVyqs+tg+JPz35Oa8yfqdKNxzJ+AJVMzWMF4VLMYGh91Srww1Z5KYDOKdVweLYhWUjTvEqpL9JmZyGRvd4PaXMkicgnpad2ZJeqr2KpjYCy2hq939vG6Vlab/JU4OIn0J8bMazKCy62D/cmcZ0ju7KyORDkU02jbsIf5mNfIshXuu1DdDEwX52Xkp/6lvniAvc/TPKqq0e16pJWKd416QzuLOk3B9Ca0qEhmwrxqdDRSHAy8IF6e9if5brR0tI+KD7cmWWtY4LdF22OMy9GGYopFUIgsyPUNAgtzbTrcG0UIx5dOg0PW4pqdXZngJ9ayg/s+SIv6VsG4BL6I+9mBDd08H6nE9OhK9WOTfb+jcXJvRXeOpz0zf5eySOkyQ0L1108jP6O/I3wfdCEeK3Pa1QrP98vYVTjkthUGGMx6ahfua1l5X2UqCKsCbQ2g4loukCfRgdvFXcrFrgNoLjg6cYZsIob+lrcAoph0ISv6KTIOvUl1cDqatfk8o5CWhz2p0eif+mSdlzZSYDh4axTaWNJaB631ojNJuYfHBI1lAhtMiaVc5QEII5okCzK0qePdMV/0oADzXetZKZ+DNXxaTanl2t/guJknTAWl2uFK7Qm2S3S9VwRVIiFPwsIjEncieLC9POlXIAorpIDh/d2wM4QQ/q21KnxiP77F6jzkZe4KxsoEwzZ/B3E383zH7xII66RUcurI9mbK9VrdBU/+Uomw4nafy/DBK8K5JnPR2uM68qqB979yx99CIGFcmnECQ+YRSsjxCusWSpxcRsemotuHL6l/ol+7S1EHQpVIZ3szEBm4pcH8w6XpmHatF+oPYMXaf/B+p05asIg2Ra4QNxRByGWkWAoIMc9U7mtnM79oiiiJN6jGtvueDy3GG8EXP57iHFthWOKElmHzDjga+L57OXMDausQWNrE0JpwzuzQqzkPXAYuyfY2SqqeCc8cj5Pm/hDY78oLFkNmy2ULIQUVXTEWKPdOqvdoNjD2IfeOshVakWlYncS7Tfp8p38qsjULalrhnb4sajcTn5swZXAAG1NIlv/3LtVV8RfMbxw4vlw4FSeNKtjXYslqCSJ2MGprNQRB9lqUJVYoKA5UUDr95ri9VBRuXLVoRkJ9xgF/5dwcLA3/Q2R9T97j/AJzdWeelncXEm35iDq5z9g/WHiuvRKqCz1i1UUgb0uAc6Ov3N9gvbdfqMRnv4MWY4dLu8nNZ/ERMClFZ5o+NConayWHL1g1MklEl4zhrFeQXpgcpyFg3azII/mW3XGOnsgKe8/MY7ftakbo7ZBRz77UwH3NIw/7pDCB9IfIsLec21jOtyOvccilKxainakdnGCsD2p50SE0dr72RN7pG+ucTPD/3C76vv43jAiv5ceUgAj36HHONPUNrziNo1+6Vy6zYIjVOLnlBiMjedObZfJUvl3ZVc29aZrrvqXjCYZlCW7W5yaQMNQ4/S1Oef4tx4uJGS1sI+oUHwY81c82OnMSJyQTwIinHthSQKN9Uy8izms6i4lBdrl/fCIBdukvTLowJ13OAGiUEdhkAWlN+YHlo8HOuC3s7E1Ajqquid9nbKIhoEOHYhgwXfIxm07PXnqrLV1feBtTtXYpn6VI1PnDfBGcneJK4mKG3VdUMb6AkCT4uAWjA0cduBYQGJ1auCvel7xLEY2kcUlO19rzQFDjzJm3A7f0y5md2+09EV+lF+tIQeQOB1jZnmCyI7TXieyKDI30d6KgykHVqKd9ak/XUYM+Acnm5m1bZklD8tbSM43kUG01ao9hpwsKbOTOtOUZiMKy7k6UNrILx5QDYURrJ7C/PUYPX4p6H/OUjRDV5zAK/o4N5GEhE4+yCwbWcMUWko2nxznpU+paDReHhgSv4lQ2VAMhxsoTzFuLOFqXbpTmbYSOpgaeV0OcFhSYv7sqa/alQLckuqwXt7GRALpQMC0L8t4wL2sD8CPs26965I04mi1JhdoPhU6sGLtTshwOmREkouaCzYf6428NJBj6yNorO/kXBrwjkjTJWGmMTpjuDp1Vlzm+v36i4OyFt75DVoNNEp/b8b0YLMkb0vMmd+hytHua+kVk1SLWY6amxW68WHvczmmfQI1Q5bIzQtJZEMjjV4IRFLO/wvWc5quROocjB5xheb+EBNB5DnvnW+PSPwylLDjD9/j20gfGKrdKcEOTWQ9ULadfDHY111AOBjyLtNhvPhmrDFn+HiHliJYLXgdvfrH2M1yLibGduIPi4Xxpr1FO0ZYHl+uuGpCN4biPtd7i5TIdNG5/13Vmx7SSoVDAL/PEHTdoZHrhjAiaascEBNt7lTr43a5iwzOrgch1i8Zx9L/5Mpq1Ut/SmoHSxVHFD5aDLPXbz2W7vUk0H9+4b8t5ObdELCoYK7rJBtfdfuPM0Zs0Sv9TsNleiMiNHU9CyoOSGzzPl6dEpXKJkzC0xVIstv5aA54mDt8A1LUqs5zePkbmy+/u7eyqm010RxV7XoL/WHJrUQKHayBT401jNmjOR1JiDMFQudvs+yn39WVGik/aOBwEvKHlRqV4oyhhy//+JACfAUgFVhdWDIUgFWE9RdcwdqlDeQzmffhbRJTaZe3/+Zhl9DGhr/Khf5XHrAN3dEC2Q77d/E8Wk2FQUaiaMda1C3WGioZWoutPZXJ0O3nAWkFbL5oa4bpOrEffQLVE6oJdq68eSMcROij672ejWF7ocmfzpYoMWBW5MZhaKXNR30z/qQsTpBf9CWBhGZg4gkf29FmcwZ7zUsuspwUnyOruuGwhJD15uN/zdFF9TUL3apztohfSKBH6WJK6m5AV2RfwLSmLz70zLId+k5H5w3EQ5D53xxi1TjjnG8nclIA8jwY2kFCkJEDMas/wmZtpoa+OgaUbXNbGFFyWUDK2F+RiNCc9rrNapFlbSQ6OA12Cn0guARGDqwx4TaKoh0aymq0qOQZrXMt+yB+WI5+7ru27b5Bei7lmPbr00FA+KjTkFfs3ZNlJUZIDw7+J3iQmTqAj/5l0T5ho1b44IEQ4NyxauGPY5tsdxyTo6wJrK4EOtkliezCqaC/wZ2NfIYxzZoTXsZOZSyTypzlFoFg866r9598zZKFTztzuMAHXsLorf3CH/CaKsoELJJ7KriuwiT9FfYyLf5fT96M6JGgSCG7KdhXWSXZNwdFV0LpopGYYKRWIBXcpYXsSOWzOALw+WCVYnTWaU9NtVJeywzuz1a2XE7+1OG4lyrb3rA4onVDUkdU/x3GVWjBSNRVCrUYaulzeEjlATbFAt571nIkHQtwxcnwQN0+S0gIbyE+6A1gIXynM1GVehI0OlzsUYS8HQQk0YJnD6EjQXVWHcJ8AR9/cgYWJiwpU0h6Ae8unTVmAPHLPoNRoOT8jfRFcJ61D3Luf7pOPa87k10o/TooIE/B5ZOaxSJgIFhPSxWcPPUlVaJmTfEZ4N4Iuc07PTiq/lHMxr5ldPTqKTJxwFpBu0ds84miEtBlv/mT/STT3jjdtGrZv0a4uEXWw3c6peqqr8WfyubW+MlXtwsLKEnmqzxnueMKLOHAeYVHmJ3MltmtTgTqMLkJf2dt/aFJLDoA5nlUua+77wtOLyBC+3IlAlXBdEZecrDfrAThtYXsrdUfs5YPNtaIJXF/6hM5JinOCN/LuTtKE5uTnyfFlHfO3AiqObUQvTQ8UdZXw/pM1u+t9+0sX37CRtevoCghhoixcjzdiiDV3jQ5lBBiPdLK7qV8/j3NLzJrvIZ0fzO2TPxLN5635qm5IV6SXL0at4p1SVk7rXmsPZutgmvS4hT5V1Z6uc4hxXO749X/hWVxYVHZfHxkFmthyBU9SH4k+/9XzZH3atuOjqP2qhGRv9ZesC9IjFEAMAFlrxc6h9LVLP+NDB6iRWiyVjyrqPG5zk24aeh1XWaZO4ntC1RzF0Ln3LrxGvlw4mXre8ZCClDqbbtRcAmntaUWhv+tGkogku+NUj915rGTRvoAiuE6iNFiiCS7xCVlsM6WJgXqMBlZD99Vlr3FTOvSMCq2UmAhPTtKuE6Uqb5wS9SVirvL1BuCjoVRJdvSrtgJauXBs+ktaLQ+i+ejQMBhLQnY6YmFsf2DjUt1ZbuCU9W2Ubb6tXgYpJltKCwVcgC5WPwHIVj2omnFvrhjcBq1juYuxT4ooUQonMlv9WGc8Bm2KAZbI5dyKqFWsvbEc+VQhNfeSARDI1M9K35WDd1nbUtLnUp7Lbm6YxaEysqXRnHWF0hJIF88N8J9PqEJY2LzdsRowJ2OpjItl1BUtR5OXPH1zaQLhOLUCOayXv/eBKYnW9ICtMafehetFTrvkqrLpHG/WEKPU3jxU7+P+2jV+iwjVhIHXSUYkZWlLpasgUsKKCpdkIsH3rUgX6uaikpFk6aa9t5WnhsE/PTWpIkW1w+cJfn1wiquAEcpk708WgkF0RIyolppSBwGsVBntJOEcx2suPGAg4vqvpPl5bZs1botL0P9m4dCS8g0zeaqYLAkK5TioDDjepbqQCkHnAVAOLdknXm8fSxqBbGIRlBRPrwEmbMOqZYxrAp6PbQdrGizbTrhPZr7WRXO8ujVWjLmmowpZ04GM3TGtaEi/KHk0wVQs7bVdtK/9o66h/eMk+yVDuRtHouonHjEE8z0vD8pqjN3VV5QOiogxA9HOI4wEFBsSdrs0mqptDwz4X5fsBblFr6x753BnVRudOfJmQ2ReFNS/6aNl3IfPvTUtwEUcquyoqKI0gDZCRAABlIky9dSGYUL9hG1f46sw3y1lzSQzfBYjlj57H0k6kfauZbXgKV73LtogcTxngoClrY+Mr4/wmvvdkZX0GeJFQVkyz38aBVcmiXyWSa8eCiSJp0stL/L9i1r3cWl/wxoAoCQ9Tll6REbG9Pde0D4LsyEokv0VXDsRzl/vLpE7Sli5XPsTNbCyoIRf9Za18/a650PcZU8J9TjmLN9L8Q/rQP1xWuAYhDUgLLHW7HrQp+3zqcZPnKxpv9LhtH0P5DH+at/zwPNSaf5nfjET1Jrz6gLm4Tph0VgL2JPiwA5i2ERrazUV/PDXA2GIYjYCeE1Z8z3j9QX1Iel9BSROzxPsSu259olgnENXOsAbJ0edocIADAkQvjl1IYnOzVKxST4Cpc7u0xfeqIIq9x6RqloAZHzQxPrAObyO5UjjkiC/i0JGTVtnnTKfjaywI4g/F/yZ2Vhe7iujSI1umh8DKQ2H9FHqa50r1XLUP8HGiG9dgFRGuPxycihTpnniCKiPWN+GWH5+r3pZLvECuqzvup58+4W9JV2JYguSzJhX1EVKFNtm5jL4en/09qOs+LF0tSAKWPpcgKh7Z+xlvob2gb9aOSt8JNmnMFycYTcRi8ffS9vEqe+L6XEySX6mdZHE48MWyB8XDZRLIcePMV8IQdKE3a5Esp6wQYNSyCF2OS5kMuyjnsLklTQGZ4sxrAM21GT/q0mlpvv2w1fRZ69lkxwS6H2ZTwb2skHr16gO65D+p/7z9kVh9+BBdZ4cpx43X3K6A4aT43wiutVv9vGY8DD4Smjzw127cdUQTY+Ardw0SvIJ7dOjbOt5GImHO4u5cdgF4hyxCYNHvPBUchufrTPC4fw4Z2FklSNSQEd60UkejaifZKP9T14EdGmyVo8NzJWMEUHROFDGemhTPvH0VrHRtkKkLgPUDFfN79WL+UCF62gx7O8zJoeQMGs0nxEsbwpIGLsvcB9mwu30PttEMbaoF5B6NrcneMYzAgs+yLLi+Um7Gkrl2D160whXWg60/xZHR/eV6Lq/4nFeKq8QpXT2mwmUHMWw2kQYLHJEzZOtQhobf03390KYRuWhyALexVjY8jj5CVNlxjW1OEWuA227C1pGqUK+3Xho+5jOWNPTuHj+vO/RQCINz0jSHC7uy1NDkJQlipZIseZ7HccmlrZ9AF0KSxz/ga/RF2gg6kSA3ZUflyOLeq2qSuIf1593/1uqk7B51AMEicy994I/VM6lMnNvGarwWsSuTTRjK43U0uMc1UKJ/oW5pZultiPDFzE6X7CeZPykke2623/TUMoTlnqQ8jFM2hWy6BBzlogz12xMnU/QUgh23ix4AkxKIfeX4EhsJHR3uTACSHzlvFo7mAbLM8UihntJNtCHDR8JLbynTwd/benH5h1eHgZDhZ/9HdvCHm7S7XyRnbC+Qe9eTE5Jq2jsTuCeFVaYwE3Alt9/9rk6RoSLRZwJw+7cmvtkXt60Ov9YdZl7gJKw5JusJzSMUrVgxiwkSiY8pGU9PkrXgMjcnz43eFF0dk3kzev/r//INHqweHLtGLY+SG0C1VRE9hYowElXEw1CcvUPdzFCakMIERiPg2vtAo9oFNmAy+IMCdScfTqe0bSds/l8+yuJwTv/c2aqRWs3j60LLOzhDRCIKRddHBrm1qeTkMENlc0vtNoZuCFmCHZA2UOfC3VFuIjHwvW2epDvpW9u27FlPzKbsdud9PnMEHraIBCAd1VvMPum/sI6fZ19mfSwUmGHFxLXfozwgGyeYURe2D/X8vLfnj0QWK4sBFtRTuiM1vxhUbg8WfWfP9q74bRVEz8IJ+EadBFjeO4gG+KDIognK0GBf6WNg+FCxFHrsDXVGZJ6WqI68WAR64Fw892pmVebWpf4GbOGhHT/xox2DDcLSxgh6UTURizbpeMumamDUwU35qZFBsih3MrRCv2NreRzvc/dEI1Q5tYaJsBUi7pWSTrK5kUSfuMSqR1mdcnDo4n5cCbyY1nktw8cls5YVrohz2/EPCNtvlbvjsHWOFhw+AIB1IfJR0o6PAxwmnev49cSdd4ZWA3pZC249PdJmxVun819F+fhd/xiLAVk1KgIhWB26XHx9sgYIvdoBwOMkr6AGEvciVZQXM2D8uJmYt02RJA3yGDgxhxcFCIGWfKKu+OmRELnjYwvFOkL5GQGzCM0DA3gSVFpmUxJ9gSWsSC1hSZpO0cwpQvL/h1B7PInYDWU0QV83mkSZTWV52wqKjZME3gSzvU2KyFN2iZ3J0utPZzBU4Q64hfpy+Q4qer7HRQYz3qHOWnKL2eABbaQeFOwl6VCicW7XOAKO+MMZGGVMaQl/Qvq9ItHp+QEif/XhebvwKf/ierxemkAsO6rHwG/8QL+0RsNTq9tRLez5trJ8dcLGkNKJmHAG96vZbc+7sYBSusa0grSqfCKdm3qULtzZaE/yR6nFiChVKf5zGRhOwRiHtzk7gCCgiAtnclUmDd/UPGreqSLO5Uswqb9Hv9VMVtYpps7CfGuG+JQ3BEIGmgmG8BbJokAs6r/8NGYBKcmxZEGkjHHo/veRZAQMwm9ir8FYjjQd5iNB/J380J/J2iuAox0eYzp0SQo1GdfyS7CJSyhC3t44TFJrY29JKpEsWNxqaG55grL5aRQNB50cHxKrIwVZr9dXLJWepLAN4fET3yxaY0D3eUDIOqyOjmiYczj2o/AuLjOI9MKt1rT1Hnf4aVVuCFgdcWENpamaspfrBULMTeY2xQnGuJpRdaIyizQUMO3xTPypAvfHRa4Ep1ht1U2WWiwgQsPRgKm8Zk27N5dNzRPm1/9RZpecG+R3GzgYAB7EmfDb1RgZMgzN7iPuXjl31EYlUAxks42yLPCKh3d8OS5okjT33+xVqyG8OGjspQNgSN+xFieuqO7tOmEMQH/mO+EN2f2e12RRKfFXzluGmYJIksTuQi6lxSu3cn3EayDxegAMtscn861jGhlAZt3XV6KenT59564KN+A/IlSrzmhKU8nQkrIxrQ9kb7HAufyr6YEdLmFiP8HFouxiUwsAAAAA6KIAAPrc8BBLRguL47/IdlO6tSa75ELclRhr0Sa6NbGYWKBhp4ZNOXhVqva7xbXKtYUL+R2j4BOy/wA1Z9AAAA", I = {
    logo: `<img src="${LOGO_SIMBOLO}" alt="" style="height:30px;width:auto">`,
    p: a => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${a}</svg>`
}, ICO = {
    reuniao: '<path d="M15 10l5-3v10l-5-3M3 7h12v10H3z"/>',
    jornada: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6M12 2v3"/>',
    sst: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="M12 9v6M9 12h6"/>',
    obrig: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
    loja: '<path d="M3 9l1.5-5h15L21 9M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V9ZM5 13v8h14v-8M10 21v-5h4v5"/>',
    planfer: '<path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M8 14h3v3H8z"/>',
    conv: '<path d="M12 3v18M5 7h14M5 7l-3 7a4 4 0 0 0 6 0L5 7ZM19 7l-3 7a4 4 0 0 0 6 0l-3-7Z"/>',
    afast: '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z"/><path d="M9 12h6M12 9v6"/>',
    benef: '<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7ZM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z"/>',
    venc: '<path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M12 14v3l2 1"/>',
    trein: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    comis: '<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    etica: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    colab: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .7 3.2 2.5 3.6 5.2"/>',
    ponto: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ferias: '<path d="M4 20h16M6 20l6-14 6 14M9 14h6"/>',
    folha: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    resc: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    ocorr: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 10v4M12 17.5v.5"/>',
    docs: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    config: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    portal: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 18h4"/><circle cx="12" cy="9" r="2.5"/><path d="M8.5 14c.6-1.4 1.9-2 3.5-2s2.9.6 3.5 2"/>',
    sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    tempo: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    bio: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="11" r="3"/><path d="M8 17c1-1.5 2.4-2.2 4-2.2s3 .7 4 2.2"/>',
    atest: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    bh: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>',
    abs: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M17 8l4 4M21 8l-4 4"/>',
    adv: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 10v4M12 17.5v.5"/>',
    susp: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    com: '<path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1ZM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
    atend: '<path d="M4 5h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H8l-3 3v-3H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/><path d="M16 9h4a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-1v3l-3-3h-5a1 1 0 0 1-1-1v-2"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
    fin: '<path d="M12 2v20M17 6.5C17 4.6 14.8 3.5 12 3.5S7 4.8 7 7s2.2 3 5 3.5 5 1.5 5 3.8-2.2 3.7-5 3.7-5-1.2-5-3"/>',
    adiant: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
    recr: '<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.8-3.6 3.4-5.5 6.5-5.5 1.5 0 2.9.4 4 1.3M16 17l2 2 4-4"/>',
    adm: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
    ia: '<path d="M12 3v18M5 7h14M5 7l-2.5 6a3 3 0 0 0 5 0L5 7ZM19 7l-2.5 6a3 3 0 0 0 5 0L19 7ZM8 21h8"/>',
    agenda: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>',
    relat: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M8 17v-3M12 17v-6M16 17v-2"/>',
    audit: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'
}, R_TODOS = [ "admin", "rh", "gestor", "leitura" ], R_EQ = [ "admin", "rh", "gestor" ], R_RH = [ "admin", "rh" ], NAV = [ [ "dash", "Dashboard", R_TODOS, "" ], [ "tempo", "Painel Tempo Real", R_EQ, "EQUIPE" ], [ "colab", "Funcionários", R_TODOS, "EQUIPE" ], [ "docs", "Contratos e documentos", R_RH, "EQUIPE" ], [ "ponto", "Cartão Ponto", R_EQ, "EQUIPE" ], [ "bio", "Ponto Biométrico IA", R_EQ, "EQUIPE" ], [ "atest", "Atestados", R_EQ, "EQUIPE" ], [ "ferias", "Férias", [ "admin", "rh", "leitura" ], "EQUIPE" ], [ "bh", "Banco de Horas", R_EQ, "EQUIPE" ], [ "abs", "Absenteísmo", R_EQ, "EQUIPE" ], [ "desemp", "Avaliação de desempenho", R_RH, "EQUIPE" ], [ "loja", "Minha loja", R_EQ, "EQUIPE" ], [ "venc", "Vencimentos", R_EQ, "EQUIPE" ], [ "planfer", "Planejamento de férias", R_EQ, "EQUIPE" ], [ "afast", "Afastamentos e licenças", R_EQ, "EQUIPE" ], [ "jornada", "Infrações de jornada", R_EQ, "EQUIPE" ], [ "sst", "Saúde e segurança", R_EQ, "EQUIPE" ], [ "adv", "Advertências", R_EQ, "EQUIPE" ], [ "susp", "Suspensões Disciplinares", R_RH, "EQUIPE" ], [ "com", "Comunicados", R_RH, "COMUNICAÇÃO" ], [ "atend", "Atendimentos do portal", R_RH, "COMUNICAÇÃO" ], [ "chat", "Chat Colaboradores", R_RH, "COMUNICAÇÃO" ], [ "reuniao", "Reuniões por vídeo", R_RH, "COMUNICAÇÃO" ], [ "etica", "Canal de ética", R_RH, "COMUNICAÇÃO" ], [ "portal", "Portal do Colaborador", R_RH, "COMUNICAÇÃO" ], [ "fin", "Financeiro", R_RH, "FINANCEIRO" ], [ "adiant", "Adiantamentos & Vales", R_RH, "FINANCEIRO" ], [ "comis", "Comissões", R_RH, "FINANCEIRO" ], [ "benef", "Benefícios e descontos", R_RH, "FINANCEIRO" ], [ "conv", "Convenção coletiva", R_RH, "FINANCEIRO" ], [ "obrig", "Obrigações e eSocial", R_RH, "FINANCEIRO" ], [ "folha", "Holerite", R_RH, "FINANCEIRO" ], [ "adm", "Admissão", R_RH, "CONTRATAÇÃO" ], [ "resc", "Demissão", R_RH, "CONTRATAÇÃO" ], [ "ia", "Consultor CLT (IA)", R_EQ, "FERRAMENTAS" ], [ "agenda", "Agenda de RH", R_EQ, "FERRAMENTAS" ], [ "relat", "Relatórios", R_EQ, "FERRAMENTAS" ], [ "audit", "Logs de Auditoria", [ "admin" ], "FERRAMENTAS" ], [ "ocorr", "Ocorrências de Contratados", R_EQ, "FERRAMENTAS" ], [ "config", "Configurações", [ "admin" ], "FERRAMENTAS" ] ];
