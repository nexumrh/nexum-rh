const REGRAS_V37 = "2026-12-15b";

!function() {
    const a = document.createElement("style");
    a.textContent = ".dg37 li{align-items:flex-start}.dg37 .st{min-width:92px;justify-content:center}.dg37 .t>div:last-child{white-space:normal}\n.at37-sel{width:auto;padding:4px 8px;font-size:12.5px;height:auto}.at37-w{display:inline-block;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--line)}.at37-w.bad{background:#FDE2E2;color:#B42318}.at37-w.ok{background:#DCFCE7;color:#166534}", 
    document.head.appendChild(a);
}();

{
    const a = go;
    go = function(e) {
        if ("diag" !== e) return a.apply(this, arguments);
        {
            S.view = e, $$(".side .nav button[data-v]").forEach(a => a.classList.toggle("on", a.dataset.v === e));
            const a = $("#t-view");
            a && (a.textContent = "Verificar sistema");
            const t = $("#view");
            t.innerHTML = "", vDiag37(t);
            const o = $(".content");
            o && (o.scrollTop = 0);
            try {
                $("#side").classList.remove("open");
            } catch (a) {
                self.__eng && __eng(a);
            }
        }
    };
}

const D37_MOT = {
    regras: "Regras do Firebase desatualizadas",
    licenca: "Licença vencida",
    empresa_suspensa: "Empresa suspensa",
    desligado: "Funcionário desligado",
    sem_colab: "Acesso sem funcionário",
    sem_cadastro: "Acesso sem cadastro",
    sem_empresa: "Acesso sem empresa"
}, D37_COL = {
    ponto: "Ponto",
    atend: "Chat com o RH",
    chat: "Chat com o RH",
    solic: "Pedido",
    assin: "Assinatura",
    docs: "Documento",
    faces: "Rosto",
    elogios: "Elogio",
    mural: "Troca de turno",
    convites: "Troca de turno",
    av360r: "Avaliação 360°"
};

async function d37Falhas(a = 30) {
    if (!FB_ON) return [];
    try {
        const e = await FB.db.collection("falhas").where("tid", "==", S.tenant.id).get(), t = new Date(Date.now() - 864e5 * a).toISOString();
        return e.docs.map(a => ({
            id: a.id,
            ...a.data()
        })).filter(a => a.em >= t).sort((a, e) => e.em.localeCompare(a.em));
    } catch (a) {
        return null;
    }
}

