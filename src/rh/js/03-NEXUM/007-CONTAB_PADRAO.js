const CONTAB_PADRAO = {
    sep: ";",
    contas: {
        despSal: "",
        despFgts: "",
        salPagar: "",
        inssRec: "",
        irrfRec: "",
        fgtsRec: "",
        outrosDesc: ""
    },
    eventos: {
        salario: "101",
        he50: "150",
        he100: "151",
        noturno: "160",
        dsr: "170",
        faltas: "201",
        inss: "973",
        irrf: "987",
        salFam: "650",
        pensao: "310",
        outros: "300"
    }
};

function modalContador(a) {
    const e = {
        ...CONTAB_PADRAO,
        ...S.data.config.contabil || {}
    };
    e.contas = {
        ...CONTAB_PADRAO.contas,
        ...e.contas || {}
    }, e.eventos = {
        ...CONTAB_PADRAO.eventos,
        ...e.eventos || {}
    };
    const o = S.data.folhas.find(e => !e.tipo && e.comp === a), t = [ [ "despSal", "Despesa com salários (débito)" ], [ "salPagar", "Salários a pagar" ], [ "inssRec", "INSS a recolher" ], [ "irrfRec", "IRRF a recolher" ], [ "despFgts", "Despesa com FGTS (débito)" ], [ "fgtsRec", "FGTS a recolher" ], [ "outrosDesc", "Adiantamentos e outros descontos" ] ], s = [ [ "salario", "Salário" ], [ "he50", "Hora extra 50%" ], [ "he100", "Hora extra 100%" ], [ "noturno", "Adicional noturno" ], [ "dsr", "DSR sobre horas" ], [ "faltas", "Faltas e atrasos" ], [ "inss", "INSS" ], [ "irrf", "IRRF" ], [ "salFam", "Salário-família" ], [ "pensao", "Pensão alimentícia" ], [ "outros", "Outros descontos" ] ];
    modal(`Enviar ao contador: ${mesRot(a)}`, `${o ? "" : '<p class="banner bad" style="margin-top:0">A folha deste mês ainda não foi criada.</p>'}\n    <p class="hint" style="margin-top:0">Três arquivos: a planilha completa do mês, os lançamentos contábeis e os eventos por funcionário. Os códigos abaixo variam de escritório para escritório: confirme com o seu contador e salve uma vez.</p>\n    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px"><button class="btn" id="ct-x">Planilha do mês (Excel)</button><button class="btn sec" id="ct-l" ${o ? "" : "disabled"}>Lançamentos contábeis (CSV)</button><button class="btn sec" id="ct-e" ${o ? "" : "disabled"}>Eventos por funcionário (CSV)</button></div>\n    <details><summary style="cursor:pointer;font-weight:700;padding:6px 0">Códigos de contas e eventos</summary>\n      <div class="grid" style="margin-top:8px"><div class="fld"><label for="ct-sep">Separador</label><select class="inp" id="ct-sep">${opts([ [ ";", "Ponto e vírgula ( ; )" ], [ ",", "Vírgula ( , )" ], [ "|", "Barra vertical ( | )" ] ], e.sep)}</select></div></div>\n      <h3 style="margin:10px 0 6px;font-size:15px">Contas contábeis</h3><div class="grid">${t.map(([a, o]) => `<div class="fld"><label for="ct-c-${a}">${o}</label><input class="inp" id="ct-c-${a}" value="${esc(e.contas[a] || "")}" placeholder="Código no plano de contas"></div>`).join("")}</div>\n      <h3 style="margin:10px 0 6px;font-size:15px">Códigos dos eventos da folha</h3><div class="grid">${s.map(([a, o]) => `<div class="fld"><label for="ct-e-${a}">${o}</label><input class="inp" id="ct-e-${a}" value="${esc(e.eventos[a] || "")}"></div>`).join("")}</div>\n      <div class="row" style="justify-content:flex-end"><button class="btn sec sm" id="ct-sv">Salvar códigos</button></div></details>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="ct-ok">Marcar como enviado ao contador</button>',
        onMount: i => {
            const n = () => (e.sep = $("#ct-sep", i).value, t.forEach(([a]) => e.contas[a] = $(`#ct-c-${a}`, i).value.trim()), 
            s.forEach(([a]) => e.eventos[a] = $(`#ct-e-${a}`, i).value.trim()), e);
            $("#ct-sv", i).onclick = () => {
                S.data.config.contabil = n(), save("config"), toast("Códigos salvos.");
            };
            const r = (a, o) => {
                const t = e.sep, s = a => {
                    const e = String(a ?? "");
                    return e.includes(t) || /["\n]/.test(e) ? `"${e.replace(/"/g, '""')}"` : e;
                }, i = "\ufeff" + o.map(a => a.map(s).join(t)).join("\r\n"), n = document.createElement("a");
                n.href = URL.createObjectURL(new Blob([ i ], {
                    type: "text/csv;charset=utf-8"
                })), n.download = a, n.click(), setTimeout(() => URL.revokeObjectURL(n.href), 1500);
            }, d = a => (Math.round(100 * (+a || 0)) / 100).toFixed(2).replace(".", ",");
            $("#ct-x", i).onclick = async () => {
                try {
                    await pacoteContador(a);
                } catch (a) {
                    toast("Não foi possível gerar a planilha: " + a.message, !0);
                }
            }, $("#ct-l", i).onclick = () => {
                n();
                const s = {
                    bruto: 0,
                    inss: 0,
                    irrf: 0,
                    fgts: 0,
                    desc: 0
                };
                o.itens.forEach(a => {
                    const e = folhaItem(a);
                    s.bruto += +e.bruto || 0, s.inss += +e.inss || 0, s.irrf += +e.irrf || 0, s.fgts += +e.fgts || 0, 
                    s.desc += (+a.desc || 0) + (+a.pensao || 0);
                });
                const i = iso(new Date(+a.slice(0, 4), +a.slice(5), 0)).split("-").reverse().join("/"), l = e.contas, c = e => `${e} ref. ${a.slice(5)}/${a.slice(0, 4)}`, p = [ [ "Data", "Conta débito", "Conta crédito", "Valor", "Histórico" ], [ i, l.despSal, l.salPagar, d(s.bruto), c("Salários e ordenados") ], [ i, l.salPagar, l.inssRec, d(s.inss), c("INSS retido dos empregados") ], [ i, l.salPagar, l.irrfRec, d(s.irrf), c("IRRF retido sobre salários") ], [ i, l.salPagar, l.outrosDesc, d(s.desc), c("Adiantamentos, pensões e outros descontos") ], [ i, l.despFgts, l.fgtsRec, d(s.fgts), c("FGTS sobre a folha") ] ].filter((a, e) => !e || +a[3].replace(",", ".") > 0);
                r(`lancamentos_folha_${a}.csv`, p), t.some(([a]) => !l[a]) && toast("Arquivo gerado. Preencha os códigos das contas para o contador importar direto.");
            }, $("#ct-e", i).onclick = () => {
                n();
                const t = e.eventos, i = [ [ "Competência", "CPF", "Nome", "Código do evento", "Evento", "Valor" ] ], l = Object.fromEntries(s);
                o.itens.forEach(e => {
                    const o = colabById(e.colabId) || {}, s = folhaItem(e), n = e.ponto || {}, r = (s, n) => {
                        +n > 0 && i.push([ `${a.slice(5)}/${a.slice(0, 4)}`, o.cpf || "", e.nome, t[s] || "", l[s], d(n) ]);
                    };
                    r("salario", e.sal), r("he50", n.he50), r("he100", n.he100), r("noturno", n.not), 
                    r("dsr", n.dsr), r("faltas", (+n.faltas || 0) + (+n.dsrFalta || 0) + (+n.atraso || 0)), 
                    r("salFam", e.salFam), r("inss", s.inss), r("irrf", s.irrf), r("pensao", e.pensao), 
                    r("outros", e.desc);
                }), r(`eventos_folha_${a}.csv`, i);
            }, $("#ct-ok", i).onclick = () => {
                const e = (S.data.config.fechamentos || {})[a] || {};
                S.data.config.fechamentos = {
                    ...S.data.config.fechamentos || {},
                    [a]: {
                        ...e,
                        contador: (new Date).toISOString()
                    }
                }, save("config"), toast("Marcado como enviado ao contador."), closeModal(), setTimeout(() => fechamentoGuiado(a), 320);
            };
        }
    });
}

function dadosDoMes(a) {
    const e = `${a}-01`, o = new Date(+a.slice(0, 4), +a.slice(5), 0), t = iso(o), s = t < iso(hoje()) ? t : iso(addD(hoje(), -1)), i = S.data.ponto.reduce((a, e) => e.data && (!a || e.data < a) ? e.data : a, ""), n = S.data.config.lojas || [], r = S.data.config, d = ativos().filter(a => "pj" !== a.tipo).map(a => {
        const o = escalaDe(a, r), d = {
            id: a.id,
            nome: a.nome,
            loja: (l = a.loja, (n.find(a => a.id === l) || {}).nome || "Sem loja"),
            faltas: 0,
            atrasos: 0,
            minAtraso: 0,
            intervalosCurtos: 0,
            saidasAntecipadas: 0,
            minExtras: 0,
            atestados: 0
        };
        var l;
        for (let t = new Date(e + "T12:00:00"); iso(t) <= s; t = addD(t, 1)) {
            const e = iso(t);
            if (a.admissao && e < a.admissao || !i || e < i) continue;
            const s = o && "12x36" !== o.tipo ? (o.dias || [])[t.getDay()] : null, n = S.data.ponto.find(o => o.colabId === a.id && o.data === e), r = (n && n.marc || []).filter(Boolean).slice().sort(), l = S.data.ocorr.some(o => o.colabId === a.id && [ "atestado", "afastamento", "licenca" ].includes(o.tipo) && o.data <= e && iso(addD(new Date(o.data + "T12:00:00"), Math.max(0, (+o.dias || 1) - 1))) >= e) || S.data.ferias.some(o => o.colabId === a.id && o.inicio <= e && iso(addD(new Date(o.inicio + "T12:00:00"), (+o.dias || 0) - 1)) >= e);
            if (!s) continue;
            if (!r.length) {
                l || d.faltas++;
                continue;
            }
            const c = minutos(r[0]) - minutos(s.ent);
            c > 5 && (d.atrasos++, d.minAtraso += c), r.length >= 4 && (s.int ?? 60) > 0 && minutos(r[2]) - minutos(r[1]) < (s.int ?? 60) - 5 && d.intervalosCurtos++;
            const p = minutos(r[r.length - 1]) - minutos(s.sai);
            r.length % 2 == 0 && (p < -5 ? d.saidasAntecipadas++ : p > 5 && (d.minExtras += p));
        }
        return d.atestados = S.data.ocorr.filter(o => {
            return o.colabId === a.id && "atestado" === o.tipo && ((s = o.data) && s >= e && s <= t);
            var s;
        }).length, d;
    }), l = {};
    d.forEach(a => {
        const e = l[a.loja] = l[a.loja] || {
            loja: a.loja,
            pessoas: 0,
            faltas: 0,
            atrasos: 0,
            horasExtras: 0,
            intervalosCurtos: 0
        };
        e.pessoas++, e.faltas += a.faltas, e.atrasos += a.atrasos, e.horasExtras += a.minExtras / 60, 
        e.intervalosCurtos += a.intervalosCurtos;
    });
    const c = ativos().map(a => ({
        nome: a.nome,
        st: statusFerias(a)
    })).filter(a => a.st.limite && a.st.saldo > 0 && diffD(hoje(), a.st.limite) <= 60).map(a => ({
        nome: a.nome,
        limite: iso(a.st.limite),
        dias: diffD(hoje(), a.st.limite),
        saldo: a.st.saldo
    }));
    return {
        comp: a,
        periodo: `${fd(i && i > e ? i : e)} a ${fd(s)}`,
        pessoas: d.length,
        por: d,
        lojas: Object.values(l).map(a => ({
            ...a,
            horasExtras: Math.round(10 * a.horasExtras) / 10
        })),
        ferias: c,
        pendentes: S.data.solic.filter(a => "pendente" === a.status).length
    };
}

async function analiseMesIA(a = compPadrao()) {
    const e = dadosDoMes(a), o = a => e.por.reduce((e, o) => e + o[a], 0), t = (a, o = 5) => e.por.filter(e => e[a] > 0).sort((e, o) => o[a] - e[a]).slice(0, o), s = (a, e) => a.length ? `<ul style="margin:6px 0 0;padding-left:18px">${a.map(e).join("")}</ul>` : '<p class="hint" style="margin:6px 0 0">Nenhum caso.</p>', i = [ ...new Set([ compPadrao(), iso(hoje()).slice(0, 7), iso(addD(new Date(hoje().getFullYear(), hoje().getMonth(), 1), -40)).slice(0, 7) ]) ].sort().reverse(), n = (a, e, o) => `<div style="border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:12px 14px"><div style="font-size:24px;font-weight:800">${e}</div><div class="hint">${a}${o ? `<br>${o}` : ""}</div></div>`, r = e.lojas.slice().sort((a, e) => e.horasExtras - a.horasExtras)[0];
    modal("Análise do mês", `<div class="row" style="gap:10px;align-items:center;margin-bottom:12px"><label class="hint" for="ai-c">Mês</label><select class="inp" id="ai-c" style="width:auto">${opts(i.map(a => [ a, mesRot(a) ]), a)}</select><span class="hint">${e.periodo} · ${e.pessoas} funcionário${1 === e.pessoas ? "" : "s"}</span></div>\n    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">${n("faltas sem justificativa", o("faltas"))}${n("atrasos", o("atrasos"), o("minAtraso") ? `${o("minAtraso")} min no total` : "")}${n("intervalos menores que o previsto", o("intervalosCurtos"))}${n("horas além da jornada", Math.round(o("minExtras") / 6) / 10 + " h", r && r.horasExtras ? `mais em: ${esc(r.loja)}` : "")}${n("férias vencendo em 60 dias", e.ferias.length)}${n("pedidos esperando o RH", e.pendentes)}</div>\n    <div id="ai-txt" style="margin-top:16px;border:1px solid #C9D6F2;background:#F5F8FF;border-radius:12px;padding:14px 16px"><b>Resumo da IA</b><p class="hint" style="margin:6px 0 0">Analisando os números do mês…</p></div>\n    <details style="margin-top:14px"><summary style="cursor:pointer;font-weight:700">Detalhes por pessoa</summary><div class="grid" style="margin-top:8px">\n      <div><b>Mais faltas</b>${s(t("faltas"), a => `<li>${esc(a.nome)}: ${a.faltas}</li>`)}</div><div><b>Mais atrasos</b>${s(t("atrasos"), a => `<li>${esc(a.nome)}: ${a.atrasos} (${a.minAtraso} min)</li>`)}</div>\n      <div><b>Intervalos curtos</b>${s(t("intervalosCurtos"), a => `<li>${esc(a.nome)}: ${a.intervalosCurtos}</li>`)}</div><div><b>Férias vencendo</b>${s(e.ferias.sort((a, e) => a.dias - e.dias), a => `<li>${esc(a.nome)}: limite ${fd(a.limite)} (${a.saldo} dias)</li>`)}</div></div></details>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button>',
        onMount: async t => {
            $("#ai-c", t).onchange = a => analiseMesIA(a.target.value);
            const s = {
                mes: mesRot(a),
                periodo: e.periodo,
                funcionarios: e.pessoas,
                totais: {
                    faltas: o("faltas"),
                    atrasos: o("atrasos"),
                    minutosAtraso: o("minAtraso"),
                    intervalosCurtos: o("intervalosCurtos"),
                    saidasAntecipadas: o("saidasAntecipadas"),
                    horasAlemDaJornada: Math.round(o("minExtras") / 6) / 10,
                    atestados: o("atestados"),
                    pedidosPendentes: e.pendentes
                },
                porLoja: e.lojas,
                destaques: e.por.filter(a => a.faltas + a.atrasos + a.intervalosCurtos + a.saidasAntecipadas > 0 || a.minExtras > 120).map(a => ({
                    nome: a.nome,
                    loja: a.loja,
                    faltas: a.faltas,
                    atrasos: a.atrasos,
                    intervalosCurtos: a.intervalosCurtos,
                    saidasAntecipadas: a.saidasAntecipadas,
                    horasAlemDaJornada: Math.round(a.minExtras / 6) / 10,
                    atestados: a.atestados
                })).slice(0, 25),
                feriasVencendo: e.ferias
            };
            try {
                const a = await perguntarIA([ {
                    role: "user",
                    content: "Dados do mês (JSON):\n" + JSON.stringify(s)
                } ], "Você é um analista de RH de uma rede de lojas no Brasil. Escreva em português do Brasil um resumo do mês para o gestor de RH, com no máximo 180 palavras, em três partes com estes títulos em negrito: **Destaques**, **Pontos de atenção** e **Sugestões**. Use somente os números do JSON, sem inventar nada; cite nomes e lojas quando ajudar. Em pontos de atenção, explique o risco trabalhista quando houver: intervalo menor que o previsto (art. 71 da CLT), horas além da jornada frequentes (podem virar horas extras habituais), férias perto do limite (pagamento em dobro, art. 137). Se o mês estiver tranquilo, diga isso. Não use listas longas nem emojis."), e = $("#ai-txt", t);
                e && (e.innerHTML = `<b>Resumo da IA</b><div style="margin-top:6px;line-height:1.55">${mdLeve(a)}</div><p class="hint" style="margin:10px 0 0;font-size:12.5px">Os números acima são calculados pelo sistema; o texto é gerado pela IA a partir deles.</p>`);
            } catch (a) {
                const e = $("#ai-txt", t);
                e && (e.innerHTML = `<b>Resumo da IA</b><p class="hint" style="margin:6px 0 0">${"SEM_CHAVE" === a.message ? "A IA não está configurada." : "Não foi possível gerar o resumo agora."} Os números acima continuam valendo.</p>`);
            }
        }
    });
}

const DES_COMP = [ [ "atendimento", "Atendimento ao cliente" ], [ "resultados", "Resultados e metas" ], [ "pontualidade", "Pontualidade e assiduidade" ], [ "equipe", "Trabalho em equipe" ], [ "comunicacao", "Comunicação" ], [ "organizacao", "Organização" ], [ "iniciativa", "Iniciativa" ], [ "tecnico", "Conhecimento técnico" ] ], DES_NOTA = [ "", "Insatisfatório", "Abaixo do esperado", "Atende", "Bom", "Excelente" ], desCiclo = (a = hoje()) => `${a.getFullYear()}-${a.getMonth() < 6 ? 1 : 2}`, desRot = a => `${a.split("-")[1]}º semestre de ${a.split("-")[0]}`, desPeriodo = a => {
    const [e, o] = a.split("-").map(Number);
    return 1 === o ? [ `${e}-01-01`, `${e}-06-30` ] : [ `${e}-07-01`, `${e}-12-31` ];
}, desClass = a => a >= 4.5 ? [ "Supera as expectativas", "ok" ] : a >= 3.5 ? [ "Bom desempenho", "ok" ] : a >= 2.75 ? [ "Atende às expectativas", "" ] : a > 0 ? [ "Abaixo do esperado", "bad" ] : [ "Sem nota", "" ];

function desPontualidade(a, e) {
    const [o, t] = desPeriodo(e), s = t < iso(hoje()) ? t : iso(hoje()), i = escalaDe(a, S.data.config);
    let n = 0, r = 0, d = 0;
    const l = S.data.ponto.reduce((a, e) => e.data && (!a || e.data < a) ? e.data : a, "");
    for (let e = new Date(o + "T12:00:00"); iso(e) <= s; e = addD(e, 1)) {
        const o = iso(e);
        if (!l || o < l || a.admissao && o < a.admissao) continue;
        const t = i && "12x36" !== i.tipo ? (i.dias || [])[e.getDay()] : null;
        if (!t) continue;
        d++;
        const s = ((S.data.ponto.find(e => e.colabId === a.id && e.data === o) || {}).marc || []).filter(Boolean).sort();
        s.length ? minutos(s[0]) - minutos(t.ent) > 5 && n++ : S.data.ocorr.some(e => e.colabId === a.id && e.data === o) || r++;
    }
    return {
        at: n,
        fa: r,
        dias: d
    };
}

function vDesempenho(a) {
    const e = S.desCiclo || desCiclo(), o = S.data.desempenho || [], t = [ ...new Set([ desCiclo(), desCiclo(addD(hoje(), -183)), ...o.map(a => a.ciclo) ]) ].sort().reverse(), s = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome)), i = s.filter(a => o.some(o => o.colabId === a.id && o.ciclo === e)).length;
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;align-items:center;margin-bottom:8px"><h2 style="flex:1;margin:0">Avaliação de desempenho</h2><select class="inp" id="ds-c" style="width:auto">${opts(t.map(a => [ a, desRot(a) ]), e)}</select></div>\n    <p class="hint" style="margin-top:0">${i} de ${s.length} funcionários avaliados em ${desRot(e)}. A avaliação vai para o Portal do Colaborador para o funcionário ler e dar ciência.</p>\n    <div style="height:8px;border-radius:4px;background:var(--line,#E2E7F1);overflow:hidden;margin-bottom:12px"><i style="display:block;height:100%;width:${s.length ? Math.round(i / s.length * 100) : 0}%;background:var(--pri,#1F5FE8)"></i></div>\n    <div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Cargo</th><th>Neste ciclo</th><th>Anteriores</th><th></th></tr></thead><tbody>${s.map(a => {
        const t = o.find(o => o.colabId === a.id && o.ciclo === e), s = o.filter(o => o.colabId === a.id && o.ciclo !== e).sort((a, e) => e.ciclo.localeCompare(a.ciclo)), [i, n] = t ? desClass(t.media) : [ "Pendente", "warn" ];
        return `<tr><td><b>${esc(a.nome)}</b></td><td>${esc(a.cargo || "")}</td><td><span class="pill ${n}">${t ? `${t.media.toFixed(1).replace(".", ",")} · ${i}` : i}</span>${t && t.ciente ? ' <span class="hint">ciente</span>' : ""}</td><td class="hint">${s.length ? s.slice(0, 3).map(a => `${a.ciclo.replace("-", "/")}: ${a.media.toFixed(1).replace(".", ",")}`).join(" · ") : "—"}</td><td class="n"><button class="btn ${t ? "sec" : ""} sm" data-ds="${a.id}">${t ? "Ver ou editar" : "Avaliar"}</button></td></tr>`;
    }).join("")}</tbody></table></div></section>`, $("#ds-c", a).onchange = e => {
        S.desCiclo = e.target.value, vDesempenho(a);
    }, $$("[data-ds]", a).forEach(o => o.onclick = () => avaliarDesempenho(colabById(o.dataset.ds), e, () => vDesempenho(a)));
}

function docDesempenho(a, e) {
    const o = S.data.config.empresa || {}, [t] = desClass(e.media);
    return `${CSS_GUIA}<div class="gx"><div class="topo"><span class="mx"><img src="${LOGO_MARCA}" alt="NEXUM RH" style="height:34px;display:block"></span><span class="tt"><b>AVALIAÇÃO DE DESEMPENHO</b><span>${desRot(e.ciclo)}</span></span></div>\n  <div class="faixa"><span>Funcionário <b>${esc(a.nome)}</b></span><span>Cargo <b>${esc(a.cargo || "")}</b></span><span>Avaliado em <b>${new Date(e.em).toLocaleDateString("pt-BR")}</b></span></div>\n  <div class="q">COMPETÊNCIAS (1 A 5)</div><table>${DES_COMP.map(([a, o]) => `<tr><td style="width:55%"><b>${o}</b></td><td><b>${e.notas[a] || "—"}</b> ${e.notas[a] ? `· ${DES_NOTA[e.notas[a]]}` : ""}</td></tr>`).join("")}<tr><td><b>Média geral</b></td><td><b>${e.media.toFixed(1).replace(".", ",")}</b> · ${t}</td></tr></table>\n  ${e.pont ? `<div class="obs">Referência do período: ${e.pont.at} atraso${1 === e.pont.at ? "" : "s"} e ${e.pont.fa} falta${1 === e.pont.fa ? "" : "s"} sem justificativa em ${e.pont.dias} dias de trabalho.</div>` : ""}\n  <div class="q">PONTOS FORTES</div><div class="obs" style="white-space:pre-wrap">${esc(e.fortes || "—")}</div><div class="q">PONTOS A DESENVOLVER</div><div class="obs" style="white-space:pre-wrap">${esc(e.desenvolver || "—")}</div>\n  <div class="q">METAS PARA O PRÓXIMO CICLO</div><table>${(e.metas || []).filter(a => a.t).map(a => `<tr><td style="width:75%">${esc(a.t)}</td><td>${a.prazo ? "até " + fdP(a.prazo) : ""}</td></tr>`).join("") || "<tr><td>—</td></tr>"}</table>\n  ${e.obs ? `<div class="q">COMENTÁRIO DO AVALIADOR</div><div class="obs" style="white-space:pre-wrap">${esc(e.obs)}</div>` : ""}\n  <div class="ass"><div>${esc(e.por || "")}<br>Avaliador</div><div>${esc(a.nome)}<br>Ciente em ____/____/______</div></div><div class="rod"><span>Emitido pelo <b>NEXUM RH</b> · ${esc(o.nome || S.tenant.nome || "")}</span><span>Documento interno</span></div></div>`;
}

function avaliarDesempenho(a, e, o) {
    const t = S.data.desempenho = S.data.desempenho || [], s = t.find(o => o.colabId === a.id && o.ciclo === e), i = s ? JSON.parse(JSON.stringify(s)) : {
        id: uid(),
        colabId: a.id,
        ciclo: e,
        notas: {},
        metas: [ {
            t: "",
            prazo: ""
        }, {
            t: "",
            prazo: ""
        }, {
            t: "",
            prazo: ""
        } ]
    }, n = desPontualidade(a, e), r = t.filter(o => o.colabId === a.id && o.ciclo !== e).sort((a, e) => e.ciclo.localeCompare(a.ciclo)), d = () => {
        const a = DES_COMP.map(([a]) => +i.notas[a] || 0).filter(Boolean);
        return a.length ? a.reduce((a, e) => a + e, 0) / a.length : 0;
    };
    modal(`Avaliação de desempenho: ${esc(a.nome)}`, `<p class="hint" style="margin-top:0">${esc(a.cargo || "")} · ${desRot(e)}${r.length ? ` · Anteriores: ${r.map(a => `${desRot(a.ciclo)} ${a.media.toFixed(1).replace(".", ",")}`).join("; ")}` : ""}</p>\n    <div class="tbl-wrap"><table><thead><tr><th>Competência</th>${[ 1, 2, 3, 4, 5 ].map(a => `<th style="text-align:center" title="${DES_NOTA[a]}">${a}</th>`).join("")}</tr></thead><tbody>${DES_COMP.map(([a, e]) => `<tr><td><b>${e}</b>${"pontualidade" === a ? `<div class="hint" style="font-size:12.5px">No semestre: ${n.at} atraso${1 === n.at ? "" : "s"} e ${n.fa} falta${1 === n.fa ? "" : "s"} sem justificativa</div>` : ""}</td>${[ 1, 2, 3, 4, 5 ].map(o => `<td style="text-align:center"><input type="radio" name="dn-${a}" value="${o}" ${+i.notas[a] === o ? "checked" : ""} aria-label="${e}: ${o}, ${DES_NOTA[o]}"></td>`).join("")}</tr>`).join("")}</tbody></table></div>\n    <p class="hint" style="margin:6px 0 12px">1 Insatisfatório · 2 Abaixo do esperado · 3 Atende · 4 Bom · 5 Excelente</p>\n    <div style="display:flex;gap:12px;align-items:center;border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:10px 14px;margin-bottom:12px"><span class="hint">Média geral</span><b id="dn-m" style="font-size:22px"></b><span class="pill" id="dn-cl"></span></div>\n    <div class="grid"><div class="fld full"><label for="dn-f">Pontos fortes</label><textarea class="inp" id="dn-f" rows="2">${esc(i.fortes || "")}</textarea></div><div class="fld full"><label for="dn-d">Pontos a desenvolver</label><textarea class="inp" id="dn-d" rows="2">${esc(i.desenvolver || "")}</textarea></div></div>\n    <h3 style="margin:8px 0 6px;font-size:15px">Metas para o próximo ciclo</h3>${i.metas.map((a, e) => `<div class="row" style="gap:8px;margin-bottom:6px"><input class="inp" data-mt="${e}" value="${esc(a.t)}" placeholder="Ex.: vender 15 garantias estendidas por mês" style="flex:1"><input class="inp" type="date" data-mp="${e}" value="${a.prazo || ""}" style="width:170px" aria-label="Prazo da meta ${e + 1}"></div>`).join("")}\n    <div class="fld"><label for="dn-o">Comentário do avaliador (opcional)</label><textarea class="inp" id="dn-o" rows="2">${esc(i.obs || "")}</textarea></div>`, {
        size: "lg",
        foot: '<button class="btn sec" id="dn-pdf">Baixar PDF</button><span class="sp"></span><button class="btn sec" data-close>Cancelar</button><button class="btn" id="dn-ok">Salvar e enviar ao portal</button>',
        onMount: s => {
            const r = () => {
                DES_COMP.forEach(([a]) => {
                    const e = $(`[name="dn-${a}"]:checked`, s);
                    i.notas[a] = e ? +e.value : 0;
                });
                const a = d(), [e, o] = desClass(a);
                $("#dn-m", s).textContent = a ? a.toFixed(1).replace(".", ",") : "—";
                const t = $("#dn-cl", s);
                t.textContent = e, t.className = "pill " + o;
            };
            s.addEventListener("change", a => {
                a.target.name && a.target.name.startsWith("dn-") && r();
            }), r();
            const l = () => {
                r(), i.fortes = $("#dn-f", s).value.trim(), i.desenvolver = $("#dn-d", s).value.trim(), 
                i.obs = $("#dn-o", s).value.trim(), i.metas = i.metas.map((a, e) => ({
                    t: $(`[data-mt="${e}"]`, s).value.trim(),
                    prazo: $(`[data-mp="${e}"]`, s).value
                })), i.media = Math.round(10 * d()) / 10, i.pont = n, i.em = (new Date).toISOString(), 
                i.por = S.user.nome;
            };
            $("#dn-pdf", s).onclick = () => {
                l(), baixarPDF(`Avaliação de desempenho - ${a.nome} - ${desRot(e)}`, docDesempenho(a, i));
            }, $("#dn-ok", s).onclick = () => {
                if (l(), DES_COMP.some(([a]) => !i.notas[a])) return toast("Dê uma nota de 1 a 5 em todas as competências.", !0);
                const s = t.findIndex(a => a.id === i.id);
                s >= 0 ? t[s] = i : t.push(i), save("desempenho");
                try {
                    enviarDoc(a, `Avaliação de desempenho: ${desRot(e)}`, docDesempenho(a, i));
                } catch (a) {}
                audit(`Avaliou o desempenho de ${a.nome} (${desRot(e)})`), closeModal(), toast("Avaliação salva e enviada ao portal para ciência."), 
                o && o();
            };
        }
    });
}

const atFdt = a => a ? new Date(a).toLocaleString("pt-BR").slice(0, 17) : "", AT_ST = {
    bot: "Com a OLIVIA",
    analise: "Em atendimento",
    concluido: "Concluído",
    cancelado: "Cancelado"
}, AT_CLS = {
    bot: "",
    analise: "warn",
    concluido: "ok",
    cancelado: "bad"
};

function vAtend(a) {
    const e = (S.data.atend || []).slice().sort((a, e) => (e.naoLidoRh ? 1 : 0) - (a.naoLidoRh ? 1 : 0) || (e.atualizadoEm || "").localeCompare(a.atualizadoEm || "")), o = S.atF || "analise", t = (a, e) => "todos" === e || a.status === e, s = e.filter(a => t(a, o));
    a.innerHTML = `<section class="panel"><p class="hint" style="margin-top:0">Quando o funcionário toca em <b>Falar com o RH</b> no chat do portal, o protocolo aparece aqui em atendimento. A OLIVIA, assistente virtual, responde as dúvidas antes.</p>\n    <div class="row" style="margin-bottom:10px;flex-wrap:wrap;gap:6px">${[ [ "analise", "Em atendimento" ], [ "bot", "Com a OLIVIA" ], [ "concluido", "Concluídos" ], [ "cancelado", "Cancelados" ], [ "todos", "Todos" ] ].map(([a, s]) => `<button class="btn ${o === a ? "" : "sec"} sm" data-af="${a}">${s} (${e.filter(e => t(e, a)).length})</button>`).join("")}</div>\n    ${s.length ? `<div class="tbl-wrap"><table><thead><tr><th>Protocolo</th><th>Funcionário</th><th>Última mensagem</th><th>Situação</th><th></th></tr></thead><tbody>${s.map(a => {
        const e = (a.msgs || []).slice(-1)[0] || {};
        return `<tr${a.naoLidoRh ? ' style="background:#FFF8EC"' : ""}><td><b>${esc(a.id)}</b>${a.naoLidoRh ? ' <span class="pill warn">nova</span>' : ""}<div class="hint">${atFdt(a.criadoEm)}</div></td><td>${esc(a.nome || (colabById(a.colabId) || {}).nome || "")}<div class="hint">${esc(a.cargo || "")}</div></td><td style="max-width:300px">${esc(String(e.t || "").slice(0, 90))}<div class="hint">${e.em ? atFdt(e.em) : ""}</div></td><td><span class="pill ${AT_CLS[a.status]}">${AT_ST[a.status]}</span></td><td class="n"><button class="btn sm" data-aa="${a.id}">Abrir</button></td></tr>`;
    }).join("")}</tbody></table></div>` : '<p class="hint">Nenhum atendimento aqui.</p>'}</section>`, 
    $$("[data-af]", a).forEach(e => e.onclick = () => {
        S.atF = e.dataset.af, vAtend(a);
    }), $$("[data-aa]", a).forEach(e => e.onclick = () => atendAbrir(e.dataset.aa, () => vAtend(a)));
}

function atendAbrir(a, e) {
    const o = () => (S.data.atend || []).find(e => e.id === a), t = o();
    if (!t) return;
    const s = a => {
        S.data.atend = (S.data.atend || []).map(e => e.id === a.id ? a : e), save("atend");
    }, i = a => {
        const e = o();
        if (!e) return;
        const t = $("#at-c", a);
        t && (t.innerHTML = (e.msgs || []).map(a => `<div style="display:flex;${"rh" === a.de ? "justify-content:flex-end" : ""};margin:8px 0"><div style="max-width:78%;padding:9px 12px;border-radius:12px;white-space:pre-wrap;font-size:14px;line-height:1.45;${"rh" === a.de ? "background:#1F5FE8;color:#fff" : "bot" === a.de ? "background:#EEF0F4" : "background:#E4EDFF"}"><b style="display:block;font-size:11.5px;opacity:.8">${"rh" === a.de ? "RH" + (a.por ? " · " + esc(a.por) : "") : "bot" === a.de ? "OLIVIA" : esc(e.nome || "")} · ${atFdt(a.em)}</b>${esc(a.t)}</div></div>`).join(""), 
        t.scrollTop = t.scrollHeight);
    };
    modal(`Protocolo ${esc(a)} · ${esc(t.nome || "")}`, `<p class="hint" style="margin-top:0">${esc(t.cargo || "")}${t.loja ? " · " + esc(t.loja) : ""} · aberto em ${atFdt(t.criadoEm)}</p><div id="at-c" style="height:340px;overflow-y:auto;background:#F7F8FB;border-radius:10px;padding:8px 12px"></div>\n    <div class="row" style="gap:8px;margin-top:10px;align-items:flex-end"><textarea class="inp" id="at-t" rows="2" placeholder="Responder ao funcionário..." style="flex:1"></textarea><button class="btn" id="at-env">Enviar</button></div>\n    <div class="row" style="gap:8px;margin-top:10px"><label class="hint" for="at-st">Situação</label><select class="inp" id="at-st" style="width:auto">${opts(Object.entries(AT_ST), t.status)}</select></div>`, {
        size: "lg",
        onMount: e => {
            i(e), t.naoLidoRh && s({
                ...t,
                naoLidoRh: !1
            });
            const n = setInterval(() => {
                if (!$("#at-c", e)) return clearInterval(n);
                i(e);
            }, 2e3), r = () => {
                const a = $("#at-t", e).value.trim();
                if (!a) return;
                const t = {
                    ...o()
                };
                t.msgs = [ ...t.msgs || [], {
                    id: uid(),
                    de: "rh",
                    t: a,
                    em: (new Date).toISOString(),
                    por: S.user.nome || ""
                } ], t.naoLidoColab = !0, t.naoLidoRh = !1, t.atualizadoEm = (new Date).toISOString(), 
                "bot" === t.status && (t.status = "analise", $("#at-st", e).value = "analise"), 
                s(t), $("#at-t", e).value = "", i(e);
            };
            $("#at-env", e).onclick = r, $("#at-t", e).onkeydown = a => {
                "Enter" !== a.key || a.shiftKey || (a.preventDefault(), r());
            }, $("#at-st", e).onchange = t => {
                const n = t.target.value, r = {
                    ...o()
                }, d = (new Date).toISOString();
                r.status = n, r.naoLidoColab = !0, r.atualizadoEm = d, r.msgs = [ ...r.msgs || [], {
                    id: uid(),
                    de: "rh",
                    t: "concluido" === n ? "Atendimento concluído. Obrigado pelo contato! Se precisar, é só abrir um novo chat." : "cancelado" === n ? "Atendimento cancelado." : "Seu atendimento está com o RH.",
                    em: d,
                    por: S.user.nome || ""
                } ], s(r), i(e), toast(`Protocolo ${a}: ${AT_ST[n]}.`), audit(`Atendimento ${a}: ${AT_ST[n]}`);
            };
        },
        onClose: e
    });
}

