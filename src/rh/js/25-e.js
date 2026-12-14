window.POLIR38 = {
    funcionario: !0
}, function() {
    if (window.__polir38) return;
    window.__polir38 = 1;
    const e = window.POLIR38 || {}, t = /([A-Za-zÀ-ÖØ-öø-ÿ]+)\((s|es|is|ões|ns|eis)\)/g, o = /(?<![\d/:.,])(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?)(?![\d/:])|\b(um|uma|nenhum|nenhuma|zero)\b/gi, n = (e, t) => e[0] === e[0].toUpperCase() && e[0] !== e[0].toLowerCase() ? t[0].toUpperCase() + t.slice(1) : t;
    function r(e, r) {
        return e.indexOf("(") < 0 ? e : e.replace(t, (e, t, a, i, s) => {
            const c = function d(e) {
                const t = e.split(/[.!?;:·|\n•–—]|\s-\s/).pop();
                let n, r = null;
                for (o.lastIndex = 0; n = o.exec(t); ) r = n;
                if (!r) return null;
                if (r[2]) {
                    const e = r[2].toLowerCase();
                    return "um" === e || "uma" === e ? 1 : 0;
                }
                return parseFloat(r[1].replace(/\./g, "").replace(",", "."));
            }((r || "") + s.slice(0, i));
            return null !== c && c >= 1 && c < 2 ? t : function u(e, t) {
                const o = e.toLowerCase();
                let r;
                return r = "s" === t ? o + "s" : "es" === t ? /ês$/.test(o) ? o.slice(0, -2) + "eses" : o + "es" : "is" === t ? /l$/.test(o) ? o.slice(0, -1) + "is" : o + "is" : "eis" === t ? /il$/.test(o) ? o.slice(0, -2) + "eis" : o + "eis" : "ões" === t ? /ão$/.test(o) ? o.slice(0, -2) + "ões" : o + "ões" : "ns" === t ? /m$/.test(o) ? o.slice(0, -1) + "ns" : o + "ns" : o + t, 
                e === e.toUpperCase() && e.length > 1 ? r.toUpperCase() : n(e, r);
            }(t, a);
        });
    }
    const a = /(Portal do |portal do )?\b([Cc])olaborador(a|es|as)?\b(\(a\)|\(es\)|\(as\))?/g;
    const i = [ [ /(FirebaseError:\s*)?(\[code=)?permission-denied\]?:?\s*(Missing or insufficient permissions\.?)?|Missing or insufficient permissions\.?/gi, "sem permissão para gravar isso (se continuar, avise o suporte)" ], [ /(FirebaseError:\s*)?(\[code=)?unavailable\]?:?[^.]*\.?|Failed to fetch|NetworkError[^.]*\.?|auth\/network-request-failed/gi, "sem conexão com a internet; tente de novo em instantes" ], [ /(\[code=)?deadline-exceeded\]?/gi, "o servidor demorou para responder; tente de novo" ], [ /(\[code=)?resource-exhausted\]?|quota exceeded/gi, "limite de uso atingido; tente mais tarde" ], [ /auth\/(wrong-password|invalid-credential|invalid-login-credentials)/gi, "e-mail ou senha incorretos" ], [ /auth\/user-not-found/gi, "não existe conta com este e-mail" ], [ /auth\/too-many-requests/gi, "muitas tentativas; espere alguns minutos e tente de novo" ], [ /auth\/email-already-in-use/gi, "este e-mail já tem cadastro" ], [ /auth\/weak-password/gi, "a senha precisa ter pelo menos 6 caracteres" ], [ /auth\/invalid-email/gi, "o e-mail não é válido" ], [ /auth\/requires-recent-login/gi, "por segurança, saia e entre de novo para fazer isso" ], [ /(\[code=)?failed-precondition\]?/gi, "o servidor ainda não está pronto para isso; tente de novo em alguns minutos" ], [ /(\[code=)?(not-found)\]?(?=[\s.:]|$)/gi, "registro não encontrado" ], [ /(TypeError|ReferenceError|SyntaxError):[^\n]*|Cannot read propert(y|ies) of (undefined|null)[^\n]*/g, "algo deu errado nesta tela; recarregue a página e, se continuar, fale com o suporte" ] ], s = /permission-denied|insufficient permissions|unavailable|Failed to fetch|NetworkError|deadline-exceeded|resource-exhausted|quota exceeded|auth\/[a-z-]+|failed-precondition|not-found|TypeError|ReferenceError|SyntaxError|Cannot read propert/i;
    window.polirTexto38 = (t, o) => function c(e) {
        if (!s.test(e)) return e;
        let t = e;
        return i.forEach(([e, o]) => {
            t = t.replace(e, o);
        }), t = t.replace(/^\s*([a-zà-ú])/, (e, t) => e.replace(t, t.toUpperCase())), t;
    }(function n(t) {
        return e.funcionario && /olaborador/.test(t) ? t.replace(a, (e, t, o, n, r) => t ? e : ("C" === o ? "F" : "f") + ("a" === n ? "uncionária" : "es" === n ? "uncionários" : "as" === n ? "uncionárias" : "uncionário") + ("(a)" === r ? "(a)" : "(es)" === r ? "(s)" : r || "")) : t;
    }(r(String(t), o)));
    const c = "SCRIPT,STYLE,TEXTAREA,NOSCRIPT,CODE,PRE,INPUT,SELECT", d = e.mensagens || ".msg,.bolha,.sp-m,.m,.sv-m,blockquote,.chat-m,.cv-m,[data-usuario]", u = "p,li,td,th,div,label,button,h1,h2,h3,h4,h5,h6,section,small,span.pill,dd,dt,a";
    function l(e) {
        const t = e.nodeValue;
        if (!t || t.indexOf("(") < 0 && !/olaborador/.test(t) && !s.test(t)) return;
        const o = e.parentElement;
        if (!o || o.closest(c) || o.isContentEditable) return;
        let n = o.closest(d) ? t : window.polirTexto38(t, t.indexOf("(") >= 0 ? function r(e) {
            try {
                const t = e.parentElement && e.parentElement.closest(u);
                if (!t) return "";
                const o = document.createRange();
                return o.setStart(t, 0), o.setEnd(e, 0), o.toString().slice(-80);
            } catch (e) {
                return "";
            }
        }(e) : "");
        n !== t && (e.nodeValue = n);
    }
    function p(e) {
        if (!e) return;
        if (3 === e.nodeType) return l(e);
        if (1 !== e.nodeType) return;
        if (e.closest && e.closest(c)) return;
        const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        let o;
        for (;o = t.nextNode(); ) l(o);
        const n = e => [ "placeholder", "title", "aria-label" ].forEach(t => {
            const o = e.getAttribute && e.getAttribute(t);
            if (o && (o.indexOf("(") >= 0 || /olaborador/.test(o))) {
                const n = window.polirTexto38(o);
                n !== o && e.setAttribute(t, n);
            }
        });
        n(e), e.querySelectorAll && e.querySelectorAll("[placeholder],[title],[aria-label]").forEach(n);
    }
    let m = new Set, f = !1;
    const h = () => {
        f = !1;
        const e = [ ...m ];
        m = new Set, e.forEach(e => {
            e.isConnected && p(e);
        });
    }, g = new MutationObserver(e => {
        e.forEach(e => {
            "characterData" === e.type ? m.add(e.target) : e.addedNodes.forEach(e => m.add(e));
        }), f || (f = !0, (window.queueMicrotask || setTimeout)(h));
    }), b = () => {
        p(document.body), g.observe(document.body, {
            childList: !0,
            subtree: !0,
            characterData: !0
        });
    };
    document.body ? b() : document.addEventListener("DOMContentLoaded", b), [ "alert", "confirm", "prompt" ].forEach(e => {
        const t = window[e];
        "function" == typeof t && (window[e] = function(e, ...o) {
            return t.call(window, null == e ? e : window.polirTexto38(e), ...o);
        });
    });
}();

