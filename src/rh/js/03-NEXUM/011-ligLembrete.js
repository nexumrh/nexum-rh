function ligLembrete(a, e) {
    const o = $("#ps-lb", a);
    o && (o.onclick = () => copiarLembreteNR1(e));
}

function copiarLembreteNR1(a) {
    const e = `Olá, equipe! Está aberta a pesquisa de bem-estar no trabalho${a.ate ? ` até ${fd(a.ate)}` : ""}. É ANÔNIMA: ninguém fica sabendo o que você respondeu, nem o seu gestor. Leva uns 5 minutos. Entre no portal, em "Pesquisas": ${linkPortal()}\nSua resposta ajuda a melhorar o dia a dia de todo mundo. Obrigado!`;
    navigator.clipboard.writeText(e).then(() => toast("Lembrete copiado. Cole no grupo de WhatsApp da equipe."), () => modal("Lembrete", `<textarea class="inp" style="min-height:160px">${esc(e)}</textarea>`, {
        size: "sm"
    }));
}

function abrirNR1(a) {
    if (nr1Rodadas().some(a => a.ativa)) return toast("Já existe uma avaliação aberta. Encerre a atual antes de abrir outra.", !0);
    const e = ativos().filter(a => "pj" !== a.tipo && !(a.portal && a.portal.ativo)).length;
    modal("Abrir avaliação de riscos psicossociais", `<div class="grid"><div class="fld full"><label for="nr-t">Nome</label><input class="inp" id="nr-t" value="Riscos psicossociais · ${hoje().getFullYear()}${hoje().getMonth() < 6 ? "/1" : "/2"}"></div><div class="fld"><label for="nr-a">Respostas até</label><input class="inp" type="date" id="nr-a" value="${iso(addD(hoje(), 15))}"></div></div>\n    <p class="hint">São ${nr1Perguntas().perguntas.length} perguntas em ${NR1_DIMS.length} fatores de risco, com notas de 1 (discordo totalmente) a 5 (concordo totalmente). Ninguém vê quem respondeu o quê: o sistema guarda só as notas e a loja, e lojas com poucas respostas aparecem agrupadas.</p>\n    ${e ? `<p class="pill warn" style="white-space:normal">${e} funcionário(s) ainda não têm acesso ao portal e não vão conseguir responder.</p>` : ""}\n    <details><summary class="hint" style="cursor:pointer">Ver as perguntas</summary><ol class="hint">${NR1_DIMS.map(a => `<li><b>${esc(a[1])}</b><ul>${a[3].map(a => `<li>${esc(a)}</li>`).join("")}</ul></li>`).join("")}</ol></details>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="nr-ok">Abrir para a equipe</button>',
        onMount: e => {
            $("#nr-ok", e).onclick = () => {
                const o = $("#nr-t", e).value.trim(), t = $("#nr-a", e).value;
                if (!o || !t) return toast("Informe o nome e a data.", !0);
                if (t < iso(hoje())) return toast("A data precisa ser hoje ou depois.", !0);
                const s = uid();
                S.data.pesq.push({
                    id: s,
                    tipo: "nr1",
                    titulo: o.slice(0, 120),
                    ...nr1Perguntas(),
                    ativa: !0,
                    ate: t,
                    criadaEm: (new Date).toISOString(),
                    convidados: ativos().filter(a => "pj" !== a.tipo).length,
                    respostas: [],
                    responderam: []
                }), save("pesq"), audit(`Abriu a avaliação de riscos psicossociais "${o}"`), S.psiRod = s, 
                closeModal(), toast("Avaliação aberta. Ela já aparece no portal de cada funcionário."), 
                vPsi(a, "rod"), copiarLembreteNR1(S.data.pesq.find(a => a.id === s));
            };
        }
    });
}

function formAcaoNR1(a, e, o, t) {
    const s = S.data.config.lojas || [], i = t ? t.dim : o;
    modal(t ? "Atualizar ação" : "Nova ação do plano", `<div class="grid"><div class="fld full"><label for="pa-d">Fator de risco</label><select class="inp" id="pa-d">${opts(NR1_DIMS.map((a, e) => [ e, a[1] ]), i)}</select></div>\n    <div class="fld full"><label for="pa-a">O que será feito</label><textarea class="inp" id="pa-a" maxlength="400">${esc(t ? t.acao : "")}</textarea><div class="row" id="pa-s" style="gap:6px;flex-wrap:wrap;margin-top:6px"></div></div>\n    ${s.length ? `<div class="fld"><label for="pa-l">Loja</label><select class="inp" id="pa-l">${opts([ [ "", "Todas as lojas" ], ...s.map(a => [ a.id, a.nome ]) ], t && t.loja || "")}</select></div>` : ""}\n    <div class="fld"><label for="pa-r">Responsável</label><input class="inp" id="pa-r" value="${esc(t ? t.resp : "")}"></div><div class="fld"><label for="pa-p">Prazo</label><input class="inp" type="date" id="pa-p" value="${t ? t.prazo || "" : iso(addD(hoje(), 30))}"></div>\n    ${t ? `<div class="fld"><label for="pa-st">Situação</label><select class="inp" id="pa-st">${opts([ [ "aberta", "A fazer" ], [ "andamento", "Em andamento" ], [ "concluida", "Concluída" ] ], t.status)}</select></div><div class="fld full"><label for="pa-e">Prova de que foi feito</label><input class="inp" id="pa-e" maxlength="300" value="${esc(t.evidencia || "")}" placeholder="Ex.: lista de presença do treinamento de 10/11, nova escala publicada"></div>` : ""}</div>`, {
        foot: (t ? '<button class="btn ghost" id="pa-x" style="color:var(--bad);margin-right:auto">Excluir</button>' : "") + '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pa-ok">Salvar</button>',
        onMount: o => {
            const s = () => {
                $("#pa-s", o).innerHTML = (NR1_DIMS[+$("#pa-d", o).value] || [])[4].map((a, e) => `<button type="button" class="btn ghost sm" data-sg="${e}" style="text-align:left;white-space:normal">+ ${esc(a)}</button>`).join(""), 
                $$("[data-sg]", o).forEach(a => a.onclick = () => {
                    $("#pa-a", o).value = NR1_DIMS[+$("#pa-d", o).value][4][+a.dataset.sg];
                });
            };
            $("#pa-d", o).onchange = s, s(), $("#pa-ok", o).onclick = () => {
                const s = $("#pa-a", o).value.trim(), i = $("#pa-r", o).value.trim(), n = $("#pa-p", o).value;
                if (!s || !i || !n) return toast("Preencha a ação, o responsável e o prazo.", !0);
                const r = t ? $("#pa-st", o).value : "aberta", d = t ? $("#pa-e", o).value.trim() : "";
                if ("concluida" === r && !d) return toast("Para concluir, descreva a prova de que a ação foi feita.", !0);
                const l = {
                    ...t || {
                        id: uid(),
                        rodada: e.id,
                        criadoEm: (new Date).toISOString()
                    },
                    dim: +$("#pa-d", o).value,
                    acao: s.slice(0, 400),
                    loja: $("#pa-l", o) ? $("#pa-l", o).value : "",
                    resp: i.slice(0, 120),
                    prazo: n,
                    status: r,
                    evidencia: d.slice(0, 300),
                    ..."concluida" !== r || t && t.concluidaEm ? {} : {
                        concluidaEm: iso(hoje())
                    }
                };
                S.data.psi = [ ...(S.data.psi || []).filter(a => a.id !== l.id), l ], save("psi"), 
                audit(`${t ? "Atualizou" : "Criou"} ação do plano psicossocial: ${l.acao.slice(0, 60)}`), 
                closeModal(), vPsi(a, "plano");
            };
            const i = $("#pa-x", o);
            i && (i.onclick = () => {
                S.data.psi = S.data.psi.filter(a => a.id !== t.id), save("psi"), closeModal(), vPsi(a, "plano");
            });
        }
    });
}

function docNR1(a, e, o) {
    const t = nr1Resp(a.id), s = nr1Medias(t, a), {grupos: i} = nr1Grupos(t), n = (S.data.psi || []).filter(e => e.rodada === a.id), r = `<h2>Inventário de riscos psicossociais</h2><p style="text-align:center;margin-top:-10px;font-family:Arial,sans-serif;font-size:12px">Parte integrante do Programa de Gerenciamento de Riscos (NR-1, item 1.5) · ${esc(a.titulo)}</p>\n    <h3>1. Identificação</h3><table><tr><th>Período da avaliação</th><td>${fdP(a.criadaEm)} a ${fd(a.ate)}</td></tr><tr><th>Trabalhadores convidados</th><td>${a.convidados || "—"}</td></tr><tr><th>Respostas</th><td>${t.length} (${Math.round(t.length / Math.max(1, a.convidados || t.length) * 100)}% de participação)</td></tr><tr><th>Unidades avaliadas</th><td>${esc((S.data.config.lojas || []).map(a => a.nome).join(", ") || "Unidade única")}</td></tr></table>\n    <h3>2. Metodologia</h3><p>Questionário anônimo aplicado pelo Portal do Colaborador, com ${a.perguntas.length} afirmações agrupadas em ${NR1_DIMS.length} fatores de risco psicossocial (carga e metas, jornada e pausas, autonomia, apoio da liderança, relacionamento, assédio e discriminação, atendimento ao público e segurança, clareza de papel, reconhecimento e justiça, bem-estar). Cada afirmação recebe nota de 1 (discordo totalmente) a 5 (concordo totalmente). A probabilidade é estimada pela média do fator (abaixo de 2,75: alta; de 2,75 a 3,74: média; a partir de 3,75: baixa) e combinada com a severidade do fator para chegar à classificação do risco. Para preservar o anonimato, nenhum dado de identificação foi coletado e unidades com menos de ${NR1_MIN_LOJA} respostas foram analisadas em conjunto.</p>\n    <h3>3. Resultado e classificação</h3><table><tr><th>Fator de risco</th><th class="n">Média</th><th class="n">Desfavorável</th><th>Probabilidade</th><th>Severidade</th><th>Classificação</th></tr>${NR1_DIMS.map((a, e) => {
        return `<tr><td>${esc(a[1])}</td><td class="n">${null == s[e].m ? "—" : s[e].m.toFixed(2).replace(".", ",")}</td><td class="n">${Math.round(100 * s[e].desf)}%</td><td>${{
            Alto: "Alta",
            Moderado: "Média",
            Baixo: "Baixa"
        }[nr1Nivel(s[e].m)[1]] || "—"}</td><td>${o = a[2], 3 === o ? "Alta" : "Média"}</td><td><b>${nr1Classe(s[e].m, a[2])[1]}</b></td></tr>`;
        var o;
    }).join("")}</table>\n    ${i.length > 1 ? `<h3>4. Resultado por unidade</h3><table><tr><th>Fator</th>${i.map(a => `<th class="n">${esc(a.nome)}</th>`).join("")}</tr>${NR1_DIMS.map((e, o) => `<tr><td>${esc(e[1])}</td>${i.map(e => {
        const t = nr1Medias(e.l, a)[o];
        return `<td class="n">${null == t.m ? "—" : t.m.toFixed(2).replace(".", ",")}</td>`;
    }).join("")}</tr>`).join("")}</table>` : ""}\n    <h3>${i.length > 1 ? 5 : 4}. Plano de ação</h3>${n.length ? `<table><tr><th>Fator</th><th>Medida</th><th>Responsável</th><th>Prazo</th><th>Situação / evidência</th></tr>${n.map(a => `<tr><td>${esc((NR1_DIMS[a.dim] || [])[1] || "")}</td><td>${esc(a.acao)}${a.loja ? ` (${esc(ljNome(a.loja))})` : ""}</td><td>${esc(a.resp)}</td><td>${fd(a.prazo)}</td><td>${"concluida" === a.status ? "Concluída em " + fd(a.concluidaEm) + (a.evidencia ? ": " + esc(a.evidencia) : "") : "andamento" === a.status ? "Em andamento" : "A fazer"}</td></tr>`).join("")}</table>` : "<p>Nenhuma medida registrada até a data deste documento.</p>"}\n    <p>As medidas de prevenção serão acompanhadas pelo responsável indicado e a avaliação será refeita em até 12 meses, ou antes, em caso de mudança relevante na organização do trabalho ou de ocorrência que indique agravamento do risco.</p>\n    <div class="ass"><div>${esc(e || "")}<br><small>Responsável pela avaliação</small></div><div>${esc(o || "")}<br><small>Responsável técnico pelo PGR</small></div></div>`;
    printDoc(`Inventário psicossocial · ${a.titulo}`, r);
}

function fimExpPrev(a, e) {
    if ("experiencia" !== a.tipo || !a.admissao) return null;
    const o = pd(a.admissao), t = +a.expDias || 45, s = addD(o, t - 1), i = addD(o, 89);
    return e > i ? null : {
        p1: s,
        fim: i,
        fimPrev: t >= 90 || e > s ? i : s
    };
}

function proxDataBase(a) {
    const e = +conv().dataBase || 0;
    if (!e) return null;
    let o = new Date(a.getFullYear(), e - 1, 1);
    return o <= a && (o = new Date(a.getFullYear() + 1, e - 1, 1)), o;
}

function fgtsEstimado(a, e) {
    if (num(a.fgtsSaldo) > 0) return {
        v: num(a.fgtsSaldo),
        est: !1
    };
    const o = Math.max(0, diffD(pd(a.admissao), e) / 30.44);
    return {
        v: r2(.08 * num(a.salario) * o * (1 + 1 / 12 + 1 / 36)),
        est: !0
    };
}

function custoDemissao(a, e = hoje()) {
    const o = num(a.salario);
    if (!o || !a.admissao || [ "pj", "estagio" ].includes(a.tipo)) return null;
    const t = statusFerias(a), s = Math.max(0, Math.floor((t.saldo || 0) / 30)), i = fgtsEstimado(a, e), n = fimExpPrev(a, e), r = iso(e), d = {
        sal: o,
        adm: a.admissao,
        dem: r,
        vencidas: s,
        fgts: i.v
    }, l = (a, o, t = {}) => {
        const s = calcResc({
            ...d,
            motivo: a,
            aviso: o,
            ...t
        }), n = [ "sjc", "antexp_emp" ].includes(a) ? .4 : "acordo" === a ? .2 : 0, r = s.prov.filter(a => /^(Saldo|Aviso|13º)/.test(a[0])).reduce((a, e) => a + e[1], 0), l = [ ...s.prov.map(a => [ a[0], a[1] ]) ];
        return n && l.push([ `Multa do FGTS (${100 * n}%)${i.est ? ", sobre o saldo estimado" : ""}`, r2(i.v * n) ]), 
        l.push([ "FGTS do mês da rescisão (8%)", r2(.08 * r) ]), {
            r: s,
            itens: l,
            total: r2(l.reduce((a, e) => a + e[1], 0)),
            avisoDias: s.avisoDias,
            proj: addD(e, [ "sjc", "acordo" ].includes(a) && "indenizado" === o ? s.avisoDias : 0)
        };
    }, c = n ? l("antexp_emp", "", {
        fimPrev: iso(n.fimPrev)
    }) : l("sjc", "indenizado"), p = proxDataBase(e);
    !n && p && c.proj >= addD(p, -30) && c.proj < p && (c.itens.push([ "Indenização adicional da data-base (Lei 7.238/1984, art. 9º)", o ]), 
    c.total = r2(c.total + o));
    const m = estabilidades(a, r);
    if (m.length) {
        const a = m.map(a => a.ate).sort().pop(), t = "9999-12-31" === a ? null : Math.max(0, diffD(e, pd(a)) / 30.44);
        if (null != t) {
            const e = r2(o * t * (1 + 1 / 12 + 1 / 9 + .08));
            c.itens.push([ `Indenização da estabilidade até ${fd(a)} (salários, 13º, férias e FGTS)`, e ]), 
            c.total = r2(c.total + e);
        }
        c.estavel = {
            ate: a,
            rot: m.map(a => a.rot).join(", "),
            indef: null == t
        };
    }
    return {
        c: a,
        sjc: c,
        acordo: n ? null : l("acordo", "indenizado"),
        pd: l(n ? "antexp_col" : "pd", n ? "" : "trabalhado", n ? {
            fimPrev: iso(n.fimPrev)
        } : {}),
        fimexp: n ? l("fimexp", "") : null,
        exp: n,
        fgts: i,
        venc: s,
        anos: anosEntre(pd(a.admissao), e)
    };
}

function alertasCusto(a, e = 120, o = hoje()) {
    const t = [], s = num(a.salario), i = addD(o, e), n = custoDemissao(a, o);
    if (!n) return t;
    if (n.exp) {
        const e = custoDemissao({
            ...a,
            tipo: "indeterminado"
        }, addD(n.exp.fim, 1));
        n.exp.p1 >= o && +n.exp.p1 != +n.exp.fim && t.push({
            d: n.exp.p1,
            c: a,
            tipo: "exp",
            t: "Fim do 1º prazo da experiência",
            s: `Para não prorrogar, avise até ${fd(iso(n.exp.p1))}: o contrato termina sem aviso prévio e sem multa do FGTS (custa cerca de ${brl(n.fimexp.total)}).`
        }), n.exp.fim >= o && n.exp.fim <= i && t.push({
            d: n.exp.fim,
            c: a,
            tipo: "exp",
            t: "Fim da experiência",
            s: `Até ${fd(iso(n.exp.fim))}, deixar o contrato terminar custa cerca de ${brl(n.fimexp.total)}. Depois disso, demitir sem justa causa passa a custar cerca de ${brl(e ? e.sjc.total : 0)}.`,
            v: e ? r2(e.sjc.total - n.fimexp.total) : 0
        });
    } else {
        const e = addM(pd(a.admissao), 12 * (n.anos + 1));
        n.anos < 20 && e <= i && t.push({
            d: e,
            c: a,
            tipo: "aviso",
            t: "Aviso prévio aumenta",
            s: `Em ${fd(iso(e))}, ${a.nome.split(" ")[0]} completa ${n.anos + 1} ano(s) e o aviso prévio passa de ${n.sjc.avisoDias} para ${Math.min(90, n.sjc.avisoDias + 3)} dias (Lei 12.506/2011).`,
            v: r2(s / 30 * 3 * (1 + 1 / 12 + 1 / 9))
        });
        const r = proxDataBase(o);
        if (r) {
            const e = addD(r, -30 - n.sjc.avisoDias), d = addD(r, -1 - n.sjc.avisoDias);
            d >= o && e <= i && t.push({
                d: e < o ? o : e,
                c: a,
                tipo: "database",
                t: e <= o ? "Dentro da janela da data-base" : "Janela da data-base",
                s: `Dispensa sem justa causa entre ${fd(iso(e < o ? o : e))} e ${fd(iso(d))} gera 1 salário a mais de indenização, porque o fim do aviso cairia nos 30 dias antes da data-base (Lei 7.238/1984, art. 9º; Súmula 182 do TST).`,
                v: s
            });
        }
    }
    estabilidades(a, iso(o)).forEach(e => {
        const s = "9999-12-31" === e.ate ? null : pd(e.ate);
        t.push({
            d: o,
            c: a,
            tipo: "estab",
            t: `Estabilidade: ${e.rot}`,
            s: s ? `Só pode ser dispensado(a) por justa causa até ${fd(e.ate)}. Antes disso, a dispensa obriga a pagar os salários de todo o período.` : "Só pode ser dispensado(a) por justa causa. A data final ainda não foi informada no cadastro."
        });
    });
    const r = statusFerias(a);
    if (r.limite && "ok" !== r.cls && r.saldo > 0) {
        const e = r.limite;
        e <= i && t.push({
            d: e < o ? o : e,
            c: a,
            tipo: "ferias",
            t: e < o ? "Férias já vencidas" : "Férias perto de vencer",
            s: e < o ? "O período passou do prazo: os dias de atraso são pagos em dobro (CLT, art. 137). Programe as férias o quanto antes." : `Se as férias não começarem até ${fd(iso(e))}, os dias de atraso são pagos em dobro (CLT, art. 137).`,
            v: r2(4 * s / 3)
        });
    }
    return t;
}

function vPassivo(a) {
    const e = S.data.config.lojas || [], o = S.pasLoja || "", t = ativos().filter(a => !o || a.loja === o), s = t.map(a => custoDemissao(a)).filter(Boolean).sort((a, e) => e.sjc.total - a.sjc.total), i = a => r2(s.reduce((e, o) => e + (o[a] ? o[a].total : o.sjc.total), 0)), n = t.flatMap(a => alertasCusto(a)).sort((a, e) => a.d - e.d), r = s.filter(a => a.sjc.estavel).length, d = s.some(a => a.fgts.est), l = {
        exp: "pri",
        aviso: "warn",
        database: "bad",
        estab: "bad",
        ferias: "warn"
    };
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h2 style="margin:0 0 4px">Quanto custa demitir hoje</h2><p class="hint" style="margin:0">Estimativa do custo de cada desligamento na data de hoje, com as datas que deixam a demissão mais cara ou mais barata. Use para planejar, e confira na calculadora de rescisão antes de decidir.</p></div>${e.length ? `<select class="inp" id="pv-l" style="width:auto">${opts([ [ "", "Todas as lojas" ], ...e.map(a => [ a.id, a.nome ]) ], o)}</select>` : ""}<button class="btn sec" id="pv-p">Imprimir</button></div></section>\n    <div class="kpis" style="margin-bottom:14px"><div class="kpi"><b style="font-size:22px">${brl(i("sjc"))}</b><span>passivo se todos fossem dispensados sem justa causa hoje</span></div><div class="kpi"><b style="font-size:22px">${brl(s.length ? i("sjc") / s.length : 0)}</b><span>média por funcionário</span></div><div class="kpi"><b>${r}</b><span>com estabilidade</span></div><div class="kpi"><b>${n.filter(a => a.d <= addD(hoje(), 30)).length}</b><span>mudanças de custo nos próximos 30 dias</span></div></div>\n    ${n.length ? `<section class="panel"><h2 style="margin-bottom:8px">Datas que mudam o custo (próximos 4 meses)</h2><ul class="list">${n.slice(0, 40).map(a => `<li class="link" data-pc="${a.c.id}" style="cursor:pointer"><span class="pill ${l[a.tipo]}" style="min-width:86px;justify-content:center">${a.d <= hoje() ? "Agora" : fd(iso(a.d))}</span><div class="t"><div><b>${esc(a.c.nome)}</b> · ${esc(a.t)}</div><div>${esc(a.s)}</div></div>${a.v ? `<b style="white-space:nowrap">${a.tipo, 
    "+"}${brl(a.v)}</b>` : ""}</li>`).join("")}</ul></section>` : ""}\n    <section class="panel"><div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Tempo de casa</th><th class="n">Aviso</th><th class="n">Sem justa causa</th><th class="n">Acordo (484-A)</th><th class="n">Pedido de demissão</th><th></th></tr></thead><tbody>\n      ${s.map(a => `<tr><td><b>${esc(a.c.nome)}</b><div class="hint">${esc(a.c.cargo || "")}${a.c.loja ? " · " + esc(ljNome(a.c.loja)) : ""}</div>${a.sjc.estavel ? `<span class="pill bad">Estável: ${esc(a.sjc.estavel.rot)}</span>` : ""}${a.exp ? '<span class="pill pri">Em experiência</span>' : ""}</td><td>${a.anos ? a.anos + " ano(s)" : Math.max(0, Math.floor(diffD(pd(a.c.admissao), hoje()) / 30.44)) + " mês(es)"}</td><td class="n">${a.exp ? "—" : a.sjc.avisoDias + " dias"}</td><td class="n"><b>${brl(a.sjc.total)}</b>${a.fimexp ? `<div class="hint">deixar terminar: ${brl(a.fimexp.total)}</div>` : ""}</td><td class="n">${a.acordo ? brl(a.acordo.total) : "—"}</td><td class="n">${brl(a.pd.total)}</td><td class="n"><button class="btn ghost sm" data-pc="${a.c.id}">Detalhes</button></td></tr>`).join("") || '<tr><td colspan="7" class="hint">Nenhum funcionário CLT com salário e admissão cadastrados.</td></tr>'}</tbody></table></div>\n      <p class="note">Estimativa com o salário base do cadastro${d ? " e o saldo do FGTS estimado (informe o saldo real em Detalhes para ficar exato)" : ""}. Não inclui médias de horas extras e comissões, INSS patronal (depende do regime tributário) nem verbas da convenção coletiva. No pedido de demissão, considera o aviso trabalhado.</p></section>`;
    const c = $("#pv-l", a);
    c && (c.onchange = () => {
        S.pasLoja = c.value, vPassivo(a);
    }), $$("[data-pc]", a).forEach(e => e.onclick = () => detalheCusto(a, colabById(e.dataset.pc))), 
    $("#pv-p", a).onclick = () => printDoc("Custo de desligamento", `<h2>Custo estimado de desligamento em ${fd(iso(hoje()))}</h2><table><tr><th>Funcionário</th><th>Cargo</th><th class="n">Sem justa causa</th><th class="n">Acordo</th><th class="n">Pedido</th></tr>${s.map(a => `<tr><td>${esc(a.c.nome)}${a.sjc.estavel ? " (estável)" : ""}</td><td>${esc(a.c.cargo || "")}</td><td class="n">${brl(a.sjc.total)}</td><td class="n">${a.acordo ? brl(a.acordo.total) : "—"}</td><td class="n">${brl(a.pd.total)}</td></tr>`).join("")}<tr><th colspan="2">Total</th><th class="n">${brl(i("sjc"))}</th><th class="n">${brl(i("acordo"))}</th><th class="n">${brl(i("pd"))}</th></tr></table>\n    ${n.length ? `<h3>Datas que mudam o custo</h3><table><tr><th>Data</th><th>Funcionário</th><th>O que muda</th></tr>${n.map(a => `<tr><td>${fd(iso(a.d))}</td><td>${esc(a.c.nome)}</td><td>${esc(a.t)}: ${esc(a.s)}</td></tr>`).join("")}</table>` : ""}<p style="font-size:11px">Estimativa gerencial. Não substitui o cálculo da rescisão nem a orientação do contador.</p>`);
}

function detalheCusto(a, e) {
    const o = custoDemissao(e);
    if (!o) return;
    const t = alertasCusto(e), s = (a, e, o) => e ? `<section class="panel" style="margin:0"><h3 style="margin:0 0 6px;font-size:15px">${a}</h3><table style="width:100%">${e.itens.map(a => `<tr><td class="hint">${esc(a[0])}</td><td class="n">${brl(a[1])}</td></tr>`).join("")}<tr><td><b>Custo total para a empresa</b></td><td class="n"><b>${brl(e.total)}</b></td></tr></table>${o ? `<p class="hint" style="margin:6px 0 0">${o}</p>` : ""}</section>` : "";
    modal(`Quanto custa demitir · ${e.nome}`, `<p class="hint" style="margin-top:0">Salário ${brl(num(e.salario))} · admissão ${fd(e.admissao)} · ${o.venc ? o.venc + " período(s) de férias a pagar · " : ""}FGTS ${o.fgts.est ? "estimado" : "informado"}: ${brl(o.fgts.v)}</p>\n    ${t.length ? `<ul class="list" style="margin-bottom:12px">${t.map(a => `<li><div class="t"><div><b>${esc(a.t)}</b></div><div>${esc(a.s)}</div></div></li>`).join("")}</ul>` : ""}\n    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">\n      ${o.exp ? s(`Deixar a experiência terminar (${fd(iso(o.exp.fimPrev))})`, o.fimexp, "Sem aviso prévio e sem multa do FGTS.") : ""}\n      ${s(o.exp ? "Encerrar a experiência antes do prazo (art. 479)" : "Dispensa sem justa causa, aviso indenizado", o.sjc, o.exp ? "A empresa paga metade dos dias que faltavam até o fim previsto." : "Aviso prévio de " + o.sjc.avisoDias + " dias.")}\n      ${s("Acordo entre as partes (art. 484-A)", o.acordo, "Metade do aviso, multa de 20% e saque de 80% do FGTS. Só vale se o funcionário também quiser.")}\n      ${s("Se o funcionário pedir demissão", o.pd, o.exp ? "" : "Com o aviso trabalhado.")}</div>\n    <div class="grid" style="margin-top:14px"><div class="fld"><label for="dc-f">Saldo real do FGTS (extrato ou app FGTS)</label><input class="inp" id="dc-f" inputmode="decimal" value="${num(e.fgtsSaldo) ? String(e.fgtsSaldo).replace(".", ",") : ""}" placeholder="Deixe vazio para estimar"></div></div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button>' + (podeEditar() ? '<button class="btn sec" id="dc-s">Salvar saldo do FGTS</button><button class="btn" id="dc-r">Abrir na calculadora de rescisão</button>' : ""),
        onMount: t => {
            const s = $("#dc-s", t);
            s && (s.onclick = () => {
                const o = num($("#dc-f", t).value);
                o ? (e.fgtsSaldo = o, e.fgtsSaldoEm = iso(hoje())) : (delete e.fgtsSaldo, delete e.fgtsSaldoEm), 
                save("colab"), audit(`Informou o saldo do FGTS de ${e.nome}`), closeModal(), vPassivo(a), 
                detalheCusto(a, e);
            });
            const i = $("#dc-r", t);
            i && (i.onclick = () => {
                closeModal(), S.rescColab = e.id, go("resc"), setTimeout(() => {
                    const a = $("#r-fgts");
                    a && (a.value = String(o.fgts.v).replace(".", ","));
                    const e = $("#r-venc");
                    e && (e.value = o.venc);
                }, 60);
            });
        }
    });
}

{
    const a = alertasGerais;
    alertasGerais = function() {
        const e = a();
        try {
            if (can("admin", "rh")) {
                const a = addD(hoje(), 15), o = [];
                if (ativos().forEach(t => alertasCusto(t, 15).forEach(s => {
                    "database" === s.tipo && s.d <= a ? o.push(s) : "exp" === s.tipo && "Fim da experiência" === s.t && s.d <= a && e.push({
                        p: 2,
                        t: `${t.nome}: fim da experiência em ${fd(iso(s.d))}`,
                        s: "Decida antes: depois dessa data, a demissão fica bem mais cara",
                        cls: "warn",
                        v: "passivo"
                    });
                })), o.length) {
                    const a = o[0].d <= hoje();
                    e.push({
                        p: 1,
                        t: a ? `Janela da data-base: ${o.length} funcionário(s)` : `Janela da data-base começa em ${fd(iso(o[0].d))}`,
                        s: "Dispensa sem justa causa agora gera 1 salário a mais de indenização (Lei 7.238/1984)",
                        cls: a ? "bad" : "warn",
                        v: "passivo"
                    });
                }
            }
        } catch (a) {}
        return e.sort((a, e) => a.p - e.p);
    };
}

const RECONTRATAR = {
    sim: [ "ok", "Pode recontratar" ],
    ressalva: [ "warn", "Com ressalvas" ],
    nao: [ "bad", "Não recontratar" ]
};

function quarentena(a) {
    if (!a.desligamento || ![ "sjc", "antexp_emp" ].includes(a.motivoDeslig || "sjc")) return null;
    const e = addD(pd(a.desligamento), 91);
    return e > hoje() ? e : null;
}

function vExFunc(a) {
    podeEditar();
    const e = (S.exQ || "").toLowerCase(), o = S.exF || "", t = (S.data.config.lojas, 
    S.data.colab.filter(a => "desligado" === a.status).sort((a, e) => (e.desligamento || "").localeCompare(a.desligamento || ""))), s = t.filter(a => (!e || a.nome.toLowerCase().includes(e) || (a.cargo || "").toLowerCase().includes(e) || (a.cpf || "").replace(/\D/g, "").includes(e.replace(/\D/g, "") || "#")) && (!o || ("sem" === o ? !a.recontratar : (a.recontratar || {}).v === o))), i = iso(addM(hoje(), -12));
    a.innerHTML = `<div class="kpis" style="margin-bottom:14px"><div class="kpi"><b>${t.length}</b><span>ex-funcionários</span></div><div class="kpi"><b>${t.filter(a => (a.desligamento || "") >= i).length}</b><span>saíram nos últimos 12 meses</span></div><div class="kpi"><b style="color:var(--ok)">${t.filter(a => "sim" === (a.recontratar || {}).v).length}</b><span>podem ser recontratados</span></div><div class="kpi"><b>${t.filter(a => !a.recontratar).length}</b><span>sem avaliação de recontratação</span></div></div>\n    <section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><input class="inp" id="ex-q" placeholder="Buscar por nome, cargo ou CPF" value="${esc(S.exQ || "")}" style="flex:1;min-width:200px"><select class="inp" id="ex-f" style="width:auto">${opts([ [ "", "Todos" ], [ "sim", "Pode recontratar" ], [ "ressalva", "Com ressalvas" ], [ "nao", "Não recontratar" ], [ "sem", "Sem avaliação" ] ], o)}</select></div>\n      ${s.length ? `<div class="tbl-wrap"><table><thead><tr><th>Ex-funcionário</th><th>Período</th><th>Saída</th><th>Recontratação</th><th></th></tr></thead><tbody>${s.map(a => {
        const e = a.recontratar, o = quarentena(a);
        return `<tr><td><b>${esc(a.nome)}</b><div class="hint">${esc(a.cargo || "")}${a.loja ? " · " + esc(ljNome(a.loja)) : ""}</div></td><td>${fd(a.admissao)} a ${fd(a.desligamento)}<div class="hint">${tempoCasa(a)}</div></td><td>${esc(MOTIVOS[a.motivoDeslig] || "Não informado")}</td><td>${e ? `<span class="pill ${RECONTRATAR[e.v][0]}">${RECONTRATAR[e.v][1]}</span>` : '<span class="pill">Avaliar</span>'}${o ? `<div class="hint">Recontratação só a partir de ${fd(iso(o))}</div>` : ""}</td>\n        <td class="n" style="white-space:nowrap"><button class="btn ghost sm" data-xf="${a.id}">Ficha</button><button class="btn ghost sm" data-xc="${a.id}">Carta</button><button class="btn ghost sm" data-xd="${a.id}">2ª via</button>${e && "nao" !== e.v && soDigitos(a.telefone).length >= 10 && !o ? `<a class="btn sec sm" target="_blank" rel="noopener" href="https://wa.me/55${soDigitos(a.telefone)}?text=${encodeURIComponent(`Olá, ${a.nome.split(" ")[0]}! Tudo bem? Aqui é do RH da ${(S.data.config.empresa || {}).nome || S.tenant.nome}. Abrimos uma vaga e lembramos de você. Tem interesse em conversar?`)}">Convidar</a>` : ""}</td></tr>`;
    }).join("")}</tbody></table></div>` : `<div class="empty"><b>${t.length ? "Ninguém encontrado" : "Nenhum ex-funcionário"}</b>${t.length ? "Mude a busca ou o filtro." : "Quem for desligado aparece aqui, com o histórico e os documentos."}</div>`}\n      <p class="note">A avaliação de recontratação é interna, deve ter motivo objetivo (desempenho, conduta) e não pode ser compartilhada com outras empresas: "lista suja" é proibida (Lei 9.029/1995) e gera indenização.</p></section>`;
    const n = $("#ex-q", a);
    n.oninput = () => {
        S.exQ = n.value, clearTimeout(S._exT), S._exT = setTimeout(() => {
            vExFunc(a);
            const e = $("#ex-q", a);
            e.focus(), e.setSelectionRange(e.value.length, e.value.length);
        }, 250);
    }, $("#ex-f", a).onchange = e => {
        S.exF = e.target.value, vExFunc(a);
    }, $$("[data-xf]", a).forEach(e => e.onclick = () => fichaEx(a, colabById(e.dataset.xf))), 
    $$("[data-xc]", a).forEach(a => a.onclick = () => cartaReferencia(colabById(a.dataset.xc))), 
    $$("[data-xd]", a).forEach(a => a.onclick = () => segundaVia(colabById(a.dataset.xd)));
}

const soDigitos = a => String(a || "").replace(/\D/g, "");

function tempoCasa(a) {
    const e = pd(a.admissao), o = pd(a.desligamento) || hoje();
    if (!e) return "";
    const t = Math.max(0, Math.round(diffD(e, o) / 30.44));
    return t >= 12 ? `${Math.floor(t / 12)} ano(s)${t % 12 ? ` e ${t % 12} mês(es)` : ""}` : `${t} mês(es)`;
}

function fichaEx(a, e) {
    const o = e.recontratar || {}, t = podeEditar(), s = S.data.ocorr.filter(a => a.colabId === e.id && [ "advertencia", "suspensao" ].includes(a.tipo)), i = (S.data.avaliacoes || []).filter(a => a.colabId === e.id), n = (S.data.elogios || []).filter(a => a.para === e.id && !a.oculto).length, r = quarentena(e), d = [ ...e.contratosAnteriores || [], {
        admissao: e.admissao,
        desligamento: e.desligamento,
        motivo: e.motivoDeslig
    } ];
    modal(`Ex-funcionário · ${e.nome}`, `<div class="grid"><div><span class="hint">Cargo</span><div><b>${esc(e.cargo || "—")}</b></div></div><div><span class="hint">Último salário</span><div><b>${brl(num(e.salario))}</b></div></div><div><span class="hint">Telefone</span><div>${esc(e.telefone || "—")}</div></div><div><span class="hint">E-mail</span><div>${esc(e.email || "—")}</div></div></div>\n    <h3 style="font-size:14px;margin:16px 0 6px">Contratos</h3><ul class="list">${d.map(a => `<li><div class="t"><div>${fd(a.admissao)} a ${fd(a.desligamento)}</div><div>${esc(MOTIVOS[a.motivo] || "Motivo não informado")}</div></div></li>`).join("")}</ul>\n    <p class="hint">${s.length} advertência(s)/suspensão(ões) · ${i.length} avaliação(ões) · ${n} elogio(s) no mural${e.saida ? ` · na entrevista de saída deu nota ${e.saida.notaEmpresa} para a empresa e ${"sim" === e.saida.voltaria ? "disse que voltaria" : "nao" === e.saida.voltaria ? "disse que não voltaria" : "talvez voltasse"}` : ""}.</p>\n    ${r ? `<p class="pill warn" style="white-space:normal">Saiu sem justa causa em ${fd(e.desligamento)}. Recontratar antes de ${fd(iso(r))} (90 dias) pode ser visto como fraude ao FGTS e ao seguro-desemprego (Portaria MTb 384/1992).</p>` : ""}\n    <h3 style="font-size:14px;margin:16px 0 6px">Recontratação</h3><div class="grid"><div class="fld"><label for="xr-v">Avaliação</label><select class="inp" id="xr-v" ${t ? "" : "disabled"}>${opts([ [ "", "Não avaliado" ], ...Object.entries(RECONTRATAR).map(([a, e]) => [ a, e[1] ]) ], o.v || "")}</select></div><div class="fld full"><label for="xr-m">Motivo (objetivo, sem opinião pessoal)</label><input class="inp" id="xr-m" maxlength="240" value="${esc(o.motivo || "")}" ${t ? "" : "disabled"} placeholder="Ex.: ótimo vendedor, saiu por mudança de cidade"></div></div>${o.em ? `<p class="hint">Avaliado por ${esc(o.por || "")} em ${fd(o.em)}.</p>` : ""}`, {
        foot: '<button class="btn sec" data-close>Fechar</button>' + (t ? '<button class="btn" id="xr-ok">Salvar</button>' : ""),
        onMount: o => {
            const t = $("#xr-ok", o);
            t && (t.onclick = () => {
                const t = $("#xr-v", o).value, s = $("#xr-m", o).value.trim();
                if (t && "sim" !== t && !s) return toast("Informe o motivo da avaliação.", !0);
                t ? e.recontratar = {
                    v: t,
                    motivo: s,
                    por: S.user.nome,
                    em: iso(hoje())
                } : delete e.recontratar, save("colab"), audit(`Avaliou a recontratação de ${e.nome}: ${t ? RECONTRATAR[t][1] : "sem avaliação"}`), 
                closeModal(), vExFunc(a);
            });
        }
    });
}

function cartaReferencia(a) {
    const e = S.data.config.empresa || {}, o = (/a$/i.test(a.nome.split(" ")[0]), `Declaramos, para os devidos fins, que ${a.nome}${a.cpf ? `, CPF ${a.cpf}` : ""}, trabalhou nesta empresa de ${fd(a.admissao)} a ${fd(a.desligamento)}, exercendo a função de ${a.cargo || "—"}.`);
    modal(`Carta para ${a.nome}`, `<div class="fld"><label for="cr-t">Tipo</label><select class="inp" id="cr-t">${opts([ [ "decl", "Declaração de tempo de serviço (só os fatos)" ], [ "rec", "Carta de recomendação" ] ], "decl")}</select></div>\n    <div class="fld" id="cr-w" hidden><label for="cr-x">Texto da recomendação</label><textarea class="inp" id="cr-x" style="min-height:140px" maxlength="1500" placeholder="Fale das qualidades e resultados, com fatos."></textarea><div class="row" style="margin-top:6px"><button class="btn ghost sm" id="cr-ia">Sugerir texto com IA</button></div></div>\n    <p class="hint">A carta sai em papel timbrado, com espaço para a assinatura do responsável. A empresa não é obrigada a dar carta de recomendação; a declaração de tempo de serviço pode ser pedida a qualquer momento.</p>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cr-ok">Gerar e imprimir</button>',
        onMount: t => {
            $("#cr-t", t).onchange = () => {
                $("#cr-w", t).hidden = "rec" !== $("#cr-t", t).value;
            }, $("#cr-ia", t).onclick = async () => {
                const e = $("#cr-ia", t);
                e.disabled = !0, e.textContent = "Escrevendo…";
                const o = (S.data.elogios || []).filter(e => e.para === a.id && !e.oculto).map(a => a.texto).slice(0, 5), s = (S.data.avaliacoes || []).filter(e => e.colabId === a.id).map(a => a.resumo || a.obs || "").filter(Boolean).slice(0, 3);
                try {
                    const e = await perguntarIA([ {
                        role: "user",
                        content: `Escreva o corpo de uma carta de recomendação profissional (2 parágrafos curtos, 1ª pessoa do plural, tom sóbrio) para ${a.nome.split(" ")[0]}, que trabalhou como ${a.cargo || "colaborador(a)"} de ${fd(a.admissao)} a ${fd(a.desligamento)} em uma empresa de varejo. Fatos disponíveis: elogios recebidos de colegas: ${JSON.stringify(o)}; observações de avaliações: ${JSON.stringify(s)}; motivo de recontratação anotado: ${JSON.stringify((a.recontratar || {}).motivo || "")}. Use SÓ esses fatos; se forem poucos, escreva de forma genérica e honesta. Não inclua saudação, local, data nem assinatura.`
                    } ], "Você é um profissional de RH brasileiro. Escreva em português do Brasil, sem exageros e sem inventar fatos.");
                    $("#cr-x", t).value = e.trim();
                } catch (a) {
                    toast(a.message || "A IA não respondeu. Escreva o texto manualmente.", !0);
                }
                e.disabled = !1, e.textContent = "Sugerir texto com IA";
            }, $("#cr-ok", t).onclick = () => {
                const s = "rec" === $("#cr-t", t).value, i = $("#cr-x", t).value.trim();
                if (s && !i) return toast("Escreva o texto da recomendação.", !0);
                printDoc(s ? `Carta de recomendação · ${a.nome}` : `Declaração · ${a.nome}`, `<h2>${s ? "Carta de recomendação" : "Declaração de tempo de serviço"}</h2><p>${esc(o)}</p>${s ? i.split(/\n+/).map(a => `<p>${esc(a)}</p>`).join("") : "<p>Por ser verdade, firmamos a presente declaração.</p>"}<p>${esc(e.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                })}.</p><div class="ass"><div>${esc(e.nome || S.tenant.nome)}<br><small>Responsável${e.cnpj ? " · CNPJ " + esc(e.cnpj) : ""}</small></div></div>`), 
                audit(`Gerou ${s ? "carta de recomendação" : "declaração de tempo de serviço"} para ${a.nome}`), 
                closeModal();
            };
        }
    });
}

