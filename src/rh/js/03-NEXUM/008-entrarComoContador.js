async function entrarComoContador(a, e) {
    try {
        const e = await FB.db.doc(`tenants/${a}`).get();
        if (!e.exists) return toast("Esta empresa não está mais disponível.", !0);
        const o = FB.tenant(e);
        await FB.abrir(o.id, COLS), entrar(o, {
            id: CT.user.uid,
            nome: CT.perfil.nome,
            email: CT.perfil.email,
            role: "leitura",
            ativo: !0,
            contador: !0
        }), document.body.insertAdjacentHTML("beforeend", `<div id="ct-bar" role="status"><span>Acesso do contador · <b>${esc(o.nome || a)}</b> · somente leitura</span><button class="btn sm" id="ct-troca">Trocar empresa</button></div>`), 
        $("#ct-troca").onclick = () => {
            $("#ct-bar") && $("#ct-bar").remove(), sessionStorage.removeItem("nexum:sess"), 
            FB.fechar(), S.tenant = S.user = null, painelContador(CT.user, CT.perfil);
        };
    } catch (a) {
        FB.falhou(a);
    }
}

document.head.insertAdjacentHTML("beforeend", "<style>\n.ct-app{min-height:100vh;background:var(--bg,#F4F6FB)}.ct-top{display:flex;align-items:center;gap:12px;padding:12px 22px;background:#0A1733;color:#fff}.ct-marca{display:flex;align-items:center;gap:12px}.ct-marca .ct-tit{font-weight:600;opacity:.85;border-left:1px solid rgba(255,255,255,.25);padding-left:12px}\n.ct-who{display:flex;flex-direction:column;align-items:flex-end;line-height:1.2}.ct-who small{opacity:.7}.ct-top .btn.ghost{color:#fff;border-color:rgba(255,255,255,.3)}\n.ct-main .tabs{overflow-x:auto;white-space:nowrap;flex-wrap:nowrap}.ct-main{max-width:1040px;margin:0 auto;padding:22px 16px 60px}.ct-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}\n.ct-emp{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--card,#fff)}.ct-av{width:42px;height:42px;border-radius:12px;background:var(--pri-s,#E8F0FF);color:var(--pri-d,#0E43BF);display:grid;place-items:center;font-weight:800}\n#ct-bar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:900;display:flex;align-items:center;gap:12px;background:#0A1733;color:#fff;padding:8px 10px 8px 16px;border-radius:999px;box-shadow:0 10px 30px rgba(10,23,51,.3);font-size:13px;max-width:calc(100vw - 32px)}\n#ct-bar>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}#ct-bar .btn{flex:none}\n@media(max-width:640px){.ct-who{display:none}.ct-marca .ct-tit{display:none}#ct-bar{left:12px;right:84px;transform:none;bottom:18px;font-size:12px;border-radius:14px}}\n</style>");

{
    const a = renderAuth;
    renderAuth = function(e) {
        if (a(e), !FB_ON) return;
        const o = $(".pz-lk");
        $("#f-login") && o && !$("#b-cont") && o.insertAdjacentHTML("afterend", '<p class="pz-lk" style="margin-top:6px">É contador? <button type="button" id="b-cont">Acesso do contador</button></p>');
        const t = $("#b-cont");
        t && (t.onclick = telaCadastroContador), /[?&]contador=1/.test(location.search) && !renderAuth._ct && (renderAuth._ct = 1, 
        telaCadastroContador());
    };
}

Object.assign(ICO, {
    onb: '<path d="M4 20V6a2 2 0 0 1 2-2h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="m8 13 2.5 2.5L16 10"/>',
    risco: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    leis: '<path d="M12 3v18M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/><path d="M8 21h8"/>'
});

{
    const a = NAV.findIndex(a => "adm" === a[0]);
    NAV.splice(a + 1, 0, [ "onb", "Onboarding 30-60-90", R_RH, "CONTRATAÇÃO" ]);
    const e = NAV.findIndex(a => "desemp" === a[0]);
    NAV.splice(e + 1, 0, [ "risco", "Risco de saída (IA)", R_RH, "EQUIPE" ]);
    const o = NAV.findIndex(a => "ia" === a[0]);
    NAV.splice(o + 1, 0, [ "leis", "Pesquisa na legislação", R_TODOS, "FERRAMENTAS" ]);
}

const ONB_FASES = {
    pre: "Antes do primeiro dia",
    d1: "Primeiro dia",
    30: "Primeiros 30 dias",
    60: "Até 60 dias",
    90: "Até 90 dias"
}, ONB_RESP = {
    rh: "RH",
    gestor: "Gestor",
    colab: "Funcionário"
}, ONB_PADRAO = [ [ "pre", "rh", "Separar uniforme, crachá e EPI" ], [ "pre", "rh", "Liberar o acesso ao Portal do Colaborador" ], [ "pre", "rh", "Cadastrar a biometria e o celular de ponto" ], [ "pre", "gestor", "Avisar a equipe da chegada do novo colega" ], [ "d1", "gestor", "Apresentar a loja, a equipe e o padrinho" ], [ "d1", "rh", "Explicar regimento interno, horários e o ponto" ], [ "d1", "rh", "Entregar o kit e colher a assinatura dos termos" ], [ "d1", "colab", "Bater o primeiro ponto pelo aplicativo" ], [ "30", "gestor", "Treinamento de produtos e do sistema de vendas" ], [ "30", "colab", "Concluir os treinamentos obrigatórios no portal" ], [ "30", "gestor", "Conversa de acompanhamento dos 15 dias" ], [ "30", "rh", "Avaliação da experiência (45 dias)", "av45" ], [ "60", "gestor", "Acompanhar as metas e as primeiras vendas" ], [ "60", "gestor", "Dar o feedback do meio do período" ], [ "60", "colab", "Contar ao RH como está sendo a experiência" ], [ "90", "rh", "Avaliação final da experiência (90 dias)", "av90" ], [ "90", "rh", "Decidir a efetivação e avisar o funcionário" ], [ "90", "gestor", "Conversa de encerramento da integração" ] ], onbModelo = () => S.data.config.onbModelo && S.data.config.onbModelo.length ? S.data.config.onbModelo : ONB_PADRAO, onbDe = a => (S.data.onb || []).find(e => e.colabId === a), onbPct = a => {
    const e = a.tarefas || [];
    return e.length ? Math.round(e.filter(a => a.feito).length / e.length * 100) : 0;
}, avDe = (a, e) => (S.data.avaliacoes || []).find(o => o.colabId === a && String(o.fase) === String(e));

function onbSincAval(a) {
    let e = !1;
    return (a.tarefas || []).forEach(o => {
        if (o.acao && !o.feito) {
            const t = avDe(a.colabId, "av45" === o.acao ? "45" : "90");
            t && (o.feito = !0, o.em = t.em, o.por = t.por, e = !0);
        }
    }), e;
}

function iniciarOnb(a, e) {
    if (onbDe(a.id)) return onbDe(a.id);
    const o = {
        id: uid(),
        colabId: a.id,
        nome: a.nome,
        cargo: a.cargo || "",
        inicio: a.admissao || iso(hoje()),
        tarefas: onbModelo().map(([a, e, o, t]) => ({
            id: uid(),
            fase: String(a),
            resp: e,
            t: o,
            feito: !1,
            ...t ? {
                acao: t
            } : {}
        })),
        status: "andamento",
        criado: (new Date).toISOString(),
        por: S.user.nome
    };
    return S.data.onb = [ ...S.data.onb || [], o ], save("onb"), audit(`Iniciou o onboarding de ${a.nome}`), 
    e || toast(`Onboarding de ${primeiroNome(a.nome)} iniciado.`), o;
}

const primeiroNome = a => String(a || "").split(" ")[0];

