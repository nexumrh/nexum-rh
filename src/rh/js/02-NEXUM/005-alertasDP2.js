function alertasDP2() {
    const a = [], e = iso(hoje()).slice(0, 7);
    try {
        const o = ativos().filter(a => "pj" !== a.tipo).reduce((a, o) => a + infracoesJornada(o, `${e}-01`, iso(addD(hoje(), -1))).length, 0);
        o && a.push({
            p: 0,
            t: `${o} infração(ões) de jornada neste mês`,
            s: "Intervalo, horas extras, descanso ou folgas fora da lei",
            cls: "warn",
            v: "jornada"
        });
    } catch (a) {}
    ativos().forEach(e => {
        try {
            const o = bhVencendo(e);
            o.length && a.push({
                p: 1,
                t: `Banco de horas vencendo: ${e.nome}`,
                s: `${hm(o.reduce((a, e) => a + e.min, 0))} a compensar ou pagar até ${fd(o[0].vence)}`,
                cls: o.some(a => a.vence < iso(hoje())) ? "bad" : "warn",
                v: "bh"
            });
        } catch (a) {}
    }), obrigacoesMes(e).filter(a => !a.feito && diffD(hoje(), pd(a.data)) <= 3).forEach(e => a.push({
        p: diffD(hoje(), pd(e.data)),
        t: e.t,
        s: `${diffD(hoje(), pd(e.data)) < 0 ? "Atrasado desde" : "Prazo:"} ${fd(e.data)}`,
        cls: diffD(hoje(), pd(e.data)) < 0 ? "bad" : "warn",
        v: "obrig"
    }));
    const o = eventosESocial().filter(a => !a.feito && a.prazo < iso(hoje()));
    return o.length && a.push({
        p: -1,
        t: `${o.length} evento(s) do eSocial com prazo vencido`,
        s: o.slice(0, 3).map(a => `${a.t.split(" ")[0]} ${a.c.nome.split(" ")[0]}`).join(", "),
        cls: "bad",
        v: "obrig"
    }), ativos().forEach(e => (e.epis || []).filter(a => !a.devolvido && a.validade && a.validade < iso(hoje())).forEach(o => a.push({
        p: 2,
        t: `EPI vencido: ${e.nome}`,
        s: `${o.item} (CA ${o.ca})`,
        cls: "warn",
        v: "sst"
    }))), a;
}

function vAdicionais(a, e) {
    const o = podeEditar(), t = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome)), s = num(conv().quebraCaixa);
    a.innerHTML = `<p class="hint" style="margin-top:0">Configure uma vez: entra todo mês na folha, na base de INSS, IRRF e FGTS. Insalubridade sobre o salário mínimo (art. 192); periculosidade de 30% sobre o salário-base (art. 193). Os dois não acumulam. Exigem laudo técnico (LTCAT ou PGR).</p>\n    <div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Insalubridade</th><th>Periculosidade</th><th>Quebra de caixa${s ? ` (${s}%)` : ""}</th><th class="n">Gratificação (R$)</th><th class="n">Total/mês</th></tr></thead><tbody>${t.map(a => `<tr><td><b>${esc(a.nome)}</b><div class="hint">${esc(a.cargo || "")}</div></td>\n      <td><select class="inp" data-ins="${a.id}" style="width:auto" ${o ? "" : "disabled"}>${opts([ [ "0", "Não" ], [ "10", "Mínimo 10%" ], [ "20", "Médio 20%" ], [ "40", "Máximo 40%" ] ], String(+a.insal || 0))}</select></td><td><input type="checkbox" data-per="${a.id}" ${a.peric ? "checked" : ""} ${o ? "" : "disabled"} aria-label="Periculosidade"></td>\n      <td><input type="checkbox" data-qc="${a.id}" ${a.quebraCaixa ? "checked" : ""} ${o && s ? "" : "disabled"} aria-label="Quebra de caixa"></td><td class="n"><input class="inp" type="number" step="0.01" min="0" data-gr="${a.id}" value="${a.gratif || ""}" style="width:110px;text-align:right" ${o ? "" : "disabled"}></td><td class="n"><b>${brl(adicionaisFixos(a).tot)}</b></td></tr>`).join("")}</tbody></table></div>\n    ${s ? "" : '<p class="note">Para usar a quebra de caixa, informe o percentual em Convenção coletiva.</p>'}`;
    const i = (o, t, s) => {
        const i = colabById(o);
        i[t] = s, save("colab"), audit(`Alterou adicionais de ${i.nome}`), vAdicionais(a, e);
    };
    $$("[data-ins]", a).forEach(a => a.onchange = () => i(a.dataset.ins, "insal", +a.value)), 
    $$("[data-per]", a).forEach(a => a.onchange = () => i(a.dataset.per, "peric", a.checked)), 
    $$("[data-qc]", a).forEach(a => a.onchange = () => i(a.dataset.qc, "quebraCaixa", a.checked)), 
    $$("[data-gr]", a).forEach(a => a.onchange = () => i(a.dataset.gr, "gratif", num(a.value)));
}

