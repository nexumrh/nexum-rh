window.ERRO38 = {
    sistema: "RH",
    ctx: () => ({
        tela: (document.getElementById("t-view") || {}).textContent || "",
        empresa: "undefined" != typeof S && S.tenant && S.tenant.nome || ""
    }),
    token: () => "undefined" != typeof FB && FB.auth && FB.auth.currentUser ? FB.auth.currentUser.getIdToken() : ""
}, function() {
    if (!window.__erro38) {
        window.__erro38 = 1;
        var e = window.ERRO38 || {}, t = "https://firestore.googleapis.com/v1/projects/nexum-30044/databases/(default)/documents/plataforma/publico?key=AIzaSyDdcLJdO2qnmiGsR1EsKFu-uJfs4FRNvA4", n = null, r = {}, o = 0;
        window.addEventListener("error", function(e) {
            if (e && e.message) {
                var t = e.filename || "";
                t && 0 !== t.indexOf(location.origin) && !/cdnjs|gstatic|jsdelivr|unpkg/.test(t) || s(e.message, e.error && e.error.stack ? e.error.stack : t + ":" + (e.lineno || "") + ":" + (e.colno || ""));
            }
        }), window.addEventListener("unhandledrejection", function(e) {
            var t = e && e.reason, n = t && (t.message || t.code) || String(t || "");
            /permission-denied|insufficient permissions|unavailable|network|Failed to fetch|Load failed|auth\/|quota|deadline|offline|AbortError|NotAllowedError/i.test(n) || s("Erro sem tratamento: " + n, t && t.stack);
        }), window.erroTela38 = s;
    }
    function a() {
        try {
            return e.ctx && e.ctx() || {};
        } catch (e) {
            return {};
        }
    }
    function i() {
        try {
            return e.token ? Promise.resolve(e.token()).catch(__e => (self.__eng && __eng(__e), 
            "")) : Promise.resolve("");
        } catch (e) {
            return Promise.resolve("");
        }
    }
    function s(s, c) {
        if ((s = String(s || "").slice(0, 300)) && !(o >= 8)) {
            var l = s + "|" + (a().tela || "");
            if (!r[l]) {
                r[l] = 1, o++;
                var u = a();
                Promise.all([ (n || (n = fetch(t).then(function(e) {
                    return e.ok ? e.json() : null;
                }).then(function(e) {
                    var t = e && e.fields && e.fields.asaasUrl;
                    return t ? String(t.stringValue || "").replace(/\/+$/, "") : "";
                }).catch(__e => (self.__eng && __eng(__e), ""))), n), i() ]).then(function(t) {
                    if (t[0]) {
                        var n = {
                            "Content-Type": "application/json"
                        };
                        return t[1] && (n.Authorization = "Bearer " + t[1]), fetch(t[0] + "/api/erro-tela", {
                            method: "POST",
                            headers: n,
                            keepalive: !0,
                            body: JSON.stringify({
                                sistema: e.sistema,
                                tela: u.tela || document.title,
                                empresa: u.empresa || "",
                                msg: s,
                                stack: String(c || "").slice(0, 1200),
                                url: location.pathname + location.hash,
                                aparelho: navigator.userAgent
                            })
                        });
                    }
                }).catch(__e => {
                    self.__eng && __eng(__e);
                });
            }
        }
    }
}();
