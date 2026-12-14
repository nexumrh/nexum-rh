function vFolhaMensal(a, e = S.folhaComp || iso(hoje()).slice(0, 7)) {
    S.folhaComp = e;
    let o = S.data.folhas.find(a => !a.tipo && a.comp === e);
    if (o && !o.fechada) try {
        atualizarExtrasFolha(o);
    } catch (a) {
        console.warn(a);
    }
    a.innerHTML = `<div class="row" style="margin-bottom:16px"><label class="hint" for="fo-comp">Competência</label><input class="inp" type="month" id="fo-comp" value="${e}" style="width:auto"><span class="sp"></span><div id="fo-acts" class="row"></div></div><div id="fo-body"></div>`, 
    $("#fo-comp", a).onchange = e => vFolhaMensal(a, e.target.value);
    const t = $("#fo-body", a), s = $("#fo-acts", a);
    if (!o) {
        t.innerHTML = `<div class="panel empty"><b>Folha de ${mesNome(e)} ainda não gerada</b>A folha é montada com os colaboradores CLT ativos e seus salários atuais.<div style="margin-top:14px">${podeEditar() ? '<button class="btn" id="fo-gerar">Gerar folha</button>' : ""}</div></div>`;
        const o = $("#fo-gerar", t);
        return void (o && (o.onclick = () => {
            const o = ativos().filter(a => "pj" !== a.tipo);
            if (!o.length) return toast("Não há colaboradores CLT ativos.", !0);
            S.data.folhas.push({
                id: uid(),
                comp: e,
                fechada: !1,
                itens: o.map(a => ({
                    colabId: a.id,
                    nome: a.nome,
                    cargo: a.cargo,
                    sal: num(a.salario),
                    dep: a.dependentes || 0,
                    adic: 0,
                    desc: descAdiant(a.id, e),
                    adiant: descAdiant(a.id, e)
                }))
            }), save("folhas"), audit(`Gerou a folha de ${mesNome(e)}`), vFolhaMensal(a, e);
        }));
    }
    const i = podeEditar() && !o.fechada, n = () => {
        const a = {
            bruto: 0,
            inss: 0,
            irrf: 0,
            desc: 0,
            liq: 0,
            fgts: 0
        }, e = o.itens.map((e, o) => {
            const t = folhaItem(e);
            return Object.keys(a).forEach(e => a[e] += t[e]), `<tr data-fc="${e.colabId}">\n      <td><b>${esc(e.nome)}</b><div class="hint">${esc(e.cargo || "")}</div></td><td class="n">${brl(e.sal)}</td>\n      <td class="n">${i ? `<input class="inp" data-i="${o}" data-k="adic" value="${e.adic ? String(e.adic).replace(".", ",") : ""}" placeholder="0,00" aria-label="Adicionais">` : brl(e.adic)}</td>\n      <td class="n">${e.ponto ? `<button class="btn ghost sm" data-pt="${o}">${(() => {
                const a = rubricasPonto(e), o = a.filter(a => "p" === a[2]).reduce((a, e) => a + e[1], 0), t = a.filter(a => "d" === a[2]).reduce((a, e) => a + e[1], 0);
                return (o ? "+" + brl(o) : "") + (o && t ? " " : "") + (t ? "−" + brl(t) : "") || "sem valores";
            })()}</button>` : '<span class="hint">—</span>'}</td>\n      <td class="n">${brl(t.inss)}</td><td class="n">${brl(t.irrf)}</td>\n      <td class="n">${i ? `<input class="inp" data-i="${o}" data-k="desc" value="${e.desc ? String(e.desc).replace(".", ",") : ""}" placeholder="0,00" aria-label="Outros descontos">` : brl(e.desc)}</td>\n      <td class="n"><b>${brl(t.liq)}</b></td><td class="n">${brl(t.fgts)}</td></tr>`;
        }).join("");
        t.innerHTML = `<div class="tbl-wrap"><table><thead><tr><th>Colaborador</th><th class="n">Salário</th><th class="n">Adicionais</th><th class="n">Ponto</th><th class="n">INSS</th><th class="n">IRRF</th><th class="n">Outros desc.</th><th class="n">Líquido</th><th class="n">FGTS</th></tr></thead>\n      <tbody>${e}</tbody><tfoot><tr><td>Totais</td><td></td><td class="n">${brl(o.itens.reduce((a, e) => a + num(e.adic), 0))}</td><td></td><td class="n">${brl(a.inss)}</td><td class="n">${brl(a.irrf)}</td><td></td><td class="n">${brl(a.liq)}</td><td class="n">${brl(a.fgts)}</td></tr></tfoot></table></div>\n      <p class="note">A coluna Ponto traz horas extras, adicional noturno, DSR, faltas e atrasos calculados pelo botão "Importar do ponto". Adicionais são outros proventos (comissões, gratificações). Outros descontos incluem vale-transporte, adiantamentos e faltas. Cálculo com tabelas INSS/IRRF ${T().ano}, incluindo o redutor de isenção até ${brl(T().redutorIsencaoAte)}.</p>`, 
        $$("input[data-i]", t).forEach(a => a.onchange = () => {
            o.itens[a.dataset.i][a.dataset.k] = num(a.value), save("folhas"), n();
        }), $$("[data-pt]", t).forEach(a => a.onclick = () => detalhePontoFolha(o.itens[a.dataset.pt]));
    };
    s.innerHTML = `${o.fechada ? '<span class="pill ok">Fechada</span>' : '<span class="pill warn">Aberta</span>'}\n    ${podeEditar() && !o.fechada ? '<button class="btn sec sm" id="fo-pt">Importar do ponto</button>' : ""}<button class="btn sec sm" id="fo-csv">Exportar CSV</button><button class="btn sec sm" id="fo-hol">Holerites</button>\n    ${podeEditar() ? o.fechada ? '<button class="btn sec sm" id="fo-reab">Reabrir</button>' : '<button class="btn sec sm" id="fo-exc">Descartar</button><button class="btn sm" id="fo-fech">Fechar folha</button>' : ""}`;
    const r = $("#fo-pt", s);
    r && (r.onclick = () => importarPonto(o, n)), $("#fo-csv", s).onclick = () => {
        const a = [ [ "Colaborador", "Cargo", "Salario", "Adicionais", "Bruto", "INSS", "IRRF", "Outros descontos", "Liquido", "FGTS" ].join(";") ];
        o.itens.forEach(e => {
            const o = folhaItem(e);
            a.push([ e.nome, e.cargo, e.sal, e.adic + r2(o.bruto - e.sal - e.adic), o.bruto, o.inss, o.irrf, r2(num(e.desc) + o.dBase), o.liq, o.fgts ].map(a => "number" == typeof a ? a.toFixed(2).replace(".", ",") : `"${String(a || "").replace(/"/g, '""')}"`).join(";"));
        }), baixar(`folha_${e}.csv`, "\ufeff" + a.join("\n"), "text/csv;charset=utf-8");
    }, $("#fo-hol", s).onclick = () => printDoc(`Holerites ${e}`, o.itens.map(a => {
        const o = colabById(a.colabId) || {
            nome: a.nome,
            cargo: a.cargo
        }, t = S.data.holerites.find(o => o.comp === e && o.colabId === a.colabId), s = aceitePortal("holerite", e, a.colabId), i = s && (!t || (s.versao || 1) === (t.versao || 1));
        return holeriteProf(o, S.data.config.empresa || {}, e, a, folhaItem(a), {
            pago: t && t.pagoEm,
            assinatura: i ? blocoAceitePortal(s, o.nome) : ""
        });
    }).join('<div class="pb"></div>')), s.insertAdjacentHTML("beforeend", "" + (podeEditar() ? '<button class="btn sec sm" id="fo-port">Portal: assinaturas e pagamento</button><button class="btn sec sm" id="fo-comp">Anexar comprovante</button>' : ""));
    const d = $("#fo-port", s);
    d && (d.onclick = () => modalHolerites(e));
    const l = $("#fo-comp", s);
    l && (l.onclick = () => modalComprovante(e)), !o.fechada && podeEditar() && o.itens.every(a => !a.ponto) && (s.insertAdjacentHTML("afterend", '<div class="banner" style="border-radius:8px;margin:10px 0">As horas do ponto biométrico deste mês ainda não entraram na folha. <button class="btn sm" id="fo-pt2" style="margin-left:8px">Importar do ponto agora</button></div>'), 
    setTimeout(() => {
        const a = $("#fo-pt2");
        a && (a.onclick = () => importarPonto(o, n));
    }, 0));
    const c = $("#fo-fech", s);
    c && (c.onclick = () => conferirFolha(o, () => {
        o.fechada = !0, save("folhas"), publicarHolerites(o, !0), audit(`Fechou a folha de ${mesNome(e)}`), 
        vFolhaMensal(a, e);
    }));
    const p = $("#fo-reab", s);
    p && (p.onclick = () => {
        o.fechada = !1, save("folhas"), publicarHolerites(o, !1), audit(`Reabriu a folha de ${mesNome(e)}`), 
        vFolhaMensal(a, e);
    });
    const m = $("#fo-exc", s);
    m && (m.onclick = () => confirmar("Descartar esta folha? Os adicionais e descontos lançados serão perdidos.", () => {
        S.data.folhas = S.data.folhas.filter(a => a !== o), save("folhas"), publicarHolerites(o, !1), 
        audit(`Descartou a folha de ${mesNome(e)}`), vFolhaMensal(a, e);
    }, "Descartar", !0)), n(), extrasFolha(a, o, e);
}

