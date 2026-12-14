const G49 = {
    fora: [ "org", "abs", "onb", "ocorr", "sucessao", "loja", "escdom", "jornada", "sst", "psi", "atend", "chat", "etica", "obrig", "conv", "sug", "leis", "curso", "dono", "diag" ],
    sumiu: {
        org: "colab",
        abs: "ponto",
        onb: "adm",
        ocorr: "dash",
        sucessao: "colab"
    },
    grupos: {
        colab: [ [ "colab", "Funcionários" ], [ "loja", "Lojas" ] ],
        bio: [ [ "bio", "Ponto biométrico" ], [ "jornada", "Infrações de jornada" ] ],
        escala: [ [ "escala", "Escala do mês" ], [ "escdom", "Domingos e feriados" ] ],
        comport: [ [ "comport", "Perfil comportamental" ], [ "psi", "Riscos psicossociais (NR-1)" ] ],
        portal: [ [ "portal", "Portal" ], [ "atend", "Atendimentos" ], [ "chat", "Chat" ], [ "etica", "Canal de ética" ] ],
        adm: [ [ "adm", "Admissão" ], [ "sst", "Saúde e segurança" ] ],
        ia: [ [ "ia", "Consultor CLT (IA)" ], [ "leis", "Pesquisa na legislação" ] ],
        config: [ [ "config", "Configurações" ], [ "obrig", "Obrigações e eSocial" ], [ "conv", "Convenção coletiva" ], [ "sug", "Sugestões e melhorias" ], [ "curso", "Treinamento" ] ]
    },
    rotulo: {
        ia: "Consultor CLT e legislação",
        escala: "Escala do mês"
    },
    gate: !1,
    gateOk: !1
};

function nav49() {
    try {
        for (let a = NAV.length - 1; a >= 0; a--) G49.fora.includes(NAV[a][0]) && NAV.splice(a, 1);
        NAV.find(a => "escdom" === a[0]);
        if (!NAV.some(a => "escala" === a[0])) {
            const a = NAV.findIndex(a => "bio" === a[0]);
            NAV.splice(a >= 0 ? a + 1 : NAV.length, 0, [ "escala", "Escala do mês", G49.rolesEsc || R_EQ, "EQUIPE" ]);
        }
        NAV.forEach(a => {
            G49.rotulo[a[0]] && (a[1] = G49.rotulo[a[0]]);
        });
        const a = NAV.findIndex(a => "relat" === a[0]);
        if (a >= 0 && a !== NAV.length - 1) {
            const o = NAV.splice(a, 1)[0];
            o[3] = (NAV[NAV.length - 1] || [])[3] || o[3], NAV.push(o);
        }
        G49.gate && !NAV.some(a => "curso" === a[0]) && NAV.unshift([ "curso", "Treinamento (obrigatório)", R_RH.concat([ "gestor" ]), "" ]), 
        ICO.escala = ICO.escala || ICO.escdom;
    } catch (a) {
        console.warn("nav49", a);
    }
}

