[ "pdi", "conversas", "checklists", "turnos", "ninebox" ].forEach(a => {
    COLS.includes(a) || COLS.push(a);
}), ICO.desenv = '<path d="M3 20h18"/><path d="M6 16v-4M11 16V8M16 16v-6M21 16V4"/>', 
ICO.cargos = '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>', 
ICO.check = '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>', 
ICO.quadro = '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M17.5 14v7M14 17.5h7"/>', 
ICO.turnos = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/><path d="M19 3l2 2"/>', 
ICO.reemb = '<path d="M4 4h16v16l-3-2-3 2-2-2-2 2-3-2-3 2z"/><path d="M8 9h8M8 13h5"/>';

{
    const a = (a, o, t, e, i) => {
        if (NAV.some(o => o[0] === a)) return;
        const s = NAV.findIndex(a => a[0] === i);
        NAV.splice(s >= 0 ? s + 1 : NAV.length, 0, [ a, o, t, e ]);
    };
    a("desenv", "PDI, 9Box e conversas", R_RH, "EQUIPE", "desemp"), a("check", "Checklist das lojas", R_EQ, "EQUIPE", "desenv"), 
    a("turnos", "Turnos vagos", R_EQ, "EQUIPE", "check"), a("quadro", "Quadro planejado", R_RH, "EQUIPE", "turnos"), 
    a("cargos", "Cargos e salários", R_RH, "FINANCEIRO", "benef"), a("reemb", "Reembolsos", R_RH, "FINANCEIRO", "adiant");
}

function abrir65(a, o, t) {
    if (!document.getElementById("view")) return;
    clearInterval(S.timer), clearInterval(S.relogio), S.view = a, $$(".side .nav button[data-v]").forEach(o => o.classList.toggle("on", o.dataset.v === a));
    try {
        grupoDe(a) && !$(`.nav-sec[data-g="${grupoDe(a)}"].aberto`) && abrirGrupo(grupoDe(a), !0);
    } catch (a) {
        self.__eng && __eng(a);
    }
    $("#side").classList.remove("open"), $("#t-view").textContent = o;
    const e = $("#view");
    e.innerHTML = "";
    try {
        t(e);
    } catch (a) {
        console.error(a), e.innerHTML = `<div class="panel empty"><b>Não foi possível abrir</b>${esc(a.message)}</div>`;
    }
    $(".content").scrollTop = 0;
}

!function() {
    const a = document.createElement("style");
    a.textContent = '\n.nb65{display:grid;grid-template-columns:26px repeat(3,1fr);gap:6px}.nb65 .c{border-radius:12px;padding:8px;min-height:96px}.nb65 .c>b{display:block;font-size:12px;margin-bottom:4px}.nb65 .y{writing-mode:vertical-rl;transform:rotate(180deg);text-align:center;color:var(--mut);font-size:12px}.nb65 .x{text-align:center;color:var(--mut);font-size:12px}\n.nb65 button{display:inline-block;background:var(--card);border:1px solid var(--line);border-radius:99px;padding:3px 9px;margin:2px 3px 0 0;font:inherit;font-size:12px;font-weight:600;cursor:pointer;color:var(--txt)}\n.pg65{height:8px;border-radius:9px;background:var(--line2,#EEEDF4);overflow:hidden;min-width:70px}.pg65 i{display:block;height:100%;background:var(--pri)}\n.ck65 img{width:64px;height:64px;object-fit:cover;border-radius:8px;cursor:zoom-in;margin:2px}\nhtml[data-theme="dark"] .nb65 .c{filter:brightness(.55) saturate(1.2)}html[data-theme="dark"] .nb65 .c>b{color:#fff}', 
    document.head.appendChild(a);
}();

const VIEWS65 = {};

{
    const a = go;
    go = function(o) {
        return VIEWS65[o] ? abrir65(o, VIEWS65[o][0], VIEWS65[o][1]) : a.apply(this, arguments);
    };
}

const colabOpts65 = (a, o) => (o || ativos().filter(a => "pj" !== a.tipo)).sort((a, o) => a.nome.localeCompare(o.nome)).map(o => `<option value="${esc(o.id)}"${o.id === a ? " selected" : ""}>${esc(o.nome)}</option>`).join(""), lojaNome65 = a => ((S.data.config.lojas || []).find(o => o.id === a) || {}).nome || "", pill65 = (a, o) => `<span class="pill ${a}">${esc(o)}</span>`, pdiDe65 = a => (S.data.pdi || []).filter(o => o.colabId === a).sort((a, o) => String(o.criadoEm || "").localeCompare(String(a.criadoEm || "")))[0], progObj65 = (a, o) => Math.max(+o.progresso || 0, +((a.retorno || {})[o.id] || {}).progresso || 0), progPdi65 = a => {
    const o = a.objetivos || [];
    return o.length ? Math.round(o.reduce((o, t) => o + progObj65(a, t), 0) / o.length) : 0;
}, desempDe65 = a => (S.data.desempenho || []).filter(o => o.colabId === a && o.notas && Object.keys(o.notas).length).sort((a, o) => String(o.ciclo).localeCompare(String(a.ciclo)))[0], mediaDes65 = a => {
    if (!a) return null;
    const o = DES_COMP.map(([o]) => +a.notas[o] || 0).filter(a => a > 0);
    return o.length ? r2(o.reduce((a, o) => a + o, 0) / o.length) : null;
};

function vDesenv65(a) {
    const o = S.dsAba || "pdi";
    a.innerHTML = `<div class="tabs"><button data-a="pdi" class="${"pdi" === o ? "on" : ""}">PDI</button><button data-a="9box" class="${"9box" === o ? "on" : ""}">9Box</button><button data-a="conv" class="${"conv" === o ? "on" : ""}">Conversas 1:1</button></div><div id="ds-w"></div>`, 
    $$(".tabs button", a).forEach(o => o.onclick = () => {
        S.dsAba = o.dataset.a, vDesenv65(a);
    });
    const t = $("#ds-w", a);
    return "9box" === o ? v9box65(t) : "conv" === o ? vConversas65(t) : void vPdiLista65(t);
}