function publicarHolerites(a, e) {
    S.data.holerites = S.data.holerites.filter(e => e.comp !== a.comp), e && a.itens.forEach(e => S.data.holerites.push({
        id: `${a.comp}_${e.colabId}`,
        colabId: e.colabId,
        comp: a.comp,
        item: {
            ...e
        },
        publicadoEm: (new Date).toISOString()
    })), save("holerites");
}

const MOTIVOS = {
    sjc: "Dispensa sem justa causa",
    pd: "Pedido de demissão",
    jc: "Dispensa por justa causa",
    acordo: "Acordo entre as partes (art. 484-A)",
    fimexp: "Término do contrato de experiência",
    antexp_emp: "Rescisão antecipada da experiência pelo empregador (art. 479)",
    antexp_col: "Rescisão antecipada da experiência pelo colaborador (art. 480)"
};

function calcResc(a) {
    const e = num(a.sal), o = pd(a.adm), t = pd(a.dem), s = a.motivo, i = [], n = [], r = [], d = Math.min(30, t.getDate()), l = r2(e / 30 * d);
    i.push([ `Saldo de salário (${d} dias)`, l ]);
    const c = anosEntre(o, t), p = Math.min(90, 30 + 3 * c);
    let m = t;
    if ("sjc" === s && "indenizado" === a.aviso && (i.push([ `Aviso prévio indenizado (${p} dias)`, r2(e / 30 * p) ]), 
    m = addD(t, p)), "sjc" === s && "trabalhado" === a.aviso && p > 30 && (i.push([ `Aviso prévio proporcional indenizado (${p - 30} dias)`, r2(e / 30 * (p - 30)) ]), 
    m = addD(t, p - 30)), "acordo" === s && "indenizado" === a.aviso && (i.push([ `Aviso prévio indenizado 50% (${p} dias)`, r2(e / 30 * p / 2) ]), 
    m = addD(t, p)), "pd" === s && "naocumprido" === a.aviso && n.push([ "Aviso prévio não cumprido (art. 487, §2º)", e ]), 
    "antexp_emp" === s || "antexp_col" === s) {
        const o = pd(a.fimPrev), r = Math.max(0, diffD(t, o)), d = r2(e / 30 * r / 2);
        "antexp_emp" === s ? i.push([ `Indenização art. 479 (50% de ${r} dias restantes)`, d ]) : n.push([ `Indenização art. 480 (até 50% de ${r} dias restantes)`, d ]);
    }
    if ("jc" !== s) {
        const a = meses13(o, m);
        a && i.push([ `13º salário proporcional (${a}/12)`, r2(e / 12 * a) ]);
        const t = mesesFeriasProp(o, m);
        if (t) {
            const a = r2(e / 12 * t);
            i.push([ `Férias proporcionais (${t}/12)`, a ], [ "1/3 sobre férias proporcionais", r2(a / 3) ]);
        }
    }
    const u = parseInt(a.vencidas) || 0;
    u && i.push([ `Férias vencidas (${u} período${u > 1 ? "s" : ""})`, r2(e * u) ], [ "1/3 sobre férias vencidas", r2(e * u / 3) ]);
    const v = calcINSS(l);
    v && n.push([ "INSS sobre saldo de salário", v ]);
    const b = calcINSS((i.find(a => a[0].startsWith("13º")) || [ 0, 0 ])[1]);
    b && n.push([ "INSS sobre 13º", b ]), num(a.outrosDesc) && n.push([ "Outros descontos", num(a.outrosDesc) ]);
    const f = r2(i.reduce((a, e) => a + e[1], 0)), h = r2(n.reduce((a, e) => a + e[1], 0)), g = num(a.fgts), $ = [ "sjc", "antexp_emp" ].includes(s) ? .4 : "acordo" === s ? .2 : 0;
    return $ && r.push([ `Multa rescisória do FGTS (${100 * $}%) — recolher em guia`, r2(g * $) ]), 
    r.push([ "Saque do FGTS", [ "sjc", "antexp_emp", "fimexp" ].includes(s) ? "Liberado (100%)" : "acordo" === s ? "Liberado até 80%" : "Não liberado" ]), 
    r.push([ "Seguro-desemprego", [ "sjc", "antexp_emp" ].includes(s) ? "Pode ter direito (verificar carência)" : "Sem direito" ]), 
    r.push([ "Data projetada do aviso", m.toLocaleDateString("pt-BR") ]), r.push([ "Prazo de pagamento", `até ${addD(t, 10).toLocaleDateString("pt-BR")} (10 dias, art. 477 §6º)` ]), 
    {
        prov: i,
        desc: n,
        info: r,
        tp: f,
        td: h,
        liq: r2(f - h),
        avisoDias: p
    };
}