G49.host = {}, Object.entries(G49.grupos).forEach(([a, o]) => o.forEach(([o]) => {
    G49.host[o] = a;
})), function() {
    const a = document.createElement("style");
    a.textContent = '\n.t49{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap;margin:0 0 16px;padding:5px;background:var(--panel,#fff);border:1px solid var(--line);border-radius:14px;width:100%;box-sizing:border-box}\n.t49 button{border:0;background:transparent;padding:8px 14px;min-height:44px;border-radius:10px;font:inherit;font-size:14px;font-weight:600;color:var(--mut,#6B7385);cursor:pointer;display:inline-flex;gap:6px;align-items:center}\n.t49 button.on{background:var(--pri,#1F5FE8);color:#fff}.t49 button:not(.on):hover{background:var(--bg,#F3F5FA);color:var(--txt,#141B2E)}\n.t49 .n{background:#DC2626;color:#fff;border-radius:999px;font-size:11px;padding:1px 6px;font-weight:700}.t49 button.on .n{background:#fff;color:var(--pri)}\n#b-dono49{margin-left:8px;border:1px solid var(--pri,#1F5FE8);color:var(--pri,#1F5FE8);background:#EEF3FF;border-radius:999px;padding:5px 12px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap}\n.esc49{overflow:auto;max-height:68vh;border:1px solid var(--line);border-radius:12px}\n.esc49 table{border-collapse:separate;border-spacing:0;font-size:12.5px;min-width:100%}\n.esc49 th,.esc49 td{padding:6px 4px;text-align:center;border-bottom:1px solid var(--line);white-space:nowrap}\n.esc49 th{position:sticky;top:0;background:var(--panel,#fff);z-index:2;font-weight:600;color:var(--mut)}\n.esc49 td.nm,.esc49 th.nm{position:sticky;left:0;background:var(--panel,#fff);text-align:left;z-index:1;padding:6px 10px;min-width:170px;max-width:220px;overflow:hidden;text-overflow:ellipsis}\n.esc49 th.nm{z-index:3}.esc49 th.dom{color:#B42318}.esc49 th.hj{background:#EEF3FF;color:var(--pri)}\n.esc49 .c{display:inline-block;min-width:34px;padding:3px 4px;border-radius:7px;font-weight:600;font-size:11.5px}\n.esc49 .T{background:#E8F0FF;color:#1E4FC2}.esc49 .F{background:#F1F3F7;color:#8A92A6}.esc49 .FR{background:#FEF3C7;color:#92400E}.esc49 .FE{background:#DCFCE7;color:#166534}\n.esc49 tr.tot td{font-weight:700;background:var(--bg,#F5F7FB)}\n.gate49{background:linear-gradient(135deg,#0B1530,#1C2B55);color:#fff;border-radius:14px;padding:18px 20px;margin-bottom:16px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}\n.gate49 .bar{height:8px;border-radius:9px;background:#33447A;margin-top:10px;overflow:hidden;max-width:420px}.gate49 .bar i{display:block;height:100%;background:#4ADE80}\n.lj49{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px}\n.lj49 .panel{margin:0}.lj49 h3{margin:0 0 4px;font-size:16px}\nbody.g49 .side .nav button[data-v]:not([data-v="curso"]):not([data-v="config"]){display:none}body.g49 .side .nav .nav-sec>button,body.g49 .side .nav .nav-g{opacity:.4}\n@media print{.t49,#b-dono49{display:none!important}}', 
    document.head.appendChild(a);
}();

try {
    G49.rolesEsc = (NAV.find(a => "escdom" === a[0]) || [])[2];
} catch (a) {
    self.__eng && __eng(a);
}

function abas49(a, o) {
    const e = document.getElementById("view");
    if (!e || $(".t49", e)) return;
    const t = {
        chat: () => S.data.chat.filter(a => "colab" === a.de && !a.lido).length,
        atend: () => (S.data.atend || []).filter(a => "analise" === a.status && a.naoLidoRh).length
    }, n = G49.grupos[a].map(([a, e]) => {
        let n = 0;
        try {
            n = t[a] ? t[a]() : 0;
        } catch (a) {
            self.__eng && __eng(a);
        }
        return `<button type="button" data-t49="${a}" class="${a === o ? "on" : ""}">${esc(e)}${n ? `<span class="n">${n}</span>` : ""}</button>`;
    }).join("");
    e.insertAdjacentHTML("afterbegin", `<div class="t49" role="tablist">${n}</div>`), 
    $$("[data-t49]", e).forEach(a => a.onclick = () => go(a.dataset.t49));
}

function marcarHost49(a, o) {
    try {
        const a = grupoDe(o);
        a && !$(`.nav-sec[data-g="${a}"].aberto`) && abrirGrupo(a, !0);
    } catch (a) {
        self.__eng && __eng(a);
    }
    $$(".side .nav button[data-v]").forEach(a => a.classList.toggle("on", a.dataset.v === o));
    const e = NAV.find(a => a[0] === o), t = $("#t-view");
    t && (t.textContent = e && e[1] || G49.rotulo[o] || t.textContent);
}

nav49();

