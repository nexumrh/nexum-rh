const EXP51 = {
    l: [],
    em: 0,
    crit: [ [ "pontualidade", "Pontualidade e assiduidade" ], [ "desempenho", "Desempenho e evolução" ], [ "atendimento", "Atendimento ao cliente" ], [ "servico", "Qualidade do serviço" ], [ "cordialidade", "Cordialidade e relacionamento" ], [ "iniciativa", "Iniciativa e proatividade" ], [ "normas", "Normas, uniforme e postura" ], [ "organizacao", "Organização e cuidado" ] ],
    rot: [ "", "Ruim", "Regular", "Bom", "Muito bom", "Excelente" ]
};

try {
    G49.grupos.desemp = [ [ "desemp", "Avaliação de desempenho" ], [ "exp", "Avaliação da experiência" ] ], 
    G49.host.desemp = "desemp", G49.host.exp = "desemp";
} catch (a) {
    self.__eng && __eng(a);
}

!function() {
    const a = document.createElement("style");
    a.textContent = ".ex51 td,.ex51 th{vertical-align:top}.ex51 .mc{min-width:150px}.ex51 .mc .d{font-size:12px;color:var(--mut)}.ex51 .mc .btn{margin-top:4px}\n.nt51{display:inline-flex;align-items:center;gap:6px;font-weight:700;padding:3px 9px;border-radius:999px;font-size:12.5px;cursor:pointer;border:0;font:inherit;font-size:12.5px;font-weight:700}.nt51.ok{background:#DCFCE7;color:#166534}.nt51.warn{background:#FEF3C7;color:#92400E}.nt51.bad{background:#FDE7E7;color:#B42318}\n@media (max-width:760px){.ex51 thead{display:none}.ex51 tr{display:block;border-bottom:1px solid var(--line);padding:8px 0}.ex51 td{display:block;border:0!important;padding:4px 0!important}.ex51 td.mc:before{content:attr(data-l);display:block;font-weight:700;font-size:12px;color:var(--mut)}}", 
    document.head.appendChild(a);
}();

const sit51 = a => a >= 7 ? [ "ok", "Compensa continuar" ] : a >= 5 ? [ "warn", "Atenção: conversar antes de decidir" ] : [ "bad", "Não compensa continuar" ], tok51 = () => {
    const a = new Uint8Array(24);
    return crypto.getRandomValues(a), [ ...a ].map(a => "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"[a % 57]).join("");
}, link51 = a => {
    const e = new URL("avaliacao.html", location.href);
    return e.search = "?t=" + a, e.hash = "", e.href;
};

async function exp51Carregar(a) {
    if (!FB_ON || !FB.db || !S.tenant) return EXP51.l;
    if (!a && Date.now() - EXP51.em < 6e4) return EXP51.l;
    try {
        const a = await FB.db.collection("avalExp").where("tid", "==", S.tenant.id).get();
        EXP51.l = a.docs.map(a => Object.assign({
            id: a.id
        }, a.data())), EXP51.em = Date.now(), EXP51.erro = "";
    } catch (a) {
        EXP51.erro = a && "permission-denied" === a.code ? "regras" : "rede";
    }
    return EXP51.l;
}

function emExp51() {
    const a = hoje();
    return ativos().filter(a => a.admissao && ![ "pj", "estagio", "aprendiz" ].includes(a.tipo)).map(e => ({
        c: e,
        dias: diffD(pd(e.admissao), a) + 1
    })).filter(a => a.dias >= 1 && a.dias <= 100).sort((a, e) => e.dias - a.dias);
}

const marcos51 = () => {
    const a = new Set([ 45, 90 ]);
    return EXP51.l.forEach(e => [ 30, 60 ].includes(+e.marco) && a.add(+e.marco)), [ ...a ].sort((a, e) => a - e);
}, expira51 = a => {
    const e = a && a.expira;
    return e ? "function" == typeof e.toDate ? e.toDate() : e.seconds ? new Date(1e3 * e.seconds) : new Date(e) : null;
}, prazo51 = a => {
    const e = expira51(a);
    return e && !isNaN(e) ? diffD(hoje(), new Date(e.getFullYear(), e.getMonth(), e.getDate())) : null;
}, lembrar51 = a => {
    if (!a || "aberta" !== a.status) return !1;
    const e = prazo51(a);
    return null != e && e <= 2 && !(a.lembradoEm && Date.now() - new Date(a.lembradoEm).getTime() < 864e5);
};