function vOnb(a) {
    const e = podeEditar(), o = hoje(), t = ativos().filter(a => a.admissao && diffD(pd(a.admissao), o) <= 100 && diffD(pd(a.admissao), o) >= -30 && "pj" !== a.tipo), s = (S.data.onb || []).filter(a => "arquivado" !== a.status);
    let i = !1;
    s.forEach(a => {
        onbSincAval(a) && (i = !0);
    }), i && e && save("onb");
    const n = t.filter(a => !onbDe(a.id)), r = s.filter(a => "andamento" === a.status), d = a => {
        colabById(a.colabId);
        const e = pd(a.inicio), t = [];
        return [ [ "45", 44 ], [ "90", 89 ] ].forEach(([s, i]) => {
            if (!avDe(a.colabId, s)) {
                const a = diffD(o, addD(e, i));
                a <= 10 && t.push(`<span class="pill ${a < 0 ? "bad" : "warn"}">Avaliação ${s} dias ${a < 0 ? `atrasada ${-a}d` : 0 === a ? "hoje" : `em ${a}d`}</span>`);
            }
        }), t.join(" ");
    };
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Onboarding 30-60-90</h2><p class="hint" style="margin:0">Uma trilha para o novo funcionário: tarefas do RH, do gestor e do próprio funcionário, com as avaliações de 45 e 90 dias da experiência. O funcionário acompanha as tarefas dele no portal, em Minha agenda.</p></div>${e ? '<button class="btn sec" id="ob-mod">Editar modelo</button>' : ""}</div></section>\n    <div class="kpis" style="margin-bottom:14px"><div class="kpi"><b>${r.length}</b><span>em andamento</span></div><div class="kpi"><b>${n.length}</b><span>novatos sem trilha</span></div><div class="kpi"><b>${r.filter(a => d(a)).length}</b><span>com avaliação próxima</span></div><div class="kpi"><b>${s.filter(a => "concluido" === a.status).length}</b><span>concluídos</span></div></div>\n    ${n.length ? `<section class="panel" style="border-color:var(--warn)"><h2 style="margin-bottom:8px">Novatos sem onboarding</h2><ul class="list">${n.map(a => `<li><div class="t"><div><b>${esc(a.nome)}</b> · ${esc(a.cargo || "")}</div><div>Admissão ${fd(a.admissao)}</div></div>${e ? `<button class="btn sm" data-oi="${a.id}">Iniciar onboarding</button>` : ""}</li>`).join("")}</ul></section>` : ""}\n    <section class="panel"><h2 style="margin-bottom:10px">Trilhas</h2>${s.length ? `<div class="onb-grid">${s.sort((a, e) => ("andamento" === a.status ? 0 : 1) - ("andamento" === e.status ? 0 : 1) || e.inicio.localeCompare(a.inicio)).map(a => {
        const e = onbPct(a), t = (a => diffD(pd(a.inicio), o) + 1)(a);
        return `<button class="onb-c" data-oa="${a.id}"><div class="row" style="gap:8px"><b style="flex:1;text-align:left">${esc(a.nome)}</b>${"concluido" === a.status ? '<span class="pill ok">Concluído</span>' : `<span class="pill">${t < 1 ? `começa em ${1 - t}d` : `dia ${Math.min(t, 90)} de 90`}</span>`}</div><div class="hint" style="text-align:left">${esc(a.cargo || "")} · início ${fd(a.inicio)}</div>\n        <div class="onb-fases">${Object.keys(ONB_FASES).map(e => {
            const o = a.tarefas.filter(a => a.fase === e), t = o.filter(a => a.feito).length;
            return `<i class="${o.length && t === o.length ? "ok" : t ? "meio" : ""}" title="${ONB_FASES[e]}: ${t} de ${o.length}"></i>`;
        }).join("")}</div>\n        <div class="row" style="gap:6px;margin-top:6px"><span class="hint" style="flex:1;text-align:left">${e}% das tarefas</span>${d(a)}</div></button>`;
    }).join("")}</div>` : '<p class="hint" style="margin:0">Nenhuma trilha ainda. Ao admitir alguém, inicie o onboarding por aqui.</p>'}</section>`, 
    $$("[data-oi]", a).forEach(e => e.onclick = () => {
        const o = iniciarOnb(colabById(e.dataset.oi));
        vOnb(a), abrirOnb(o.id, () => vOnb(a));
    }), $$("[data-oa]", a).forEach(e => e.onclick = () => abrirOnb(e.dataset.oa, () => vOnb(a)));
    const l = $("#ob-mod", a);
    l && (l.onclick = () => modal("Modelo do onboarding", `<p class="hint" style="margin-top:0">Uma tarefa por linha, no formato <b>fase | responsável | tarefa</b>. Fases: pre, d1, 30, 60, 90. Responsável: rh, gestor ou colab. Vale para as próximas trilhas.</p><textarea class="inp" id="om-t" style="min-height:320px;font-family:monospace;font-size:13px">${esc(onbModelo().map(a => `${a[0]} | ${a[1]} | ${a[2]}${a[3] ? " | " + a[3] : ""}`).join("\n"))}</textarea>`, {
        size: "lg",
        foot: '<button class="btn sec" id="om-pad">Voltar ao padrão</button><button class="btn sec" data-close>Cancelar</button><button class="btn" id="om-ok">Salvar modelo</button>',
        onMount: a => {
            $("#om-pad", a).onclick = () => {
                $("#om-t", a).value = ONB_PADRAO.map(a => `${a[0]} | ${a[1]} | ${a[2]}${a[3] ? " | " + a[3] : ""}`).join("\n");
            }, $("#om-ok", a).onclick = () => {
                const e = $("#om-t", a).value.split("\n").map(a => a.split("|").map(a => a.trim())).filter(a => a.length >= 3 && ONB_FASES[a[0]] && ONB_RESP[a[1]] && a[2]).map(a => a[3] ? [ a[0], a[1], a[2], a[3] ] : [ a[0], a[1], a[2] ]);
                if (!e.length) return toast("Nenhuma linha válida.", !0);
                S.data.config.onbModelo = e, save("config"), audit("Alterou o modelo de onboarding"), 
                closeModal(), toast(`Modelo salvo com ${e.length} tarefas.`);
            };
        }
    }));
}

function abrirOnb(a, e) {
    let o = (S.data.onb || []).find(e => e.id === a);
    if (!o) return;
    const t = () => o = (S.data.onb || []).find(e => e.id === a) || o, s = colabById(o.colabId) || {
        id: o.colabId,
        nome: o.nome,
        admissao: o.inicio
    }, i = podeEditar(), n = pd(o.inicio), r = () => t() && Object.keys(ONB_FASES).map(a => {
        const e = o.tarefas.filter(e => e.fase === a);
        return e.length ? `<h3 style="margin:14px 0 6px">${ONB_FASES[a]} <span class="hint" style="font-weight:400">até ${fd(iso((a => ({
            pre: addD(n, -1),
            d1: n,
            30: addD(n, 29),
            60: addD(n, 59),
            90: addD(n, 89)
        }[a]))(a)))}</span></h3><ul class="list">${e.map(a => `<li><label class="row" style="gap:10px;flex:1;cursor:${i ? "pointer" : "default"}"><input type="checkbox" data-ot="${a.id}" ${a.feito ? "checked" : ""} ${i && !a.acao ? "" : "disabled"}><span style="flex:1"><span style="${a.feito ? "text-decoration:line-through;color:var(--mut)" : ""}">${esc(a.t)}</span><span class="hint" style="display:block">${ONB_RESP[a.resp]}${a.feito && a.por ? ` · feito por ${esc(a.por)} em ${fd(String(a.em || "").slice(0, 10))}` : ""}</span></span></label>${a.acao && !a.feito && i ? `<button class="btn sm" data-oav="${a.acao}">Avaliar</button>` : ""}${i && !a.acao ? `<button class="btn ghost sm" data-ox="${a.id}" aria-label="Remover tarefa">✕</button>` : ""}</li>`).join("")}</ul>` : "";
    }).join("");
    modal(`Onboarding · ${o.nome}`, `<div class="row" style="gap:10px"><span class="hint" style="flex:1">${esc(o.cargo || "")} · admissão ${fd(o.inicio)} · <b id="ob-p">${onbPct(o)}%</b> concluído</span>${i ? '<button class="btn ghost sm" id="ob-add">+ Tarefa</button>' : ""}</div><div id="ob-b">${r()}</div>`, {
        size: "lg",
        foot: (i ? '<button class="btn ghost sm" id="ob-del" style="color:var(--bad);margin-right:auto">Excluir trilha</button>' + ("concluido" === o.status ? '<button class="btn sec" id="ob-re">Reabrir</button>' : '<button class="btn sec" id="ob-fim">Marcar como concluído</button>') : "") + '<button class="btn" data-close>Fechar</button>',
        onClose: e,
        onMount: a => {
            const i = () => {
                $$("[data-ot]", a).forEach(e => e.onchange = () => {
                    t();
                    const s = o.tarefas.find(a => a.id === e.dataset.ot);
                    s.feito = e.checked, s.em = e.checked ? (new Date).toISOString() : "", s.por = e.checked ? S.user.nome : "", 
                    save("onb"), $("#ob-b", a).innerHTML = r(), $("#ob-p", a).textContent = onbPct(o) + "%", 
                    i(), 100 === onbPct(o) && "concluido" !== o.status && (o.status = "concluido", save("onb"), 
                    toast(`Onboarding de ${primeiroNome(o.nome)} concluído!`));
                }), $$("[data-ox]", a).forEach(e => e.onclick = () => {
                    t(), o.tarefas = o.tarefas.filter(a => a.id !== e.dataset.ox), save("onb"), $("#ob-b", a).innerHTML = r(), 
                    i();
                }), $$("[data-oav]", a).forEach(a => a.onclick = () => {
                    closeModal(!0), avaliarExperiencia(s, "av45" === a.dataset.oav ? "45" : "90", () => {
                        onbSincAval(o), save("onb"), abrirOnb(o.id, e);
                    });
                });
            };
            i();
            const n = $("#ob-add", a);
            n && (n.onclick = async () => {
                const e = await nxPrompt("Nova tarefa:");
                if (!e || !e.trim()) return;
                t();
                const s = await nxPrompt("Fase (pre, d1, 30, 60 ou 90):", "30");
                if (!ONB_FASES[s]) return toast("Fase inválida.", !0);
                const n = await nxPrompt("Responsável (rh, gestor ou colab):", "gestor");
                if (!ONB_RESP[n]) return toast("Responsável inválido.", !0);
                o.tarefas.push({
                    id: uid(),
                    fase: s,
                    resp: n,
                    t: e.trim().slice(0, 160),
                    feito: !1
                }), save("onb"), $("#ob-b", a).innerHTML = r(), i();
            });
            const d = $("#ob-fim", a);
            d && (d.onclick = () => {
                t(), o.status = "concluido", save("onb"), audit(`Concluiu o onboarding de ${o.nome}`), 
                closeModal();
            });
            const l = $("#ob-re", a);
            l && (l.onclick = () => {
                t(), o.status = "andamento", save("onb"), closeModal();
            });
            const c = $("#ob-del", a);
            c && (c.onclick = () => confirmar(`Excluir a trilha de ${o.nome}?`, () => {
                S.data.onb = S.data.onb.filter(a => a.id !== o.id), save("onb"), audit(`Excluiu o onboarding de ${o.nome}`), 
                closeModal();
            }, "Excluir", !0));
        }
    });
}

{
    const a = alertasGerais;
    alertasGerais = function() {
        const e = a();
        try {
            const a = hoje();
            (S.data.onb || []).filter(a => "andamento" === a.status).forEach(o => {
                [ [ "45", 44 ], [ "90", 89 ] ].forEach(([t, s]) => {
                    if (avDe(o.colabId, t)) return;
                    const i = diffD(a, addD(pd(o.inicio), s));
                    i <= 5 && i >= -20 && e.push({
                        p: i,
                        t: `Onboarding de ${o.nome}: avaliação de ${t} dias`,
                        s: i < 0 ? `Atrasada há ${-i} dia(s)` : `Prazo em ${fd(iso(addD(pd(o.inicio), s)))}`,
                        cls: i < 0 ? "bad" : "warn",
                        v: "onb"
                    });
                });
            });
        } catch (a) {}
        return e.sort((a, e) => a.p - e.p);
    };
}

function calcRisco() {
    const a = hoje(), e = ativos().filter(a => "pj" !== a.tipo), o = [ 0, 1, 2 ].map(e => iso(new Date(a.getFullYear(), a.getMonth() - e, 1)).slice(0, 7)).map(a => {
        try {
            return dadosDoMes(a).por;
        } catch (a) {
            return [];
        }
    }), t = iso(addD(a, -90)), s = iso(addD(a, -180)), i = {};
    return e.forEach(a => {
        const e = String(a.cargo || "").toLowerCase().trim();
        e && num(a.salario) && (i[e] = i[e] || []).push(num(a.salario));
    }), e.map(e => {
        const n = [], r = (a, e) => (n.push([ a, e ]), a);
        let d = 0;
        const l = o.map(a => a.find(a => a.id === e.id || a.nome === e.nome) || {}), c = l.reduce((a, e) => a + (e.faltas || 0), 0), p = l.reduce((a, e) => a + (e.atrasos || 0), 0);
        c >= 3 ? d += r(Math.min(25, 4 * c), `${c} faltas sem justificativa em 3 meses`) : c && (d += r(3 * c, `${c} falta(s) sem justificativa em 3 meses`)), 
        p >= 6 && (d += r(Math.min(15, p), `${p} atrasos em 3 meses`));
        const m = S.data.ocorr.filter(a => a.colabId === e.id && [ "advertencia", "suspensao" ].includes(a.tipo) && (a.data || "") >= s).length;
        m && (d += r(Math.min(20, 10 * m), `${m} advertência(s) ou suspensão(ões) em 6 meses`));
        const u = e.admissao ? diffD(pd(e.admissao), a) : 9999;
        u < 180 ? d += r(12, "Menos de 6 meses de empresa") : u > 365 && u < 730 && (d += r(4, "Entre 1 e 2 anos de casa (fase comum de saída)"));
        const v = (S.data.avaliacoes || []).filter(a => a.colabId === e.id).sort((a, e) => (e.em || "").localeCompare(a.em || ""))[0];
        v && [ "encerrar", "prorrogar" ].includes(v.recomendacao) && u < 120 && (d += r(15, `Avaliação da experiência: ${v.recomendacao}`));
        const b = (S.data.desempenho || []).filter(a => a.colabId === e.id && a.media).sort((a, e) => String(e.ciclo).localeCompare(String(a.ciclo)))[0];
        b && b.media < 2.75 && (d += r(15, `Desempenho abaixo do esperado (${String(b.media).replace(".", ",")})`));
        try {
            const a = statusFerias(e);
            "bad" === a.cls ? d += r(12, "Férias vencidas") : "warn" === a.cls && (d += r(6, "Férias para vencer"));
        } catch (a) {}
        const f = i[String(e.cargo || "").toLowerCase().trim()];
        if (f && f.length >= 2 && num(e.salario)) {
            const a = f.reduce((a, e) => a + e, 0) / f.length;
            num(e.salario) < .9 * a && (d += r(10, `Salário ${Math.round(100 * (1 - num(e.salario) / a))}% abaixo da média do cargo`));
        }
        const h = S.data.solic.filter(a => a.colabId === e.id && /recus|negad/.test(a.status || "") && (a.em || a.data || a.criado || "") >= t).length;
        return h && (d += r(Math.min(10, 5 * h), `${h} pedido(s) recusado(s) no portal em 90 dias`)), 
        d = Math.min(100, d), {
            c: e,
            s: d,
            f: n.sort((a, e) => e[0] - a[0]),
            nivel: d >= 55 ? [ "bad", "Alto" ] : d >= 30 ? [ "warn", "Médio" ] : [ "ok", "Baixo" ]
        };
    }).sort((a, e) => e.s - a.s);
}

function vRisco(a) {
    a.innerHTML = '<p class="hint">Calculando…</p>', setTimeout(() => {
        const e = calcRisco(), o = e.filter(a => "Alto" === a.nivel[1]), t = e.filter(a => "Médio" === a.nivel[1]);
        a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Risco de saída</h2><p class="hint" style="margin:0">Junta faltas, atrasos, advertências, tempo de casa, avaliações, férias, salário em relação ao cargo e pedidos recusados para apontar quem pode pedir demissão. Não usa idade, sexo, gravidez, saúde nem atestados.</p></div><button class="btn" id="rk-ia">Análise da IA</button></div></section>\n      <div class="kpis" style="margin-bottom:14px"><div class="kpi"><b style="color:var(--bad)">${o.length}</b><span>risco alto</span></div><div class="kpi"><b>${t.length}</b><span>risco médio</span></div><div class="kpi"><b>${e.length - o.length - t.length}</b><span>risco baixo</span></div><div class="kpi"><b>${e.length}</b><span>funcionários analisados</span></div></div>\n      <section class="panel"><div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th class="n">Pontos</th><th>Risco</th><th>Por quê</th><th></th></tr></thead><tbody>${e.map(a => `<tr><td><b>${esc(a.c.nome)}</b><div class="hint">${esc(a.c.cargo || "")}</div></td><td class="n"><b>${a.s}</b></td><td><span class="pill ${a.nivel[0]}">${a.nivel[1]}</span></td><td class="hint">${a.f.length ? a.f.slice(0, 3).map(a => esc(a[1])).join(" · ") : "Nenhum sinal de alerta"}</td><td class="n">${a.s >= 30 ? `<button class="btn sec sm" data-rk="${a.c.id}">Plano de ação</button>` : ""}</td></tr>`).join("") || '<tr><td colspan="5" class="hint">Nenhum funcionário ativo.</td></tr>'}</tbody></table></div>\n      <p class="note">É um apoio para o RH conversar com a pessoa a tempo, não uma decisão. Os pontos somam sinais do próprio sistema; confira os dados antes de agir.</p></section>`;
        const s = async (a, e) => {
            modal(e, '<div id="rk-r"><p class="hint">A IA está analisando…</p></div>', {
                size: "lg"
            });
            const o = a.map(a => ({
                nome: a.c.nome.split(" ")[0],
                cargo: a.c.cargo || "",
                mesesDeEmpresa: a.c.admissao ? Math.floor(diffD(pd(a.c.admissao), hoje()) / 30) : null,
                pontos: a.s,
                risco: a.nivel[1],
                sinais: a.f.map(a => a[1])
            }));
            try {
                const e = await perguntarIA([ {
                    role: "user",
                    content: `Funcionários com sinais de risco de pedir demissão (empresa: ${S.tenant.nome}, varejo no Brasil):\n${JSON.stringify(o, null, 1)}\n\nPara ${a.length > 1 ? "cada pessoa" : "esta pessoa"}: 1) a causa mais provável em uma frase; 2) duas ações práticas e baratas que o RH ou o gestor podem fazer nesta semana; 3) como abrir a conversa (uma frase). ${a.length > 1 ? "No fim, uma recomendação geral para a empresa." : ""}`
                } ], "Você é um consultor de RH brasileiro especializado em retenção de funcionários no varejo. Responda em português do Brasil, de forma direta e respeitosa, em tópicos curtos. Nunca sugira demitir antes de conversar, não faça suposições sobre saúde, gravidez, idade ou vida pessoal, e respeite a CLT."), t = $("#rk-r");
                t && (t.innerHTML = `<div style="line-height:1.6">${mdLeve(e)}</div><p class="note">Sugestões geradas por IA a partir dos sinais do sistema. Use como ponto de partida.</p>`);
            } catch (a) {
                const e = $("#rk-r");
                e && (e.innerHTML = NEXUM.ia ? `<p style="color:var(--bad)">${esc(a.message || "Falha na IA.")}</p>` : semChaveIA());
            }
        };
        $("#rk-ia", a).onclick = () => {
            const a = e.filter(a => a.s >= 30).slice(0, 10);
            if (!a.length) return toast("Ninguém com risco médio ou alto agora. Bom sinal!");
            s(a, "Análise da IA: risco de saída");
        }, $$("[data-rk]", a).forEach(a => a.onclick = () => {
            const o = e.find(e => e.c.id === a.dataset.rk);
            s([ o ], `Plano de ação · ${o.c.nome}`);
        });
    }, 30);
}