{
    const a = go;
    go = function(o) {
        if (!document.getElementById("view")) return a.apply(this, arguments);
        G49.sumiu[o] && (o = G49.sumiu[o]), G49.gate && ![ "curso", "config" ].includes(o) && (o = "curso", 
        G49.avisou || (G49.avisou = 1, toast("Assista todas as aulas do treinamento para liberar o sistema.")));
        const e = G49.host[o];
        if ("escala" === o) {
            clearInterval(S.timer), clearInterval(S.relogio), S.view = o;
            const a = $("#view");
            a.innerHTML = "";
            try {
                $("#side").classList.remove("open");
            } catch (a) {
                self.__eng && __eng(a);
            }
            vEscalaMes49(a);
            const e = $(".content");
            e && (e.scrollTop = 0);
        } else a.call(this, o);
        !e || G49.gate && "curso" === o || (marcarHost49(o, e), abas49(e, o)), document.body.classList.toggle("g49", !!G49.gate);
    };
}

{
    const a = renderApp;
    renderApp = function() {
        nav49();
        const o = S.view;
        G49.host[o] && o !== G49.host[o] && (S.view = G49.host[o]);
        const e = a.apply(this, arguments);
        try {
            o && S.view !== o && (G49.host[o] || "dono" === o) && document.getElementById("view") && go(o), 
            botaoDono49(), gateChecar49();
        } catch (a) {
            console.warn(a);
        }
        return e;
    };
}

function botaoDono49() {
    if (!document.querySelector("header.top") || !S.user || document.getElementById("b-dono49") || ![ "admin", "rh" ].includes(S.user.role)) return;
    const a = document.getElementById("t-sync") || document.getElementById("t-view");
    a && (a.insertAdjacentHTML("afterend", '<button type="button" id="b-dono49" title="Visão geral da empresa para o dono">Painel do dono</button>'), 
    document.getElementById("b-dono49").onclick = () => go("dono"));
}

function cursoCompleto49() {
    try {
        const a = cursoAulas();
        return !a.length || a.every(a => CURSO.eu.feitas[a.id]);
    } catch (a) {
        return !0;
    }
}

function cursoNum49() {
    try {
        const a = cursoAulas();
        return [ a.filter(a => CURSO.eu.feitas[a.id]).length, a.length ];
    } catch (a) {
        return [ 0, 0 ];
    }
}

setInterval(() => {
    try {
        S.user && document.querySelector("header.top") && !document.getElementById("b-dono49") && botaoDono49();
    } catch (a) {
        self.__eng && __eng(a);
    }
}, 1500);

const GATE49_LIGADO = !0;

async function gateChecar49() {
    if (!(GATE49_LIGADO || "undefined" != typeof localStorage && (() => {
        try {
            return "1" === localStorage.getItem("nx:gate49");
        } catch (a) {
            return !1;
        }
    })())) return;
    let a = !1;
    try {
        a = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) && "1" !== localStorage.getItem("nx:gate49");
    } catch (a) {
        self.__eng && __eng(a);
    }
    if (a || DEMO || !S.user || !S.tenant || S.user.robo || !R_RH.concat([ "gestor" ]).includes(S.user.role) || "function" != typeof cursoCarregar) return;
    if (G49.gateOk) return;
    await cursoCarregar();
    const o = !cursoCompleto49() && !treinoConcluido49();
    if (o && !G49.gate) G49.gate = !0, nav49(), renderApp(), go("curso"); else if (!o && (G49.gateOk = !0, 
    esconderCurso49(), G49.gate)) {
        G49.gate = !1, nav49();
        for (let a = NAV.length - 1; a >= 0; a--) "curso" === NAV[a][0] && NAV.splice(a, 1);
        renderApp(), go("dash"), toast("Treinamento concluído: o sistema está liberado.");
    }
}

function treinoConcluido49() {
    return !(!CURSO || !(CURSO.doc || {}).concluidoEm && !(CURSO.eu || {}).concluidoEm);
}

function esconderCurso49() {
    if (treinoConcluido49() && !(CURSO.doc || {}).mostrar) {
        Object.keys(G49.grupos).forEach(a => {
            G49.grupos[a] = G49.grupos[a].filter(a => "curso" !== a[0]);
        });
        for (let a = NAV.length - 1; a >= 0; a--) "curso" === NAV[a][0] && NAV.splice(a, 1);
        document.querySelectorAll('[data-t49="curso"],.side .nav button[data-v="curso"]').forEach(a => a.remove()), 
        "curso" === S.view && go("config");
    }
}

