function diasComissao(a) {
    const [e, o] = a.split("-").map(Number), t = new Date(e, o, 0).getDate();
    let s = 0, i = 0;
    for (let a = 1; a <= t; a++) {
        const t = new Date(e, o - 1, a);
        0 === t.getDay() || feriado(iso(t), S.data.config) ? i++ : s++;
    }
    return {
        uteis: s,
        desc: i
    };
}

const calcComissao = (a, e, o) => {
    const t = r2(num(a) * num(e) / 100), {uteis: s, desc: i} = diasComissao(o);
    return {
        comissao: t,
        dsr: s ? r2(t / s * i) : 0
    };
};

function vComis(a, e = S.comisComp || iso(hoje()).slice(0, 7)) {
    S.comisComp = e;
    const o = podeEditar(), {uteis: t, desc: s} = diasComissao(e), i = num(S.data.config.comissaoPadrao), n = ativos().filter(a => "pj" !== a.tipo && (num(a.comissaoPerc) > 0 || /vend|consult|atend/i.test(a.cargo || "") || S.data.comissoes.some(o => o.colabId === a.id && o.comp === e))).sort((a, e) => a.nome.localeCompare(e.nome)), r = a => S.data.comissoes.find(o => o.colabId === a && o.comp === e), d = S.data.folhas.find(a => !a.tipo && a.comp === e);
    a.innerHTML = `<div class="row" style="margin-bottom:14px"><input class="inp" type="month" id="cm-c" value="${e}" style="width:auto" aria-label="Mês"><span class="hint">${t} dias úteis · ${s} domingos e feriados</span><span class="sp"></span>${o ? '<button class="btn sec" id="cm-csv">Importar vendas (CSV)</button><button class="btn sec" id="cm-pd">% padrão</button><button class="btn" id="cm-f">Lançar na folha</button>' : ""}</div>\n    ${n.length ? `<div class="tbl-wrap"><table><thead><tr><th>Vendedor</th><th class="n">% comissão</th><th class="n">Vendas no mês</th><th class="n">Comissão</th><th class="n">DSR sobre comissão</th><th class="n">Total</th><th></th></tr></thead><tbody>\n    ${n.map(a => {
        const t = r(a.id) || {}, s = null != t.perc ? t.perc : num(a.comissaoPerc) || i, n = calcComissao(t.vendas || 0, s, e);
        return `<tr><td><b>${esc(a.nome)}</b><div class="hint">${esc(a.cargo || "")}</div></td><td class="n"><input class="inp" style="width:80px;text-align:right" type="number" step="0.1" min="0" data-cp="${a.id}" value="${s}" ${o && !t.lancado ? "" : "disabled"}></td>\n        <td class="n"><input class="inp" style="width:130px;text-align:right" type="number" step="0.01" min="0" data-cv="${a.id}" value="${t.vendas || ""}" placeholder="0,00" ${o && !t.lancado ? "" : "disabled"}></td><td class="n">${brl(n.comissao)}</td><td class="n">${brl(n.dsr)}</td><td class="n"><b>${brl(n.comissao + n.dsr)}</b></td><td>${t.lancado ? '<span class="pill ok">Na folha</span>' : ""}</td></tr>`;
    }).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Nenhum vendedor encontrado</b>Aparecem aqui os cargos de venda e quem tiver % de comissão definido.</div>'}\n    <p class="note">DSR sobre comissões = comissão ÷ dias úteis × domingos e feriados do mês (Lei 605/1949, art. 7º; Súmula 27 do TST). O vendedor acompanha os valores no portal, em Metas. "Lançar na folha" soma comissão e DSR aos adicionais da folha do mês, que entram na base de INSS, IRRF e FGTS. ${d ? "" : `Gere a folha de ${mesNome(e)} antes de lançar.`}</p>`, 
    $("#cm-c", a).onchange = e => vComis(a, e.target.value);
    const l = (o, t, s) => {
        let n = r(o);
        n || (n = {
            id: uid(),
            colabId: o,
            comp: e,
            vendas: 0,
            perc: num(colabById(o).comissaoPerc) || i
        }, S.data.comissoes.push(n)), n[t] = num(s), Object.assign(n, calcComissao(n.vendas, n.perc, e)), 
        n.em = (new Date).toISOString(), save("comissoes"), vComis(a, e);
    };
    $$("[data-cv]", a).forEach(a => a.onchange = () => l(a.dataset.cv, "vendas", a.value)), 
    $$("[data-cp]", a).forEach(a => a.onchange = () => l(a.dataset.cp, "perc", a.value)), 
    o && ($("#cm-pd", a).onclick = async () => {
        const o = await nxPrompt("Comissão padrão (%) para quem não tem percentual próprio:", i || "");
        null != o && (S.data.config.comissaoPadrao = num(o), save("config"), vComis(a, e));
    }, $("#cm-csv", a).onclick = () => {
        const o = document.createElement("input");
        o.type = "file", o.accept = ".csv,text/csv,text/plain", o.onchange = async () => {
            const t = await o.files[0].text();
            let s = 0, n = [];
            t.split(/\r?\n/).forEach(a => {
                const o = a.split(/[;\t,](?=[^;\t,]*$)/);
                if (o.length < 2) return;
                const t = o[0].trim(), d = num(o[1].replace(/[R$\s.]/g, "").replace(",", "."));
                if (!d && 0 !== d) return;
                const l = t.replace(/\D/g, ""), c = ativos().find(a => 11 === l.length ? (a.cpf || "").replace(/\D/g, "") === l : a.nome.toLowerCase() === t.toLowerCase());
                if (!c) return void (t && !/vendedor|nome|cpf/i.test(t) && n.push(t));
                let p = r(c.id);
                p && p.lancado || (p || (p = {
                    id: uid(),
                    colabId: c.id,
                    comp: e,
                    perc: num(c.comissaoPerc) || i
                }, S.data.comissoes.push(p)), p.vendas = d, Object.assign(p, calcComissao(d, p.perc, e)), 
                p.em = (new Date).toISOString(), s++);
            }), save("comissoes"), vComis(a, e), toast(`${s} vendedor(es) importado(s).${n.length ? " Não encontrados: " + n.slice(0, 4).join(", ") : ""}`, !!n.length);
        }, o.click();
    }, $("#cm-f", a).onclick = () => {
        if (!d) return toast(`Gere a folha de ${mesNome(e)} em Holerite primeiro.`, !0);
        if (d.fechada) return toast("Esta folha já está fechada.", !0);
        const o = S.data.comissoes.filter(a => a.comp === e && !a.lancado && (a.comissao || 0) > 0);
        if (!o.length) return toast("Nada novo para lançar.", !0);
        let t = 0;
        o.forEach(a => {
            const e = d.itens.find(e => e.colabId === a.colabId);
            if (!e) return;
            const o = r2(a.comissao + a.dsr);
            e.adic = r2(num(e.adic) + o), a.lancado = !0, t += o;
        }), save("folhas"), save("comissoes"), audit(`Lançou comissões de ${mesNome(e)} na folha`), 
        toast(`${brl(t)} em comissões e DSR lançados na folha.`), vComis(a, e);
    });
}

const treinosDe = a => (S.data.config.treinamentos || []).filter(e => !e.cargos || e.cargos.split(",").some(e => e.trim() && (a.cargo || "").toLowerCase().includes(e.trim().toLowerCase()))), treinoFeito = (a, e) => S.data.assin.find(o => o.colabId === a && "treinamento" === o.tipo && o.ref === e), prazoTreino = (a, e) => a.prazoDias ? iso(addD(pd([ e.admissao, a.criado ].filter(Boolean).sort().pop()), +a.prazoDias)) : "";

function vTrein(a) {
    const e = S.data.config.treinamentos || [], o = podeEditar() && can("admin", "rh");
    a.innerHTML = `<div class="row" style="margin-bottom:14px"><span class="hint">Cadastre os treinamentos (por exemplo, os cursos do ELEVARE). O funcionário abre pelo portal e confirma a conclusão.</span><span class="sp"></span>${o ? '<button class="btn" id="tr-n">Novo treinamento</button>' : ""}</div>\n    ${e.length ? e.map(a => {
        const e = ativos().filter(e => treinosDe(e).includes(a)), t = e.filter(e => treinoFeito(e.id, a.id)), s = e.filter(e => !treinoFeito(e.id, a.id)), i = s.filter(e => prazoTreino(a, e) && prazoTreino(a, e) < iso(hoje()));
        return `<section class="panel"><div class="panel-head"><h2>${esc(a.titulo)} ${a.obrigatorio ? '<span class="pill warn">Obrigatório</span>' : ""}</h2><b>${t.length}/${e.length}</b></div>\n        <div class="bar"><i class="${e.length && t.length === e.length ? "done" : ""}" style="width:${e.length ? Math.round(t.length / e.length * 100) : 0}%"></i></div>\n        <p class="hint">${a.cargos ? `Cargos: ${esc(a.cargos)} · ` : "Todos os funcionários · "}${a.prazoDias ? `prazo de ${a.prazoDias} dias` : "sem prazo"}${a.link ? ` · <a href="${esc(a.link)}" target="_blank" rel="noopener">abrir link</a>` : ""}</p>\n        ${s.length ? `<p class="hint" style="margin:0">Pendentes: ${s.map(a => `${esc(a.nome.split(" ")[0])}${i.includes(a) ? ' <span class="pill bad">atrasado</span>' : ""}`).join(", ")}</p>` : ""}\n        ${o ? `<div class="row" style="margin-top:10px">${s.length ? `<button class="btn sec sm" data-tl="${a.id}">Lembrar pendentes pelo chat</button>` : ""}<span class="sp"></span><button class="btn ghost sm" data-tx="${a.id}" style="color:var(--bad)">Excluir</button></div>` : ""}</section>`;
    }).join("") : '<div class="panel empty"><b>Nenhum treinamento cadastrado</b>Cadastre treinamentos obrigatórios, como atendimento, segurança e LGPD.</div>'}`, 
    o && ($("#tr-n", a).onclick = () => modal("Novo treinamento", '<div class="grid"><div class="fld full"><label for="tn-t">Título</label><input class="inp" id="tn-t"></div><div class="fld full"><label for="tn-l">Link do curso (ELEVARE, YouTube, PDF…)</label><input class="inp" id="tn-l" placeholder="https://"></div>\n      <div class="fld full"><label for="tn-d">Descrição</label><textarea class="inp" id="tn-d"></textarea></div><div class="fld"><label for="tn-c">Só para os cargos (opcional)</label><input class="inp" id="tn-c" placeholder="Ex.: vendedor, caixa"></div><div class="fld"><label for="tn-p">Prazo (dias)</label><input class="inp" type="number" min="0" id="tn-p" value="15"></div>\n      <label class="row hint full"><input type="checkbox" id="tn-o" checked> Obrigatório</label></div>', {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="tn-ok">Salvar</button>',
        onMount: e => $("#tn-ok", e).onclick = () => {
            const o = $("#tn-t", e).value.trim(), t = $("#tn-l", e).value.trim();
            return o ? t && !/^https?:\/\//.test(t) ? toast("O link deve começar com https://", !0) : (S.data.config.treinamentos = [ ...S.data.config.treinamentos || [], {
                id: uid(),
                titulo: o,
                link: t,
                desc: $("#tn-d", e).value.trim(),
                cargos: $("#tn-c", e).value.trim(),
                prazoDias: parseInt($("#tn-p", e).value) || 0,
                obrigatorio: $("#tn-o", e).checked,
                criado: iso(hoje())
            } ], save("config"), audit(`Criou o treinamento ${o}`), closeModal(), void vTrein(a)) : toast("Informe o título.", !0);
        }
    }), $$("[data-tx]", a).forEach(e => e.onclick = () => confirmar("Excluir este treinamento?", () => {
        S.data.config.treinamentos = (S.data.config.treinamentos || []).filter(a => a.id !== e.dataset.tx), 
        save("config"), vTrein(a);
    }, "Excluir", !0)), $$("[data-tl]", a).forEach(a => a.onclick = () => {
        const o = e.find(e => e.id === a.dataset.tl), t = ativos().filter(a => a.portal && treinosDe(a).includes(o) && !treinoFeito(a.id, o.id));
        t.forEach(a => S.data.chat.push({
            id: uid(),
            colabId: a.id,
            de: "rh",
            texto: `Olá, ${a.nome.split(" ")[0]}! O treinamento "${o.titulo}" está pendente. Ele fica no portal, em Treinamentos.`,
            em: (new Date).toISOString(),
            por: S.user.nome,
            lido: !1
        })), save("chat"), toast(`Lembrete enviado para ${t.length} pessoa(s).`);
    }));
}

