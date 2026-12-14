const R36 = {
    snap: {}
}, r36Svg = t => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t}</svg>`, R36_IC = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    add: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    alerta: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    dinheiro: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    ia: '<path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    check: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    envio: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    exame: '<path d="M9 2v6l-5 9a3 3 0 0 0 2.6 4.5h10.8A3 3 0 0 0 20 17l-5-9V2"/><path d="M8 2h8M7 15h10"/>',
    folha: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h8"/>',
    sino: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    estrela: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'
};

!function() {
    const t = document.createElement("style");
    t.textContent = "\n/* acabamento geral */\n.panel{border-radius:14px;box-shadow:0 1px 2px rgba(16,24,40,.04)}\n.kpis{border-radius:14px}\ntbody tr{transition:background .12s}tbody tr:hover>td{background:var(--hover)}\n@keyframes v36in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n#view.v36{animation:v36in .22s ease-out}\n@media (prefers-reduced-motion:reduce){#view.v36{animation:none}}\n.panel.empty{padding-top:84px;position:relative}\n.panel.empty::before{content:\"\";position:absolute;left:50%;top:22px;width:52px;height:52px;margin-left:-26px;border-radius:16px;background:var(--pri-s) url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231A5CFF' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 7l9-4 9 4-9 4z'/%3E%3Cpath d='M3 7v10l9 4 9-4V7'/%3E%3Cpath d='M12 11v10'/%3E%3C/svg%3E\") center/26px no-repeat}\n/* topo */\nheader.top{gap:10px}\nheader.top .busca{flex:1;max-width:460px}header.top .busca .inp{width:100%;border-radius:999px;padding-left:38px;background:var(--soft) url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23696784' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m21 21-4.3-4.3'/%3E%3C/svg%3E\") 13px center/17px no-repeat}\nheader.top .tb36-ic{width:40px;height:40px;padding:0;display:inline-flex;align-items:center;justify-content:center;position:relative;border-radius:12px}\nheader.top .tb36-ic .bdg{position:absolute;top:-4px;right:-4px;margin:0}\n.tb36-w{position:relative}\n.tb36-av{width:40px;height:40px;border-radius:50%;border:0;background:linear-gradient(135deg,#1A5CFF,#0B2E8A);color:#fff;font-weight:700;cursor:pointer;position:relative;font-size:14px;letter-spacing:.02em}\n.tb36-av .tb36-dot{position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;border:2px solid var(--card);background:#20B26B}.tb36-av.off .tb36-dot{background:#D93025}\n.tb36-m{position:absolute;right:0;top:48px;width:290px;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 50px rgba(10,23,51,.18);padding:8px;z-index:60;display:none}\n.tb36-m.on{display:block}\n.tb36-h{padding:10px 10px 12px;border-bottom:1px solid var(--line2);margin-bottom:6px;display:flex;flex-direction:column;gap:2px}.tb36-h b{font-size:15px}.tb36-h>span{font-size:12.5px;color:var(--mut)}\n.tb36-h .pill{align-self:flex-start;margin-top:6px}\n.tb36-m .tb36-it,.tb36-m .tb{display:flex!important;width:100%;align-items:center;gap:10px;border:0;background:none;border-radius:10px;padding:10px 12px;min-height:0;text-align:left;font-weight:500;cursor:pointer;color:var(--txt);height:auto}\n.tb36-m .hidden{display:none!important}\n.tb36-m .tb36-it:hover,.tb36-m .tb:hover{background:var(--hover)}\n.tb36-m #b-busca::after{content:\"Ctrl + K\";margin-left:auto;font-size:12px;color:var(--mut);border:1px solid var(--line);border-radius:6px;padding:1px 6px}\n.tb36-m #b-tema{font-size:15px}.tb36-m #b-tema::after{content:\"Modo claro ou escuro\";font-size:14px}\n.tb36-m #b-st::before{content:\"Situação da conta:\";font-weight:500;letter-spacing:0;color:var(--txt)}\n.tb36-m #b-st{letter-spacing:.04em}\n#tb36-sair{color:var(--bad)!important;border-top:1px solid var(--line2)!important;border-radius:0 0 10px 10px!important;margin-top:4px}\n#t-salvo{font-size:12.5px;color:var(--ok);font-weight:600;opacity:0;transition:opacity .3s;white-space:nowrap}#t-salvo.on{opacity:1}\n/* painel */\n.kpi{position:relative}\n.k36-ic{width:38px;height:38px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:10px}\n.k36-ic.c1{background:#E8F0FF;color:#1A5CFF}.k36-ic.c2{background:#E3F4EC;color:#0E8A5F}.k36-ic.c3{background:#FBF1DF;color:#A86A12}.k36-ic.c4{background:#F1E8FF;color:#7A3FE0}\nhtml[data-theme=\"dark\"] .k36-ic{background:var(--pri-s)!important}\n.k36-t{display:block;font-size:12.5px;margin-top:4px;font-weight:600;color:var(--mut)}.k36-t.up{color:var(--ok)}.k36-t.down{color:var(--bad)}\n.k36-sp{position:absolute;right:16px;top:20px;opacity:.9}\n.qa36 .row{align-items:stretch!important;display:grid!important;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px!important}\n.qa36 .row>b{grid-column:1/-1;font-size:15px}\n.qa36 .row .btn{flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:10px;min-height:92px;padding:14px;border-radius:14px;background:var(--card)!important;color:var(--txt)!important;border:1px solid var(--line)!important;white-space:normal;text-align:left;font-weight:600;transition:transform .12s,box-shadow .12s,border-color .12s}\n.qa36 .row .btn:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(16,24,40,.08);border-color:var(--pri)!important}\n.qa36 .row .btn .q36-i{width:34px;height:34px;border-radius:10px;background:var(--pri-s);color:var(--pri);display:inline-flex;align-items:center;justify-content:center}\n/* folha em passos */\n.fp36{display:flex;gap:0;margin:0 0 16px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:6px;overflow-x:auto}\n.fp36 button{flex:1;min-width:150px;display:flex;align-items:center;gap:10px;border:0;background:none;border-radius:10px;padding:10px 12px;cursor:pointer;text-align:left;color:var(--mut);font-weight:600;position:relative}\n.fp36 button:hover{background:var(--hover)}\n.fp36 button i{flex:none;width:28px;height:28px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:13px;font-weight:800;border:2px solid var(--line);background:var(--card)}\n.fp36 button small{display:block;font-weight:500;font-size:12px;color:var(--mut)}\n.fp36 button.ok{color:var(--txt)}.fp36 button.ok i{background:var(--ok);border-color:var(--ok);color:#fff}\n.fp36 button.at{color:var(--pri);background:var(--pri-s)}.fp36 button.at i{border-color:var(--pri);color:var(--pri)}\n.ma36{position:relative}.ma36 .ma36-m{position:absolute;right:0;top:44px;z-index:50;min-width:230px;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 14px 40px rgba(10,23,51,.16);padding:6px;display:none}\n.ma36.on .ma36-m{display:block}.ma36-m .btn{display:flex;width:100%;justify-content:flex-start;background:none!important;color:var(--txt)!important;border:0!important;border-radius:8px;margin:0}\n.ma36-m .btn:hover{background:var(--hover)!important}\n/* configurações */\n.cfg36{display:grid;grid-template-columns:230px 1fr;gap:24px;align-items:start}\n.cfg36>.c36-l{position:sticky;top:0;display:flex;flex-direction:column;gap:10px}\n.cfg36 .tabs{flex-direction:column;border:0;margin:0;gap:2px;overflow:visible}\n.cfg36 .tabs button{border:0;border-radius:10px;margin:0;text-align:left;padding:10px 12px}\n.cfg36 .tabs button.on{background:var(--pri-s);color:var(--pri)}\n.c36-r{position:relative}.c36-res{position:absolute;left:0;right:0;top:44px;z-index:20;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 14px 40px rgba(10,23,51,.14);max-height:320px;overflow:auto;display:none}\n.c36-res.on{display:block}.c36-res button{display:block;width:100%;text-align:left;border:0;background:none;padding:9px 12px;cursor:pointer}.c36-res button:hover{background:var(--hover)}.c36-res small{display:block;color:var(--mut)}\n.c36-luz{outline:3px solid #F2A65A;outline-offset:4px;border-radius:10px;transition:outline-color 1s}\n@media (max-width:900px){.cfg36{grid-template-columns:1fr}.cfg36 .tabs{flex-direction:row;overflow-x:auto}}\n/* menu lateral recolhível e favoritos */\n.side .m36-t{margin-left:auto;width:30px;height:30px;border-radius:8px;border:0;background:rgba(255,255,255,.08);color:#fff;cursor:pointer;flex:none}\n.side .nav button[data-v]{position:relative}\n.side .nav button[data-v] .f36{margin-left:auto;opacity:0;color:rgba(255,255,255,.55);border:0;background:none;cursor:pointer;padding:0 2px;font-size:14px;line-height:1}\n.side .nav button[data-v]:hover .f36,.side .nav button[data-v] .f36.on{opacity:1}.side .nav .f36.on{color:#FFC94D}\n.fav36-t{font-size:11px;font-weight:700;letter-spacing:.08em;color:rgba(255,255,255,.45);padding:12px 12px 6px}\n@media (min-width:901px){.app.mini36{grid-template-columns:76px 1fr}.app.mini36 .side{padding:20px 10px}\n .app.mini36 .side .brand .marca,.app.mini36 .side .brand-sub,.app.mini36 .side .nav button span:not(.bdg),.app.mini36 .side .nav-g span,.app.mini36 .side .side-foot .who,.app.mini36 .side .side-foot .role,.app.mini36 .fav36-t,.app.mini36 .f36{display:none!important}\n .app.mini36 .side .nav button{justify-content:center;padding:10px}.app.mini36 .side .nav-g{justify-content:center}.app.mini36 .side .brand{justify-content:center}.app.mini36 .side .m36-t{margin:0}}\n@media (max-width:900px){.side .m36-t{display:none}}\n/* férias: sugestão */\n.fs36{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 12px}.fs36 button{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:6px 12px;cursor:pointer;font-size:13px}.fs36 button:hover{border-color:var(--pri);color:var(--pri)}\n", 
    document.head.appendChild(t);
}();

const TB36_MENU = [ "b-busca", "b-st", "b-inst", "b-tema", "b-portal" ];

function tb36Montar() {
    const t = document.querySelector("header.top");
    if (!t || !S.user) return;
    if (!$("#tb36-av", t)) {
        const e = (String(S.user.nome || "U").replace(/\(.*?\)/g, " ").match(/\p{L}+/gu) || [ "U" ]).slice(0, 2).map(t => t[0]).join("").toUpperCase();
        t.insertAdjacentHTML("beforeend", `<div class="tb36-w"><button class="tb36-av" id="tb36-av" aria-haspopup="true" aria-expanded="false" title="Sua conta e opções">${esc(e)}<i class="tb36-dot"></i></button>\n      <div class="tb36-m" id="tb36-m" role="menu"><div class="tb36-h"><b>${esc(S.user.nome || "")}</b><span>${esc("undefined" != typeof ROLES && ROLES[S.user.role] || "")} · ${esc(S.tenant.nome || "")}</span></div><div id="tb36-l"></div><button class="tb36-it" id="tb36-sair" type="button">Sair</button></div></div>`);
        const a = $("#tb36-av", t), o = $("#tb36-m", t);
        if (a.onclick = t => {
            t.stopPropagation();
            const e = !o.classList.contains("on");
            o.classList.toggle("on", e), a.setAttribute("aria-expanded", e);
        }, o.addEventListener("click", t => {
            t.target.closest("button") && setTimeout(() => o.classList.remove("on"), 60);
        }), $("#tb36-sair", t).onclick = () => {
            const t = $("#b-sair");
            t && t.click();
        }, !$("#t-salvo", t)) {
            const e = $("#t-view", t);
            e && e.insertAdjacentHTML("afterend", '<span id="t-salvo" aria-live="polite"></span>');
        }
    }
    const e = $("#tb36-l", t);
    TB36_MENU.forEach(a => {
        const o = document.getElementById(a);
        o && o.parentElement === t && (o.classList.add("tb36-it"), e.appendChild(o));
    }), [ ...t.children ].forEach(e => {
        e.classList && e.classList.contains("pill") && !e.closest(".tb36-m") && $(".tb36-h", t).appendChild(e);
    });
    const a = $("#b-aten", t);
    if (a && !a.dataset.i36) {
        a.dataset.i36 = "1";
        const t = a.querySelector(".bdg");
        a.innerHTML = r36Svg(R36_IC.alerta), t && a.appendChild(t), a.classList.add("tb36-ic"), 
        a.title = "Atenção: prazos e pendências", a.setAttribute("aria-label", "Atenção: prazos e pendências");
    }
    [ "b-voz", "b-notif" ].forEach(e => {
        const a = document.getElementById(e);
        a && a.parentElement === t && a.classList.add("tb36-ic");
    });
    const o = $("#q-glob", t);
    o && !o.dataset.i36 && (o.dataset.i36 = "1", o.placeholder = "Buscar pessoas e telas…");
    const n = document.getElementById("b-st"), r = $("#tb36-av", t);
    n && r && r.classList.toggle("off", /st-off/.test(n.className));
}

function tb36Ligar() {
    try {
        tb36Montar(), m36Montar();
        const t = document.querySelector("header.top");
        t && !t.dataset.o36 && (t.dataset.o36 = "1", new MutationObserver(() => tb36Montar()).observe(t, {
            childList: !0
        }));
    } catch (t) {
        console.warn(t);
    }
}

document.addEventListener("click", t => {
    const e = document.getElementById("tb36-m");
    e && e.classList.contains("on") && !t.target.closest(".tb36-w") && e.classList.remove("on");
}), document.addEventListener("keydown", t => {
    if ("Escape" === t.key) {
        const t = document.getElementById("tb36-m");
        t && t.classList.remove("on");
    }
});

{
    const t = renderApp;
    renderApp = function() {
        const e = t.apply(this, arguments);
        return tb36Ligar(), e;
    };
}

setTimeout(tb36Ligar, 0), setTimeout(tb36Ligar, 800), new MutationObserver(() => {
    document.querySelector("header.top") && S.user && !document.getElementById("tb36-av") && tb36Ligar();
}).observe(document.body, {
    childList: !0
});

const R36_CAMPOS = {
    cargo: "cargo",
    salario: "salario",
    escalaId: "escala",
    loja: "loja",
    status: "status",
    tipo: "contrato",
    depto: "setor"
};

function r36Snap() {
    try {
        R36.snap = {}, (S.data.colab || []).forEach(t => {
            R36.snap[t.id] = Object.fromEntries(Object.keys(R36_CAMPOS).map(e => [ e, t[e] ?? "" ]));
        });
    } catch (t) {
        self.__eng && __eng(t);
    }
}

function r36Nome(t, e) {
    try {
        if ("escalaId" === t) {
            const t = listaEscalas(S.data.config).find(t => t.id === e);
            return t ? t.nome : e;
        }
        if ("loja" === t) return ((S.data.config.lojas || []).find(t => t.id === e) || {}).nome || e;
        if ("tipo" === t) return "undefined" != typeof TIPOS_CONTRATO && TIPOS_CONTRATO[e] || e;
    } catch (t) {
        self.__eng && __eng(t);
    }
    return e;
}

{
    const t = save;
    save = function(e) {
        try {
            "colab" === e && S.user && Object.keys(R36.snap).length && (S.data.colab || []).forEach(t => {
                const e = R36.snap[t.id];
                e && Object.entries(R36_CAMPOS).forEach(([a, o]) => {
                    const n = t[a] ?? "";
                    if (String(e[a]) === String(n)) return;
                    const r = (t.historico || []).slice(-1)[0];
                    r && r.tipo === o && String(r.para) === String("salario" === a ? n : r36Nome(a, n)) && Date.now() - Date.parse(r.em || 0) < 6e4 || (t.historico = [ ...t.historico || [], {
                        tipo: o,
                        de: "salario" === a ? e[a] : r36Nome(a, e[a]),
                        para: "salario" === a ? n : r36Nome(a, n),
                        motivo: "",
                        data: iso(hoje()),
                        por: S.user.nome || "",
                        em: (new Date).toISOString(),
                        auto: !0
                    } ].slice(-80));
                });
            });
        } catch (t) {
            console.warn("hist", t);
        }
        const a = t.apply(this, arguments);
        try {
            "colab" === e && r36Snap();
            const t = document.getElementById("t-salvo");
            t && ![ "audit", "logins", "acessos" ].includes(e) && (t.textContent = `Salvo às ${(new Date).toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit"
            })} ✓`, t.classList.add("on"), clearTimeout(R36.ts), R36.ts = setTimeout(() => t.classList.remove("on"), 2600));
        } catch (t) {
            self.__eng && __eng(t);
        }
        return a;
    };
}

function r36Tabelas(t) {
    $$("table", t).forEach(t => {
        if (t.dataset.t36) return;
        const e = [ ...t.querySelectorAll("tbody tr") ];
        if (e.length < 3) return;
        t.dataset.t36 = "1";
        [ ...t.querySelectorAll("thead th") ].forEach((t, a) => {
            if (!t.textContent.trim()) return;
            e.every(t => {
                const e = t.children[a];
                return !e || !e.querySelector("input,select,button,a,svg,img,.pill") && [ "", "—", "-" ].includes(e.textContent.trim());
            }) && (t.style.display = "none", e.forEach(t => {
                t.children[a] && (t.children[a].style.display = "none");
            }));
        });
    });
}

setTimeout(r36Snap, 1500), setInterval(() => {
    Object.keys(R36.snap).length || r36Snap();
}, 5e3);

{
    const t = go;
    go = function(e) {
        const a = t.apply(this, arguments);
        try {
            const t = document.getElementById("view");
            t && (t.classList.remove("v36"), t.offsetWidth, t.classList.add("v36"), setTimeout(() => {
                try {
                    r36Tabelas(t);
                } catch (t) {
                    self.__eng && __eng(t);
                }
            }, 0));
        } catch (t) {
            self.__eng && __eng(t);
        }
        return a;
    };
}

{
    const t = vColab;
    vColab = function(e) {
        const a = t.apply(this, arguments);
        try {
            const t = $$("tbody small", e).filter(t => /^cadastro \d+%/.test(t.textContent.trim()));
            if (!t.length || $("#ci36", e)) return a;
            t.forEach(t => t.style.display = "none");
            const o = e.querySelector(".tbl-wrap") || e.querySelector("table");
            o && o.insertAdjacentHTML("beforebegin", `<div class="banner" id="ci36" style="border-radius:12px;margin:0 0 12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">${r36Svg(R36_IC.doc)}<span style="flex:1"><b>${t.length} cadastro${t.length > 1 ? "s" : ""} incompleto${t.length > 1 ? "s" : ""}.</b> Abra cada funcionário para completar os dados que faltam (eles aparecem em laranja na ficha).</span></div>`);
        } catch (t) {
            self.__eng && __eng(t);
        }
        return a;
    };
}

function r36Ativos(t) {
    const e = iso(t);
    return (S.data.colab || []).filter(t => "pj" !== t.tipo && t.admissao && t.admissao < e && !("desligado" === t.status && t.desligamento && t.desligamento < e) && !("desligado" === t.status && !t.desligamento) && "admissao" !== t.status);
}

function r36Spark(t) {
    const e = Math.max(...t), a = Math.min(...t), o = 86 / (t.length - 1), n = t => 27 - (e === a ? 12 : (t - a) / (e - a) * 24);
    return `<svg class="k36-sp" width="86" height="30" viewBox="0 0 86 30" aria-hidden="true"><polyline points="${t.map((t, e) => `${(e * o).toFixed(1)},${n(t).toFixed(1)}`).join(" ")}" fill="none" stroke="#1A5CFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${((t.length - 1) * o).toFixed(1)}" cy="${n(t[t.length - 1]).toFixed(1)}" r="3" fill="#1A5CFF"/></svg>`;
}

function r36Painel(t) {
    const e = t.querySelector(".kpis");
    if (!e || e.dataset.k36) return;
    e.dataset.k36 = "1";
    const a = [ ...e.querySelectorAll(".kpi") ];
    if (a.length < 4) return;
    const o = hoje(), n = new Date(o.getFullYear(), o.getMonth(), 1), r = ativos().filter(t => "pj" !== t.tipo), i = r36Ativos(n), s = iso(addM(n, -1)).slice(0, 7), c = iso(o).slice(0, 7), l = (S.data.colab || []).filter(t => (t.admissao || "").startsWith(c)).length, d = (S.data.colab || []).filter(t => (t.admissao || "").startsWith(s)).length, p = [ 5, 4, 3, 2, 1, 0 ].map(t => t ? r36Ativos(addM(n, 1 - t)).length : r.length), m = i.reduce((t, e) => t + num(e.salario), 0), u = r.reduce((t, e) => t + num(e.salario), 0), f = r.length - i.length, b = (t, e) => `<small class="k36-t ${e || ""}">${t}</small>`, h = `1º/${String(n.getMonth() + 1).padStart(2, "0")}`, g = [ [ "users", "c1" ], [ "add", "c2" ], [ "alerta", "c3" ], [ "dinheiro", "c4" ] ];
    a.forEach((t, e) => t.insertAdjacentHTML("afterbegin", `<i class="k36-ic ${g[e][1]}">${r36Svg(R36_IC[g[e][0]])}</i>`)), 
    a[0].insertAdjacentHTML("beforeend", b(f ? `${f > 0 ? "↑" : "↓"} ${Math.abs(f)} desde ${h}` : `igual a ${h}`, f > 0 ? "up" : f < 0 ? "down" : "") + (Math.max(...p) !== Math.min(...p) ? r36Spark(p) : "")), 
    a[1].insertAdjacentHTML("beforeend", b(d || l ? `${l >= d ? "↑" : "↓"} mês passado: ${d}` : "nenhuma no mês passado", ""));
    const v = ("function" == typeof alertasGerais ? alertasGerais() : []).filter(t => "bad" === t.cls).length;
    a[2].insertAdjacentHTML("beforeend", b(v ? `${v} já vencido${v > 1 ? "s" : ""}` : "nada vencido", v ? "down" : "up"));
    const x = u - m;
    a[3].insertAdjacentHTML("beforeend", b(Math.abs(x) >= 1 ? `${x > 0 ? "↑" : "↓"} ${brl(Math.abs(x))} desde ${h}` : `igual a ${h}`, ""));
}

const R36_QA = [ [ /análise/i, "ia" ], [ /fechamento/i, "check" ], [ /contrato/i, "doc" ], [ /documentos enviados/i, "envio" ], [ /exame/i, "exame" ], [ /folha/i, "folha" ], [ /cadastrar/i, "add" ], [ /simular/i, "calc" ] ];

function r36Atalhos(t) {
    const e = [ ...t.querySelectorAll("section.panel") ].find(t => {
        const e = t.querySelector(".row > b");
        return e && "Atalhos" === e.textContent.trim();
    });
    e && !e.classList.contains("qa36") && (e.classList.add("qa36"), e.querySelector(".row > b").textContent = "Ações rápidas", 
    $$(".row .btn", e).forEach(t => {
        const e = R36_QA.find(([e]) => e.test(t.textContent));
        t.classList.remove("sm"), t.insertAdjacentHTML("afterbegin", `<span class="q36-i">${r36Svg(R36_IC[e ? e[1] : "estrela"])}</span>`);
    }));
}

{
    const t = vDash;
    vDash = function(e) {
        const a = t.apply(this, arguments), o = () => {
            try {
                r36Painel(e), r36Atalhos(e);
            } catch (t) {
                console.warn(t);
            }
        };
        return o(), setTimeout(o, 300), a;
    };
}

function r36Passos(t, e) {
    const a = (S.data.folhas || []).find(t => !t.tipo && t.comp === e), o = $("#fo-body", t);
    if (!a || !(a.itens || []).length || !o || $("#fp36", t)) return;
    const n = (S.data.holerites || []).filter(t => t.comp === e), r = n.filter(t => t.pagoEm).length;
    let i = 0;
    try {
        i = n.filter(t => aceitePortal("holerite", e, t.colabId)).length;
    } catch (t) {
        self.__eng && __eng(t);
    }
    const s = [ [ "Importar o ponto", a.itens.some(t => t.ponto), a.itens.some(t => t.ponto) ? "horas do mês na folha" : "trazer extras e faltas", "#fo-pt" ], [ "Conferir e fechar", !!a.fechada, a.fechada ? "folha fechada" : "confere e fecha o mês", "#fo-fech" ], [ "Holerites no portal", !!a.fechada && n.length > 0, n.length ? `${n.length} publicado${n.length > 1 ? "s" : ""}` : "saem ao fechar", "#fo-port" ], [ "Pagamento", n.length > 0 && r === n.length, n.length ? `${r} de ${n.length} pagos` : "marcar como pago", "#fo-port" ], [ "Assinaturas", n.length > 0 && i === n.length, n.length ? `${i} de ${n.length} assinados` : "no portal", "#fo-port" ] ], c = s.findIndex(t => !t[1]);
    o.insertAdjacentHTML("beforebegin", `<nav class="fp36" id="fp36" aria-label="Passos da folha">${s.map((t, e) => `<button type="button" class="${t[1] ? "ok" : e === c ? "at" : ""}" data-fp="${e}"><i>${t[1] ? "✓" : e + 1}</i><span>${t[0]}<small>${t[2]}</small></span></button>`).join("")}</nav>`), 
    $$("[data-fp]", t).forEach(e => e.onclick = () => {
        const a = s[+e.dataset.fp], o = $(a[3], t) || ("#fo-pt" === a[3] ? $("#fo-pt2", t) : null);
        o ? o.click() : toast(a[1] ? "Este passo já está feito." : 0 == +e.dataset.fp ? "A folha está fechada: reabra para importar o ponto de novo." : "Faça os passos anteriores primeiro.");
    });
    const l = $("#fo-acts", t);
    if (!l || $(".ma36", l)) return;
    const d = [ "#fo-csv", "#fo-hol", "#fo-comp", "#fo-exc", "#fo-reab" ].map(t => $(t, l)).filter(Boolean);
    if (!d.length) return;
    l.insertAdjacentHTML("beforeend", '<div class="ma36"><button type="button" class="btn sec sm" id="ma36-b" aria-haspopup="true">Mais ações ▾</button><div class="ma36-m" role="menu"></div></div>');
    const p = $(".ma36-m", l);
    d.forEach(t => {
        t.classList.remove("sm"), p.appendChild(t);
    });
    const m = $(".ma36", l);
    $("#ma36-b", l).onclick = t => {
        t.stopPropagation(), m.classList.toggle("on");
    }, p.addEventListener("click", () => setTimeout(() => m.classList.remove("on"), 50));
}

document.addEventListener("click", t => {
    $$(".ma36.on").forEach(e => {
        e.contains(t.target) || e.classList.remove("on");
    });
});

{
    const t = vFolhaMensal;
    vFolhaMensal = function(e, a) {
        const o = t.apply(this, arguments);
        try {
            r36Passos(e, S.folhaComp);
        } catch (t) {
            console.warn(t);
        }
        return o;
    };
}

const R36_CFG_EXTRA = [ [ "QR da loja e totem que fala", "bio", "conf" ], [ "Reconhecimento facial, prova de vida e rigor", "bio", "conf" ], [ "Cerca da loja (geolocalização)", "bio", "geo" ], [ "Celulares aprovados para bater ponto", "bio", "aparelhos" ], [ "Escala de domingos e feriados", "escdom" ], [ "Lojas e cobertura mínima", "loja" ], [ "Modelos de documento (meus templates)", "docs" ], [ "Pesquisa de clima e termômetro do mês", "portal", "pesq" ], [ "Questionário comportamental", "comport" ] ];

async function r36IndiceCfg() {
    if (R36.idx) return R36.idx;
    const t = [ [ "empresa", "Empresa" ], [ "jornada", "Escalas e feriados" ], [ "integracao", "Integração" ], [ "usuarios", "Usuários" ], [ "contab", "Contabilidade" ], [ "tabelas", "Tabelas legais" ], [ "plano", "Plano" ], [ "integ", "Integrações" ], [ "dados", "Dados e backup" ], [ "audit", "Auditoria" ] ], e = [], a = document.createElement("div");
    a.style.cssText = "position:absolute;left:-99999px;top:0;width:900px", document.body.appendChild(a);
    for (const [o, n] of t) try {
        R36.indexando = !0, vConfig(a, o), await new Promise(t => setTimeout(t, 0)), $$("h2,h3,label,legend,.fld > span.lbl", a).forEach(t => {
            const a = t.textContent.replace(/\s+/g, " ").trim();
            a && a.length < 90 && e.push({
                t: a,
                aba: o,
                abaN: n
            });
        });
    } catch (t) {
        self.__eng && __eng(t);
    }
    return R36.indexando = !1, a.remove(), R36_CFG_EXTRA.forEach(([t, a, o]) => e.push({
        t: t,
        view: a,
        sub: o,
        abaN: "Outras telas"
    })), R36.idx = e, e;
}

function r36Achar(t, e) {
    const a = [ ...$$("h2,h3,label,legend", t) ].find(t => t.textContent.replace(/\s+/g, " ").trim() === e);
    if (!a) return;
    const o = a.closest("section,fieldset,.fld") || a;
    o.scrollIntoView({
        block: "center",
        behavior: "smooth"
    }), o.classList.add("c36-luz"), setTimeout(() => o.classList.remove("c36-luz"), 2400);
}

{
    const t = vConfig;
    vConfig = function(e, a) {
        const o = t.apply(this, arguments);
        try {
            if (R36.indexando) return o;
            const t = e.querySelector(":scope > .tabs"), a = e.querySelector(":scope > #cf");
            if (!t || !a || e.querySelector(":scope > .c36-l")) return o;
            e.classList.add("cfg36"), e._cfg36o || (e._cfg36o = new MutationObserver(() => {
                e.querySelector(":scope > .c36-l") || e.classList.remove("cfg36");
            }), e._cfg36o.observe(e, {
                childList: !0
            }));
            const n = document.createElement("div");
            n.className = "c36-l", n.innerHTML = '<div class="c36-r"><input class="inp" id="c36-q" placeholder="Buscar nas configurações…" aria-label="Buscar nas configurações" autocomplete="off"><div class="c36-res" id="c36-res" role="listbox"></div></div>', 
            e.insertBefore(n, t), n.appendChild(t);
            const r = $("#c36-q", n), i = $("#c36-res", n);
            r.oninput = async () => {
                const t = r.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
                if (t.length < 2) return void i.classList.remove("on");
                const a = await r36IndiceCfg(), o = t => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), n = a.filter(e => o(e.t).includes(t) || o(e.abaN).includes(t)).slice(0, 12);
                i.innerHTML = n.length ? n.map((t, e) => `<button type="button" data-r="${e}">${esc(t.t)}<small>${esc(t.abaN)}</small></button>`).join("") : '<p class="hint" style="margin:10px 12px">Nada encontrado.</p>', 
                i.classList.add("on"), $$("[data-r]", i).forEach(t => t.onclick = () => {
                    const a = n[+t.dataset.r];
                    if (i.classList.remove("on"), r.value = "", a.view) return "bio" === a.view && (S.bioAba = a.sub), 
                    "portal" === a.view && (S.portalAba = a.sub), void go(a.view);
                    vConfig(e, a.aba), setTimeout(() => r36Achar(e, a.t), 120);
                });
            }, r.onkeydown = t => {
                "Escape" === t.key && (i.classList.remove("on"), r.value = "");
            };
        } catch (t) {
            console.warn(t);
        }
        return o;
    };
}

const m36Chave = () => `nexum:fav36:${S.user && S.user.id || ""}`, m36Favs = () => {
    try {
        return JSON.parse(localStorage.getItem(m36Chave()) || "[]");
    } catch (t) {
        return [];
    }
};

function m36Montar() {
    const t = document.querySelector(".app"), e = document.getElementById("side"), a = document.getElementById("nav");
    if (!t || !e || !a) return;
    try {
        t.classList.toggle("mini36", "1" === localStorage.getItem("nexum:mini36"));
    } catch (t) {
        self.__eng && __eng(t);
    }
    const o = e.querySelector(".brand");
    o && !$(".m36-t", o) && (o.insertAdjacentHTML("beforeend", '<button class="m36-t" type="button" title="Recolher ou abrir o menu" aria-label="Recolher ou abrir o menu">«</button>'), 
    $(".m36-t", o).onclick = () => {
        const e = !t.classList.contains("mini36");
        t.classList.toggle("mini36", e);
        try {
            localStorage.setItem("nexum:mini36", e ? "1" : "0");
        } catch (t) {
            self.__eng && __eng(t);
        }
        $(".m36-t", o).textContent = e ? "»" : "«";
    }, $(".m36-t", o).textContent = t.classList.contains("mini36") ? "»" : "«"), $$("button[data-v]", a).forEach(t => {
        if (t.title || (t.title = (t.querySelector("span") || t).textContent.trim()), t.closest("#fav36") || $(".f36", t)) return;
        const e = document.createElement("span");
        e.className = "f36" + (m36Favs().includes(t.dataset.v) ? " on" : ""), e.setAttribute("role", "button"), 
        e.title = "Fixar nos favoritos", e.textContent = "★", e.onclick = e => {
            e.stopPropagation();
            const a = m36Favs(), o = t.dataset.v, n = a.includes(o) ? a.filter(t => t !== o) : [ ...a, o ].slice(-8);
            try {
                localStorage.setItem(m36Chave(), JSON.stringify(n));
            } catch (t) {
                self.__eng && __eng(t);
            }
            m36Favoritos(), $$(`.side .nav button[data-v="${o}"] .f36`).forEach(t => t.classList.toggle("on", n.includes(o)));
        }, t.appendChild(e);
    }), m36Favoritos();
}

function m36Favoritos() {
    const t = document.getElementById("nav");
    if (!t) return;
    let e = document.getElementById("fav36");
    const a = m36Favs().filter(e => t.querySelector(`button[data-v="${e}"]`));
    a.length ? (e || (e = document.createElement("div"), e.id = "fav36", t.prepend(e)), 
    e.innerHTML = '<div class="fav36-t">FAVORITOS</div>' + a.map(e => {
        const a = t.querySelector(`button[data-v="${e}"]:not(#fav36 button)`).cloneNode(!0);
        return a.querySelectorAll(".f36,.bdg").forEach(t => t.remove()), a.classList.toggle("on", S.view === e), 
        a.outerHTML;
    }).join(""), $$("button[data-v]", e).forEach(t => t.onclick = () => go(t.dataset.v))) : e && e.remove();
}