const dataMarco51 = (a, e) => iso(addD(pd(a.admissao), e - 1)), aval51 = (a, e) => EXP51.l.filter(o => o.colabId === a.id && +o.marco === e).sort((a, e) => String(e.criadoEm || "").localeCompare(String(a.criadoEm || "")))[0];

function celula51(a, e, o) {
    const t = aval51(a, e), i = dataMarco51(a, e), n = diffD(hoje(), pd(i));
    if (t && "respondida" === t.status) {
        const a = sit51(+t.media || 0), e = {
            prorrogar: "Prorrogado",
            efetivar: "Efetivado",
            encerrar: "Encerrar no prazo"
        }[t.decisao];
        return `<button class="nt51 ${a[0]}" data-ex51v="${esc(t.id)}">${String(+t.media || 0).replace(".", ",")} · ${"ok" === a[0] ? "continuar" : "warn" === a[0] ? "atenção" : "não continuar"}</button><div class="d">${e ? "Decisão: " + e : '<b style="color:var(--warn,#B45309)">Esperando sua decisão</b>'}</div>`;
    }
    if (t && "aberta" === t.status) {
        const a = prazo51(t), e = null == a ? "" : a < 0 ? `<b style="color:var(--bad,#B42318)">prazo passou</b>` : a ? `prazo em ${a} dia${1 === a ? "" : "s"}` : "<b>prazo termina hoje</b>";
        return `<span class="pill warn">Com o gerente</span><div class="d">${esc(t.gerente || "")}${e ? " · " + e : ""}${t.lembradoEm ? `<br>lembrado em ${new Date(t.lembradoEm).toLocaleDateString("pt-BR")}` : ""}</div>${o ? null != a && a <= 2 ? `<button class="btn sm" data-ex51r="${esc(t.id)}">Lembrar o gerente</button>` : `<button class="btn ghost sm" data-ex51l="${esc(t.id)}">Reenviar link</button>` : ""}`;
    }
    return [ 30, 60 ].includes(e) ? '<div class="d">—</div>' : `<div class="d">${n < 0 ? "passou em " : "em "}${fd(i)}${n >= 0 && n <= 7 ? ` · <b>${n ? n + " dia" + (1 === n ? "" : "s") : "hoje"}</b>` : ""}</div>${o ? `<button class="btn ${n <= 7 ? "" : "sec"} sm" data-ex51e="${a.id}|${e}">Enviar ao gerente</button>` : ""}`;
}

async function vExp51(a) {
    if (a.innerHTML = '<div class="panel"><p class="hint">Carregando as avaliações…</p></div>', 
    await exp51Carregar(!0), "exp" !== S.view) return;
    const e = emExp51(), o = podeEditar(), t = EXP51.l.filter(a => "respondida" === a.status && !a.decisao).length;
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:260px"><h2 style="margin:0 0 4px">Avaliação da experiência</h2><p class="hint" style="margin:0">Mande o link para o gerente avaliar o funcionário aos 45 e 90 dias: pontualidade, desempenho, atendimento, serviço, cordialidade e mais. Com a nota, o sistema diz se compensa prorrogar ou efetivar.</p></div>${t ? `<span class="pill warn">${t} esperando sua decisão</span>` : ""}</div>\n    ${"regras" === EXP51.erro ? '<p class="pill bad" style="white-space:normal;margin-top:10px">As regras do Firebase ainda não têm a avaliação da experiência. Publique as regras novas (versão 2026-10-27a) para usar esta tela.</p>' : ""}</section>\n    ${e.length ? `<section class="panel"><table class="tbl ex51" style="width:100%"><thead><tr><th>Funcionário</th>${marcos51().map(a => `<th>${a} dias</th>`).join("")}</tr></thead><tbody>${e.map(({c: a, dias: e}) => `<tr><td><b>${esc(a.nome)}</b><div class="hint">${esc(a.cargo || "")}${a.loja ? " · " + esc(((S.data.config.lojas || []).find(e => e.id === a.loja) || {}).nome || "") : ""}<br>admissão ${fd(a.admissao)} · ${e} dia${1 === e ? "" : "s"} de casa</div></td>${marcos51().map(e => `<td class="mc" data-l="${e} dias">${celula51(a, e, o)}</td>`).join("")}</tr>`).join("")}</tbody></table></section>` : '<div class="panel empty"><b>Ninguém em experiência agora</b>Funcionários com até 90 dias de casa aparecem aqui, com os marcos de 45 e 90 dias.</div>'}`, 
    $$("[data-ex51e]", a).forEach(e => e.onclick = () => {
        const [o, t] = e.dataset.ex51e.split("|");
        enviar51(colabById(o), +t, a);
    }), $$("[data-ex51l]", a).forEach(a => a.onclick = () => mostrarLink51(EXP51.l.find(e => e.id === a.dataset.ex51l))),
    $$("[data-ex51r]", a).forEach(e => e.onclick = () => lembrete51(EXP51.l.find(a => a.id === e.dataset.ex51r), a)), 
    $$("[data-ex51v]", a).forEach(e => e.onclick = () => ver51(EXP51.l.find(a => a.id === e.dataset.ex51v), a));
}