const CRIT_AV = [ "Assiduidade e pontualidade", "Qualidade do trabalho", "Atendimento ao cliente", "Trabalho em equipe", "Cumprimento das normas", "Iniciativa e aprendizado" ];

function avaliarExperiencia(a, e, o) {
    const t = pd(a.admissao), s = iso(addD(t, 44)), i = iso(addD(t, 89));
    modal(`Avaliação da experiência · ${a.nome}`, `<p class="hint" style="margin-top:0">${a.cargo || ""} · admissão ${fd(a.admissao)} · 1º período até ${fd(s)} · fim da experiência ${fd(i)}</p>\n    <div class="tbl-wrap"><table><thead><tr><th>Critério</th>${[ 1, 2, 3, 4, 5 ].map(a => `<th class="n">${a}</th>`).join("")}</tr></thead><tbody>${CRIT_AV.map((a, e) => `<tr><td>${a}</td>${[ 1, 2, 3, 4, 5 ].map(o => `<td class="n"><input type="radio" name="av${e}" value="${o}" aria-label="${a}: ${o}" ${3 === o ? "checked" : ""}></td>`).join("")}</tr>`).join("")}</tbody></table></div>\n    <p class="hint">1 = muito abaixo · 3 = esperado · 5 = acima do esperado</p><div class="fld"><label for="av-o">Pontos fortes e o que melhorar</label><textarea class="inp" id="av-o"></textarea></div><div id="av-r" class="note"></div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="av-ok">Salvar avaliação</button>',
        onMount: t => {
            const n = () => CRIT_AV.map((a, e) => +($(`[name=av${e}]:checked`, t) || {}).value || 3), r = a => a >= 4 ? "efetivar" : a >= 3 ? "45" === e ? "prorrogar" : "efetivar com acompanhamento" : "encerrar", d = {
                efetivar: "Recomendação: efetivar. O contrato passa a prazo indeterminado ao fim da experiência.",
                prorrogar: `Recomendação: prorrogar a experiência até ${fd(i)} e acompanhar de perto. Use o "Termo de prorrogação" em Documentos.`,
                "efetivar com acompanhamento": "Recomendação: efetivar com plano de acompanhamento.",
                encerrar: `Recomendação: encerrar no término do contrato (${fd("45" === e ? s : i)}). Encerrando no prazo, não há aviso prévio nem a indenização do art. 479 da CLT.`
            }, l = () => {
                const a = n(), e = a.reduce((a, e) => a + e, 0) / a.length;
                $("#av-r", t).innerHTML = `Média <b>${e.toFixed(1)}</b>. ${d[r(e)]}`;
            };
            $$("input[type=radio]", t).forEach(a => a.onchange = l), l(), $("#av-ok", t).onclick = () => {
                const s = n(), i = r2(s.reduce((a, e) => a + e, 0) / s.length);
                S.data.avaliacoes.push({
                    id: uid(),
                    colabId: a.id,
                    fase: e,
                    notas: s,
                    media: i,
                    recomendacao: r(i),
                    obs: $("#av-o", t).value.trim(),
                    em: (new Date).toISOString(),
                    por: S.user.nome
                }), save("avaliacoes"), audit(`Avaliou a experiência de ${a.nome} (${e} dias)`), 
                closeModal(), toast(`Avaliação salva: ${r(i)}.`), o && o();
            };
        }
    });
}

function itensVencimento() {
    const a = iso(hoje()), e = [], o = (a, o, t, s, i) => e.push({
        c: a,
        tipo: o,
        data: t,
        txt: s,
        acao: i,
        d: diffD(hoje(), pd(t))
    });
    return ativos().forEach(e => {
        if ("experiencia" === e.tipo && e.admissao) {
            const a = iso(addD(pd(e.admissao), 44)), t = iso(addD(pd(e.admissao), 89)), s = S.data.avaliacoes.filter(a => a.colabId === e.id);
            a >= iso(addD(hoje(), -3)) && diffD(hoje(), pd(a)) <= 20 ? o(e, "Experiência (45 dias)", a, s.some(a => "45" === a.fase) ? `Avaliado: ${s.find(a => "45" === a.fase).recomendacao}` : "Decida: prorrogar, efetivar ou encerrar", s.some(a => "45" === a.fase) ? null : [ "aval", "45" ]) : t >= iso(addD(hoje(), -3)) && diffD(hoje(), pd(t)) <= 20 && o(e, "Fim da experiência (90 dias)", t, s.some(a => "90" === a.fase) ? `Avaliado: ${s.find(a => "90" === a.fase).recomendacao}` : "Após esta data, o contrato vira prazo indeterminado", s.some(a => "90" === a.fase) ? null : [ "aval", "90" ]);
        }
        const t = statusFerias(e);
        t.limite && t.saldo > 0 && diffD(hoje(), t.limite) <= 90 && o(e, "Férias", iso(t.limite), `${t.saldo} dias a conceder; depois do limite, o pagamento é em dobro (art. 137)`, [ "ferias" ]);
        const s = +S.data.config.asoMeses || 12;
        if ("pj" !== e.tipo) if (e.asoData) {
            const a = iso(addM(pd(e.asoData), s));
            diffD(hoje(), pd(a)) <= 30 && o(e, "Exame periódico (ASO)", a, `Último exame em ${fd(e.asoData)}`, [ "aso" ]);
        } else e.admissao && diffD(pd(e.admissao), hoje()) > 30 && o(e, "Exame periódico (ASO)", iso(addM(pd(e.admissao), s)), "Data do último exame não informada", [ "aso" ]);
        /moto|entreg|motorista/i.test(e.cargo || "") && (e.cnhValidade ? diffD(hoje(), pd(e.cnhValidade)) <= 45 && o(e, "CNH", e.cnhValidade, "Validade da habilitação", [ "cnh" ]) : o(e, "CNH", a, "Validade da CNH não informada", [ "cnh" ]));
    }), S.data.docs.filter(a => "pendente" === a.status && !1 !== a.requer && diffD(new Date(a.enviadoEm), hoje()) >= 7).forEach(a => {
        const e = colabById(a.colabId);
        e && "desligado" !== e.status && o(e, "Documento sem assinatura", iso(new Date(a.enviadoEm)), a.titulo, [ "lembrar", `O documento "${a.titulo}" aguarda a sua assinatura no portal.` ]);
    }), e.sort((a, e) => a.d - e.d);
}

function vVenc(a) {
    const e = itensVencimento(), o = podeEditar();
    a.innerHTML = `<div class="kpis" style="margin-bottom:16px"><div class="kpi"><b>${e.filter(a => a.d < 0).length}</b><span>vencidos</span></div><div class="kpi"><b>${e.filter(a => a.d >= 0 && a.d <= 7).length}</b><span>nos próximos 7 dias</span></div><div class="kpi"><b>${e.filter(a => a.d > 7).length}</b><span>mais adiante</span></div></div>\n    ${e.length ? `<div class="tbl-wrap"><table><thead><tr><th>Quando</th><th>Funcionário</th><th>O quê</th><th>Detalhe</th><th></th></tr></thead><tbody>${e.map(a => `<tr><td>${fd(a.data)}<div>${(a => a.d < 0 ? `<span class="pill bad">${"Documento sem assinatura" === a.tipo ? `há ${-a.d} dias` : `venceu há ${-a.d} dia${-1 === a.d ? "" : "s"}`}</span>` : 0 === a.d ? '<span class="pill bad">hoje</span>' : `<span class="pill ${a.d <= 7 ? "warn" : "mut"}">em ${a.d} dia${1 === a.d ? "" : "s"}</span>`)(a)}</div></td><td><b>${esc(a.c.nome)}</b><div class="hint">${esc(a.c.cargo || "")}</div></td><td>${a.tipo}</td><td>${esc(a.txt)}</td><td class="n">${(a => o && a.acao && {
        aval: `<button class="btn sm" data-va="${a.c.id}|${a.acao[1]}">Avaliar</button>`,
        ferias: '<button class="btn sec sm" data-vf>Programar</button>',
        aso: `<button class="btn sec sm" data-vd="${a.c.id}|asoData|Data do último exame (ASO)">Informar</button>`,
        cnh: `<button class="btn sec sm" data-vd="${a.c.id}|cnhValidade|Validade da CNH">Informar</button>`,
        lembrar: a.c.portal ? `<button class="btn sec sm" data-vl="${a.c.id}" data-msg="${esc(a.acao[1])}">Lembrar</button>` : ""
    }[a.acao[0]] || "")(a)}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Nada vencendo</b>Experiência, férias, exames, CNH, treinamentos e documentos estão em dia.</div>'}\n    <p class="note">Exame periódico a cada ${+S.data.config.asoMeses || 12} meses (ajuste conforme o PCMSO da empresa, NR-7) <button class="btn ghost sm" id="vc-aso">alterar</button>. Avaliações da experiência ficam no histórico do funcionário.</p>`, 
    $$("[data-va]", a).forEach(e => e.onclick = () => {
        const [o, t] = e.dataset.va.split("|");
        avaliarExperiencia(colabById(o), t, () => vVenc(a));
    }), $$("[data-vf]", a).forEach(a => a.onclick = () => go("ferias")), $$("[data-vd]", a).forEach(e => e.onclick = () => {
        const [o, t, s] = e.dataset.vd.split("|"), i = colabById(o);
        modal(s, `<div class="fld"><label for="vd-d">${s}</label><input class="inp" type="date" id="vd-d" value="${i[t] || ""}"></div>`, {
            size: "sm",
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="vd-ok">Salvar</button>',
            onMount: e => $("#vd-ok", e).onclick = () => {
                const o = $("#vd-d", e).value;
                if (!o) return toast("Informe a data.", !0);
                i[t] = o, save("colab"), audit(`Atualizou ${s.toLowerCase()} de ${i.nome}`), closeModal(), 
                vVenc(a);
            }
        });
    }), $$("[data-vl]", a).forEach(a => a.onclick = () => {
        const e = colabById(a.dataset.vl);
        S.data.chat.push({
            id: uid(),
            colabId: e.id,
            de: "rh",
            texto: `Olá, ${e.nome.split(" ")[0]}! ${a.dataset.msg}`,
            em: (new Date).toISOString(),
            por: S.user.nome,
            lido: !1
        }), save("chat"), toast("Lembrete enviado pelo chat."), a.disabled = !0;
    });
    const t = $("#vc-aso", a);
    t && (t.onclick = async () => {
        const e = await nxPrompt("Periodicidade do exame periódico, em meses (conforme o PCMSO):", +S.data.config.asoMeses || 12);
        null != e && (S.data.config.asoMeses = Math.max(1, parseInt(e) || 12), save("config"), 
        vVenc(a));
    });
}

function indicadoresLoja() {
    const a = S.data.config, e = [ ...a.lojas || [], {
        id: "",
        nome: "Sem loja definida"
    } ], o = addM(hoje(), -1), t = iso(o).slice(0, 7), s = iso(addM(hoje(), -12)), i = 1.289952 + ("normal" === (a.regime || a.regimeTrib || "simples") ? .3320432 : 0);
    return e.map(a => {
        const e = ativos().filter(e => (e.loja || "") === a.id && "pj" !== e.tipo), o = S.data.colab.filter(e => (e.loja || "") === a.id && "desligado" === e.status && (e.desligamento || "") >= s);
        let n = 0, r = 0, d = 0;
        e.forEach(a => {
            try {
                const e = pontoDoMes(a, t);
                n += (e.he50 || 0) + (e.he100 || 0), r += e.faltas || 0, d += e.atraso || 0;
            } catch (a) {}
        });
        const l = e.reduce((a, e) => a + num(e.salario), 0), c = (e.length + (e.length + o.length)) / 2;
        return {
            l: a,
            n: e.length,
            sal: l,
            custo: r2(l * i),
            he: n,
            faltas: r,
            atraso: d,
            turnover: c ? Math.round(o.length / c * 100) : 0,
            desl: o.length,
            comp: t
        };
    }).filter(a => a.n || a.desl);
}

function painelLojas(a) {
    const e = indicadoresLoja();
    e.length && a.insertAdjacentHTML("afterbegin", `<section class="panel"><h2>Indicadores por loja</h2><div class="tbl-wrap"><table><thead><tr><th>Loja</th><th class="n">Ativos</th><th class="n">Salários</th><th class="n">Custo estimado/mês</th><th class="n">Horas extras (${mesNome(e[0].comp)})</th><th class="n">Faltas</th><th class="n">Atrasos</th><th class="n">Turnover 12 meses</th></tr></thead><tbody>\n    ${e.map(a => `<tr><td><b>${esc(a.l.nome)}</b></td><td class="n">${a.n}</td><td class="n">${brl(a.sal)}</td><td class="n">${brl(a.custo)}</td><td class="n">${hm(a.he)}</td><td class="n">${a.faltas}</td><td class="n">${hm(a.atraso)}</td><td class="n">${a.turnover}%${a.desl ? ` <span class="hint">(${a.desl} saída${a.desl > 1 ? "s" : ""})</span>` : ""}</td></tr>`).join("")}</tbody></table></div>\n    <p class="note">Custo estimado = salários + FGTS + provisão de férias, 1/3 e 13º${"normal" === (S.data.config.regime || S.data.config.regimeTrib) ? " + INSS patronal, RAT e terceiros" : " (no Simples Nacional, o INSS patronal está no DAS)"}. Turnover = saídas nos últimos 12 meses ÷ média de funcionários.</p></section>`);
}

const fdtR = a => new Date(a).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
}), CAT_DEN = {
    assedio_moral: "Assédio moral",
    assedio_sexual: "Assédio sexual",
    discriminacao: "Discriminação",
    fraude: "Fraude ou desvio",
    seguranca: "Segurança no trabalho",
    conduta: "Conduta inadequada",
    outro: "Outro"
}, msgsRelatoRH = a => a.mensagens && a.mensagens.length ? a.mensagens : [ {
    de: "anon",
    t: a.texto,
    em: a.em
}, ...a.resposta ? [ {
    de: "rh",
    t: a.resposta,
    em: a.respostaEm || a.em
} ] : [] ], relatoNaoLido = a => {
    const e = msgsRelatoRH(a), o = e[e.length - 1];
    return o && "anon" === o.de && (!a.lidoRh || o.em > a.lidoRh);
};

