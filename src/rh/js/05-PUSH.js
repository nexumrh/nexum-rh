const PUSH = {
    url: "",
    carregando: null
}, pushOk = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window, pushIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.standalone || matchMedia("(display-mode: standalone)").matches), pushChaveLocal = () => `nexum:push:${FB.auth && FB.auth.currentUser && FB.auth.currentUser.uid || ""}`;

async function pushBase() {
    if (PUSH.url) return PUSH.url;
    try {
        const e = await FB.db.doc("plataforma/publico").get();
        PUSH.url = String(e.exists && e.data().asaasUrl || "").replace(/\/+$/, "");
    } catch (e) {
        self.__eng && __eng(e);
    }
    return PUSH.url;
}

function pushCarregarSDK() {
    return firebase.messaging ? Promise.resolve() : (PUSH.carregando || (PUSH.carregando = new Promise((e, t) => {
        const o = document.createElement("script");
        o.src = "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js", 
        o.onload = e, o.onerror = () => t(new Error("Não foi possível carregar as notificações. Confira a internet.")), 
        document.head.appendChild(o);
    })), PUSH.carregando);
}

async function pushHash(e) {
    const t = await crypto.subtle.digest("SHA-256", (new TextEncoder).encode(e));
    return [ ...new Uint8Array(t) ].map(e => e.toString(16).padStart(2, "0")).join("").slice(0, 40);
}

async function pushAtivar(e) {
    try {
        if (!FB_ON || !FB.tid || !FB.auth.currentUser) return !1;
        if (!pushOk()) return e || toast(pushIOS() ? 'No iPhone, primeiro instale o app: toque em Compartilhar e em "Adicionar à Tela de Início". Depois abra o NEXUM pelo ícone e ative de novo.' : "Este navegador não recebe notificações. Use o Chrome ou instale o app.", !0), 
        !1;
        let t = Notification.permission;
        if ("default" === t) {
            if (e) return !1;
            t = await Notification.requestPermission();
        }
        if ("granted" !== t) return e || toast("As notificações estão bloqueadas neste aparelho. Libere nas configurações do navegador (no cadeado ao lado do endereço) e tente de novo.", !0), 
        !1;
        await pushCarregarSDK();
        const o = await navigator.serviceWorker.register("sw.js");
        await navigator.serviceWorker.ready;
        const a = await FB.app.messaging().getToken({
            serviceWorkerRegistration: o
        });
        if (!a) throw new Error("O aparelho não devolveu o código de notificação.");
        const r = await pushHash(a), i = FB.auth.currentUser;
        await FB.db.collection("pushTokens").doc(r).set({
            token: a,
            uid: i.uid,
            tid: FB.tid,
            ...pushQuem(),
            em: (new Date).toISOString(),
            aparelho: navigator.userAgent.slice(0, 140)
        });
        try {
            localStorage.setItem(pushChaveLocal(), r);
        } catch (e) {
            self.__eng && __eng(e);
        }
        return pushDepoisDeAtivar(), e || toast("Pronto! Você vai receber os avisos do NEXUM neste aparelho."), 
        !0;
    } catch (t) {
        return console.warn("[push]", t), e || toast("Não foi possível ativar as notificações: " + (t.message || t), !0), 
        !1;
    }
}

async function pushDesativar() {
    try {
        const e = localStorage.getItem(pushChaveLocal());
        e && await FB.db.collection("pushTokens").doc(e).delete(), localStorage.removeItem(pushChaveLocal());
    } catch (e) {
        self.__eng && __eng(e);
    }
}

const pushLigado = () => {
    try {
        return !!localStorage.getItem(pushChaveLocal()) && "Notification" in window && "granted" === Notification.permission;
    } catch (e) {
        return !1;
    }
};

async function pushEnviar(e, t, o, a, r) {
    try {
        if (!FB_ON || !FB.tid || !FB.auth.currentUser) return;
        const i = await pushBase();
        if (!i) return;
        const n = await FB.auth.currentUser.getIdToken();
        fetch(i + "/api/push", {
            method: "POST",
            keepalive: !0,
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + n
            },
            body: JSON.stringify({
                tid: FB.tid,
                para: e,
                titulo: String(t).slice(0, 80),
                corpo: String(o || "").slice(0, 500),
                url: a || "",
                tag: r || ""
            })
        }).catch(__e => {
            self.__eng && __eng(__e);
        });
    } catch (e) {
        self.__eng && __eng(e);
    }
}

function pushNovos(e, t) {
    const o = new Set((e || []).map(e => e && String(e.id)));
    return (t || []).filter(e => e && e.id && !o.has(String(e.id)));
}