function vPdiLista65(a) {
    const o = ativos().filter(a => "pj" !== a.tipo).map(a => ({
        c: a,
        p: pdiDe65(a.id)
    })), t = o.filter(a => !a.p), e = o.filter(a => a.p && (a.p.objetivos || []).some(o => o.prazo && o.prazo < iso(hoje()) && progObj65(a.p, o) < 100));
    a.innerHTML = `<div class="kpis" style="margin:12px 0"><div class="kpi"><b>${o.length - t.length}</b><span>com PDI</span></div><div class="kpi"><b>${t.length}</b><span>sem PDI</span></div><div class="kpi"><b>${e.length}</b><span>com objetivo atrasado</span></div><div class="kpi"><b>${o.filter(a => a.p).length ? Math.round(o.filter(a => a.p).reduce((a, o) => a + progPdi65(o.p), 0) / o.filter(a => a.p).length) : 0}%</b><span>progresso médio</span></div></div>\n    <section class="panel"><div class="panel-head"><h2 style="flex:1">Planos de desenvolvimento</h2>${podeEditar() ? '<select class="inp" id="pd-n" style="width:auto"><option value="">Criar PDI para…</option>' + colabOpts65("", t.map(a => a.c)) + "</select>" : ""}</div>\n    ${o.filter(a => a.p).length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Objetivos</th><th>Situação</th><th class="n">Progresso</th></tr></thead><tbody>${o.filter(a => a.p).sort((a, o) => progPdi65(a.p) - progPdi65(o.p)).map(({c: a, p: o}) => {
        const t = (o.objetivos || []).filter(a => a.prazo && a.prazo < iso(hoje()) && progObj65(o, a) < 100).length, e = Object.keys(o.retorno || {}).length;
        return `<tr style="cursor:pointer" data-pdi="${esc(a.id)}"><td><b>${esc(a.nome)}</b><div class="hint">${esc(a.cargo || "")}${a.loja ? " · " + esc(lojaNome65(a.loja)) : ""}</div></td><td>${(o.objetivos || []).length}</td><td>${t ? pill65("bad", t + " atrasado(s)") : pill65("ok", "em dia")}${e ? " " + pill65("pri", "funcionário atualizou") : ""}</td><td class="n" style="width:140px"><div class="pg65"><i style="width:${progPdi65(o)}%"></i></div>${progPdi65(o)}%</td></tr>`;
    }).join("")}</tbody></table></div>` : '<div class="panel empty" style="margin:0"><b>Nenhum PDI ainda</b>Escolha um funcionário acima. A IA sugere os objetivos a partir da avaliação de desempenho.</div>'}</section>`;
    const i = $("#pd-n", a);
    i && (i.onchange = () => {
        i.value && editarPdi65(colabById(i.value), () => vPdiLista65(a));
    }), $$("[data-pdi]", a).forEach(o => o.onclick = () => editarPdi65(colabById(o.dataset.pdi), () => vPdiLista65(a)));
}

async function sugerirPdiIA65(a) {
    const o = desempDe65(a.id), t = o ? DES_COMP.map(([a, t]) => `${t}: ${o.notas[a] || "-"} de 5`).join("; ") : "sem avaliação", e = (S.data.conversas || []).filter(o => o.colabId === a.id).slice(-2).map(a => `${a.atencao || ""} ${(a.combinados || []).join("; ")}`).join(" | "), i = (S.data.ocorr || []).filter(o => o.colabId === a.id && String(o.data || "") >= iso(addD(hoje(), -90))).length, s = `Funcionário: cargo ${a.cargo || "—"}, admitido em ${a.admissao || "—"}.\nAvaliação de desempenho (${o ? desRot(o.ciclo) : "—"}): ${t}.\nObservações da avaliação: ${o && o.obs ? o.obs : "—"}.\nOcorrências nos últimos 90 dias: ${i}.\nConversas recentes: ${e || "—"}.`, n = await perguntarIA([ {
        role: "user",
        content: s
    } ], 'Você ajuda o RH de lojas no Brasil a montar um PDI (plano de desenvolvimento individual) prático. Responda SOMENTE um JSON: {"objetivos":[{"titulo":"até 60 caracteres","origem":"de onde veio, curto","acao":"o que fazer, concreto, até 140 caracteres","dias":30 a 120}]} com 2 a 4 objetivos. Foque em comportamento observável e resultado. Não cite saúde, gravidez, idade, religião ou vida pessoal.'), d = String(n).match(/\{[\s\S]*\}/);
    if (!d) throw new Error("A IA não devolveu uma sugestão.");
    return (JSON.parse(d[0]).objetivos || []).slice(0, 5).map(a => ({
        id: uid(),
        titulo: String(a.titulo || "").slice(0, 80),
        origem: String(a.origem || "").slice(0, 80),
        acao: String(a.acao || "").slice(0, 200),
        prazo: iso(addD(hoje(), Math.max(14, Math.min(180, +a.dias || 60)))),
        progresso: 0
    })).filter(a => a.titulo);
}

function editarPdi65(a, o) {
    if (!a) return;
    const t = pdiDe65(a.id), e = t ? JSON.parse(JSON.stringify(t)) : {
        id: uid(),
        colabId: a.id,
        periodo: desCiclo(),
        objetivos: [],
        retorno: {},
        status: "ativo",
        criadoEm: (new Date).toISOString(),
        por: S.user.nome
    }, i = podeEditar(), s = a => $$("[data-o]", a).forEach(a => {
        const o = e.objetivos[+a.dataset.o];
        $$("[data-f]", a).forEach(a => {
            o[a.dataset.f] = "progresso" === a.dataset.f ? Math.max(0, Math.min(100, +a.value || 0)) : a.value.trim();
        });
    }), n = desempDe65(a.id);
    modal(`PDI · ${a.nome}`, `<p class="hint" style="margin-top:0">${esc(a.cargo || "")}${n ? ` · última avaliação: ${mediaDes65(n)} de 5 (${desRot(n.ciclo)})` : " · sem avaliação de desempenho"} · o funcionário vê e atualiza em “Meu desenvolvimento”, no Portal.</p><div id="pd-l"></div>${i ? '<div class="row" style="gap:8px"><button class="btn sec sm" id="pd-ia">✨ Sugerir com IA</button><button class="btn sec sm" id="pd-add">Novo objetivo</button></div>' : ""}`, {
        size: "lg",
        foot: `${t && i ? '<button class="btn ghost" id="pd-x" style="color:var(--bad);margin-right:auto">Excluir PDI</button>' : ""}<button class="btn sec" data-close>Fechar</button>${i ? '<button class="btn" id="pd-ok">Salvar</button>' : ""}`,
        onMount: n => {
            const d = () => {
                $("#pd-l", n).innerHTML = (e.objetivos || []).map((a, o) => {
                    const t = (e.retorno || {})[a.id];
                    return `<div class="panel" style="margin:0 0 8px;padding:12px" data-o="${o}"><div class="grid"><div class="fld full"><label>Objetivo</label><input class="inp" data-f="titulo" value="${esc(a.titulo)}" ${i ? "" : "disabled"}></div><div class="fld full"><label>Como (ações e treinamentos)</label><input class="inp" data-f="acao" value="${esc(a.acao || "")}" ${i ? "" : "disabled"}></div>\n    <div class="fld"><label>De onde veio</label><input class="inp" data-f="origem" value="${esc(a.origem || "")}" ${i ? "" : "disabled"}></div><div class="fld"><label>Prazo</label><input class="inp" type="date" data-f="prazo" value="${esc(a.prazo || "")}" ${i ? "" : "disabled"}></div><div class="fld"><label>Progresso (%)</label><input class="inp" type="number" min="0" max="100" step="10" data-f="progresso" value="${+a.progresso || 0}" ${i ? "" : "disabled"}></div></div>\n    ${t ? `<p class="hint" style="margin:6px 0 0">Funcionário em ${fd(String(t.em || "").slice(0, 10))}: <b>${+t.progresso || 0}%</b>${t.comentario ? ` · “${esc(t.comentario)}”` : ""}</p>` : ""}${i ? `<button class="btn ghost sm" data-rm="${o}" style="color:var(--bad);margin-top:6px">Tirar objetivo</button>` : ""}</div>`;
                }).join("") || '<p class="hint">Nenhum objetivo ainda. Use “Sugerir com IA” ou “Novo objetivo”.</p>', 
                $$("[data-rm]", n).forEach(a => a.onclick = () => {
                    s(n), e.objetivos.splice(+a.dataset.rm, 1), d();
                });
            };
            d();
            const l = $("#pd-add", n);
            l && (l.onclick = () => {
                s(n), e.objetivos.push({
                    id: uid(),
                    titulo: "",
                    origem: "",
                    acao: "",
                    prazo: iso(addD(hoje(), 60)),
                    progresso: 0
                }), d();
            });
            const r = $("#pd-ia", n);
            r && (r.onclick = async () => {
                if (!iaChave()) return toast("Conecte a IA em Configurações > Integrações para usar a sugestão.", !0);
                s(n), r.disabled = !0, r.textContent = "Pensando…";
                try {
                    const o = await sugerirPdiIA65(a);
                    e.objetivos.push(...o), d(), toast(`${o.length} objetivo(s) sugerido(s). Revise antes de salvar.`);
                } catch (a) {
                    toast(a.message || "A IA não respondeu agora.", !0);
                }
                r.disabled = !1, r.textContent = "✨ Sugerir com IA";
            });
            const c = $("#pd-x", n);
            c && (c.onclick = async () => {
                await nxConfirm(`Excluir o PDI de ${a.nome}?`) && (S.data.pdi = (S.data.pdi || []).filter(a => a.id !== e.id), 
                save("pdi"), audit(`Excluiu o PDI de ${a.nome}`), closeModal(), o && o());
            });
            const p = $("#pd-ok", n);
            p && (p.onclick = () => {
                if (s(n), e.objetivos = e.objetivos.filter(a => a.titulo), !e.objetivos.length) return toast("Inclua pelo menos um objetivo.", !0);
                e.atualizadoEm = (new Date).toISOString(), S.data.pdi = [ ...(S.data.pdi || []).filter(a => a.id !== e.id), e ], 
                save("pdi"), audit(`${t ? "Atualizou" : "Criou"} o PDI de ${a.nome}`), t || "function" != typeof pushEnviar || pushEnviar({
                    colabs: [ a.id ]
                }, "Seu plano de desenvolvimento chegou", "Veja seus objetivos em Meu desenvolvimento.", PUSH_PORTAL, "pdi"), 
                closeModal(), toast("PDI salvo. O funcionário já vê no Portal."), o && o();
            });
        }
    });
}

const NB_CX = {
    "3-1": [ "Enigma", "#FFF4D6" ],
    "3-2": [ "Forte potencial", "#E3F4EC" ],
    "3-3": [ "⭐ Pronto para promover", "#CDEFDD" ],
    "2-1": [ "Questionável", "#FBE7E7" ],
    "2-2": [ "Mantenedor", "#FFF4D6" ],
    "2-3": [ "Forte desempenho", "#E3F4EC" ],
    "1-1": [ "Insuficiente", "#F6D3D3" ],
    "1-2": [ "Eficaz", "#FBE7E7" ],
    "1-3": [ "Comprometido", "#FFF4D6" ]
}, nivelDes65 = a => null == a ? null : a < 3 ? 1 : a < 4 ? 2 : 3;

function v9box65(a) {
    const o = S.data.config.lojas || [], t = S.nbLoja || "", e = ativos().filter(a => "pj" !== a.tipo && (!t || a.loja === t)).map(a => {
        const o = mediaDes65(desempDe65(a.id)), t = (S.data.ninebox || []).find(o => o.colabId === a.id);
        return {
            c: a,
            md: o,
            d: nivelDes65(o),
            p: t ? +t.potencial : null
        };
    }), i = e.filter(a => null == a.d || null == a.p);
    a.innerHTML = `<div class="row" style="margin:12px 0;gap:8px;flex-wrap:wrap">${o.length > 1 ? `<select class="inp" id="nb-l" style="width:auto"><option value="">Todas as lojas</option>${o.map(a => `<option value="${esc(a.id)}"${a.id === t ? " selected" : ""}>${esc(a.nome)}</option>`).join("")}</select>` : ""}<span class="hint" style="flex:1">Desempenho: média da última avaliação de desempenho (abaixo de 3, de 3 a 3,9, 4 ou mais). Potencial: marcado pelo gestor.</span><button class="btn sec sm" id="nb-pdf">Imprimir</button></div>\n    <section class="panel"><div class="nb65"><div class="y">Potencial alto</div>${[ 1, 2, 3 ].map(a => cx65(3, a, e)).join("")}<div class="y">médio</div>${[ 1, 2, 3 ].map(a => cx65(2, a, e)).join("")}<div class="y">baixo</div>${[ 1, 2, 3 ].map(a => cx65(1, a, e)).join("")}<div></div><div class="x">desempenho baixo</div><div class="x">médio</div><div class="x">alto →</div></div></section>\n    ${i.length ? `<section class="panel"><h2 style="margin-bottom:6px">Fora da matriz (${i.length})</h2><p class="hint" style="margin-top:0">Falta a avaliação de desempenho ou o potencial.</p><div class="nb65" style="display:block">${i.map(a => `<button data-nb="${esc(a.c.id)}">${esc(a.c.nome)}${null == a.d ? " · sem avaliação" : ""}${null == a.p ? " · marcar potencial" : ""}</button>`).join("")}</div></section>` : ""}`;
    const s = $("#nb-l", a);
    s && (s.onchange = () => {
        S.nbLoja = s.value, v9box65(a);
    }), $$("[data-nb]", a).forEach(o => o.onclick = () => ficha9box65(colabById(o.dataset.nb), () => v9box65(a))), 
    $("#nb-pdf", a).onclick = () => printDoc("Matriz 9Box", `<h1 style="font-size:18px">Matriz 9Box${t ? " · " + esc(lojaNome65(t)) : ""}</h1><table style="width:100%;border-collapse:collapse">${[ 3, 2, 1 ].map(a => `<tr>${[ 1, 2, 3 ].map(o => {
        const t = `${a}-${o}`;
        return `<td style="border:1px solid #ccc;vertical-align:top;padding:8px;width:33%;background:${NB_CX[t][1]}"><b>${NB_CX[t][0]}</b><br>${e.filter(t => t.p === a && t.d === o).map(a => esc(a.c.nome)).join("<br>") || "—"}</td>`;
    }).join("")}</tr>`).join("")}</table><p style="font-size:11px">Linhas: potencial alto, médio e baixo. Colunas: desempenho baixo, médio e alto.</p>`);
}

function cx65(a, o, t) {
    const e = `${a}-${o}`, i = t.filter(t => t.p === a && t.d === o);
    return `<div class="c" style="background:${NB_CX[e][1]}"><b>${NB_CX[e][0]}</b>${i.map(a => `<button data-nb="${esc(a.c.id)}" title="média ${a.md}">${esc(a.c.nome.split(" ")[0])}</button>`).join("")}</div>`;
}

function ficha9box65(a, o) {
    if (!a) return;
    const t = mediaDes65(desempDe65(a.id)), e = (S.data.ninebox || []).find(o => o.colabId === a.id) || {
        id: a.id,
        colabId: a.id,
        potencial: null
    }, i = pdiDe65(a.id);
    modal(`9Box · ${a.nome}`, `<p class="hint" style="margin-top:0">${esc(a.cargo || "")} · desempenho ${null != t ? t + " de 5" : "sem avaliação"} · PDI ${i ? progPdi65(i) + "%" : "não tem"}</p>\n    <div class="fld"><label for="nb-p">Potencial</label><select class="inp" id="nb-p" ${podeEditar() ? "" : "disabled"}><option value="">Escolha…</option>${opts([ [ "1", "Baixo: está no limite do que consegue hoje" ], [ "2", "Médio: pode crescer com apoio" ], [ "3", "Alto: pode assumir mais responsabilidade" ] ], e.potencial ? String(e.potencial) : "")}</select></div>`, {
        foot: `<button class="btn ghost" id="nb-pdi" style="margin-right:auto">${i ? "Ver o PDI" : "Criar PDI"}</button><button class="btn sec" data-close>Fechar</button>${podeEditar() ? '<button class="btn" id="nb-ok">Salvar</button>' : ""}`,
        onMount: e => {
            $("#nb-pdi", e).onclick = () => {
                closeModal(), editarPdi65(a, o);
            };
            const i = $("#nb-ok", e);
            i && (i.onclick = () => {
                const i = +$("#nb-p", e).value;
                if (!i) return toast("Escolha o potencial.", !0);
                S.data.ninebox = [ ...(S.data.ninebox || []).filter(o => o.colabId !== a.id), {
                    id: a.id,
                    colabId: a.id,
                    potencial: i,
                    em: (new Date).toISOString(),
                    por: S.user.nome
                } ], save("ninebox"), audit(`Marcou o potencial de ${a.nome} na 9Box`), closeModal(), 
                toast(1 === nivelDes65(t) && 1 === i ? "Salvo. Sugestão: crie um PDI de recuperação para esta pessoa." : "Potencial salvo."), 
                o && o();
            });
        }
    });
}

function vConversas65(a) {
    const o = ativos().filter(a => "pj" !== a.tipo), t = S.data.conversas || [], e = o.map(a => {
        return {
            c: a,
            u: (o = a.id, t.filter(a => a.colabId === o).sort((a, o) => String(o.data).localeCompare(String(a.data)))[0])
        };
        var o;
    }).sort((a, o) => String(a.u ? a.u.data : "").localeCompare(String(o.u ? o.u.data : ""))), i = e.filter(a => !a.u || diffD(pd(a.u.data), hoje()) > 30);
    a.innerHTML = `<div class="kpis" style="margin:12px 0"><div class="kpi"><b>${t.filter(a => String(a.data) >= iso(addD(hoje(), -30))).length}</b><span>conversas nos últimos 30 dias</span></div><div class="kpi"><b>${i.length}</b><span>há mais de 30 dias sem conversa</span></div><div class="kpi"><b>${t.filter(a => "enviada" === a.status).length}</b><span>esperando o funcionário confirmar</span></div></div>\n    <section class="panel"><div class="panel-head"><h2 style="flex:1">Conversas 1:1</h2>${podeEditar() || can("gestor") ? '<select class="inp" id="cv-n" style="width:auto"><option value="">Registrar conversa com…</option>' + colabOpts65("", o) + "</select>" : ""}</div>\n    <div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Última conversa</th><th>Situação</th><th>Próxima</th></tr></thead><tbody>${e.map(({c: a, u: o}) => `<tr style="cursor:pointer" data-cv="${esc(a.id)}"><td><b>${esc(a.nome)}</b><div class="hint">${esc(a.cargo || "")}</div></td><td>${o ? fd(o.data) + " · " + esc(o.por || "") : '<span class="hint">nunca</span>'}</td><td>${o ? "confirmada" === o.status ? pill65("ok", "confirmada") : pill65("warn", "esperando confirmar") : pill65("warn", "sem conversa")}${o && o.comentarioColab ? " " + pill65("pri", "comentou") : ""}</td><td>${o && o.proxima ? fd(o.proxima) : "—"}</td></tr>`).join("")}</tbody></table></div></section>`;
    const s = $("#cv-n", a);
    s && (s.onchange = () => {
        s.value && novaConversa65(colabById(s.value), () => vConversas65(a));
    }), $$("[data-cv]", a).forEach(o => o.onclick = () => historicoConv65(colabById(o.dataset.cv), () => vConversas65(a)));
}

function historicoConv65(a, o) {
    const t = (S.data.conversas || []).filter(o => o.colabId === a.id).sort((a, o) => String(o.data).localeCompare(String(a.data)));
    modal(`Conversas · ${a.nome}`, t.length ? t.map(a => `<div class="panel" style="margin:0 0 8px;padding:12px"><div class="row" style="gap:8px"><b style="flex:1">${fd(a.data)} · ${esc(a.por || "")}</b>${"confirmada" === a.status ? pill65("ok", "confirmada " + fd(String(a.confirmadoEm || "").slice(0, 10))) : pill65("warn", "esperando confirmar")}</div>\n    ${a.como ? `<p style="margin:6px 0 0"><b>Como está:</b> ${esc(a.como)}</p>` : ""}${a.elogio ? `<p style="margin:4px 0 0"><b>Elogio:</b> ${esc(a.elogio)}</p>` : ""}${a.atencao ? `<p style="margin:4px 0 0"><b>Ponto de atenção:</b> ${esc(a.atencao)}</p>` : ""}${(a.combinados || []).length ? `<p style="margin:4px 0 0"><b>Combinados:</b> ${a.combinados.map(esc).join(" · ")}</p>` : ""}${a.comentarioColab ? `<p style="margin:4px 0 0"><b>Comentário do funcionário:</b> “${esc(a.comentarioColab)}”</p>` : ""}${a.proxima ? `<p class="hint" style="margin:4px 0 0">Próxima conversa: ${fd(a.proxima)}</p>` : ""}</div>`).join("") : '<p class="hint">Nenhuma conversa registrada.</p>', {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="cv-nova">Registrar nova conversa</button>',
        onMount: t => $("#cv-nova", t).onclick = () => {
            closeModal(), novaConversa65(a, o);
        }
    });
}

function novaConversa65(a, o) {
    modal(`Conversa 1:1 · ${a.nome}`, `<div class="grid"><div class="fld"><label for="cv-d">Data</label><input class="inp" type="date" id="cv-d" value="${iso(hoje())}"></div><div class="fld"><label for="cv-p">Próxima conversa</label><input class="inp" type="date" id="cv-p" value="${iso(addD(hoje(), 15))}"></div>\n    <div class="fld full"><label for="cv-c">Como a pessoa está?</label><textarea class="inp" id="cv-c" rows="2" maxlength="500"></textarea></div><div class="fld full"><label for="cv-e">Elogio</label><textarea class="inp" id="cv-e" rows="2" maxlength="500"></textarea></div>\n    <div class="fld full"><label for="cv-a">Ponto de atenção</label><textarea class="inp" id="cv-a" rows="2" maxlength="500"></textarea></div><div class="fld full"><label for="cv-k">Combinados (um por linha)</label><textarea class="inp" id="cv-k" rows="3" maxlength="800"></textarea></div>\n    <label class="row full" style="gap:8px"><input type="checkbox" id="cv-pdi"> Colocar os combinados como objetivos no PDI</label></div><p class="hint" style="margin:6px 0 0">O funcionário lê e confirma pelo Portal. Não registre aqui assuntos de saúde ou vida pessoal.</p>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cv-ok">Salvar e enviar ao funcionário</button>',
        onMount: t => $("#cv-ok", t).onclick = () => {
            const e = $("#cv-k", t).value.split("\n").map(a => a.trim()).filter(Boolean).slice(0, 8), i = {
                id: uid(),
                colabId: a.id,
                data: $("#cv-d", t).value || iso(hoje()),
                proxima: $("#cv-p", t).value || "",
                como: $("#cv-c", t).value.trim(),
                elogio: $("#cv-e", t).value.trim(),
                atencao: $("#cv-a", t).value.trim(),
                combinados: e,
                status: "enviada",
                por: S.user.nome,
                em: (new Date).toISOString()
            };
            if (!(i.como || i.elogio || i.atencao || e.length)) return toast("Preencha pelo menos um campo da conversa.", !0);
            if (S.data.conversas = [ ...S.data.conversas || [], i ], save("conversas"), audit(`Registrou conversa 1:1 com ${a.nome}`), 
            $("#cv-pdi", t).checked && e.length) {
                const o = pdiDe65(a.id) || {
                    id: uid(),
                    colabId: a.id,
                    periodo: desCiclo(),
                    objetivos: [],
                    retorno: {},
                    status: "ativo",
                    criadoEm: (new Date).toISOString(),
                    por: S.user.nome
                };
                e.forEach(a => o.objetivos.push({
                    id: uid(),
                    titulo: a.slice(0, 80),
                    origem: `conversa de ${fd(i.data)}`,
                    acao: "",
                    prazo: i.proxima || iso(addD(hoje(), 30)),
                    progresso: 0
                })), o.atualizadoEm = (new Date).toISOString(), S.data.pdi = [ ...(S.data.pdi || []).filter(a => a.id !== o.id), o ], 
                save("pdi");
            }
            "function" == typeof pushEnviar && pushEnviar({
                colabs: [ a.id ]
            }, "Registro da sua conversa com o gestor", "Leia e confirme em Meu desenvolvimento.", PUSH_PORTAL, "conversa"), 
            closeModal(), toast("Conversa registrada. O funcionário confirma pelo Portal."), 
            o && o();
        }
    });
}