function vEtica(a) {
    if (!can("admin", "rh")) return void (a.innerHTML = '<div class="panel empty"><b>Acesso restrito</b>Só o administrador e o RH veem o canal de ética.</div>');
    const e = (S.data.denuncias || []).slice().sort((a, e) => (e.atualizadoEm || e.em).localeCompare(a.atualizadoEm || a.em)), o = {
        recebida: [ "warn", "Nova" ],
        "em análise": [ "mut", "Em análise" ],
        concluida: [ "ok", "Concluída" ]
    };
    a.innerHTML = '<p class="hint" style="margin-top:0">Conversas anônimas abertas pelo portal. O sistema não guarda quem escreveu. Gerentes de loja não têm acesso a esta área.</p>\n    ' + (e.length ? `<section class="panel"><ul class="list">${e.map(a => {
        const e = msgsRelatoRH(a), t = e[e.length - 1], s = relatoNaoLido(a);
        return `<li class="link" data-dn="${a.id}"><div class="t"><div>${s ? "<b>● </b>" : ""}<b>${CAT_DEN[a.categoria] || "Relato"}</b> · ${esc(a.id)}</div><div>${"rh" === t.de ? "Você: " : ""}${esc(String(t.t).slice(0, 110))}${String(t.t).length > 110 ? "…" : ""}</div></div><span class="pill ${(o[a.status] || o.recebida)[0]}">${(o[a.status] || o.recebida)[1]}</span></li>`;
    }).join("")}</ul></section>` : '<div class="panel empty"><b>Nenhuma conversa</b>O canal fica no portal do colaborador, em Canal de ética.</div>'), 
    $$("[data-dn]", a).forEach(e => e.onclick = () => chatEticaRH(e.dataset.dn, a));
}

