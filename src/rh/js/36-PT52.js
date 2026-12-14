try {
    G49.grupos.portal = [ [ "portal", "Caixa de entrada" ], [ "psolic", "Pedidos" ], [ "atend", "Atendimentos" ], [ "chat", "Chat" ], [ "pdocs", "Documentos" ], [ "pavisos", "Avisos" ], [ "pbh", "Banco de horas" ], [ "etica", "Canal de ética" ], [ "ppesq", "Pesquisas" ], [ "pacessos", "Acessos e QR Code" ] ], 
    G49.grupos.portal.forEach(([t]) => {
        G49.host[t] = "portal";
    });
} catch (t) {
    self.__eng && __eng(t);
}

const PT52 = {
    psolic: "solic",
    pdocs: "docs",
    pavisos: "avisos",
    pbh: "bh",
    ppesq: "pesq",
    pacessos: "acessos"
}, PT52V = {
    solic: "psolic",
    docs: "pdocs",
    avisos: "pavisos",
    bh: "pbh",
    pesq: "ppesq",
    acessos: "pacessos",
    chat: "chat"
};

!function() {
    const t = document.createElement("style");
    t.textContent = '\n.k52{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin:0 0 12px;grid-column:1/-1}\n.k52 button{background:var(--panel,#fff);border:1px solid var(--line);border-radius:14px;padding:12px 14px;text-align:left;font:inherit;cursor:pointer;position:relative;color:inherit;min-height:44px}\n.k52 button b{display:block;font-size:22px;line-height:1.15}.k52 button span{color:var(--mut);font-size:12.5px}.k52 button.al b{color:#B42318}.k52 button.al:after{content:"";position:absolute;top:12px;right:12px;width:8px;height:8px;border-radius:50%;background:#DC2626}\n.k52 button:hover{border-color:var(--pri)}\n.cx52{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:16px;align-items:start}\n.cx52 .fila{list-style:none;margin:8px 0 0;padding:0}.cx52 .fila li{display:flex;gap:12px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line)}\n.cx52 .ic{width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-weight:800;flex:0 0 38px}\n.cx52 .ic.p{background:#E8F0FF;color:#1E4FC2}.cx52 .ic.a{background:#FEF3C7;color:#92400E}.cx52 .ic.c{background:#DCFCE7;color:#166534}.cx52 .ic.e{background:#F3E8FF;color:#6B21A8}.cx52 .ic.d{background:#FDE7E7;color:#B42318}.cx52 .ic.s{background:#E0F2FE;color:#075985}\n.cx52 .fila .t{flex:1;min-width:0}.cx52 .fila .t b{display:block}.cx52 .fila .t span{color:var(--mut);font-size:12.5px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cx52 .tp{color:var(--mut);font-size:12px;white-space:nowrap}\n.cx52 .side52{display:grid;gap:16px}.cx52 .side52 .panel{margin:0}\n.t49{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:thin}.t49 button{white-space:nowrap;padding:8px 11px!important;font-size:13.5px!important;flex:0 0 auto}\n.k52 button span{display:block;line-height:1.3}\n@media (max-width:980px){.k52{grid-template-columns:repeat(3,minmax(0,1fr))}.cx52{grid-template-columns:1fr}}\n@media (max-width:560px){.k52{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.k52 button{padding:8px 9px;border-radius:11px}.k52 button b{font-size:17px}.k52 button span{font-size:10.5px}.k52 button.al:after{top:8px;right:8px;width:6px;height:6px}.cx52 .fila li{flex-wrap:wrap}.cx52 .tp{order:3}}', 
    document.head.appendChild(t);
}();

const nomeC52 = t => (colabById(t) || {}).nome || "—", ha52 = t => {
    if (!t) return "";
    const a = Math.round((Date.now() - new Date(t).getTime()) / 6e4);
    return a < 1 ? "agora" : a < 60 ? `há ${a} min` : a < 1440 ? `há ${Math.round(a / 60)} h` : `há ${Math.round(a / 1440)} dia${1 === Math.round(a / 1440) ? "" : "s"}`;
};

function nums52() {
    const t = ativos(), a = new Set(S.data.chat.filter(t => "colab" === t.de && !t.lido).map(t => t.colabId));
    return {
        ped: S.data.solic.filter(t => "pendente" === t.status).length,
        atend: (S.data.atend || []).filter(t => "analise" === t.status).length,
        chat: a.size,
        etica: (S.data.denuncias || []).filter(t => "concluida" !== t.status).length,
        docs: S.data.docs.filter(t => "pendente" === t.status && !1 !== t.requer).length,
        ace: t.filter(t => t.portal && t.portal.ativo).length,
        tot: t.length
    };
}