function enviar51(a, e, o) {
    if (!a) return;
    const t = ((S.data.config.lojas || []).find(e => e.id === a.loja) || {}).nome || "";
    modal(`Avaliação de ${e} dias · ${a.nome.split(" ")[0]}`, `<p class="hint" style="margin-top:0">O gerente recebe um link e avalia pelo celular, sem precisar de login. Ele responde uma vez; a resposta chega aqui.</p>\n    <div class="grid"><div class="fld"><label for="e51-g">Nome do gerente</label><input class="inp" id="e51-g" maxlength="80" placeholder="Ex.: Marcos (gerente da loja)"></div>\n    <div class="fld"><label for="e51-w">WhatsApp do gerente (opcional)</label><input class="inp" id="e51-w" inputmode="tel" placeholder="(45) 99999-9999"></div>\n    <div class="fld"><label for="e51-p">Prazo para responder</label><input class="inp" type="date" id="e51-p" value="${iso(addD(pd(dataMarco51(a, e)) > hoje() ? pd(dataMarco51(a, e)) : hoje(), 3))}"></div></div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="e51-ok">Gerar link</button>',
        onMount: i => {
            $("#e51-ok", i).onclick = async () => {
                const n = $("#e51-g", i).value.trim(), r = $("#e51-w", i).value.replace(/\D/g, ""), s = $("#e51-p", i).value;
                if (n.length < 2) return toast("Informe o nome do gerente.", !0);
                const d = tok51(), c = S.data.config.empresa || {}, l = {
                    tid: S.tenant.id,
                    empresa: c.nome || S.tenant.nome || "",
                    colabId: a.id,
                    colabNome: a.nome,
                    cargo: a.cargo || "",
                    loja: t,
                    admissao: a.admissao,
                    marco: e,
                    dataMarco: dataMarco51(a, e),
                    gerente: n,
                    whats: r,
                    criadoEm: (new Date).toISOString(),
                    criadoPor: S.user.nome || "",
                    status: "aberta",
                    expira: firebase.firestore.Timestamp.fromDate(new Date((s || iso(addD(hoje(), 10))) + "T23:59:59"))
                }, p = $("#e51-ok", i);
                p.disabled = !0;
                try {
                    await FB.db.collection("avalExp").doc(d).set(l);
                } catch (a) {
                    return p.disabled = !1, toast(a && "permission-denied" === a.code ? 45 === e ? "A avaliação de 45 dias ainda está sendo liberada no servidor. Tente de novo mais tarde." : "As regras do Firebase ainda não foram atualizadas (versão 2026-10-27a)." : "Não consegui gerar o link. Tente de novo.", !0);
                }
                EXP51.l.push(Object.assign({
                    id: d
                }, l)), audit(`Enviou a avaliação de ${e} dias de ${a.nome} para ${n}`), closeModal(), 
                mostrarLink51(EXP51.l.find(a => a.id === d)), o && "exp" === S.view && vExp51(o).then(() => abas49("desemp", "exp"));
            };
        }
    });
}

function mostrarLink51(a) {
    if (!a) return;
    const e = link51(a.id), o = `Olá, ${a.gerente.split(" ")[0]}! Pode avaliar ${a.colabNome.split(" ")[0]} no período de experiência (${a.marco} dias)? Leva 2 minutos: ${e}`;
    modal("Link da avaliação", `<p class="hint" style="margin-top:0">Mande este link para <b>${esc(a.gerente)}</b>. A resposta aparece em Avaliação da experiência e no Dashboard.</p><div class="inp" style="word-break:break-all;height:auto;padding:10px;user-select:all">${esc(e)}</div>`, {
        foot: `<button class="btn sec" id="l51-c">Copiar</button><a class="btn sec" href="mailto:?subject=${encodeURIComponent("Avaliação de experiência · " + a.colabNome)}&body=${encodeURIComponent(o)}">E-mail</a><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${a.whats ? "55" + a.whats : ""}?text=${encodeURIComponent(o)}">WhatsApp</a>`,
        onMount: a => {
            $("#l51-c", a).onclick = () => copiar(e, "Link copiado.");
        }
    });
}