function chatEticaRH(a, e) {
    const o = S.data.denuncias.find(e => e.id === a);
    if (!o) return;
    o.lidoRh = (new Date).toISOString(), save("denuncias");
    const t = msgsRelatoRH(o);
    modal(`${CAT_DEN[o.categoria] || "Relato"} · ${o.id}`, `<div class="row" style="margin-bottom:10px"><label class="hint" for="dn-s">Situação</label><select class="inp" id="dn-s" style="width:auto">${opts([ [ "recebida", "Nova" ], [ "em análise", "Em análise" ], [ "concluida", "Concluída" ] ], o.status)}</select>${o.quando || o.onde || o.envolvidos ? `<span class="hint">${esc([ o.quando && "Quando: " + o.quando, o.onde && "Onde: " + o.onde, o.envolvidos && "Envolvidos: " + o.envolvidos ].filter(Boolean).join(" · "))}</span>` : ""}</div>\n    <div class="msgs" id="dn-m" style="max-height:48vh;overflow-y:auto">${t.map(a => `<div class="msg ${"rh" === a.de ? "eu" : ""}" style="white-space:pre-wrap">${esc(a.t)}<small>${"rh" === a.de ? "RH" : "Anônimo"} · ${new Date(a.em).toLocaleDateString("pt-BR")}</small></div>`).join("")}</div>\n    ${o.anexo ? `<p><a href="${o.anexo.data}" download="${esc(o.anexo.nome || "anexo")}">Baixar anexo</a></p>` : ""}<div class="row" style="flex-wrap:nowrap;margin-top:10px"><textarea class="inp" id="dn-t" rows="2" style="min-height:44px;resize:none" placeholder="Responder (a pessoa vê pelo protocolo)"></textarea><button class="btn" id="dn-e">Enviar</button></div>`, {
        size: "lg",
        onMount: t => {
            const s = $("#dn-m", t);
            s.scrollTop = s.scrollHeight, $("#dn-s", t).onchange = a => {
                o.status = a.target.value, save("denuncias"), audit(`Canal de ética ${o.id}: situação ${o.status}`);
            }, $("#dn-e", t).onclick = () => {
                const s = $("#dn-t", t).value.trim();
                if (!s) return;
                const i = (new Date).toISOString();
                o.mensagens = [ ...msgsRelatoRH(o), {
                    de: "rh",
                    t: s,
                    em: i
                } ], o.atualizadoEm = i, o.lidoRh = i, "recebida" === o.status && (o.status = "em análise"), 
                save("denuncias"), audit(`Respondeu no canal de ética ${o.id}`), closeModal(), chatEticaRH(a, e), 
                vEtica(e);
            };
        }
    });
}

function dadosInforme(a, e) {
    const o = {
        trib: 0,
        inss: 0,
        irrf: 0,
        isento: 0,
        d13: 0,
        inss13: 0,
        irrf13: 0,
        meses: 0
    };
    S.data.folhas.filter(a => !a.tipo && (a.comp || "").startsWith(e + "-") && a.fechada).forEach(e => {
        const t = e.itens.find(e => e.colabId === a.id);
        if (!t) return;
        const s = folhaItem(t);
        o.trib += s.base, o.inss += s.inss, o.irrf += s.irrf, o.meses++;
    }), S.data.ferias.filter(o => o.colabId === a.id && (o.inicio || "").startsWith(e + "-") && o.calc).forEach(a => {
        const e = a.calc;
        o.trib += num(e.v) + num(e.terco), o.inss += num(e.inss), o.irrf += num(e.irrf), 
        o.isento += num(e.ab) + num(e.abT);
    });
    const t = S.data.folhas.find(a => "13" === a.tipo && a.ano === +e);
    if (t && t.p2) {
        const t = calc13(a, +e);
        t && (o.d13 = t.total, o.inss13 = t.inss, o.irrf13 = t.irrf);
    }
    return Object.keys(o).forEach(a => o[a] = r2(o[a])), o;
}

function docInforme(a, e) {
    const o = S.data.config.empresa || {}, t = dadosInforme(a, e), s = (a, e, o) => `<tr><td style="width:36px">${a}</td><td>${e}</td><td class="n">${brl(o)}</td></tr>`;
    return `<h2>Comprovante de rendimentos pagos e de imposto sobre a renda retido na fonte</h2><p style="text-align:center;margin-top:-10px;font-family:Arial,sans-serif;font-size:12px">Ano-calendário ${e}</p>\n    <h3>1. Fonte pagadora</h3><table><tr><th>CNPJ</th><td>${esc(o.cnpj || "—")}</td></tr><tr><th>Nome empresarial</th><td>${esc(o.nome || S.tenant.nome)}</td></tr></table>\n    <h3>2. Pessoa física beneficiária dos rendimentos</h3><table><tr><th>CPF</th><td>${esc(a.cpf || "—")}</td></tr><tr><th>Nome completo</th><td>${esc(a.nome)}</td></tr><tr><th>Natureza do rendimento</th><td>Rendimentos do trabalho assalariado</td></tr></table>\n    <h3>3. Rendimentos tributáveis, deduções e imposto retido na fonte</h3><table>${s("01", "Total dos rendimentos (inclusive férias)", t.trib)}${s("02", "Contribuição previdenciária oficial", t.inss)}${s("03", "Contribuição a entidade de previdência complementar", 0)}${s("04", "Pensão alimentícia", 0)}${s("05", "Imposto sobre a renda retido na fonte", t.irrf)}</table>\n    <h3>4. Rendimentos isentos e não tributáveis</h3><table>${s("01", "Abono pecuniário de férias e respectivo 1/3", t.isento)}</table>\n    <h3>5. Rendimentos sujeitos à tributação exclusiva</h3><table>${s("01", "Décimo terceiro salário", t.d13)}${s("02", "Imposto sobre a renda retido na fonte sobre o 13º salário", t.irrf13)}</table>\n    <h3>7. Informações complementares</h3><p>Contribuição previdenciária oficial sobre o 13º salário: ${brl(t.inss13)}. Rendimentos apurados a partir de ${t.meses} folha(s) mensal(is) fechada(s) no ano${a.dependentes ? `; dependentes informados para o IR: ${a.dependentes}` : ""}.</p>\n    <h3>8. Responsável pelas informações</h3><p>${esc(o.responsavel || o.nome || "")} · ${(new Date).toLocaleDateString("pt-BR")}</p><div class="ass"><div>${esc(o.responsavel || "Responsável")}<br><small>Assinatura</small></div></div>\n    <p style="font-family:Arial,sans-serif;font-size:11px;color:#555">Modelo conforme a Instrução Normativa RFB nº 2.060/2021. Confira os valores com o seu contador antes de entregar.</p>`;
}