function chaveInteg() {
    const a = new Uint8Array(18);
    return crypto.getRandomValues(a), [ ...a ].map(a => "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"[a % 56]).join("");
}

async function conectarRecrutamento() {
    if (!FB_ON) return toast("A integração com o Recrutamento precisa do sistema on-line (Firebase).", !0);
    let a = null;
    try {
        const e = await FB.db.doc(`tenants/${S.tenant.id}/integ/rh`).get();
        a = e.exists ? e.data() : null;
    } catch (a) {
        return toast("Sem permissão para ver a chave. Só o administrador ou o RH conectam o Recrutamento.", !0);
    }
    const e = a => modal("Conectar ao Recrutamento", `<p class="hint" style="margin-top:0">No NEXUM Recrutamento e Seleção, abra <b>Configurações &gt; NEXUM RH</b> e cole os dois dados abaixo. Depois disso, todo candidato aprovado aparece sozinho aqui em Admissão.</p>\n    <div class="res"><div><span class="hint">Código da empresa</span><b>${esc(S.tenant.id)}</b></div><div><span class="hint">Chave de integração</span><b style="word-break:break-all">${esc(a.token)}</b></div></div>\n    <p class="hint">Gerada em ${fd(String(a.em || "").slice(0, 10))}${a.por ? " por " + esc(a.por) : ""}. Se a chave vazar, gere outra: a antiga para de funcionar na hora.</p>`, {
        foot: '<button class="btn sec" id="ir-nova">Gerar nova chave</button><button class="btn sec" id="ir-cp">Copiar</button><button class="btn" data-close>Fechar</button>',
        onMount: o => {
            $("#ir-cp", o).onclick = () => {
                navigator.clipboard && navigator.clipboard.writeText(`Código da empresa: ${S.tenant.id}\nChave de integração: ${a.token}`), 
                toast("Copiado.");
            }, $("#ir-nova", o).onclick = async () => {
                if (!await nxConfirm("Gerar uma nova chave? O Recrutamento vai precisar da chave nova.")) return;
                const a = {
                    token: chaveInteg(),
                    em: (new Date).toISOString(),
                    por: S.user.nome
                };
                try {
                    await FB.db.doc(`tenants/${S.tenant.id}/integ/rh`).set(a), audit("Gerou nova chave de integração com o Recrutamento"), 
                    closeModal(), e(a);
                } catch (a) {
                    FB.falhou(a);
                }
            };
        }
    });
    if (!a) {
        a = {
            token: chaveInteg(),
            em: (new Date).toISOString(),
            por: S.user.nome
        };
        try {
            await FB.db.doc(`tenants/${S.tenant.id}/integ/rh`).set(a), audit("Gerou a chave de integração com o Recrutamento");
        } catch (a) {
            return FB.falhou(a);
        }
    }
    e(a);
}