function segundaVia(a) {
    const e = S.data.folhas.filter(e => !e.tipo && e.fechada && (e.itens || []).some(e => e.colabId === a.id)), o = [ ...new Set(e.map(a => a.comp.slice(0, 4))) ].sort().reverse();
    if (!o.length) return toast("Não há folhas fechadas com este funcionário.", !0);
    modal(`2ª via de documentos · ${a.nome}`, `<p class="hint" style="margin-top:0">Ex-funcionários pedem holerites e o informe de rendimentos para o Imposto de Renda, financiamento e aposentadoria. A empresa deve guardar esses documentos por pelo menos 5 anos (o FGTS e o INSS, por mais tempo).</p>\n    <div class="fld"><label for="sv-a">Ano</label><select class="inp" id="sv-a" style="width:auto">${opts(o.map(a => [ a, a ]), o[0])}</select></div><div id="sv-l"></div>`, {
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="sv-ok">Imprimir selecionados</button>',
        onMount: o => {
            const t = () => {
                const a = $("#sv-a", o).value, t = e.filter(e => e.comp.startsWith(a)).sort((a, e) => a.comp.localeCompare(e.comp));
                $("#sv-l", o).innerHTML = `<label class="row" style="gap:8px;margin:6px 0"><input type="checkbox" data-sv="ir" checked> Informe de rendimentos ${a}</label>${t.map(a => `<label class="row" style="gap:8px;margin:6px 0"><input type="checkbox" data-sv="${a.comp}" checked> Holerite de ${mesNome(a.comp)}</label>`).join("")}`;
            };
            $("#sv-a", o).onchange = t, t(), $("#sv-ok", o).onclick = () => {
                const t = $("#sv-a", o).value, s = S.data.config.empresa || {}, i = $$("[data-sv]:checked", o).map(a => a.dataset.sv), n = [];
                if (i.filter(a => "ir" !== a).forEach(o => {
                    const t = e.find(a => a.comp === o), i = t && t.itens.find(e => e.colabId === a.id);
                    i && n.push(holeriteProf(a, s, o, i, folhaItem(i)));
                }), i.includes("ir") && n.push(docInforme(a, t)), !n.length) return toast("Escolha ao menos um documento.", !0);
                printDoc(`Documentos ${t} · ${a.nome}`, n.join('<div class="pb"></div>')), audit(`Emitiu 2ª via de documentos de ${t} para ${a.nome}`), 
                closeModal();
            };
        }
    });
}