function modalInformes() {
    const a = [ ...new Set(S.data.folhas.filter(a => !a.tipo && a.fechada).map(a => a.comp.slice(0, 4))) ].sort().reverse(), e = a.includes(String(hoje().getFullYear() - 1)) ? String(hoje().getFullYear() - 1) : a[0] || String(hoje().getFullYear() - 1);
    modal("Informes de rendimentos", `<p class="hint" style="margin-top:0">A empresa entrega o comprovante até o último dia útil de fevereiro, para o funcionário declarar o Imposto de Renda. Os valores vêm das folhas fechadas, das férias registradas e do 13º pago.</p>\n    <div class="fld"><label for="ir-a">Ano-calendário</label><select class="inp" id="ir-a" style="width:auto">${opts((a.length ? a : [ e ]).map(a => [ a, a ]), e)}</select></div><div id="ir-l"></div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="ir-pr">Imprimir todos</button><button class="btn" id="ir-pub">Publicar no portal</button>',
        onMount: a => {
            const e = () => S.data.colab.filter(a => "pj" !== a.tipo && a.cpf).map(e => ({
                c: e,
                r: dadosInforme(e, $("#ir-a", a).value)
            })).filter(a => a.r.trib || a.r.d13), o = () => {
                const o = e();
                $("#ir-l", a).innerHTML = o.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th class="n">Rendimentos</th><th class="n">INSS</th><th class="n">IRRF</th><th class="n">13º</th></tr></thead><tbody>${o.map(a => `<tr><td>${esc(a.c.nome)}</td><td class="n">${brl(a.r.trib)}</td><td class="n">${brl(a.r.inss)}</td><td class="n">${brl(a.r.irrf)}</td><td class="n">${brl(a.r.d13)}</td></tr>`).join("")}</tbody></table></div>` : '<p class="note">Nenhuma folha fechada neste ano.</p>';
            };
            $("#ir-a", a).onchange = o, o(), $("#ir-pr", a).onclick = () => {
                const o = e();
                if (!o.length) return toast("Nada a imprimir.", !0);
                printDoc(`Informes ${$("#ir-a", a).value}`, o.map(e => docInforme(e.c, $("#ir-a", a).value)).join('<div class="pb"></div>'));
            }, $("#ir-pub", a).onclick = () => {
                const o = $("#ir-a", a).value, t = e().filter(a => a.c.portal && a.c.portal.ativo);
                if (!t.length) return toast("Ninguém com acesso ao portal tem rendimentos neste ano.", !0);
                t.forEach(a => {
                    S.data.docs = S.data.docs.filter(e => !(e.colabId === a.c.id && e.titulo === `Informe de rendimentos ${o}`)), 
                    enviarDoc(a.c, `Informe de rendimentos ${o}`, docInforme(a.c, o), "documento", !1);
                }), toast(`Informe publicado para ${t.length} funcionário(s).`), closeModal();
            };
        }
    });
}

const conv = () => S.data.config.convencao || {};

function pisoDe(a) {
    const e = conv();
    if (!e.pisoGeral && !(e.pisos || []).length) return 0;
    const o = (e.pisos || []).find(e => e.cargo && (a.cargo || "").toLowerCase().includes(e.cargo.toLowerCase()));
    return num(o ? o.valor : e.pisoGeral);
}

const abaixoPiso = () => ativos().filter(a => ![ "pj", "estagio" ].includes(a.tipo) && pisoDe(a) && num(a.salario) < pisoDe(a) && !a.jornadaParcial);

function vConv(a) {
    const e = conv(), o = podeEditar() && can("admin", "rh"), t = abaixoPiso(), s = hoje().getFullYear();
    if (a.innerHTML = `${t.length ? `<div class="banner" style="border-radius:8px;margin-bottom:14px">${t.length} funcionário(s) com salário abaixo do piso da convenção: ${t.map(a => `${esc(a.nome.split(" ")[0])} (${brl(a.salario)} &lt; ${brl(pisoDe(a))})`).join(", ")}. ${o ? '<button class="btn sm" id="cv-cp" style="margin-left:8px">Corrigir para o piso</button>' : ""}</div>` : ""}\n    <section class="panel"><h2>Convenção coletiva da categoria</h2><p class="hint" style="margin-top:0">Cadastre as regras da convenção dos comerciários da sua cidade. O sistema avisa salários abaixo do piso e lembra o reajuste na data-base.</p>\n    <div class="grid"><div class="fld full"><label for="cv-s">Sindicato e número de registro (Mediador)</label><input class="inp" id="cv-s" value="${esc(e.sindicato || "")}" ${o ? "" : "disabled"}></div>\n      <div class="fld"><label for="cv-i">Vigência: início</label><input class="inp" type="date" id="cv-i" value="${e.inicio || ""}" ${o ? "" : "disabled"}></div><div class="fld"><label for="cv-f">Vigência: fim</label><input class="inp" type="date" id="cv-f" value="${e.fim || ""}" ${o ? "" : "disabled"}></div>\n      <div class="fld"><label for="cv-db">Data-base</label><select class="inp" id="cv-db" ${o ? "" : "disabled"}>${opts([ [ "", "—" ], ...[ "janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro" ].map((a, e) => [ String(e + 1), a ]) ], String(e.dataBase || ""))}</select></div><div class="fld"><label for="cv-r">Reajuste da última convenção (%)</label><input class="inp" type="number" step="0.01" id="cv-r" value="${e.reajuste || ""}" ${o ? "" : "disabled"}></div>\n      <div class="fld"><label for="cv-pg">Piso geral (R$)</label><input class="inp" type="number" step="0.01" id="cv-pg" value="${e.pisoGeral || ""}" ${o ? "" : "disabled"}></div><div class="fld"><label for="cv-qc">Quebra de caixa (%)</label><input class="inp" type="number" step="0.1" id="cv-qc" value="${e.quebraCaixa || ""}" ${o ? "" : "disabled"}></div>\n      <div class="fld"><label for="cv-dm">Adicional domingos/feriados (%)</label><input class="inp" type="number" step="1" id="cv-dm" value="${e.domingo || ""}" placeholder="se diferente de 100" ${o ? "" : "disabled"}></div>\n      <div class="fld full"><label>Pisos por cargo</label><div id="cv-pl">${(e.pisos || []).map((a, e) => `<div class="row" style="flex-wrap:nowrap;margin-bottom:6px"><input class="inp" data-pc="${e}" value="${esc(a.cargo)}" placeholder="Cargo contém" ${o ? "" : "disabled"}><input class="inp" data-pv="${e}" type="number" step="0.01" value="${a.valor}" style="width:140px" ${o ? "" : "disabled"}></div>`).join("")}</div>${o ? '<button class="btn ghost sm" id="cv-ap">Adicionar piso por cargo</button>' : ""}</div>\n      <div class="fld full"><label for="cv-o">Outras cláusulas importantes</label><textarea class="inp" id="cv-o" placeholder="Ex.: trabalho em domingos limitado a 2 por mês; vale-refeição de R$ 20,00 por dia; abono de 1 falta por ano para exames dos filhos" ${o ? "" : "disabled"}>${esc(e.obs || "")}</textarea></div></div>\n    ${o ? '<div class="row" style="margin-top:10px"><button class="btn sec" id="cv-rj">Aplicar reajuste em lote</button><span class="sp"></span><button class="btn" id="cv-ok">Salvar</button></div>' : ""}\n    ${(e.reajustes || []).length ? `<p class="hint">Reajustes aplicados: ${e.reajustes.map(a => `${fd(a.em)} · ${a.perc}% em ${a.n} pessoa(s)`).join("; ")}</p>` : ""}</section>`, 
    !o) return;
    const i = () => ({
        ...e,
        sindicato: $("#cv-s", a).value.trim(),
        inicio: $("#cv-i", a).value,
        fim: $("#cv-f", a).value,
        dataBase: parseInt($("#cv-db", a).value) || 0,
        reajuste: num($("#cv-r", a).value),
        pisoGeral: num($("#cv-pg", a).value),
        quebraCaixa: num($("#cv-qc", a).value),
        domingo: num($("#cv-dm", a).value),
        obs: $("#cv-o", a).value.trim(),
        pisos: $$("[data-pc]", a).map(e => ({
            cargo: e.value.trim(),
            valor: num($(`[data-pv="${e.dataset.pc}"]`, a).value)
        })).filter(a => a.cargo && a.valor)
    });
    $("#cv-ap", a).onclick = () => {
        S.data.config.convencao = i(), S.data.config.convencao.pisos.push({
            cargo: "",
            valor: 0
        }), vConv(a);
    }, $("#cv-ok", a).onclick = () => {
        S.data.config.convencao = i(), save("config"), audit("Atualizou a convenção coletiva"), 
        toast("Convenção salva."), vConv(a);
    };
    const n = $("#cv-cp", a);
    n && (n.onclick = () => confirmar(`Ajustar ${t.length} salário(s) para o piso da convenção?`, () => {
        t.forEach(a => {
            const e = pisoDe(a);
            registrarHist(a, "salario", a.salario, e, "Ajuste ao piso da convenção coletiva"), 
            a.salario = e;
        }), save("colab"), audit(`Ajustou ${t.length} salário(s) ao piso`), toast("Salários ajustados."), 
        vConv(a);
    }, "Ajustar")), $("#cv-rj", a).onclick = () => {
        S.data.config.convencao = i(), save("config");
        const e = ativos().filter(a => ![ "pj", "estagio" ].includes(a.tipo));
        modal("Reajuste em lote", `<div class="grid"><div class="fld"><label for="rj-p">Percentual (%)</label><input class="inp" type="number" step="0.01" id="rj-p" value="${conv().reajuste || ""}"></div><div class="fld"><label for="rj-t">Só para salários até (R$, opcional)</label><input class="inp" type="number" step="0.01" id="rj-t" placeholder="sem teto"></div><div class="fld"><label for="rj-d">Vigência</label><input class="inp" type="date" id="rj-d" value="${conv().dataBase ? `${s}-${String(conv().dataBase).padStart(2, "0")}-01` : iso(hoje())}"></div></div><div id="rj-pv"></div>`, {
            size: "lg",
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="rj-ok">Aplicar</button>',
            onMount: o => {
                const t = () => {
                    const a = num($("#rj-p", o).value), s = num($("#rj-t", o).value), i = e.filter(a => !s || num(a.salario) <= s).map(e => ({
                        c: e,
                        novo: Math.max(r2(num(e.salario) * (1 + a / 100)), pisoDe(e) || 0)
                    }));
                    t.l = i, $("#rj-pv", o).innerHTML = a ? `<div class="tbl-wrap" style="max-height:40vh;overflow:auto"><table><thead><tr><th>Funcionário</th><th class="n">Atual</th><th class="n">Novo</th></tr></thead><tbody>${i.map(a => `<tr><td>${esc(a.c.nome)}</td><td class="n">${brl(a.c.salario)}</td><td class="n"><b>${brl(a.novo)}</b></td></tr>`).join("")}</tbody></table></div><p class="hint">Aumento na folha: ${brl(i.reduce((a, e) => a + e.novo - num(e.c.salario), 0))} por mês. Diferenças de meses anteriores à aplicação (retroativo) devem ser pagas à parte.</p>` : "";
                };
                [ "#rj-p", "#rj-t" ].forEach(a => $(a, o).addEventListener("input", t)), t(), $("#rj-ok", o).onclick = () => {
                    const e = num($("#rj-p", o).value), i = $("#rj-d", o).value || iso(hoje());
                    if (!e || !t.l.length) return toast("Informe o percentual.", !0);
                    t.l.forEach(a => {
                        registrarHist(a.c, "salario", a.c.salario, a.novo, `Reajuste da convenção coletiva (${e}%)`, i), 
                        a.c.salario = a.novo;
                    }), S.data.config.convencao = {
                        ...conv(),
                        reajustes: [ ...conv().reajustes || [], {
                            em: iso(hoje()),
                            vig: i,
                            perc: e,
                            n: t.l.length,
                            ano: s
                        } ]
                    }, save("colab"), save("config"), audit(`Aplicou reajuste de ${e}% em ${t.l.length} salário(s)`), 
                    closeModal(), toast("Reajuste aplicado. Os funcionários veem em Minha carreira."), 
                    vConv(a);
                };
            }
        });
    };
}