function painelAdmRec(a) {
    if (S.user.contador) return;
    const e = (S.data.admRec || []).slice().sort((a, e) => (e.recebidoEm || "").localeCompare(a.recebidoEm || "")), o = podeEditar(), t = a.querySelector(".row");
    t && o && !$("#ad-rs", a) && t.insertAdjacentHTML("beforeend", '<button class="btn sec" id="ad-rs">Conectar ao Recrutamento</button>');
    const s = $("#ad-rs", a);
    if (s && (s.onclick = conectarRecrutamento), !e.length) return;
    a.insertAdjacentHTML("afterbegin", `<section class="panel" id="adm-rec" style="border-color:var(--pri)"><div class="panel-head" style="margin-bottom:8px"><h2 style="flex:1">Aprovados no Recrutamento</h2><span class="pill pri">${e.filter(a => !a.teste).length} aguardando</span></div><p class="hint" style="margin:0 0 8px">Chegaram sozinhos do NEXUM Recrutamento e Seleção. Confira os dados e abra a admissão.</p><ul class="list">${e.map(a => a.teste ? `<li><div class="t"><div><b>Teste de conexão</b> <span class="pill ok">Recrutamento conectado</span></div><div>${esc(a.empresaRS || "")} · ${atFdt(a.recebidoEm)}</div></div>${o ? `<button class="btn ghost sm" data-rx="${a.id}">Ok, apagar</button>` : ""}</li>` : `<li><div class="t"><div><b>${esc(a.nome)}</b> · ${esc(a.cargo || "")}${a.salario ? " · " + brl(a.salario) : ""} ${a.cpf ? '<span class="pill ok">Proposta aceita</span>' : '<span class="pill warn">Aprovado</span>'}</div>\n      <div>${a.local ? esc(a.local) + " · " : ""}${a.inicio ? "início " + fd(a.inicio) + " · " : ""}aprovado por ${esc(a.aprovadoPor || "")} em ${fd(String(a.aprovadoEm || "").slice(0, 10))}${a.indicacao ? " · indicado por " + esc(a.indicacao) : ""}${a.docs ? ` · ${a.docs} documento(s) no recrutamento` : ""}</div></div>\n      ${o ? `<button class="btn sm" data-ra="${a.id}">Iniciar admissão</button><button class="btn ghost sm" data-rx="${a.id}" aria-label="Descartar ${esc(a.nome)}">Descartar</button>` : ""}</li>`).join("")}</ul></section>`), 
    $$("[data-ra]", a).forEach(a => a.onclick = () => {
        const e = S.data.admRec.find(e => e.id === a.dataset.ra), o = String(e.telefone || "").replace(/\D/g, ""), t = 11 === o.length ? `(${o.slice(0, 2)}) ${o.slice(2, 7)}-${o.slice(7)}` : o;
        S.data.admis.some(a => a.nome === e.nome && "concluida" !== a.status) && toast(`Já existe uma admissão em andamento para ${e.nome}. Confira antes de salvar.`, !0), 
        novaAdmissao({
            nome: e.nome,
            cpf: e.cpf || "",
            telefone: t,
            email: e.email || "",
            cargo: e.cargo || "",
            depto: e.area || "",
            salario: e.salario || "",
            inicio: e.inicio || "",
            tipo: /pj/i.test(e.contrato || "") ? "pj" : /tempor/i.test(e.contrato || "") ? "temporario" : "experiencia",
            admRecId: e.id
        });
    }), $$("[data-rx]", a).forEach(a => a.onclick = async () => {
        const e = S.data.admRec.find(e => e.id === a.dataset.rx);
        (e.teste || await nxConfirm(`Descartar ${e.nome}? Ele sai desta lista, mas continua aprovado no Recrutamento.`)) && (S.data.admRec = S.data.admRec.filter(a => a.id !== e.id), 
        save("admRec"), e.teste || audit(`Descartou ${e.nome} vindo do Recrutamento`), go("adm"));
    });
}