function avisoReadmissao(a) {
    const e = soDigitos(a);
    if (!e) return "";
    const o = S.data.colab.filter(a => "desligado" === a.status && soDigitos(a.cpf) === e).sort((a, e) => (e.desligamento || "").localeCompare(a.desligamento || ""))[0];
    if (!o) return "";
    const t = quarentena(o), s = o.recontratar, i = [];
    return s && "sim" !== s.v && i.push(`${esc(o.nome)} está marcado(a) como <b>${RECONTRATAR[s.v][1].toLowerCase()}</b>${s.motivo ? `: ${esc(s.motivo)}` : ""}.`), 
    t && i.push(`Saiu sem justa causa em ${fd(o.desligamento)}. Recontratar antes de ${fd(iso(t))} pode ser visto como fraude ao FGTS e ao seguro-desemprego (Portaria MTb 384/1992).`), 
    i.join("<br><br>");
}

{
    const a = iniciarAdmissaoDigital;
    iniciarAdmissaoDigital = function(e) {
        const o = avisoReadmissao(e && e.cpf);
        if (!o) return a.apply(this, arguments);
        const t = arguments;
        return new Promise(e => confirmar(`<b>Ex-funcionário</b><br><br>${o}<br><br>Deseja continuar a admissão?`, () => e(a.apply(this, t)), "Continuar mesmo assim", !0));
    };
}