function kpis52(t) {
    if (!t || $(".k52", t)) return;
    const a = nums52(), e = (t, a, e, o) => `<button type="button" class="${o ? "al" : ""}" data-k52="${t}"><b>${a}</b><span>${e}</span></button>`;
    t.insertAdjacentHTML("afterbegin", `<div class="k52">${e("psolic", a.ped, "pedidos aguardando", a.ped)}${e("atend", a.atend, 1 === a.atend ? "atendimento com o RH" : "atendimentos com o RH", a.atend)}${e("chat", a.chat, 1 === a.chat ? "conversa não lida" : "conversas não lidas", a.chat)}${can("admin", "rh") ? e("etica", a.etica, "relatos de ética abertos", a.etica) : ""}${e("pdocs", a.docs, "documentos para assinar", 0)}${e("pacessos", `${a.ace}/${a.tot}`, "com acesso ao portal", 0)}</div>`), 
    $$("[data-k52]", t).forEach(t => t.onclick = () => go(t.dataset.k52));
}

function itens52() {
    const t = [];
    S.data.solic.filter(t => "pendente" === t.status).forEach(a => t.push({
        t: a.criadoEm,
        ic: "p",
        l: "P",
        tit: `${nomeC52(a.colabId)} · ${TIPOS_SOLIC[a.tipo] || a.tipo}`,
        sub: (() => {
            try {
                return resumoSolic(a);
            } catch (t) {
                return "";
            }
        })(),
        bt: "Decidir",
        fn: () => decidirSolic(a, () => go("portal"))
    })), (S.data.atend || []).filter(t => "analise" === t.status).forEach(a => {
        const e = (a.msgs || []).filter(t => "colab" === t.de).pop();
        t.push({
            t: a.atualizadoEm || a.criadoEm,
            ic: "a",
            l: "A",
            tit: `${nomeC52(a.colabId)} · Atendimento ${a.id}`,
            sub: e ? `"${e.t || ""}"` : "Pediu para falar com o RH",
            bt: "Responder",
            fn: () => {
                S.atF = "analise", go("atend");
            }
        });
    });
    const a = {};
    return S.data.chat.filter(t => "colab" === t.de && !t.lido).forEach(t => {
        (!a[t.colabId] || (t.em || "") > (a[t.colabId].em || "")) && (a[t.colabId] = t);
    }), Object.values(a).forEach(a => t.push({
        t: a.em,
        ic: "c",
        l: "C",
        tit: `${nomeC52(a.colabId)} · Chat`,
        sub: `"${a.texto || a.t || ""}"`,
        bt: "Abrir",
        sec: 1,
        fn: () => {
            S.chatSel = a.colabId, go("chat");
        }
    })), can("admin", "rh") && (S.data.denuncias || []).filter(t => "recebida" === t.status).forEach(a => t.push({
        t: a.atualizadoEm || a.em,
        ic: "e",
        l: "É",
        tit: "Canal de ética · relato novo",
        sub: "Conversa anônima aguardando o RH",
        bt: "Abrir",
        fn: () => go("etica")
    })), S.data.docs.filter(t => "recusado" === t.status && !t.vistoRecusa52).forEach(a => t.push({
        t: (a.recusa || {}).em || a.enviadoEm,
        ic: "d",
        l: "D",
        tit: `${nomeC52(a.colabId)} recusou "${a.titulo}"`,
        sub: "Motivo: " + ((a.recusa || {}).motivo || "—"),
        bt: "Ver",
        sec: 1,
        fn: () => {
            a.vistoRecusa52 = (new Date).toISOString(), save("docs"), "function" == typeof verDoc50 ? verDoc50(a) : go("pdocs");
        }
    })), t.sort((t, a) => String(t.t || "").localeCompare(String(a.t || "")));
}