async function cfgContab(a) {
    if (!FB_ON) return void (a.innerHTML = '<section class="panel"><p class="hint" style="margin:0">O acesso do contador precisa do sistema on-line (Firebase).</p></section>');
    const e = "admin" === S.user.role && !S.user.contador;
    let o = [], t = [];
    try {
        [o, t] = await Promise.all([ FB.db.collection("contadorConvites").where("tid", "==", S.tenant.id).get(), FB.db.collection("contadorAcessos").where("tid", "==", S.tenant.id).get() ]).then(a => a.map(a => a.docs.map(a => ({
            id: a.id,
            ...a.data()
        }))));
    } catch (a) {
        console.warn("[contab]", a);
    }
    const s = o.filter(a => "pendente" === a.status), i = location.origin + location.pathname + "?contador=1";
    a.innerHTML = `<section class="panel"><div class="panel-head"><h2 style="flex:1">Contabilidade com acesso</h2>${e ? '<button class="btn" id="ct-n">Convidar contador</button>' : ""}</div>\n    <p class="hint" style="margin-top:0">O escritório de contabilidade entra com o próprio login e vê os dados desta empresa em <b>somente leitura</b>: colaboradores, ponto, folha, férias, admissões e desligamentos. Um contador atende várias empresas com o mesmo login.</p>\n    ${t.length ? `<ul class="list">${t.map(a => `<li><div class="t"><div><b>${esc(a.nome || a.email)}</b>${a.escritorio ? " · " + esc(a.escritorio) : ""} <span class="pill ok">Com acesso</span></div><div>${esc(a.email)} · desde ${fd(String(a.desde || "").slice(0, 10))}</div></div>${e ? `<button class="btn ghost sm" data-cx="${a.id}" style="color:var(--bad)">Remover acesso</button>` : ""}</li>`).join("")}</ul>` : '<p class="hint">Nenhum contador com acesso ainda.</p>'}\n    ${s.length ? `<h3 style="margin:14px 0 6px">Convites aguardando</h3><ul class="list">${s.map(a => `<li><div class="t"><div>${esc(a.email)} <span class="pill warn">Aguardando</span></div><div>Convidado por ${esc(a.porNome || "")} em ${fd(String(a.em || "").slice(0, 10))}</div></div>${e ? `<button class="btn ghost sm" data-cv="${a.id}">Cancelar</button>` : ""}</li>`).join("")}</ul>` : ""}</section>`;
    const n = $("#ct-n", a);
    n && (n.onclick = () => modal("Convidar contador", '<div class="fld"><label for="ct-e">E-mail do contador</label><input class="inp" id="ct-e" type="email" placeholder="contato@escritorio.com.br"></div><p class="hint">Ele cria o acesso de contador (ou entra, se já tiver) com este mesmo e-mail e aceita o convite. Você pode remover o acesso quando quiser.</p>', {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ct-ok">Convidar</button>',
        onMount: a => $("#ct-ok", a).onclick = async () => {
            const e = $("#ct-e", a).value.trim().toLowerCase();
            if (!/^\S+@\S+\.\S+$/.test(e)) return toast("Informe um e-mail válido.", !0);
            try {
                await FB.db.doc(`contadorConvites/${S.tenant.id}_${e}`).set({
                    tid: S.tenant.id,
                    empresa: S.tenant.nome || (S.data.config.empresa || {}).nome || "",
                    email: e,
                    porNome: S.user.nome,
                    em: (new Date).toISOString(),
                    status: "pendente"
                }), audit(`Convidou o contador ${e}`), closeModal();
                const a = `Olá! Liberei para você o acesso de contador da ${S.tenant.nome || "nossa empresa"} no NEXUM RH. Entre ou crie o acesso de contador com o e-mail ${e} neste link: ${i}`;
                modal("Convite criado", `<p style="margin-top:0">Agora mande o link para o contador:</p><div class="res"><div><span class="hint">Link</span><b style="word-break:break-all">${esc(i)}</b></div></div>`, {
                    size: "sm",
                    foot: `<button class="btn sec" id="ct-cp">Copiar mensagem</button><a class="btn" href="https://wa.me/?text=${encodeURIComponent(a)}" target="_blank" rel="noopener">Enviar no WhatsApp</a>`,
                    onMount: e => $("#ct-cp", e).onclick = () => {
                        navigator.clipboard && navigator.clipboard.writeText(a), toast("Mensagem copiada.");
                    }
                }), vConfig($("#view"), "contab");
            } catch (a) {
                FB.falhou(a);
            }
        }
    })), $$("[data-cv]", a).forEach(e => e.onclick = async () => {
        try {
            await FB.db.doc(`contadorConvites/${e.dataset.cv}`).delete(), audit("Cancelou um convite de contador"), 
            cfgContab(a);
        } catch (a) {
            FB.falhou(a);
        }
    }), $$("[data-cx]", a).forEach(e => e.onclick = async () => {
        const o = t.find(a => a.id === e.dataset.cx);
        if (await nxConfirm(`Remover o acesso de ${o.nome || o.email}?`)) try {
            await FB.db.doc(`contadorAcessos/${o.id}`).delete(), await FB.db.doc(`contadorConvites/${S.tenant.id}_${o.email}`).delete().catch(() => {}), 
            audit(`Removeu o acesso do contador ${o.email}`), cfgContab(a);
        } catch (a) {
            FB.falhou(a);
        }
    });
}