const SUG_ST = {
    nova: [ "", "Nova" ],
    analise: [ "pri", "Em análise" ],
    planejada: [ "warn", "Planejada" ],
    feita: [ "ok", "Feita" ],
    recusada: [ "mut", "Não será feita" ]
};

async function lerSugestoes() {
    if (!FB_ON) return S.data.config.sugLocal || [];
    return (await FB.db.collection("sugestoes").get()).docs.map(a => ({
        id: a.id,
        ...a.data()
    })).filter(a => !a.oculta);
}

async function vSug(a) {
    a.innerHTML = '<p class="hint">Carregando…</p>';
    let e = [];
    try {
        e = await lerSugestoes();
    } catch (e) {
        return void (a.innerHTML = `<section class="panel"><p style="margin:0">Não foi possível carregar as sugestões (${esc(e.code || e.message)}).</p></section>`);
    }
    const o = S.tenant.id, t = S.sugAba || "top", s = {
        top: a => [ "nova", "analise", "planejada" ].includes(a.status),
        plan: a => "planejada" === a.status,
        feita: a => "feita" === a.status,
        minhas: a => a.tid === o
    }[t], i = e.filter(s).sort((a, e) => "feita" === t ? (e.feitaEm || "").localeCompare(a.feitaEm || "") : (e.votos || []).length - (a.votos || []).length || (e.criadoEm || "").localeCompare(a.criadoEm || ""));
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Sugestões e melhorias</h2><p class="hint" style="margin:0">Peça o que falta no NEXUM e vote nas ideias de outras empresas. As mais votadas entram primeiro na fila. Cada empresa tem um voto por sugestão.</p></div><button class="btn" id="sg-n">Nova sugestão</button></div></section>\n    <div class="tabs">${[ [ "top", "Mais votadas" ], [ "plan", "Planejadas" ], [ "feita", "Já feitas" ], [ "minhas", "Da minha empresa" ] ].map(([a, e]) => `<button data-a="${a}" class="${t === a ? "on" : ""}">${e}</button>`).join("")}</div>\n    ${i.length ? i.map(a => {
        const e = (a.votos || []).includes(o), t = SUG_ST[a.status] || SUG_ST.nova, s = [ "nova", "analise", "planejada" ].includes(a.status);
        return `<section class="panel sg-i"><button class="sg-v ${e ? "on" : ""}" data-vt="${a.id}" ${s ? "" : "disabled"} aria-pressed="${e}" aria-label="${e ? "Tirar meu voto" : "Votar"}"><span aria-hidden="true">▲</span><b>${(a.votos || []).length}</b></button><div style="flex:1;min-width:0"><div class="row" style="gap:8px;flex-wrap:wrap"><b style="font-size:15.5px">${esc(a.titulo)}</b>${"nova" !== a.status ? `<span class="pill ${t[0]}">${t[1]}</span>` : ""}${a.tid === o ? '<span class="pill">Sua empresa</span>' : ""}</div>${a.texto ? `<p style="margin:6px 0 0;white-space:pre-wrap">${esc(a.texto)}</p>` : ""}${a.resposta ? `<div class="sg-r"><b>Resposta da NEXUM:</b> ${esc(a.resposta)}</div>` : ""}<div class="hint" style="margin-top:6px">${fdP(a.criadoEm)}</div></div></section>`;
    }).join("") : `<div class="panel empty"><b>${"feita" === t ? "Nada aqui ainda" : "Nenhuma sugestão"}</b>${"top" === t ? "Seja a primeira empresa a sugerir uma melhoria." : ""}</div>`}`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => {
        S.sugAba = e.dataset.a, vSug(a);
    }), $$("[data-vt]", a).forEach(t => t.onclick = async () => {
        const s = e.find(a => a.id === t.dataset.vt), i = (s.votos || []).includes(o), n = i ? s.votos.filter(a => a !== o) : [ ...s.votos || [], o ];
        t.disabled = !0;
        try {
            FB_ON && await FB.db.doc(`sugestoes/${s.id}`).update({
                votos: n
            }), s.votos = n, audit(`${i ? "Retirou o voto da" : "Votou na"} sugestão "${s.titulo}"`), 
            vSug(a);
        } catch (a) {
            t.disabled = !1, toast("Não foi possível votar: " + (a.code || a.message), !0);
        }
    }), $("#sg-n", a).onclick = () => novaSugestao(a, e);
    try {
        localStorage.setItem(`nexum:sug:${o}`, (new Date).toISOString());
    } catch (a) {}
    const n = $("#bdg-sug");
    n && (n.textContent = "");
}

function novaSugestao(a, e) {
    modal("Nova sugestão", '<div class="fld"><label for="sn-t">O que você gostaria que o NEXUM fizesse?</label><input class="inp" id="sn-t" maxlength="120" placeholder="Ex.: Avisar o funcionário no WhatsApp quando o holerite sair"></div><div id="sn-p"></div>\n    <div class="fld"><label for="sn-x">Explique como ajudaria no seu dia a dia (opcional)</label><textarea class="inp" id="sn-x" maxlength="1500" style="min-height:110px"></textarea></div><p class="hint">A sugestão fica visível para as outras empresas, com o nome da sua empresa escondido. Não coloque dados de funcionários.</p>', {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="sn-ok">Enviar sugestão</button>',
        onMount: o => {
            const t = a => String(a).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/\W+/).filter(a => a.length > 3);
            $("#sn-t", o).oninput = () => {
                const a = new Set(t($("#sn-t", o).value)), s = a.size < 2 ? [] : e.filter(a => [ "nova", "analise", "planejada" ].includes(a.status)).map(e => ({
                    x: e,
                    n: t(e.titulo + " " + (e.texto || "")).filter(e => a.has(e)).length
                })).filter(a => a.n >= 2).sort((a, e) => e.n - a.n).slice(0, 3);
                $("#sn-p", o).innerHTML = s.length ? `<div class="sg-r" style="margin:0 0 12px"><b>Parecidas que já existem:</b> vote nelas em vez de repetir.<ul style="margin:6px 0 0;padding-left:18px">${s.map(a => `<li>${esc(a.x.titulo)} (${(a.x.votos || []).length} voto(s))</li>`).join("")}</ul></div>` : "";
            }, $("#sn-ok", o).onclick = async () => {
                const e = $("#sn-t", o).value.trim(), t = $("#sn-x", o).value.trim();
                if (e.length < 8) return toast("Descreva a sugestão em pelo menos uma frase curta.", !0);
                const s = {
                    titulo: e.slice(0, 120),
                    texto: t.slice(0, 1500),
                    tid: S.tenant.id,
                    empresa: S.tenant.nome || "",
                    autor: S.user.nome || "",
                    uid: FB_ON && FB.auth.currentUser ? FB.auth.currentUser.uid : "",
                    criadoEm: (new Date).toISOString(),
                    votos: [ S.tenant.id ],
                    status: "nova",
                    resposta: ""
                }, i = $("#sn-ok", o);
                i.disabled = !0;
                try {
                    FB_ON ? await FB.db.collection("sugestoes").add(s) : (S.data.config.sugLocal = [ ...S.data.config.sugLocal || [], {
                        id: uid(),
                        ...s
                    } ], save("config")), audit(`Enviou a sugestão "${s.titulo}"`), closeModal(), toast("Obrigado! Sua sugestão foi enviada e já recebeu o voto da sua empresa."), 
                    S.sugAba = "minhas", vSug(a);
                } catch (a) {
                    i.disabled = !1, toast("Não foi possível enviar: " + (a.code || a.message), !0);
                }
            };
        }
    });
}

async function avisarSugestoesFeitas() {
    if (!FB_ON || !S.user || S.user.contador || !S.tenant) return;
    let a = [];
    try {
        a = await lerSugestoes();
    } catch (a) {
        return;
    }
    const e = `nexum:sugfeitas:${S.tenant.id}`;
    let o = [];
    try {
        o = JSON.parse(localStorage.getItem(e) || "[]");
    } catch (a) {}
    const t = a.filter(a => (a.votos || []).includes(S.tenant.id)), s = t.filter(a => "feita" === a.status), i = s.filter(a => !o.includes(a.id)), n = t.filter(a => "nova" !== a.status && "feita" !== a.status && (a.respondidaEm || "") > (localStorage.getItem(`nexum:sug:${S.tenant.id}`) || "")).length, r = $('.side .nav button[data-v="sug"] span');
    r && !$("#bdg-sug") && r.insertAdjacentHTML("afterend", '<span class="bdg" id="bdg-sug"></span>');
    const d = $("#bdg-sug");
    d && (d.textContent = i.length + n || "");
    let l = null;
    try {
        l = localStorage.getItem(e + ":ini"), localStorage.setItem(e + ":ini", "1");
    } catch (a) {}
    if (i.length) {
        try {
            localStorage.setItem(e, JSON.stringify(s.map(a => a.id)));
        } catch (a) {}
        l && setTimeout(() => {
            $("#modal-root").innerHTML || modal("Seu pedido foi atendido!", `<p style="margin-top:0">${i.length > 1 ? "Estas sugestões" : "Esta sugestão"} que a sua empresa votou já ${i.length > 1 ? "estão" : "está"} no sistema:</p><ul class="list">${i.map(a => `<li><div class="t"><div><b>${esc(a.titulo)}</b></div>${a.resposta ? `<div>${esc(a.resposta)}</div>` : ""}</div></li>`).join("")}</ul>`, {
                size: "sm",
                foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="sf-v">Ver sugestões</button>',
                onMount: a => {
                    $("#sf-v", a).onclick = () => {
                        closeModal(), S.sugAba = "feita", go("sug");
                    };
                }
            });
        }, 4e3);
    }
}

{
    const a = renderApp;
    renderApp = function() {
        a.apply(this, arguments), setTimeout(() => {
            try {
                avisarSugestoesFeitas();
            } catch (a) {}
        }, 1500);
    };
}

async function pacoteContador(a) {
    window.XLSX || await new Promise((a, e) => {
        const o = document.createElement("script");
        o.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js", o.onload = a, 
        o.onerror = e, document.head.appendChild(o);
    });
    const e = S.data.folhas.find(e => !e.tipo && e.comp === a), o = `${a}-01`, t = iso(new Date(+a.slice(0, 4), +a.slice(5), 0)), s = a => a && a >= o && a <= t, i = XLSX.utils.book_new(), n = (a, e) => {
        e.length && XLSX.utils.book_append_sheet(i, XLSX.utils.json_to_sheet(e), a);
    };
    if (n("Folha", e ? e.itens.map(a => {
        const e = colabById(a.colabId) || {}, o = folhaItem(a), t = a.ponto || {};
        return {
            "Funcionário": a.nome,
            CPF: e.cpf || "",
            Cargo: a.cargo || e.cargo || "",
            "Salário base": num(a.sal),
            Adicionais: num(a.adic),
            "HE 50%": num(t.he50),
            "HE 100%": num(t.he100),
            "Adic. noturno": num(t.not),
            DSR: num(t.dsr),
            "Faltas e DSR": r2(num(t.faltas) + num(t.dsrFalta)),
            Atrasos: num(t.atraso),
            "Afastamento INSS": num(a.afastV),
            "Salário-família": num(a.salFam),
            INSS: o.inss,
            IRRF: o.irrf,
            "Pensão alimentícia": num(a.pensao),
            "Outros descontos": num(a.desc),
            "Base FGTS": o.base,
            FGTS: o.fgts,
            "Líquido": o.liq,
            Dependentes: a.dep || 0
        };
    }) : []), n("Admissões", S.data.colab.filter(a => s(a.admissao)).map(a => ({
        Nome: a.nome,
        CPF: a.cpf,
        PIS: a.pis || "",
        Nascimento: a.nascimento || "",
        Cargo: a.cargo,
        CBO: a.cbo || "",
        "Salário": num(a.salario),
        "Admissão": a.admissao,
        Contrato: TIPOS_CONTRATO[a.tipo] || a.tipo,
        Escala: escalaDe(a, S.data.config).nome,
        "Endereço": [ a.endereco, a.cidade ].filter(Boolean).join(", ")
    }))), n("Desligamentos", S.data.colab.filter(a => s(a.desligamento)).map(a => ({
        Nome: a.nome,
        CPF: a.cpf,
        Desligamento: a.desligamento,
        Motivo: a.motivoDeslig || "",
        "Líquido rescisão": a.rescisao ? a.rescisao.liq : ""
    }))), n("Férias", S.data.ferias.filter(a => s(a.inicio)).map(a => {
        const e = colabById(a.colabId) || {}, o = a.calc || {};
        return {
            Nome: e.nome,
            CPF: e.cpf,
            "Início": a.inicio,
            Dias: a.dias,
            Abono: a.abono ? "Sim" : "Não",
            "Férias": num(o.v),
            "Um terço": num(o.terco),
            "Abono pecuniário": r2(num(o.ab) + num(o.abT)),
            INSS: num(o.inss),
            IRRF: num(o.irrf),
            "Líquido": num(o.liq)
        };
    })), n("Afastamentos e licenças", S.data.ocorr.filter(a => [ "afast_inss", "atestado", "lic_maternidade", "lic_paternidade", "lic_casamento", "lic_luto", "suspensao" ].includes(a.tipo) && (a.inicio || a.data) <= t && fimOc(a) >= o).map(a => ({
        Nome: (colabById(a.colabId) || {}).nome,
        Tipo: TIPOS_OCORR[a.tipo],
        "Início": a.inicio || a.data,
        Fim: "afast_inss" !== a.tipo || a.alta ? fimOc(a) : "em aberto",
        "Observação": a.desc || ""
    }))), n("Pensões", (S.data.pensoes || []).filter(a => !1 !== a.ativa).map(a => ({
        "Funcionário": (colabById(a.colabId) || {}).nome,
        "Beneficiário": a.beneficiario,
        Processo: a.processo || "",
        "Cálculo": "fixo" === a.base ? `R$ ${a.valor}` : `${a.perc}% (${a.base})`,
        Pagamento: a.pagamento || ""
    }))), n("Vale-transporte", ativos().filter(a => num(a.vtDia)).map(e => {
        const o = calcVT(e, a);
        return {
            Nome: e.nome,
            CPF: e.cpf,
            Dias: o.dias,
            "Valor por dia": num(e.vtDia),
            Compra: o.custo,
            Desconto: o.desc
        };
    })), !i.SheetNames.length) return toast(`Nada a enviar em ${mesNome(a)}.`, !0);
    XLSX.writeFile(i, `contador_${S.tenant.id}_${a}.xlsx`), audit(`Gerou o pacote do contador de ${mesNome(a)}`), 
    toast(`Planilha com ${i.SheetNames.length} aba(s): ${i.SheetNames.join(", ")}.`);
}

function vPlanFer(a, e = S.pfAno || hoje().getFullYear()) {
    S.pfAno = e;
    const o = [ ...Array(12) ].map((a, e) => e), t = [ {
        id: "",
        nome: "Sem loja"
    }, ...S.data.config.lojas || [] ], s = a => num(((S.data.config.lojas || []).find(e => e.id === a) || {}).maxFerias) || 1, i = (a, o) => S.data.ferias.some(t => t.colabId === a.id && t.inicio <= iso(new Date(e, o + 1, 0)) && iso(addD(pd(t.inicio), t.dias - 1)) >= iso(new Date(e, o, 1))), n = a => {
        const t = statusFerias(a), s = t.limite && t.limite.getFullYear() === e ? t.limite.getMonth() : null, n = S.data.ferias.some(e => e.colabId === a.id && e.inicio >= iso(hoje()));
        return `<tr><td><b>${esc(a.nome.split(" ").slice(0, 2).join(" "))}</b><div class="hint">${t.saldo ? `${t.saldo} dias de saldo` : esc(t.txt || "")}</div></td>${o.map(e => {
            const o = i(a, e);
            return `<td class="n" style="padding:4px;${o ? "background:var(--pri-s)" : ""}">${o ? "<b>F</b>" : s === e ? `<span class="pill ${n ? "mut" : "bad"}" title="Limite para conceder">limite</span>` : ""}</td>`;
        }).join("")}</tr>`;
    };
    a.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="btn ghost sm" id="pf-a">‹ ${e - 1}</button><b style="font-size:18px">${e}</b><button class="btn ghost sm" id="pf-p">${e + 1} ›</button><span class="sp"></span><span class="hint"><b>F</b> = férias programadas · <span class="pill bad">limite</span> = último mês para conceder sem pagar em dobro (art. 137)</span></div>\n    ${t.map(a => {
        const t = ativos().filter(e => (e.loja || "") === a.id && ![ "pj", "estagio" ].includes(e.tipo));
        if (!t.length) return "";
        const r = o.filter(e => t.filter(a => i(a, e)).length > s(a.id));
        return `<section class="panel"><div class="panel-head"><h2>${esc(a.nome)}</h2>${r.length ? `<span class="pill warn">mais de ${s(a.id)} de férias em ${r.map(a => new Date(e, a, 1).toLocaleDateString("pt-BR", {
            month: "short"
        })).join(", ")}</span>` : ""}</div><div class="tbl-wrap"><table><thead><tr><th>Funcionário</th>${o.map(a => `<th class="n">${new Date(e, a, 1).toLocaleDateString("pt-BR", {
            month: "short"
        }).replace(".", "")}</th>`).join("")}</tr></thead><tbody>${t.map(n).join("")}</tbody></table></div></section>`;
    }).join("")}\n    <p class="note">Para programar, use o menu Férias. Avise o funcionário com 30 dias de antecedência (CLT, art. 135) e pague até 2 dias antes do início (art. 145).</p>`, 
    $("#pf-a", a).onclick = () => vPlanFer(a, e - 1), $("#pf-p", a).onclick = () => vPlanFer(a, e + 1);
}