function gateFaixa49() {
    const a = $("#view");
    if (!a || $(".gate49", a) || "curso" !== S.view) return;
    const [o, e] = cursoNum49(), t = e ? Math.round(o / e * 100) : 0;
    a.insertAdjacentHTML("afterbegin", `<div class="gate49"><div style="flex:1;min-width:240px"><b style="font-size:16px">Termine o treinamento para liberar o sistema</b><div style="opacity:.85;font-size:13.5px;margin-top:4px">Você assistiu ${o} de ${e} aulas. Cada usuário do RH assiste no próprio acesso. Assim que terminar, todas as telas são liberadas.</div><div class="bar"><i style="width:${t}%"></i></div></div></div>`);
}

if ("function" == typeof vCurso) {
    const a = vCurso;
    vCurso = async function(o) {
        const e = await a.apply(this, arguments);
        try {
            G49.gate && gateFaixa49();
        } catch (a) {
            self.__eng && __eng(a);
        }
        return e;
    };
}

if ("function" == typeof cursoSalvar) {
    const a = cursoSalvar;
    cursoSalvar = async function() {
        try {
            CURSO && CURSO.eu && !CURSO.eu.concluidoEm && cursoCompleto49() && (CURSO.eu.concluidoEm = (new Date).toISOString());
        } catch (a) {
            self.__eng && __eng(a);
        }
        return a.apply(this, arguments);
    };
}