function vBeneficios(a) {
    const e = podeEditar(), o = benefs(), t = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome)), s = iso(hoje()).slice(0, 7);
    a.innerHTML = `<div class="row" style="margin-bottom:12px"><span class="hint">Vale-refeição, vale-alimentação, plano de saúde e odontológico. O desconto de cada funcionário entra sozinho na folha.</span><span class="sp"></span>${e ? '<button class="btn" id="bf-n">Novo benefício</button>' : ""}</div>\n    ${o.length ? o.map(a => {
        const o = t.filter(e => (e.benefAdesao || {})[a.id]);
        return `<section class="panel"><div class="panel-head"><h2>${esc(a.nome)}</h2><span class="hint">${a.porDia ? `${brl(a.valor)} por dia trabalhado` : `${brl(a.valor)}/mês${num(a.valorDep) ? ` + ${brl(a.valorDep)} por dependente` : ""}`} · desconto ${"perc" === a.descTipo ? `${a.desc}%` : brl(a.desc)}${a.descDep ? ` + ${brl(a.descDep)}/dependente` : ""}</span><span class="sp"></span>${e ? `<button class="btn ghost sm" data-bx="${a.id}" style="color:var(--bad)">Excluir</button>` : ""}</div>\n      <div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Aderiu</th>${a.porDia ? "" : '<th class="n">Dependentes</th>'}<th class="n">Custo (${mesNome(s)})</th><th class="n">Desconto</th></tr></thead><tbody>${t.map(o => {
            const t = (o.benefAdesao || {})[a.id], i = t ? calcBenef(o, s).find(e => e.b.id === a.id) : null;
            return `<tr><td>${esc(o.nome)}</td><td><input type="checkbox" data-ba="${a.id}|${o.id}" ${t ? "checked" : ""} ${e ? "" : "disabled"} aria-label="Aderiu"></td>${a.porDia ? "" : `<td class="n"><input class="inp" type="number" min="0" data-bd="${a.id}|${o.id}" value="${t ? t.dep || 0 : ""}" style="width:70px;text-align:right" ${e && t ? "" : "disabled"}></td>`}<td class="n">${i ? brl(i.custo) : "—"}</td><td class="n">${i ? brl(i.desc) : "—"}</td></tr>`;
        }).join("")}</tbody></table></div>\n      <p class="hint">${o.length} adesão(ões). Custo da empresa no mês: ${brl(o.reduce((e, o) => {
            const t = calcBenef(o, s).find(e => e.b.id === a.id);
            return e + (t ? t.custo - t.desc : 0);
        }, 0))}.</p></section>`;
    }).join("") : '<div class="panel empty"><b>Nenhum benefício cadastrado</b></div>'}\n    <p class="note">Descontos de benefícios exigem autorização por escrito do funcionário (CLT, art. 462; Súmula 342 do TST): use o modelo "Autorização de desconto em folha" em Documentos. Pelo PAT, o desconto do vale-refeição ou alimentação não passa de 20% do valor.</p>`;
    const i = $("#bf-n", a);
    i && (i.onclick = () => modal("Novo benefício", `<div class="grid"><div class="fld full"><label for="bn-n">Nome</label><input class="inp" id="bn-n" placeholder="Ex.: Vale-refeição, Plano de saúde Unimed"></div><div class="fld"><label for="bn-t">Cálculo do valor</label><select class="inp" id="bn-t">${opts([ [ "mes", "Valor mensal" ], [ "dia", "Valor por dia trabalhado" ] ], "mes")}</select></div><div class="fld"><label for="bn-v">Valor (R$)</label><input class="inp" type="number" step="0.01" id="bn-v"></div>\n      <div class="fld"><label for="bn-vd">Valor por dependente (R$)</label><input class="inp" type="number" step="0.01" id="bn-vd" value="0"></div><div class="fld"><label for="bn-dt">Desconto do funcionário</label><select class="inp" id="bn-dt">${opts([ [ "perc", "Percentual do custo" ], [ "fixo", "Valor fixo" ] ], "perc")}</select></div><div class="fld"><label for="bn-d">Percentual ou valor do desconto</label><input class="inp" type="number" step="0.01" id="bn-d" value="0"></div><div class="fld"><label for="bn-dd">Desconto por dependente (R$)</label><input class="inp" type="number" step="0.01" id="bn-dd" value="0"></div></div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="bn-ok">Salvar</button>',
        onMount: e => $("#bn-ok", e).onclick = () => {
            const o = $("#bn-n", e).value.trim(), t = num($("#bn-v", e).value);
            if (!o || !t) return toast("Informe nome e valor.", !0);
            S.data.config.beneficios = [ ...benefs(), {
                id: uid(),
                nome: o,
                porDia: "dia" === $("#bn-t", e).value,
                valor: t,
                valorDep: num($("#bn-vd", e).value),
                descTipo: $("#bn-dt", e).value,
                desc: num($("#bn-d", e).value),
                descDep: num($("#bn-dd", e).value)
            } ], save("config"), audit(`Criou o benefício ${o}`), closeModal(), vBeneficios(a);
        }
    })), $$("[data-bx]", a).forEach(e => e.onclick = () => confirmar("Excluir este benefício?", () => {
        S.data.config.beneficios = benefs().filter(a => a.id !== e.dataset.bx), save("config"), 
        vBeneficios(a);
    }, "Excluir", !0)), $$("[data-ba]", a).forEach(e => e.onchange = () => {
        const [o, t] = e.dataset.ba.split("|"), s = colabById(t);
        s.benefAdesao = {
            ...s.benefAdesao || {}
        }, e.checked ? s.benefAdesao[o] = {
            dep: 0,
            desde: iso(hoje())
        } : delete s.benefAdesao[o], save("colab"), vBeneficios(a);
    }), $$("[data-bd]", a).forEach(e => e.onchange = () => {
        const [o, t] = e.dataset.bd.split("|");
        colabById(t).benefAdesao[o].dep = Math.max(0, parseInt(e.value) || 0), save("colab"), 
        vBeneficios(a);
    });
}

function contribDoMes(a, e) {
    const o = conv().contrib || {};
    return o.ativa && o.meses && o.meses.includes(+e.slice(5)) && !a.oposicao && ![ "pj", "estagio", "aprendiz" ].includes(a.tipo) ? r2("fixo" === o.tipo ? num(o.valor) : num(a.salario) * num(o.valor) / 100) : 0;
}

function vContrib(a) {
    const e = podeEditar() && can("admin", "rh"), o = conv().contrib || {}, t = ativos().filter(a => ![ "pj", "estagio", "aprendiz" ].includes(a.tipo)).sort((a, e) => a.nome.localeCompare(e.nome));
    a.innerHTML = `<section class="panel"><p class="hint" style="margin-top:0">A contribuição assistencial prevista em convenção pode ser descontada de todos os empregados da categoria, desde que seja garantido o direito de oposição (STF, Tema 935, 2023). Registre aqui quem apresentou oposição no prazo da convenção.</p>\n    <div class="grid"><label class="row hint full"><input type="checkbox" id="ct-a" ${o.ativa ? "checked" : ""} ${e ? "" : "disabled"}> Descontar a contribuição assistencial</label><div class="fld"><label for="ct-t">Cálculo</label><select class="inp" id="ct-t" ${e ? "" : "disabled"}>${opts([ [ "perc", "% do salário" ], [ "fixo", "Valor fixo" ] ], o.tipo || "perc")}</select></div><div class="fld"><label for="ct-v">Valor</label><input class="inp" type="number" step="0.01" id="ct-v" value="${o.valor || ""}" ${e ? "" : "disabled"}></div>\n      <div class="fld"><label for="ct-m">Meses de desconto (números, separados por vírgula)</label><input class="inp" id="ct-m" value="${(o.meses || []).join(", ")}" placeholder="Ex.: 3" ${e ? "" : "disabled"}></div><div class="fld"><label for="ct-p">Prazo de oposição</label><input class="inp" id="ct-p" value="${esc(o.prazo || "")}" placeholder="Ex.: até 10 dias após o registro da convenção" ${e ? "" : "disabled"}></div></div>${e ? '<div class="row end"><button class="btn" id="ct-ok">Salvar</button></div>' : ""}</section>\n    <div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Oposição</th><th class="n">Desconto no mês de cobrança</th></tr></thead><tbody>${t.map(a => `<tr><td>${esc(a.nome)}</td><td><label class="row hint" style="gap:6px"><input type="checkbox" data-op="${a.id}" ${a.oposicao ? "checked" : ""} ${e ? "" : "disabled"}> ${a.oposicao ? `apresentada em ${fd(a.oposicao.data)}` : "não"}</label></td><td class="n">${o.ativa ? a.oposicao ? "—" : brl("fixo" === o.tipo ? num(o.valor) : r2(num(a.salario) * num(o.valor) / 100)) : "—"}</td></tr>`).join("")}</tbody></table></div>`;
    const s = $("#ct-ok", a);
    s && (s.onclick = () => {
        S.data.config.convencao = {
            ...conv(),
            contrib: {
                ativa: $("#ct-a", a).checked,
                tipo: $("#ct-t", a).value,
                valor: num($("#ct-v", a).value),
                meses: $("#ct-m", a).value.split(/[,;\s]+/).map(Number).filter(a => a >= 1 && a <= 12),
                prazo: $("#ct-p", a).value.trim()
            }
        }, save("config"), audit("Configurou a contribuição assistencial"), toast("Salvo. O desconto entra na folha dos meses informados."), 
        vContrib(a);
    }), $$("[data-op]", a).forEach(e => e.onchange = () => {
        const o = colabById(e.dataset.op);
        o.oposicao = e.checked ? {
            data: iso(hoje()),
            por: S.user.nome
        } : null, save("colab"), audit(`${e.checked ? "Registrou" : "Removeu"} oposição à contribuição assistencial de ${o.nome}`), 
        vContrib(a);
    });
}

const TIPOS_LIC = {
    lic_maternidade: [ "Licença-maternidade", 120, "CLT, art. 392 (180 dias se a empresa aderiu ao Empresa Cidadã, Lei 11.770/2008)" ],
    lic_paternidade: [ "Licença-paternidade", 5, "ADCT, art. 10, § 1º (20 dias no Empresa Cidadã)" ],
    lic_casamento: [ "Licença casamento (gala)", 3, "CLT, art. 473, II: 3 dias consecutivos" ],
    lic_luto: [ "Licença nojo (luto)", 2, "CLT, art. 473, I: cônjuge, pais, filhos, irmãos ou dependente" ]
}, fimOc = a => iso(addD(pd(a.inicio || a.data), (a.dias || 1) - 1)), TIPOS_ESTAB = {
    gestante: "Gestante",
    acidente: "Acidente de trabalho",
    cipa: "Membro eleito da CIPA",
    outra: "Outra estabilidade"
};

function estabilidades(a, e = iso(hoje())) {
    return (a.estab || []).map(a => {
        let e = "", o = "";
        return "gestante" === a.tipo ? a.parto ? (e = iso(addM(pd(a.parto), 5)), o = 'desde a confirmação da gravidez até 5 meses após o parto (ADCT, art. 10, II, "b")') : (e = "9999-12-31", 
        o = 'desde a confirmação da gravidez até 5 meses após o parto, que ainda não ocorreu (ADCT, art. 10, II, "b")') : "acidente" === a.tipo ? (e = a.alta ? iso(addM(pd(a.alta), 12)) : "9999-12-31", 
        o = "12 meses após a alta do auxílio-doença acidentário (Lei 8.213/1991, art. 118)" + (a.alta ? "" : "; alta ainda não informada")) : "cipa" === a.tipo ? (e = a.fim ? iso(addM(pd(a.fim), 12)) : "9999-12-31", 
        o = 'do registro da candidatura até 1 ano após o fim do mandato (ADCT, art. 10, II, "a"; CLT, art. 165)') : (e = a.fim || "9999-12-31", 
        o = a.obs || "estabilidade registrada pelo RH"), {
            ...a,
            ate: e,
            txt: o,
            rot: TIPOS_ESTAB[a.tipo] || "Estabilidade"
        };
    }).filter(a => (a.inicio || "0000") <= e && a.ate >= e);
}

function avisoEstabilidade(a, e, o) {
    const t = estabilidades(a, e);
    if (!t.length) return o();
    modal("Atenção: funcionário com estabilidade", `<p class="pill bad" style="white-space:normal">${esc(a.nome)} tem estabilidade provisória em ${fd(e)}.</p>\n    <ul style="line-height:1.6">${t.map(a => `<li><b>${a.rot}</b>${"9999-12-31" !== a.ate ? ` até <b>${fd(a.ate)}</b>` : ""}: ${a.txt}.</li>`).join("")}</ul>\n    <p>Dispensa sem justa causa nesse período é nula: a Justiça pode mandar reintegrar e pagar os salários do período, ou converter em indenização. Pedido de demissão de empregado estável só vale com assistência do sindicato (CLT, art. 500). A dispensa por justa causa continua possível, com prova robusta da falta grave.</p>`, {
        foot: '<button class="btn sec" data-close>Voltar e rever</button><button class="btn" id="es-seg" style="background:var(--bad)">Entendi, registrar mesmo assim</button>',
        onMount: e => $("#es-seg", e).onclick = () => {
            audit(`Desligamento de ${a.nome} registrado ciente da estabilidade (${t.map(a => a.rot).join(", ")})`), 
            closeModal(), o();
        }
    });
}

function alertasINSS() {
    const a = [], e = iso(addD(hoje(), -60));
    return ativos().forEach(o => {
        if (S.data.ocorr.some(a => a.colabId === o.id && "afast_inss" === a.tipo && !a.alta)) return;
        const t = S.data.ocorr.filter(a => a.colabId === o.id && "atestado" === a.tipo && (a.inicio || a.data) >= e && a.dias), s = {};
        t.forEach(a => {
            const e = (a => ((a.desc || "").match(/CID\s*([A-Z]\d{2}(\.\d)?)/i) || [])[1] || "")(a) || "sem CID";
            (s[e] = s[e] || []).push(a);
        }), Object.entries(s).forEach(([e, t]) => {
            const s = t.reduce((a, e) => a + e.dias, 0);
            if (s <= 15) return;
            const i = t.slice().sort((a, e) => (a.inicio || a.data).localeCompare(e.inicio || e.data));
            let n = 0, r = null;
            for (const a of i) {
                if (n + a.dias >= 16) {
                    r = iso(addD(pd(a.inicio || a.data), 15 - n));
                    break;
                }
                n += a.dias;
            }
            a.push({
                c: o,
                cid: e,
                tot: s,
                d16: r,
                l: t
            });
        });
    }), a;
}

function vAfast(a, e = S.afAba || "estab") {
    S.afAba = e;
    const o = podeEditar();
    a.innerHTML = `<div class="tabs">${[ [ "estab", "Estabilidades" ], [ "inss", "Afastamento INSS" ], [ "lic", "Licenças" ] ].map(([a, o]) => `<button class="${e === a ? "on" : ""}" data-a="${a}">${o}</button>`).join("")}</div><div id="af-b"></div>`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => vAfast(a, e.dataset.a));
    const t = $("#af-b", a), s = ativos().slice().sort((a, e) => a.nome.localeCompare(e.nome));
    if ("estab" === e) {
        const e = s.flatMap(a => estabilidades(a).map(e => ({
            c: a,
            e: e
        })));
        t.innerHTML = `<div class="row" style="margin-bottom:12px"><span class="hint">Quem tem estabilidade não pode ser dispensado sem justa causa. O sistema avisa ao registrar um desligamento.</span><span class="sp"></span>${o ? '<button class="btn" id="es-n">Registrar estabilidade</button>' : ""}</div>\n      ${e.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Tipo</th><th>Estável até</th><th>Base legal</th><th></th></tr></thead><tbody>${e.map(({c: a, e: e}) => `<tr><td><b>${esc(a.nome)}</b></td><td>${e.rot}</td><td>${"9999-12-31" === e.ate ? '<span class="pill warn">a definir</span>' : fd(e.ate)}</td><td class="hint">${e.txt}</td><td>${o ? `<button class="btn ghost sm" data-ee="${a.id}|${e.id}">Editar</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Ninguém com estabilidade ativa</b>Registre gestantes, retorno de acidente de trabalho e membros da CIPA.</div>'}`;
        const i = (e, o) => modal(o ? "Editar estabilidade" : "Registrar estabilidade", `<div class="grid"><div class="fld full"><label for="ee-c">Funcionário</label><select class="inp" id="ee-c" ${e ? "disabled" : ""}>${opts(s.map(a => [ a.id, a.nome ]), e ? e.id : "")}</select></div>\n        <div class="fld"><label for="ee-t">Tipo</label><select class="inp" id="ee-t">${opts(Object.entries(TIPOS_ESTAB), o ? o.tipo : "gestante")}</select></div><div class="fld"><label for="ee-i" id="ee-il">Início</label><input class="inp" type="date" id="ee-i" value="${o ? o.inicio : iso(hoje())}"></div>\n        <div class="fld" id="ee-pw"><label for="ee-p">Data do parto (quando ocorrer)</label><input class="inp" type="date" id="ee-p" value="${o && o.parto || ""}"></div><div class="fld" id="ee-aw"><label for="ee-a">Alta do INSS</label><input class="inp" type="date" id="ee-a" value="${o && o.alta || ""}"></div>\n        <div class="fld" id="ee-fw"><label for="ee-f" id="ee-fl">Fim</label><input class="inp" type="date" id="ee-f" value="${o && o.fim || ""}"></div><div class="fld full"><label for="ee-o">Observação</label><input class="inp" id="ee-o" value="${esc(o && o.obs || "")}"></div></div>`, {
            foot: (o ? '<button class="btn sec" id="ee-x" style="color:var(--bad)">Encerrar</button><span class="sp"></span>' : "") + '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ee-ok">Salvar</button>',
            onMount: t => {
                const s = () => {
                    const a = $("#ee-t", t).value;
                    $("#ee-pw", t).style.display = "gestante" === a ? "" : "none", $("#ee-aw", t).style.display = "acidente" === a ? "" : "none", 
                    $("#ee-fw", t).style.display = [ "cipa", "outra" ].includes(a) ? "" : "none", $("#ee-fl", t).textContent = "cipa" === a ? "Fim do mandato" : "Estável até", 
                    $("#ee-il", t).textContent = "gestante" === a ? "Confirmação da gravidez" : "cipa" === a ? "Registro da candidatura" : "Início";
                };
                $("#ee-t", t).onchange = s, s(), $("#ee-ok", t).onclick = () => {
                    const s = e || colabById($("#ee-c", t).value), i = {
                        id: o ? o.id : uid(),
                        tipo: $("#ee-t", t).value,
                        inicio: $("#ee-i", t).value,
                        parto: $("#ee-p", t).value,
                        alta: $("#ee-a", t).value,
                        fim: $("#ee-f", t).value,
                        obs: $("#ee-o", t).value.trim()
                    };
                    return s && i.inicio ? "outra" !== i.tipo || i.fim ? (s.estab = [ ...(s.estab || []).filter(a => a.id !== i.id), i ], 
                    save("colab"), audit(`Registrou estabilidade (${TIPOS_ESTAB[i.tipo]}) de ${s.nome}`), 
                    closeModal(), void vAfast(a, "estab")) : toast("Informe até quando vai a estabilidade.", !0) : toast("Informe o funcionário e a data de início.", !0);
                };
                const i = $("#ee-x", t);
                i && (i.onclick = () => {
                    e.estab = (e.estab || []).filter(a => a.id !== o.id), save("colab"), closeModal(), 
                    vAfast(a, "estab");
                });
            }
        }), n = $("#es-n", t);
        n && (n.onclick = () => i(null, null)), $$("[data-ee]", t).forEach(a => a.onclick = () => {
            const [e, o] = a.dataset.ee.split("|"), t = colabById(e);
            i(t, (t.estab || []).find(a => a.id === o));
        });
    } else if ("inss" === e) {
        const e = alertasINSS(), s = S.data.ocorr.filter(a => "afast_inss" === a.tipo && !a.alta).map(a => ({
            o: a,
            c: colabById(a.colabId)
        })).filter(a => a.c);
        t.innerHTML = `${e.length ? `<section class="panel"><h2>Encaminhar ao INSS</h2>${e.map(a => `<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line2)"><div style="flex:1"><b>${esc(a.c.nome)}</b><div class="hint">${a.tot} dias de atestado nos últimos 60 dias${"sem CID" !== a.cid ? ` pelo CID ${esc(a.cid)}` : " (sem CID informado: confira se é a mesma doença)"}. A empresa paga os 15 primeiros dias; a partir de <b>${fd(a.d16)}</b> o pagamento é do INSS (Lei 8.213/1991, art. 60, § 3º; Decreto 3.048/1999, art. 75).</div></div>${o ? `<button class="btn sm" data-ai="${a.c.id}|${a.d16}">Registrar afastamento</button>` : ""}</div>`).join("")}</section>` : ""}\n      <section class="panel"><h2>Afastados agora</h2>${s.length ? `<ul class="list">${s.map(({o: a, c: e}) => `<li><div class="t"><div><b>${esc(e.nome)}</b> · ${"B91" === a.especie ? "Acidentário (B91)" : "Doença (B31)"}</div><div>Desde ${fd(a.inicio)}${a.beneficio ? ` · benefício ${esc(a.beneficio)}` : ""}${a.previsto ? ` · retorno previsto ${fd(a.previsto)}` : ""}</div></div>${o ? `<button class="btn sec sm" data-ar="${a.id}">Registrar retorno</button>` : ""}</li>`).join("")}</ul>` : '<p class="hint" style="margin:0">Ninguém afastado pelo INSS.</p>'}</section>\n      <p class="note">Durante o afastamento, o salário não é pago pela empresa e os dias saem da folha automaticamente. No acidentário (B91), o FGTS continua sendo depositado e, na alta, começa a estabilidade de 12 meses.</p>`, 
        $$("[data-ai]", t).forEach(e => e.onclick = () => {
            const [o, t] = e.dataset.ai.split("|"), s = colabById(o);
            modal(`Afastamento INSS · ${s.nome}`, `<div class="grid"><div class="fld"><label for="ai-i">Início do afastamento (16º dia)</label><input class="inp" type="date" id="ai-i" value="${t}"></div><div class="fld"><label for="ai-e">Espécie</label><select class="inp" id="ai-e">${opts([ [ "B31", "Doença (B31)" ], [ "B91", "Acidente de trabalho (B91)" ] ], "B31")}</select></div>\n        <div class="fld"><label for="ai-b">Nº do benefício (se já tiver)</label><input class="inp" id="ai-b"></div><div class="fld"><label for="ai-p">Retorno previsto</label><input class="inp" type="date" id="ai-p"></div></div><p class="note">Acidente de trabalho exige a CAT, emitida até o 1º dia útil seguinte ao acidente (Lei 8.213/1991, art. 22).</p>`, {
                foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ai-ok">Registrar</button>',
                onMount: e => $("#ai-ok", e).onclick = () => {
                    const o = $("#ai-i", e).value;
                    if (!o) return toast("Informe o início.", !0);
                    S.data.ocorr.push({
                        id: uid(),
                        colabId: s.id,
                        tipo: "afast_inss",
                        data: o,
                        inicio: o,
                        dias: 3650,
                        especie: $("#ai-e", e).value,
                        beneficio: $("#ai-b", e).value.trim(),
                        previsto: $("#ai-p", e).value,
                        desc: `Afastamento pelo INSS (${$("#ai-e", e).value})`
                    }), save("ocorr"), audit(`Registrou afastamento INSS de ${s.nome}`), closeModal(), 
                    vAfast(a, "inss");
                }
            });
        }), $$("[data-ar]", t).forEach(e => e.onclick = () => {
            const o = S.data.ocorr.find(a => a.id === e.dataset.ar), t = colabById(o.colabId);
            modal(`Retorno de ${t.nome}`, `<div class="fld"><label for="ar-d">Data da alta (último dia de benefício)</label><input class="inp" type="date" id="ar-d" value="${iso(hoje())}"></div><p class="note">No retorno, faça o exame de retorno ao trabalho antes de o funcionário voltar à função (NR-7).</p>`, {
                size: "sm",
                foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ar-ok">Registrar retorno</button>',
                onMount: e => $("#ar-ok", e).onclick = () => {
                    const s = $("#ar-d", e).value;
                    if (!s || s < o.inicio) return toast("Data inválida.", !0);
                    o.alta = s, o.dias = diffD(pd(o.inicio), pd(s)) + 1, save("ocorr"), "B91" === o.especie && (t.estab = [ ...t.estab || [], {
                        id: uid(),
                        tipo: "acidente",
                        inicio: o.inicio,
                        alta: s
                    } ], save("colab")), audit(`Registrou retorno do INSS de ${t.nome}`), closeModal(), 
                    toast("B91" === o.especie ? `Retorno registrado. Estabilidade até ${fd(iso(addM(pd(s), 12)))}.` : "Retorno registrado."), 
                    vAfast(a, "inss");
                }
            });
        });
    } else {
        const e = S.data.ocorr.filter(a => TIPOS_LIC[a.tipo]).sort((a, e) => e.data.localeCompare(a.data)).slice(0, 40);
        t.innerHTML = `<div class="row" style="margin-bottom:12px"><span class="hint">As licenças são remuneradas pela empresa e não contam como falta no ponto. O salário-maternidade é pago pela empresa e compensado nas contribuições ao INSS.</span><span class="sp"></span>${o ? '<button class="btn" id="lc-n">Registrar licença</button>' : ""}</div>\n      ${e.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Licença</th><th>Período</th><th>Retorno</th></tr></thead><tbody>${e.map(a => `<tr><td><b>${esc((colabById(a.colabId) || {}).nome || "—")}</b></td><td>${TIPOS_LIC[a.tipo][0]}</td><td>${fd(a.inicio || a.data)} a ${fd(fimOc(a))} (${a.dias} dias)</td><td>${fd(iso(addD(pd(fimOc(a)), 1)))}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Nenhuma licença registrada</b></div>'}`;
        const i = $("#lc-n", t);
        i && (i.onclick = () => modal("Registrar licença", `<div class="grid"><div class="fld full"><label for="lc-c">Funcionário</label><select class="inp" id="lc-c">${opts(s.map(a => [ a.id, a.nome ]), "")}</select></div>\n        <div class="fld"><label for="lc-t">Licença</label><select class="inp" id="lc-t">${opts(Object.entries(TIPOS_LIC).map(([a, e]) => [ a, e[0] ]), "lic_maternidade")}</select></div><div class="fld"><label for="lc-i">Início</label><input class="inp" type="date" id="lc-i" value="${iso(hoje())}"></div>\n        <div class="fld"><label for="lc-d">Dias</label><input class="inp" type="number" min="1" id="lc-d" value="120"></div><div class="fld" id="lc-pw"><label for="lc-p">Data do parto</label><input class="inp" type="date" id="lc-p"></div><p class="hint full" id="lc-h"></p></div>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="lc-ok">Registrar</button>',
            onMount: e => {
                const o = () => {
                    const a = $("#lc-t", e).value, t = S.data.config.empresaCidada ? 1 : 0;
                    o.mx && o.t === a || ($("#lc-d", e).value = "lic_maternidade" === a && t ? 180 : "lic_paternidade" === a && t ? 20 : TIPOS_LIC[a][1]), 
                    o.t = a, o.mx = 1, $("#lc-pw", e).style.display = "lic_maternidade" === a ? "" : "none";
                    const s = parseInt($("#lc-d", e).value) || 1, i = $("#lc-i", e).value;
                    $("#lc-h", e).textContent = `${TIPOS_LIC[a][2]}.${i ? ` Retorno em ${fd(iso(addD(pd(i), s)))}.` : ""}`;
                };
                [ "#lc-t", "#lc-i", "#lc-d" ].forEach(a => $(a, e).addEventListener("input", o)), 
                o(), $("#lc-ok", e).onclick = () => {
                    const o = colabById($("#lc-c", e).value), t = $("#lc-t", e).value, s = $("#lc-i", e).value, i = parseInt($("#lc-d", e).value) || 0;
                    if (!o || !s || i < 1) return toast("Preencha funcionário, início e dias.", !0);
                    S.data.ocorr.push({
                        id: uid(),
                        colabId: o.id,
                        tipo: t,
                        data: s,
                        inicio: s,
                        dias: i,
                        desc: `${TIPOS_LIC[t][0]} de ${i} dias`
                    }), save("ocorr");
                    const n = $("#lc-p", e).value;
                    if ("lic_maternidade" === t && n) {
                        const a = (o.estab || []).find(a => "gestante" === a.tipo);
                        a ? a.parto = n : o.estab = [ ...o.estab || [], {
                            id: uid(),
                            tipo: "gestante",
                            inicio: iso(addM(pd(n), -9)),
                            parto: n
                        } ], save("colab");
                    }
                    audit(`Registrou ${TIPOS_LIC[t][0].toLowerCase()} de ${o.nome}`), closeModal(), 
                    vAfast(a, "lic");
                };
            }
        }));
    }
}

const SALFAM_PADRAO = {
    valor: 65,
    limite: 1906.04,
    ano: 2025
}, salFamTab = () => ({
    ...SALFAM_PADRAO,
    ...S.data.config.salFam || {}
});

function diasTrabalhoPrevistos(a, e) {
    const [o, t] = e.split("-").map(Number), s = new Date(o, t, 0).getDate();
    let i = 0;
    for (let e = 1; e <= s; e++) {
        const s = new Date(o, t - 1, e), n = iso(s);
        a.admissao && n < a.admissao || turnoDia(a, s, S.data.config) && !emFolga(a, n) && i++;
    }
    return i;
}

const vtPct = () => Math.max(0, Math.min(6, num((S.data.config || {}).vtPct ?? 6)));

function calcVT(a, e) {
    const o = diasTrabalhoPrevistos(a, e), t = r2(o * num(a.vtDia)), s = r2(Math.min(t, num(a.salario) * vtPct() / 100));
    return {
        dias: o,
        custo: t,
        desc: s,
        empresa: r2(t - s)
    };
}

function filhosSalFam(a, e) {
    const o = pd(e + "-01");
    return (a.dependentesLista || []).filter(a => "filho" === a.par && a.nasc && iso(addM(pd(a.nasc), 168)) > iso(o));
}

function calcSalFam(a, e, o) {
    const t = salFamTab(), s = filhosSalFam(a, e);
    return o > 0 && o <= t.limite && s.length ? r2(s.length * t.valor) : 0;
}

function calcPensoes(a, e, o, t) {
    const s = (S.data.pensoes || []).filter(e => e.colabId === a.id && !1 !== e.ativa);
    if (!s.length) return {
        tot: 0,
        l: []
    };
    let i = t, n = [];
    for (let t = 0; t < 6; t++) {
        n = s.map(a => ({
            p: a,
            v: r2("fixo" === a.base ? num(a.valor) : "sm" === a.base ? T().salMin * num(a.perc) / 100 : "bruto" === a.base ? e * num(a.perc) / 100 : Math.max(0, e - o - i) * num(a.perc) / 100)
        }));
        const t = n.reduce((a, e) => a + e.v, 0), r = calcIRRF(Math.max(0, e - t), o, a.dependentes || 0);
        if (Math.abs(r - i) < .01) break;
        i = r;
    }
    return {
        tot: r2(n.reduce((a, e) => a + e.v, 0)),
        l: n
    };
}

function diasAfastINSS(a, e) {
    const [o, t] = e.split("-").map(Number), s = new Date(o, t, 0).getDate();
    let i = 0;
    for (let e = 1; e <= s; e++) {
        const s = iso(new Date(o, t - 1, e));
        S.data.ocorr.some(e => e.colabId === a.id && "afast_inss" === e.tipo && (e.inicio || e.data) <= s && fimOc(e) >= s) && i++;
    }
    return Math.min(30, i === s ? 30 : i);
}

function atualizarExtrasFolha(a) {
    a.itens.forEach(e => {
        const o = colabById(e.colabId);
        if (!o) return;
        e.dep = o.dependentes || 0;
        const t = adicionaisFixos(o);
        e.adicFix = t.tot, e.adicDet = t.det, e.benDesc = r2(calcBenef(o, a.comp).reduce((a, e) => a + e.desc, 0)), 
        e.contrib = contribDoMes(o, a.comp), e.afastV = r2(num(e.sal) / 30 * diasAfastINSS(o, a.comp)), 
        e.pensao = 0, e.salFam = 0;
        const s = folhaItem(e), i = calcPensoes(o, s.base, s.inss, s.irrf);
        e.pensao = i.tot, e.pensaoDet = i.l.map(a => ({
            nome: a.p.beneficiario,
            v: a.v
        })), e.salFam = calcSalFam(o, a.comp, folhaItem(e).base);
    });
}

function vBenef(a, e = S.bnAba || "vt", o = S.bnComp || iso(addM(hoje(), 1)).slice(0, 7)) {
    S.bnAba = e, S.bnComp = o;
    const t = podeEditar();
    a.innerHTML = `<div class="tabs">${[ [ "vt", "Vale-transporte" ], [ "sf", "Salário-família" ], [ "pa", "Pensão alimentícia" ], [ "ad", "Adicionais" ], [ "bf", "Planos e refeição" ], [ "ca", "Contribuição assistencial" ] ].map(([a, o]) => `<button class="${e === a ? "on" : ""}" data-a="${a}">${o}</button>`).join("")}</div><div id="bn-b"></div>`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => vBenef(a, e.dataset.a));
    const s = $("#bn-b", a), i = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome));
    if ("ad" === e) return vAdicionais(s, a);
    if ("bf" === e) return vBeneficios(s);
    if ("ca" === e) return vContrib(s);
    if ("vt" === e) {
        const e = i.map(a => ({
            c: a,
            k: calcVT(a, o)
        })), n = e.filter(a => num(a.c.vtDia) > 0).reduce((a, e) => ({
            custo: a.custo + e.k.custo,
            desc: a.desc + e.k.desc
        }), {
            custo: 0,
            desc: 0
        }), r = S.data.folhas.find(a => !a.tipo && a.comp === o), d = (S.data.config.vtLanc || {})[o];
        s.innerHTML = `<div class="row" style="margin-bottom:12px"><input class="inp" type="month" id="vt-c" value="${o}" style="width:auto" aria-label="Mês"><label class="hint" for="vt-p" style="display:flex;align-items:center;gap:6px">Desconto do funcionário <input class="inp" id="vt-p" type="number" min="0" max="6" step="0.5" value="${vtPct()}" style="width:76px;text-align:right" ${t ? "" : "disabled"}> % do salário-base</label><span class="hint">Dias pela escala de cada um, sem folgas, férias, afastamentos e licenças.</span><span class="sp"></span><button class="btn sec" id="vt-csv">Pedido de compra (CSV)</button>${t ? `<button class="btn" id="vt-f" ${d ? "disabled" : ""}>${d ? "Desconto já lançado" : "Lançar desconto na folha"}</button>` : ""}</div>\n      <div class="kpis" style="margin-bottom:12px"><div class="kpi"><b>${brl(n.custo)}</b><span>compra do mês</span></div><div class="kpi"><b>${brl(n.desc)}</b><span>descontado dos funcionários</span></div><div class="kpi"><b>${brl(n.custo - n.desc)}</b><span>custo da empresa</span></div></div>\n      <div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th class="n">Valor por dia (ida e volta)</th><th class="n">Dias</th><th class="n">Compra</th><th class="n">Desconto (${String(vtPct()).replace(".", ",")}%)</th></tr></thead><tbody>${e.map(({c: a, k: e}) => `<tr><td><b>${esc(a.nome)}</b><div class="hint">${esc(a.cargo || "")}</div></td><td class="n"><input class="inp" style="width:110px;text-align:right" type="number" step="0.01" min="0" data-vd="${a.id}" value="${a.vtDia || ""}" placeholder="não usa" ${t ? "" : "disabled"}></td><td class="n">${num(a.vtDia) ? e.dias : "—"}</td><td class="n">${num(a.vtDia) ? brl(e.custo) : "—"}</td><td class="n">${num(a.vtDia) ? brl(e.desc) : "—"}</td></tr>`).join("")}</tbody></table></div>\n      <p class="note">A empresa escolhe a porcentagem de desconto, de 0% a 6% do salário-base (o máximo permitido pela Lei 7.418/1985, art. 4º), sempre limitado ao valor comprado. Com ${String(vtPct()).replace(".", ",")}%, o sistema calcula sozinho o desconto de cada um. Quem não informar valor por dia fica sem vale-transporte. ${r ? "" : `Gere a folha de ${mesNome(o)} para lançar o desconto.`}</p>`, 
        $("#vt-c", s).onchange = e => vBenef(a, "vt", e.target.value);
        const l = $("#vt-p", s);
        l && (l.onchange = () => {
            const e = num(l.value);
            if (e < 0 || e > 6) return toast("A lei permite descontar de 0% a 6% do salário-base.", !0), 
            void (l.value = vtPct());
            S.data.config.vtPct = e, save("config"), audit(`Definiu o desconto do vale-transporte em ${e}%`), 
            vBenef(a, "vt", o);
        }), $$("[data-vd]", s).forEach(e => e.onchange = () => {
            colabById(e.dataset.vd).vtDia = num(e.value), save("colab"), vBenef(a, "vt", o);
        }), $("#vt-csv", s).onclick = () => baixar(`vale_transporte_${o}.csv`, "\ufeffFuncionário;CPF;Dias;Valor por dia;Total\n" + e.filter(a => num(a.c.vtDia)).map(a => [ a.c.nome, a.c.cpf || "", a.k.dias, String(a.c.vtDia).replace(".", ","), String(a.k.custo).replace(".", ",") ].join(";")).join("\n"), "text/csv");
        const c = $("#vt-f", s);
        c && (c.onclick = () => {
            if (!r || r.fechada) return toast(r ? "A folha deste mês está fechada." : `Gere a folha de ${mesNome(o)} primeiro.`, !0);
            let t = 0;
            e.filter(a => num(a.c.vtDia)).forEach(a => {
                const e = r.itens.find(e => e.colabId === a.c.id);
                e && (e.desc = r2(num(e.desc) + a.k.desc), t += a.k.desc);
            }), S.data.config.vtLanc = {
                ...S.data.config.vtLanc || {},
                [o]: !0
            }, save("folhas"), save("config"), audit(`Lançou desconto de vale-transporte de ${mesNome(o)}`), 
            toast(`${brl(t)} de desconto lançado na folha.`), vBenef(a, "vt", o);
        });
    } else if ("sf" === e) {
        const e = salFamTab(), o = iso(hoje()).slice(0, 7), n = i.map(a => ({
            c: a,
            f: filhosSalFam(a, o),
            v: calcSalFam(a, o, num(a.salario))
        })).filter(a => a.f.length);
        s.innerHTML = `<section class="panel"><div class="row"><div style="flex:1"><b>${brl(e.valor)} por filho</b> até 14 anos (ou inválido de qualquer idade) para remuneração até <b>${brl(e.limite)}</b>.<div class="hint">Valores de ${e.ano}. O governo atualiza todo ano por portaria; confira e ajuste.</div></div>${t && can("admin", "rh") ? '<button class="btn sec sm" id="sf-e">Alterar valores</button>' : ""}</div></section>\n      ${n.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Filhos até 14 anos</th><th class="n">Salário</th><th class="n">Salário-família</th></tr></thead><tbody>${n.map(a => `<tr><td><b>${esc(a.c.nome)}</b></td><td>${a.f.map(a => esc(a.nome.split(" ")[0])).join(", ")}</td><td class="n">${brl(a.c.salario)}</td><td class="n">${a.v ? brl(a.v) : '<span class="hint">acima do limite</span>'}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Ninguém com filhos até 14 anos cadastrados</b>Os dependentes vêm do cadastro e da atualização feita pelo portal.</div>'}\n      <p class="note">O valor entra sozinho na folha, como provento sem desconto de INSS e IRRF, e a empresa compensa nas contribuições ao INSS (Lei 8.213/1991, arts. 65 a 68). Exige certidão de nascimento e, anualmente, atestado de vacinação (até 6 anos) e comprovante de frequência escolar (a partir de 7 anos).</p>`;
        const r = $("#sf-e", s);
        r && (r.onclick = () => modal("Valores do salário-família", `<div class="grid"><div class="fld"><label for="sf-v">Valor por filho (R$)</label><input class="inp" type="number" step="0.01" id="sf-v" value="${e.valor}"></div><div class="fld"><label for="sf-l">Remuneração até (R$)</label><input class="inp" type="number" step="0.01" id="sf-l" value="${e.limite}"></div><div class="fld"><label for="sf-a">Ano</label><input class="inp" type="number" id="sf-a" value="${e.ano}"></div></div>`, {
            size: "sm",
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="sf-ok">Salvar</button>',
            onMount: e => $("#sf-ok", e).onclick = () => {
                S.data.config.salFam = {
                    valor: num($("#sf-v", e).value),
                    limite: num($("#sf-l", e).value),
                    ano: parseInt($("#sf-a", e).value)
                }, save("config"), audit("Atualizou os valores do salário-família"), closeModal(), 
                vBenef(a, "sf");
            }
        }));
    } else {
        const e = (S.data.pensoes || []).filter(a => colabById(a.colabId)), o = {
            liquido: "% dos rendimentos líquidos (bruto − INSS − IRRF)",
            bruto: "% dos rendimentos brutos",
            sm: "% do salário mínimo",
            fixo: "Valor fixo"
        };
        s.innerHTML = `<div class="row" style="margin-bottom:12px"><span class="hint">Cadastre conforme o ofício judicial. O desconto entra sozinho na folha e reduz a base do IRRF (Lei 9.250/1995, art. 4º, II).</span><span class="sp"></span>${t ? '<button class="btn" id="pa-n">Cadastrar pensão</button>' : ""}</div>\n      ${e.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Beneficiário</th><th>Cálculo</th><th>Incide em</th><th>Pagamento</th><th></th></tr></thead><tbody>${e.map(a => `<tr><td><b>${esc(colabById(a.colabId).nome)}</b>${!1 === a.ativa ? ' <span class="pill mut">encerrada</span>' : ""}</td><td>${esc(a.beneficiario)}<div class="hint">${esc(a.processo ? "Processo " + a.processo : "")}</div></td><td>${"fixo" === a.base ? brl(a.valor) : `${(+a.perc).toLocaleString("pt-BR")}% · ${o[a.base].replace(/^% d?o?s? ?/, "")}`}</td><td class="hint">folha${a.ferias ? ", férias" : ""}${a.d13 ? ", 13º" : ""}${a.resc ? ", rescisão" : ""}</td><td class="hint">${esc(a.pagamento || "—")}</td><td>${t ? `<button class="btn ghost sm" data-pe="${a.id}">Editar</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Nenhuma pensão cadastrada</b></div>'}\n      <p class="note">Gere o comprovante mensal para o beneficiário pelo botão Editar. Férias, 13º e rescisão: aplique o mesmo percentual nos recibos quando o ofício determinar.</p>`;
        const n = e => modal(e ? "Editar pensão" : "Cadastrar pensão alimentícia", `<div class="grid"><div class="fld full"><label for="pe-c">Funcionário</label><select class="inp" id="pe-c" ${e ? "disabled" : ""}>${opts(i.map(a => [ a.id, a.nome ]), e ? e.colabId : "")}</select></div>\n        <div class="fld"><label for="pe-b">Beneficiário(a)</label><input class="inp" id="pe-b" value="${esc(e ? e.beneficiario : "")}"></div><div class="fld"><label for="pe-r">Representante legal (se menor)</label><input class="inp" id="pe-r" value="${esc(e && e.representante || "")}"></div>\n        <div class="fld"><label for="pe-t">Cálculo</label><select class="inp" id="pe-t">${opts(Object.entries(o), e ? e.base : "liquido")}</select></div><div class="fld"><label for="pe-p">Percentual ou valor</label><input class="inp" type="number" step="0.01" min="0" id="pe-p" value="${e ? "fixo" === e.base ? e.valor : e.perc : ""}"></div>\n        <div class="fld"><label for="pe-pr">Nº do processo</label><input class="inp" id="pe-pr" value="${esc(e && e.processo || "")}"></div><div class="fld"><label for="pe-pg">Conta ou PIX do beneficiário</label><input class="inp" id="pe-pg" value="${esc(e && e.pagamento || "")}"></div>\n        <label class="row hint"><input type="checkbox" id="pe-f" ${!e || e.ferias ? "checked" : ""}> Férias</label><label class="row hint"><input type="checkbox" id="pe-13" ${!e || e.d13 ? "checked" : ""}> 13º salário</label><label class="row hint"><input type="checkbox" id="pe-rs" ${!e || e.resc ? "checked" : ""}> Rescisão</label></div>`, {
            foot: (e ? `<button class="btn sec" id="pe-cp">Comprovante do mês</button><button class="btn sec" id="pe-x">${!1 === e.ativa ? "Reativar" : "Encerrar"}</button><span class="sp"></span>` : "") + '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pe-ok">Salvar</button>',
            onMount: o => {
                $("#pe-ok", o).onclick = () => {
                    const t = $("#pe-t", o).value, s = num($("#pe-p", o).value), i = {
                        colabId: e ? e.colabId : $("#pe-c", o).value,
                        beneficiario: $("#pe-b", o).value.trim(),
                        representante: $("#pe-r", o).value.trim(),
                        base: t,
                        perc: "fixo" === t ? 0 : s,
                        valor: "fixo" === t ? s : 0,
                        processo: $("#pe-pr", o).value.trim(),
                        pagamento: $("#pe-pg", o).value.trim(),
                        ferias: $("#pe-f", o).checked,
                        d13: $("#pe-13", o).checked,
                        resc: $("#pe-rs", o).checked
                    };
                    return i.colabId && i.beneficiario && s ? "fixo" !== t && s > 100 ? toast("Percentual acima de 100%.", !0) : (S.data.pensoes = S.data.pensoes || [], 
                    e ? Object.assign(e, i) : S.data.pensoes.push({
                        id: uid(),
                        ativa: !0,
                        ...i
                    }), save("pensoes"), audit(`${e ? "Alterou" : "Cadastrou"} pensão alimentícia de ${colabById(i.colabId).nome}`), 
                    closeModal(), void vBenef(a, "pa")) : toast("Informe funcionário, beneficiário e o percentual ou valor.", !0);
                };
                const t = $("#pe-x", o);
                t && (t.onclick = () => {
                    e.ativa = !1 === e.ativa, save("pensoes"), closeModal(), vBenef(a, "pa");
                });
                const s = $("#pe-cp", o);
                s && (s.onclick = () => {
                    const a = iso(hoje()).slice(0, 7), o = S.data.folhas.filter(a => !a.tipo).sort((a, e) => e.comp.localeCompare(a.comp))[0], t = o && o.itens.find(a => a.colabId === e.colabId), s = colabById(e.colabId), i = S.data.config.empresa || {}, n = t && ((t.pensaoDet || []).find(a => a.nome === e.beneficiario) || {}).v || 0;
                    printDoc("Comprovante de pensão alimentícia", `<h2>Comprovante de desconto de pensão alimentícia</h2><p>${esc(i.nome || S.tenant.nome)}, CNPJ ${esc(i.cnpj || "—")}, declara que descontou da remuneração de <b>${esc(s.nome)}</b>, CPF ${esc(s.cpf || "—")}, referente a <b>${mesNome(o ? o.comp : a)}</b>, a pensão alimentícia de <b>${brl(n)}</b> em favor de <b>${esc(e.beneficiario)}</b>${e.representante ? `, representado(a) por ${esc(e.representante)}` : ""}, conforme ${e.processo ? `o processo nº ${esc(e.processo)}` : "determinação judicial"}${e.pagamento ? `, com depósito em ${esc(e.pagamento)}` : ""}.</p><p>${esc(i.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR")}.</p><div class="ass"><div>${esc(i.responsavel || i.nome || "")}</div></div>`);
                });
            }
        }), r = $("#pa-n", s);
        r && (r.onclick = () => n(null)), $$("[data-pe]", s).forEach(a => a.onclick = () => n(S.data.pensoes.find(e => e.id === a.dataset.pe)));
    }
}

function conferirFolha(a, e) {
    atualizarExtrasFolha(a);
    const o = S.data.folhas.filter(e => !e.tipo && e.comp < a.comp).sort((a, e) => e.comp.localeCompare(a.comp))[0], t = [];
    if (a.itens.forEach(a => {
        const e = colabById(a.colabId) || {
            nome: a.nome
        }, s = folhaItem(a), i = o && o.itens.find(e => e.colabId === a.colabId), n = i && folhaItem(i);
        s.bruto > 0 && 0 === s.inss && t.push([ e.nome, "INSS zerado com salário a receber" ]), 
        a.ponto || "pj" === e.tipo || t.push([ e.nome, "Ponto não importado nesta folha" ]), 
        n && n.liq > 0 && Math.abs(s.liq - n.liq) / n.liq > .3 && t.push([ e.nome, `Líquido ${s.liq > n.liq ? "subiu" : "caiu"} ${Math.round(Math.abs(s.liq - n.liq) / n.liq * 100)}% (${brl(n.liq)} → ${brl(s.liq)})` ]), 
        i && num(i.sal) !== num(a.sal) && t.push([ e.nome, `Salário mudou de ${brl(i.sal)} para ${brl(a.sal)}` ]), 
        o && !i && t.push([ e.nome, "Não estava na folha anterior (admissão?)" ]), s.liq < 0 && t.push([ e.nome, "Líquido negativo" ]), 
        num(a.afastV) > 0 && t.push([ e.nome, `Dias de afastamento INSS descontados: ${brl(a.afastV)}` ]);
    }), o && o.itens.forEach(e => {
        a.itens.some(a => a.colabId === e.colabId) || t.push([ (colabById(e.colabId) || {
            nome: e.nome
        }).nome, "Estava na folha anterior e não está nesta (desligamento?)" ]);
    }), !t.length) return confirmar(`Conferência sem alertas. Fechar a folha de ${mesNome(a.comp)}? Os valores ficam travados para edição.`, e, "Fechar folha");
    modal(`Conferência da folha de ${mesNome(a.comp)}`, `<p class="hint" style="margin-top:0">${t.length} ponto(s) para revisar antes de fechar${o ? `, comparando com ${mesNome(o.comp)}` : ""}:</p><div class="tbl-wrap"><table><tbody>${t.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td></tr>`).join("")}</tbody></table></div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Voltar e revisar</button><button class="btn" id="cf-fx">Conferi, fechar a folha</button>',
        onMount: o => $("#cf-fx", o).onclick = () => {
            closeModal(), audit(`Fechou a folha de ${mesNome(a.comp)} com ${t.length} alerta(s) conferido(s)`), 
            e();
        }
    });
}

const PASSOS_RESC = [ [ "carta", "Carta de desligamento entregue e assinada" ], [ "aviso", "Aviso prévio definido (trabalhado ou indenizado)" ], [ "trct", "TRCT assinado pelo empregado" ], [ "pago", "Verbas rescisórias pagas" ], [ "fgts", "Guia rescisória do FGTS Digital paga" ], [ "sd", "Seguro-desemprego comunicado (Empregador Web)" ], [ "esocial", "Desligamento enviado ao eSocial (S-2299)" ], [ "docs", "Documentos entregues ao empregado" ], [ "aso", "Exame demissional feito (ou dispensado pela NR-7)" ], [ "devol", "Uniforme, crachá, chaves e aparelhos devolvidos" ], [ "epi", "EPIs devolvidos ou baixados" ], [ "acessos", "Acessos retirados (sistemas, e-mail, grupos de WhatsApp)" ], [ "arq", "Documentos arquivados na pasta do funcionário" ] ];

function painelPrazosResc(a) {
    const e = S.data.colab.filter(a => "desligado" === a.status && a.desligamento && diffD(pd(a.desligamento), hoje()) <= 40 && PASSOS_RESC.some(([e]) => !(a.rescPassos || {})[e])).sort((a, e) => a.desligamento.localeCompare(e.desligamento));
    e.length && (a.insertAdjacentHTML("afterbegin", `<section class="panel"><h2>Checklist de desligamento</h2>${e.map(a => {
        const e = iso(addD(pd(a.desligamento), 10)), o = diffD(hoje(), pd(e)), t = a.rescPassos || {}, s = /sem justa|acordo/i.test(a.motivoDeslig || "");
        return `<div style="padding:10px 0;border-bottom:1px solid var(--line2)"><div class="row"><b style="flex:1">${esc(a.nome)} <span class="hint" style="font-weight:500">${PASSOS_RESC.filter(([a]) => ("sd" !== a || s) && t[a]).length} de ${PASSOS_RESC.filter(([a]) => "sd" !== a || s).length} itens</span></b><span class="pill ${t.pago ? "ok" : o < 0 ? "bad" : o <= 3 ? "warn" : "mut"}">${t.pago ? "pago" : o < 0 ? `pagamento atrasado ${-o} dia(s)` : `pagar até ${fd(e)}`}</span></div>\n      <div class="hint">Desligado em ${fd(a.desligamento)} · ${esc(a.motivoDeslig || "")}. Prazo de 10 dias para pagar e entregar os documentos (CLT, art. 477, § 6º); atraso gera multa de um salário (§ 8º).</div>\n      <div class="row" style="flex-wrap:wrap;gap:6px 14px;margin-top:6px">${PASSOS_RESC.filter(([a]) => "sd" !== a || s).map(([e, o]) => `<label class="row hint" style="gap:6px"><input type="checkbox" data-rp="${a.id}|${e}" ${t[e] ? "checked" : ""} ${podeEditar() ? "" : "disabled"}> ${o}</label>`).join("")}</div></div>`;
    }).join("")}</section>`), $$("[data-rp]", a).forEach(a => a.onchange = () => {
        const [e, o] = a.dataset.rp.split("|"), t = colabById(e);
        t.rescPassos = {
            ...t.rescPassos || {},
            [o]: a.checked ? iso(hoje()) : null
        }, save("colab"), audit(`Rescisão de ${t.nome}: ${PASSOS_RESC.find(a => a[0] === o)[1]} ${a.checked ? "concluído" : "reaberto"}`);
    }));
}

const padF = (a, e, o = " ", t = !1) => (a = (a = String(null == a ? "" : a)).length > e ? a.slice(0, e) : a, 
t ? a.padStart(e, o) : a.padEnd(e, o)), semAc = a => String(a || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7E]/g, ""), fuso = () => {
    const a = -(new Date).getTimezoneOffset();
    return (a >= 0 ? "+" : "-") + String(Math.floor(Math.abs(a) / 60)).padStart(2, "0") + String(Math.abs(a) % 60).padStart(2, "0");
}, dhIso = a => `${iso(a)}T${String(a.getHours()).padStart(2, "0")}:${String(a.getMinutes()).padStart(2, "0")}:00${fuso()}`;

async function sha256hex(a) {
    const e = await crypto.subtle.digest("SHA-256", (new TextEncoder).encode(a));
    return [ ...new Uint8Array(e) ].map(a => a.toString(16).padStart(2, "0")).join("");
}

function marcacoesPeriodo(a, e) {
    const o = [];
    return S.data.ponto.filter(o => o.data >= a && o.data <= e).forEach(a => {
        const e = colabById(a.colabId);
        e && (e.cpf || "").replace(/\D/g, "") && (a.marc || []).slice().sort().forEach(t => {
            const s = (a.ev || {})[t] || {};
            o.push({
                c: e,
                data: a.data,
                h: t,
                ev: s,
                ajuste: !!a.ajustado
            });
        });
    }), o.sort((a, e) => (a.data + a.h).localeCompare(e.data + e.h) || a.c.nome.localeCompare(e.c.nome));
}

async function gerarAFD(a, e) {
    const o = S.data.config.empresa || {}, t = S.data.config.repp || {}, s = (o.cnpj || "").replace(/\D/g, ""), i = (t.devDoc || s).replace(/\D/g, ""), n = [];
    n.push("0000000001" + (11 === s.length ? "2" : "1") + padF(s, 14, "0", !0) + padF("", 14) + padF(semAc(o.nome || S.tenant.nome), 150) + padF(semAc(t.inpi || ""), 17) + a + e + dhIso(new Date) + "003" + (11 === i.length ? "2" : "1") + padF(i, 14, "0", !0) + padF("", 30) + padF("", 4));
    let r = 0, d = "";
    for (const o of marcacoesPeriodo(a, e)) {
        r++;
        const [a, e] = o.h.split(":").map(Number), t = pd(o.data);
        t.setHours(a, e, 0, 0);
        const s = o.ev.em ? new Date(o.ev.em) : t, i = padF(r, 9, "0", !0) + "7" + dhIso(t) + padF(o.c.cpf.replace(/\D/g, ""), 12, "0", !0) + dhIso(isNaN(s) ? t : s) + (o.ev.totem ? "04" : o.ev.web ? "02" : "01") + (o.ev.off ? "1" : "0");
        d = await sha256hex(i + d), n.push(i + d);
    }
    return n.push("999999999" + padF(0, 9, "0", !0).repeat(5) + padF(r, 9, "0", !0) + "9"), 
    {
        txt: n.join("\r\n") + "\r\n",
        n: r
    };
}

function gerarAEJ(a, e) {
    const o = S.data.config.empresa || {}, t = S.data.config.repp || {}, s = (o.cnpj || "").replace(/\D/g, ""), i = S.data.config, n = [], r = {}, d = (a, ...e) => {
        r[a] = (r[a] || 0) + 1, n.push([ a, ...e ].map(a => semAc(a)).join("|"));
    };
    d("01", 11 === s.length ? "2" : "1", s, "", "", o.nome || S.tenant.nome, a, e, dhIso(new Date), "001"), 
    d("02", "1", "3", t.inpi || "");
    const l = marcacoesPeriodo(a, e), c = [ ...new Set(l.map(a => a.c.id)) ], p = {}, m = {};
    c.forEach((a, e) => {
        const o = colabById(a);
        p[a] = String(e + 1), d("03", p[a], o.cpf.replace(/\D/g, ""), o.nome);
    }), c.forEach(a => {
        const e = colabById(a), o = escalaDe(e, i);
        if (m[o.id || o.nome]) return;
        m[o.id || o.nome] = String(Object.keys(m).length + 1);
        const t = [ 1, 2, 3, 4, 5, 6, 0 ].map(a => {
            let o = hoje();
            for (;o.getDay() !== a; ) o = addD(o, 1);
            return turnoDia({
                ...e,
                excecoes: {}
            }, o, i);
        }).find(Boolean);
        d("04", m[o.id || o.nome], t ? String(Math.round(semanalMin(o) / 6)) : "0", t ? t.ent.replace(":", "") : "", t && t.ini ? t.ini.replace(":", "") : "", t && t.fim ? t.fim.replace(":", "") : "", t ? t.sai.replace(":", "") : "");
    });
    const u = {};
    return l.forEach(a => {
        const e = a.c.id + a.data;
        u[e] = (u[e] || 0) + 1;
        const o = escalaDe(a.c, i);
        d("05", p[a.c.id], `${a.data}T${a.h}:00${fuso()}`, "1", u[e] % 2 ? "E" : "S", String(Math.ceil(u[e] / 2)), a.ajuste ? "I" : "O", m[o.id || o.nome] || "1", a.ajuste ? "Ajuste aprovado pelo RH" : "");
    }), S.data.ocorr.filter(o => [ "atestado", "abono", "suspensao", "falta" ].includes(o.tipo) && (o.inicio || o.data) <= e && (o.inicio || o.data) >= a && p[o.colabId]).forEach(a => d("07", p[a.colabId], "falta" === a.tipo || "suspensao" === a.tipo ? "2" : "1", a.inicio || a.data, String(480 * (a.dias || 1)), "")), 
    d("08", "NEXUM RH", void 0 !== NEXUM && NEXUM.versao || "1", 11 === (t.devDoc || s).replace(/\D/g, "").length ? "2" : "1", (t.devDoc || s).replace(/\D/g, ""), t.devNome || "NEXUM RH", t.devEmail || ""), 
    n.push([ "99", ...[ "01", "02", "03", "04", "05", "06", "07", "08" ].map(a => String(r[a] || 0)) ].join("|")), 
    {
        txt: n.join("\r\n") + "\r\n",
        n: l.length
    };
}

function modalFiscal() {
    const a = S.data.config.repp || {}, e = iso(addD(hoje(), -1));
    modal("Arquivos fiscais do ponto (Portaria 671)", `<p class="hint" style="margin-top:0">O AFD traz todas as marcações com numeração sequencial (NSR) e código de integridade encadeado. O AEJ traz a jornada tratada: vínculos, horários, marcações, ausências e ajustes. Entregue à fiscalização quando solicitado.</p>\n    <div class="grid"><div class="fld"><label for="af-i">De</label><input class="inp" type="date" id="af-i" value="${e.slice(0, 8) + "01"}"></div><div class="fld"><label for="af-f">Até</label><input class="inp" type="date" id="af-f" value="${e}"></div>\n    <div class="fld"><label for="af-n">Nº de registro do programa no INPI</label><input class="inp" id="af-n" value="${esc(a.inpi || "")}" placeholder="Opcional até obter o registro"></div>\n    <div class="fld"><label for="af-d">CNPJ/CPF do desenvolvedor do programa</label><input class="inp" id="af-d" value="${esc(a.devDoc || "")}" placeholder="Em branco = CNPJ da empresa"></div></div>\n    <p class="note">Para o ponto pelo celular valer como REP-P, a Portaria 671 também exige o registro do programa no INPI, o atestado técnico e termo de responsabilidade do desenvolvedor, e a assinatura digital dos arquivos com certificado ICP-Brasil (e-CNPJ). Os arquivos seguem os leiautes dos Anexos V e VI; confira com o seu contador antes de entregar.</p>`, {
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="af-aej">Baixar AEJ</button><button class="btn" id="af-afd">Baixar AFD</button>',
        onMount: a => {
            const e = () => {
                const e = $("#af-i", a).value, o = $("#af-f", a).value;
                return S.data.config.repp = {
                    ...S.data.config.repp || {},
                    inpi: $("#af-n", a).value.trim(),
                    devDoc: $("#af-d", a).value.trim()
                }, save("config"), !e || !o || e > o ? (toast("Período inválido.", !0), null) : (S.data.config.empresa || {}).cnpj ? [ e, o ] : (toast("Informe o CNPJ em Configurações > Empresa.", !0), 
                null);
            }, o = () => ((S.data.config.empresa || {}).cnpj || "").replace(/\D/g, "");
            $("#af-afd", a).onclick = async () => {
                const a = e();
                if (!a) return;
                const t = await gerarAFD(...a);
                baixar(`AFD_${o()}_${a[0]}_${a[1]}.txt`, t.txt, "text/plain"), audit(`Gerou AFD de ${fd(a[0])} a ${fd(a[1])}`), 
                toast(`AFD gerado com ${t.n} marcações.`);
            }, $("#af-aej", a).onclick = () => {
                const a = e();
                if (!a) return;
                const t = gerarAEJ(...a);
                baixar(`AEJ_${o()}_${a[0]}_${a[1]}.txt`, t.txt, "text/plain"), audit(`Gerou AEJ de ${fd(a[0])} a ${fd(a[1])}`), 
                toast(`AEJ gerado com ${t.n} marcações.`);
            };
        }
    });
}