VIEWS65.desenv = [ "PDI, 9Box e conversas", vDesenv65 ];

const faixas65 = () => S.data.config.cargosSal || [], mesmo65 = (a, o) => String(a || "").trim().toLowerCase() === String(o || "").trim().toLowerCase(), faixaDe65 = a => faixas65().find(o => String(o.cargo || "").trim().toLowerCase() === String(a || "").trim().toLowerCase());

function vCargos65(a) {
    const o = ativos().filter(a => "pj" !== a.tipo), t = [ ...new Set(o.map(a => String(a.cargo || "").trim()).filter(Boolean)) ].sort(), e = faixas65(), i = podeEditar() && can("admin", "rh"), s = a => {
        const o = faixaDe65(a.cargo), t = num(a.salario);
        return o && t ? t < num(o.min) ? "abaixo" : num(o.max) && t > num(o.max) ? "acima" : "ok" : null;
    }, n = o.filter(a => "abaixo" === s(a)), d = o.filter(a => "acima" === s(a)), l = o.filter(a => "ok" === s(a)), r = ((S.data.config.convencao || {}).pisos || []).filter(a => num(a.valor) > 0), c = a => {
        const o = r.find(o => o.cargo && String(o.cargo).trim().toLowerCase() === String(a || "").trim().toLowerCase()) || r.find(a => !a.cargo);
        return o ? num(o.valor) : 0;
    };
    a.innerHTML = `<div class="kpis" style="margin-bottom:12px"><div class="kpi"><b>${l.length}</b><span>dentro da faixa</span></div><div class="kpi"><b style="color:var(--bad)">${n.length}</b><span>abaixo do mínimo</span></div><div class="kpi"><b style="color:var(--warn)">${d.length}</b><span>acima do máximo</span></div><div class="kpi"><b>${o.filter(a => !faixaDe65(a.cargo)).length}</b><span>em cargo sem faixa</span></div></div>\n    <section class="panel"><div class="panel-head"><h2 style="flex:1">Faixas salariais por cargo</h2>${i ? '<button class="btn" id="cs-n">Nova faixa</button>' : ""}</div>\n    ${e.length ? `<div class="tbl-wrap"><table><thead><tr><th>Cargo</th><th class="n">Mínimo</th><th class="n">Médio</th><th class="n">Máximo</th><th class="n">Pessoas</th><th>Situação</th><th></th></tr></thead><tbody>${e.map((a, t) => {
        const e = o.filter(o => mesmo65(o.cargo, a.cargo)), n = e.filter(a => "abaixo" === s(a)).length, d = e.filter(a => "acima" === s(a)).length;
        return `<tr><td><b>${esc(a.cargo)}</b>${c(a.cargo) && num(a.min) < c(a.cargo) ? `<div class="hint" style="color:var(--bad)">mínimo abaixo do piso da convenção (${brl(c(a.cargo))})</div>` : ""}</td><td class="n">${brl(num(a.min))}</td><td class="n">${brl(num(a.med))}</td><td class="n">${a.max ? brl(num(a.max)) : "—"}</td><td class="n">${e.length}</td><td>${n ? `<button class="btn ghost sm" data-ver="${t}" style="color:var(--bad)">${n} abaixo</button>` : ""}${d ? `<button class="btn ghost sm" data-ver="${t}" style="color:var(--warn)">${d} acima</button>` : ""}${n || d ? "" : pill65("ok", "ok")}</td><td>${i ? `<button class="btn ghost sm" data-ed="${t}">Editar</button>` : ""}</td></tr>`;
    }).join("")}</tbody></table></div>` : '<div class="panel empty" style="margin:0"><b>Nenhuma faixa cadastrada</b>Cadastre mínimo, médio e máximo de cada cargo. O sistema mostra quem está fora da faixa e sugere o salário na promoção.</div>'}</section>\n    ${t.filter(a => !faixaDe65(a)).length && i ? `<section class="panel"><h2 style="margin-bottom:6px">Cargos sem faixa</h2><div class="row" style="gap:6px;flex-wrap:wrap">${t.filter(a => !faixaDe65(a)).map(a => `<button class="btn sec sm" data-nc="${esc(a)}">${esc(a)}</button>`).join("")}</div></section>` : ""}`;
    const p = (e, i) => {
        const s = o.filter(a => String(a.cargo || "").trim().toLowerCase() === String(e.cargo || "").trim().toLowerCase()).map(a => num(a.salario)).filter(Boolean);
        modal(null == i ? "Nova faixa salarial" : `Faixa · ${e.cargo}`, `<div class="grid"><div class="fld full"><label for="cs-c">Cargo (igual ao cadastro dos funcionários)</label><input class="inp" id="cs-c" list="cs-dl" value="${esc(e.cargo || "")}"><datalist id="cs-dl">${t.map(a => `<option value="${esc(a)}">`).join("")}</datalist></div>\n      <div class="fld"><label for="cs-mi">Mínimo (R$)</label><input class="inp" id="cs-mi" inputmode="decimal" value="${e.min || ""}"></div><div class="fld"><label for="cs-me">Médio (R$)</label><input class="inp" id="cs-me" inputmode="decimal" value="${e.med || ""}"></div><div class="fld"><label for="cs-ma">Máximo (R$)</label><input class="inp" id="cs-ma" inputmode="decimal" value="${e.max || ""}"></div></div>\n      ${s.length ? `<p class="hint" style="margin:6px 0 0">Hoje neste cargo: menor ${brl(Math.min(...s))}, maior ${brl(Math.max(...s))}, média ${brl(s.reduce((a, o) => a + o, 0) / s.length)}.</p>` : ""}`, {
            foot: (null != i ? '<button class="btn ghost" id="cs-x" style="color:var(--bad);margin-right:auto">Excluir</button>' : "") + '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cs-ok">Salvar</button>',
            onMount: o => {
                const t = a => num(String($(a, o).value).replace(/\./g, "").replace(",", "."));
                $("#cs-ok", o).onclick = () => {
                    const e = {
                        cargo: $("#cs-c", o).value.trim(),
                        min: t("#cs-mi"),
                        med: t("#cs-me"),
                        max: t("#cs-ma")
                    };
                    if (!e.cargo || !e.min) return toast("Informe o cargo e o mínimo.", !0);
                    if (e.max && e.max < e.min) return toast("O máximo não pode ser menor que o mínimo.", !0);
                    e.med || (e.med = e.max ? r2((e.min + e.max) / 2) : e.min);
                    const s = faixas65().slice();
                    if (null == i) {
                        if (faixaDe65(e.cargo)) return toast("Este cargo já tem faixa.", !0);
                        s.push(e);
                    } else s[i] = e;
                    S.data.config.cargosSal = s, save("config"), audit(`Salvou a faixa salarial de ${e.cargo}`), 
                    closeModal(), vCargos65(a);
                };
                const s = $("#cs-x", o);
                s && (s.onclick = () => {
                    const o = faixas65().slice();
                    o.splice(i, 1), S.data.config.cargosSal = o, save("config"), audit(`Excluiu a faixa salarial de ${e.cargo}`), 
                    closeModal(), vCargos65(a);
                });
            }
        });
    }, m = $("#cs-n", a);
    m && (m.onclick = () => p({}, null)), $$("[data-nc]", a).forEach(a => a.onclick = () => p({
        cargo: a.dataset.nc
    }, null)), $$("[data-ed]", a).forEach(a => a.onclick = () => p(e[+a.dataset.ed], +a.dataset.ed)), 
    $$("[data-ver]", a).forEach(t => t.onclick = () => {
        const n = e[+t.dataset.ver], d = o.filter(a => mesmo65(a.cargo, n.cargo) && "ok" !== s(a));
        modal(`${n.cargo} · fora da faixa`, `<table><thead><tr><th>Funcionário</th><th class="n">Salário</th><th class="n">Faixa</th><th></th></tr></thead><tbody>${d.map(a => `<tr><td><b>${esc(a.nome)}</b></td><td class="n">${brl(num(a.salario))}</td><td class="n">${brl(num(n.min))} a ${n.max ? brl(num(n.max)) : "—"}</td><td>${"abaixo" === s(a) && i ? `<button class="btn sm" data-rj="${esc(a.id)}">Reajustar para ${brl(num(n.min))}</button>` : pill65("warn", "acima do máximo")}</td></tr>`).join("")}</tbody></table><p class="hint" style="margin:8px 0 0">“Reajustar” gera o termo de alteração de cargo e salário para assinar no Portal, como na promoção.</p>`, {
            onMount: o => $$("[data-rj]", o).forEach(o => o.onclick = () => {
                const t = colabById(o.dataset.rj), e = {
                    cargo: t.cargo,
                    salario: num(t.salario)
                }, i = iso(hoje());
                t.salario = num(n.min);
                try {
                    registrarHist(t, "salario", brl(e.salario), brl(t.salario), "Ajuste à faixa salarial do cargo");
                } catch (a) {
                    self.__eng && __eng(a);
                }
                save("colab");
                try {
                    "function" == typeof termoPromocao49 && enviarDoc(t, `Termo de alteração de cargo e salário (${fd(i)})`, termoPromocao49(t, S.data.config.empresa || {}, e, i, "Ajuste à faixa salarial do cargo"), "contrato", !0);
                } catch (a) {
                    self.__eng && __eng(a);
                }
                audit(`Reajustou ${t.nome} para o mínimo da faixa (${brl(t.salario)})`), toast(`${t.nome}: salário ajustado para ${brl(t.salario)}.`), 
                closeModal(), vCargos65(a);
            })
        });
    });
}