function lembrete51(a, e) {
    if (!a) return;
    const o = prazo51(a), t = null != o && o < 0, i = link51(a.id), n = iso(addD(hoje(), 3)), r = `Olá, ${a.gerente.split(" ")[0]}! Lembrete: a avaliação de ${a.colabNome.split(" ")[0]} no período de experiência (${a.marco} dias) ${t ? "ainda não foi respondida. Abri um novo prazo, até " + fd(n) : o ? "fecha em " + o + " dia" + (1 === o ? "" : "s") : "fecha hoje"}. Leva 2 minutos: ${i}`;
    modal(`Lembrar ${a.gerente.split(" ")[0]}`, `<p class="hint" style="margin-top:0">${t ? `O prazo desta avaliação passou e o link parou de aceitar respostas. Ao lembrar, o prazo vai até <b>${fd(n)}</b> e o mesmo link volta a funcionar.` : `A avaliação de <b>${esc(a.colabNome)}</b> ainda não foi respondida e o prazo está terminando. Mande o lembrete para <b>${esc(a.gerente)}</b>.`}</p><div class="inp" style="height:auto;padding:10px;white-space:pre-wrap">${esc(r)}</div>`, {
        foot: `<button class="btn sec" id="lb51-c">Copiar</button><a class="btn" id="lb51-w" target="_blank" rel="noopener" href="https://wa.me/${a.whats ? "55" + a.whats : ""}?text=${encodeURIComponent(r)}">Mandar pelo WhatsApp</a>`,
        onMount: o => {
            const l = async () => {
                const o = {
                    lembradoEm: (new Date).toISOString(),
                    lembretes: (+a.lembretes || 0) + 1
                };
                t && (o.expira = firebase.firestore.Timestamp.fromDate(new Date(n + "T23:59:59")));
                try {
                    await FB.db.collection("avalExp").doc(a.id).update(o), Object.assign(a, o), audit(`Lembrou ${a.gerente} da avaliação de ${a.marco} dias de ${a.colabNome}`),
                    e && "exp" === S.view && vExp51(e).then(() => abas49("desemp", "exp"));
                } catch (a) {
                    toast("Não consegui registrar o lembrete. Tente de novo.", !0);
                }
            };
            $("#lb51-c", o).onclick = () => {
                copiar(r, "Lembrete copiado."), l();
            }, $("#lb51-w", o).onclick = () => {
                l(), setTimeout(closeModal, 300);
            };
        }
    });
}