{
    const t = go;
    go = function(e) {
        const a = t.apply(this, arguments);
        try {
            const t = document.getElementById("fav36");
            t && $$("button[data-v]", t).forEach(t => t.classList.toggle("on", t.dataset.v === S.view));
        } catch (t) {
            self.__eng && __eng(t);
        }
        return a;
    };
}

function r36SugFerias(t, e) {
    const a = [], o = t.loja || "", n = ativos().filter(e => e.id !== t.id && (e.loja || "") === o), r = S.data.ferias || [], i = hoje(), s = (t, e, a) => r.some(o => o.colabId === a.id && pd(o.inicio) <= e && addD(pd(o.inicio), o.dias - 1) >= t);
    for (let o = 15; o <= 150 && a.length < 12; o += 1) {
        const r = addD(i, o);
        if (1 !== r.getDay()) continue;
        const c = addD(r, e - 1), l = n.filter(t => s(r, c, t)), d = l.filter(e => (e.cargo || "") === (t.cargo || "")).length;
        let p = 0;
        try {
            for (let t = 0; t < e; t++) feriado(iso(addD(r, t)), S.data.config) && p++;
        } catch (t) {
            self.__eng && __eng(t);
        }
        a.push({
            ini: r,
            fim: c,
            fora: l.length,
            mesmoCargo: d,
            feri: p,
            nota: 10 * d + 3 * l.length - p
        });
    }
    return a.sort((t, e) => t.nota - e.nota || t.ini - e.ini).slice(0, 3);
}