document.head.insertAdjacentHTML("beforeend", "<style>\n.ps-t td.ps-c{text-align:center;font-weight:700;border-radius:6px}.ps-t td.ps-c.bad{background:var(--bad-s);color:var(--bad)}.ps-t td.ps-c.warn{background:var(--warn-s);color:var(--warn)}.ps-t td.ps-c.ok{background:var(--ok-s);color:var(--ok)}.ps-t td.ps-c.mut{color:var(--mut)}\n.sg-i{display:flex;gap:14px;align-items:flex-start}.sg-v{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:56px;padding:8px 6px;border:1px solid var(--line);border-radius:12px;background:var(--card,#fff);cursor:pointer;color:var(--mut);font:inherit}.sg-v b{font-size:17px;color:var(--ink,#0E1A4A)}.sg-v.on{border-color:var(--pri,#1F5FE8);background:var(--pri-s,#E8F0FF);color:var(--pri,#1F5FE8)}.sg-v:disabled{cursor:default;opacity:.7}\n.sg-r{margin-top:8px;padding:8px 12px;border-radius:10px;background:var(--pri-s,#E8F0FF);font-size:14px}\n</style>");

const ENPS_Q = "De 0 a 10, quanto você recomendaria a empresa como um bom lugar para trabalhar?";