if ("function" == typeof cursoSalvar) {
    const a = cursoSalvar;
    cursoSalvar = async function() {
        const o = await a.apply(this, arguments);
        try {
            if (G49.gate && cursoCompleto49()) gateChecar49(); else if (G49.gate) {
                const a = $(".gate49");
                a && (a.remove(), gateFaixa49());
            }
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    };
}

function vEscalaMes49(a) {
    const o = S.esc49 || iso(hoje()).slice(0, 7);
    S.esc49 = o;
    const e = +o.slice(0, 4), t = +o.slice(5, 7), n = new Date(e, t, 0).getDate(), s = S.data.config.lojas || [], r = S.esc49l || "", i = ativos().filter(a => "pj" !== a.tipo && (!r || a.loja === r)).sort((a, o) => a.nome.localeCompare(o.nome)), l = Array.from({
        length: n
    }, (a, o) => new Date(e, t - 1, o + 1)), c = iso(hoje()), d = [ "D", "S", "T", "Q", "Q", "S", "S" ], p = new Array(n).fill(0), u = i.map(a => {
        const o = (a => S.data.ferias.filter(o => o.colabId === a.id && o.inicio).map(a => [ a.inicio, iso(addD(pd(a.inicio), (+a.dias || 30) - 1)) ]))(a);
        return `<tr><td class="nm" title="${esc(a.nome)}"><b>${esc(a.nome.split(" ").slice(0, 2).join(" "))}</b><br><span class="hint">${esc(a.cargo || "")}</span></td>${l.map((e, t) => {
            const [n, s, r] = ((a, o, e) => {
                const t = iso(o);
                if (e.some(([a, o]) => t >= a && t <= o)) return [ "FE", "Fé", "Férias" ];
                let n = null;
                try {
                    n = turnoDia(a, o, S.data.config);
                } catch (a) {
                    self.__eng && __eng(a);
                }
                if (n) return [ "T", n.ent ? n.ent.slice(0, 5) : "T", `${n.ent || ""}–${n.sai || ""}` ];
                let s = "";
                try {
                    s = feriado(t, S.data.config, a);
                } catch (a) {
                    self.__eng && __eng(a);
                }
                return s ? [ "FR", "Fer", "Feriado: " + s ] : [ "F", "Folga", "Folga" ];
            })(a, e, o);
            return "T" === n && p[t]++, `<td><span class="c ${n}" title="${esc(a.nome)} · ${fd(iso(e))}: ${esc(r)}">${esc(s)}</span></td>`;
        }).join("")}</tr>`;
    }).join("");
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px">\n      <button class="btn sec sm" id="e49-a" aria-label="Mês anterior">‹</button><b style="font-size:16px;min-width:150px;text-align:center">${new Date(e, t - 1, 1).toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric"
    })}</b><button class="btn sec sm" id="e49-p" aria-label="Próximo mês">›</button>\n      ${s.length ? `<select class="inp" id="e49-l" style="width:auto">${opts([ [ "", "Todas as lojas" ], ...s.map(a => [ a.id, a.nome ]) ], r)}</select>` : ""}\n      <span class="sp"></span><span class="hint">Folgas, feriados e férias saem do cadastro, da escala e das exceções de cada um.</span><button class="btn sec sm" id="e49-pr">Imprimir</button></div>\n    ${i.length ? `<div class="esc49"><table><thead><tr><th class="nm">Funcionário</th>${l.map(a => `<th class="${0 === a.getDay() ? "dom" : ""} ${iso(a) === c ? "hj" : ""}">${a.getDate()}<br>${d[a.getDay()]}</th>`).join("")}</tr></thead><tbody>${u}<tr class="tot"><td class="nm">Trabalhando</td>${p.map(a => `<td>${a}</td>`).join("")}</tr></tbody></table></div>\n      <div class="row hint" style="gap:12px;margin-top:10px;flex-wrap:wrap"><span><span class="c T" style="display:inline-block;padding:1px 6px;border-radius:6px;background:#E8F0FF;color:#1E4FC2">08:00</span> trabalha (hora de entrada)</span><span><span style="padding:1px 6px;border-radius:6px;background:#F1F3F7">Folga</span></span><span><span style="padding:1px 6px;border-radius:6px;background:#FEF3C7">Fer</span> feriado</span><span><span style="padding:1px 6px;border-radius:6px;background:#DCFCE7">Fé</span> férias</span><span>Para mudar um dia, use a aba Domingos e feriados ou o cadastro do funcionário.</span></div>` : '<div class="empty"><b>Nenhum funcionário nesta seleção</b>Cadastre funcionários com escala para ver o mês.</div>'}</section>`;
    const m = o => {
        const n = new Date(e, t - 1 + o, 1);
        S.esc49 = iso(n).slice(0, 7), vEscalaMes49(a), abas49("escala", "escala");
    };
    $("#e49-a", a).onclick = () => m(-1), $("#e49-p", a).onclick = () => m(1);
    const g = $("#e49-l", a);
    g && (g.onchange = () => {
        S.esc49l = g.value, vEscalaMes49(a), abas49("escala", "escala");
    }), $("#e49-pr", a).onclick = () => {
        const o = $(".esc49", a);
        o && printDoc(`Escala de ${new Date(e, t - 1, 1).toLocaleDateString("pt-BR", {
            month: "long",
            year: "numeric"
        })}`, `<style>table{border-collapse:collapse;font-size:9px}td,th{border:1px solid #ccc;padding:2px;text-align:center}</style>${o.innerHTML}`);
    };
}