function rel51(a) {
    const e = sit51(+a.media || 0), o = {
        prorrogar: "Continuar / prorrogar a experiência",
        efetivar: "Efetivar",
        encerrar: +a.marco >= 90 ? "Não efetivar" : "Não continuar"
    }[a.recomendacao] || "—", t = nxCodigo(a.id);
    return `<div class="nxd">${nxBanda("Avaliação do período de experiência", `Marco de ${a.marco} dias · CLT, art. 445, parágrafo único`, [ `Funcionário <b>${esc(a.colabNome)}</b>`, `Respondida em <b>${a.respondidoEm ? new Date(a.respondidoEm).toLocaleDateString("pt-BR") : "—"}</b>`, `Avaliador <b>${esc(a.avaliador || a.gerente || "")}</b>` ])}\n    ${nxEmpregador()}${(() => {
        const e = colabById(a.colabId);
        return e ? nxTrabalhador(e) : "";
    })()}\n    <div class="nxq">Critérios avaliados (1 a 5)</div><table class="nxt"><thead><tr><th>Critério</th><th class="c">Nota</th><th>Conceito</th></tr></thead><tbody>${EXP51.crit.map(([e, o]) => `<tr><td>${o}</td><td class="c">${(a.notas || {})[e] || "–"}</td><td>${EXP51.rot[(a.notas || {})[e]] || ""}</td></tr>`).join("")}</tbody><tfoot><tr><td>Nota final (0 a 10)</td><td class="c">${String(+a.media || 0).replace(".", ",")}</td><td>${e[1]}</td></tr></tfoot></table>\n    <div class="nxq">Recomendação do avaliador</div><div class="nxo"><p><b>${esc(o)}</b></p>${a.obs ? `<p style="white-space:pre-wrap">${esc(a.obs)}</p>` : ""}</div>\n    ${a.decisao ? `<div class="nxq">Decisão do RH</div><div class="nxo"><p><b>${esc({
        prorrogar: "Prorrogar a experiência",
        efetivar: "Efetivar",
        encerrar: "Encerrar no fim do prazo de experiência"
    }[a.decisao] || a.decisao)}</b> · ${esc(a.decisaoPor || "")} em ${a.decisaoEm ? new Date(a.decisaoEm).toLocaleDateString("pt-BR") : ""}</p></div>` : ""}\n    <div class="nxs"><div>${esc(a.avaliador || a.gerente || "")}<small>Avaliador(a)</small></div><div>${esc((S.data.config.empresa || {}).nome || S.tenant.nome || "")}<small>Recursos Humanos</small></div></div>${nxRodape(t)}</div>`;
}

function ver51(a, e) {
    if (!a) return;
    const o = colabById(a.colabId), t = sit51(+a.media || 0), i = +a.marco, n = podeEditar() && !a.decisao, r = "ok" === t[0] ? i >= 90 ? "A nota indica que compensa efetivar." : "A nota indica que compensa prorrogar e seguir acompanhando." : "warn" === t[0] ? "Nota no limite: converse com o gerente e com o funcionário antes de decidir." : "A nota indica não continuar. Para encerrar sem multa, o contrato de experiência deve terminar na data prevista; a rescisão antecipada gera indenização (CLT, arts. 479 e 480).";
    modal(`Avaliação de ${i} dias · ${a.colabNome}`, `<div class="row" style="gap:10px;align-items:center;margin-bottom:10px;flex-wrap:wrap"><b style="font-size:30px">${String(+a.media || 0).replace(".", ",")}</b><span class="hint">/10</span><span class="nt51 ${t[0]}" style="cursor:default">${t[1]}</span></div><p class="hint" style="margin-top:0">${r}</p><div class="doc-prev">${"function" == typeof estilo50 ? estilo50() : ""}${rel51(a)}</div>`, {
        size: "lg",
        foot: '<button class="btn sec" id="v51-p">Baixar PDF</button>' + (n ? i >= 90 ? '<button class="btn sec" id="v51-x" style="color:var(--bad)">Não efetivar</button><button class="btn" id="v51-ef">Efetivar</button>' : '<button class="btn sec" id="v51-x" style="color:var(--bad)">Encerrar no fim do prazo</button><button class="btn" id="v51-pr">Prorrogar</button>' : ""),
        onMount: t => {
            $("#v51-p", t).onclick = () => printDoc(`Avaliação de experiência · ${a.colabNome}`, rel51(a));
            const n = async (o, t) => {
                try {
                    const n = {
                        decisao: o,
                        decisaoEm: (new Date).toISOString(),
                        decisaoPor: S.user.nome || ""
                    };
                    await FB.db.collection("avalExp").doc(a.id).update(n), Object.assign(a, n), audit(`Decidiu "${o}" na avaliação de ${i} dias de ${a.colabNome}`), 
                    closeModal(), t && t(), e && "exp" === S.view && vExp51(e).then(() => abas49("desemp", "exp"));
                } catch (a) {
                    toast("Não consegui salvar a decisão.", !0);
                }
            }, r = $("#v51-pr", t);
            r && (r.onclick = () => n("prorrogar", () => {
                if (o && MODELOS.prorrogacao) {
                    const a = o.admissao ? diffD(pd(o.admissao), hoje()) : 0, e = Math.max(1, 90 - Math.max(45, a));
                    enviarDoc(o, MODELOS.prorrogacao.t, MODELOS.prorrogacao.f(o, S.data.config.empresa || {}, {
                        dias: String(e)
                    }), "contrato", !0), toast("Prorrogação registrada e termo enviado para assinatura no portal.");
                } else toast("Prorrogação registrada.");
            }));
            const s = $("#v51-ef", t);
            s && (s.onclick = () => n("efetivar", () => toast(`${a.colabNome.split(" ")[0]} efetivado(a): o contrato segue por prazo indeterminado após a experiência.`)));
            const d = $("#v51-x", t);
            d && (d.onclick = () => confirmar(`Registrar a decisão de encerrar o contrato de ${esc(a.colabNome)} no fim do prazo de experiência? Lembre de fazer o desligamento em Demissão na data prevista.`, () => n("encerrar", () => toast("Decisão registrada. Faça o desligamento em Demissão na data do fim da experiência.")), "Registrar"));
        }
    });
}