setInterval(() => {
    try {
        if (!(void 0 !== S && S.user && S.tenant && S.data && S.data.atend)) return;
        const a = S.data.atend.filter(a => a.naoLidoRh && [ "bot", "analise" ].includes(a.status)).length, e = document.getElementById("bdg-atend");
        if (e && (e.textContent = a || ""), a > (S.atN || 0) && (toast(`Novo atendimento no portal (${a} esperando resposta).`), 
        "atend" === S.view && !$("#at-c"))) {
            const a = document.getElementById("view");
            a && vAtend(a);
        }
        S.atN = a;
    } catch (a) {}
}, 4e3), setInterval(() => {
    try {
        if (void 0 === S || !S.user || !S.tenant || !S.data || !S.data.admRec || S.user.contador) return;
        const a = S.data.admRec.filter(a => !a.teste).length, e = document.getElementById("bdg-adm");
        e && (e.textContent = S.data.admis.filter(a => "andamento" === a.status).length + a || ""), 
        a > (null == S.admRecN ? a : S.admRecN) && ("adm" !== S.view || $("#modal-root").innerHTML || go("adm")), 
        S.admRecN = a;
    } catch (a) {}
}, 4e3);

const CT = {
    user: null,
    perfil: null,
    aba: "emp"
}, revCodigo = a => "NX" + String(a).replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase().padEnd(6, "0");