{
    const t = formFerias;
    formFerias = function(e) {
        const a = t.apply(this, arguments);
        try {
            setTimeout(() => {
                const t = document.querySelector("#modal-root .modal");
                if (!t || !$("#fe-c", t) || $("#fs36", t)) return;
                $(".grid", t).insertAdjacentHTML("afterend", '<div id="fs36"></div>');
                const e = () => {
                    const e = colabById($("#fe-c", t).value), a = Math.max(5, Math.min(30, +$("#fe-d", t).value || 30)), o = $("#fs36", t);
                    if (!e) return void (o.innerHTML = "");
                    const n = r36SugFerias(e, a);
                    o.innerHTML = `<p class="hint" style="margin:0 0 4px"><b>Melhores períodos</b> para ${esc(e.nome.split(" ")[0])}: sem deixar a loja descoberta nem cruzar com férias de quem tem o mesmo cargo.</p><div class="fs36">${n.map((t, e) => `<button type="button" data-fs="${iso(t.ini)}">${fd(iso(t.ini))} a ${fd(iso(t.fim))}${t.mesmoCargo ? ` · ${t.mesmoCargo} do mesmo cargo fora` : t.fora ? ` · ${t.fora} da loja fora` : " · ninguém da loja fora"}${t.feri ? ` · ${t.feri} feriado${t.feri > 1 ? "s" : ""}` : ""}</button>`).join("")}</div>`, 
                    $$("[data-fs]", o).forEach(e => e.onclick = () => {
                        const a = $("#fe-i", t);
                        a.value = e.dataset.fs, a.dispatchEvent(new Event("input", {
                            bubbles: !0
                        })), a.dispatchEvent(new Event("change", {
                            bubbles: !0
                        })), toast("Data de início preenchida.");
                    });
                };
                $("#fe-c", t).addEventListener("change", e), $("#fe-d", t).addEventListener("input", e), 
                e();
            }, 50);
        } catch (t) {
            console.warn(t);
        }
        return a;
    };
}