{
    const a = go;
    go = function(e) {
        if ("exp" !== e || !document.getElementById("view")) return a.apply(this, arguments);
        if (G49.gate) return a.call(this, "curso");
        clearInterval(S.timer), clearInterval(S.relogio), S.view = "exp";
        const o = $("#view");
        o.innerHTML = "";
        try {
            $("#side").classList.remove("open");
        } catch (a) {
            self.__eng && __eng(a);
        }
        marcarHost49("exp", "desemp"), vExp51(o).then(() => {
            "exp" === S.view && abas49("desemp", "exp");
        }), abas49("desemp", "exp");
        const t = $(".content");
        t && (t.scrollTop = 0);
    };
}

function pendencias51() {
    const a = EXP51.l.filter(a => "respondida" === a.status && !a.decisao), e = [];
    return emExp51().forEach(({c: a}) => [ 45, 90 ].forEach(o => {
        const t = diffD(hoje(), pd(dataMarco51(a, o)));
        t >= -3 && t <= 5 && !aval51(a, o) && e.push({
            c: a,
            m: o,
            dd: t
        });
    })), {
        dec: a,
        venc: e,
        lem: EXP51.l.filter(lembrar51)
    };
}

{
    const a = vDash;
    vDash = function(e) {
        const o = a.apply(this, arguments);
        try {
            if (!podeEditar()) return o;
            exp51Carregar().then(() => {
                if (!e.isConnected || $("#ex51-av", e)) return;
                const a = pendencias51();
                (a.dec.length || a.venc.length || a.lem.length) && (e.insertAdjacentHTML("afterbegin", `<section class="panel" id="ex51-av" style="border-left:4px solid var(--pri)"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><b>Avaliação da experiência</b><div class="hint">${[ a.dec.length ? `${a.dec.length} avaliação${a.dec.length > 1 ? "ões" : ""} respondida${a.dec.length > 1 ? "s" : ""} esperando sua decisão (${a.dec.slice(0, 3).map(a => esc(a.colabNome.split(" ")[0]) + " " + String(+a.media || 0).replace(".", ",")).join(", ")})` : "", a.venc.length ? `${a.venc.length} marco${a.venc.length > 1 ? "s" : ""} de experiência chegando sem avaliação (${a.venc.slice(0, 3).map(a => esc(a.c.nome.split(" ")[0]) + " " + a.m + "d").join(", ")})` : "", a.lem.length ? `${a.lem.length} com o gerente e o prazo terminando: lembre o gerente (${a.lem.slice(0, 3).map(a => esc(a.colabNome.split(" ")[0]) + " " + a.marco + "d").join(", ")})` : "" ].filter(Boolean).join(" · ")}</div></div><button class="btn sm" id="ex51-ir">Abrir</button></div></section>`), 
                $("#ex51-ir", e).onclick = () => go("exp"));
            });
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    };
}

setInterval(async () => {
    try {
        if (!S.user || !S.tenant || !podeEditar() || document.hidden) return;
        const a = new Set(EXP51.l.filter(a => "respondida" === a.status).map(a => a.id));
        await exp51Carregar(!0), EXP51.l.filter(e => "respondida" === e.status && !a.has(e.id) && EXP51.prim).forEach(a => toast(`${a.avaliador || a.gerente} avaliou ${a.colabNome.split(" ")[0]} (${a.marco} dias): nota ${String(+a.media || 0).replace(".", ",")} · ${sit51(+a.media || 0)[1]}.`)), 
        EXP51.prim = !0;
    } catch (a) {
        self.__eng && __eng(a);
    }
}, 18e4);