{
    const a = vLoja;
    vLoja = function(o) {
        const e = S.data.config.lojas || [], t = podeEditar();
        if ("ver" === S.loja49) return S.loja49 = "", a.call(this, o), o.insertAdjacentHTML("afterbegin", '<div class="row" style="margin-bottom:10px"><button class="btn sec sm" id="lj49-v">‹ Voltar para a lista de lojas</button></div>'), 
        void ($("#lj49-v", o).onclick = () => go("loja"));
        const n = a => isFinite(+a.lat) && +a.lat && isFinite(+a.lng) && +a.lng;
        o.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Lojas da empresa</h2><p class="hint" style="margin:0">Cadastre as lojas antes dos funcionários. Com a localização da loja, o ponto pelo celular confere se o funcionário está na loja dele.</p></div>${t ? '<button class="btn" id="lj49-n">Cadastrar loja</button>' : ""}</div></section>\n    ${e.length ? `<div class="lj49">${e.map(a => {
            const o = ativos().filter(o => o.loja === a.id).length;
            return `<section class="panel"><h3>${esc(a.nome)}</h3><div class="hint">${esc([ a.endereco, a.cidade ].filter(Boolean).join(" · ") || "Sem endereço")}</div>\n      <div style="margin:10px 0"><span class="pill ${n(a) ? "ok" : "warn"}">${n(a) ? `Localização no mapa · raio ${a.raio || 150} m` : "Sem localização no mapa"}</span></div>\n      <div class="hint">${o} funcionário${1 === o ? "" : "s"} batendo ponto aqui</div>\n      <div class="row" style="gap:6px;margin-top:12px;flex-wrap:wrap"><button class="btn sec sm" data-lj49v="${a.id}">Ver a loja agora</button>${n(a) ? `<a class="btn ghost sm" href="https://www.google.com/maps?q=${a.lat},${a.lng}" target="_blank" rel="noopener">Mapa</a>` : ""}${t ? `<button class="btn ghost sm" data-lj49e="${a.id}">Editar</button>` : ""}</div></section>`;
        }).join("")}</div>` : '<div class="panel empty"><b>Nenhuma loja cadastrada</b>Cadastre a primeira loja com o endereço e a localização. Depois, no cadastro de cada funcionário, escolha a loja em que ele bate o ponto.</div>'}`;
        const s = $("#lj49-n", o);
        s && (s.onclick = () => formLoja(null, () => go("loja"))), $$("[data-lj49e]", o).forEach(a => a.onclick = () => formLoja(e.find(o => o.id === a.dataset.lj49e), () => go("loja"))), 
        $$("[data-lj49v]", o).forEach(a => a.onclick = () => {
            S.lojaVis = a.dataset.lj49v, S.loja49 = "ver", go("loja");
        });
    };
}

{
    const a = formLoja;
    formLoja = function(o, e) {
        const t = a.apply(this, arguments);
        return setTimeout(() => {
            try {
                const a = document.getElementById("lo-n") && document.getElementById("lo-n").closest('.modal, [role="dialog"], .mdl') || document, e = $("#lo-ci", a);
                if (!e || $("#lo-la", a)) return;
                e.closest(".fld").insertAdjacentHTML("afterend", `<div class="fld full" style="margin-top:4px"><label>Localização da loja no mapa</label><div class="hint" style="margin-bottom:6px">É onde o ponto pelo celular pode ser batido. Use o botão com o endereço preenchido ou, estando dentro da loja, "Estou na loja agora".</div>\n      <div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn sec sm" id="lo-busca">Localizar pelo endereço</button><button type="button" class="btn sec sm" id="lo-aqui">Estou na loja agora</button><span class="hint" id="lo-st"></span></div></div>\n      <div class="fld"><label for="lo-la">Latitude</label><input class="inp" id="lo-la" inputmode="decimal" value="${o && o.lat ? esc(String(o.lat)) : ""}"></div><div class="fld"><label for="lo-lo">Longitude</label><input class="inp" id="lo-lo" inputmode="decimal" value="${o && o.lng ? esc(String(o.lng)) : ""}"></div>\n      <div class="fld"><label for="lo-ra">Raio permitido (metros)</label><input class="inp" id="lo-ra" type="number" min="30" value="${o && o.raio ? +o.raio : 150}"></div>`);
                const t = o => {
                    $("#lo-st", a).textContent = o;
                }, n = (o, e) => {
                    $("#lo-la", a).value = (+o).toFixed(6), $("#lo-lo", a).value = (+e).toFixed(6);
                };
                $("#lo-aqui", a).onclick = () => {
                    if (!navigator.geolocation) return t("Este aparelho não informa a localização.");
                    t("Pegando a localização…"), navigator.geolocation.getCurrentPosition(a => {
                        n(a.coords.latitude, a.coords.longitude), t(`Pronto (precisão de ${Math.round(a.coords.accuracy)} m).`);
                    }, () => t("Não autorizado. Permita a localização no navegador."), {
                        enableHighAccuracy: !0,
                        timeout: 15e3
                    });
                }, $("#lo-busca", a).onclick = async () => {
                    const o = [ $("#lo-e", a).value, $("#lo-ci", a).value, "Brasil" ].filter(a => a && a.trim()).join(", ");
                    if (o.length < 8) return t("Preencha o endereço e a cidade.");
                    t("Procurando…");
                    try {
                        const a = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=" + encodeURIComponent(o), {
                            headers: {
                                "Accept-Language": "pt-BR"
                            }
                        }), e = await a.json();
                        if (!e || !e[0]) return t('Endereço não encontrado. Confira o endereço ou use "Estou na loja agora".');
                        n(e[0].lat, e[0].lon), t("Encontrado. Confira no mapa depois de salvar.");
                    } catch (a) {
                        t('Não consegui procurar agora. Tente "Estou na loja agora".');
                    }
                };
                const s = $("#lo-ok", a), r = s.onclick;
                s.onclick = function() {
                    const e = num($("#lo-la", a).value), t = num($("#lo-lo", a).value), n = Math.max(30, parseInt($("#lo-ra", a).value) || 150);
                    if (($("#lo-la", a).value || $("#lo-lo", a).value) && (!e || !t || Math.abs(e) > 90 || Math.abs(t) > 180)) return toast("Latitude ou longitude inválida.", !0);
                    const s = new Set((S.data.config.lojas || []).map(a => a.id)), i = r.apply(this, arguments), l = o || (S.data.config.lojas || []).find(a => !s.has(a.id));
                    return l && (e && t ? Object.assign(l, {
                        lat: e,
                        lng: t,
                        raio: n
                    }) : (delete l.lat, delete l.lng), save("config")), i;
                };
            } catch (a) {
                console.warn("loja49", a);
            }
        }, 30), t;
    };
}