Object.assign(VARS_TPL, {
    loja: "Loja",
    escala: "Escala e horário",
    tipo_contrato: "Tipo de contrato",
    data_extenso: "Data por extenso",
    email: "E-mail",
    telefone: "Telefone"
});

{
    const t = preencherTpl;
    preencherTpl = function(e, a) {
        let o = String(e || "");
        try {
            const t = listaEscalas(S.data.config).find(t => t.id === a.escalaId) || listaEscalas(S.data.config)[0], e = {
                loja: ((S.data.config.lojas || []).find(t => t.id === a.loja) || {}).nome,
                escala: t ? `${t.nome}${"function" == typeof resumoEscala ? " (" + resumoEscala(t) + ")" : ""}` : "",
                tipo_contrato: "undefined" != typeof TIPOS_CONTRATO && TIPOS_CONTRATO[a.tipo] || a.tipo,
                data_extenso: (new Date).toLocaleDateString("pt-BR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }),
                email: a.email,
                telefone: a.telefone
            };
            o = o.replace(/\{\{\s*(loja|escala|tipo_contrato|data_extenso|email|telefone)\s*\}\}/g, (t, a) => null != e[a] && "" !== e[a] ? e[a] : "________");
        } catch (t) {
            self.__eng && __eng(t);
        }
        return t.call(this, o, a);
    };
}

{
    const t = vTpl;
    vTpl = function(e, a) {
        const o = t.apply(this, arguments);
        try {
            if ("meus" !== (a || S.tplAba) || !podeEditar()) return o;
            const t = $("#tp-n", e);
            t && !$("#tp36-dup", e) && t.insertAdjacentHTML("beforebegin", '<button class="btn sec" id="tp36-dup" style="margin-right:8px">Começar de um modelo pronto</button>');
            const n = $("#tp36-dup", e);
            n && (n.onclick = () => {
                const t = [ [ "Termo de uso do celular corporativo", "Eu, {{nome}}, CPF {{cpf}}, {{cargo}} na {{loja}}, recebi da empresa {{empresa}} o aparelho celular corporativo e me comprometo a usá-lo somente para o trabalho, zelar pela sua conservação e devolvê-lo ao fim do contrato.\n\n{{cidade}}, {{data_extenso}}." ], [ "Advertência por atraso", "Ao(À) colaborador(a) {{nome}}, CPF {{cpf}}, {{cargo}}.\n\nRegistramos, por meio desta, advertência pelos atrasos reiterados na jornada ({{escala}}), em desacordo com o regulamento interno. A reincidência poderá gerar penalidades mais graves, conforme a CLT.\n\n{{cidade}}, {{data_extenso}}." ], [ "Termo de entrega de uniforme", "Eu, {{nome}}, CPF {{cpf}}, recebi da {{empresa}} os uniformes descritos abaixo, comprometendo-me a usá-los durante o expediente e devolvê-los no desligamento.\n\nItens: ______________________\n\n{{cidade}}, {{data_extenso}}." ], [ "Declaração de vínculo", "Declaramos, para os devidos fins, que {{nome}}, CPF {{cpf}}, trabalha nesta empresa ({{empresa}}, CNPJ {{cnpj}}) desde {{admissao}}, no cargo de {{cargo}}, em contrato {{tipo_contrato}}, com salário de {{salario}}.\n\n{{cidade}}, {{data_extenso}}.\n\n{{responsavel}}" ] ];
                modal("Começar de um modelo pronto", `<p class="hint" style="margin-top:0">Escolha um modelo. Ele vira um template seu, que você pode editar à vontade.</p><ul class="list">${t.map((t, e) => `<li><div class="t"><div>${esc(t[0])}</div></div><button class="btn sm" data-tb="${e}">Usar</button></li>`).join("")}</ul>`, {
                    onMount: a => $$("[data-tb]", a).forEach(a => a.onclick = () => {
                        const o = t[+a.dataset.tb];
                        S.data.templates.push({
                            id: uid(),
                            titulo: o[0],
                            corpo: o[1],
                            categoria: "documento",
                            em: iso(hoje())
                        }), save("templates"), closeModal(), toast("Modelo criado. Clique em Editar para ajustar o texto."), 
                        vTpl(e, "meus");
                    })
                });
            });
        } catch (t) {
            console.warn(t);
        }
        return o;
    };
}

function r36Pendentes() {
    const t = [];
    (S.data.docs || []).filter(t => "pendente" === t.status).forEach(e => {
        const a = colabById(e.colabId);
        a && "desligado" !== a.status && t.push({
            c: a,
            t: e.titulo || "Documento",
            em: e.em || e.criadoEm || "",
            tipo: "doc"
        });
    });
    try {
        (S.data.holerites || []).forEach(e => {
            const a = colabById(e.colabId);
            a && "desligado" !== a.status && !aceitePortal("holerite", e.comp, e.colabId) && t.push({
                c: a,
                t: `Holerite de ${mesNome(e.comp)}`,
                em: e.em || e.publicadoEm || "",
                tipo: "hol"
            });
        });
    } catch (t) {
        self.__eng && __eng(t);
    }
    return t.map(t => ({
        ...t,
        dias: t.em ? Math.max(0, diffD(pd(String(t.em).slice(0, 10)), hoje())) : 0
    })).sort((t, e) => e.dias - t.dias);
}

async function r36Cobrar(t) {
    const e = [ ...new Set(t.map(t => t.c.id)) ];
    try {
        await pushEnviar({
            colabs: e
        }, "Você tem documentos para assinar", "Abra o portal e assine. Leva menos de 1 minuto.", PUSH_PORTAL, "assinar");
    } catch (t) {
        self.__eng && __eng(t);
    }
    try {
        S.data.config.assinCobradoEm = (new Date).toISOString(), save("config");
    } catch (t) {
        self.__eng && __eng(t);
    }
    return audit(`Cobrou a assinatura de ${e.length} funcionário(s)`), e.length;
}

new MutationObserver(() => {
    const t = document.getElementById("tp-x");
    if (!t || document.getElementById("tp36-pv")) return;
    const e = t.closest(".fld");
    if (!e) return;
    e.insertAdjacentHTML("afterend", `<div class="fld full" id="tp36-pv"><label for="tp36-c">Ver como fica com</label><select class="inp" id="tp36-c">${colabOpts ? colabOpts() : ""}</select><div id="tp36-o" style="white-space:pre-wrap;font-family:Georgia,serif;border:1px solid var(--line);border-radius:10px;padding:14px;margin-top:8px;max-height:240px;overflow:auto;background:var(--soft)"></div></div>`);
    const a = () => {
        const e = colabById($("#tp36-c").value);
        $("#tp36-o").textContent = e ? preencherTpl(t.value, e) : "";
    };
    $("#tp36-c").onchange = a, t.addEventListener("input", a), a();
}).observe(document.body, {
    childList: !0,
    subtree: !0
});

{
    const t = vTpl;
    vTpl = function(e, a) {
        const o = t.apply(this, arguments);
        try {
            if (!podeEditar() || $("#as36", e)) return o;
            const t = r36Pendentes();
            if (!t.length) return o;
            const a = new Set(t.map(t => t.c.id)).size, n = document.createElement("section");
            n.className = "panel", n.id = "as36", n.style.borderLeft = "4px solid #F2A65A", 
            n.innerHTML = `<div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Assinaturas pendentes</h2><p class="hint" style="margin:0">${t.length} documento(s) de ${a} pessoa(s) esperando assinatura. O sistema também cobra sozinho com 2, 5 e 7 dias.</p></div><button class="btn" id="as36-b">Cobrar todos agora</button></div>\n    <details style="margin-top:10px"><summary style="cursor:pointer">Ver quem falta</summary><ul class="list">${t.slice(0, 40).map(t => `<li><div class="t"><div><b>${esc(t.c.nome)}</b> · ${esc(t.t)}</div><div>${t.dias ? `há ${t.dias} dia${t.dias > 1 ? "s" : ""}` : "hoje"}</div></div></li>`).join("")}</ul></details>`, 
            e.prepend(n), $("#as36-b", n).onclick = async () => {
                const e = await r36Cobrar(t);
                toast(`${e} pessoa(s) receberam o lembrete no celular.`);
            };
        } catch (t) {
            console.warn(t);
        }
        return o;
    };
}

setTimeout(() => {
    try {
        if (!S.user || !podeEditar() || !can("admin", "rh")) return;
        const t = `nexum:${S.tenant.id}:cobra36`, e = iso(hoje());
        if (localStorage.getItem(t) === e) return;
        localStorage.setItem(t, e);
        const a = r36Pendentes().filter(t => [ 2, 5, 7 ].includes(t.dias));
        if (a.length) {
            const t = [ ...new Set(a.map(t => t.c.id)) ];
            pushEnviar({
                colabs: t
            }, "Lembrete: documento para assinar", "Você tem documento ou holerite esperando a sua assinatura no portal.", PUSH_PORTAL, "assinar"), 
            audit(`Lembrete automático de assinatura para ${t.length} pessoa(s)`);
        }
    } catch (t) {
        self.__eng && __eng(t);
    }
}, 2e4);

try {
    "serviceWorker" in navigator && navigator.serviceWorker.addEventListener("message", t => {
        "nexum-nova-versao" !== t.data || document.getElementById("nv36") || (document.body.insertAdjacentHTML("beforeend", '<div id="nv36" role="status" style="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:3000;background:#0A1733;color:#fff;border-radius:999px;padding:10px 12px 10px 18px;display:flex;gap:12px;align-items:center;box-shadow:0 14px 40px rgba(10,23,51,.35);font-weight:600">Nova versão do NEXUM disponível<button style="border:0;background:#1A5CFF;color:#fff;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer">Atualizar</button></div>'), 
        document.querySelector("#nv36 button").onclick = () => location.reload());
    });
} catch (t) {
    self.__eng && __eng(t);
}
