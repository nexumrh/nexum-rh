!function() {
    var e = {
        "nexum-30044": "__AC_NEXUM__",
        "recrutamento-bed5d": "__AC_RS__"
    };
    Object.keys(e).forEach(function(t) {
        /^__/.test(e[t]) && (e[t] = "");
    });
    var t = "nexum-30044", r = {
        "nexum-30044": {
            apiKey: "AIzaSyDdcLJdO2qnmiGsR1EsKFu-uJfs4FRNvA4",
            authDomain: "nexum-30044.firebaseapp.com",
            projectId: "nexum-30044",
            storageBucket: "nexum-30044.firebasestorage.app",
            messagingSenderId: "988792881104",
            appId: "1:988792881104:web:c0517c2b62b6e9f14603d5"
        },
        "recrutamento-bed5d": {
            apiKey: "AIzaSyAlR1Iv8em7-K8yn8qHdKvq4n46wKSTiug",
            authDomain: "recrutamento-bed5d.firebaseapp.com",
            projectId: "recrutamento-bed5d",
            storageBucket: "recrutamento-bed5d.firebasestorage.app",
            messagingSenderId: "587424133454",
            appId: "1:587424133454:web:d00f550ff7d9bfb2aaae1f"
        }
    };
    if (window.AC41 = {
        ligado: !1,
        padrao: t
    }, (e["nexum-30044"] || e["recrutamento-bed5d"]) && "function" == typeof window.fetch) {
        var n = "https://www.gstatic.com/firebasejs/10.12.2/", a = {}, i = {}, c = null, o = {};
        Object.keys(r).forEach(function(e) {
            o[r[e].apiKey] = e;
        }), window.firebase && firebase.initializeApp && firebase.appCheck && (u(), c = Promise.resolve()), 
        window.AC41.token = function(i) {
            if (!r[i = i || t] || !e[i]) return Promise.resolve("");
            var o = function s() {
                return c || (c = (window.firebase && firebase.initializeApp ? Promise.resolve() : f(n + "firebase-app-compat.js")).then(function() {
                    return firebase.appCheck ? null : f(n + "firebase-app-check-compat.js");
                }).then(u));
            }().then(function() {
                var e = function t(e) {
                    if (a[e]) return a[e];
                    try {
                        var t = (firebase.apps || []).filter(function(t) {
                            return t.name === "nx-ac41-" + e;
                        })[0] || firebase.initializeApp(r[e], "nx-ac41-" + e);
                        return p(t), a[e] || t;
                    } catch (e) {
                        return null;
                    }
                }(i);
                return e && e.appCheck ? e.appCheck().getToken(!1).then(function(e) {
                    return e && e.token || "";
                }) : "";
            }).catch(__e => (self.__eng && __eng(__e), ""));
            return Promise.race([ o, new Promise(function(e) {
                setTimeout(function() {
                    e("");
                }, 3e3);
            }) ]);
        };
        var s = window.fetch;
        window.fetch = function(e, n) {
            try {
                if ("string" != typeof e && !(e instanceof URL)) return s.apply(this, arguments);
                var a = String(e), i = function c(e) {
                    var n = /^https:\/\/firestore\.googleapis\.com\/v1\/projects\/([\w-]+)\//.exec(e);
                    if (n) return r[n[1]] ? n[1] : "";
                    if (/^https:\/\/(identitytoolkit|securetoken)\.googleapis\.com\//.test(e)) {
                        var a = /[?&]key=([\w-]+)/.exec(e);
                        return a && o[a[1]] || "";
                    }
                    var i = [ window.NX_ASAAS, window.__acWorker ];
                    try {
                        i.push(PAY.url);
                    } catch (e) {
                        self.__eng && __eng(e);
                    }
                    try {
                        i.push(PUSH.url);
                    } catch (e) {
                        self.__eng && __eng(e);
                    }
                    try {
                        i.push(RS_AV.base);
                    } catch (e) {
                        self.__eng && __eng(e);
                    }
                    try {
                        i.push(localStorage.getItem("nx:asaasUrl"));
                    } catch (e) {
                        self.__eng && __eng(e);
                    }
                    for (var c = 0; c < i.length; c++) {
                        var s = String(i[c] || "").replace(/\/+$/, "");
                        if (/^https:\/\//.test(s) && 0 === e.indexOf(s + "/")) return t;
                    }
                    return /^https:\/\/[\w.-]+\.workers\.dev\//.test(e) ? t : "";
                }(a);
                if (!i) return s.apply(this, arguments);
                var p = new Headers(n && n.headers || {});
                if (p.has("X-Firebase-AppCheck")) return s.apply(this, arguments);
                var u = this, f = window.AC41.token(i).then(function(t) {
                    if (!t) return s.call(u, e, n);
                    p.set("X-Firebase-AppCheck", t);
                    var r = Object.assign({}, n || {});
                    return r.headers = p, s.call(u, e, r).catch(function() {
                        return s.call(u, e, n);
                    });
                });
                return /\/documents\/plataforma\/publico(\?|$)/.test(a) && f.then(function(e) {
                    try {
                        e.clone().json().then(function(e) {
                            var t = e && e.fields && e.fields.asaasUrl && e.fields.asaasUrl.stringValue;
                            t && (window.__acWorker = t);
                        }).catch(__e => {
                            self.__eng && __eng(__e);
                        });
                    } catch (e) {
                        self.__eng && __eng(e);
                    }
                }, function() {}), f;
            } catch (e) {
                return s.apply(this, arguments);
            }
        };
    }
    function p(t) {
        try {
            if (!t || i[t.name]) return;
            var n = t.options && t.options.projectId;
            if (!r[n] || !e[n] || "function" != typeof t.appCheck) return;
            t.appCheck().activate(new firebase.appCheck.ReCaptchaEnterpriseProvider(e[n]), !0), 
            i[t.name] = 1, a[n] || (a[n] = t), window.AC41.ligado = !0;
        } catch (e) {
            try {
                console.warn("App Check:", e && e.message);
            } catch (e) {
                self.__eng && __eng(e);
            }
        }
    }
    function u() {
        if (window.firebase && firebase.initializeApp && !firebase.__ac41) {
            firebase.__ac41 = !0;
            var e = firebase.initializeApp;
            firebase.initializeApp = function() {
                var t = e.apply(this, arguments);
                return p(t), t;
            };
            try {
                (firebase.apps || []).forEach(p);
            } catch (e) {
                self.__eng && __eng(e);
            }
        }
    }
    function f(e) {
        return new Promise(function(t, r) {
            var n = document.createElement("script");
            n.src = e, n.onload = t, n.onerror = r, document.head.appendChild(n);
        });
    }
}();