function vCaixa52(t) {
    const a = itens52(), e = nums52(), o = (S.data.atend || []).filter(t => t.nota && (t.notaEm || "") >= iso(addD(hoje(), -90))), n = o.length ? o.reduce((t, a) => t + +a.nota, 0) / o.length : 0;
    t.innerHTML = `<div class="cx52"><div><section class="panel" id="cx52-f"><h2 style="margin:0 0 2px">Caixa de entrada</h2><p class="hint" style="margin:0">Tudo o que o RH precisa responder no portal, do mais antigo para o mais novo.</p>\n      ${a.length ? `<ul class="fila">${a.map((t, a) => `<li><span class="ic ${t.ic}" aria-hidden="true">${t.l}</span><div class="t"><b>${esc(t.tit)}</b><span>${esc(t.sub || "")}</span></div><span class="tp">${ha52(t.t)}</span><button class="btn ${t.sec ? "sec" : ""} sm" data-cx52="${a}">${t.bt}</button></li>`).join("")}</ul>` : '<div class="empty" style="margin-top:10px"><b>Tudo respondido</b>Pedidos, atendimentos, mensagens e relatos novos aparecem aqui.</div>'}</section></div>\n    <div class="side52" id="cx52-s">\n      <section class="panel"><h2 style="margin:0 0 4px">Satisfação dos atendimentos</h2><p class="hint" style="margin:0">${o.length ? `<b style="font-size:22px;color:var(--txt)">${n.toFixed(1).replace(".", ",")}</b> / 5 · ${o.length} avaliação${1 === o.length ? "" : "ões"} nos últimos 90 dias` : "Ainda sem avaliações nos últimos 90 dias."}</p></section>\n      <section class="panel"><h2 style="margin:0 0 4px">OLIVIA, assistente virtual</h2><p class="hint" style="margin:0 0 8px">Responde no portal sobre banco de horas, férias, holerite, escala e regimento. O que ela não souber vira atendimento aqui.</p><button class="btn sec sm" id="cx52-as">Configurar no Chat</button></section>\n      <section class="panel"><h2 style="margin:0 0 4px">Acesso ao portal</h2><p class="hint" style="margin:0 0 8px"><b style="color:var(--txt)">${e.ace} de ${e.tot}</b> funcionários ativos com acesso.</p><button class="btn sec sm" id="cx52-ac">Liberar acessos</button></section>\n    </div></div>`, 
    $$("[data-cx52]", t).forEach(t => t.onclick = () => {
        const e = a[+t.dataset.cx52];
        e && e.fn && e.fn();
    }), $("#cx52-as", t).onclick = () => go("chat"), $("#cx52-ac", t).onclick = () => go("pacessos");
    try {
        painelQRPortal($("#cx52-s", t));
    } catch (t) {
        self.__eng && __eng(t);
    }
    try {
        const a = painelPedSenha($("#cx52-f", t).parentElement);
        a && a.catch && a.catch(__e => {
            self.__eng && __eng(__e);
        });
    } catch (t) {
        self.__eng && __eng(t);
    }
}

{
    const t = go;
    go = function(a) {
        if (!document.getElementById("view") || "portal" !== a && !PT52[a] && "portal" !== G49.host[a]) return t.apply(this, arguments);
        if (G49.gate) return t.call(this, "curso");
        if ("portal" === a && S.portalAba && PT52V[S.portalAba] && "solic" !== S.portalAba && (a = PT52V[S.portalAba]), 
        ("portal" === a || PT52[a]) && (S.portalAba = null), "portal" === a || PT52[a]) {
            clearInterval(S.timer), clearInterval(S.relogio), S.view = a;
            const t = $("#view");
            t.innerHTML = "";
            try {
                $("#side").classList.remove("open");
            } catch (t) {
                self.__eng && __eng(t);
            }
            if ("portal" === a) vCaixa52(t); else {
                vPortal(t, PT52[a]), S.portalAba = null;
                const e = t.querySelector(":scope > .tabs");
                if (e && (e.style.display = "none"), "pacessos" === a) {
                    try {
                        painelQRPortal(t);
                    } catch (t) {
                        self.__eng && __eng(t);
                    }
                    try {
                        const a = painelPedSenha(t);
                        a && a.catch && a.catch(__e => {
                            self.__eng && __eng(__e);
                        });
                    } catch (t) {
                        self.__eng && __eng(t);
                    }
                }
            }
            const e = $(".content");
            e && (e.scrollTop = 0);
            try {
                atualizarBadge();
            } catch (t) {
                self.__eng && __eng(t);
            }
        } else t.apply(this, arguments);
        marcarHost49(a, "portal");
        const e = $("#view"), o = $(".t49", e);
        o && o.remove(), abas49("portal", a);
        const n = $(".t49", e);
        if (n) {
            const t = nums52(), a = {
                portal: t.ped + t.atend + t.chat + (can("admin", "rh") ? (S.data.denuncias || []).filter(t => "recebida" === t.status).length : 0),
                psolic: t.ped,
                atend: t.atend,
                chat: t.chat
            };
            $$("[data-t49]", n).forEach(t => {
                const e = a[t.dataset.t49];
                t.querySelectorAll(".n").forEach(t => t.remove()), e && t.insertAdjacentHTML("beforeend", `<span class="n">${e}</span>`);
            });
        }
        kpis52(e);
    };
}

setInterval(() => {
    try {
        if ("portal" === S.view && document.getElementById("cx52-f") && !document.querySelector('#modal-root .modal, #modal-root [role="dialog"]') && !document.hidden) {
            const t = JSON.stringify(nums52());
            t !== PT52.ult && (PT52.ult && go("portal"), PT52.ult = t);
        }
    } catch (t) {
        self.__eng && __eng(t);
    }
}, 8e3), function() {
    let t = 0;
    const a = () => {
        t = 0;
        try {
            const t = document.getElementById("view");
            if (!t || !S.user || G49.gate) return;
            const a = G49.host[S.view];
            if (!a) return;
            if (!t.querySelector(":scope > .t49") && (abas49(a, S.view), "portal" === a)) {
                const a = t.querySelector(":scope > .k52");
                a && a.remove(), kpis52(t);
            }
        } catch (t) {
            self.__eng && __eng(t);
        }
    };
    new MutationObserver(() => {
        t || (t = requestAnimationFrame(a));
    }).observe(document.body, {
        childList: !0,
        subtree: !0
    });
}();