VIEWS65.cargos = [ "Cargos e salários", vCargos65 ];

const CK_PADRAO = [ {
    id: "abertura",
    nome: "Abertura da loja",
    prazo: "09:00",
    itens: [ {
        t: "Vitrine limpa e iluminada",
        foto: !0
    }, {
        t: "Caixa conferido e troco separado",
        foto: !1
    }, {
        t: "Equipe completa no horário",
        foto: !1
    }, {
        t: "Aparelhos de demonstração carregados",
        foto: !0
    }, {
        t: "Ar-condicionado e luzes ligados",
        foto: !1
    } ]
}, {
    id: "fechamento",
    nome: "Fechamento da loja",
    prazo: "22:00",
    itens: [ {
        t: "Caixa fechado e sangria feita",
        foto: !1
    }, {
        t: "Aparelhos guardados no cofre",
        foto: !0
    }, {
        t: "Loja limpa e organizada",
        foto: !0
    }, {
        t: "Luzes, ar e portas desligados e trancados",
        foto: !1
    } ]
}, {
    id: "visita",
    nome: "Visita do supervisor",
    prazo: "",
    itens: [ {
        t: "Fachada e vitrine",
        foto: !0
    }, {
        t: "Uniforme e crachá da equipe",
        foto: !1
    }, {
        t: "Atendimento ao cliente observado",
        foto: !1
    }, {
        t: "Preços e etiquetas corretos",
        foto: !0
    }, {
        t: "Estoque organizado",
        foto: !0
    } ]
} ], ckModelos65 = () => S.data.config.checklists && S.data.config.checklists.length ? S.data.config.checklists : CK_PADRAO;

function vCheck65(a) {
    const o = (S.data.config.lojas || []).filter(a => !lojasVisiveis() || lojasVisiveis().includes(a.id)), t = S.ckDia || iso(hoje()), e = ckModelos65(), i = S.data.checklists || [], s = podeEditar() && can("admin", "rh"), n = iso(hoje()).slice(0, 7), d = a => {
        const o = i.filter(o => o.loja === a.id && String(o.data).slice(0, 7) === n);
        return o.length ? Math.round(o.reduce((a, o) => a + (+o.nota || 0), 0) / o.length) : null;
    }, l = (a, o) => {
        const e = ((a, o) => i.filter(e => e.loja === a.id && e.modeloId === o.id && e.data === t).sort((a, o) => String(o.fim).localeCompare(String(a.fim)))[0])(a, o);
        return e ? `<button class="btn ghost sm" data-ck="${esc(e.id)}" style="padding:2px 4px">${pill65(e.nota >= 90 ? "ok" : e.nota >= 70 ? "warn" : "bad", `${String(e.fim || "").slice(11, 16)} · ${e.nota}%${e.pend ? ` · ${e.pend} pend.` : ""}`)}</button>` : t === iso(hoje()) && o.prazo && (new Date).toTimeString().slice(0, 5) > o.prazo ? pill65("bad", "não feito") : pill65("mut", o.prazo ? "até " + o.prazo : "—");
    };
    a.innerHTML = `<div class="row" style="margin-bottom:12px;gap:8px;flex-wrap:wrap"><input class="inp" type="date" id="ck-d" value="${t}" max="${iso(hoje())}" style="width:auto"><span class="hint" style="flex:1">O gerente (ou quem tem cargo de gerente, subgerente, supervisor ou encarregado) responde no Portal do Colaborador, com foto.</span>${s ? '<button class="btn sec" id="ck-m">Modelos de checklist</button>' : ""}</div>\n    ${o.length ? `<section class="panel"><div class="tbl-wrap"><table><thead><tr><th>Loja</th>${e.map(a => `<th>${esc(a.nome)}</th>`).join("")}<th class="n">Nota do mês</th></tr></thead><tbody>${o.map(a => `<tr><td><b>${esc(a.nome)}</b></td>${e.map(o => `<td>${l(a, o)}</td>`).join("")}<td class="n">${null != d(a) ? d(a) + "%" : "—"}</td></tr>`).join("")}</tbody></table></div></section>` : '<div class="panel empty"><b>Nenhuma loja cadastrada</b>Cadastre as lojas em Minha loja.</div>'}\n    ${(() => {
        const a = i.filter(a => (a.itens || []).some(a => !1 === a.ok && !a.resolvido)).slice(-20).reverse();
        return a.length ? `<section class="panel"><h2 style="margin-bottom:8px">Pendências abertas</h2><ul class="list">${a.map(a => (a.itens || []).map((o, t) => !1 !== o.ok || o.resolvido ? "" : `<li><div class="t"><div>${esc(o.t)}</div><div>${esc(lojaNome65(a.loja))} · ${fd(a.data)} · ${esc(a.nome || "")}${o.obs ? " · " + esc(o.obs) : ""}</div></div>${s ? `<button class="btn ghost sm" data-res="${esc(a.id)}" data-k="${t}">Resolvido</button>` : ""}</li>`).join("")).join("")}</ul></section>` : "";
    })()}`, $("#ck-d", a).onchange = o => {
        S.ckDia = o.target.value, vCheck65(a);
    };
    const r = $("#ck-m", a);
    r && (r.onclick = () => modelosCk65(() => vCheck65(a))), $$("[data-ck]", a).forEach(a => a.onclick = () => {
        const o = i.find(o => o.id === a.dataset.ck);
        modal(`${o.nome} · ${lojaNome65(o.loja)}`, `<p class="hint" style="margin-top:0">${fd(o.data)} · ${esc(o.por || "")} · de ${String(o.inicio || "").slice(11, 16)} a ${String(o.fim || "").slice(11, 16)} · nota ${o.nota}%</p><ul class="list ck65">${(o.itens || []).map(a => `<li><div class="t"><div>${a.ok ? "✅" : "❌"} ${esc(a.t)}</div>${a.obs ? `<div>${esc(a.obs)}</div>` : ""}</div>${a.foto ? `<img src="${a.foto}" alt="Foto: ${esc(a.t)}" data-z>` : ""}</li>`).join("")}</ul>${o.obs ? `<p style="margin:8px 0 0"><b>Observação:</b> ${esc(o.obs)}</p>` : ""}${o.geo ? `<p class="hint" style="margin:6px 0 0">Local: ${(+o.geo.lat).toFixed(4)}, ${(+o.geo.lng).toFixed(4)}</p>` : ""}`, {
            size: "lg",
            onMount: a => $$("[data-z]", a).forEach(a => a.onclick = () => window.open(a.src, "_blank"))
        });
    }), $$("[data-res]", a).forEach(o => o.onclick = () => {
        const t = i.find(a => a.id === o.dataset.res);
        t.itens[+o.dataset.k].resolvido = (new Date).toISOString(), save("checklists"), 
        audit(`Resolveu a pendência "${t.itens[+o.dataset.k].t}" (${lojaNome65(t.loja)})`), 
        vCheck65(a);
    });
}

