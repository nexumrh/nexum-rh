!function() {
    const t = {
        base: "",
        nova: !1,
        ult: Date.now()
    }, e = () => {
        try {
            if ("undefined" != typeof S && S && S.user) return !0;
        } catch (t) {
            self.__eng && __eng(t);
        }
        try {
            if ("undefined" != typeof P && P && P.c) return !0;
        } catch (t) {
            self.__eng && __eng(t);
        }
        return !1;
    }, n = () => {
        const e = document.activeElement;
        if (e && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && "checkbox" !== e.type) return !0;
        const n = document.getElementById("modal-root");
        return !(!n || !n.innerHTML.trim()) || (!![ ...document.querySelectorAll("video") ].some(t => !t.paused || t.srcObject) || Date.now() - t.ult < 6e4);
    };
    [ "keydown", "pointerdown", "input" ].forEach(e => document.addEventListener(e, () => {
        t.ult = Date.now();
    }, !0));
    const o = () => {
        try {
            sessionStorage.setItem("nx:atualizou", String(Date.now()));
        } catch (t) {
            self.__eng && __eng(t);
        }
        location.reload();
    };
    function a() {
        if (document.getElementById("nv56")) return;
        const t = document.getElementById("nv36");
        t && t.remove(), document.body.insertAdjacentHTML("beforeend", '<div id="nv56" role="status" style="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:3001;background:#0A1733;color:#fff;border-radius:999px;padding:10px 12px 10px 18px;display:flex;gap:12px;align-items:center;box-shadow:0 14px 40px rgba(10,23,51,.35);font:600 14px Inter,system-ui,sans-serif;max-width:calc(100% - 24px)"><span>Saiu uma versão nova do NEXUM. Ela entra sozinha em instantes.</span><button type="button" style="border:0;border-radius:999px;background:#fff;color:#0A1733;font-weight:700;padding:8px 14px;cursor:pointer">Atualizar agora</button></div>'), 
        document.querySelector("#nv56 button").onclick = o;
    }
    async function r() {
        try {
            const n = await fetch(location.pathname + "?nxv=" + Date.now(), {
                cache: "no-store"
            });
            if (!n.ok) return;
            const r = await (async t => {
                try {
                    const e = await crypto.subtle.digest("SHA-1", (new TextEncoder).encode(t));
                    return [ ...new Uint8Array(e) ].slice(0, 8).map(t => t.toString(16).padStart(2, "0")).join("");
                } catch (e) {
                    return String(t.length);
                }
            })(await n.text());
            if (!t.base) return void (t.base = r);
            if (r === t.base) return;
            if (t.nova = !0, !e()) return o();
            a();
        } catch (t) {
            self.__eng && __eng(t);
        }
    }
    setTimeout(r, 4e3), setInterval(r, 3e5), document.addEventListener("visibilitychange", () => {
        if ("visible" === document.visibilityState) {
            if (t.nova && !n()) return o();
            r();
        }
    }), setInterval(() => {
        !t.nova || e() && n() || o();
    }, 2e4);
    try {
        "serviceWorker" in navigator && navigator.serviceWorker.addEventListener("message", n => {
            "nexum-nova-versao" === n.data && (t.nova = !0, e() ? a() : o());
        });
    } catch (t) {
        self.__eng && __eng(t);
    }
    try {
        const t = +sessionStorage.getItem("nx:atualizou");
        t && Date.now() - t < 3e4 && (sessionStorage.removeItem("nx:atualizou"), setTimeout(() => {
            try {
                toast("Sistema atualizado para a versão mais nova.");
            } catch (t) {
                self.__eng && __eng(t);
            }
        }, 2500));
    } catch (t) {
        self.__eng && __eng(t);
    }
}();