function vResc(a) {
    const e = S.rescColab ? colabById(S.rescColab) : null;
    S.rescColab = null;
    const o = S.data.colab.filter(a => "pj" !== a.tipo);
    a.innerHTML = `<div class="cols">\n    <section class="panel"><h2>Dados do desligamento</h2>\n      <form id="r-f" class="grid" novalidate>\n        <div class="fld full"><label for="r-c">Colaborador</label><select class="inp" id="r-c" name="colab"><option value="">Preencher manualmente</option>${opts(o.map(a => [ a.id, a.nome + ("desligado" === a.status ? " (desligado)" : "") ]), e ? e.id : "")}</select></div>\n        <div class="fld"><label for="r-sal">Salário base (R$)</label><input class="inp" id="r-sal" name="sal" inputmode="decimal" value="${e ? String(e.salario).replace(".", ",") : ""}"></div>\n        <div class="fld"><label for="r-adm">Admissão</label><input class="inp" id="r-adm" type="date" name="adm" value="${e ? e.admissao : ""}"></div>\n        <div class="fld"><label for="r-dem">Último dia trabalhado</label><input class="inp" id="r-dem" type="date" name="dem" value="${iso(hoje())}"></div>\n        <div class="fld full"><label for="r-mot">Motivo</label><select class="inp" id="r-mot" name="motivo">${opts(Object.entries(MOTIVOS), e && "experiencia" === e.tipo ? "fimexp" : "sjc")}</select></div>\n        <div class="fld" id="r-av-w"><label for="r-av">Aviso prévio</label><select class="inp" id="r-av" name="aviso"></select></div>\n        <div class="fld" id="r-fp-w"><label for="r-fp">Término previsto do contrato</label><input class="inp" id="r-fp" type="date" name="fimPrev"></div>\n        <div class="fld"><label for="r-venc">Férias vencidas (períodos)</label><input class="inp" id="r-venc" type="number" min="0" max="3" name="vencidas" value="0"></div>\n        <div class="fld"><label for="r-fgts">Saldo FGTS para fins rescisórios</label><input class="inp" id="r-fgts" name="fgts" inputmode="decimal" placeholder="0,00"></div>\n        <div class="fld"><label for="r-od">Outros descontos</label><input class="inp" id="r-od" name="outrosDesc" inputmode="decimal" placeholder="0,00"></div>\n      </form>\n    </section>\n    <section class="panel"><h2>Resultado</h2><div id="r-res"></div></section></div>`;
    const t = $("#r-f", a), s = () => {
        const e = $("#r-mot", t).value, o = "sjc" === e ? [ [ "indenizado", "Indenizado" ], [ "trabalhado", "Trabalhado" ] ] : "pd" === e ? [ [ "cumprido", "Cumprido" ], [ "naocumprido", "Não cumprido (descontar)" ], [ "dispensado", "Dispensado pela empresa" ] ] : "acordo" === e ? [ [ "indenizado", "Indenizado (50%)" ], [ "trabalhado", "Trabalhado" ] ] : null, s = $("#r-av", t), i = s.value;
        $("#r-av-w", t).classList.toggle("hidden", !o), o && !o.some(a => a[0] === i) ? s.innerHTML = opts(o, o[0][0]) : o && !s.options.length && (s.innerHTML = opts(o, i)), 
        o && s.dataset.m !== e && (s.innerHTML = opts(o, o[0][0]), s.dataset.m = e);
        const n = e.includes("exp");
        $("#r-fp-w", t).classList.toggle("hidden", !n), n && !$("#r-fp", t).value && $("#r-adm", t).value && ($("#r-fp", t).value = iso(addD(pd($("#r-adm", t).value), 89)));
        const r = formData(t), d = $("#r-res", a);
        if (!num(r.sal) || !r.adm || !r.dem) return void (d.innerHTML = '<div class="empty"><b>Informe salário, admissão e último dia</b>O cálculo aparece aqui conforme você preenche.</div>');
        if (pd(r.dem) < pd(r.adm)) return void (d.innerHTML = '<div class="empty">O último dia não pode ser anterior à admissão.</div>');
        if (n && !r.fimPrev) return void (d.innerHTML = '<div class="empty">Informe o término previsto do contrato de experiência.</div>');
        const l = calcResc(r);
        d.innerHTML = `<div class="res"><div class="h"><span>Verbas</span><span>Valor</span></div>${l.prov.map(a => `<div><span>${a[0]}</span><span>${brl(a[1])}</span></div>`).join("")}\n      <div class="h"><span>Descontos</span><span></span></div>${l.desc.length ? l.desc.map(a => `<div><span>${a[0]}</span><span>− ${brl(a[1])}</span></div>`).join("") : '<div><span class="hint">Nenhum</span><span></span></div>'}\n      <div class="tot"><span>Líquido estimado</span><span>${brl(l.liq)}</span></div></div>\n      <div class="res" style="margin-top:14px">${l.info.map(a => `<div><span class="hint">${a[0]}</span><span>${"number" == typeof a[1] ? brl(a[1]) : a[1]}</span></div>`).join("")}</div>\n      <p class="note">Estimativa para conferência. IRRF sobre verbas, médias de variáveis, adicionais e descontos específicos devem ser revisados antes da homologação.</p>\n      <div class="row end" style="margin-top:14px"><button class="btn sec" id="r-pr">Imprimir TRCT</button>${r.colab && podeEditar() && "desligado" !== (colabById(r.colab) || {}).status ? '<button class="btn" id="r-desl">Registrar desligamento</button>' : ""}</div>`, 
        $("#r-pr", d).onclick = () => {
            const a = colabById(r.colab) || {
                nome: "—",
                cargo: ""
            };
            printDoc("TRCT", trctProf(a, S.data.config.empresa || {}, {
                ...r,
                tipoContrato: TIPOS_CONTRATO[a.tipo]
            }, l));
        }, d.insertAdjacentHTML("beforeend", '<div class="row end" style="margin-top:8px"><button class="btn sec" id="r-carta">Carta de desligamento</button></div>'), 
        $("#r-carta", d).onclick = () => {
            printDoc("Carta de desligamento", cartaDeslig(colabById(r.colab) || {
                nome: "—"
            }, r, l));
        };
        const c = $("#r-desl", d);
        c && (c.onclick = () => {
            const e = colabById(r.colab);
            avisoEstabilidade(e, r.dem, () => confirmar(`Registrar o desligamento de <b>${esc(e.nome)}</b> em ${fd(r.dem)}?`, () => {
                if (Object.assign(e, {
                    status: "desligado",
                    desligamento: r.dem,
                    motivoDeslig: MOTIVOS[r.motivo],
                    rescisao: {
                        ...l,
                        em: iso(hoje())
                    }
                }), e.portal && e.portal.ativo) {
                    const a = "trabalhado" === r.aviso && r.dem >= iso(hoje()), o = pd(r.dem), t = a ? new Date(o.getFullYear(), o.getMonth(), o.getDate(), 23, 59, 59).getTime() : Date.now();
                    e.portal.leituraMs = t, e.portal.fimEm = new Date(t + 2592e5).toISOString(), enviarDocsRescisao(e, {
                        ...r,
                        tipoContrato: TIPOS_CONTRATO[e.tipo]
                    }, l);
                }
                save("colab"), audit(`Registrou desligamento de ${e.nome}: ${MOTIVOS[r.motivo]}`), 
                toast(e.portal && e.portal.fimEm ? e.portal.leituraMs > Date.now() ? `Desligamento registrado. O portal segue normal durante o aviso, até ${fd(r.dem)}, e depois fica 3 dias só para consulta.` : "Desligamento registrado. A carta e o TRCT foram ao portal, que fica 3 dias só para consulta." : "Desligamento registrado."), 
                vResc(a), setTimeout(() => entrevistaSaida(e), 400);
            }));
        });
    };
    $("#r-c", t).onchange = a => {
        const e = colabById(a.target.value);
        e && ($("#r-sal", t).value = String(e.salario).replace(".", ","), $("#r-adm", t).value = e.admissao, 
        $("#r-fp", t).value = "", "experiencia" === e.tipo && ($("#r-mot", t).value = "fimexp")), 
        s();
    }, t.addEventListener("input", s), t.addEventListener("change", s), s();
}

const TIPOS_OCORR = {
    afast_inss: "Afastamento INSS",
    lic_maternidade: "Licença-maternidade",
    lic_paternidade: "Licença-paternidade",
    lic_casamento: "Licença casamento",
    lic_luto: "Licença luto",
    advertencia: "Advertência",
    suspensao: "Suspensão",
    atestado: "Atestado médico",
    abono: "Falta abonada",
    falta: "Falta injustificada",
    atraso: "Atraso",
    elogio: "Elogio / reconhecimento",
    outro: "Outro"
}, CONTRATADOS = [ "pj", "estagio", "aprendiz" ];