function modelosCk65(a) {
    const o = JSON.parse(JSON.stringify(ckModelos65())), t = a => {
        $("#ckm-l", a).innerHTML = o.map((a, o) => `<div class="panel" style="margin:0 0 8px;padding:12px" data-m="${o}"><div class="grid"><div class="fld"><label>Nome</label><input class="inp" data-f="nome" value="${esc(a.nome)}"></div><div class="fld"><label>Fazer até (hora, opcional)</label><input class="inp" type="time" data-f="prazo" value="${esc(a.prazo || "")}"></div>\n    <div class="fld full"><label>Itens (um por linha; termine com * para pedir foto)</label><textarea class="inp" data-f="itens" rows="5">${esc(a.itens.map(a => a.t + (a.foto ? " *" : "")).join("\n"))}</textarea></div></div><button class="btn ghost sm" data-rm="${o}" style="color:var(--bad)">Excluir modelo</button></div>`).join(""), 
        $$("[data-rm]", a).forEach(i => i.onclick = () => {
            e(a), o.splice(+i.dataset.rm, 1), t(a);
        });
    }, e = a => $$("[data-m]", a).forEach(a => {
        const t = o[+a.dataset.m];
        t.nome = $('[data-f="nome"]', a).value.trim(), t.prazo = $('[data-f="prazo"]', a).value, 
        t.itens = $('[data-f="itens"]', a).value.split("\n").map(a => a.trim()).filter(Boolean).slice(0, 25).map(a => ({
            t: a.replace(/\s*\*$/, "").slice(0, 120),
            foto: /\*$/.test(a)
        }));
    });
    modal("Modelos de checklist", '<div id="ckm-l"></div><button class="btn sec sm" id="ckm-n">Novo modelo</button>', {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ckm-ok">Salvar</button>',
        onMount: i => {
            t(i), $("#ckm-n", i).onclick = () => {
                e(i), o.push({
                    id: "ck" + Date.now().toString(36),
                    nome: "Novo checklist",
                    prazo: "",
                    itens: [ {
                        t: "Primeiro item",
                        foto: !1
                    } ]
                }), t(i);
            }, $("#ckm-ok", i).onclick = () => {
                if (e(i), o.some(a => !a.nome || !a.itens.length)) return toast("Cada modelo precisa de nome e pelo menos um item.", !0);
                S.data.config.checklists = o, save("config"), audit("Atualizou os modelos de checklist das lojas"), 
                closeModal(), toast("Modelos salvos. O Portal já usa os novos itens."), a && a();
            };
        }
    });
}

VIEWS65.check = [ "Checklist das lojas", vCheck65 ];

{
    const a = "function" == typeof alertasNovos ? alertasNovos : null;
    a && (alertasNovos = function() {
        const o = a.apply(this, arguments) || [];
        try {
            const a = ckModelos65().filter(a => a.prazo), t = (new Date).toTimeString().slice(0, 5), e = iso(hoje());
            (S.data.config.lojas || []).forEach(i => a.forEach(a => {
                t > a.prazo && diasLoja(i).includes(hoje().getDay()) && !(S.data.checklists || []).some(o => o.loja === i.id && o.modeloId === a.id && o.data === e) && o.push({
                    p: 3,
                    t: `${a.nome} não feita: ${i.nome}`,
                    s: `Prazo era ${a.prazo}.`,
                    cls: "warn",
                    v: "check"
                });
            }));
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    });
}

function feriasColetivas65(a) {
    const o = S.data.config.lojas || [], t = S.data.config.empresa || {};
    modal("Férias coletivas", `<p class="hint" style="margin-top:0">Para uma loja, um setor ou a empresa inteira. No máximo 2 períodos no ano, nenhum com menos de 10 dias (art. 139, §1º). Aviso aos funcionários e comunicações com 15 dias de antecedência.</p>\n    <div class="grid"><div class="fld"><label for="fc-l">Quem</label><select class="inp" id="fc-l"><option value="">Empresa inteira</option>${o.map(a => `<option value="loja:${esc(a.id)}">${esc(a.nome)}</option>`).join("")}${[ ...new Set(ativos().map(a => a.depto || "").filter(Boolean)) ].map(a => `<option value="setor:${esc(a)}">Setor: ${esc(a)}</option>`).join("")}</select></div>\n    <div class="fld"><label for="fc-i">Início</label><input class="inp" type="date" id="fc-i" value="${iso(addD(hoje(), 16))}"></div><div class="fld"><label for="fc-d">Dias</label><input class="inp" type="number" id="fc-d" min="10" max="30" value="15"></div></div><div id="fc-r" style="margin-top:10px"></div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="fc-ok">Lançar férias coletivas</button>',
        onMount: o => {
            const e = () => {
                const a = $("#fc-l", o).value, t = $("#fc-i", o).value, e = Math.max(0, parseInt($("#fc-d", o).value) || 0), i = ativos().filter(o => "pj" !== o.tipo && "afastado" !== o.status && (!a || (a.startsWith("loja:") ? o.loja === a.slice(5) : o.depto === a.slice(6)))).map(a => {
                    const o = pd(a.admissao), i = o ? Math.max(0, Math.floor(diffD(o, pd(t) || hoje()) / 30.4)) : 12, s = statusFerias(a), n = num(s.saldo);
                    let d = e, l = "saldo";
                    i < 12 && !n ? (d = Math.min(e, Math.round(2.5 * i * 100) / 100), l = "prop") : n && n < e && (d = n, 
                    l = "parcial");
                    const r = Math.max(0, Math.floor(d)), c = r ? calcFerias(a, r, !1, !1) : {
                        liq: 0
                    };
                    return {
                        c: a,
                        meses: i,
                        d: r,
                        sobra: Math.max(0, e - r),
                        tipo: l,
                        k: c
                    };
                });
                return {
                    q: a,
                    ini: t,
                    dias: e,
                    l: i
                };
            }, i = () => {
                const a = e(), i = $("#fc-r", o), s = diffD(hoje(), pd(a.ini) || hoje()), n = String(a.ini).slice(0, 4), d = new Set((S.data.ferias || []).filter(a => a.coletiva && String(a.inicio).slice(0, 4) === n).map(a => a.coletiva)).size, l = [ a.dias < 10 ? [ "bad", "Cada período de férias coletivas precisa ter pelo menos 10 dias." ] : null, s < 15 ? [ "bad", `Faltam ${s} dias para o início: o aviso precisa ser feito com 15 dias de antecedência.` ] : null, d >= 2 ? [ "bad", "Já existem 2 períodos de férias coletivas neste ano." ] : null ].filter(Boolean);
                i.innerHTML = `${l.map(a => `<div class="alert ${a[0]}" style="margin-bottom:8px">${esc(a[1])}</div>`).join("")}<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Tempo</th><th>Situação</th><th class="n">Líquido estimado</th></tr></thead><tbody>${a.l.map(a => `<tr><td><b>${esc(a.c.nome)}</b></td><td>${a.meses >= 12 ? "12 meses ou mais" : a.meses + " meses"}</td><td>${"saldo" === a.tipo ? pill65("ok", `${a.d} dias do saldo`) : "parcial" === a.tipo ? pill65("warn", `${a.d} dias do saldo + ${a.sobra} de licença remunerada`) : pill65("warn", `proporcional: ${a.d} dias${a.sobra ? ` + ${a.sobra} de licença remunerada` : ""} · novo período aquisitivo`)}</td><td class="n">${brl(a.k.liq || 0)}</td></tr>`).join("") || '<tr><td colspan="4" class="hint">Ninguém neste grupo.</td></tr>'}</tbody></table></div>\n          <p class="hint" style="margin:8px 0 0">${(t.porte || "").match(/ME|EPP|micro|pequeno/i) ? "Pelo porte cadastrado (ME ou EPP), a empresa está dispensada do comunicado ao Ministério do Trabalho (LC 123, art. 51, V). " : "ME e EPP são dispensadas do comunicado ao Ministério do Trabalho (LC 123, art. 51, V). "}Os dias além do direito de quem tem menos de 12 meses viram licença remunerada (art. 140).</p>`, 
                $("#fc-ok", o).disabled = !!l.length || !a.l.length;
            };
            [ "#fc-l", "#fc-i", "#fc-d" ].forEach(a => $(a, o).addEventListener("input", i)), 
            i(), $("#fc-ok", o).onclick = async () => {
                const o = e();
                if (!await nxConfirm(`Lançar férias coletivas para ${o.l.length} funcionário(s), de ${fd(o.ini)}, por ${o.dias} dias?`)) return;
                const t = "fc" + Date.now().toString(36), i = iso(addD(pd(o.ini), o.dias - 1)), s = o.q ? o.q.startsWith("loja:") ? lojaNome65(o.q.slice(5)) : "setor " + o.q.slice(6) : "empresa inteira";
                o.l.forEach(a => {
                    if (a.d && S.data.ferias.push({
                        id: uid(),
                        colabId: a.c.id,
                        inicio: o.ini,
                        dias: a.d,
                        abono: !1,
                        aquis: statusFerias(a.c).aquis ? iso(statusFerias(a.c).aquis) : a.c.admissao,
                        calc: a.k,
                        coletiva: t,
                        licRem: a.sobra || 0,
                        proporcional: "prop" === a.tipo
                    }), "prop" === a.tipo) try {
                        registrarHist(a.c, "ferias", "", "Férias coletivas proporcionais", `Novo período aquisitivo a partir de ${fd(o.ini)} (art. 140)`);
                    } catch (a) {
                        self.__eng && __eng(a);
                    }
                }), save("ferias"), S.data.config.feriasColetivas = [ ...S.data.config.feriasColetivas || [], {
                    id: t,
                    inicio: o.ini,
                    fim: i,
                    dias: o.dias,
                    quem: s,
                    n: o.l.length,
                    em: (new Date).toISOString(),
                    por: S.user.nome
                } ], save("config"), audit(`Lançou férias coletivas (${s}) de ${fd(o.ini)} a ${fd(i)} para ${o.l.length} funcionário(s)`), 
                o.l.forEach(a => {
                    try {
                        enviarDoc(a.c, `Aviso de férias coletivas (${fd(o.ini)} a ${fd(i)})`, docFC65("aviso", {
                            ...o,
                            fim: i,
                            quem: s,
                            x: a
                        }), "documento", !0);
                    } catch (a) {
                        self.__eng && __eng(a);
                    }
                }), closeModal(), toast("Férias coletivas lançadas. Os avisos foram para o Portal de cada um."), 
                docsFC65({
                    ...o,
                    fim: i,
                    quem: s,
                    id: t
                }), a && a();
            };
        }
    });
}

function docFC65(a, o) {
    const t = S.data.config.empresa || {}, e = `<b>${esc(t.nome || S.tenant.nome || "")}</b>${t.cnpj ? `, CNPJ ${esc(t.cnpj)}` : ""}`, i = `de <b>${fd(o.ini)}</b> a <b>${fd(o.fim)}</b> (${o.dias} dias)`, s = `${esc(t.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    })}`;
    if ("aviso" === a) return `<h2 style="text-align:center">AVISO DE FÉRIAS COLETIVAS</h2><p>A empresa ${e} comunica a(o) <b>${esc(o.x.c.nome)}</b> que concederá férias coletivas ${i}, abrangendo ${esc(o.quem)}, nos termos dos arts. 139 a 141 da CLT.</p>${"prop" === o.x.tipo ? `<p>Por contar menos de 12 meses de serviço, você gozará férias proporcionais de ${o.x.d} dias${o.x.sobra ? `, e os ${o.x.sobra} dias restantes serão de licença remunerada` : ""}. Um novo período aquisitivo começa no primeiro dia das férias (art. 140).</p>` : ""}<p>O pagamento das férias, acrescidas de 1/3, será feito até 2 dias antes do início (art. 145).</p><p>${s}</p>`;
    const n = `<table style="width:100%;border-collapse:collapse;margin:10px 0">${o.l.map(a => `<tr><td style="border:1px solid #ccc;padding:5px">${esc(a.c.nome)}</td><td style="border:1px solid #ccc;padding:5px">${esc(a.c.cargo || "")}</td></tr>`).join("")}</table>`;
    return "sindicato" === a ? `<h2 style="text-align:center">COMUNICAÇÃO DE FÉRIAS COLETIVAS AO SINDICATO</h2><p>Ao sindicato representativo da categoria profissional,</p><p>A empresa ${e} comunica, nos termos do art. 139, §3º, da CLT, que concederá férias coletivas ${i}, abrangendo ${esc(o.quem)}, com ${o.l.length} empregado(s):</p>${n}<p>${s}</p><p style="margin-top:40px">______________________________<br>${esc(t.nome || "")}</p>` : `<h2 style="text-align:center">COMUNICAÇÃO DE FÉRIAS COLETIVAS AO MINISTÉRIO DO TRABALHO E EMPREGO</h2><p>A empresa ${e} comunica, nos termos do art. 139, §2º, da CLT, as datas de início e fim das férias coletivas: ${i}, abrangendo ${esc(o.quem)}, com ${o.l.length} empregado(s).</p>${n}<p>${s}</p><p style="margin-top:40px">______________________________<br>${esc(t.nome || "")}</p>`;
}

function docsFC65(a) {
    modal("Comunicações das férias coletivas", `<p class="hint" style="margin-top:0">Envie até ${fd(iso(addD(pd(a.ini), -15)))} (15 dias antes do início).</p><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec" data-fd="sindicato">Comunicado ao sindicato</button><button class="btn sec" data-fd="mte">Comunicado ao Ministério do Trabalho</button></div>`, {
        onMount: o => $$("[data-fd]", o).forEach(o => o.onclick = () => printDoc("sindicato" === o.dataset.fd ? "Comunicação ao sindicato" : "Comunicação ao Ministério do Trabalho", docFC65(o.dataset.fd, a)))
    });
}