const PL = "https://www.planalto.gov.br/ccivil_03/", CLT_U = PL + "decreto-lei/del5452.htm", CF_U = PL + "constituicao/constituicao.htm", LEIS = [ [ "Férias: direito e duração", "ferias periodo aquisitivo 30 dias faltas reduzem", "CLT, arts. 129 e 130", "Depois de cada 12 meses de trabalho (período aquisitivo), o empregado tem direito a 30 dias corridos de férias. Faltas sem justificativa no período reduzem as férias: até 5 faltas, 30 dias; de 6 a 14, 24 dias; de 15 a 23, 18 dias; de 24 a 32, 12 dias; acima de 32, perde o direito.", CLT_U + "#art129" ], [ "Férias: quando conceder e fracionar", "ferias periodo concessivo fracionar dividir tres periodos 14 dias 5 dias feriado", "CLT, art. 134", "As férias devem ser concedidas nos 12 meses seguintes ao período aquisitivo (período concessivo). Com a concordância do empregado, podem ser divididas em até 3 períodos: um com pelo menos 14 dias corridos e os outros com pelo menos 5 dias cada. É proibido começar as férias nos 2 dias antes de feriado ou do repouso semanal.", CLT_U + "#art134" ], [ "Férias: aviso e pagamento", "ferias aviso 30 dias antecedencia pagamento dois dias antes terco constitucional", "CLT, arts. 135 e 145; CF, art. 7º, XVII", "O aviso de férias deve ser dado por escrito com pelo menos 30 dias de antecedência. O pagamento (salário das férias + 1/3 constitucional) deve ser feito até 2 dias antes do início. O atraso gera multa administrativa; a antiga punição de pagar em dobro pela Súmula 450 do TST foi derrubada pelo STF (ADPF 501).", CLT_U + "#art145" ], [ "Férias em dobro", "ferias vencidas dobro fora do prazo concessivo", "CLT, art. 137", "Se as férias forem concedidas depois do fim do período concessivo, a empresa paga em dobro a remuneração dos dias que passaram do prazo.", CLT_U + "#art137" ], [ "Abono pecuniário (vender férias)", "vender ferias abono pecuniario 10 dias um terco", "CLT, art. 143", "O empregado pode converter 1/3 das férias (normalmente 10 dias) em dinheiro. O pedido deve ser feito até 15 dias antes do fim do período aquisitivo; depois disso, depende de a empresa aceitar.", CLT_U + "#art143" ], [ "13º salário", "decimo terceiro 13 gratificacao natalina parcelas novembro dezembro", "Lei 4.090/1962 e Lei 4.749/1965", "Vale 1/12 da remuneração por mês trabalhado (fração de 15 dias ou mais conta como mês). A 1ª parcela é paga entre fevereiro e 30 de novembro (ou junto com as férias, se o empregado pedir em janeiro) e a 2ª até 20 de dezembro, com os descontos de INSS e IRRF.", PL + "leis/l4749.htm" ], [ "Aviso prévio", "aviso previo proporcional 30 dias 3 dias por ano 90 dias reducao 2 horas 7 dias", "CF, art. 7º, XXI; CLT, arts. 487 e 488; Lei 12.506/2011", "Mínimo de 30 dias, com mais 3 dias por ano completo de empresa, até 90 dias (a proporcionalidade é a favor do empregado). No aviso trabalhado dado pela empresa, o empregado escolhe entre sair 2 horas mais cedo todo dia ou faltar 7 dias corridos, sem desconto.", PL + "_ato2011-2014/2011/lei/l12506.htm" ], [ "Jornada de trabalho", "jornada 8 horas 44 horas 42 horas 40 horas semanais limite carga horaria escala 5x2 6x1 folgas repouso emenda 141", "CF, art. 7º, XIII e XV (EC 141/2026); Decreto 13.173/2026; CLT, art. 58", "A jornada normal é de até 8 horas por dia e 42 horas por semana desde 16/12/2026, e de 40 horas a partir de 16/12/2027, sem redução de salário. São 2 dias de repouso semanal remunerado, um de preferência no domingo. Até 15/12/2026 o limite era de 44 horas. Convenção coletiva pode tratar de regras específicas da categoria.", CF_U ], [ "Horas extras", "hora extra 50% adicional duas horas por dia", "CF, art. 7º, XVI; CLT, art. 59", "Podem ser feitas até 2 horas extras por dia, por acordo individual, convenção ou acordo coletivo. O adicional mínimo é de 50% sobre a hora normal (a convenção coletiva pode prever mais). Domingos e feriados sem folga compensatória costumam ter 100%.", CLT_U + "#art59" ], [ "Banco de horas", "banco de horas compensacao 6 meses um ano acordo individual", "CLT, art. 59, §§ 2º, 5º e 6º", "Por acordo individual escrito, as horas devem ser compensadas em até 6 meses. Por acordo ou convenção coletiva, em até 1 ano. A compensação dentro do mesmo mês pode ser feita por acordo individual, até tácito. Horas não compensadas no prazo são pagas como extras.", CLT_U + "#art59" ], [ "Intervalo para almoço (intrajornada)", "intervalo almoco intrajornada 1 hora 15 minutos 30 minutos", "CLT, arts. 71 e 611-A, III", "Jornada acima de 6 horas: intervalo de no mínimo 1 hora e no máximo 2 horas. Entre 4 e 6 horas: 15 minutos. Se o intervalo não for concedido, a empresa paga só o tempo que faltou, com 50% de adicional (natureza indenizatória). Convenção coletiva pode reduzir para 30 minutos.", CLT_U + "#art71" ], [ "Intervalo entre jornadas (interjornada)", "interjornada 11 horas descanso entre jornadas", "CLT, art. 66", "Entre o fim de uma jornada e o início da próxima deve haver pelo menos 11 horas seguidas de descanso.", CLT_U + "#art66" ], [ "Descanso semanal remunerado (DSR) e domingos", "dsr descanso semanal domingo folga comercio tres semanas", "CLT, art. 67; Lei 605/1949; Lei 10.101/2000, art. 6º", "Todo empregado tem 24 horas seguidas de descanso por semana, de preferência no domingo. No comércio, o repouso deve cair no domingo pelo menos uma vez a cada 3 semanas, respeitada a convenção coletiva.", PL + "leis/l10101.htm" ], [ "Feriados", "feriado trabalho em feriado dobro folga compensatoria comercio", "Lei 605/1949, art. 9º; Lei 10.101/2000, art. 6º-A", "Trabalho em feriado sem folga compensatória deve ser pago em dobro. No comércio, o trabalho em feriados depende de autorização em convenção coletiva e da lei municipal.", PL + "leis/l0605.htm" ], [ "Adicional noturno", "noturno 22h 5h 20% hora reduzida 52 minutos", "CLT, art. 73", "No trabalho urbano, das 22h às 5h, o adicional mínimo é de 20% e a hora noturna é reduzida: 52 minutos e 30 segundos contam como uma hora.", CLT_U + "#art73" ], [ "Registro de ponto", "ponto registro obrigatorio 20 empregados portaria 671 rep ponto por excecao", "CLT, art. 74, §§ 2º e 4º; Portaria MTP 671/2021", "O registro de entrada e saída é obrigatório para estabelecimentos com mais de 20 empregados. É permitido o ponto por exceção por acordo individual ou coletivo. Os sistemas eletrônicos (REP-C, REP-A e REP-P) seguem a Portaria MTP 671/2021.", CLT_U + "#art74" ], [ "Contrato de experiência", "experiencia 45 dias 90 dias prorrogacao uma vez", "CLT, arts. 443, 445 e 451", "O contrato de experiência dura no máximo 90 dias e pode ser prorrogado uma única vez dentro desse limite (por exemplo, 45 + 45). Se passar do prazo ou for prorrogado mais de uma vez, vira contrato por prazo indeterminado.", CLT_U + "#art445" ], [ "Prazo para pagar a rescisão", "rescisao prazo 10 dias multa art 477 verbas rescisorias", "CLT, art. 477, §§ 6º e 8º", "As verbas da rescisão e a entrega dos documentos devem acontecer em até 10 dias contados do fim do contrato, em qualquer modalidade. O atraso gera multa a favor do empregado no valor de um salário.", CLT_U + "#art477" ], [ "Justa causa", "justa causa demissao falta grave improbidade desidia abandono insubordinacao", "CLT, art. 482", "Hipóteses: improbidade, incontinência de conduta ou mau procedimento, negociação habitual concorrente, condenação criminal sem suspensão da pena, desídia, embriaguez habitual ou em serviço, violação de segredo, indisciplina ou insubordinação, abandono de emprego, ofensas ou agressões, jogos de azar e perda da habilitação profissional por conduta dolosa. A punição deve ser imediata e proporcional.", CLT_U + "#art482" ], [ "Rescisão indireta", "rescisao indireta falta grave do empregador", "CLT, art. 483", "O empregado pode considerar o contrato rescindido quando a empresa comete falta grave, como exigir serviços além das forças, tratar com rigor excessivo, não cumprir o contrato (por exemplo, atrasar salários) ou ofender a honra do empregado.", CLT_U + "#art483" ], [ "Demissão por acordo", "acordo comum demissao 484-a metade aviso 20% fgts 80%", "CLT, art. 484-A", "No acordo entre empresa e empregado, são devidos pela metade o aviso prévio indenizado e a multa do FGTS (20%); as demais verbas são integrais. O empregado saca até 80% do FGTS e não tem direito ao seguro-desemprego.", CLT_U + "#art484a" ], [ "FGTS: depósito e multa de 40%", "fgts 8% deposito multa 40% demissao sem justa causa aprendiz 2% dia 20", "Lei 8.036/1990, arts. 15 e 18", "O depósito é de 8% da remuneração (2% para aprendiz), até o dia 20 do mês seguinte, pelo FGTS Digital. Na dispensa sem justa causa, a empresa paga multa de 40% sobre o saldo do FGTS do contrato.", PL + "leis/l8036consol.htm" ], [ "Seguro-desemprego", "seguro desemprego carencia 12 meses 9 meses 6 meses", "Lei 7.998/1990, art. 3º", "Tem direito quem foi dispensado sem justa causa e trabalhou com carteira: pelo menos 12 meses nos últimos 18 na 1ª solicitação, 9 meses nos últimos 12 na 2ª e 6 meses nas seguintes.", PL + "leis/l7998.htm" ], [ "Estabilidade da gestante", "gestante gravida estabilidade 5 meses apos parto aviso previo", 'ADCT, art. 10, II, "b"; CLT, art. 391-A', "A empregada gestante não pode ser dispensada sem justa causa desde a confirmação da gravidez até 5 meses após o parto, inclusive se a gravidez for confirmada durante o aviso prévio.", CF_U ], [ "Estabilidade por acidente de trabalho", "acidente trabalho estabilidade 12 meses auxilio doenca acidentario", "Lei 8.213/1991, art. 118", "Quem sofreu acidente de trabalho tem garantia de emprego por 12 meses depois do fim do auxílio-doença acidentário.", PL + "leis/l8213cons.htm" ], [ "Afastamento por doença: 15 primeiros dias", "atestado afastamento doenca 15 dias inss auxilio", "Lei 8.213/1991, art. 60, § 3º", "Nos primeiros 15 dias de afastamento por doença, a empresa paga o salário. A partir do 16º dia, o empregado é encaminhado ao INSS.", PL + "leis/l8213cons.htm" ], [ "CIPA: estabilidade", "cipa estabilidade cipeiro nr 5 mandato um ano", 'ADCT, art. 10, II, "a"; CLT, art. 165; NR-5', "O empregado eleito para a CIPA tem garantia de emprego desde o registro da candidatura até 1 ano após o fim do mandato.", CLT_U + "#art165" ], [ "Licença-maternidade", "licenca maternidade 120 dias 180 empresa cidada consultas amamentacao", "CF, art. 7º, XVIII; CLT, arts. 392 e 396; Lei 11.770/2008", "120 dias de licença, que podem chegar a 180 na empresa que aderiu ao Programa Empresa Cidadã. A gestante pode se ausentar para pelo menos 6 consultas e exames. Até o bebê completar 6 meses, tem direito a dois descansos de meia hora por dia para amamentar.", CLT_U + "#art392" ], [ "Licença-paternidade", "licenca paternidade 5 dias 20 dias empresa cidada pai", "ADCT, art. 10, § 1º; Lei 11.770/2008", "5 dias corridos, ou 20 dias na empresa do Programa Empresa Cidadã. O tema passou por mudanças recentes no Congresso: confira o texto em vigor antes de aplicar.", PL + "_ato2007-2010/2008/lei/l11770.htm" ], [ "Faltas justificadas por lei", "falta justificada casamento falecimento obito luto doacao sangue consulta filho", "CLT, art. 473", "Exemplos: até 2 dias consecutivos por falecimento de cônjuge, pais, filhos, irmãos ou dependente; até 3 dias por casamento; 1 dia a cada 12 meses para doar sangue; 1 dia por ano para acompanhar filho de até 6 anos ao médico; até 3 dias a cada 12 meses para exames preventivos de câncer; dias de comparecimento à Justiça. A convenção coletiva pode ampliar.", CLT_U + "#art473" ], [ "Vale-transporte", "vale transporte desconto 6% salario basico", "Lei 7.418/1985, art. 4º", "A empresa antecipa o vale-transporte para o deslocamento casa-trabalho e pode descontar até 6% do salário básico do empregado; o que passar disso é custo da empresa. O empregado pode recusar o benefício por escrito.", PL + "leis/l7418.htm" ], [ "Pagamento do salário", "salario pagamento quinto dia util atraso", "CLT, art. 459, § 1º", "O salário mensal deve ser pago até o 5º dia útil do mês seguinte ao trabalhado.", CLT_U + "#art459" ], [ "Descontos no salário", "desconto salario dano prejuizo autorizado", "CLT, art. 462", "Só são permitidos descontos previstos em lei, no contrato ou em convenção coletiva (e adiantamentos). Desconto por dano causado pelo empregado só se houver acordo prévio ou se ele agiu com intenção (dolo).", CLT_U + "#art462" ], [ "Equiparação salarial", "equiparacao salarial mesma funcao diferenca salario", "CLT, art. 461", "Quem faz a mesma função, com o mesmo valor, no mesmo estabelecimento, deve receber o mesmo salário, desde que a diferença de tempo na função não passe de 2 anos e na empresa não passe de 4 anos. Plano de cargos e salários afasta a regra.", CLT_U + "#art461" ], [ "Insalubridade", "insalubridade 10% 20% 40% salario minimo nr 15", "CLT, art. 192; NR-15", "O adicional é de 40%, 20% ou 10% do salário mínimo, conforme o grau (máximo, médio ou mínimo) apontado em laudo técnico.", CLT_U + "#art192" ], [ "Periculosidade", "periculosidade 30% motoboy motociclista inflamaveis eletricidade nr 16", "CLT, art. 193; NR-16", "O adicional é de 30% sobre o salário básico, para atividades com inflamáveis, explosivos, energia elétrica, segurança patrimonial com risco de violência e trabalho com motocicleta.", CLT_U + "#art193" ], [ "Suspensão disciplinar", "suspensao disciplinar 30 dias punicao", "CLT, art. 474", "A suspensão não pode passar de 30 dias consecutivos; acima disso, caracteriza dispensa sem justa causa. Os dias de suspensão não são pagos.", CLT_U + "#art474" ], [ "Advertência", "advertencia verbal escrita poder diretivo punicao", "Poder diretivo do empregador (CLT, art. 2º)", "A CLT não detalha a advertência: ela vem do poder de direção da empresa. Boas práticas: ser imediata, proporcional à falta, por escrito e com a assinatura do empregado (ou de testemunhas, se ele recusar).", CLT_U + "#art2" ], [ "Trabalho intermitente", "intermitente convocacao 3 dias valor hora", "CLT, art. 452-A", "Contrato escrito com valor-hora não inferior ao do salário mínimo (ou ao dos colegas na mesma função). A convocação é feita com pelo menos 3 dias corridos de antecedência e o empregado tem 1 dia útil para responder.", CLT_U + "#art452a" ], [ "Teletrabalho (home office)", "teletrabalho home office remoto equipamentos", "CLT, arts. 75-A a 75-F", "O teletrabalho deve constar no contrato. A responsabilidade por equipamentos e despesas é definida em contrato escrito. A mudança do presencial para o teletrabalho exige acordo; a volta ao presencial pode ser decidida pela empresa com 15 dias de transição.", CLT_U + "#art75a" ], [ "Jovem aprendiz", "aprendiz cota 5% 15% 14 24 anos 2 anos 6 horas", "CLT, arts. 428 a 433", "Contrato especial para pessoas de 14 a 24 anos (sem limite para pessoa com deficiência), por até 2 anos, com formação técnica. Empresas de médio e grande porte devem ter de 5% a 15% de aprendizes nas funções que exigem formação. Jornada de até 6 horas diárias.", CLT_U + "#art428" ], [ "Estágio", "estagio estagiario 6 horas 30 horas bolsa recesso 2 anos", "Lei 11.788/2008", "Exige termo de compromisso com a escola. Jornada de até 6 horas diárias e 30 semanais (ensino superior, profissional e médio regular). Máximo de 2 anos na mesma empresa. Recesso de 30 dias a cada 1 ano. No estágio não obrigatório, bolsa e auxílio-transporte são obrigatórios.", PL + "_ato2007-2010/2008/lei/l11788.htm" ], [ "Uniforme", "uniforme vestimenta higienizacao padrao", "CLT, art. 456-A", "A empresa define o padrão de vestimenta. A lavagem do uniforme é do empregado, salvo quando exigir produtos ou procedimentos diferentes dos usados em roupas comuns.", CLT_U + "#art456a" ], [ "Tempo que não conta como jornada", "troca de uniforme lanche tempo a disposicao jornada", "CLT, art. 4º, § 2º", "Não conta como tempo à disposição quando o empregado fica na empresa por escolha própria: descanso, lanche, estudo, higiene pessoal e troca de roupa quando não é obrigatória a troca no local.", CLT_U + "#art4" ], [ "Exames ocupacionais (ASO)", "aso exame admissional demissional periodico nr 7 pcmso", "NR-7 (PCMSO)", "Admissional: antes de começar a trabalhar. Periódico: conforme o PCMSO (em geral anual ou a cada 2 anos). Demissional: em até 10 dias depois do fim do contrato, dispensado se o último exame foi feito há menos de 135 dias (graus de risco 1 e 2) ou 90 dias (graus 3 e 4).", "https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes" ], [ "eSocial na admissão", "esocial admissao s-2200 prazo dia anterior", "Leiautes do eSocial (S-2200)", "O evento de admissão (S-2200) deve ser enviado até o dia anterior ao início das atividades. Exames, afastamentos e desligamentos também têm eventos e prazos próprios.", "https://www.gov.br/esocial/pt-br" ], [ "Convenção coletiva x lei", "convencao coletiva acordo coletivo negociado sobre legislado 611-a", "CLT, arts. 611-A e 611-B", "A convenção ou o acordo coletivo prevalece sobre a lei em temas como banco de horas anual, intervalo de 30 minutos, plano de cargos e troca de feriado. Não podem reduzir direitos do art. 611-B, como FGTS, 13º, férias e salário mínimo.", CLT_U + "#art611a" ], [ "Prescrição trabalhista", "prescricao 2 anos 5 anos acao trabalhista prazo", "CF, art. 7º, XXIX", "O empregado pode cobrar direitos dos últimos 5 anos, desde que entre com a ação em até 2 anos depois do fim do contrato.", CF_U ], [ "Gorjetas", "gorjeta taxa de servico 10%", "CLT, art. 457, §§ 3º e seguintes", "Gorjeta (inclusive a taxa de serviço cobrada na nota) pertence aos empregados e deve ser registrada e anotada; a forma de rateio segue a convenção coletiva ou assembleia.", CLT_U + "#art457" ], [ "LGPD: dados dos funcionários", "lgpd dados pessoais funcionario biometria sensivel consentimento", "Lei 13.709/2018, arts. 7º e 11", "Dados do empregado podem ser tratados para cumprir obrigação legal e executar o contrato. Biometria e dados de saúde são sensíveis: só para finalidades legais ou com consentimento específico, com segurança e acesso restrito.", PL + "_ato2015-2018/2018/lei/l13709.htm" ] ].map(([a, e, o, t, s], i) => ({
    id: i,
    tema: a,
    tags: e,
    norma: o,
    resumo: t,
    url: s
})), normT = a => String(a || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function buscarLeis(a) {
    const e = normT(a).split(/[^a-z0-9]+/).filter(a => a.length > 1 && ![ "de", "da", "do", "das", "dos", "em", "na", "no", "um", "uma", "por", "para", "com", "que", "qual", "como", "quando", "o", "a", "e", "se", "eu", "meu", "minha", "pode", "tem", "quantos", "quanto" ].includes(a));
    return e.length ? LEIS.map(a => {
        const o = normT(a.tema), t = normT(a.tags), s = normT(a.resumo + " " + a.norma);
        let i = 0;
        return e.forEach(a => {
            o.includes(a) && (i += 3), t.includes(a) && (i += 2), s.includes(a) && (i += 1);
        }), [ i, a ];
    }).filter(a => a[0] > 0).sort((a, e) => e[0] - a[0]).map(a => a[1]) : [];
}

function vLeis(a) {
    a.innerHTML = `<section class="panel lx-busca"><h2 style="margin:0 0 6px">Pesquisa na legislação trabalhista</h2><p class="hint" style="margin:0 0 12px">Digite o assunto e veja a regra, o artigo da lei e o link para o texto oficial no Planalto.</p>\n    <div class="row" style="gap:8px"><input class="inp" id="lx-q" placeholder="Ex.: quantos dias de férias com 10 faltas?" style="flex:1" autocomplete="off"><button class="btn" id="lx-ia">Perguntar à IA</button></div>\n    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${[ "férias fracionadas", "prazo da rescisão", "banco de horas", "intervalo de almoço", "aviso prévio", "gestante", "hora extra", "experiência 45 dias", "falta por casamento", "vale-transporte" ].map(a => `<button class="btn ghost sm" data-lq="${esc(a)}">${esc(a)}</button>`).join("")}</div></section>\n    <div id="lx-ia-r"></div><div id="lx-r"></div><p class="note">Resumos em linguagem simples, para consulta rápida. Antes de decidir, confira o texto oficial e a convenção coletiva da sua categoria, que pode garantir mais direitos.</p>`;
    const e = a => `<article class="panel lx-card"><div class="row" style="gap:8px;align-items:flex-start"><h3 style="margin:0;flex:1">${esc(a.tema)}</h3><span class="pill pri">${esc(a.norma)}</span></div><p style="margin:8px 0 10px;line-height:1.6">${esc(a.resumo)}</p><a class="btn ghost sm" href="${a.url}" target="_blank" rel="noopener">Ler o texto oficial</a></article>`, o = $("#lx-q", a), t = $("#lx-r", a), s = () => {
        const a = o.value.trim();
        if (!a) return void (t.innerHTML = `<h3 class="hint" style="margin:14px 2px 8px;font-weight:600">Todos os temas (${LEIS.length})</h3>` + LEIS.map(e).join(""));
        const s = buscarLeis(a);
        t.innerHTML = s.length ? `<h3 class="hint" style="margin:14px 2px 8px;font-weight:600">${s.length} resultado(s)</h3>` + s.map(e).join("") : '<div class="panel empty"><b>Nada encontrado na base</b>Tente outras palavras ou clique em "Perguntar à IA".</div>';
    };
    let i;
    o.oninput = () => {
        clearTimeout(i), i = setTimeout(s, 150);
    }, o.onkeydown = e => {
        "Enter" === e.key && $("#lx-ia", a).click();
    }, $$("[data-lq]", a).forEach(a => a.onclick = () => {
        o.value = a.dataset.lq, s();
    }), $("#lx-ia", a).onclick = async () => {
        const e = o.value.trim();
        if (e.length < 4) return toast("Escreva a pergunta.", !0);
        const t = buscarLeis(e).slice(0, 6), s = $("#lx-ia-r", a);
        s.innerHTML = '<section class="panel" style="border-color:var(--pri)"><b>Resposta da IA</b><p class="hint" style="margin:6px 0 0">Consultando…</p></section>';
        try {
            const a = await perguntarIA([ {
                role: "user",
                content: `Pergunta do RH: ${e}\n\nTrechos da base de legislação do sistema (use como referência principal):\n${t.map(a => `- ${a.tema} (${a.norma}): ${a.resumo}`).join("\n") || "(nenhum trecho encontrado)"}`
            } ], "Você é um especialista em direito do trabalho brasileiro que ajuda o RH de pequenas empresas. Responda em português do Brasil, em até 8 linhas, de forma prática. Sempre cite o artigo e a lei (CLT, Constituição, leis específicas, NRs). Se a resposta depender da convenção coletiva ou de detalhes do caso, diga isso. Se não tiver certeza, diga que não tem certeza e recomende consultar um advogado trabalhista. Não invente números de artigos.");
            s.innerHTML = `<section class="panel" style="border-color:var(--pri)"><b>Resposta da IA</b><div style="margin-top:6px;line-height:1.6">${mdLeve(a)}</div><p class="note" style="margin-bottom:0">Gerado por IA. Confira no texto oficial antes de aplicar.</p></section>`;
        } catch (a) {
            s.innerHTML = NEXUM.ia ? `<section class="panel"><p style="color:var(--bad);margin:0">${esc(a.message || "Falha na IA.")}</p></section>` : semChaveIA();
        }
    }, s(), setTimeout(() => o.focus(), 50);
}

const NOV_TAG = {
    novidade: [ "pri", "Novidade" ],
    melhoria: [ "ok", "Melhoria" ],
    correcao: [ "warn", "Correção" ]
};

async function lerNovidadesPlat(a) {
    if (!FB_ON) return [];
    try {
        return (await FB.db.collection("novidades").where("sistemas", "array-contains", a).get()).docs.map(a => ({
            id: a.id,
            ...a.data()
        })).filter(a => !1 !== a.publicado).sort((a, e) => (e.em || "").localeCompare(a.em || ""));
    } catch (a) {
        return [];
    }
}

function modalNovidades(a, e) {
    modal(e || "Novidades do NEXUM", a.length ? a.slice(0, 15).map(a => `<article style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="row" style="gap:8px"><span class="pill ${(NOV_TAG[a.tag] || NOV_TAG.novidade)[0]}">${(NOV_TAG[a.tag] || NOV_TAG.novidade)[1]}</span><b style="flex:1">${esc(a.titulo)}</b><span class="hint">${fd(String(a.em || "").slice(0, 10))}</span></div><p style="margin:6px 0 0;line-height:1.55;white-space:pre-wrap">${esc(a.texto || "")}</p></article>`).join("") : '<p class="hint">Nenhuma novidade publicada ainda.</p>', {
        foot: '<button class="btn" data-close>Entendi</button>'
    });
}

async function novidadesRH() {
    if (!S.user || S.user.contador) return;
    const a = await lerNovidadesPlat("rh");
    S.novid = a;
    const e = `nexum:novid:${S.user.id}`, o = new Set(JSON.parse(localStorage.getItem(e) || "[]")), t = a.filter(a => !o.has(a.id));
    localStorage.setItem(e, JSON.stringify(a.map(a => a.id))), localStorage.getItem(e + ":ini") ? t.slice(0, 5).reverse().forEach(a => notificar({
        id: "nov_" + a.id,
        tipo: "nexum",
        titulo: `${(NOV_TAG[a.tag] || NOV_TAG.novidade)[1]}: ${a.titulo}`,
        texto: a.texto || "",
        rota: "novid",
        botao: "Ver novidades"
    })) : localStorage.setItem(e + ":ini", "1");
}

function seloSituacao() {
    const a = $("header.top");
    if (!a || !S.tenant) return;
    const e = licenca(), o = !S.tenant.suspenso && !e.bloqueada && e.ativa, t = o ? "ATIVO" : "INATIVO", s = o ? e.trial ? `Teste grátis ativo até ${fd(S.tenant.expira)}` : `Assinatura ativa até ${fd(S.tenant.expira)}` : S.tenant.suspenso ? "Acesso suspenso pela NEXUM" : e.bloqueada ? "Acesso bloqueado por falta de pagamento" : `Licença vencida em ${fd(S.tenant.expira)}: somente leitura`;
    let i = $("#b-st");
    const n = $("#b-notif") || $("#b-aten");
    if (!i) {
        const e = '<button class="tb" id="b-st" type="button"></button>';
        n ? n.insertAdjacentHTML("beforebegin", e) : a.insertAdjacentHTML("beforeend", e), 
        i = $("#b-st"), i.onclick = () => {
            S.view = "config", go("config");
        };
    }
    i.dataset.v !== t + s && (i.dataset.v = t + s, i.className = "tb st-" + (o ? "on" : "off"), 
    i.title = s, i.setAttribute("aria-label", `Situação da conta: ${t}. ${s}`), i.innerHTML = `<i></i>${t}`);
}

async function painelNotasRH(a) {
    if (!FB_ON || !S.tenant || S.user.contador || $("#nf-rh", a)) return;
    let e = [];
    try {
        e = (await FB.db.collection("notasFiscais").where("tid", "==", S.tenant.id).get()).docs.map(a => ({
            id: a.id,
            ...a.data()
        })).sort((a, e) => (e.emitidaEm || "").localeCompare(a.emitidaEm || ""));
    } catch (a) {
        return;
    }
    const o = $("#cf", a) || a;
    o.insertAdjacentHTML("beforeend", `<section class="panel" id="nf-rh"><h2 style="margin-bottom:8px">Notas fiscais</h2>${e.length ? `<ul class="list">${e.map(a => `<li><div class="t"><div><b>${a.numero ? "NFS-e nº " + esc(a.numero) : "erro" === a.status ? "NFS-e com erro na emissão (a NEXUM já foi avisada)" : "NFS-e em emissão"}</b> · ${brl(+a.valor || 0)}</div><div>Emitida em ${fd(String(a.emitidaEm || "").slice(0, 10))}${a.competencia ? " · " + esc(a.competencia) : ""}</div></div>${a.numero ? `<button class="btn sec sm" data-nfr="${esc(a.id)}">Ver nota</button>` : ""}${a.pdf ? `<a class="btn ghost sm" href="${esc(a.pdf)}" target="_blank" rel="noopener" download="NFS-e_${esc(a.numero)}.pdf">Baixar PDF</a>` : ""}</li>`).join("")}</ul>` : '<p class="hint" style="margin:0">As notas fiscais dos seus pagamentos aparecem aqui assim que forem emitidas.</p>'}</section>`), 
    $$("[data-nfr]", o).forEach(a => a.onclick = () => verNotaRH(e.find(e => e.id === a.dataset.nfr)));
}

async function verNotaRH(a) {
    let e = {}, o = {};
    try {
        const [a, t] = await Promise.all([ FB.db.doc("plataforma/nfse").get(), FB.db.doc("plataforma/publico").get() ]);
        e = a.exists ? a.data() : {}, o = t.exists ? t.data() : {};
    } catch (t) {}
    const t = S.data.config.empresa || {}, s = String(o.whatsapp || "").replace(/\D/g, ""), i = e.consulta || e.portal || "", n = [ [ "Número da NFS-e", a.numero ], [ "Código de verificação", a.codigo ], [ "Data de emissão", fd(String(a.emitidaEm || "").slice(0, 10)) ], [ "Valor do serviço", brl(+a.valor || 0) ], [ "Período", a.competencia ], [ "Prestador", [ e.razao || o.razao, e.cnpj || o.cnpj ].filter(Boolean).join(" · CNPJ ") ], [ "Município do prestador", e.municipio ], [ "Tomador", [ t.nome || S.tenant.nome, t.cnpj || S.tenant.cnpj ].filter(Boolean).join(" · CNPJ ") ] ].filter(a => a[1]);
    modal(`NFS-e nº ${esc(a.numero)}`, `<div class="res" style="display:grid;gap:8px">${n.map(a => `<div><span class="hint">${a[0]}</span><b style="display:block">${esc(a[1])}</b></div>`).join("")}</div>\n    ${a.pdf || a.link ? "" : `<p class="hint" style="margin-top:14px">O PDF desta nota ainda não foi anexado. ${i && a.codigo ? "Você pode consultar a nota no site da prefeitura com o número e o código de verificação, ou pedir o PDF ao suporte." : "Peça o PDF ao suporte da NEXUM."}</p>`}`, {
        foot: `<button class="btn ghost" id="nr-pr" style="margin-right:auto">Imprimir resumo</button>${a.pdf ? `<a class="btn sec" href="${a.pdf}" download="NFS-e_${esc(a.numero)}.pdf">Baixar PDF</a>` : ""}${a.link ? `<a class="btn sec" href="${esc(a.link)}" target="_blank" rel="noopener">Ver na prefeitura</a>` : i ? `<a class="btn sec" href="${esc(i)}" target="_blank" rel="noopener">Consultar na prefeitura</a>` : ""}${!a.pdf && s.length >= 10 ? `<a class="btn sec" target="_blank" rel="noopener" href="https://wa.me/55${s}?text=${encodeURIComponent(`Olá! Sou da ${S.tenant.nome} (código ${S.tenant.id}). Pode me enviar o PDF da NFS-e nº ${a.numero}?`)}">Pedir o PDF</a>` : ""}<button class="btn" data-close>Fechar</button>`,
        onMount: e => {
            $("#nr-pr", e).onclick = () => printDoc(`NFS-e ${a.numero}`, `<h2>Resumo da nota fiscal de serviço</h2><table>${n.map(a => `<tr><th style="width:40%">${a[0]}</th><td>${esc(a[1])}</td></tr>`).join("")}</table><p style="font-size:11px">Este resumo não substitui a NFS-e oficial. ${i ? "A autenticidade pode ser conferida no site da prefeitura com o número e o código de verificação." : ""}</p>`);
        }
    });
}

setInterval(() => {
    try {
        S && S.user && S.tenant && seloSituacao();
    } catch (a) {}
}, 2e3), document.head.insertAdjacentHTML("beforeend", "<style>#b-st{display:inline-flex;align-items:center;gap:7px;font-weight:800;letter-spacing:.06em;font-size:12.5px}#b-st i{width:9px;height:9px;border-radius:50%;display:inline-block}#b-st.st-on{color:#0F7A4F;border-color:#9FDBBF;background:#E8F8F0}#b-st.st-on i{background:#16A34A;box-shadow:0 0 0 3px rgba(22,163,74,.18)}#b-st.st-off{color:#B42318;border-color:#F5B5AE;background:#FDECEC}#b-st.st-off i{background:#E11D48;animation:stPulse 1.6s infinite}@keyframes stPulse{0%{box-shadow:0 0 0 0 rgba(225,29,72,.6)}70%{box-shadow:0 0 0 8px rgba(225,29,72,0)}100%{box-shadow:0 0 0 0 rgba(225,29,72,0)}}</style>");

{
    const a = vConfig;
    vConfig = function(e, o) {
        a(e, o);
        try {
            const a = $(".tabs button.on", e);
            a && "plano" === a.dataset.a && painelNotasRH(e);
        } catch (a) {}
    };
}

{
    const a = renderApp;
    renderApp = function() {
        a.apply(this, arguments);
        try {
            novidadesRH();
        } catch (a) {}
    };
}

document.head.insertAdjacentHTML("beforeend", "<style>\n.onb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}.onb-c{all:unset;box-sizing:border-box;cursor:pointer;display:block;border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--card,#fff)}.onb-c:hover{border-color:var(--pri)}.onb-c:focus-visible{outline:2px solid var(--pri);outline-offset:2px}\n.onb-fases{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:10px}.onb-fases i{height:6px;border-radius:4px;background:var(--line,#E2E7F1)}.onb-fases i.meio{background:#F3C98B}.onb-fases i.ok{background:var(--ok,#1E9E62)}\n.lx-card h3{font-size:16px}.lx-card .pill{white-space:normal;text-align:right}\n</style>");

const TERC = {
    porCandidato: 200,
    porContratado: 400
};

async function lerTercRH() {
    if (!FB_ON) return [];
    try {
        return (await FB.db.collection("rsTerceirizado").where("tid", "==", S.tenant.id).get()).docs.map(a => ({
            id: a.id,
            ...a.data()
        })).sort((a, e) => (e.em || "").localeCompare(a.em || ""));
    } catch (a) {
        return [];
    }
}

function pedirTercRH(a) {
    const e = S.data.vagas.filter(a => "aberta" === a.status), o = S.data.config.empresa || {};
    modal("Seleção terceirizada pela NEXUM", `<p style="background:#EAF1FF;border-radius:10px;padding:10px 14px;margin-top:0"><b>R$ ${TERC.porCandidato}</b> por candidato apresentado · <b>R$ ${TERC.porContratado}</b> por candidato contratado. Sem mensalidade e sem fidelidade.</p>\n    <p class="hint" style="margin-top:0">A equipe da NEXUM divulga a vaga com o nome da loja e a foto, faz a triagem e as entrevistas e apresenta aqui os candidatos com parecer. Você decide quem contratar. O endereço da loja só é passado ao aprovado, no fim.</p>\n    <div class="fld"><span class="lbl">Quais vagas?</span>${e.length ? `<div style="display:flex;flex-direction:column;gap:6px;border:1px solid var(--line);border-radius:10px;padding:10px;max-height:200px;overflow:auto">${e.map(a => `<label class="row" style="gap:8px"><input type="checkbox" data-tv="${a.id}" ${1 === e.length ? "checked" : ""}> <span><b>${esc(a.titulo)}</b>${a.loja ? " · " + esc(a.loja) : ""}${a.salario ? " · " + brl(a.salario) : ""}</span></label>`).join("")}</div>` : '<p class="hint" style="margin:0">Nenhuma vaga aberta. Descreva abaixo o cargo, a loja e a quantidade (ou crie a vaga antes).</p>'}</div>\n    <div class="grid"><div class="fld"><label for="tr-r">Responsável</label><input class="inp" id="tr-r" value="${esc(S.user.nome || "")}"></div><div class="fld"><label for="tr-w">WhatsApp</label><input class="inp" id="tr-w" data-mask="tel" value="${esc(S.tenant.telefone || "")}"></div>\n      <div class="fld full"><label for="tr-o">Outras vagas, horário e perfil desejado</label><textarea class="inp" id="tr-o" maxlength="1500"></textarea></div></div>\n    <p class="hint" style="margin:0">No próximo passo você lê o contrato, assina com o dedo ou o mouse e baixa o PDF.</p>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="tr-ok">Continuar para o contrato</button>',
        onMount: e => {
            masks(e), $("#tr-ok", e).onclick = async () => {
                const t = $$("[data-tv]:checked", e).map(a => S.data.vagas.find(e => e.id === a.dataset.tv)).map(a => ({
                    cargo: String(a.titulo).slice(0, 80),
                    loja: String(a.loja || "").slice(0, 80),
                    qtd: 1,
                    salario: a.salario ? brl(a.salario) : ""
                })), s = $("#tr-o", e).value.trim(), i = $("#tr-w", e).value.replace(/\D/g, "");
                if (!t.length && s.length < 5) return toast("Escolha uma vaga ou descreva a vaga.", !0);
                if (i.length < 10) return toast("Informe o WhatsApp com DDD.", !0);
                if (!FB_ON) return toast("A seleção terceirizada precisa do sistema on-line.", !0);
                const n = $("#tr-ok", e);
                n.disabled = !0;
                try {
                    const n = "RS-" + Date.now().toString(36).toUpperCase().slice(-6), r = (new Date).toISOString(), d = {
                        numero: n,
                        origem: "rh",
                        tid: S.tenant.id,
                        empresa: String(o.nome || S.tenant.nome || "").slice(0, 160),
                        cnpj: String(o.cnpj || "").replace(/\D/g, "").slice(0, 14),
                        responsavel: $("#tr-r", e).value.trim().slice(0, 120),
                        whatsapp: i.slice(0, 13),
                        email: String(S.user.email || "").slice(0, 160),
                        cidade: String(o.cidade || "").slice(0, 80),
                        obs: s.slice(0, 1500),
                        vagas: t.slice(0, 10),
                        aceite: !0,
                        aceiteEm: r,
                        em: r,
                        status: "novo",
                        candidatos: []
                    };
                    let l = {};
                    try {
                        const a = await FB.db.doc("plataforma/publico").get();
                        l = a.exists ? a.data() : {};
                    } catch (a) {}
                    closeModal(), assinarContratoTerc({
                        ...d,
                        precos: TERC
                    }, l, async e => {
                        await FB.db.collection("rsTerceirizado").add({
                            ...d,
                            aceiteEm: e.em,
                            contrato: e
                        }), audit(`Pediu a seleção terceirizada da NEXUM e assinou o contrato (${n})`), 
                        toast(`Pedido ${n} enviado com o contrato assinado. A NEXUM chama você no WhatsApp.`), 
                        a && a();
                    });
                } catch (a) {
                    n.disabled = !1, FB.falhou(a);
                }
            };
        }
    });
}