function vOcorr(a, e = "", o = null) {
    const t = S.data.ocorr.filter(a => (a => {
        const e = colabById(a.colabId) || {};
        return !o || (!o.tipo || a.tipo === o.tipo) && (!o.contratados || CONTRATADOS.includes(e.tipo));
    })(a) && (!e || a.tipo === e)).sort((a, e) => e.data.localeCompare(a.data)), s = o && o.contratados ? ativos().filter(a => CONTRATADOS.includes(a.tipo)) : ativos(), i = o && o.tipo ? {
        atestado: "Registrar atestado",
        advertencia: "Aplicar advertência",
        suspensao: "Aplicar suspensão"
    }[o.tipo] : "Registrar ocorrência", n = o && o.tipo ? {
        atestado: [ "Nenhum atestado registrado", "Atestados enviados pelo portal e aprovados também aparecem aqui." ],
        advertencia: [ "Nenhuma advertência aplicada", "Registre a advertência com os fatos e imprima para assinatura com testemunhas." ],
        suspensao: [ "Nenhuma suspensão aplicada", "A suspensão disciplinar não pode passar de 30 dias (CLT, art. 474)." ]
    }[o.tipo] : o && o.contratados ? [ "Nenhuma ocorrência de contratados", "Registre ocorrências de prestadores PJ, estagiários e aprendizes." ] : [ "Nenhuma ocorrência", "Registre advertências, atestados, faltas e elogios." ], r = {};
    t.forEach(a => r[a.colabId] = (r[a.colabId] || 0) + 1);
    const d = o && [ "advertencia", "suspensao" ].includes(o.tipo) ? Object.entries(r).filter(([, a]) => a >= 2) : [];
    a.innerHTML = `<div class="row" style="margin-bottom:16px">${o && o.tipo ? `<span class="hint">${t.length} registro${1 === t.length ? "" : "s"}${"atestado" === o.tipo ? ` · ${t.reduce((a, e) => a + (e.dias || 0), 0)} dias de afastamento` : ""}</span>` : `<select class="inp" id="o-f" style="width:auto" aria-label="Tipo">${opts([ [ "", "Todos os tipos" ], ...Object.entries(TIPOS_OCORR) ], e)}</select>`}<span class="sp"></span>${podeEditar() ? `<button class="btn" id="o-novo">${i}</button>` : ""}</div>\n    ${d.length ? `<div class="banner" style="border-radius:8px;margin-bottom:14px">Reincidência: ${d.map(([a, e]) => `${esc((colabById(a) || {}).nome || "—")} (${e})`).join(", ")}. Avalie a gradação da pena antes da próxima medida.</div>` : ""}\n    ${t.length ? `<div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Colaborador</th><th>Tipo</th><th>Descrição</th><th></th></tr></thead><tbody>\n    ${t.map(a => `<tr><td>${fd(a.data)}</td><td><b>${esc((colabById(a.colabId) || {}).nome || "—")}</b></td><td><span class="pill ${"elogio" === a.tipo ? "ok" : [ "advertencia", "suspensao", "falta" ].includes(a.tipo) ? "bad" : "mut"}">${TIPOS_OCORR[a.tipo]}${a.dias ? ` · ${a.dias}d` : ""}</span></td><td>${esc(a.desc)}</td>\n      <td class="n">${a.solicId ? `<button class="btn ghost sm" data-anx="${a.solicId}">Anexo</button>` : ""}${[ "advertencia", "suspensao" ].includes(a.tipo) ? `<button class="btn ghost sm" data-pr="${a.id}">Imprimir</button>${podeEditar() && (colabById(a.colabId) || {}).portal ? `<button class="btn ghost sm" data-env="${a.id}">Enviar p/ ciência</button>` : ""}` : ""}${podeEditar() && can("admin", "rh") ? `<button class="btn ghost sm" data-del="${a.id}" style="color:var(--bad)">Excluir</button>` : ""}</td></tr>`).join("")}\n    </tbody></table></div>` : `<div class="panel empty"><b>${n[0]}</b>${n[1]}</div>`}`;
    const l = $("#o-f", a);
    l && (l.onchange = e => vOcorr(a, e.target.value, o));
    const c = $("#o-novo", a);
    c && (c.onclick = () => {
        if (!s.length) return toast(o && o.contratados ? "Nenhum contratado PJ, estagiário ou aprendiz ativo." : "Cadastre colaboradores primeiro.", !0);
        const t = o && o.tipo ? [ [ o.tipo, TIPOS_OCORR[o.tipo] ] ] : Object.entries(TIPOS_OCORR);
        modal(i, `<div class="grid">\n      <div class="fld full"><label for="o-c">Colaborador</label><select class="inp" id="o-c">${opts(s.sort((a, e) => a.nome.localeCompare(e.nome)).map(a => [ a.id, a.nome ]), "")}</select></div>\n      <div class="fld"><label for="o-t">Tipo</label><select class="inp" id="o-t" ${o && o.tipo ? "disabled" : ""}>${opts(t, t[0][0])}</select></div>\n      <div class="fld"><label for="o-d">Data</label><input class="inp" type="date" id="o-d" value="${iso(hoje())}"></div>\n      <div class="fld"><label for="o-n">Dias ${o && "advertencia" === o.tipo ? "(não se aplica)" : "(suspensão/atestado)"}</label><input class="inp" type="number" min="0" max="365" id="o-n" value="${o && "atestado" === o.tipo ? 1 : 0}" ${o && "advertencia" === o.tipo ? "disabled" : ""}></div>\n      ${o && "atestado" === o.tipo ? '<div class="fld"><label for="o-cid">CID (opcional)</label><input class="inp" id="o-cid" placeholder="Só com autorização do colaborador"></div>' : ""}\n      </div><div class="grid" id="o-disc"></div><div class="grid"><div class="fld full"><label for="o-x">${o && "atestado" === o.tipo ? "Observação" : "Descrição dos fatos"}</label><textarea class="inp" id="o-x" style="min-height:120px"></textarea></div></div><div id="o-w"></div>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="o-ok">Registrar</button>',
            onMount: t => {
                const s = () => {
                    const a = $("#o-c", t).value, e = $("#o-t", t).value, o = S.data.ocorr.filter(e => e.colabId === a && [ "advertencia", "suspensao" ].includes(e.tipo));
                    $("#o-w", t).innerHTML = [ "advertencia", "suspensao" ].includes(e) && o.length ? `<p class="pill warn" style="white-space:normal">Este colaborador já tem ${o.length} medida(s) disciplinar(es): ${o.slice(-3).map(a => `${TIPOS_OCORR[a.tipo]} em ${fd(a.data)}`).join(", ")}.</p>` : "";
                };
                $("#o-c", t).onchange = s, s(), formDisc(t, $("#o-t", t).value), $("#o-t", t).addEventListener("change", a => formDisc(t, a.target.value)), 
                $("#o-ok", t).onclick = () => {
                    const s = $("#o-t", t).value, i = $("#o-cid", t), n = {
                        id: uid(),
                        colabId: $("#o-c", t).value,
                        tipo: s,
                        data: $("#o-d", t).value,
                        dias: "advertencia" === s ? 0 : parseInt($("#o-n", t).value) || 0,
                        desc: $("#o-x", t).value.trim() || ("atestado" === s ? "Atestado médico" : "")
                    };
                    if (i && i.value.trim() && (n.desc += ` (CID ${i.value.trim()})`), !n.desc || !n.data) return toast("Informe a data e a descrição dos fatos.", !0);
                    if ("suspensao" === s && (n.dias < 1 || n.dias > 30)) return toast("A suspensão deve ter de 1 a 30 dias. Acima de 30 dias consecutivos, a CLT considera rescisão injusta do contrato (art. 474).", !0);
                    if ([ "advertencia", "suspensao" ].includes(s)) {
                        const a = $("#o-mo", t);
                        a && Object.assign(n, {
                            motivo: a.value,
                            hora: $("#o-h", t).value,
                            local: $("#o-l", t).value.trim(),
                            testemunhas: $("#o-te", t).value.trim()
                        });
                        const e = $("#o-ini", t);
                        e && (n.inicio = e.value || iso(addD(pd(n.data), 1))), n.num = S.data.ocorr.filter(a => [ "advertencia", "suspensao" ].includes(a.tipo) && (a.data || "").slice(0, 4) === n.data.slice(0, 4)).length + 1;
                    }
                    S.data.ocorr.push(n);
                    {
                        const a = colabById(n.colabId);
                        [ "advertencia", "suspensao" ].includes(n.tipo) && a && a.portal && a.portal.ativo && (n.docId = enviarDoc(a, `${TIPOS_OCORR[n.tipo]} de ${fd(n.data)}`, docOcorr(n), "documento", !0));
                    }
                    save("ocorr"), audit(`Registrou ${TIPOS_OCORR[n.tipo]} para ${colabById(n.colabId).nome}`), 
                    closeModal(), toast(n.docId ? "Registrado e enviado ao portal para ciência." : "Registrado."), 
                    vOcorr(a, e, o);
                };
            }
        });
    }), $$("[data-del]", a).forEach(t => t.onclick = () => confirmar("Excluir este registro?", () => {
        S.data.ocorr = S.data.ocorr.filter(a => a.id !== t.dataset.del), save("ocorr"), 
        audit("Excluiu uma ocorrência"), vOcorr(a, e, o);
    }, "Excluir", !0)), $$("[data-pr]", a).forEach(a => a.onclick = () => {
        const e = S.data.ocorr.find(e => e.id === a.dataset.pr);
        printDoc(TIPOS_OCORR[e.tipo], docOcorr(e));
    }), $$("[data-env]", a).forEach(a => a.onclick = () => {
        const e = S.data.ocorr.find(e => e.id === a.dataset.env), o = colabById(e.colabId);
        e.docId = enviarDoc(o, `${TIPOS_OCORR[e.tipo]} de ${fd(e.data)}`, docOcorr(e), "documento", !0), 
        save("ocorr"), toast("Enviado ao portal para ciência e assinatura.");
    }), $$("[data-anx]", a).forEach(a => a.onclick = () => {
        const e = S.data.solic.find(e => e.id === a.dataset.anx), o = e && e.dados.anexo;
        if (!o) return toast("Anexo não encontrado.", !0);
        modal(o.nome || "Anexo", "application/pdf" === o.tipo ? `<iframe src="${o.data}" title="Anexo" style="width:100%;height:65vh;border:0"></iframe>` : `<img src="${o.data}" alt="Anexo" style="width:100%;border-radius:8px">`);
    });
}

const valorHora = a => num(a.salario) / divisorColab(a);

function infracoesJornada(a, e, o) {
    const t = [], s = S.data.config, i = S.data.ponto.filter(t => t.colabId === a.id && t.data >= iso(addD(pd(e), -21)) && t.data <= o && t.marc.length >= 2).sort((a, e) => a.data.localeCompare(e.data)), n = valorHora(a), r = {};
    i.forEach(a => r[a.data] = a.marc.slice().sort()), i.filter(a => a.data >= e).forEach(e => {
        const o = r[e.data], i = e.data;
        if (o.length % 2) return;
        const d = horasTrab(o), l = prevMin(a, pd(i), s), c = d - l;
        if (l ? c > 120 && t.push({
            ds: i,
            t: "Mais de 2 horas extras no dia",
            d: `${hm(c)} extras (CLT, art. 59)`,
            risco: 0
        }) : t.push({
            ds: i,
            t: "Trabalho em dia de folga",
            d: `${hm(d)} trabalhadas; sem folga compensatória, pago em dobro (Súmula 146 do TST)`,
            risco: 0
        }), d > 600 && t.push({
            ds: i,
            t: "Jornada acima de 10 horas",
            d: `${hm(d)} trabalhadas`,
            risco: 0
        }), d > 360) {
            const a = o.length >= 4 ? minutos(o[2]) - minutos(o[1]) : 0;
            a < 60 && t.push({
                ds: i,
                t: "Intervalo de almoço menor que 1 hora",
                d: o.length >= 4 ? `${a} min de intervalo` : "sem intervalo registrado",
                risco: r2((60 - a) / 60 * n * 1.5)
            });
        } else d > 240 && o.length >= 4 && minutos(o[2]) - minutos(o[1]) < 15 && t.push({
            ds: i,
            t: "Intervalo menor que 15 minutos",
            d: "jornada entre 4 e 6 horas (art. 71, § 1º)",
            risco: r2((15 - (minutos(o[2]) - minutos(o[1]))) / 60 * n * 1.5)
        });
        const p = r[iso(addD(pd(i), -1))];
        if (p && p.length % 2 == 0) {
            const a = 1440 - minutos(p[p.length - 1]) + minutos(o[0]);
            a < 660 && t.push({
                ds: i,
                t: "Menos de 11 horas entre jornadas",
                d: `${hm(a)} de descanso (art. 66)`,
                risco: r2((660 - a) / 60 * n * 1.5)
            });
        }
    });
    let d = 0;
    for (let s = addD(pd(e), -6); s <= pd(o); s = addD(s, 1)) {
        const o = iso(s);
        r[o] ? (d++, 7 === d && o >= e && t.push({
            ds: o,
            t: "Sétimo dia seguido sem folga",
            d: "o descanso semanal não concedido é pago em dobro",
            risco: r2(num(a.salario) / 30 * 2)
        })) : d = 0;
    }
    for (let a = pd(e); a <= pd(o); a = addD(a, 1)) {
        if (0 !== a.getDay()) continue;
        [ 0, 7, 14 ].map(e => iso(addD(a, -e))).every(a => r[a]) && iso(a) >= e && t.push({
            ds: iso(a),
            t: "Três domingos seguidos trabalhados",
            d: "a folga deve cair no domingo ao menos 1 vez a cada 3 semanas (Lei 10.101/2000, art. 6º)",
            risco: 0
        });
    }
    for (let i = pd(e); i <= pd(o); i = addD(i, 1)) {
        if (0 !== i.getDay() || iso(addD(i, -6)) < LEI5X2.ini42) continue;
        const e = [ 0, 1, 2, 3, 4, 5, 6 ].filter(e => r[iso(addD(i, -e))]).length;
        e > 5 && t.push({
            ds: iso(i),
            t: "Menos de 2 folgas na semana",
            d: `${e} dias trabalhados de segunda a domingo. Desde 16/12/2026 são 2 repousos semanais (CF, art. 7º, XV); sem folga compensatória na mesma semana, o dia é pago em dobro (Portaria MTE 2.041/2026)`,
            risco: r2((e - 5) * num(a.salario) / 30 * 2)
        });
    }
    return t.sort((a, e) => a.ds.localeCompare(e.ds));
}

function vJornada(a, e = S.jrComp || iso(hoje()).slice(0, 7)) {
    S.jrComp = e;
    const o = `${e}-01`, t = [ iso(new Date(+e.slice(0, 4), +e.slice(5), 0)), iso(addD(hoje(), -1)) ].sort()[0], s = ativos().filter(a => "pj" !== a.tipo && noEscopoLoja(a)).map(a => ({
        c: a,
        inf: infracoesJornada(a, o, t)
    })).filter(a => a.inf.length).sort((a, e) => e.inf.length - a.inf.length), i = s.reduce((a, e) => a + e.inf.length, 0), n = s.reduce((a, e) => a + e.inf.reduce((a, e) => a + e.risco, 0), 0), r = {};
    s.forEach(a => a.inf.forEach(a => r[a.t] = (r[a.t] || 0) + 1)), a.innerHTML = `<div class="row" style="margin-bottom:12px"><input class="inp" type="month" id="jr-c" value="${e}" style="width:auto" aria-label="Mês"><span class="hint">Verificado nas marcações de ponto até ontem.</span></div>\n    <div class="kpis" style="margin-bottom:12px"><div class="kpi"><b>${i}</b><span>infrações no mês</span></div><div class="kpi"><b>${s.length}</b><span>funcionário(s) envolvido(s)</span></div><div class="kpi"><b>${brl(n)}</b><span>risco estimado em valores</span></div></div>\n    ${i ? `<section class="panel"><h2>Por tipo</h2>${Object.entries(r).sort((a, e) => e[1] - a[1]).map(([a, e]) => `<div class="row" style="flex-wrap:nowrap;margin-bottom:6px"><span style="flex:1">${a}</span><b>${e}</b></div>`).join("")}</section>\n      ${s.map(a => `<section class="panel"><div class="panel-head"><h2>${esc(a.c.nome)}</h2><span class="hint">${esc(a.c.cargo || "")}</span><span class="sp"></span><b>${a.inf.length}</b></div><ul class="list">${a.inf.map(a => `<li><div class="t"><div>${fd(a.ds)} · ${a.t}</div><div>${esc(a.d)}${a.risco ? ` · risco ${brl(a.risco)}` : ""}</div></div></li>`).join("")}</ul></section>`).join("")}` : '<div class="panel empty"><b>Nenhuma infração encontrada</b>Jornada, intervalos, descanso entre jornadas e folgas dentro da lei neste mês.</div>'}\n    <p class="note">Risco estimado: intervalo suprimido e descanso entre jornadas pagos com 50% (art. 71, § 4º; Súmula 110 do TST) e folga semanal não concedida em dobro. Não inclui reflexos nem honorários. Converse com a gerência para ajustar escalas e autorizações de hora extra.</p>`, 
    $("#jr-c", a).onchange = e => vJornada(a, e.target.value);
}

function bhVencendo(a) {
    const e = +S.data.config.bhMeses || 6, o = extratoBH(a.id, S.data.ponto, S.data.bh, a, S.data.config).ev.slice().sort((a, e) => a.data.localeCompare(e.data)), t = [];
    return o.forEach(a => {
        if (a.min > 0) t.push({
            data: a.data,
            min: a.min
        }); else {
            let e = -a.min;
            for (;e > 0 && t.length; ) {
                const a = Math.min(e, t[0].min);
                t[0].min -= a, e -= a, t[0].min || t.shift();
            }
        }
    }), t.filter(a => a.min > 0).map(a => ({
        ...a,
        vence: iso(addM(pd(a.data), e))
    })).filter(a => diffD(hoje(), pd(a.vence)) <= 30);
}

const TIPOS_ASO = {
    admissional: "Admissional",
    periodico: "Periódico",
    retorno: "Retorno ao trabalho",
    mudanca: "Mudança de função",
    demissional: "Demissional"
}, asosDe = a => (a.asos || []).slice().sort((a, e) => e.data.localeCompare(a.data));

function demissionalDispensado(a, e) {
    const o = asosDe(a)[0], t = (+S.data.config.grauRisco || 2) <= 2 ? 135 : 90;
    return o && diffD(pd(o.data), pd(e || iso(hoje()))) <= t ? {
        u: o,
        lim: t
    } : null;
}

function vSST(a, e = S.sstAba || "aso") {
    S.sstAba = e;
    const o = podeEditar(), t = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome));
    a.innerHTML = `<div class="tabs"><button class="${"aso" === e ? "on" : ""}" data-a="aso">Exames ocupacionais</button><button class="${"epi" === e ? "on" : ""}" data-a="epi">EPI</button></div><div id="ss-b"></div>`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => vSST(a, e.dataset.a));
    const s = $("#ss-b", a), i = +S.data.config.asoMeses || 12;
    if ("aso" === e) {
        const e = [];
        t.forEach(a => {
            const o = asosDe(a), t = o[0];
            !o.some(a => "admissional" === a.tipo) && diffD(pd(a.admissao), hoje()) >= 0 && !a.asoData && e.push([ a, "Admissional", "antes do início das atividades" ]);
            const s = t ? iso(addM(pd(t.data), i)) : a.asoData ? iso(addM(pd(a.asoData), i)) : null;
            s && diffD(hoje(), pd(s)) <= 30 && e.push([ a, "Periódico", `até ${fd(s)}` ]);
            const n = S.data.ocorr.find(e => e.colabId === a.id && "afast_inss" === e.tipo && e.alta && diffD(pd(e.inicio), pd(e.alta)) >= 29 && !o.some(a => "retorno" === a.tipo && a.data >= e.alta));
            n && e.push([ a, "Retorno ao trabalho", `antes de voltar à função (afastado de ${fd(n.inicio)} a ${fd(n.alta)})` ]);
        }), s.innerHTML = `<div class="row" style="margin-bottom:12px"><span class="hint">Grau de risco da empresa: <b>${+S.data.config.grauRisco || 2}</b> · periódico a cada ${i} meses (conforme o PCMSO).</span><span class="sp"></span>${o ? '<button class="btn sec sm" id="ss-g">Alterar</button><button class="btn" id="ss-n">Registrar exame</button>' : ""}</div>\n      ${e.length ? `<section class="panel"><h2>Exames a fazer</h2><ul class="list">${e.map(([a, e, o]) => `<li><div class="t"><div><b>${esc(a.nome)}</b> · ${e}</div><div>${o}</div></div></li>`).join("")}</ul></section>` : ""}\n      <div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Último exame</th><th>Resultado</th><th>Próximo periódico</th></tr></thead><tbody>${t.map(a => {
            const e = asosDe(a)[0];
            return `<tr><td><b>${esc(a.nome)}</b></td><td>${e ? `${TIPOS_ASO[e.tipo]} · ${fd(e.data)}` : a.asoData ? `Exame · ${fd(a.asoData)}` : '<span class="pill warn">sem registro</span>'}</td><td>${e ? !1 === e.apto ? '<span class="pill bad">Inapto</span>' : '<span class="pill ok">Apto</span>' : "—"}</td><td>${e || a.asoData ? fd(iso(addM(pd(e ? e.data : a.asoData), i))) : "—"}</td></tr>`;
        }).join("")}</tbody></table></div>\n      <p class="note">Demissional: dispensado se o último exame foi há até ${(+S.data.config.grauRisco || 2) <= 2 ? 135 : 90} dias (NR-7, item 7.5.11). Retorno: obrigatório antes de voltar ao trabalho após afastamento de 30 dias ou mais por doença ou acidente.</p>`;
        const n = $("#ss-g", s);
        n && (n.onclick = async () => {
            const e = await nxPrompt("Grau de risco da empresa (1 a 4, pela NR-4; comércio varejista costuma ser 1 ou 2):", +S.data.config.grauRisco || 2);
            null != e && (S.data.config.grauRisco = Math.min(4, Math.max(1, parseInt(e) || 2)), 
            save("config"), vSST(a, "aso"));
        });
        const r = $("#ss-n", s);
        r && (r.onclick = () => modal("Registrar exame ocupacional", `<div class="grid"><div class="fld full"><label for="as-c">Funcionário</label><select class="inp" id="as-c">${opts(t.map(a => [ a.id, a.nome ]), "")}</select></div><div class="fld"><label for="as-t">Tipo</label><select class="inp" id="as-t">${opts(Object.entries(TIPOS_ASO), "periodico")}</select></div><div class="fld"><label for="as-d">Data</label><input class="inp" type="date" id="as-d" value="${iso(hoje())}"></div>\n        <div class="fld"><label for="as-r">Resultado</label><select class="inp" id="as-r">${opts([ [ "apto", "Apto" ], [ "inapto", "Inapto" ] ], "apto")}</select></div><div class="fld"><label for="as-m">Médico e CRM</label><input class="inp" id="as-m"></div></div>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="as-ok">Registrar</button>',
            onMount: e => $("#as-ok", e).onclick = () => {
                const o = colabById($("#as-c", e).value), t = $("#as-d", e).value;
                if (!o || !t) return toast("Informe funcionário e data.", !0);
                o.asos = [ ...o.asos || [], {
                    id: uid(),
                    tipo: $("#as-t", e).value,
                    data: t,
                    apto: "apto" === $("#as-r", e).value,
                    medico: $("#as-m", e).value.trim()
                } ], (!o.asoData || t > o.asoData) && (o.asoData = t), save("colab"), audit(`Registrou exame ${TIPOS_ASO[$("#as-t", e).value].toLowerCase()} de ${o.nome}`), 
                closeModal(), vSST(a, "aso");
            }
        }));
    } else {
        const e = t.flatMap(a => (a.epis || []).filter(a => !a.devolvido).map(e => ({
            c: a,
            e: e
        }))), i = a => a.e.validade && a.e.validade < iso(hoje());
        s.innerHTML = `<div class="row" style="margin-bottom:12px"><span class="hint">Registre cada EPI entregue com o número do Certificado de Aprovação (CA). EPI sem CA válido não protege a empresa (NR-6).</span><span class="sp"></span>${o ? '<button class="btn" id="ep-n">Registrar entrega</button>' : ""}</div>\n      ${e.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>EPI</th><th>CA</th><th>Entrega</th><th>Validade / troca</th></tr></thead><tbody>${e.map(a => `<tr><td><b>${esc(a.c.nome)}</b></td><td>${esc(a.e.item)}</td><td>${esc(a.e.ca || "—")}</td><td>${fd(a.e.entrega)}</td><td>${a.e.validade ? `${fd(a.e.validade)} ${i(a) ? '<span class="pill bad">vencido</span>' : ""}` : "—"}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Nenhum EPI registrado</b>Para técnicos, estoque e limpeza, registre luvas, óculos, calçados e outros EPIs.</div>'}`;
        const n = $("#ep-n", s);
        n && (n.onclick = () => modal("Entrega de EPI", `<div class="grid"><div class="fld full"><label for="ep-c">Funcionário</label><select class="inp" id="ep-c">${opts(t.map(a => [ a.id, a.nome ]), "")}</select></div><div class="fld"><label for="ep-i">EPI</label><input class="inp" id="ep-i" placeholder="Ex.: luva de proteção"></div><div class="fld"><label for="ep-a">Nº do CA</label><input class="inp" id="ep-a" inputmode="numeric"></div>\n        <div class="fld"><label for="ep-d">Entrega</label><input class="inp" type="date" id="ep-d" value="${iso(hoje())}"></div><div class="fld"><label for="ep-v">Validade do CA ou data de troca</label><input class="inp" type="date" id="ep-v"></div></div><label class="row hint"><input type="checkbox" id="ep-t" checked> Enviar termo de entrega para assinatura no portal</label>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ep-ok">Registrar</button>',
            onMount: e => $("#ep-ok", e).onclick = () => {
                const o = colabById($("#ep-c", e).value), t = $("#ep-i", e).value.trim(), s = $("#ep-a", e).value.trim();
                return o && t ? s ? (o.epis = [ ...o.epis || [], {
                    id: uid(),
                    item: t,
                    ca: s,
                    entrega: $("#ep-d", e).value,
                    validade: $("#ep-v", e).value
                } ], save("colab"), audit(`Registrou entrega de EPI (${t}) para ${o.nome}`), $("#ep-t", e).checked && o.portal && o.portal.ativo && enviarDoc(o, `Entrega de EPI: ${t}`, MODELOS.epi.f(o, S.data.config.empresa || {}, {
                    itens: `${t} (CA ${s})`
                }), "documento", !0), closeModal(), void vSST(a, "epi")) : toast("Informe o número do CA.", !0) : toast("Informe funcionário e EPI.", !0);
            }
        }));
    }
    "aso" === e && painelASOs(s);
}

const diaUtil = (a, e = !0) => 0 !== a.getDay() && (e || 6 !== a.getDay()) && !feriado(iso(a), S.data.config);

function quintoUtilMes(a) {
    let e = new Date(+a.slice(0, 4), +a.slice(5) - 1, 1), o = 0;
    for (;;) {
        if (diaUtil(e) && (o++, 5 === o)) return iso(e);
        e = addD(e, 1);
    }
}

const antecipa = a => {
    for (;!diaUtil(a, !1); ) a = addD(a, -1);
    return iso(a);
};

function obrigacoesMes(a) {
    const [e, o] = a.split("-").map(Number), t = iso(new Date(e, o - 2, 1)).slice(0, 7), s = [], i = (e, o, t, i, n) => s.push({
        k: `${a}:${e}`,
        data: o,
        t: t,
        s: i,
        v: n
    });
    i("sal", quintoUtilMes(a), `Pagar salários de ${mesNome(t)}`, "Até o 5º dia útil (CLT, art. 459, § 1º); sábado conta como dia útil", "folha"), 
    i("esoc", antecipa(new Date(e, o - 1, 15)), `Enviar a folha de ${mesNome(t)} ao eSocial (S-1200)`, "Até o dia 15", "obrig"), 
    i("fgts", antecipa(new Date(e, o - 1, 20)), `FGTS Digital de ${mesNome(t)}`, "Até o dia 20; se não for dia útil, antecipa", "obrig"), 
    i("dctf", antecipa(new Date(e, o - 1, 20)), `DCTFWeb: INSS e IRRF de ${mesNome(t)}`, "Até o dia 20; se não for dia útil, antecipa", "obrig"), 
    (S.data.adiant.length || S.data.config.adiantDia) && i("adi", iso(new Date(e, o - 1, +S.data.config.adiantDia || 20)), "Pagar adiantamentos (vales)", "Conforme a regra da empresa", "adiant"), 
    11 === o && i("13a", antecipa(new Date(e, 10, 30)), "1ª parcela do 13º", "Até 30 de novembro (Lei 4.749/1965)", "d13"), 
    12 === o && i("13b", antecipa(new Date(e, 11, 20)), "2ª parcela do 13º", "Até 20 de dezembro", "d13"), 
    1 === o && i("13c", antecipa(new Date(e, 0, 20)), "Encargos do 13º (FGTS e DCTFWeb de dezembro e do 13º)", "Até o dia 20", "obrig"), 
    2 === o && i("inf", antecipa(new Date(e, 2, 0)), "Entregar informes de rendimentos", "Até o último dia útil de fevereiro", "relat"), 
    S.data.ferias.filter(e => (e.inicio || "").slice(0, 7) === a || iso(addD(pd(e.inicio), -2)).slice(0, 7) === a).forEach(a => {
        const e = colabById(a.colabId);
        e && i(`fer${a.id}`, iso(addD(pd(a.inicio), -2)), `Pagar férias de ${e.nome}`, `Início em ${fd(a.inicio)}; pagamento até 2 dias antes (art. 145)`, "ferias");
    }), S.data.colab.filter(e => e.desligamento && iso(addD(pd(e.desligamento), 10)).slice(0, 7) === a).forEach(a => i(`resc${a.id}`, iso(addD(pd(a.desligamento), 10)), `Pagar rescisão de ${a.nome}`, "Até 10 dias do desligamento (art. 477, § 6º)", "resc"));
    const n = S.data.config.obrigacoes || {};
    return s.map(a => ({
        ...a,
        feito: n[a.k]
    })).sort((a, e) => a.data.localeCompare(e.data));
}

function eventosESocial() {
    const a = [], e = a => a.esocial || {}, o = (o, t, s, i, n) => a.push({
        c: o,
        k: t,
        t: s,
        prazo: i,
        info: n,
        feito: e(o)[t]
    });
    return S.data.colab.forEach(a => {
        a.admissao && diffD(pd(a.admissao), hoje()) <= 60 && o(a, "S-2200", "S-2200 Admissão", iso(addD(pd(a.admissao), -1)), "Até o dia anterior ao início das atividades"), 
        (a.historico || []).filter(a => [ "salario", "cargo" ].includes(a.tipo) && diffD(pd(a.data), hoje()) <= 60).forEach(e => {
            const t = pd(e.data);
            o(a, `S-2206:${e.data}:${e.tipo}`, "S-2206 Alteração de " + ("salario" === e.tipo ? "salário" : "cargo"), iso(new Date(t.getFullYear(), t.getMonth() + 1, 15)), "Até o dia 15 do mês seguinte (ou antes de enviar a folha)");
        }), a.desligamento && diffD(pd(a.desligamento), hoje()) <= 60 && o(a, "S-2299", "S-2299 Desligamento", iso(addD(pd(a.desligamento), 10)), "Até 10 dias após o desligamento");
    }), S.data.ocorr.filter(a => [ "afast_inss", "lic_maternidade" ].includes(a.tipo) && diffD(pd(a.inicio || a.data), hoje()) <= 60).forEach(a => {
        const e = colabById(a.colabId), t = pd(a.inicio || a.data);
        e && o(e, `S-2230:${a.id}`, `S-2230 Afastamento (${TIPOS_OCORR[a.tipo]})`, iso(new Date(t.getFullYear(), t.getMonth() + 1, 15)), "Até o dia 15 do mês seguinte ao início");
    }), S.data.ocorr.filter(a => "afast_inss" === a.tipo && "B91" === a.especie && diffD(pd(a.inicio), hoje()) <= 60).forEach(a => {
        const e = colabById(a.colabId);
        e && o(e, `S-2210:${a.id}`, "S-2210 CAT (acidente de trabalho)", iso(addD(pd(a.inicio), -14)), "Até o 1º dia útil após o acidente; óbito, imediatamente");
    }), a.sort((a, e) => !!a.feito - !!e.feito || a.prazo.localeCompare(e.prazo));
}

function vObrig(a, e = S.obAba || "mes", o = S.obComp || iso(hoje()).slice(0, 7)) {
    S.obAba = e, S.obComp = o;
    const t = podeEditar();
    a.innerHTML = `<div class="tabs"><button class="${"mes" === e ? "on" : ""}" data-a="mes">Agenda do mês</button><button class="${"es" === e ? "on" : ""}" data-a="es">Prazos do eSocial</button></div><div id="ob-b"></div>`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => vObrig(a, e.dataset.a));
    const s = $("#ob-b", a), i = (a, e) => e ? `<span class="pill ok">feito ${fd(e.slice(0, 10))}</span>` : diffD(hoje(), pd(a)) < 0 ? '<span class="pill bad">atrasado</span>' : diffD(hoje(), pd(a)) <= 3 ? `<span class="pill warn">em ${diffD(hoje(), pd(a))} dia(s)</span>` : '<span class="pill mut">no prazo</span>';
    if ("mes" === e) {
        const e = obrigacoesMes(o);
        s.innerHTML = `<div class="row" style="margin-bottom:12px"><input class="inp" type="month" id="ob-c" value="${o}" style="width:auto" aria-label="Mês"><span class="hint">Marque cada obrigação quando concluir. As datas consideram feriados e fins de semana.</span></div>\n      <div class="tbl-wrap"><table><thead><tr><th>Prazo</th><th>Obrigação</th><th>Situação</th><th></th></tr></thead><tbody>${e.map(a => `<tr><td><b>${fd(a.data)}</b><div class="hint">${new Date(pd(a.data)).toLocaleDateString("pt-BR", {
            weekday: "long"
        })}</div></td><td>${esc(a.t)}<div class="hint">${esc(a.s)}</div></td><td>${i(a.data, a.feito)}</td><td class="n">${t ? `<label class="row hint" style="gap:6px"><input type="checkbox" data-ob="${esc(a.k)}" ${a.feito ? "checked" : ""}> feito</label>` : ""}</td></tr>`).join("")}</tbody></table></div>\n      <p class="note">Confira as datas com o seu contador: convenções, parcelamentos e regimes especiais podem mudar algum prazo.</p>`, 
        $("#ob-c", s).onchange = e => vObrig(a, "mes", e.target.value), $$("[data-ob]", s).forEach(e => e.onchange = () => {
            S.data.config.obrigacoes = {
                ...S.data.config.obrigacoes || {}
            }, e.checked ? S.data.config.obrigacoes[e.dataset.ob] = `${(new Date).toISOString()} ${S.user.nome}` : delete S.data.config.obrigacoes[e.dataset.ob], 
            save("config"), vObrig(a, "mes", o);
        });
    } else {
        const e = eventosESocial();
        s.innerHTML = `<p class="hint" style="margin-top:0">Eventos dos últimos 60 dias que precisam ir ao eSocial. Marque quando o envio for feito (por você ou pelo contador).</p>${e.length ? `<div class="tbl-wrap"><table><thead><tr><th>Prazo</th><th>Funcionário</th><th>Evento</th><th>Situação</th><th></th></tr></thead><tbody>${e.map((a, e) => `<tr><td><b>${fd(a.prazo)}</b></td><td>${esc(a.c.nome)}</td><td>${a.t}<div class="hint">${a.info}</div></td><td>${i(a.prazo, a.feito)}</td><td class="n">${t ? `<label class="row hint" style="gap:6px"><input type="checkbox" data-es="${e}" ${a.feito ? "checked" : ""}> enviado</label>` : ""}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Nenhum evento pendente</b></div>'}\n      <p class="note">Prazos de referência do leiaute S-1.3 do eSocial. Confira no manual quando houver dúvida.</p>`, 
        $$("[data-es]", s).forEach(o => o.onchange = () => {
            const t = e[+o.dataset.es];
            t.c.esocial = {
                ...t.c.esocial || {}
            }, o.checked ? t.c.esocial[t.k] = iso(hoje()) : delete t.c.esocial[t.k], save("colab"), 
            audit(`${t.t} de ${t.c.nome}: ${o.checked ? "enviado" : "desmarcado"}`), vObrig(a, "es");
        });
    }
}

function adicionaisFixos(a) {
    const e = [], o = num(a.salario), t = conv(), s = +a.insal || 0, i = !!a.peric;
    return s && !i && e.push([ `Insalubridade ${s}%`, r2(T().salMin * s / 100) ]), i && e.push([ "Periculosidade 30%", r2(.3 * o) ]), 
    s && i && e.push([ "Aviso: insalubridade e periculosidade não acumulam (art. 193, § 2º); aplicada a periculosidade", 0 ]), 
    a.quebraCaixa && num(t.quebraCaixa) && e.push([ `Quebra de caixa ${t.quebraCaixa}%`, r2(o * num(t.quebraCaixa) / 100) ]), 
    num(a.gratif) && e.push([ "Gratificação de função", r2(num(a.gratif)) ]), {
        tot: r2(e.reduce((a, e) => a + e[1], 0)),
        det: e.filter(a => a[1])
    };
}

const benefs = () => S.data.config.beneficios || [];

function calcBenef(a, e) {
    return benefs().filter(e => (a.benefAdesao || {})[e.id]).map(o => {
        const t = +(a.benefAdesao[o.id].dep || 0), s = o.porDia ? diasTrabalhoPrevistos(a, e) : 0, i = r2(o.porDia ? num(o.valor) * s : num(o.valor) + num(o.valorDep) * t), n = r2("perc" === o.descTipo ? i * num(o.desc) / 100 : num(o.desc) + (o.descDep ? num(o.descDep) * t : 0));
        return {
            b: o,
            dep: t,
            dias: s,
            custo: i,
            desc: Math.min(n, i)
        };
    });
}

function simularContratacao(a = {}) {
    modal("Quanto custa contratar", `<div class="grid"><div class="fld"><label for="cc-s">Salário (R$)</label><input class="inp" type="number" step="0.01" id="cc-s" value="${a.salario || ""}"></div><div class="fld"><label for="cc-v">Vale-transporte por dia (R$)</label><input class="inp" type="number" step="0.01" id="cc-v" value="0"></div>\n    <div class="fld"><label for="cc-b">Outros benefícios por mês (R$)</label><input class="inp" type="number" step="0.01" id="cc-b" value="0"></div><div class="fld"><label for="cc-a">Adicional (periculosidade, comissão média…) R$</label><input class="inp" type="number" step="0.01" id="cc-a" value="0"></div>\n    <div class="fld"><label for="cc-r">Regime da empresa</label><select class="inp" id="cc-r">${opts([ [ "simples", "Simples Nacional (anexos I a III)" ], [ "normal", "Lucro Presumido ou Real" ] ], S.data.config.regime || S.data.config.regimeTrib || "simples")}</select></div></div><div id="cc-o"></div>`, {
        size: "lg",
        onMount: a => {
            const e = () => {
                const e = num($("#cc-s", a).value) + num($("#cc-a", a).value), o = 22 * num($("#cc-v", a).value), t = r2(Math.max(0, o - .06 * num($("#cc-s", a).value))), s = num($("#cc-b", a).value), i = "normal" === $("#cc-r", a).value, n = r2(4 * e / 3 / 12), r = r2(e / 12), d = r2(.08 * (e + n + r)), l = i ? r2(.278 * (e + n + r)) : 0, c = r2(.4 * d), p = r2(e + n + r + d + l + t + s + c), m = [ [ "Salário e adicionais", e ], [ "Férias + 1/3 (provisão)", n ], [ "13º salário (provisão)", r ], [ "FGTS 8%", d ], ...i ? [ [ "INSS patronal, RAT e terceiros (≈27,8%)", l ] ] : [], [ "Vale-transporte (parte da empresa)", t ], [ "Benefícios", s ], [ "Provisão da multa de 40% do FGTS", c ] ];
                $("#cc-o", a).innerHTML = e ? `<div class="tbl-wrap"><table><tbody>${m.map(([a, e]) => `<tr><td>${a}</td><td class="n">${brl(e)}</td></tr>`).join("")}<tr><th>Custo mensal</th><th class="n">${brl(p)}</th></tr><tr><th>Custo anual</th><th class="n">${brl(r2(12 * p))}</th></tr></tbody></table></div><p class="hint">O custo é <b>${(p / num($("#cc-s", a).value || 1)).toFixed(2).replace(".", ",")}×</b> o salário. ${i ? "" : "No Simples Nacional, o INSS patronal está dentro do DAS. "}Estimativa sem exames, uniforme, treinamento e convenção coletiva.</p>` : "";
            };
            $$("input,select", a).forEach(a => a.addEventListener("input", e)), e();
        }
    });
}

function feriasColetivas() {
    modal("Férias coletivas", `<p class="hint" style="margin-top:0">Para fechar a empresa, uma loja ou um setor. Até 2 períodos por ano, nenhum menor que 10 dias (CLT, art. 139, § 1º). Comunique o Ministério do Trabalho e o sindicato com 15 dias de antecedência e afixe aviso nos locais de trabalho (§§ 2º e 3º).</p>\n    <div class="grid"><div class="fld"><label for="fc-l">Abrangência</label><select class="inp" id="fc-l">${opts([ [ "", "Todas as lojas" ], ...(S.data.config.lojas || []).map(a => [ a.id, a.nome ]) ], "")}</select></div><div class="fld"><label for="fc-i">Início</label><input class="inp" type="date" id="fc-i" value="${iso(addD(hoje(), 20))}"></div><div class="fld"><label for="fc-d">Dias</label><input class="inp" type="number" min="10" max="30" id="fc-d" value="15"></div></div><div id="fc-p"></div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn sec" id="fc-cm">Comunicados (MTE e sindicato)</button><button class="btn" id="fc-ok">Programar para todos</button>',
        onMount: a => {
            const e = () => {
                const e = $("#fc-l", a).value, o = parseInt($("#fc-d", a).value) || 0, t = $("#fc-i", a).value;
                return ativos().filter(a => !([ "pj", "estagio" ].includes(a.tipo) || e && a.loja !== e)).map(a => {
                    const e = pd(a.admissao), s = e ? Math.min(12, meses13(e, pd(t))) : 12, i = statusFerias(a), n = e && diffD(e, pd(t)) < 365, r = n ? Math.floor(2.5 * s) : o;
                    return {
                        c: a,
                        dias: Math.min(o, r),
                        novo: n,
                        prop: r,
                        licenca: Math.max(0, o - r),
                        st: i
                    };
                });
            }, o = () => {
                const o = parseInt($("#fc-d", a).value) || 0, t = $("#fc-i", a).value, s = e(), i = t && diffD(hoje(), pd(t)) < 15;
                $("#fc-p", a).innerHTML = `${o < 10 ? '<p class="pill bad">Mínimo de 10 dias por período.</p>' : ""}${i ? '<p class="pill warn" style="white-space:normal">Faltam menos de 15 dias para o início: o prazo de comunicação ao MTE e ao sindicato não será cumprido.</p>' : ""}\n          <div class="tbl-wrap" style="max-height:40vh;overflow:auto"><table><thead><tr><th>Funcionário</th><th class="n">Dias de férias</th><th>Observação</th></tr></thead><tbody>${s.map(a => `<tr><td>${esc(a.c.nome)}</td><td class="n">${a.dias}</td><td class="hint">${a.novo ? `menos de 1 ano: férias proporcionais${a.licenca ? `; ${a.licenca} dia(s) de licença remunerada` : ""}; novo período aquisitivo começa no 1º dia (art. 140)` : ""}</td></tr>`).join("")}</tbody></table></div>`;
            };
            [ "#fc-l", "#fc-i", "#fc-d" ].forEach(e => $(e, a).addEventListener("input", o)), 
            o(), $("#fc-cm", a).onclick = () => {
                const o = S.data.config.empresa || {}, t = $("#fc-i", a).value, s = parseInt($("#fc-d", a).value) || 0, i = iso(addD(pd(t), s - 1)), n = $("#fc-l", a).options[$("#fc-l", a).selectedIndex].text, r = a => `<h2>Comunicação de férias coletivas</h2><p>${a}</p><p>${esc(o.nome || S.tenant.nome)}, CNPJ ${esc(o.cnpj || "—")}, com sede em ${esc([ o.endereco, o.cidade ].filter(Boolean).join(", ") || "—")}, comunica, nos termos do art. 139, §§ 2º e 3º, da CLT, que concederá férias coletivas de <b>${fd(t)} a ${fd(i)}</b> (${s} dias), abrangendo: <b>${esc(n)}</b>, com ${e().length} empregado(s).</p><p>${esc(o.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR")}.</p><div class="ass"><div>${esc(o.responsavel || o.nome || "")}</div></div>`;
                printDoc("Comunicação de férias coletivas", r("Ao Ministério do Trabalho e Emprego — Superintendência Regional do Trabalho.") + '<div class="pb"></div>' + r("Ao Sindicato dos Empregados no Comércio da base territorial.") + '<div class="pb"></div>' + `<h2>Aviso aos empregados</h2><p>Informamos que haverá férias coletivas de <b>${fd(t)} a ${fd(i)}</b>, com retorno em ${fd(iso(addD(pd(i), 1)))}, para: ${esc(n)}.</p>`);
            }, $("#fc-ok", a).onclick = () => {
                const o = parseInt($("#fc-d", a).value) || 0, t = $("#fc-i", a).value;
                if (o < 10 || !t) return toast("Informe o início e pelo menos 10 dias.", !0);
                const s = e();
                s.forEach(a => {
                    a.dias > 0 && S.data.ferias.push({
                        id: uid(),
                        colabId: a.c.id,
                        inicio: t,
                        dias: a.dias,
                        abono: !1,
                        coletiva: !0,
                        aquis: a.st.aquis ? iso(a.st.aquis) : a.c.admissao,
                        calc: calcFerias(a.c, a.dias, !1, !1)
                    }), a.licenca && S.data.ocorr.push({
                        id: uid(),
                        colabId: a.c.id,
                        tipo: "abono",
                        data: iso(addD(pd(t), a.dias)),
                        inicio: iso(addD(pd(t), a.dias)),
                        dias: a.licenca,
                        desc: "Licença remunerada (férias coletivas, art. 140)"
                    });
                }), S.data.avisos.push({
                    id: uid(),
                    titulo: "Férias coletivas",
                    texto: `Teremos férias coletivas de ${fd(t)} a ${fd(iso(addD(pd(t), o - 1)))}. O pagamento é feito até 2 dias antes do início.`,
                    fixado: !0,
                    em: (new Date).toISOString(),
                    por: S.user.nome,
                    lidos: [],
                    exigeCiencia: !0,
                    cientes: []
                }), save("ferias"), save("ocorr"), save("avisos"), audit(`Programou férias coletivas de ${o} dias a partir de ${fd(t)} para ${s.length} pessoa(s)`), 
                closeModal(), toast(`Férias coletivas programadas para ${s.length} pessoa(s) e aviso publicado no portal.`);
            };
        }
    });
}