function telaCadastroContador() {
    const a = $("#auth-body");
    a && (a.innerHTML = '<h2 style="font-size:22px;margin-bottom:4px">Acesso do contador</h2><p class="hint" style="margin:0 0 16px">Um login para todas as empresas que você atende no NEXUM RH, e um link de revenda com comissão.</p>\n    <form id="f-cont" novalidate><div class="fld"><label for="k-n">Seu nome</label><input class="inp" id="k-n" autocomplete="name"></div><div class="fld"><label for="k-o">Escritório de contabilidade</label><input class="inp" id="k-o"></div>\n    <div class="fld"><label for="k-c">CRC (opcional)</label><input class="inp" id="k-c"></div><div class="fld"><label for="k-t">WhatsApp</label><input class="inp" id="k-t" data-mask="tel" inputmode="tel"></div><div class="fld"><label for="k-ci">Cidade/UF</label><input class="inp" id="k-ci"></div>\n    <div class="fld"><label for="k-e">E-mail</label><input class="inp" id="k-e" type="email" autocomplete="email"></div><div class="fld"><label for="k-s">Senha</label><input class="inp" id="k-s" type="password" minlength="6" autocomplete="new-password"><span class="hint">Mínimo de 6 caracteres.</span></div>\n    <label class="check-row" style="margin:4px 0 12px"><input type="checkbox" id="k-tr"> <span class="hint">Li e aceito os <a href="termos.html" target="_blank" rel="noopener">Termos de Uso</a> e a <a href="privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a>, e vou usar os dados das empresas só para a prestação do serviço contábil.</span></label>\n    <button class="btn block" type="submit">Criar acesso de contador</button></form><p class="pz-lk" style="margin-top:12px">Já tem acesso? <button type="button" id="k-v">Entrar</button></p>', 
    masks(a), $("#k-v").onclick = () => renderAuth("entrar"), $("#f-cont").onsubmit = async a => {
        a.preventDefault();
        const e = a => $("#" + a).value.trim(), o = e("k-e").toLowerCase();
        if (e("k-n").length < 3 || !/^\S+@\S+\.\S+$/.test(o)) return toast("Informe seu nome e um e-mail válido.", !0);
        if (e("k-s").length < 6) return toast("A senha precisa ter ao menos 6 caracteres.", !0);
        if (!$("#k-tr").checked) return toast("Aceite os termos para continuar.", !0);
        const t = a.target.querySelector("button[type=submit]");
        t.disabled = !0, FB.criando = !0;
        try {
            const a = (await FB.auth.createUserWithEmailAndPassword(o, $("#k-s").value)).user, t = {
                tipo: "contador",
                nome: e("k-n"),
                email: o,
                escritorio: e("k-o"),
                crc: e("k-c"),
                telefone: e("k-t"),
                cidade: e("k-ci"),
                revCodigo: revCodigo(a.uid),
                ativo: !0,
                criadoEm: (new Date).toISOString(),
                aceiteTermos: {
                    versao: "1.0",
                    em: (new Date).toISOString()
                }
            };
            await FB.db.doc(`users/${a.uid}`).set(t);
            try {
                FB.auth.languageCode = "pt-BR", await a.sendEmailVerification();
            } catch (a) {}
            FB.criando = !1, painelContador(a, t), toast("Acesso criado! Enviamos um e-mail de confirmação.");
        } catch (a) {
            FB.criando = !1, t.disabled = !1, toast(FB.erro(a), !0);
        }
    });
}

