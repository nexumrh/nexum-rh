function nxModalKit(t) {
    if (window.__nxKit) return;
    window.__nxKit = t;
    const e = window, n = document, o = t => String(null == t ? "" : t).replace(/[&<>"']/g, t => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[t])), r = "escuro" === t.tema, a = /excluir|apagar|desligar|remover|tirar|descartar|bloquear|cancelar a|cancelar o|cancelar est|encerrar|desativar|estornar|reprovar|recusar/i, i = t.ov, s = t.box, l = t.body, c = t.foot, d = t.head, u = t.root, p = `\n.nxd-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(6,14,36,.55);display:flex;align-items:center;justify-content:center;padding:16px;animation:nxFd .14s ease-out;backdrop-filter:blur(2px)}\n.nxd{width:100%;max-width:420px;border-radius:16px;padding:20px 20px 16px;box-shadow:0 24px 70px rgba(6,14,36,.35);animation:nxPop .18s ease-out;font:inherit;${r ? "background:#0A1636;color:#EAF1FF;border:1px solid #233A6E" : "background:#fff;color:#14203D"}}\n.nxd h4{margin:0 0 6px;font-size:17px;line-height:1.3}.nxd p{margin:0;font-size:14.5px;line-height:1.5;white-space:pre-wrap;${r ? "color:#C8D6F2" : "color:#46507A"}}\n.nxd input{width:100%;margin-top:12px;height:46px;border-radius:12px;padding:0 14px;font:inherit;font-size:15px;outline:none;${r ? "background:rgba(255,255,255,.06);color:#fff;border:1.5px solid #233A6E" : "background:#fff;color:#14203D;border:1.5px solid #D5DCEB"}}.nxd input:focus{border-color:#1F6BFF;box-shadow:0 0 0 3px rgba(31,107,255,.18)}\n.nxd-b{display:flex;gap:8px;justify-content:flex-end;margin-top:18px;flex-wrap:wrap}.nxd-b button{min-height:44px;padding:0 18px;border-radius:12px;font:inherit;font-weight:700;font-size:14.5px;cursor:pointer;border:1.5px solid transparent}\n.nxd-b .nao{background:transparent;${r ? "color:#C8D6F2;border-color:#233A6E" : "color:#14203D;border-color:#D5DCEB"}}.nxd-b .sim{background:#1F6BFF;color:#fff}.nxd-b .sim.perigo{background:#D92D20}\n@keyframes nxFd{from{opacity:0}to{opacity:1}}@keyframes nxPop{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}@keyframes nxSobe{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}\n@keyframes nxGira{to{transform:rotate(360deg)}}\n.nx-busy{position:relative;pointer-events:none;opacity:.85}.nx-busy:after{content:"";display:inline-block;width:14px;height:14px;margin-left:8px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:nxGira .7s linear infinite;vertical-align:-2px}\n.nx-erro{border-color:#D92D20!important;box-shadow:0 0 0 3px rgba(217,45,32,.14)!important}.nx-erro-msg{color:#D92D20;font-size:12.5px;font-weight:600;margin:4px 0 0}\n.nx-ban{border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:13.5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.nx-ban.err{background:#FDECEC;color:#9B1C14;border:1px solid #F5C2BE}.nx-ban.ras{background:#EAF1FF;color:#14306E;border:1px solid #C9D6F2}.nx-ban b{flex:1;min-width:160px}.nx-ban button{border:0;border-radius:9px;padding:7px 12px;font:inherit;font-weight:700;font-size:13px;cursor:pointer;background:#1F6BFF;color:#fff}.nx-ban button.s{background:transparent;color:inherit;text-decoration:underline}\n.nx-et{position:sticky;top:0;z-index:2;display:flex;gap:6px;overflow-x:auto;padding:8px 0 10px;margin:-6px 0 8px;scrollbar-width:none}.nx-et::-webkit-scrollbar{display:none}.nx-et button{flex:none;border:1.5px solid #D5DCEB;background:#fff;border-radius:99px;padding:6px 12px;font:inherit;font-size:12.5px;font-weight:600;color:#46507A;cursor:pointer;white-space:nowrap}.nx-et button.on{border-color:#1F6BFF;background:#EAF1FF;color:#1749BE}.nx-et i{display:block;position:absolute;left:0;bottom:4px;height:3px;border-radius:3px;background:#1F6BFF;transition:width .2s}\n.nx-alca{display:none}\nhtml.nx-trava,html.nx-trava body{overflow:hidden!important}html.nx-trava #sup-b,html.nx-trava #sp-bol,html.nx-trava #sp-pn{display:none!important}@media (max-width:640px){html.nx-trava .toast,html.nx-trava #toast,html.nx-trava #toasts{top:calc(12px + env(safe-area-inset-top));bottom:auto!important}}html.nx-trava .content{overflow:hidden!important}\n${u ? `${i}{align-items:center!important;overflow:hidden!important}\n${s}{display:flex!important;flex-direction:column;max-height:calc(100dvh - 32px);border-radius:16px;animation:nxPop .18s ease-out}\n${l}{overflow-y:auto;overflow-x:hidden;flex:1 1 auto;min-height:0;overscroll-behavior:contain}\n${c}{flex:none;position:sticky;bottom:0;z-index:3;background:inherit;border-bottom-left-radius:16px;border-bottom-right-radius:16px}\n${d}{flex:none}\n${s}.nx-lg{max-width:920px}\n@media (max-width:640px){${i}{align-items:flex-end!important;padding:0!important}${s}{max-width:100%!important;width:100%!important;max-height:94dvh;border-radius:20px 20px 0 0!important;animation:nxSobe .22s ease-out}${c}{border-radius:0;padding-bottom:calc(12px + env(safe-area-inset-bottom))}\n.nx-alca{display:block;flex:none;width:44px;height:5px;border-radius:5px;background:#C9D1E3;margin:8px auto 0;touch-action:none}}` : ""}`, x = n.createElement("style");
    function f(t) {
        return new Promise(r => {
            const i = n.activeElement, s = n.createElement("div");
            s.className = "nxd-ov", s.setAttribute("role", "alertdialog"), s.setAttribute("aria-modal", "true");
            const l = null != t.perigo ? t.perigo : a.test(t.msg || ""), c = t.titulo || (t.prompt ? "Preencha" : l ? "Tem certeza?" : "Confirmar");
            s.innerHTML = `<div class="nxd"><h4>${o(c)}</h4><p>${o(t.msg || "")}</p>${t.prompt ? `<input type="text" value="${o(null == t.padrao ? "" : t.padrao)}" aria-label="${o(t.msg || "Resposta")}">` : ""}<div class="nxd-b">${t.so ? "" : `<button type="button" class="nao">${o(t.nao || "Cancelar")}</button>`}<button type="button" class="sim ${l && !t.prompt ? "perigo" : ""}">${o(t.sim || (t.so ? "Entendi" : l ? "Sim, continuar" : "OK"))}</button></div></div>`, 
            n.body.appendChild(s), e.__nxDlg = s;
            const d = s.querySelector("input"), u = t => {
                if (s.isConnected) {
                    s.remove(), e.__nxDlg = null;
                    try {
                        i && i.focus && i.focus();
                    } catch (t) {
                        self.__eng && __eng(t);
                    }
                    r(t);
                }
            };
            s.querySelector(".sim").onclick = () => u(!t.prompt || d.value);
            const p = s.querySelector(".nao");
            p && (p.onclick = () => u(!!t.prompt && null)), s.addEventListener("mousedown", e => {
                e.target === s && u(!!t.prompt && null);
            }), s.addEventListener("keydown", e => {
                if ("Escape" === e.key) e.preventDefault(), e.stopPropagation(), u(!!t.prompt && null); else if ("Enter" !== e.key || d && n.activeElement !== d) {
                    if ("Tab" === e.key) {
                        const t = [ ...s.querySelectorAll("input,button") ], o = t.indexOf(n.activeElement);
                        e.preventDefault(), t[(o + (e.shiftKey ? -1 : 1) + t.length) % t.length].focus();
                    }
                } else e.preventDefault(), e.stopPropagation(), s.querySelector(".sim").click();
            }), setTimeout(() => {
                d ? (d.focus(), d.select()) : s.querySelector(".sim").focus();
            }, 30);
        });
    }
    if (x.id = "nx-kit61", x.textContent = p, n.head.appendChild(x), e.nxConfirm = (t, e) => f({
        ...e || {},
        msg: String(null == t ? "" : t)
    }), e.nxPrompt = (t, e, n) => f({
        ...n || {},
        msg: String(null == t ? "" : t),
        prompt: !0,
        padrao: e
    }), e.nxAviso = (t, e) => f({
        ...e || {},
        msg: String(null == t ? "" : t),
        so: !0
    }), !u) return;
    const m = () => n.querySelector(u), h = () => {
        const t = m();
        return t ? t.querySelector(s) : null;
    };
    let b = null, g = {
        t: 0,
        el: null
    }, y = null;
    const v = [], S = n.createElement("div");
    S.id = "nx-pilha", S.style.display = "none", n.addEventListener("DOMContentLoaded", () => n.body.appendChild(S)), 
    n.body && n.body.appendChild(S), n.addEventListener("focusin", t => {
        const n = m();
        !n || n.contains(t.target) || e.__nxDlg && e.__nxDlg.contains(t.target) || (b = t.target);
    }, !0), n.addEventListener("pointerdown", t => {
        g = {
            t: Date.now(),
            el: t.target
        };
    }, !0);
    const w = t => [ ...t.querySelectorAll("input,select,textarea") ].filter(t => ![ "hidden", "file", "password", "button", "submit", "image", "reset" ].includes(t.type) && !t.closest(".nx-et,.nx-ban") && !/^cc-/.test(t.autocomplete || "")), E = e => "nxRasc:" + (t.sistema || "") + ":" + (t => {
        const e = t.querySelector(d + " h3, " + d + " h2, h3");
        return (e ? e.textContent : "").trim().slice(0, 80);
    })(e);
    function k(t) {
        const e = w(t);
        if (e.length < 5) return;
        const n = e.map((t, e) => ({
            i: e,
            id: t.id || "",
            nm: t.name || "",
            t: t.type,
            v: "checkbox" === t.type || "radio" === t.type ? t.checked : String(t.value || "").slice(0, 5e3)
        }));
        try {
            localStorage.setItem(E(t), JSON.stringify({
                em: Date.now(),
                n: e.length,
                v: n
            }));
        } catch (t) {
            self.__eng && __eng(t);
        }
    }
    function _(t) {
        try {
            localStorage.removeItem(E(t));
        } catch (t) {
            self.__eng && __eng(t);
        }
    }
    function C(t) {
        if (t.__nxOk) return;
        t.__nxOk = !0, t.__nxSujo = !1, t.__nxAbriu = Date.now(), !t.matches(".lg,.xl,.sm,.full,.nx-lg") && t.querySelector("table") && (t.querySelector("table").offsetWidth || 0) > 640 && t.classList.add("nx-lg");
        const e = n.createElement("div");
        e.className = "nx-alca", e.setAttribute("aria-hidden", "true"), t.insertBefore(e, t.firstChild);
        let r = null;
        t.addEventListener("input", e => {
            if (!e.isTrusted) return;
            t.__nxSujo = !0, clearTimeout(r), r = setTimeout(() => k(t), 600);
            const n = e.target.closest(".nx-erro");
            if (n) {
                n.classList.remove("nx-erro");
                const t = n.parentNode && n.parentNode.querySelector(".nx-erro-msg");
                t && t.remove();
            }
        }), t.addEventListener("change", e => {
            e.isTrusted && (t.__nxSujo = !0, clearTimeout(r), r = setTimeout(() => k(t), 600));
        });
        let a = null;
        [ e, t.querySelector(d) ].forEach(e => {
            e && (e.addEventListener("touchstart", t => {
                a = t.touches[0].clientY;
            }, {
                passive: !0
            }), e.addEventListener("touchmove", e => {
                if (null == a) return;
                const n = e.touches[0].clientY - a;
                n > 0 && (t.style.transform = `translateY(${n}px)`);
            }, {
                passive: !0
            }), e.addEventListener("touchend", e => {
                if (null == a) return;
                const n = e.changedTouches[0].clientY - a;
                a = null, t.style.transform = "", n > 90 && D(t);
            }));
        }), setTimeout(() => {
            t.isConnected && (!function e(t) {
                const e = w(t);
                if (e.length < 5) return;
                let o = null;
                try {
                    o = JSON.parse(localStorage.getItem(E(t)) || "null");
                } catch (t) {
                    self.__eng && __eng(t);
                }
                if (!o || !o.v || Date.now() - o.em > 6048e5) return;
                if (!o.v.some(n => {
                    const o = n.id && t.querySelector("#" + CSS.escape(n.id)) || e[n.i];
                    return !!o && ("checkbox" === n.t || "radio" === n.t ? o.checked !== n.v : String(o.value) !== String(n.v));
                })) return;
                const r = t.querySelector(l) || t, a = n.createElement("div");
                a.className = "nx-ban ras", a.innerHTML = `<b>Você tem um rascunho de ${new Date(o.em).toLocaleString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit"
                })}. Continuar de onde parou?</b><button type="button">Continuar</button><button type="button" class="s">Descartar</button>`, 
                r.insertBefore(a, r.firstChild), a.querySelector("button").onclick = () => {
                    o.v.forEach(n => {
                        const o = n.id && t.querySelector("#" + CSS.escape(n.id)) || e[n.i];
                        o && ("checkbox" === n.t || "radio" === n.t ? o.checked = !!n.v : o.value = n.v, 
                        o.dispatchEvent(new Event("input", {
                            bubbles: !0
                        })), o.dispatchEvent(new Event("change", {
                            bubbles: !0
                        })));
                    }), t.__nxSujo = !0, a.remove();
                }, a.querySelector(".s").onclick = () => {
                    _(t), a.remove();
                };
            }(t), function r(t) {
                const e = t.querySelector(l);
                if (!e || e.querySelector(".nx-et")) return;
                const r = [ ...e.querySelectorAll("h3,h4,legend,.sec-t,.fs-t") ].filter(t => null !== t.offsetParent && t.textContent.trim().length > 1 && !t.closest(".nx-ban,table,.nxd"));
                if (r.length < 3 || e.scrollHeight < 1.5 * e.clientHeight) return;
                const a = n.createElement("div");
                a.className = "nx-et", a.style.background = getComputedStyle(t).backgroundColor || "#fff", 
                a.innerHTML = r.slice(0, 8).map((t, e) => `<button type="button" data-i="${e}">${e + 1} ${o(t.textContent.trim().slice(0, 22))}</button>`).join("") + "<i></i>", 
                e.insertBefore(a, e.firstChild);
                const i = a.querySelector("i");
                a.querySelectorAll("button").forEach(t => t.onclick = () => {
                    const n = r[+t.dataset.i];
                    e.scrollTo({
                        top: n.offsetTop - a.offsetHeight - 6,
                        behavior: "smooth"
                    });
                });
                const s = () => {
                    const t = e.scrollTop + a.offsetHeight + 12;
                    let n = 0;
                    r.forEach((e, o) => {
                        e.offsetTop <= t && (n = o);
                    }), a.querySelectorAll("button").forEach((t, e) => t.classList.toggle("on", e === n)), 
                    i.style.width = Math.min(100, Math.round(e.scrollTop / Math.max(1, e.scrollHeight - e.clientHeight) * 100)) + "%";
                };
                e.addEventListener("scroll", s, {
                    passive: !0
                }), s();
            }(t));
        }, 120);
    }
    async function D(n) {
        if (n.__nxSujo) {
            if (!await e.nxConfirm("Você preencheu dados neste formulário. Se fechar agora, o que foi digitado não será salvo.", {
                titulo: "Descartar o que você preencheu?",
                sim: "Descartar",
                nao: "Continuar preenchendo",
                perigo: !0
            })) return;
            _(n);
        }
        n.__nxSujo = !1, n.__nxUsuario = !0, t.fechar();
    }
    if (n.addEventListener("mousedown", t => {
        const e = h();
        e && t.target === e.closest(i) && t.isTrusted && (t.preventDefault(), t.stopImmediatePropagation());
    }, !0), n.addEventListener("click", n => {
        const o = h();
        if (!o || e.__nxDlg && e.__nxDlg.contains(n.target)) return;
        const r = o.closest(i);
        if ((n.target === r || n.target.closest(t.x) && o.contains(n.target.closest(t.x))) && n.isTrusted) return n.preventDefault(), 
        n.stopImmediatePropagation(), void D(o);
        const a = n.target.closest(c + " button, " + c + " .btn");
        if (a && o.contains(a) && !a.matches(t.x) && !a.matches(".sec,.ghost,.cl,.nao") && !a.disabled) {
            if (a.__nxAte && a.__nxAte > Date.now()) return n.preventDefault(), void n.stopImmediatePropagation();
            a.__nxAte = Date.now() + 2e3, setTimeout(() => {
                a.isConnected && !a.disabled && (a.classList.add("nx-busy"), a.__nxTm = setTimeout(() => {
                    a.classList.remove("nx-busy");
                }, 1750));
            }, 250);
        }
    }, !0), e.addEventListener("keydown", o => {
        if (e.__nxDlg) return;
        const r = h();
        if (r) {
            if ("Escape" === o.key) return o.preventDefault(), o.stopImmediatePropagation(), 
            void D(r);
            if ("Enter" !== o.key || o.shiftKey || o.ctrlKey || o.altKey || o.metaKey) {
                if ("Tab" === o.key) {
                    const t = [ ...r.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])') ].filter(t => !t.disabled && null !== t.offsetParent);
                    if (!t.length) return;
                    const e = t.indexOf(n.activeElement);
                    (e < 0 || o.shiftKey && 0 === e || !o.shiftKey && e === t.length - 1) && (o.preventDefault(), 
                    t[o.shiftKey ? e <= 0 ? t.length - 1 : e - 1 : e === t.length - 1 || e < 0 ? 0 : e + 1].focus());
                }
            } else {
                const e = o.target;
                if (!r.contains(e) || "INPUT" !== e.tagName || [ "checkbox", "radio", "file", "button", "submit" ].includes(e.type) || e.closest("form")) return;
                const n = [ ...r.querySelectorAll(c + " button, " + c + " .btn") ].filter(e => !e.matches(t.x) && !e.matches(".sec,.ghost,.cl") && !e.disabled && null !== e.offsetParent);
                1 === n.length && (o.preventDefault(), n[0].click());
            }
        }
    }, !0), t.toastFn && "function" == typeof e[t.toastFn]) {
        const o = e[t.toastFn];
        e[t.toastFn] = function(t, e) {
            const r = o.apply(this, arguments);
            try {
                e && function a(t) {
                    const e = h();
                    if (!e || !t) return;
                    e.querySelectorAll(c + " .nx-busy").forEach(t => {
                        t.classList.remove("nx-busy"), t.__nxAte = 0;
                    });
                    const o = e.querySelector(l) || e, r = t.toLowerCase();
                    let a = null;
                    for (const t of o.querySelectorAll("label")) {
                        const e = t.textContent.replace(/\(.*?\)|[*:]/g, "").trim().toLowerCase();
                        if (e.length < 3 || e.length > 40) continue;
                        const n = e.split(/\s+/).filter(t => t.length > 3);
                        if (r.includes(e) || n.length && n.every(t => r.includes(t))) {
                            const e = t.htmlFor ? o.querySelector("#" + CSS.escape(t.htmlFor)) : t.querySelector("input,select,textarea");
                            if (e && null !== e.offsetParent) {
                                a = e;
                                break;
                            }
                        }
                    }
                    if (o.querySelectorAll(".nx-ban.err").forEach(t => t.remove()), a) {
                        a.classList.add("nx-erro");
                        const e = a.parentNode.querySelector(".nx-erro-msg");
                        e && e.remove();
                        const o = n.createElement("div");
                        o.className = "nx-erro-msg", o.textContent = t, a.insertAdjacentElement("afterend", o), 
                        a.scrollIntoView({
                            block: "center",
                            behavior: "smooth"
                        }), setTimeout(() => {
                            try {
                                a.focus();
                            } catch (t) {
                                self.__eng && __eng(t);
                            }
                        }, 250);
                    } else {
                        const e = n.createElement("div");
                        e.className = "nx-ban err", e.setAttribute("role", "alert"), e.textContent = t, 
                        o.insertBefore(e, o.firstChild), o.scrollTo({
                            top: 0,
                            behavior: "smooth"
                        });
                    }
                }(String(t || ""));
            } catch (t) {
                self.__eng && __eng(t);
            }
            return r;
        };
    }
    if (t.abrirFn && "function" == typeof e[t.abrirFn]) {
        const n = e[t.abrirFn];
        e[t.abrirFn] = function() {
            const e = h(), o = e && (e.querySelector(l) || e), r = g;
            if (e && o && r.el && o.contains(r.el) && Date.now() - r.t < 1500 && w(e).length >= 2) {
                const n = e.closest(i) || e;
                v.push({
                    ov: n,
                    onClose: t.estado ? t.estado.ler() : null,
                    foco: b
                }), S.appendChild(n);
            }
            return n.apply(this, arguments);
        };
    }
    let F = null;
    const q = new MutationObserver(() => {
        const o = m();
        if (!o) return;
        const r = o.querySelector(s);
        if (r) return !y || y === r || y.isConnected || y.__nxUsuario || S.contains(y) || _(y), 
        r.__nxOk || (y || (F = b), C(r)), y = r, void n.documentElement.classList.add("nx-trava");
        if (y) {
            const t = y;
            y = null, t.__nxUsuario || _(t);
        }
        if (v.length && !o.children.length) {
            const e = v.pop();
            o.appendChild(e.ov), t.estado && t.estado.voltar(e.onClose);
            const n = o.querySelector(s);
            return y = n, void setTimeout(() => {
                const t = n && w(n)[0];
                t && t.focus();
            }, 30);
        }
        n.documentElement.classList.remove("nx-trava");
        const a = F;
        F = null, a && a.isConnected && !e.__nxDlg && setTimeout(() => {
            try {
                a.focus({
                    preventScroll: !0
                });
            } catch (t) {
                self.__eng && __eng(t);
            }
        }, 20);
    }), L = () => {
        const t = m();
        t ? q.observe(t, {
            childList: !0
        }) : setTimeout(L, 500);
    };
    L();
}

nxModalKit({
    sistema: "rh",
    root: "#modal-root",
    ov: "#modal-root .ov",
    box: "#modal-root .modal",
    body: "#modal-root .modal-b",
    foot: "#modal-root .modal-f",
    head: "#modal-root .modal-h",
    x: "[data-close]",
    fechar: () => closeModal(),
    toastFn: "toast",
    abrirFn: "modal",
    estado: {
        ler: () => _onClose,
        voltar: t => {
            _onClose = t;
        }
    }
});