const diasLoja = a => (a.dias && a.dias.length ? a.dias : [ 1, 2, 3, 4, 5, 6 ]).map(Number);

function escaladosDia(a, e) {
    const o = iso(e);
    return ativos().filter(t => (t.loja || "") === (a || "") && "pj" !== t.tipo && (!t.admissao || t.admissao <= o) && turnoDia(t, e, S.data.config) && !emFolga(t, o));
}

function faltasCobertura(a = 14) {
    const e = [];
    return (S.data.config.lojas || []).filter(a => num(a.minimo) > 0).forEach(o => {
        for (let t = 0; t < a; t++) {
            const a = addD(hoje(), t);
            if (!diasLoja(o).includes(a.getDay())) continue;
            const s = escaladosDia(o.id, a).length;
            s < num(o.minimo) && e.push({
                l: o,
                d: a,
                n: s,
                min: num(o.minimo)
            });
        }
    }), e;
}

function sugestoesCobertura(a, e) {
    const o = iso(e);
    return ativos().filter(t => (t.loja || "") === a && "pj" !== t.tipo && !turnoDia(t, e, S.data.config) && !emFolga(t, o)).filter(a => {
        let o = 0;
        for (let t = -6; t <= 6; t++) {
            const s = addD(e, t);
            if (0 === t || turnoDia(a, s, S.data.config)) {
                if (o++, o > 6) return !1;
            } else o = 0;
        }
        return !0;
    });
}