{
    const a = go;
    go = function(o) {
        const t = a.apply(this, arguments);
        return "ferias" === o && can("admin", "rh") && setTimeout(() => {
            const a = $("#view");
            if (!a || $("#fc65", a)) return;
            const o = (S.data.config.feriasColetivas || []).slice(-3).reverse();
            a.insertAdjacentHTML("afterbegin", `<section class="panel" id="fc65"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:220px"><h2 style="margin:0 0 2px">Férias coletivas</h2><span class="hint">Para uma loja, um setor ou a empresa inteira, com aviso e comunicações prontos.</span>${o.length ? `<div class="hint" style="margin-top:6px">${o.map(a => `${esc(a.quem)}: ${fd(a.inicio)} a ${fd(a.fim)} (${a.n} pessoas) <a href="#" data-fcd="${esc(a.id)}">comunicações</a>`).join("<br>")}</div>` : ""}</div>${podeEditar() ? '<button class="btn" id="fc65-n">Lançar férias coletivas</button>' : ""}</div></section>`);
            const t = $("#fc65-n", a);
            t && (t.onclick = () => feriasColetivas65(() => go("ferias"))), $$("[data-fcd]", a).forEach(a => a.onclick = o => {
                o.preventDefault();
                const t = (S.data.config.feriasColetivas || []).find(o => o.id === a.dataset.fcd), e = (S.data.ferias || []).filter(a => a.coletiva === t.id).map(a => ({
                    c: colabById(a.colabId) || {
                        nome: "—"
                    }
                }));
                docsFC65({
                    ini: t.inicio,
                    fim: t.fim,
                    dias: t.dias,
                    quem: t.quem,
                    l: e
                });
            });
        }, 60), t;
    };
}

function lerAFD65(a) {
    const o = [], t = a => String(a || "").replace(/\D/g, "");
    return String(a).split(/\r?\n/).forEach(a => {
        if (a.length < 20) return;
        const e = a[9];
        if ("3" !== e && "7" !== e) return;
        let i = a.slice(10).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
        if (i) {
            const e = t(a.slice(34, 46));
            o.push({
                data: `${i[1]}-${i[2]}-${i[3]}`,
                hora: `${i[4]}:${i[5]}`,
                doc: e,
                nsr: a.slice(0, 9)
            });
        } else i = a.slice(10, 22).match(/^(\d{2})(\d{2})(\d{4})(\d{2})(\d{2})$/), i && o.push({
            data: `${i[3]}-${i[2]}-${i[1]}`,
            hora: `${i[4]}:${i[5]}`,
            doc: t(a.slice(22, 34)),
            nsr: a.slice(0, 9)
        });
    }), o;
}

function importarAFD65() {
    modal("Importar batidas do relógio de ponto", '<p class="hint" style="margin-top:0">Arquivo AFD gerado pelo relógio (Control iD, Henry, Dimep, TopData e outros homologados). Cada batida é ligada ao funcionário pelo CPF ou PIS e entra no Cartão Ponto.</p><div class="fld"><label for="afd-f">Arquivo AFD (.txt)</label><input class="inp" type="file" id="afd-f" accept=".txt,.afd,text/plain"></div><div id="afd-r"></div>', {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="afd-ok" disabled>Importar</button>',
        onMount: a => {
            let o = null;
            $("#afd-f", a).onchange = async t => {
                const e = t.target.files[0];
                if (!e) return;
                const i = lerAFD65(await e.text()), s = a => String(a || "").replace(/\D/g, ""), n = {};
                S.data.colab.forEach(a => {
                    [ s(a.cpf), s(a.pis) ].filter(a => a.length >= 11).forEach(o => {
                        n[o.replace(/^0+/, "")] = a;
                    });
                });
                const d = {}, l = {};
                let r = 0;
                i.forEach(a => {
                    const o = n[a.doc.replace(/^0+/, "")];
                    if (!o) return void (l[a.doc] = (l[a.doc] || 0) + 1);
                    const t = S.data.ponto.find(t => t.colabId === o.id && t.data === a.data);
                    if (t && (t.marc || []).includes(a.hora)) return void r++;
                    const e = o.id + "|" + a.data;
                    (d[e] = d[e] || {
                        c: o,
                        data: a.data,
                        horas: new Set
                    }).horas.add(a.hora);
                });
                const c = Object.values(d), p = c.reduce((a, o) => a + o.horas.size, 0), m = {};
                c.forEach(a => {
                    const o = m[a.c.id] = m[a.c.id] || {
                        c: a.c,
                        n: 0,
                        de: a.data,
                        ate: a.data
                    };
                    o.n += a.horas.size, a.data < o.de && (o.de = a.data), a.data > o.ate && (o.ate = a.data);
                }), o = {
                    grupos: c,
                    arq: e.name
                }, $("#afd-r", a).innerHTML = `<div class="kpis" style="margin:10px 0"><div class="kpi"><b>${i.length}</b><span>batidas no arquivo</span></div><div class="kpi"><b>${p}</b><span>prontas para importar</span></div><div class="kpi"><b>${r}</b><span>já estavam no sistema</span></div><div class="kpi"><b style="color:var(--bad)">${Object.values(l).reduce((a, o) => a + o, 0)}</b><span>sem funcionário com esse CPF/PIS</span></div></div>\n          ${i.length ? "" : '<div class="alert bad">Não encontrei batidas neste arquivo. Confira se é o AFD do relógio.</div>'}\n          <div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Período</th><th class="n">Batidas</th></tr></thead><tbody>${Object.values(m).map(a => `<tr><td><b>${esc(a.c.nome)}</b></td><td>${fd(a.de)} a ${fd(a.ate)}</td><td class="n">${a.n}</td></tr>`).join("")}${Object.entries(l).map(([a, o]) => `<tr><td><b>CPF/PIS ${esc(a.slice(0, 3))}***${esc(a.slice(-2))}</b> ${pill65("bad", "sem cadastro")}</td><td class="hint">confira o CPF ou o PIS no cadastro</td><td class="n">${o}</td></tr>`).join("")}</tbody></table></div>`, 
                $("#afd-ok", a).disabled = !p, $("#afd-ok", a).textContent = `Importar ${p} batida(s)`;
            }, $("#afd-ok", a).onclick = () => {
                if (!o) return;
                let a = 0;
                o.grupos.forEach(t => {
                    let e = S.data.ponto.find(a => a.colabId === t.c.id && a.data === t.data);
                    e || (e = {
                        id: uid(),
                        colabId: t.c.id,
                        data: t.data,
                        marc: []
                    }, S.data.ponto.push(e));
                    const i = (e.marc || []).length;
                    e.marc = [ ...new Set([ ...e.marc || [], ...t.horas ]) ].sort(), a += e.marc.length - i, 
                    e.relogio = {
                        arq: o.arq,
                        em: (new Date).toISOString()
                    };
                }), save("ponto"), audit(`Importou ${a} batidas do relógio de ponto (${o.arq})`), 
                closeModal(), toast(`${a} batida(s) importada(s) para o Cartão Ponto.`), go("ponto");
            };
        }
    });
}

{
    const a = go;
    go = function(o) {
        const t = a.apply(this, arguments);
        return "ponto" === o && podeEditar() && setTimeout(() => {
            const a = $("#view");
            a && !$("#afd65", a) && (a.insertAdjacentHTML("afterbegin", '<div class="row" id="afd65" style="justify-content:flex-end;margin-bottom:8px"><button class="btn sec sm" id="afd65-b">Importar arquivo do relógio (AFD)</button></div>'), 
            $("#afd65-b", a).onclick = importarAFD65);
        }, 60), t;
    };
}