function promover49(a) {
    const o = [ ...new Set(S.data.colab.map(a => String(a.cargo || "").trim()).filter(Boolean)) ].sort();
    modal(`Promover ${a.nome.split(" ")[0]}`, `<p class="hint" style="margin-top:0">Cargo atual: <b>${esc(a.cargo || "—")}</b>${can("gestor") ? "" : ` · salário atual: <b>${brl(a.salario)}</b>`}</p>\n    <div class="grid"><div class="fld full"><label for="pr-c">Promover para o cargo</label><input class="inp" id="pr-c" list="pr-cl" placeholder="Ex.: Gerente de loja"><datalist id="pr-cl">${o.map(a => `<option value="${esc(a)}">`).join("")}</datalist></div>\n      <div class="fld"><label for="pr-s">Novo salário (R$)</label><input class="inp" id="pr-s" inputmode="decimal" value="${num(a.salario) ? String(num(a.salario)).replace(".", ",") : ""}"></div>\n      <div class="fld"><label for="pr-d">A partir de</label><input class="inp" type="date" id="pr-d" value="${iso(hoje())}"></div>\n      <div class="fld full"><label for="pr-m">Motivo (opcional)</label><input class="inp" id="pr-m" maxlength="200" placeholder="Ex.: assumiu a gerência da Loja Centro"></div></div>\n    <label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" id="pr-doc" checked> Gerar o termo de alteração de cargo e salário e enviar para assinatura no portal</label>\n    <p class="hint">O CBO e o eSocial (S-2206) devem ser atualizados com o novo cargo. A promoção fica no histórico do funcionário.</p>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pr-ok">Promover</button>',
        onMount: o => {
            $("#pr-ok", o).onclick = () => {
                const e = $("#pr-c", o).value.trim(), t = num($("#pr-s", o).value), n = $("#pr-d", o).value || iso(hoje()), s = $("#pr-m", o).value.trim();
                if (e.length < 2) return toast("Informe o novo cargo.", !0);
                if (num(a.salario) && t && t < num(a.salario)) return toast("O novo salário não pode ser menor que o atual (art. 468 da CLT).", !0);
                const r = (new Date).toISOString(), i = S.user.nome || "", l = a.historico || [];
                e !== (a.cargo || "") && l.push({
                    tipo: "cargo",
                    de: a.cargo || "",
                    para: e,
                    motivo: "Promoção" + (s ? ": " + s : ""),
                    data: n,
                    por: i,
                    em: r
                }), t && t !== num(a.salario) && l.push({
                    tipo: "salario",
                    de: num(a.salario),
                    para: t,
                    motivo: "Promoção" + (s ? ": " + s : ""),
                    data: n,
                    por: i,
                    em: r
                });
                const c = {
                    cargo: a.cargo || "",
                    sal: num(a.salario)
                };
                a.historico = l.slice(-80), a.cargo = e, t && (a.salario = t);
                try {
                    R36.snap[a.id] && (R36.snap[a.id].cargo = a.cargo, R36.snap[a.id].salario = a.salario);
                } catch (a) {
                    self.__eng && __eng(a);
                }
                if (save("colab"), audit(`Promoveu ${a.nome} de ${c.cargo || "—"} para ${e}`), $("#pr-doc", o).checked && a.portal && a.portal.ativo) {
                    const o = S.data.config.empresa || {};
                    enviarDoc(a, `Termo de alteração de cargo e salário (${fd(n)})`, termoPromocao49(a, o, c, n, s), "contrato", !0);
                }
                closeModal(), toast(`${a.nome.split(" ")[0]} promovido(a) para ${e}.`);
                try {
                    verColab(a.id);
                } catch (a) {
                    self.__eng && __eng(a);
                }
            };
        }
    });
}

function termoPromocao49(a, o, e, t, n) {
    const s = o.nome || S.tenant.nome || "", r = o.cidade || "";
    return `<h2 style="text-align:center">TERMO ADITIVO AO CONTRATO DE TRABALHO<br><small>Alteração de cargo e salário (promoção)</small></h2>\n  <p><b>EMPREGADOR:</b> ${esc(s)}, inscrito no CNPJ sob nº ${esc(o.cnpj || "____________")}, com sede em ${esc(o.endereco || "____________")}, ${esc(r)}, neste ato representado por ${esc(o.responsavel || "____________")}.</p>\n  <p><b>EMPREGADO(A):</b> ${esc(a.nome)}, inscrito(a) no CPF sob nº ${esc(a.cpf || "____________")}, PIS ${esc(a.pis || "____________")}, admitido(a) em ${fd(a.admissao)}.</p>\n  <p>As partes acima qualificadas, de comum acordo e na forma do art. 468 da Consolidação das Leis do Trabalho, ajustam o presente termo aditivo, que se regerá pelas cláusulas seguintes:</p>\n  <p><b>CLÁUSULA PRIMEIRA — DO CARGO.</b> A partir de ${fd(t)}, o(a) EMPREGADO(A) deixa de exercer o cargo de <b>${esc(e.cargo || "—")}</b> e passa a exercer o cargo de <b>${esc(a.cargo)}</b>${n ? `, em razão de ${esc(n)}` : ""}.</p>\n  <p><b>CLÁUSULA SEGUNDA — DA REMUNERAÇÃO.</b> O salário-base mensal passa de ${brl(e.sal)} para <b>${brl(a.salario)}</b>, a partir da mesma data, sem prejuízo das demais verbas contratuais e legais.</p>\n  <p><b>CLÁUSULA TERCEIRA — DA RATIFICAÇÃO.</b> Permanecem inalteradas e em pleno vigor as demais cláusulas do contrato de trabalho que não conflitem com o presente termo, inclusive jornada, local de trabalho e benefícios.</p>\n  <p><b>CLÁUSULA QUARTA — DOS REGISTROS.</b> A alteração será anotada na CTPS Digital e informada ao eSocial (evento S-2206), conforme a legislação vigente.</p>\n  <p>E, por estarem de pleno acordo, as partes assinam o presente termo, que produz efeitos a partir da data indicada.</p>\n  <p style="margin-top:24px">${esc(r || "__________")}, ${(new Date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    })}.</p>\n  <div class="ass"><div>${esc(s)}<br><small>Empregador</small></div><div>${esc(a.nome)}<br><small>Empregado(a)</small></div></div>`;
}

{
    const a = verColab;
    verColab = function(o) {
        const e = a.apply(this, arguments);
        return setTimeout(() => {
            try {
                const a = colabById(o), e = $("#v-edit");
                if (!a || !e || $("#v-prom49") || "desligado" === a.status || !podeEditar() || !can("admin", "rh")) return;
                e.insertAdjacentHTML("beforebegin", '<button class="btn sec" id="v-prom49">Promover</button>'), 
                $("#v-prom49").onclick = () => {
                    closeModal(), promover49(a);
                };
            } catch (a) {
                console.warn(a);
            }
        }, 30), e;
    };
}

setTimeout(() => {
    try {
        S.user && document.querySelector(".side .nav") && (nav49(), renderApp());
    } catch (a) {
        self.__eng && __eng(a);
    }
}, 0);