function calcENPS(a) {
    const e = a.length;
    if (!e) return null;
    const o = a.filter(a => a.notas[0] >= 9).length, t = a.filter(a => a.notas[0] <= 6).length;
    return {
        n: e,
        enps: Math.round((o - t) / e * 100),
        pro: o,
        det: t,
        neu: e - o - t
    };
}

function blocoENPS(a) {
    const e = calcENPS(a.respostas || []);
    if (!e) return '<p class="hint">Ainda sem respostas.</p>';
    const o = [ ...new Set((a.respostas || []).map(a => a.loja || "")) ];
    return `<div class="kpis" style="margin:8px 0"><div class="kpi"><b style="color:${e.enps >= 30 ? "var(--ok)" : e.enps >= 0 ? "inherit" : "var(--bad)"}">${e.enps > 0 ? "+" : ""}${e.enps}</b><span>eNPS (de −100 a +100)</span></div><div class="kpi"><b>${e.pro}</b><span>promotores (9–10)</span></div><div class="kpi"><b>${e.neu}</b><span>neutros (7–8)</span></div><div class="kpi"><b>${e.det}</b><span>detratores (0–6)</span></div></div>\n    <p class="hint">Por loja (só aparece com 5 ou mais respostas, para proteger o anonimato): ${o.map(e => {
        const o = calcENPS((a.respostas || []).filter(a => (a.loja || "") === e));
        return `${esc((a => ((S.data.config.lojas || []).find(e => e.id === a) || {
            nome: "Sem loja"
        }).nome)(e))} ${o.n >= 5 ? (o.enps > 0 ? "+" : "") + o.enps : "—"}`;
    }).join(" · ")}.</p>`;
}