async function vDiag37(a) {
    a.innerHTML = '<div class="panel empty">Verificando…</div>';
    const e = [];
    if (FB_ON) try {
        await FB.db.doc(`regrasVersao/${REGRAS_V37}`).get(), e.push([ "ok", "Regras do Firebase", "As regras publicadas são as mais novas." ]);
    } catch (a) {
        e.push([ "bad", "Regras do Firebase", "As regras publicadas estão desatualizadas. Abra o Firebase > Firestore Database > Regras, cole o arquivo firestore.rules mais novo e clique em Publicar. Sem isso, o ponto, o chat e as assinaturas do portal podem ser recusados." ]);
    } else e.push([ "warn", "Regras do Firebase", "Modo de demonstração: as regras não se aplicam aqui." ]);
    try {
        const a = licenca();
        e.push([ a.ativa ? a.dias <= 3 ? "warn" : "ok" : "bad", "Licença", a.ativa ? a.dias <= 3 ? `A licença vence em ${a.dias} dia(s)${a.trial ? " (teste grátis)" : ""}. No horário do vencimento o portal para de gravar.` : `Ativa${a.trial ? " (teste grátis)" : ""}: vence em ${fd(S.tenant.expira)}.` : "A licença venceu: o portal não deixa bater o ponto nem mandar mensagens. Renove em Configurações > Plano." ]);
    } catch (a) {
        self.__eng && __eng(a);
    }
    try {
        const a = await pushBase();
        if (a) {
            const t = await fetch(a + "/", {
                cache: "no-store"
            }).catch(__e => (self.__eng && __eng(__e), null));
            e.push([ t && t.ok ? "ok" : "bad", "Conector da NEXUM", t && t.ok ? "No ar." : "Não respondeu agora. Os avisos no celular e por e-mail podem atrasar." ]);
        } else e.push([ "warn", "Conector da NEXUM", "Não configurado: avisos no celular e por e-mail não saem." ]);
    } catch (a) {
        self.__eng && __eng(a);
    }
    try {
        if (FB_ON) {
            const a = await FB.db.doc("plataforma/waWebStatus").get(), t = a.exists ? a.data() : null, o = t && t.vivoEm && Date.now() - Date.parse(t.vivoEm) < 9e5;
            e.push([ t && "conectado" === t.status && o ? "ok" : "warn", "WhatsApp da NEXUM", t && "conectado" === t.status && o ? `Conectado${t.versao ? " · versão " + t.versao : ""}.` : "Desconectado agora: a consulta pelo WhatsApp e os avisos por WhatsApp ficam parados até reconectar." ]);
        }
    } catch (a) {
        self.__eng && __eng(a);
    }
    try {
        const a = ativos(), t = a.filter(a => a.portal && !1 !== a.portal.ativo), o = S.data.colab.filter(a => "desligado" === a.status && a.portal && !1 !== a.portal.ativo);
        e.push([ t.length ? "ok" : "warn", "Portal do Colaborador", `${t.length} de ${a.length} funcionário(s) ativos com o portal liberado.${o.length ? ` ${o.length} desligado(s) ainda com o portal liberado: ${o.slice(0, 3).map(a => esc(a.nome)).join(", ")}.` : ""}` ]);
    } catch (a) {
        self.__eng && __eng(a);
    }
    const t = await d37Falhas(30), o = (t || []).filter(a => !a.resolvido);
    null === t ? e.push([ "warn", "Gravações recusadas no portal", "Não deu para consultar: publique as regras novas do Firebase." ]) : e.push([ o.length ? "bad" : "ok", "Gravações recusadas no portal", o.length ? `${o.length} vez(es) nos últimos 30 dias o servidor recusou o que um funcionário tentou salvar. Veja abaixo o motivo de cada uma.` : "Nenhuma nos últimos 30 dias." ]), 
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Verificar sistema</h2><p class="hint" style="margin:0">Confere se o que o portal precisa para bater o ponto, conversar e assinar está funcionando, e diz o que fazer quando não está.</p></div><button class="btn sec" id="dg37-r">Verificar de novo</button></div></section>\n    <section class="panel dg37"><ul class="list">${e.map(([a, e, t]) => `<li><span class="pill st ${a}">${"ok" === a ? "Tudo certo" : "warn" === a ? "Atenção" : "Problema"}</span><div class="t"><div><b>${e}</b></div><div>${t}</div></div></li>`).join("")}</ul></section>\n    ${o.length ? `<section class="panel"><h2 style="margin:0 0 8px">O que foi recusado</h2><div class="tbl-wrap"><table><thead><tr><th>Quando</th><th>Quem</th><th>O quê</th><th>Motivo</th><th></th></tr></thead><tbody>${o.slice(0, 80).map(a => `<tr><td style="white-space:nowrap">${new Date(a.em).toLocaleString("pt-BR").slice(0, 16)}</td><td>${esc((colabById(a.colabId) || {}).nome || a.nome || a.email || "—")}</td><td>${esc(D37_COL[a.col] || a.col || "—")}</td><td><b>${esc(D37_MOT[a.motivo] || a.motivo || "")}</b><div class="hint">${esc(a.texto || "")}</div></td><td class="n"><button class="btn ghost sm" data-dg37="${a.id}">Resolvido</button></td></tr>`).join("")}</tbody></table></div>${o.length > 1 ? '<div class="row end" style="margin-top:8px"><button class="btn sec sm" id="dg37-t">Marcar todos como resolvidos</button></div>' : ""}</section>` : ""}`, 
    $("#dg37-r", a).onclick = () => vDiag37(a);
    const s = async e => {
        try {
            const t = FB.db.batch();
            e.forEach(a => t.update(FB.db.doc(`falhas/${a}`), {
                resolvido: !0,
                resolvidoEm: (new Date).toISOString(),
                resolvidoPor: S.user.nome || ""
            })), await t.commit(), toast("Marcado como resolvido."), vDiag37(a);
        } catch (a) {
            toast("Não foi possível marcar: publique as regras novas do Firebase.", !0);
        }
    };
    $$("[data-dg37]", a).forEach(a => a.onclick = () => s([ a.dataset.dg37 ]));
    const n = $("#dg37-t", a);
    n && (n.onclick = () => s(o.map(a => a.id)));
}

const R37 = {
    lido: new Map
};

setInterval(() => {
    try {
        S.tenant && S.data && S.data.chat && S.data.chat.forEach(a => {
            "colab" !== a.de || R37.lido.has(a.id) || R37.lido.set(a.id, !!a.lido);
        });
    } catch (a) {
        self.__eng && __eng(a);
    }
}, 2e3);

{
    const a = save;
    save = function(e) {
        try {
            if ("chat" === e && S.data.chat) {
                const a = (new Date).toISOString();
                S.data.chat.forEach(e => {
                    "colab" === e.de && e.lido && !e.lidoEm && !1 === R37.lido.get(e.id) && (e.lidoEm = a);
                }), S.data.chat.forEach(a => {
                    "colab" === a.de && R37.lido.set(a.id, !!a.lido);
                });
            }
        } catch (a) {
            self.__eng && __eng(a);
        }
        return a.apply(this, arguments);
    };
}

{
    const a = atendAbrir;
    atendAbrir = function(e, t) {
        const o = a.apply(this, arguments);
        try {
            const a = (S.data.atend || []).find(a => a.id === e);
            if (a) {
                const t = (a.msgs || []).filter(a => "colab" === a.de).pop();
                t && (!a.lidoRhEm || a.lidoRhEm < t.em) && (S.data.atend = S.data.atend.map(a => a.id === e ? {
                    ...a,
                    lidoRhEm: (new Date).toISOString(),
                    lidoRhPor: S.user.nome || ""
                } : a), save("atend"));
            }
            const t = document.getElementById("at-t");
            if (t && !document.getElementById("at37-r")) {
                const e = at37Cfg().respostas;
                t.closest(".row").insertAdjacentHTML("beforebegin", `<div class="row" style="gap:8px;margin-top:10px"><select class="inp at37-sel" id="at37-r" aria-label="Respostas prontas"><option value="">Respostas prontas…</option>${e.map((a, e) => `<option value="${e}">${esc(a.slice(0, 70))}</option>`).join("")}</select>${at37Resp(a)}</div>`), 
                document.getElementById("at37-r").onchange = o => {
                    const s = e[+o.target.value];
                    s && (t.value = (t.value.trim() ? t.value.trim() + "\n" : "") + s.replace(/\{nome\}/g, String((a || {}).nome || "").split(" ")[0]), 
                    t.focus()), o.target.value = "";
                };
            }
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

const AT37_RESP = [ "Olá, {nome}! Recebi sua mensagem e já vou verificar.", "Seu ajuste de ponto foi feito. Confira no Espelho de ponto do portal.", "O holerite já está no portal, em Holerites. Lá você também assina.", "Pode mandar o atestado por aqui mesmo, em foto ou PDF, que eu lanço para você.", "Suas férias estão programadas: o aviso está em Documentos no portal.", "Vou precisar de mais um dia para responder. Assim que tiver retorno, te aviso aqui." ];

function at37Cfg() {
    const a = (S.data.config || {}).atendimento || {};
    return {
        horario: a.horario || "",
        prazoH: +a.prazoH || 4,
        respostas: Array.isArray(a.respostas) && a.respostas.length ? a.respostas : AT37_RESP
    };
}

const at37Users = () => (S.data.users || []).filter(a => !1 !== a.ativo && [ "admin", "rh", "gestor" ].includes(a.role));

function at37Resp(a) {
    return a && a.responsavelNome ? `<span class="hint">Responsável: <b>${esc(a.responsavelNome)}</b></span>` : "";
}

function at37Espera(a) {
    const e = (a.msgs || []).slice(-1)[0];
    if (!e || "colab" !== e.de || "analise" !== a.status) return "";
    const t = (Date.now() - Date.parse(e.em)) / 36e5, o = at37Cfg().prazoH;
    return `<span class="at37-w ${t > o ? "bad" : ""}" title="Desde a última mensagem do funcionário">${t < 1 ? Math.max(1, Math.round(60 * t)) + " min" : Math.round(t) + " h"}${t > o ? " · passou do prazo" : ""}</span>`;
}

{
    const a = vAtend;
    vAtend = function(e) {
        const t = a.apply(this, arguments);
        try {
            const a = at37Cfg(), t = S.user.id || S.user.uid, o = at37Users(), s = !!S.at37Meus, n = e.querySelector("table");
            if (n) {
                const a = n.querySelector("thead tr");
                if (a && !a.querySelector(".at37-h")) {
                    a.lastElementChild.insertAdjacentHTML("beforebegin", '<th class="at37-h">Responsável</th><th>Esperando</th>');
                }
                $$("tbody tr", n).forEach(a => {
                    const e = a.querySelector("[data-aa]");
                    if (!e) return;
                    const n = (S.data.atend || []).find(a => a.id === e.dataset.aa);
                    n && (s && n.responsavel && n.responsavel !== t ? a.remove() : e.closest("td").insertAdjacentHTML("beforebegin", `<td><select class="inp at37-sel" data-at37="${esc(n.id)}" aria-label="Responsável">${opts([ [ "", "Ninguém" ], ...o.map(a => [ a.id || a.uid, a.nome || a.email ]) ], n.responsavel || "")}</select></td><td>${at37Espera(n)}</td>`));
                });
            }
            const r = e.querySelector("[data-af]") && e.querySelector("[data-af]").parentElement;
            r && !$("#at37-m", e) && r.insertAdjacentHTML("beforeend", `<span class="sp"></span><label class="row hint" style="gap:6px"><input type="checkbox" id="at37-m" ${s ? "checked" : ""}> Só os meus e sem responsável</label><button class="btn ghost sm" id="at37-c">Horário e respostas prontas</button>`);
            const i = e.querySelector(".panel p.hint");
            i && a.horario && !$("#at37-hr", e) && i.insertAdjacentHTML("afterend", `<p class="hint" id="at37-hr" style="margin:0 0 8px">Horário que aparece para o funcionário: <b>${esc(a.horario)}</b> · responder em até <b>${a.prazoH} h</b></p>`);
            const c = $("#at37-m", e);
            c && (c.onchange = () => {
                S.at37Meus = c.checked, vAtend(e);
            }), $$("[data-at37]", e).forEach(a => a.onchange = () => {
                const e = o.find(e => (e.id || e.uid) === a.value);
                S.data.atend = S.data.atend.map(t => t.id === a.dataset.at37 ? {
                    ...t,
                    responsavel: a.value || "",
                    responsavelNome: e ? e.nome || e.email : ""
                } : t), save("atend"), audit(`Atendimento ${a.dataset.at37}: responsável ${e ? e.nome : "ninguém"}`), 
                toast(e ? `Atendimento com ${e.nome}.` : "Sem responsável.");
            });
            const d = $("#at37-c", e);
            d && (d.onclick = () => modal("Horário e respostas prontas", `<div class="grid"><div class="fld full"><label for="at37-h">Horário de atendimento do RH (aparece no chat do portal)</label><input class="inp" id="at37-h" value="${esc(a.horario)}" placeholder="Ex.: Segunda a sexta, das 8h às 18h"></div><div class="fld"><label for="at37-p">Responder em até (horas)</label><input class="inp" type="number" min="1" max="72" id="at37-p" value="${a.prazoH}"></div></div>\n    <div class="fld"><label for="at37-l">Respostas prontas (uma por linha; {nome} vira o primeiro nome)</label><textarea class="inp" id="at37-l" style="min-height:170px">${esc(a.respostas.join("\n"))}</textarea></div>`, {
                foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="at37-ok">Salvar</button>',
                onMount: a => $("#at37-ok", a).onclick = () => {
                    S.data.config.atendimento = {
                        horario: $("#at37-h", a).value.trim().slice(0, 120),
                        prazoH: Math.max(1, Math.min(72, +$("#at37-p", a).value || 4)),
                        respostas: $("#at37-l", a).value.split("\n").map(a => a.trim()).filter(Boolean).slice(0, 30)
                    }, save("config"), closeModal(), toast("Atendimento configurado."), vAtend(e);
                }
            }));
        } catch (a) {
            console.warn(a);
        }
        return t;
    };
}


/* [15/12] Aviso para o dono da plataforma quando as regras do Firebase publicadas estão mais velhas que as deste RH.
   Confere uma vez ao entrar e de novo a cada 30 minutos. Só aparece para o dono (o mesmo e-mail das regras), porque só ele publica as regras. */
const RG37_DONO = [ "wevellenerrera21@gmail.com" ];

const RG37 = {
    ultima: 0,
    fechado: !1
};

function rg37Dono() {
    try {
        const a = FB.auth && FB.auth.currentUser, e = a && a.email ? String(a.email).toLowerCase() : "";
        return !!e && RG37_DONO.includes(e);
    } catch (a) {
        return !1;
    }
}

function rg37Tirar() {
    const a = document.getElementById("rg37-av");
    a && a.remove();
}

function rg37Mostrar() {
    if (RG37.fechado || document.getElementById("rg37-av")) return;
    const a = document.createElement("div");
    a.id = "rg37-av", a.setAttribute("role", "alert"), a.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:12px;z-index:9000;max-width:min(640px,calc(100vw - 24px));display:flex;gap:12px;align-items:flex-start;background:#FFF7E0;color:#5B3B00;border:1px solid #F2C14E;border-radius:12px;padding:12px 14px;box-shadow:0 8px 24px rgba(11,30,74,.18);font-size:14px;line-height:1.45", 
    a.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;margin-top:1px"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>' + `<div style="flex:1"><b>Regras do Firebase desatualizadas</b><br>As regras publicadas no Firebase são mais velhas que as deste sistema (versão ${esc(REGRAS_V37)}). Cole o arquivo de regras mais novo em Firestore Database &gt; Regras e clique em Publicar. Até lá, o portal e o app de ponto podem ter batidas e envios recusados.` + '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" type="button" id="rg37-v">Verificar sistema</button><button class="btn ghost sm" type="button" id="rg37-x">Fechar por agora</button></div></div>', 
    document.body.appendChild(a), document.getElementById("rg37-v").onclick = () => {
        rg37Tirar();
        try {
            go("diag");
        } catch (a) {
            self.__eng && __eng(a);
        }
    }, document.getElementById("rg37-x").onclick = () => {
        RG37.fechado = !0, rg37Tirar();
    };
}

async function rg37Conferir() {
    if (!FB_ON || !S.tenant || !S.user || !rg37Dono()) return;
    if (Date.now() - RG37.ultima < 18e5) return;
    RG37.ultima = Date.now();
    try {
        await FB.db.doc(`regrasVersao/${REGRAS_V37}`).get(), rg37Tirar();
    } catch (a) {
        const e = a && a.code || "";
        "permission-denied" === e && rg37Mostrar();
    }
}

setInterval(() => {
    try {
        rg37Conferir();
    } catch (a) {
        self.__eng && __eng(a);
    }
}, 8e3);