function pushConvite(e) {
    if (document.getElementById("px-conv") || pushLigado() || !FB_ON) return;
    try {
        const e = +localStorage.getItem("nexum:pushAdiado") || 0;
        if (Date.now() - e < 6048e5) return;
    } catch (e) {
        self.__eng && __eng(e);
    }
    if ("Notification" in window && "denied" === Notification.permission) return;
    const t = pushIOS() && !pushOk(), o = document.createElement("div");
    o.id = "px-conv", o.setAttribute("role", "dialog"), o.setAttribute("aria-label", "Ativar notificações"), 
    o.style.cssText = "position:fixed;left:16px;right:16px;bottom:16px;max-width:420px;margin-left:auto;z-index:9999;background:#fff;color:#0A1733;border-radius:18px;box-shadow:0 24px 60px rgba(10,23,51,.28);border:1px solid #E3E7F0;padding:16px 18px;font:500 14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif", 
    o.innerHTML = `<div style="display:flex;gap:12px;align-items:flex-start"><div style="width:42px;height:42px;border-radius:12px;background:#EEF3FF;color:#1A5CFF;display:flex;align-items:center;justify-content:center;flex:none"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></div>\n    <div style="flex:1;min-width:0"><b style="display:block;font-size:15px">Receba os avisos no celular</b><span style="color:#5B6685">${t ? "No iPhone: toque em <b>Compartilhar</b> e em <b>Adicionar à Tela de Início</b>. Depois abra o NEXUM pelo ícone para ativar." : e}</span>\n    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">${t ? "" : '<button id="px-sim" style="border:0;background:#1A5CFF;color:#fff;font:700 14px system-ui,sans-serif;padding:10px 16px;border-radius:999px;cursor:pointer">Ativar notificações</button>'}<button id="px-nao" style="border:1px solid #E3E7F0;background:#fff;color:#0A1733;font:600 14px system-ui,sans-serif;padding:10px 14px;border-radius:999px;cursor:pointer">Agora não</button></div></div></div>`, 
    document.body.appendChild(o);
    const a = o.querySelector("#px-sim");
    a && (a.onclick = async () => {
        a.disabled = !0, a.textContent = "Ativando…";
        await pushAtivar(!1) ? o.remove() : (a.disabled = !1, a.textContent = "Ativar notificações");
    }), o.querySelector("#px-nao").onclick = () => {
        try {
            localStorage.setItem("nexum:pushAdiado", String(Date.now()));
        } catch (e) {
            self.__eng && __eng(e);
        }
        o.remove();
    };
}

!function() {
    if ("undefined" == typeof FB || !FB.set) return;
    const e = FB.set;
    FB.set = function(t, o) {
        const a = FB.cache ? FB.cache[t] : void 0, r = e.apply(this, arguments);
        try {
            Array.isArray(o) && (Array.isArray(a) || null == a && o.length <= 5) && pushDetectar(t, a || [], o);
        } catch (e) {
            console.warn("[push]", e);
        }
        return r;
    };
}();

const pushQuem = () => ({
    tipo: "rh",
    role: S.user && S.user.role || "",
    colabId: ""
});

function pushDepoisDeAtivar() {}

const pushNomeColab = e => {
    const t = (S.data && S.data.colab || []).find(t => String(t.id) === String(e));
    return t ? String(t.nome || "").split(" ")[0] : "";
}, PUSH_PORTAL = "nexum_portal.html";

function pushDetectar(e, t, o) {
    if (!S.user || S.user.contador) return;
    const a = pushNovos(t, o);
    if (a.length > 300) return;
    const r = (e, t) => e.reduce((e, o) => ((e[o[t]] = e[o[t]] || []).push(o), e), {});
    if ("holerites" === e && Object.entries(r(a.filter(e => e.colabId && e.comp), "comp")).forEach(([e, t]) => pushEnviar({
        colabs: [ ...new Set(t.map(e => e.colabId)) ]
    }, `Seu holerite de ${mesNome(e)} chegou`, "Toque para ver e assinar no NEXUM.", PUSH_PORTAL, "holerite-" + e)), 
    "chat" === e && Object.entries(r(a.filter(e => "rh" === e.de && e.colabId), "colabId")).forEach(([e, t]) => pushEnviar({
        colabs: [ e ]
    }, "Nova mensagem do RH", t[t.length - 1].texto || "Você recebeu uma mensagem.", PUSH_PORTAL, "chat")), 
    "avisos" === e && a.forEach(e => pushEnviar({
        todos: !0
    }, "📢 " + (e.titulo || "Novo comunicado"), e.texto || "Toque para ler no NEXUM.", PUSH_PORTAL, "aviso-" + e.id)), 
    "docs" === e && Object.entries(r(a.filter(e => e.colabId && "pendente" === e.status), "colabId")).forEach(([e, t]) => pushEnviar({
        colabs: [ e ]
    }, t.length > 1 ? `${t.length} documentos para assinar` : "Documento para assinar", t.length > 1 ? "Toque para ver no NEXUM." : t[0].titulo || "Toque para ver no NEXUM.", PUSH_PORTAL, "docs")), 
    "ferias" === e && a.filter(e => e.colabId && e.inicio).forEach(e => pushEnviar({
        colabs: [ e.colabId ]
    }, "Suas férias foram programadas 🌴", `Início em ${fd(e.inicio)}${e.dias ? ` · ${e.dias} dias` : ""}`, PUSH_PORTAL, "ferias-" + e.id)), 
    "solic" === e) {
        const e = new Map((t || []).map(e => [ String(e.id), e ]));
        o.forEach(t => {
            const o = e.get(String(t.id));
            if (!o || !t.colabId || "pendente" !== o.status || "pendente" === t.status) return;
            const a = "undefined" != typeof TIPOS_SOLIC && TIPOS_SOLIC[t.tipo] || "Seu pedido", r = /aprov|conclu|atend|deferid/.test(t.status), i = /recus|neg|reprov|indefer/.test(t.status);
            pushEnviar({
                colabs: [ t.colabId ]
            }, r ? "Pedido aprovado ✅" : i ? "Pedido recusado" : "Seu pedido foi respondido", a + (t.resposta ? " · " + t.resposta : ""), PUSH_PORTAL, "solic-" + t.id);
        });
    }
}

!function e() {
    let t = 0;
    const o = setInterval(() => {
        if (++t > 400) return clearInterval(o);
        FB_ON && FB.tid && S.user && !S.user.contador && FB.auth && FB.auth.currentUser && (clearInterval(o), 
        pushLigado() ? pushAtivar(!0) : setTimeout(() => pushConvite("Saiba na hora quando chegar um pedido, um atestado ou uma mensagem dos funcionários."), 4e3));
    }, 1500);
}();