async function painelContador(a, e) {
    CT.user = a, CT.perfil = e, S.tenant = null, S.user = null, stopNet && stopNet(), 
    [ "sup-b", "sup-p", "av-mod", "av-fx", "ct-bar" ].forEach(a => {
        const e = document.getElementById(a);
        e && e.remove();
    });
    const o = String(a.email || "").toLowerCase();
    let t = [], s = [], i = [], n = [], r = 20;
    const d = async a => {
        try {
            return await a();
        } catch (a) {
            return console.warn("[contador]", a.code || a), null;
        }
    }, [l, c, p, m, u] = await Promise.all([ d(() => FB.db.collection("contadorConvites").where("email", "==", o).get()), d(() => FB.db.collection("contadorAcessos").where("uid", "==", a.uid).get()), d(() => FB.db.collection("revendaClientes").where("contadorUid", "==", a.uid).get()), d(() => FB.db.collection("revendaComissoes").where("contadorUid", "==", a.uid).get()), d(() => FB.db.doc("plataforma/revenda").get()) ]), v = a => a ? a.docs.map(a => ({
        id: a.id,
        ...a.data()
    })) : [];
    t = v(l).filter(a => "pendente" === a.status), s = v(c).sort((a, e) => (a.empresa || "").localeCompare(e.empresa || "")), 
    i = v(p), n = v(m).sort((a, e) => (e.em || "").localeCompare(a.em || "")), u && u.exists && null != u.data().pct && (r = +u.data().pct);
    const b = new URL(/nexumdp\.com\.br$/.test(location.hostname) ? "https://vendas.nexumdp.com.br/" : new URL("site.html", location.href).href);
    b.searchParams.set("rev", e.revCodigo || revCodigo(a.uid));
    const f = n.filter(a => "pago" !== a.status).reduce((a, e) => a + (+e.comissao || 0), 0), h = n.filter(a => "pago" === a.status).reduce((a, e) => a + (+e.comissao || 0), 0);
    $("#root").innerHTML = `<div class="ct-app"><header class="ct-top"><div class="ct-marca">${marcaPortal(!1, .5)}<span class="ct-tit">Painel do contador</span></div><span class="sp"></span><span class="ct-who"><b>${esc(e.nome)}</b>${e.escritorio ? `<small>${esc(e.escritorio)}</small>` : ""}</span><button class="btn ghost sm" id="ct-sair">Sair</button></header>\n    <main class="ct-main">${a.emailVerified ? "" : `<section class="panel" style="border-color:var(--warn)"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:220px"><b>Confirme seu e-mail</b><div class="hint">Enviamos um link para ${esc(o)}. A confirmação protege os dados das empresas e é necessária para aceitar convites.</div></div><button class="btn sec sm" id="ct-rev">Reenviar e-mail</button><button class="btn sm" id="ct-ja">Já confirmei</button></div></section>`}\n      <div class="tabs"><button data-ct="emp" class="${"emp" === CT.aba ? "on" : ""}">Empresas (${s.length})</button><button data-ct="rev" class="${"rev" === CT.aba ? "on" : ""}">Revenda e comissões</button><button data-ct="dados" class="${"dados" === CT.aba ? "on" : ""}">Meus dados</button></div>\n      <div id="ct-b"></div></main></div>`;
    const g = $("#ct-b");
    "emp" === CT.aba ? g.innerHTML = `${t.length ? `<section class="panel" style="border-color:var(--pri)"><h2 style="margin-bottom:8px">Convites para você</h2><ul class="list">${t.map(a => `<li><div class="t"><div><b>${esc(a.empresa || a.tid)}</b></div><div>Convidado por ${esc(a.porNome || "")} em ${fd(String(a.em || "").slice(0, 10))}</div></div><button class="btn ghost sm" data-cr="${a.id}">Recusar</button><button class="btn sm" data-ca="${a.id}">Aceitar</button></li>`).join("")}</ul></section>` : ""}\n    <section class="panel"><h2 style="margin-bottom:8px">Empresas que você atende</h2>${s.length ? `<div class="ct-grid">${s.map(a => `<div class="ct-emp"><span class="ct-av">${esc((a.empresa || a.tid).slice(0, 2).toUpperCase())}</span><div style="flex:1;min-width:0"><b>${esc(a.empresa || a.tid)}</b><div class="hint">Código ${esc(a.tid)} · desde ${fd(String(a.desde || "").slice(0, 10))}</div></div><button class="btn sm" data-ce="${a.tid}">Entrar</button></div>`).join("")}</div>` : '<p class="hint" style="margin:0">Peça para o RH da empresa abrir <b>Configurações &gt; Contabilidade</b> no NEXUM RH e convidar o seu e-mail. O convite aparece aqui.</p>'}<p class="hint" style="margin:10px 0 0">O acesso é somente leitura: você vê colaboradores, ponto, folha, férias, admissões e desligamentos, e baixa relatórios e o pacote do contador.</p></section>` : "rev" === CT.aba ? g.innerHTML = `<section class="panel"><h2 style="margin-bottom:6px">Seu link de revenda</h2><p class="hint" style="margin-top:0">Indique o NEXUM RH para os seus clientes. Cada empresa que contratar pelo seu link rende <b>${String(r).replace(".", ",")}%</b> do valor pago, enquanto ela continuar cliente.</p>\n      <div class="row" style="gap:8px;flex-wrap:wrap"><input class="inp" id="ct-lk" readonly value="${esc(b.href)}" style="flex:1;min-width:240px"><button class="btn sec" id="ct-cp">Copiar</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Conheça o NEXUM RH: ponto pelo celular, folha, férias, admissão digital e portal do colaborador. Contrate por aqui: ${b.href}`)}">WhatsApp</a></div>\n      <p class="hint" style="margin:8px 0 0">Seu código: <b>${esc(e.revCodigo || revCodigo(a.uid))}</b> (o cliente também pode digitar no site).</p></section>\n    <div class="kpis" style="margin-bottom:14px"><div class="kpi"><b>${i.length}</b><span>clientes pelo seu link</span></div><div class="kpi"><b>${brl(f)}</b><span>comissão a receber</span></div><div class="kpi"><b>${brl(h)}</b><span>já recebido</span></div></div>\n    <section class="panel"><h2 style="margin-bottom:8px">Clientes</h2>${i.length ? `<ul class="list">${i.map(a => `<li><div class="t"><div><b>${esc(a.empresa || "")}</b> · ${esc(a.plano || "")}</div><div>Cliente desde ${fd(String(a.desde || "").slice(0, 10))}</div></div></li>`).join("")}</ul>` : '<p class="hint" style="margin:0">Quando uma empresa contratar pelo seu link e o pagamento for confirmado, ela aparece aqui.</p>'}</section>\n    <section class="panel"><h2 style="margin-bottom:8px">Comissões</h2>${n.length ? `<div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Empresa</th><th class="n">Pago pelo cliente</th><th class="n">Comissão</th><th>Situação</th></tr></thead><tbody>${n.map(a => `<tr><td>${fd(String(a.em || "").slice(0, 10))}</td><td>${esc(a.empresa || "")}</td><td class="n">${brl(+a.valor || 0)}</td><td class="n"><b>${brl(+a.comissao || 0)}</b></td><td>${"pago" === a.status ? `<span class="pill ok">Paga em ${fd(String(a.pagoEm || "").slice(0, 10))}</span>` : '<span class="pill warn">A receber</span>'}</td></tr>`).join("")}</tbody></table></div>` : '<p class="hint" style="margin:0">Nenhuma comissão ainda.</p>'}\n      <p class="hint" style="margin:10px 0 0">As comissões são pagas por PIX. Confira a sua chave em "Meus dados".</p></section>` : (g.innerHTML = `<section class="panel"><div class="grid"><div class="fld"><label for="cd-n">Nome</label><input class="inp" id="cd-n" value="${esc(e.nome || "")}"></div><div class="fld"><label for="cd-o">Escritório</label><input class="inp" id="cd-o" value="${esc(e.escritorio || "")}"></div>\n      <div class="fld"><label for="cd-c">CRC</label><input class="inp" id="cd-c" value="${esc(e.crc || "")}"></div><div class="fld"><label for="cd-t">WhatsApp</label><input class="inp" id="cd-t" data-mask="tel" value="${esc(e.telefone || "")}"></div>\n      <div class="fld"><label for="cd-ci">Cidade/UF</label><input class="inp" id="cd-ci" value="${esc(e.cidade || "")}"></div><div class="fld"><label for="cd-p">Chave PIX para receber comissões</label><input class="inp" id="cd-p" value="${esc(e.pix || "")}"></div></div>\n      <div class="row end"><button class="btn sec" id="cd-pw">Trocar senha</button><button class="btn" id="cd-ok">Salvar</button></div></section>`, 
    masks(g), $("#cd-ok").onclick = async () => {
        const o = {
            nome: $("#cd-n").value.trim() || e.nome,
            escritorio: $("#cd-o").value.trim(),
            crc: $("#cd-c").value.trim(),
            telefone: $("#cd-t").value.trim(),
            cidade: $("#cd-ci").value.trim(),
            pix: $("#cd-p").value.trim().slice(0, 160)
        };
        try {
            await FB.db.doc(`users/${a.uid}`).update(o), Object.assign(e, o), toast("Dados salvos.");
        } catch (a) {
            FB.falhou(a);
        }
    }, $("#cd-pw").onclick = async () => {
        try {
            await FB.auth.sendPasswordResetEmail(o), toast(`Enviamos o link para trocar a senha em ${o}.`);
        } catch (a) {
            toast(FB.erro(a), !0);
        }
    }), $$("[data-ct]").forEach(o => o.onclick = () => {
        CT.aba = o.dataset.ct, painelContador(a, e);
    }), $("#ct-sair").onclick = () => {
        CT.user = null, FB.auth.signOut(), renderAuth();
    };
    const x = $("#ct-rev");
    x && (x.onclick = async () => {
        try {
            await a.sendEmailVerification(), toast("E-mail reenviado. Confira também a caixa de spam.");
        } catch (a) {
            toast(FB.erro(a), !0);
        }
    });
    const y = $("#ct-ja");
    y && (y.onclick = async () => {
        await a.reload();
        const o = FB.auth.currentUser;
        if (!o.emailVerified) return toast("Ainda não recebemos a confirmação. Clique no link do e-mail.", !0);
        await o.getIdToken(!0), painelContador(o, e);
    });
    const A = $("#ct-cp");
    A && (A.onclick = () => {
        navigator.clipboard && navigator.clipboard.writeText($("#ct-lk").value), toast("Link copiado.");
    }), $$("[data-ca]").forEach(s => s.onclick = async () => {
        if (!a.emailVerified) return toast('Confirme seu e-mail antes de aceitar (botão "Já confirmei" depois de clicar no link).', !0);
        const i = t.find(a => a.id === s.dataset.ca);
        s.disabled = !0;
        try {
            const t = FB.db.batch(), s = (new Date).toISOString();
            t.update(FB.db.doc(`contadorConvites/${i.id}`), {
                status: "aceito",
                uid: a.uid,
                aceitoEm: s
            }), t.set(FB.db.doc(`contadorAcessos/${i.tid}_${a.uid}`), {
                tid: i.tid,
                uid: a.uid,
                empresa: i.empresa || "",
                email: o,
                nome: e.nome,
                escritorio: e.escritorio || "",
                desde: s
            }), await t.commit(), toast(`Pronto! Você agora atende ${i.empresa || i.tid}.`), 
            painelContador(a, e);
        } catch (a) {
            s.disabled = !1, FB.falhou(a);
        }
    }), $$("[data-cr]").forEach(o => o.onclick = async () => {
        const s = t.find(a => a.id === o.dataset.cr);
        try {
            await FB.db.doc(`contadorConvites/${s.id}`).update({
                status: "recusado",
                aceitoEm: (new Date).toISOString()
            }), painelContador(a, e);
        } catch (a) {
            FB.falhou(a);
        }
    }), $$("[data-ce]").forEach(a => a.onclick = () => entrarComoContador(a.dataset.ce, s.find(e => e.tid === a.dataset.ce)));
}