try {
    ICO.desemp || (ICO.desemp = '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>');
    const e = I.p;
    I.p = t => e(t || '<circle cx="12" cy="12" r="3"/>');
} catch (e) {
    self.__eng && __eng(e);
}

try {
    const e = {
        chat: "Chat com a equipe",
        audit: "Auditoria"
    };
    NAV.forEach(t => {
        e[t[0]] && (t[1] = e[t[0]]);
    });
} catch (e) {
    self.__eng && __eng(e);
}

{
    const e = vConfig;
    vConfig = function(t) {
        const o = e.apply(this, arguments);
        try {
            const e = {
                integracao: "Integração do funcionário novo",
                integ: "IA e conexões"
            };
            $$(".tabs button[data-a]", t).forEach(t => {
                e[t.dataset.a] && (t.textContent = e[t.dataset.a]), "audit" === t.dataset.a && NAV.some(e => "audit" === e[0]) && can("admin") && (t.hidden = !0);
            });
        } catch (e) {
            self.__eng && __eng(e);
        }
        return o;
    };
}

const dz38K = e => `nexum:dz38:${S.user && (S.user.id || S.user.email) || ""}:${e}`;

function dz38(e) {
    [ [ "cs-fx", "Esconder o treinamento do Dashboard (ele continua no menu Treinamento)" ], [ "ig-p", "Esconder o Indique e ganhe do Dashboard (ele continua em Configurações > Plano)" ] ].forEach(([t, o]) => {
        const n = e.querySelector("#" + t);
        if (!n || n.dataset.dz38) return;
        let r = !1;
        try {
            r = "1" === localStorage.getItem(dz38K(t));
        } catch (e) {
            self.__eng && __eng(e);
        }
        r ? n.remove() : (n.dataset.dz38 = 1, "static" === getComputedStyle(n).position && (n.style.position = "relative"), 
        n.insertAdjacentHTML("beforeend", `<button type="button" class="dz38" title="${o}" aria-label="${o}">✕</button>`), 
        n.querySelector(".dz38").onclick = () => {
            try {
                localStorage.setItem(dz38K(t), "1");
            } catch (e) {
                self.__eng && __eng(e);
            }
            n.remove(), toast("Pronto, não aparece mais aqui.");
        });
    });
}

{
    const e = vDash;
    vDash = function(t) {
        const o = e.apply(this, arguments);
        try {
            dz38(t), setTimeout(() => {
                t.isConnected && dz38(t);
            }, 1500);
        } catch (e) {
            self.__eng && __eng(e);
        }
        return o;
    };
}

!function() {
    const e = document.createElement("style");
    e.textContent = ".dz38{position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:8px;border:0;background:rgba(127,140,170,.16);color:inherit;cursor:pointer;font-size:13px;line-height:1;opacity:.7}.dz38:hover{opacity:1}", 
    document.head.appendChild(e);
}(), setTimeout(() => {
    try {
        S.user && document.getElementById("nav") && renderApp();
    } catch (e) {
        self.__eng && __eng(e);
    }
}, 0);