function vLoja(a) {
    const e = lojasVisiveis(), o = (S.data.config.lojas || []).filter(a => !e || e.includes(a.id));
    if (!o.length) {
        a.innerHTML = `<div class="panel empty"><b>Nenhuma loja cadastrada</b>Cadastre as lojas ou unidades da empresa.${podeEditar() ? '<div style="margin-top:12px"><button class="btn" id="lj-nova">Cadastrar loja</button></div>' : ""}</div>`;
        const e = $("#lj-nova", a);
        return void (e && (e.onclick = () => formLoja(null, () => vLoja(a))));
    }
    const t = o.find(a => a.id === S.lojaVis) || o[0];
    S.lojaVis = t.id;
    const s = ativos().filter(a => (a.loja || "") === t.id), i = podeEditar(), n = s.map(a => ({
        c: a,
        s: statusAgora(a)
    })), r = S.data.solic.filter(a => "pendente" === a.status && s.some(e => e.id === a.colabId)), d = [ ...Array(7) ].map((a, e) => addD(hoje(), e)).filter(a => diasLoja(t).includes(a.getDay())), l = faltasCobertura(14).filter(a => a.l.id === t.id);
    a.innerHTML = `<div class="row" style="margin-bottom:12px">${o.length > 1 ? `<select class="inp" id="lj-s" style="width:auto">${opts(o.map(a => [ a.id, a.nome ]), t.id)}</select>` : `<b style="font-size:18px">${esc(t.nome)}</b>`}<span class="sp"></span>${i && can("admin", "rh") ? `<button class="btn sec sm" id="lj-ed">Editar loja</button><button class="btn sec sm" id="lj-nova">Cadastrar loja</button><button class="btn sec sm" id="lj-m">Mínimo: ${num(t.minimo) || "não definido"} · ${diasLoja(t).length} dias/semana</button>` : ""}</div>\n    <div class="kpis" style="margin-bottom:12px"><div class="kpi"><b>${n.filter(a => /presente|trabalhando/i.test(JSON.stringify(a.s))).length}/${s.length}</b><span>na loja agora</span></div><div class="kpi"><b>${r.length}</b><span>pedidos para decidir</span></div><div class="kpi"><b>${l.length}</b><span>dias com equipe abaixo do mínimo (14 dias)</span></div></div>\n    ${l.length ? `<section class="panel"><h2>Loja descoberta</h2>${l.slice(0, 6).map(a => {
        const e = sugestoesCobertura(t.id, a.d);
        return `<p style="margin:0 0 8px"><span class="pill bad">${a.d.toLocaleDateString("pt-BR", {
            weekday: "short",
            day: "2-digit",
            month: "2-digit"
        })}</span> ${a.n} de ${a.min} pessoas. ${e.length ? `Podem cobrir sem passar de 6 dias seguidos: <b>${e.map(a => esc(a.nome.split(" ")[0])).join(", ")}</b> (combine a troca de folga).` : "Ninguém da loja disponível sem passar de 6 dias seguidos."}</p>`;
    }).join("")}</section>` : ""}\n    ${r.length ? `<section class="panel"><div class="panel-head"><h2>Pedidos da equipe</h2><button class="btn sm" id="lj-p">Decidir</button></div><ul class="list">${r.map(a => `<li><div class="t"><div><b>${esc(nome(a.colabId))}</b> · ${TIPOS_SOLIC[a.tipo] || a.tipo}</div><div>${esc(resumoSolic(a))}</div></div></li>`).join("")}</ul></section>` : ""}\n    <section class="panel"><h2>Escala dos próximos 7 dias</h2><div class="tbl-wrap"><table><thead><tr><th>Funcionário</th>${d.map(a => `<th class="n">${a.toLocaleDateString("pt-BR", {
        weekday: "short",
        day: "2-digit"
    })}</th>`).join("")}</tr></thead><tbody>\n      ${s.map(a => `<tr><td><b>${esc(a.nome.split(" ").slice(0, 2).join(" "))}</b></td>${d.map(e => {
        const o = emFolga(a, iso(e)), t = turnoDia(a, e, S.data.config);
        return `<td class="n" style="font-size:12px">${o ? `<span class="pill mut">${esc(o.split(" ")[0])}</span>` : t ? `${t.ent}–${t.sai}` : '<span class="hint">folga</span>'}</td>`;
    }).join("")}</tr>`).join("")}\n      <tr><th>Na escala</th>${d.map(a => {
        const e = escaladosDia(t.id, a).length;
        return `<th class="n" style="color:${num(t.minimo) && e < num(t.minimo) ? "var(--bad)" : "inherit"}">${e}</th>`;
    }).join("")}</tr></tbody></table></div></section>`;
    const c = $("#lj-s", a);
    c && (c.onchange = e => {
        S.lojaVis = e.target.value, vLoja(a);
    });
    const p = $("#lj-nova", a);
    p && (p.onclick = () => formLoja(null, () => vLoja(a)));
    const m = $("#lj-ed", a);
    m && (m.onclick = () => formLoja(t, () => vLoja(a)));
    const u = $("#lj-p", a);
    u && (u.onclick = () => {
        S.portalAba = "solic", go("portal");
    });
    const v = $("#lj-m", a);
    v && (v.onclick = () => modal(`Cobertura de ${t.nome}`, `<div class="fld"><label for="lm-n">Mínimo de pessoas escaladas por dia</label><input class="inp" type="number" min="0" id="lm-n" value="${num(t.minimo) || ""}"></div><div class="fld"><span style="display:block;font-weight:600;margin-bottom:6px">Dias em que a loja abre</span><div class="row" style="flex-wrap:wrap;gap:8px 14px">${[ "dom", "seg", "ter", "qua", "qui", "sex", "sáb" ].map((a, e) => `<label class="row hint" style="gap:4px"><input type="checkbox" data-dl="${e}" ${diasLoja(t).includes(e) ? "checked" : ""}> ${a}</label>`).join("")}</div></div>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="lm-ok">Salvar</button>',
        onMount: e => $("#lm-ok", e).onclick = () => {
            t.minimo = Math.max(0, parseInt($("#lm-n", e).value) || 0), t.dias = $$("[data-dl]", e).filter(a => a.checked).map(a => +a.dataset.dl), 
            save("config"), audit(`Definiu cobertura mínima de ${t.nome}`), closeModal(), vLoja(a);
        }
    }));
}

const MOTIVOS_SAIDA = [ "Salário e benefícios", "Outra proposta de emprego", "Relação com a gestão", "Clima da equipe", "Jornada ou escala", "Distância ou transporte", "Estudos", "Motivos pessoais ou de saúde", "Falta de crescimento", "Desempenho (iniciativa da empresa)", "Outro" ];

function entrevistaSaida(a) {
    modal(`Entrevista de desligamento · ${a.nome}`, `<p class="hint" style="margin-top:0">Converse com a pessoa e registre o motivo real da saída. Os resultados aparecem em Relatórios, por loja.</p>\n    <div class="grid"><div class="fld"><label for="sd-m">Principal motivo</label><select class="inp" id="sd-m">${opts(MOTIVOS_SAIDA.map(a => [ a, a ]), MOTIVOS_SAIDA[0])}</select></div><div class="fld"><label for="sd-v">Voltaria a trabalhar aqui?</label><select class="inp" id="sd-v">${opts([ [ "sim", "Sim" ], [ "talvez", "Talvez" ], [ "nao", "Não" ] ], "talvez")}</select></div>\n    <div class="fld"><label for="sd-e">Nota para a empresa (0 a 10)</label><input class="inp" type="number" min="0" max="10" id="sd-e" value="7"></div><div class="fld"><label for="sd-g">Nota para a liderança direta (0 a 10)</label><input class="inp" type="number" min="0" max="10" id="sd-g" value="7"></div>\n    <div class="fld full"><label for="sd-c">O que poderíamos ter feito diferente?</label><textarea class="inp" id="sd-c"></textarea></div></div>`, {
        foot: '<button class="btn sec" data-close>Pular</button><button class="btn" id="sd-ok">Salvar</button>',
        onMount: e => $("#sd-ok", e).onclick = () => {
            a.saida = {
                motivo: $("#sd-m", e).value,
                voltaria: $("#sd-v", e).value,
                notaEmpresa: Math.max(0, Math.min(10, +$("#sd-e", e).value || 0)),
                notaGestao: Math.max(0, Math.min(10, +$("#sd-g", e).value || 0)),
                comentario: $("#sd-c", e).value.trim(),
                em: iso(hoje()),
                por: S.user.nome
            }, save("colab"), audit(`Registrou entrevista de desligamento de ${a.nome}`), closeModal(), 
            toast("Entrevista registrada.");
        }
    });
}

function painelSaidas(a) {
    const e = iso(addM(hoje(), -12)), o = S.data.colab.filter(a => a.saida && (a.desligamento || "") >= e);
    if (!o.length) return;
    const t = {};
    o.forEach(a => t[a.saida.motivo] = (t[a.saida.motivo] || 0) + 1);
    a.insertAdjacentHTML("beforeend", `<section class="panel"><h2>Por que as pessoas saem (12 meses)</h2>${Object.entries(t).sort((a, e) => e[1] - a[1]).map(([a, e]) => `<div class="row" style="flex-wrap:nowrap;margin-bottom:6px"><span style="flex:1">${esc(a)}</span><div class="bar" style="width:160px"><i style="width:${e / o.length * 100}%"></i></div><b style="width:30px;text-align:right">${e}</b></div>`).join("")}\n    <p class="hint">Nota média para a empresa ${(o.reduce((a, e) => a + e.saida.notaEmpresa, 0) / o.length).toFixed(1)} · para a liderança ${(o.reduce((a, e) => a + e.saida.notaGestao, 0) / o.length).toFixed(1)} · voltariam: ${o.filter(a => "sim" === a.saida.voltaria).length} de ${o.length}. Por loja: ${[ ...new Set(o.map(a => a.loja || "")) ].map(a => `${esc((a => ((S.data.config.lojas || []).find(e => e.id === a) || {
        nome: "Sem loja"
    }).nome)(a))} ${o.filter(e => (e.loja || "") === a).length}`).join(", ")}.</p></section>`);
}

function dadosResumo(a) {
    const [e, o] = a.split("-").map(Number), t = `${a}-01`, s = iso(new Date(e, o, 0)), i = S.data.colab.filter(a => a.admissao && a.admissao <= s && (!a.desligamento || a.desligamento >= t) && "pj" !== a.tipo), n = S.data.colab.filter(e => (e.admissao || "").startsWith(a)), r = S.data.colab.filter(e => (e.desligamento || "").startsWith(a)), d = S.data.folhas.find(e => !e.tipo && e.comp === a);
    let l = 0, c = 0;
    i.forEach(e => {
        try {
            const o = pontoDoMes(e, a);
            l += (o.he50 || 0) + (o.he100 || 0), c += o.faltas || 0;
        } catch (a) {}
    });
    const p = S.data.ocorr.filter(e => "atestado" === e.tipo && (e.inicio || e.data || "").startsWith(a)).reduce((a, e) => a + (e.dias || 0), 0), m = S.data.ocorr.filter(e => [ "advertencia", "suspensao" ].includes(e.tipo) && (e.data || "").startsWith(a)).length, u = d ? d.itens.reduce((a, e) => a + folhaItem(e).bruto, 0) : i.reduce((a, e) => a + num(e.salario), 0), v = S.data.comissoes.filter(e => e.comp === a).reduce((a, e) => a + num(e.comissao) + num(e.dsr), 0);
    return {
        comp: a,
        n: i.length,
        adm: n,
        desl: r,
        turnover: i.length ? Math.round((n.length + r.length) / 2 / i.length * 1e3) / 10 : 0,
        he: l,
        faltas: c,
        atest: p,
        disc: m,
        bruto: r2(u),
        temFolha: !!d,
        com: r2(v),
        venc: itensVencimento().filter(a => a.d <= 30).length
    };
}

function modalResumo(a = iso(addM(hoje(), -1)).slice(0, 7)) {
    const e = dadosResumo(a), o = S.data.config.empresa || {}, t = `*Resumo de RH · ${mesNome(a)}*\n${o.nome || S.tenant.nome}\n\n👥 ${e.n} funcionários · ${e.adm.length} admissão(ões) · ${e.desl.length} desligamento(s) · turnover ${String(e.turnover).replace(".", ",")}%\n💰 Folha ${e.temFolha ? "" : "(estimada) "}${brl(e.bruto)}${e.com ? ` · comissões ${brl(e.com)}` : ""}\n⏱️ Horas extras ${hm(e.he)} · faltas ${e.faltas} · atestados ${e.atest} dia(s)\n⚠️ ${e.disc} medida(s) disciplinar(es) · ${e.venc} vencimento(s) nos próximos 30 dias`, s = `<h2>Resumo de RH — ${mesNome(a)}</h2><table><tr><th>Funcionários no mês</th><td class="n">${e.n}</td></tr><tr><th>Admissões</th><td class="n">${e.adm.length}${e.adm.length ? ` (${e.adm.map(a => esc(a.nome.split(" ")[0])).join(", ")})` : ""}</td></tr><tr><th>Desligamentos</th><td class="n">${e.desl.length}${e.desl.length ? ` (${e.desl.map(a => esc(a.nome.split(" ")[0])).join(", ")})` : ""}</td></tr><tr><th>Turnover do mês</th><td class="n">${String(e.turnover).replace(".", ",")}%</td></tr>\n    <tr><th>Folha bruta${e.temFolha ? "" : " (estimada pelos salários)"}</th><td class="n">${brl(e.bruto)}</td></tr><tr><th>Comissões e DSR</th><td class="n">${brl(e.com)}</td></tr><tr><th>Horas extras</th><td class="n">${hm(e.he)}</td></tr><tr><th>Faltas</th><td class="n">${e.faltas}</td></tr><tr><th>Dias de atestado</th><td class="n">${e.atest}</td></tr><tr><th>Advertências e suspensões</th><td class="n">${e.disc}</td></tr><tr><th>Vencimentos nos próximos 30 dias</th><td class="n">${e.venc}</td></tr></table>`;
    S.data.config.resumos = {
        ...S.data.config.resumos || {},
        [a]: iso(hoje())
    }, save("config"), modal(`Resumo de ${mesNome(a)}`, `<input class="inp" type="month" id="rs-c" value="${a}" style="width:auto;margin-bottom:10px"><div class="doc-prev">${s}</div>`, {
        size: "lg",
        foot: '<button class="btn sec" id="rs-w">Enviar pelo WhatsApp</button><button class="btn" id="rs-p">Imprimir / PDF</button>',
        onMount: e => {
            $("#rs-c", e).onchange = a => {
                closeModal(), modalResumo(a.target.value);
            }, $("#rs-p", e).onclick = () => printDoc(`Resumo ${a}`, s), $("#rs-w", e).onclick = () => window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, "_blank", "noopener");
        }
    });
}

const mesRot = a => {
    const [e, o] = a.split("-");
    return `${[ "janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro" ][+o - 1]} de ${e}`;
}, compPadrao = () => {
    const a = hoje();
    return a.getDate() <= 15 ? iso(new Date(a.getFullYear(), a.getMonth(), 0)).slice(0, 7) : iso(a).slice(0, 7);
};

function passosFechamento(a) {
    const e = `${a}-01`, o = iso(new Date(+a.slice(0, 4), +a.slice(5), 0)), t = (S.data.config.fechamentos || {})[a] || {}, s = ativos().filter(a => "pj" !== a.tipo && (!a.admissao || a.admissao <= o)), i = S.data.ponto.filter(a => {
        return (t = a.data) && t >= e && t <= o;
        var t;
    }), n = i.filter(a => (a.marc || []).filter(Boolean).length % 2 == 1).length, r = S.data.solic.filter(a => "pendente" === a.status && [ "ajuste_ponto", "atestado", "justificativa", "folga", "adiantamento" ].includes(a.tipo)).length, d = S.data.folhas.find(e => !e.tipo && e.comp === a), l = d ? d.itens.filter(a => a.ponto).length : 0, c = S.data.holerites.filter(e => e.comp === a), p = c.filter(a => (S.data.assin || []).some(e => e.ref === a.id || e.holeriteId === a.id)).length, m = c.filter(a => a.pagoEm).length;
    return [ {
        id: "ponto",
        t: "Conferir o ponto do mês",
        ok: 0 === n,
        d: n ? `${n} dia${n > 1 ? "s" : ""} com marcação ímpar (falta uma batida)` : i.length ? `${i.length} registro${i.length > 1 ? "s" : ""}, nenhuma batida faltando` : "Nenhum registro de ponto neste mês",
        acao: [ "Abrir o ponto", () => go("ponto") ]
    }, {
        id: "solic",
        t: "Responder os pedidos dos funcionários",
        ok: 0 === r,
        d: r ? `${r} pedido${r > 1 ? "s" : ""} de ajuste, atestado ou folga esperando você` : "Nenhum pedido pendente",
        acao: [ "Ver pedidos", () => go("solic") ]
    }, {
        id: "gerar",
        t: "Gerar a folha com as horas do ponto",
        ok: !!d && (l > 0 || !i.length),
        d: d ? l ? `Folha criada, ponto importado para ${l} funcionário${l > 1 ? "s" : ""}` : "Folha criada; o ponto ainda não foi importado" : "A folha deste mês ainda não foi criada",
        acao: [ "Abrir a folha", () => {
            S.folhaComp = a, go("folha");
        } ]
    }, {
        id: "fechar",
        t: "Conferir e fechar a folha",
        ok: !(!d || !d.fechada),
        d: d && d.fechada ? "Folha fechada" : "Confira os valores e feche a folha",
        acao: [ "Abrir a folha", () => {
            S.folhaComp = a, go("folha");
        } ]
    }, {
        id: "publicar",
        t: "Publicar os holerites no portal",
        ok: c.length > 0 && c.length >= (d ? d.itens.length : s.length),
        d: c.length ? `${c.length} holerite${c.length > 1 ? "s" : ""} publicado${c.length > 1 ? "s" : ""}` : "Nenhum holerite publicado",
        acao: [ "Abrir a folha", () => {
            S.folhaComp = a, go("folha");
        } ]
    }, {
        id: "pagar",
        t: "Pagar os salários e marcar como pago",
        ok: c.length > 0 && m === c.length,
        d: c.length ? `${m} de ${c.length} marcados como pagos` : "Publique os holerites primeiro",
        acao: [ "Abrir a folha", () => {
            S.folhaComp = a, go("folha");
        } ]
    }, {
        id: "assin",
        t: "Acompanhar as assinaturas dos holerites",
        ok: c.length > 0 && p === c.length,
        opc: !0,
        d: c.length ? `${p} de ${c.length} assinados pelos funcionários` : "Publique os holerites primeiro",
        acao: [ "Abrir a folha", () => {
            S.folhaComp = a, go("folha");
        } ]
    }, {
        id: "contador",
        t: "Enviar ao contador",
        ok: !!t.contador,
        d: t.contador ? `Enviado em ${new Date(t.contador).toLocaleString("pt-BR").slice(0, 17)}` : "Planilha do mês e arquivos para a contabilidade",
        acao: [ "Gerar arquivos", () => modalContador(a) ]
    } ];
}

function fechamentoGuiado(a = compPadrao()) {
    const e = passosFechamento(a), o = e.filter(a => !a.opc), t = o.filter(a => a.ok).length, s = Math.round(t / o.length * 100), i = (S.data.config.fechamentos || {})[a] || {};
    modal("Fechamento do mês", `<div class="row" style="gap:10px;align-items:center;margin-bottom:12px"><label for="fm-c" class="hint">Mês</label><select class="inp" id="fm-c" style="width:auto">${opts([ ...new Set([ compPadrao(), iso(hoje()).slice(0, 7), ...S.data.folhas.filter(a => !a.tipo).map(a => a.comp) ]) ].sort().reverse().slice(0, 12).map(a => [ a, mesRot(a) ]), a)}</select><span class="sp"></span>${i.concluido ? `<span class="pill ok">Concluído em ${fd(i.concluido.slice(0, 10))}</span>` : `<span class="pill ${100 === s ? "ok" : "warn"}">${t} de ${o.length} etapas</span>`}</div>\n    <div style="height:8px;border-radius:4px;background:var(--line,#E2E7F1);overflow:hidden;margin-bottom:14px"><i style="display:block;height:100%;width:${s}%;background:${100 === s ? "var(--ok,#0F8A5F)" : "var(--pri,#1F5FE8)"}"></i></div>\n    <ol style="list-style:none;margin:0;padding:0">${e.map((a, e) => `<li style="display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line,#E2E7F1)"><span style="flex:0 0 30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;${a.ok ? "background:#E3F6EE;color:#0F8A5F" : "background:#EEF2FB;color:#46507A"}">${a.ok ? "✓" : e + 1}</span><div style="flex:1"><b>${a.t}</b>${a.opc ? ' <span class="hint">(acompanhamento)</span>' : ""}<div class="hint">${a.d}</div></div><button class="btn ${a.ok ? "ghost" : "sec"} sm" data-fm="${a.id}">${a.acao[0]}</button></li>`).join("")}</ol>`, {
        size: "lg",
        foot: `<button class="btn sec" data-close>Fechar</button><button class="btn" id="fm-ok" ${100 !== s || i.concluido ? "disabled" : ""}>Concluir o fechamento de ${mesRot(a)}</button>`,
        onMount: o => {
            $("#fm-c", o).onchange = a => fechamentoGuiado(a.target.value), $$("[data-fm]", o).forEach(a => a.onclick = () => {
                const o = e.find(e => e.id === a.dataset.fm);
                "contador" !== o.id && closeModal(), o.acao[1]();
            }), $("#fm-ok", o).onclick = () => {
                S.data.config.fechamentos = {
                    ...S.data.config.fechamentos || {},
                    [a]: {
                        ...i,
                        concluido: (new Date).toISOString(),
                        por: S.user && S.user.nome || ""
                    }
                }, save("config"), audit(`Concluiu o fechamento de ${mesRot(a)}`), toast(`Fechamento de ${mesRot(a)} concluído.`), 
                fechamentoGuiado(a);
            };
        }
    });
}