const RS_URL65 = "https://recrutamento.nexumdp.com.br/";

function vQuadro65(a) {
    const o = S.data.config.lojas || [], t = S.data.config.quadro || {}, e = ativos().filter(a => "pj" !== a.tipo), i = podeEditar() && can("admin", "rh"), s = "normal" === (S.data.config.empresa || {}).regime ? .358 : .2744, n = a => "afastado" === a.status || (S.data.ferias || []).some(o => o.colabId === a.id && o.inicio <= iso(hoje()) && iso(addD(pd(o.inicio), (+o.dias || 1) - 1)) >= iso(hoje())), d = [];
    o.forEach(a => {
        const o = t[a.id] || {};
        [ ...new Set([ ...Object.keys(o), ...e.filter(o => o.loja === a.id).map(a => String(a.cargo || "").trim()).filter(Boolean) ]) ].sort().forEach(t => {
            const i = e.filter(o => o.loja === a.id && String(o.cargo || "").trim() === t), l = null != o[t] ? +o[t] : null, r = faixaDe65(t), c = r ? num(r.med) : i.length ? i.reduce((a, o) => a + num(o.salario), 0) / i.length : 0;
            d.push({
                l: a,
                k: t,
                pl: l,
                at: i.length,
                fora: i.filter(n).length,
                dif: null == l ? null : i.length - l,
                custo: r2(c * (1 + s))
            });
        });
    });
    const l = d.filter(a => a.dif < 0);
    d.filter(a => a.dif > 0);
    a.innerHTML = `<div class="kpis" style="margin-bottom:12px"><div class="kpi"><b>${d.reduce((a, o) => a + (o.pl || 0), 0)}</b><span>pessoas planejadas</span></div><div class="kpi"><b>${e.length}</b><span>no quadro hoje</span></div><div class="kpi"><b style="color:var(--bad)">${l.reduce((a, o) => a - o.dif, 0)}</b><span>vagas abertas no plano</span></div><div class="kpi"><b>${brl(l.reduce((a, o) => a + -o.dif * o.custo, 0))}</b><span>custo mensal para completar</span></div></div>\n    <section class="panel"><div class="panel-head"><h2 style="flex:1">Planejado x atual</h2><span class="hint">Custo = salário médio da faixa (ou a média atual) + encargos e provisões. Férias e afastados contam no quadro.</span></div>\n    ${d.length ? `<div class="tbl-wrap"><table><thead><tr><th>Loja</th><th>Cargo</th><th class="n">Planejado</th><th class="n">Atual</th><th class="n">Diferença</th><th class="n">Custo por pessoa/mês</th><th></th></tr></thead><tbody>${d.map((a, o) => `<tr><td><b>${esc(a.l.nome)}</b></td><td>${esc(a.k)}</td><td class="n">${i ? `<input class="inp" type="number" min="0" max="99" data-q="${o}" value="${null != a.pl ? a.pl : ""}" placeholder="—" style="width:64px;text-align:right">` : null != a.pl ? a.pl : "—"}</td><td class="n">${a.at}${a.fora ? `<div class="hint">${a.fora} de férias/afastado</div>` : ""}</td><td class="n" style="color:${a.dif < 0 ? "var(--bad)" : a.dif > 0 ? "var(--warn)" : "inherit"}">${null == a.dif ? "—" : a.dif > 0 ? "+" + a.dif : a.dif}</td><td class="n">${a.custo ? brl(a.custo) : "—"}</td><td>${a.dif < 0 ? `<a class="btn sm" target="_blank" rel="noopener" href="${RS_URL65}?pedir=${encodeURIComponent(a.k)}&local=${encodeURIComponent(a.l.nome)}&qtd=${-a.dif}">Pedir vaga</a>` : 0 === a.dif ? pill65("ok", "completo") : a.dif > 0 ? pill65("warn", "acima") : ""}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty" style="margin:0"><b>Cadastre as lojas</b>O quadro planejado é por loja e cargo.</div>'}\n    ${i && o.length ? '<div class="row" style="margin-top:10px;gap:8px"><button class="btn sec sm" id="qd-c">Incluir cargo numa loja</button><span class="sp"></span><button class="btn" id="qd-ok">Salvar quadro</button></div>' : ""}</section>\n    <p class="note">“Pedir vaga” abre o NEXUM Recrutamento com o pedido preenchido (cargo, loja e quantidade), para o administrador ou o recrutador aprovar.</p>`;
    const r = $("#qd-ok", a);
    r && (r.onclick = () => {
        const o = JSON.parse(JSON.stringify(t));
        $$("[data-q]", a).forEach(a => {
            const t = d[+a.dataset.q];
            o[t.l.id] = o[t.l.id] || {}, "" === a.value ? delete o[t.l.id][t.k] : o[t.l.id][t.k] = Math.max(0, parseInt(a.value) || 0);
        }), S.data.config.quadro = o, save("config"), audit("Atualizou o quadro planejado das lojas"), 
        toast("Quadro salvo."), vQuadro65(a);
    });
    const c = $("#qd-c", a);
    c && (c.onclick = () => modal("Incluir cargo no quadro", `<div class="grid"><div class="fld"><label for="qc-l">Loja</label><select class="inp" id="qc-l">${o.map(a => `<option value="${esc(a.id)}">${esc(a.nome)}</option>`).join("")}</select></div><div class="fld"><label for="qc-k">Cargo</label><input class="inp" id="qc-k" list="qc-dl"><datalist id="qc-dl">${[ ...new Set([ ...faixas65().map(a => a.cargo), ...e.map(a => a.cargo).filter(Boolean) ]) ].map(a => `<option value="${esc(a)}">`).join("")}</datalist></div><div class="fld"><label for="qc-n">Planejado</label><input class="inp" type="number" min="0" id="qc-n" value="1"></div></div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="qc-ok">Incluir</button>',
        onMount: o => $("#qc-ok", o).onclick = () => {
            const e = $("#qc-l", o).value, i = $("#qc-k", o).value.trim();
            if (!i) return toast("Informe o cargo.", !0);
            const s = JSON.parse(JSON.stringify(t));
            s[e] = s[e] || {}, s[e][i] = Math.max(0, parseInt($("#qc-n", o).value) || 0), S.data.config.quadro = s, 
            save("config"), audit(`Incluiu ${i} no quadro planejado`), closeModal(), vQuadro65(a);
        }
    }));
}

function oferecerTurno65(a, o, t) {
    const e = (S.data.config.lojas || []).find(o => o.id === a), i = iso(o), s = sugestoesCobertura(a, o), n = ativos().find(t => t.loja === a && turnoDia(t, o, S.data.config)), d = n ? turnoDia(n, o, S.data.config) : {
        ent: "08:00",
        sai: "16:20",
        int: 60
    };
    if (!s.length) return toast("Ninguém da loja pode cobrir este dia sem passar de 6 dias seguidos.", !0);
    modal(`Oferecer turno · ${e ? e.nome : ""} · ${fd(i)}`, `<div class="grid"><div class="fld"><label for="tv-e">Entrada</label><input class="inp" type="time" id="tv-e" value="${d.ent}"></div><div class="fld"><label for="tv-s">Saída</label><input class="inp" type="time" id="tv-s" value="${d.sai}"></div><div class="fld"><label for="tv-i">Intervalo (min)</label><input class="inp" type="number" id="tv-i" value="${+d.int || 60}"></div>\n    <div class="fld"><label for="tv-p">Como paga</label><select class="inp" id="tv-p"><option value="he">Hora extra (100% na folga)</option><option value="bh">Banco de horas</option></select></div><div class="fld"><label for="tv-a">Aberta até</label><input class="inp" type="datetime-local" id="tv-a" value="${iso(addD(o, -1))}T18:00"></div></div>\n    <p style="margin:10px 0 6px"><b>Vai para ${s.length} colega(s):</b> ${s.map(a => esc(a.nome)).join(", ")}</p><p class="hint" style="margin:0">Só quem é da loja, está de folga no dia e não passa de 6 dias seguidos de trabalho.</p>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="tv-ok">Enviar a oferta</button>',
        onMount: o => $("#tv-ok", o).onclick = () => {
            const n = {
                id: "tv" + Date.now().toString(36),
                loja: a,
                lojaNome: e ? e.nome : "",
                dia: i,
                ent: $("#tv-e", o).value,
                sai: $("#tv-s", o).value,
                int: +$("#tv-i", o).value || 0,
                paga: $("#tv-p", o).value,
                ate: $("#tv-a", o).value,
                para: s.map(a => a.id),
                candidatos: [],
                recusas: [],
                status: "aberta",
                por: S.user.nome,
                em: (new Date).toISOString()
            };
            S.data.turnos = [ ...S.data.turnos || [], n ], save("turnos"), audit(`Ofereceu turno vago em ${n.lojaNome} (${fd(i)}) para ${s.length} colega(s)`), 
            "function" == typeof pushEnviar && pushEnviar({
                colabs: n.para
            }, `Turno vago em ${fd(i)}`, `${n.lojaNome} · ${n.ent} às ${n.sai}. Toque para dizer se pode cobrir.`, PUSH_PORTAL, "turno"), 
            closeModal(), toast("Oferta enviada. Quem puder cobrir responde pelo Portal."), 
            t && t();
        }
    });
}

function confirmarTurno65(a, o, t) {
    const e = colabById(o);
    if (e) {
        e.excecoes = {
            ...e.excecoes || {},
            [a.dia]: {
                ent: a.ent,
                sai: a.sai,
                int: a.int,
                motivo: `Cobertura de turno vago (${"bh" === a.paga ? "banco de horas" : "hora extra"})`
            }
        }, save("colab"), a.status = "preenchida", a.escolhido = o, a.escolhidoNome = e.nome, 
        a.fechadoEm = (new Date).toISOString(), save("turnos");
        try {
            registrarHist(e, "escala", "Folga", `Trabalho em ${fd(a.dia)} (${a.ent} às ${a.sai})`, "Cobriu turno vago");
        } catch (a) {
            self.__eng && __eng(a);
        }
        if (audit(`Confirmou ${e.nome} no turno vago de ${fd(a.dia)} (${a.lojaNome})`), 
        "function" == typeof pushEnviar) {
            pushEnviar({
                colabs: [ o ]
            }, "Turno confirmado ✅", `${fd(a.dia)} · ${a.lojaNome} · ${a.ent} às ${a.sai}. Já está na sua escala.`, PUSH_PORTAL, "turno");
            const t = (a.candidatos || []).map(a => a.id).filter(a => a !== o);
            t.length && pushEnviar({
                colabs: t
            }, "Turno preenchido", `O turno de ${fd(a.dia)} já foi coberto. Obrigado pela disposição!`, PUSH_PORTAL, "turno");
        }
        toast(`${e.nome} confirmado(a). A escala do dia foi atualizada.`), t && t();
    }
}

function vTurnos65(a) {
    const o = (S.data.config.lojas || []).filter(a => !lojasVisiveis() || lojasVisiveis().includes(a.id)).map(a => a.id), t = faltasCobertura(14).filter(a => o.includes(a.l.id)), e = (S.data.turnos || []).filter(a => o.includes(a.loja)).sort((a, o) => String(o.em).localeCompare(String(a.em))), i = podeEditar();
    a.innerHTML = `<section class="panel"><h2 style="margin-bottom:6px">Dias abaixo do mínimo (próximos 14 dias)</h2>${t.length ? `<ul class="list">${t.map(a => {
        return `<li><div class="t"><div>${esc(a.l.nome)} · ${a.d.toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "2-digit"
        })}</div><div>${a.n} de ${a.min} no mínimo</div></div>${o = a.l, t = a.d, e.find(a => a.loja === o.id && a.dia === iso(t) && "aberta" === a.status) ? pill65("warn", "oferta enviada") : i ? `<button class="btn sm" data-of="${esc(a.l.id)}" data-d="${iso(a.d)}">Oferecer aos colegas</button>` : ""}</li>`;
        var o, t;
    }).join("")}</ul>` : '<p class="hint" style="margin:0">Nenhuma loja abaixo do mínimo. O mínimo de cada loja é definido em Minha loja.</p>'}</section>\n    <section class="panel"><h2 style="margin-bottom:6px">Ofertas</h2>${e.length ? `<ul class="list">${e.slice(0, 30).map(a => `<li style="display:block"><div class="row" style="gap:8px"><div class="t" style="flex:1"><div><b>${esc(a.lojaNome)}</b> · ${fd(a.dia)} · ${a.ent} às ${a.sai}</div><div>enviada a ${(a.para || []).length} · ${(a.candidatos || []).length} quer(em) · ${(a.recusas || []).length} não pode(m)</div></div>${"preenchida" === a.status ? pill65("ok", "coberto por " + (a.escolhidoNome || "")) : "cancelada" === a.status ? pill65("mut", "cancelada") : pill65("warn", "aberta")}</div>\n      ${"aberta" === a.status && i ? `<div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">${(a.candidatos || []).map(o => `<button class="btn sm" data-cf="${esc(a.id)}" data-c="${esc(o.id)}">Confirmar ${esc(o.nome)}</button>`).join("")}<button class="btn ghost sm" data-cx="${esc(a.id)}" style="color:var(--bad)">Cancelar oferta</button></div>` : ""}</li>`).join("")}</ul>` : '<p class="hint" style="margin:0">Nenhuma oferta ainda.</p>'}</section>`, 
    $$("[data-of]", a).forEach(o => o.onclick = () => oferecerTurno65(o.dataset.of, pd(o.dataset.d), () => vTurnos65(a))), 
    $$("[data-cf]", a).forEach(o => o.onclick = () => confirmarTurno65(e.find(a => a.id === o.dataset.cf), o.dataset.c, () => vTurnos65(a))), 
    $$("[data-cx]", a).forEach(o => o.onclick = async () => {
        if (!await nxConfirm("Cancelar esta oferta de turno?")) return;
        const t = e.find(a => a.id === o.dataset.cx);
        t.status = "cancelada", save("turnos"), audit(`Cancelou a oferta de turno de ${fd(t.dia)}`), 
        vTurnos65(a);
    });
}

VIEWS65.quadro = [ "Quadro planejado", vQuadro65 ], VIEWS65.turnos = [ "Turnos vagos", vTurnos65 ];

const TIPOS_RB = {
    transporte: "Transporte",
    alimentacao: "Alimentação",
    material: "Material de trabalho",
    celular: "Celular e internet",
    outro: "Outro"
}, reembAprov65 = (a, o) => (S.data.solic || []).filter(t => "reembolso" === t.tipo && t.colabId === a && [ "aprovado", "aprovada" ].includes(t.status) && "pix" !== (t.dados || {}).modo && (t.dados || {}).comp === o).reduce((a, o) => a + num((o.dados || {}).valor), 0);

{
    const a = folhaItem;
    folhaItem = function(o) {
        const t = a.apply(this, arguments);
        return o && num(o.reemb) && (t.liq = r2(t.liq + num(o.reemb)), t.reemb = num(o.reemb)), 
        t;
    };
}

{
    const a = linhasHolerite;
    linhasHolerite = function(o, t) {
        const e = a.apply(this, arguments);
        return o && num(o.reemb) && e.push([ "660", "Reembolso de despesas", "", num(o.reemb), 0 ]), 
        e;
    };
}

{
    const a = atualizarExtrasFolha;
    atualizarExtrasFolha = function(o) {
        const t = a.apply(this, arguments);
        try {
            (o.itens || []).forEach(a => {
                a.reemb = r2(reembAprov65(a.colabId, o.comp));
            });
        } catch (a) {
            self.__eng && __eng(a);
        }
        return t;
    };
}

{
    const a = aplicarSolic;
    aplicarSolic = function(o) {
        if (o && "reembolso" === o.tipo) {
            const a = o.dados || {}, t = (S.data.folhas || []).filter(a => !a.tipo).filter(a => !a.fechada).map(a => a.comp).sort()[0] || iso(hoje()).slice(0, 7);
            return a.comp = a.comp || t, a.modo = a.modo || "folha", o.dados = a, "pix" === a.modo ? `Reembolso de ${brl(num(a.valor))} aprovado para pagar por PIX.` : `Reembolso de ${brl(num(a.valor))} entra na folha de ${mesNome(a.comp)}, sem INSS e IRRF.`;
        }
        return a.apply(this, arguments);
    };
}

{
    const a = resumoSolic;
    resumoSolic = function(o) {
        if (o && "reembolso" === o.tipo) {
            const a = o.dados || {};
            return `Reembolso · ${TIPOS_RB[a.tipo] || "Despesa"} · ${brl(num(a.valor))}${a.motivo ? " · " + a.motivo : ""}`;
        }
        return a.apply(this, arguments);
    };
}

function vReemb65(a) {
    const o = (S.data.solic || []).filter(a => "reembolso" === a.tipo).sort((a, o) => String(o.criadoEm).localeCompare(String(a.criadoEm))), t = o.filter(a => "pendente" === a.status), e = S.data.config.reembolso || {}, i = podeEditar() && can("admin", "rh");
    a.innerHTML = `<div class="kpis" style="margin-bottom:12px"><div class="kpi"><b>${t.length}</b><span>para decidir</span></div><div class="kpi"><b>${brl(t.reduce((a, o) => a + num(o.dados.valor), 0))}</b><span>em análise</span></div><div class="kpi"><b>${brl(o.filter(a => [ "aprovado", "aprovada" ].includes(a.status) && String(a.criadoEm).slice(0, 7) === iso(hoje()).slice(0, 7)).reduce((a, o) => a + num(o.dados.valor), 0))}</b><span>aprovado no mês</span></div></div>\n    <section class="panel"><div class="panel-head"><h2 style="flex:1">Pedidos de reembolso</h2>${i ? '<button class="btn sec sm" id="rb-cfg">Tipos e limites</button>' : ""}</div>\n    ${o.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Tipo</th><th class="n">Valor</th><th>Recibo</th><th>Situação</th><th></th></tr></thead><tbody>${o.slice(0, 80).map(a => {
        const o = colabById(a.colabId) || {}, t = a.dados || {}, s = num((e[t.tipo] || {}).max);
        return `<tr><td><b>${esc(o.nome || "—")}</b><div class="hint">${fd(String(a.criadoEm).slice(0, 10))}${t.motivo ? " · " + esc(t.motivo) : ""}</div></td><td>${esc(TIPOS_RB[t.tipo] || t.tipo || "")}${t.estab ? `<div class="hint">${esc(t.estab)}</div>` : ""}</td><td class="n">${brl(num(t.valor))}${s && num(t.valor) > s ? `<div class="hint" style="color:var(--bad)">acima do limite de ${brl(s)}</div>` : ""}</td><td>${t.foto ? `<button class="btn ghost sm" data-ft="${esc(a.id)}">📷 ver</button>` : "—"}${t.ia ? `<div class="hint">IA leu ${brl(num(t.ia.valor))}${t.ia.data ? " · " + fd(t.ia.data) : ""}</div>` : ""}</td>\n        <td>${"pendente" === a.status ? pill65("warn", "pendente") : [ "aprovado", "aprovada" ].includes(a.status) ? pill65("ok", "pix" === t.modo ? "aprovado · PIX" : "aprovado · folha " + (t.comp ? mesNome(t.comp) : "")) : pill65("bad", "recusado")}</td><td>${"pendente" === a.status && i ? `<button class="btn sm" data-dec="${esc(a.id)}">Decidir</button>` : ""}</td></tr>`;
    }).join("")}</tbody></table></div>` : '<div class="panel empty" style="margin:0"><b>Nenhum pedido de reembolso</b>O funcionário pede pelo Portal, com a foto do recibo.</div>'}</section>`, 
    $$("[data-ft]", a).forEach(a => a.onclick = () => {
        const t = o.find(o => o.id === a.dataset.ft);
        modal("Recibo", `<img src="${t.dados.foto}" alt="Recibo" style="width:100%;border-radius:10px">`, {
            size: "lg"
        });
    }), $$("[data-dec]", a).forEach(t => t.onclick = () => {
        const e = o.find(a => a.id === t.dataset.dec);
        modal("Decidir reembolso", `<p style="margin-top:0">${esc(resumoSolic(e))}</p><div class="fld"><label for="rb-m">Como pagar</label><select class="inp" id="rb-m"><option value="folha">Na próxima folha (sem INSS e IRRF)</option><option value="pix">Por PIX, fora da folha</option></select></div><div class="fld"><label for="rb-r">Resposta ao funcionário (opcional)</label><input class="inp" id="rb-r" maxlength="200"></div>`, {
            foot: '<button class="btn sec" id="rb-n">Recusar</button><button class="btn" id="rb-s">Aprovar</button>',
            onMount: o => {
                const t = t => {
                    if (e.status = t, e.resposta = $("#rb-r", o).value.trim(), e.respondidaEm = (new Date).toISOString(), 
                    e.respondidaPor = S.user.nome, "aprovado" === t) {
                        e.dados.modo = $("#rb-m", o).value;
                        const a = aplicarSolic(e);
                        toast(a);
                    } else toast("Reembolso recusado.");
                    save("solic"), audit(`${"aprovado" === t ? "Aprovou" : "Recusou"} reembolso de ${brl(num(e.dados.valor))} (${(colabById(e.colabId) || {}).nome || ""})`), 
                    closeModal(), vReemb65(a);
                };
                $("#rb-s", o).onclick = () => t("aprovado"), $("#rb-n", o).onclick = () => {
                    if (!$("#rb-r", o).value.trim()) return toast("Explique o motivo da recusa na resposta.", !0);
                    t("recusado");
                };
            }
        });
    });
    const s = $("#rb-cfg", a);
    s && (s.onclick = () => modal("Tipos e limites de reembolso", `<p class="hint" style="margin-top:0">Limite por pedido (deixe em branco para não ter limite). Pedido acima do limite aparece marcado para você decidir.</p><div class="grid">${Object.entries(TIPOS_RB).map(([a, o]) => `<div class="fld"><label>${o}</label><input class="inp" data-li="${a}" inputmode="decimal" value="${(e[a] || {}).max || ""}"></div>`).join("")}</div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="li-ok">Salvar</button>',
        onMount: o => $("#li-ok", o).onclick = () => {
            const t = {};
            $$("[data-li]", o).forEach(a => {
                const o = num(String(a.value).replace(",", "."));
                o && (t[a.dataset.li] = {
                    max: o
                });
            }), S.data.config.reembolso = t, save("config"), audit("Atualizou os limites de reembolso"), 
            closeModal(), vReemb65(a);
        }
    }));
}

VIEWS65.reemb = [ "Reembolsos", vReemb65 ];
