function vAbs(a, e = S.absComp || iso(hoje()).slice(0, 7)) {
    S.absComp = e;
    const [o, t] = e.split("-").map(Number), s = new Date(o, t, 0).getDate(), i = inicioControle(), n = ativos().filter(a => "pj" !== a.tipo).map(a => {
        let e = 0, n = 0, r = 0, d = 0, l = 0;
        for (let c = 1; c <= s; c++) {
            const s = new Date(o, t - 1, c), p = iso(s);
            if (s >= hoje() || pd(a.admissao) > s || p < i || !ESC_DIA(s, a)) continue;
            e++;
            const m = emFolga(a, p), u = regDia(a.id, p);
            "Férias" === m ? d++ : m ? r++ : u && u.marc.length ? atrasoMin(a, p, u.marc.slice().sort()) > 0 && l++ : n++;
        }
        const c = e - d;
        return {
            c: a,
            uteis: c,
            faltas: n,
            atest: r,
            atras: l,
            taxa: c ? (n + r) / c : 0
        };
    }).sort((a, e) => e.taxa - a.taxa), r = n.reduce((a, e) => ({
        u: a.u + e.uteis,
        f: a.f + e.faltas,
        a: a.a + e.atest
    }), {
        u: 0,
        f: 0,
        a: 0
    }), d = r.u ? (r.f + r.a) / r.u : 0, l = a => (100 * a).toFixed(1).replace(".", ",") + "%";
    a.innerHTML = `<div class="row" style="margin-bottom:16px"><input class="inp" type="month" id="ab-c" value="${e}" style="width:auto" aria-label="Mês"><span class="sp"></span><span class="hint">Dias previstos na escala desde ${fd(i)} (início do controle) até ontem · feriados não entram</span></div>\n    <div class="kpis"><div class="kpi"><b style="color:${d > .03 ? "var(--bad)" : "var(--ok)"}">${l(d)}</b><span>taxa de absenteísmo</span></div><div class="kpi"><b>${r.f}</b><span>faltas sem justificativa</span></div><div class="kpi"><b>${r.a}</b><span>dias de atestado ou suspensão</span></div><div class="kpi"><b>${n.reduce((a, e) => a + e.atras, 0)}</b><span>entradas com atraso</span></div></div>\n    ${n.length ? `<div class="tbl-wrap"><table><thead><tr><th>Colaborador</th><th class="n">Dias previstos</th><th class="n">Faltas</th><th class="n">Atestados</th><th class="n">Atrasos</th><th>Absenteísmo</th></tr></thead><tbody>${n.map(a => `<tr><td><b>${esc(a.c.nome)}</b></td><td class="n">${a.uteis}</td><td class="n">${a.faltas || ""}</td><td class="n">${a.atest || ""}</td><td class="n">${a.atras || ""}</td><td><div class="row" style="flex-wrap:nowrap"><div class="bar" style="width:120px"><i style="width:${Math.min(100, 500 * a.taxa)}%;background:${a.taxa > .05 ? "var(--bad)" : a.taxa > .02 ? "var(--warn)" : "var(--ok)"}"></i></div><b>${l(a.taxa)}</b></div></td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty">Sem colaboradores ativos.</div>'}\n    <p class="note">Referência de mercado: até 3% é considerado saudável. Faltas sem justificativa podem ser descontadas com o DSR da semana (Lei 605/49, art. 6º).</p>`, 
    $("#ab-c", a).onchange = e => vAbs(a, e.target.value);
}

const descAdiant = (a, e) => r2(S.data.adiant.filter(e => e.colabId === a).reduce((a, o) => {
    const t = 12 * (+e.slice(0, 4) - +o.comp.slice(0, 4)) + (+e.slice(5) - +o.comp.slice(5));
    return a + (t >= 0 && t < o.parcelas ? o.valor / o.parcelas : 0);
}, 0));

function vFin(a, e = S.finComp || iso(hoje()).slice(0, 7)) {
    S.finComp = e;
    const o = S.data.config.regime || "simples", t = S.data.folhas.find(a => !a.tipo && a.comp === e), s = "simples" === o ? 0 : .278, i = ativos().filter(a => "pj" !== a.tipo).map(a => {
        const o = t && t.itens.find(e => e.colabId === a.id), i = o ? folhaItem(o).base : num(a.salario), n = r2(.08 * i), r = r2(i * s), d = r2(i / 12 + i / 12 * 4 / 3), l = r2(d * (.08 + s));
        return {
            c: a,
            bruto: i,
            fgts: n,
            patr: r,
            prov: r2(d + l),
            custo: r2(i + n + r + d + l),
            adi: descAdiant(a.id, e)
        };
    }).sort((a, e) => e.custo - a.custo), n = ativos().filter(a => "pj" === a.tipo).reduce((a, e) => a + num(e.salario), 0), r = a => r2(i.reduce((e, o) => e + o[a], 0)), d = r("custo") + n, l = {};
    i.forEach(a => {
        const e = a.c.depto || "Sem setor";
        l[e] = (l[e] || 0) + a.custo;
    });
    const c = Math.max(1, ...Object.values(l));
    a.innerHTML = `<div class="row" style="margin-bottom:16px"><input class="inp" type="month" id="fi-c" value="${e}" style="width:auto" aria-label="Mês">\n      <select class="inp" id="fi-r" style="width:auto" aria-label="Regime tributário" ${podeEditar() && can("admin") ? "" : "disabled"}>${opts([ [ "simples", "Simples Nacional (anexos I a III)" ], [ "normal", "Lucro Presumido ou Real" ] ], o)}</select><span class="sp"></span>\n      <span class="hint">${t ? `Valores da folha de ${mesNome(e)}` : "Sem folha gerada: usando salários base"}</span><button class="btn" id="fi-gp" ${t ? "" : 'disabled title="Gere a folha do mês primeiro"'}>Guia de pagamento</button></div>\n    <div class="kpis"><div class="kpi"><b style="font-size:22px">${brl(r("bruto"))}</b><span>folha bruta CLT</span></div><div class="kpi"><b style="font-size:22px">${brl(r("fgts") + r("patr"))}</b><span>encargos do mês</span></div><div class="kpi"><b style="font-size:22px">${brl(r("prov"))}</b><span>provisão férias e 13º</span></div><div class="kpi"><b style="font-size:22px">${brl(d)}</b><span>custo total com pessoal</span></div></div>\n    <div class="cols"><section class="panel"><h2>Custo por colaborador</h2><div class="tbl-wrap"><table><thead><tr><th>Colaborador</th><th class="n">Bruto</th><th class="n">Encargos</th><th class="n">Provisões</th><th class="n">Custo</th></tr></thead><tbody>${i.map(a => `<tr><td>${esc(a.c.nome)}</td><td class="n">${brl(a.bruto)}</td><td class="n">${brl(a.fgts + a.patr)}</td><td class="n">${brl(a.prov)}</td><td class="n"><b>${brl(a.custo)}</b></td></tr>`).join("")}${n ? `<tr><td>Prestadores PJ</td><td class="n">${brl(n)}</td><td></td><td></td><td class="n"><b>${brl(n)}</b></td></tr>` : ""}</tbody></table></div></section>\n      <div><section class="panel"><h2>Por setor</h2>${Object.entries(l).sort((a, e) => e[1] - a[1]).map(([a, e]) => `<div style="margin-bottom:10px"><div class="row"><span>${esc(a)}</span><span class="sp"></span><b>${brl(e)}</b></div><div class="bar"><i style="width:${e / c * 100}%"></i></div></div>`).join("") || '<p class="hint">Sem dados.</p>'}</section>\n      <section class="panel"><h2>Adiantamentos a descontar</h2><b style="font-size:22px">${brl(r("adi"))}</b><p class="hint" style="margin:4px 0 0">Parcelas de adiantamentos e vales que caem em ${mesNome(e)}.</p></section></div></div>\n    <p class="note">${"simples" === o ? "No Simples Nacional (anexos I a III) a contribuição patronal ao INSS está dentro do DAS; entram FGTS 8% e provisões." : "Encargos estimados: INSS patronal 20% + RAT 2% + terceiros 5,8% sobre a folha, além do FGTS 8%."} Provisões: 1/12 de 13º e 1/12 de férias + 1/3 por mês, com encargos.</p>`, 
    $("#fi-c", a).onchange = e => vFin(a, e.target.value), $("#fi-r", a).onchange = o => {
        S.data.config.regime = o.target.value, save("config"), vFin(a, e);
    };
}

const TIPOS_ADI = {
    adiantamento: "Adiantamento salarial",
    vale: "Vale",
    emprestimo: "Empréstimo consignado",
    outro: "Outro desconto"
};

function vAdiant(a) {
    const e = iso(hoje()).slice(0, 7), o = podeEditar(), t = S.data.adiant.slice().sort((a, e) => e.data.localeCompare(a.data)), s = a => Math.max(0, Math.min(a.parcelas, 12 * (+e.slice(0, 4) - +a.comp.slice(0, 4)) + (+e.slice(5) - +a.comp.slice(5))));
    a.innerHTML = `<div class="row" style="margin-bottom:14px"><span class="hint">As parcelas entram automaticamente como desconto ao gerar a folha do mês.</span><span class="sp"></span><button class="btn sec" id="ad-ex">Extrato por colaborador</button>${o ? '<button class="btn" id="ad-n">Lançar</button>' : ""}</div>\n    ${t.length ? `<div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Colaborador</th><th>Tipo</th><th class="n">Valor</th><th class="n">Parcelas</th><th>Situação</th><th></th></tr></thead><tbody>${t.map(a => {
        const e = s(a);
        return `<tr><td>${fd(a.data)}</td><td><b>${esc((colabById(a.colabId) || {}).nome || "—")}</b>${a.desc ? `<div class="hint">${esc(a.desc)}</div>` : ""}</td><td>${TIPOS_ADI[a.tipo]}</td><td class="n">${brl(a.valor)}</td><td class="n">${a.parcelas}× ${brl(a.valor / a.parcelas)}<div class="hint">a partir de ${a.comp.split("-").reverse().join("/")}</div></td><td>${e >= a.parcelas ? '<span class="pill ok">Quitado</span>' : `<span class="pill warn">${e} de ${a.parcelas} descontadas</span>`}</td><td class="n">${o ? `<button class="btn ghost sm" data-x="${a.id}" style="color:var(--bad)">Excluir</button>` : ""}</td></tr>`;
    }).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Nenhum lançamento</b>Registre adiantamentos, vales e empréstimos. Pedidos de adiantamento aprovados no portal entram aqui sozinhos.</div>'}`;
    const i = $("#ad-n", a);
    i && (i.onclick = () => {
        if (!ativos().length) return toast("Cadastre colaboradores primeiro.", !0);
        modal("Lançar adiantamento ou vale", `<div class="grid"><div class="fld full"><label for="an-c">Colaborador</label><select class="inp" id="an-c">${colabOpts()}</select></div>\n      <div class="fld"><label for="an-t">Tipo</label><select class="inp" id="an-t">${opts(Object.entries(TIPOS_ADI), "adiantamento")}</select></div><div class="fld"><label for="an-v">Valor total (R$)</label><input class="inp" id="an-v" inputmode="decimal"></div>\n      <div class="fld"><label for="an-d">Data</label><input class="inp" type="date" id="an-d" value="${iso(hoje())}"></div><div class="fld"><label for="an-p">Parcelas</label><input class="inp" type="number" id="an-p" min="1" max="24" value="1"></div>\n      <div class="fld"><label for="an-m">Descontar a partir de</label><input class="inp" type="month" id="an-m" value="${e}"></div><div class="fld full"><label for="an-x">Descrição</label><input class="inp" id="an-x" placeholder="Opcional"></div></div><div id="an-w"></div>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="an-ok">Lançar</button>',
            onMount: o => {
                const t = () => {
                    const a = colabById($("#an-c", o).value), e = num($("#an-v", o).value), t = parseInt($("#an-p", o).value) || 1, s = .3 * num(a.salario);
                    $("#an-w", o).innerHTML = e / t > s ? `<p class="pill warn" style="white-space:normal">A parcela passa de 30% do salário (${brl(s)}). Para consignado, a Lei 10.820/03 limita a 35% da remuneração disponível.</p>` : "";
                };
                $$("input,select", o).forEach(a => a.addEventListener("input", t)), $("#an-ok", o).onclick = () => {
                    const t = num($("#an-v", o).value), s = Math.min(24, Math.max(1, parseInt($("#an-p", o).value) || 1)), i = colabById($("#an-c", o).value);
                    if (!t) return toast("Informe o valor.", !0);
                    S.data.adiant.push({
                        id: uid(),
                        colabId: i.id,
                        tipo: $("#an-t", o).value,
                        valor: t,
                        parcelas: s,
                        data: $("#an-d", o).value,
                        comp: $("#an-m", o).value || e,
                        desc: $("#an-x", o).value.trim()
                    }), save("adiant"), audit(`Lançou ${TIPOS_ADI[$("#an-t", o).value]} de ${brl(t)} para ${i.nome}`), 
                    closeModal(), toast("Lançamento salvo."), vAdiant(a);
                };
            }
        });
    }), $$("[data-x]", a).forEach(e => e.onclick = () => confirmar("Excluir este lançamento?", () => {
        S.data.adiant = S.data.adiant.filter(a => a.id !== e.dataset.x), save("adiant"), 
        audit("Excluiu adiantamento"), vAdiant(a);
    }, "Excluir", !0)), $("#ad-ex", a).onclick = () => modal("Extrato de adiantamentos", `<div class="fld"><label for="ex-c">Colaborador</label><select class="inp" id="ex-c">${colabOpts("", !1)}</select></div>`, {
        size: "sm",
        foot: '<button class="btn" id="ex-ok">Gerar PDF</button>',
        onMount: a => $("#ex-ok", a).onclick = () => {
            const e = colabById($("#ex-c", a).value), o = S.data.adiant.filter(a => a.colabId === e.id).sort((a, e) => a.data.localeCompare(e.data));
            printDoc("Extrato de adiantamentos", `<h2>Extrato de adiantamentos e vales</h2><p><b>${esc(e.nome)}</b> · CPF ${esc(e.cpf || "—")}</p><table><tr><th>Data</th><th>Tipo</th><th>Descrição</th><th class="n">Valor</th><th class="n">Parcelas</th><th class="n">Descontadas</th><th class="n">Saldo</th></tr>${o.map(a => {
                const e = s(a);
                return `<tr><td>${fd(a.data)}</td><td>${TIPOS_ADI[a.tipo]}</td><td>${esc(a.desc || "")}</td><td class="n">${brl(a.valor)}</td><td class="n">${a.parcelas}</td><td class="n">${e}</td><td class="n">${brl(a.valor - a.valor / a.parcelas * e)}</td></tr>`;
            }).join("") || '<tr><td colspan="7">Sem lançamentos.</td></tr>'}</table><div class="ass"><div>Colaborador</div><div>Empregador</div></div>`), 
            closeModal();
        }
    });
}

const ROTEIROS = {
    vendedor: [ "Conte uma venda difícil que você conseguiu fechar. O que fez de diferente?", "Como você atende um cliente que só quer saber o preço?", "Já trabalhou com meta? Como se organizava para bater?", "O que você faz quando o cliente pede um desconto que você não pode dar?" ],
    caixa: [ "Já trabalhou com caixa? Quais meios de pagamento?", "O que você faz se o caixa fecha com diferença?", "Como lida com fila grande e cliente impaciente?", "Como confere dinheiro, cartão e PIX ao longo do dia?" ],
    tecnico: [ "Que tipos de reparo em celular você já faz sozinho?", "Como você registra o estado do aparelho na entrada?", "O que faz se descobre outro defeito durante o conserto?", "Como protege os dados do cliente no aparelho?" ],
    gerente: [ "Como você monta uma escala justa e que cubra a loja?", "Conte como resolveu um conflito na equipe.", "Como acompanha metas e o que faz quando a loja está abaixo?", "Como dá um retorno negativo a um funcionário?" ],
    financeiro: [ "Que análise de crédito você já fez? Quais critérios usava?", "Como lida com um cliente insistindo para aprovar?", "Que planilhas ou sistemas financeiros domina?", "Como garante o sigilo dos dados dos clientes?" ],
    geral: [ "Fale um pouco da sua última experiência de trabalho.", "Por que quer trabalhar aqui?", "Qual sua disponibilidade de horário, inclusive fins de semana?", "Conte uma situação em que você resolveu um problema sozinho(a)." ]
}, roteiroDe = a => {
    const e = CARGOS.find(e => e.re.test(a.titulo || ""));
    return ROTEIROS[e && ROTEIROS[e.k] ? e.k : "geral"];
}, foneWa = a => {
    const e = String(a || "").replace(/\D/g, "");
    return e ? e.length <= 11 ? "55" + e : e : "";
}, abrirWa = (a, e) => {
    const o = foneWa(a);
    if (!o) return toast("Candidato sem telefone.", !0);
    window.open(`https://wa.me/${o}?text=${encodeURIComponent(e)}`, "_blank", "noopener");
}, empNomeR = () => (S.data.config.empresa || {}).nome || S.tenant.nome;

let _pdfjs = null;

async function textoPdf(a) {
    _pdfjs || await new Promise((a, e) => {
        const o = document.createElement("script");
        o.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", o.onload = a, 
        o.onerror = e, document.head.appendChild(o);
    }), _pdfjs = window.pdfjsLib, _pdfjs.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const e = atob(a.split(",")[1]), o = new Uint8Array(e.length);
    for (let a = 0; a < e.length; a++) o[a] = e.charCodeAt(a);
    const t = await _pdfjs.getDocument({
        data: o
    }).promise;
    let s = "";
    for (let a = 1; a <= Math.min(t.numPages, 4); a++) {
        s += (await (await t.getPage(a)).getTextContent()).items.map(a => a.str).join(" ") + "\n";
    }
    return s.slice(0, 7e3);
}

const docsCand = () => CHECK_ADM.map((a, e) => [ a, e ]).filter(([a]) => /Documento com foto|Carteira de Trabalho|Comprovante de residência|PIS|Título|Certidão de nascimento|filhos menores/i.test(a)), linkProposta = a => {
    const e = new URL("vagas.html", location.href);
    return e.search = "", e.hash = "", e.searchParams.set("empresa", S.tenant.id), e.searchParams.set("proposta", a), 
    e.href;
};

function blocoAdmDigital(a, e) {
    const o = e.propostaId && S.data.propostas.find(a => a.id === e.propostaId), t = o ? S.data.admdocs.filter(a => a.token === o.id) : [];
    o && t.forEach(a => {
        const o = CHECK_ADM[a.item];
        o && !e.check[o] && (e.check[o] = `${new Date(a.em).toLocaleDateString("pt-BR")} · enviado pelo candidato`, 
        save("admis"));
    }), o && "aceita" === o.status && o.aceite && o.aceite.pix && !e.check["Dados bancários ou chave PIX"] && (e.check["Dados bancários ou chave PIX"] = `${new Date(o.respondidaEm).toLocaleDateString("pt-BR")} · informado pelo candidato`, 
    save("admis"));
    const s = o ? "aceita" === o.status ? `<span class="pill ok">Proposta aceita em ${new Date(o.respondidaEm).toLocaleDateString("pt-BR")}</span>` : "recusada" === o.status ? `<span class="pill bad">Proposta recusada${o.recusaMotivo ? ": " + esc(o.recusaMotivo) : ""}</span>` : '<span class="pill warn">Proposta enviada, aguardando resposta</span>' : "";
    (a.querySelector(".modal-b") || a).insertAdjacentHTML("afterbegin", `<section class="panel" style="margin-bottom:14px"><div class="row"><b style="flex:1">Proposta e admissão digital</b>${s}</div>\n    ${o ? `<p class="hint">${t.length} de ${docsCand().length} documentos recebidos${o.aceite && o.aceite.pix ? ` · PIX/conta: ${esc(o.aceite.pix)}` : ""}${o.aso && o.aso.data ? ` · exame admissional ${fd(o.aso.data)}` : ""}</p>${t.length ? `<div class="row" style="flex-wrap:wrap;gap:6px">${t.map(a => `<a class="btn ghost sm" href="${a.data}" download="${esc(a.nome || "documento")}">${esc((CHECK_ADM[a.item] || "Documento").split(" (")[0])}</a>`).join("")}</div>` : ""}` : '<p class="hint">Envie a carta-proposta por um link: o candidato aceita, informa o PIX e manda os documentos por foto, sem precisar vir à loja.</p>'}\n    ${podeEditar() && "concluida" !== e.status ? `<div class="row" style="margin-top:8px"><button class="btn sec sm" id="pd-env">${o ? "Reenviar link" : "Criar proposta e link"}</button></div>` : ""}</section>`);
    const i = $("#pd-env", a);
    i && (i.onclick = () => {
        if (o) return enviarLinkProposta(e, o);
        modal("Carta-proposta", `<div class="grid"><div class="fld"><label for="pp-h">Horário de trabalho</label><input class="inp" id="pp-h" value="${esc((() => {
            try {
                return resumoEscala((S.data.config.escalas || [])[0] || ESCALAS_PADRAO[0]);
            } catch (a) {
                return `Conforme escala da loja, até ${limiteSemanalMin() / 60}h semanais`;
            }
        })())}"></div><div class="fld"><label for="pp-l">Local</label><input class="inp" id="pp-l" value="${esc([ (S.data.config.empresa || {}).endereco, (S.data.config.empresa || {}).cidade ].filter(Boolean).join(", "))}"></div>\n      <div class="fld full"><label for="pp-b">Benefícios</label><input class="inp" id="pp-b" placeholder="Ex.: vale-transporte, comissão de 2% sobre vendas"></div><div class="fld"><label for="pp-ad">Exame admissional: data</label><input class="inp" type="date" id="pp-ad"></div><div class="fld"><label for="pp-ac">Clínica e endereço</label><input class="inp" id="pp-ac"></div>\n      <div class="fld"><label for="pp-v">Responder até</label><input class="inp" type="date" id="pp-v" value="${iso(addD(hoje(), 3))}"></div></div>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pp-ok">Criar e enviar</button>',
            onMount: a => $("#pp-ok", a).onclick = () => {
                const o = Array.from(crypto.getRandomValues(new Uint8Array(18)), a => "abcdefghijkmnpqrstuvwxyz23456789"[a % 32]).join(""), t = {
                    id: o,
                    nome: e.nome,
                    cargo: e.cargo,
                    salario: e.salario,
                    contrato: TIPOS_CONTRATO[e.tipo] || "",
                    inicio: e.inicio,
                    horario: $("#pp-h", a).value.trim(),
                    local: $("#pp-l", a).value.trim(),
                    beneficios: $("#pp-b", a).value.trim(),
                    aso: {
                        data: $("#pp-ad", a).value,
                        clinica: $("#pp-ac", a).value.trim()
                    },
                    validade: $("#pp-v", a).value,
                    empresa: empNomeR(),
                    docs: docsCand().map(([a, e]) => ({
                        t: a,
                        i: e
                    })),
                    status: "enviada",
                    criada: (new Date).toISOString()
                };
                S.data.propostas.push(t), e.propostaId = o, save("propostas"), save("admis"), audit(`Enviou carta-proposta para ${e.nome}`), 
                closeModal(), enviarLinkProposta(e, t);
            }
        });
    });
}

function enviarLinkProposta(a, e) {
    const o = linkProposta(e.id);
    modal("Link da proposta", `<p style="margin-top:0">Envie para ${esc(a.nome.split(" ")[0])}. Pelo link, a pessoa vê a proposta, aceita, informa o PIX e envia os documentos por foto.</p><input class="inp" readonly value="${esc(o)}" onclick="this.select()"><p class="note">O link é secreto e único: não divulgue. Depois de concluir a admissão, libere o portal para a assinatura do contrato antes do primeiro dia.</p>`, {
        foot: '<button class="btn sec" id="lk-c">Copiar</button>' + (a.telefone ? '<button class="btn" id="lk-w">Enviar pelo WhatsApp</button>' : ""),
        onMount: e => {
            $("#lk-c", e).onclick = () => {
                navigator.clipboard && navigator.clipboard.writeText(o), toast("Link copiado.");
            };
            const t = $("#lk-w", e);
            t && (t.onclick = () => abrirWa(a.telefone, `Olá, ${a.nome.split(" ")[0]}! Que alegria: você foi aprovado(a) para ${a.cargo} na ${empNomeR()}. Veja a proposta, aceite e envie seus documentos por este link: ${o}`));
        }
    });
}

const CHECK_ADM = [ "Documento com foto (RG ou CNH) e CPF", "Carteira de Trabalho Digital", "Comprovante de residência", "PIS/NIT", "Título de eleitor", "Certidão de nascimento ou casamento", "Certidão e vacinação dos filhos menores de 14 anos", "Exame admissional (ASO)", "Dados bancários ou chave PIX", "Contrato de trabalho assinado", "Termo LGPD assinado", "Opção de vale-transporte", "Envio ao eSocial (S-2200) até o dia anterior ao início" ];

function novaAdmissao(a = {}) {
    modal("Nova admissão", `<div class="grid"><div class="fld full"><label for="nd-n">Nome completo</label><input class="inp" id="nd-n" value="${esc(a.nome || "")}"></div>\n    <div class="fld"><label for="nd-cpf">CPF</label><input class="inp" id="nd-cpf" data-mask="cpf" value="${esc(a.cpf || "")}"></div><div class="fld"><label for="nd-t">Telefone (WhatsApp)</label><input class="inp" id="nd-t" data-mask="tel" value="${esc(a.telefone || "")}"></div><div class="fld"><label for="nd-e">E-mail</label><input class="inp" id="nd-e" type="email" value="${esc(a.email || "")}"></div>\n    <div class="fld"><label for="nd-c">Cargo</label><input class="inp" id="nd-c" value="${esc(a.cargo || "")}"></div><div class="fld"><label for="nd-d">Setor</label><input class="inp" id="nd-d" value="${esc(a.depto || "")}"></div>\n    <div class="fld"><label for="nd-s">Salário (R$)</label><input class="inp" id="nd-s" inputmode="decimal" value="${a.salario ? String(a.salario).replace(".", ",") : ""}"></div><div class="fld"><label for="nd-tp">Contrato</label><select class="inp" id="nd-tp">${opts(Object.entries(TIPOS_CONTRATO), TIPOS_CONTRATO[a.tipo] ? a.tipo : "experiencia")}</select></div>\n    <div class="fld"><label for="nd-i">Início previsto</label><input class="inp" type="date" id="nd-i" value="${a.inicio || iso(addD(hoje(), 7))}"></div><label class="full row hint" style="gap:8px;align-items:flex-start"><input type="checkbox" id="nd-dig" checked style="margin-top:4px"> <span>Admissão digital: criar o acesso ao portal agora, enviar a ficha para o funcionário completar (com foto) e o encaminhamento para o exame admissional</span></label></div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="nd-ok">Abrir processo</button>',
        onMount: e => {
            masks(e), $("#nd-ok", e).onclick = () => {
                const o = $("#nd-n", e).value.trim(), t = $("#nd-cpf", e).value.trim();
                if (!o) return toast("Informe o nome.", !0);
                if (t && !cpfValido(t)) return toast("CPF inválido.", !0);
                if (S.data.admis.push({
                    id: uid(),
                    nome: o,
                    cpf: t,
                    telefone: $("#nd-t", e).value.trim(),
                    email: $("#nd-e", e).value.trim() || a.email || "",
                    cargo: $("#nd-c", e).value.trim(),
                    depto: $("#nd-d", e).value.trim(),
                    salario: num($("#nd-s", e).value),
                    tipo: $("#nd-tp", e).value,
                    inicio: $("#nd-i", e).value,
                    check: {},
                    status: "andamento",
                    criado: iso(hoje()),
                    candId: a.candId || null,
                    ...a.admRecId ? {
                        origem: "NEXUM Recrutamento"
                    } : {}
                }), a.admRecId && (S.data.admRec = (S.data.admRec || []).filter(e => e.id !== a.admRecId), 
                save("admRec")), $("#nd-dig", e) && $("#nd-dig", e).checked) {
                    const a = S.data.admis[S.data.admis.length - 1];
                    a.cpf ? setTimeout(() => iniciarAdmissaoDigital(a), 300) : toast("Para a admissão digital, informe o CPF.", !0);
                }
                save("admis"), audit(`Abriu admissão de ${o}`), closeModal(), toast("Processo de admissão aberto."), 
                go("adm");
            };
        }
    });
}

function vAdm(a) {
    const e = podeEditar(), o = S.data.admis.slice().sort((a, e) => ("andamento" === a.status ? -1 : 1) - ("andamento" === e.status ? -1 : 1) || a.inicio.localeCompare(e.inicio));
    a.innerHTML = `<div class="row" style="margin-bottom:14px"><span class="hint">Checklist de documentos, exame admissional e prazo do eSocial de cada contratação.</span><span class="sp"></span>${e ? '<button class="btn" id="ad-n">Nova admissão</button><button class="btn sec" id="ad-imp">Importar do Recrutamento</button>' : ""}</div>\n    ${o.length ? `<div class="adm-grid">${o.map(a => {
        const e = CHECK_ADM.filter(e => a.check[e]).length, o = diffD(hoje(), pd(a.inicio));
        return `<section class="panel adm" data-p="${a.id}"><div class="row"><b style="font-size:16px">${esc(a.nome)}</b><span class="sp"></span>${"concluida" === a.status ? '<span class="pill ok">Admitido</span>' : o < 0 ? '<span class="pill bad">Início passou</span>' : o <= 2 ? `<span class="pill warn">Começa em ${o} dia${1 === o ? "" : "s"}</span>` : `<span class="pill">Início ${fd(a.inicio)}</span>`}</div>\n      <div class="hint">${esc(a.cargo || "")}${a.depto ? " · " + esc(a.depto) : ""}${a.salario ? " · " + brl(a.salario) : ""}</div><div class="bar" style="margin:10px 0 4px"><i style="width:${e / CHECK_ADM.length * 100}%"></i></div><div class="hint">${e} de ${CHECK_ADM.length} itens</div></section>`;
    }).join("")}</div>` : '<div class="panel empty"><b>Nenhuma admissão em andamento</b>Abra um processo aqui ou admita um candidato aprovado no Recrutamento.</div>'}`;
    const t = $("#ad-n", a);
    t && (t.onclick = () => novaAdmissao());
    const s = $("#ad-imp", a);
    s && (s.onclick = () => {
        const a = document.createElement("input");
        a.type = "file", a.accept = ".json,application/json", a.onchange = async () => {
            const e = a.files[0];
            if (!e) return;
            let o;
            try {
                o = JSON.parse(await e.text());
            } catch (a) {
                return toast("Arquivo inválido.", !0);
            }
            if (!o || "nexum-admissao" !== o.formato || !o.candidato || !o.vaga) return toast('Este arquivo não veio do NEXUM Recrutamento. Use o botão "Enviar para admissão" na ficha do candidato aprovado.', !0);
            const t = o.candidato, s = String(t.telefone || "").replace(/\D/g, ""), i = 11 === s.length ? `(${s.slice(0, 2)}) ${s.slice(2, 7)}-${s.slice(7)}` : s;
            S.data.admis.some(a => a.nome === t.nome && "concluida" !== a.status) && toast(`Já existe uma admissão em andamento para ${t.nome}. Confira antes de salvar.`, !0), 
            novaAdmissao({
                nome: t.nome,
                cpf: t.cpf || "",
                telefone: i,
                email: t.email,
                cargo: o.vaga.cargo,
                depto: o.vaga.area,
                salario: o.vaga.salario || ""
            }), o.proposta && o.proposta.inicio && setTimeout(() => {
                const a = $("#nd-i");
                a && (a.value = o.proposta.inicio);
            }, 60), audit(`Importou ${t.nome} do NEXUM Recrutamento para admissão`), toast(t.cpf ? `Dados de ${t.nome} carregados da proposta aceita${o.proposta && (o.proposta.documentos || []).length ? `, com ${o.proposta.documentos.length} documento(s) recebido(s) no recrutamento` : ""}. Confira e clique em Abrir processo.` : `Dados de ${t.nome} carregados. Informe o CPF e a data de início para salvar.`);
        }, a.click();
    }), $$("[data-p]", a).forEach(a => a.onclick = () => {
        const o = S.data.admis.find(e => e.id === a.dataset.p), t = "concluida" === o.status || !e;
        modal(`Admissão — ${o.nome}`, `<div class="hint" style="margin-bottom:12px">${esc(o.cargo)} · ${TIPOS_CONTRATO[o.tipo]} · início ${fd(o.inicio)} · CPF ${esc(o.cpf || "não informado")}</div>\n      ${CHECK_ADM.map((a, e) => `<label class="check-row" style="padding:8px 0;border-bottom:1px solid var(--line2)"><input type="checkbox" data-i="${e}" ${o.check[a] ? "checked" : ""} ${t ? "disabled" : ""}> <span>${esc(a)}${o.check[a] ? `<br><span class="hint">${esc(o.check[a])}</span>` : ""}</span></label>`).join("")}`, {
            foot: t ? "" : '<button class="btn sec" id="am-x" style="color:var(--bad)">Cancelar processo</button><span class="sp"></span><button class="btn" id="am-ok">Concluir e cadastrar</button>',
            onMount: a => {
                blocoAdmDigital(a, o), $$("[data-i]", a).forEach(a => a.onchange = () => {
                    const e = CHECK_ADM[a.dataset.i];
                    a.checked ? o.check[e] = `${(new Date).toLocaleDateString("pt-BR")} · ${S.user.nome}` : delete o.check[e], 
                    save("admis");
                });
                const e = $("#am-x", a);
                e && (e.onclick = () => confirmar("Cancelar este processo de admissão?", () => {
                    S.data.admis = S.data.admis.filter(a => a !== o), save("admis"), go("adm");
                }, "Cancelar processo", !0));
                const t = $("#am-ok", a);
                t && (t.onclick = () => {
                    const a = CHECK_ADM.filter(a => !o.check[a]), e = () => {
                        if (ativos().length >= licenca().plano.limite) return toast(`Seu plano permite até ${licenca().plano.limite} colaboradores ativos.`, !0);
                        const a = o.colabId && colabById(o.colabId);
                        if (a) return a.status = "ativo", a.admissao = o.inicio, save("colab"), o.status = "concluida", 
                        save("admis"), audit(`Concluiu a admissão de ${o.nome}`), closeModal(), toast("Admissão concluída. O cadastro já tem os dados enviados pelo portal."), 
                        formColab(a.id);
                        const e = {
                            id: uid(),
                            nome: o.nome,
                            cpf: o.cpf,
                            telefone: o.telefone,
                            email: o.email,
                            cargo: o.cargo,
                            depto: o.depto,
                            salario: o.salario,
                            tipo: o.tipo,
                            admissao: o.inicio,
                            status: "ativo",
                            dependentes: 0,
                            lgpd: !!o.check["Termo LGPD assinado"],
                            criadoEm: (new Date).toISOString()
                        };
                        if (S.data.colab.push(e), save("colab"), o.status = "concluida", o.colabId = e.id, 
                        save("admis"), o.candId) {
                            const a = S.data.cands.find(a => a.id === o.candId);
                            a && (a.admitido = !0, save("cands"));
                        }
                        audit(`Concluiu a admissão de ${o.nome}`), closeModal(), toast("Colaborador cadastrado. Complete os dados restantes."), 
                        formColab(e.id);
                    };
                    a.length ? confirmar(`Ainda faltam <b>${a.length}</b> itens, entre eles: ${a.slice(0, 3).map(esc).join("; ")}. Concluir mesmo assim?`, e, "Concluir") : e();
                });
            }
        });
    });
}

const CHECK_DEM = [ "Aviso prévio entregue e assinado", "Exame demissional (ASO)", "Cálculo das verbas conferido", "Pagamento das verbas (até 10 dias)", "Multa do FGTS recolhida (FGTS Digital)", "Envio ao eSocial (S-2299) até 10 dias", "Chave de saque e seguro-desemprego entregues", "Uniforme, crachá e equipamentos devolvidos", "Acessos a sistemas bloqueados", "Entrevista de desligamento" ];

function vDem(a, e = S.demAba || "calc") {
    S.demAba = e, a.innerHTML = `<div class="tabs"><button class="${"calc" === e ? "on" : ""}" data-a="calc">Calculadora de rescisão</button><button class="${"proc" === e ? "on" : ""}" data-a="proc">Processos de desligamento</button></div><div id="dm"></div>`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => vDem(a, e.dataset.a));
    const o = $("#dm", a);
    if ("calc" === e) return vResc(o);
    const t = S.data.colab.filter(a => "desligado" === a.status && a.desligamento).sort((a, e) => e.desligamento.localeCompare(a.desligamento));
    o.innerHTML = t.length ? `<div class="adm-grid">${t.map(a => {
        const e = a.checkDem || {}, o = CHECK_DEM.filter(a => e[a]).length, t = addD(pd(a.desligamento), 10), s = diffD(hoje(), t);
        return `<section class="panel adm" data-c="${a.id}"><div class="row"><b style="font-size:16px">${esc(a.nome)}</b><span class="sp"></span>${o === CHECK_DEM.length ? '<span class="pill ok">Concluído</span>' : s < 0 ? '<span class="pill bad">Prazo vencido</span>' : `<span class="pill warn">Pagar até ${fd(iso(t))}</span>`}</div>\n      <div class="hint">${esc(a.motivoDeslig || "")} · último dia ${fd(a.desligamento)}${a.rescisao ? " · líquido " + brl(a.rescisao.liq) : ""}</div><div class="bar" style="margin:10px 0 4px"><i style="width:${o / CHECK_DEM.length * 100}%"></i></div><div class="hint">${o} de ${CHECK_DEM.length} etapas</div></section>`;
    }).join("")}</div>` : '<div class="panel empty"><b>Nenhum desligamento registrado</b>Ao registrar o desligamento na calculadora, o processo com o checklist e os prazos aparece aqui.</div>', 
    $$("[data-c]", o).forEach(e => e.onclick = () => {
        const o = colabById(e.dataset.c);
        o.checkDem = o.checkDem || {}, modal(`Desligamento — ${o.nome}`, `<div class="hint" style="margin-bottom:12px">Último dia ${fd(o.desligamento)} · pagamento e eSocial até ${fd(iso(addD(pd(o.desligamento), 10)))} (art. 477, §6º)</div>${CHECK_DEM.map((a, e) => `<label class="check-row" style="padding:8px 0;border-bottom:1px solid var(--line2)"><input type="checkbox" data-i="${e}" ${o.checkDem[a] ? "checked" : ""} ${podeEditar() ? "" : "disabled"}> <span>${esc(a)}${o.checkDem[a] ? `<br><span class="hint">${esc(o.checkDem[a])}</span>` : ""}</span></label>`).join("")}`, {
            foot: o.rescisao ? '<button class="btn sec" id="dm-pr">Imprimir demonstrativo</button><button class="btn" id="dm-trct">Imprimir TRCT</button>' : "",
            onClose: () => vDem(a, "proc"),
            onMount: a => {
                $$("[data-i]", a).forEach(a => a.onchange = () => {
                    const e = CHECK_DEM[a.dataset.i];
                    a.checked ? o.checkDem[e] = `${(new Date).toLocaleDateString("pt-BR")} · ${S.user.nome}` : delete o.checkDem[e], 
                    save("colab");
                });
                const e = $("#dm-trct", a);
                e && (e.onclick = () => printDoc("TRCT", trctHTML(o)));
                const t = $("#dm-pr", a);
                t && (t.onclick = () => {
                    const a = o.rescisao;
                    printDoc("Demonstrativo de rescisão", `<h2>Demonstrativo de verbas rescisórias</h2><p><b>${esc(o.nome)}</b> · CPF ${esc(o.cpf || "—")}<br>Admissão ${fd(o.admissao)} · Afastamento ${fd(o.desligamento)} · ${esc(o.motivoDeslig || "")}</p><table><tr><th>Verba</th><th class="n">Proventos</th><th class="n">Descontos</th></tr>${a.prov.map(a => `<tr><td>${a[0]}</td><td class="n">${brl(a[1])}</td><td></td></tr>`).join("")}${a.desc.map(a => `<tr><td>${a[0]}</td><td></td><td class="n">${brl(a[1])}</td></tr>`).join("")}<tr><th>Líquido</th><th class="n" colspan="2">${brl(a.liq)}</th></tr></table><div class="ass"><div>Empregador</div><div>Colaborador</div></div>`);
                });
            }
        });
    });
}

function vIA(a) {
    if (S.iaHist = S.iaHist || [], !iaChave()) return void (a.innerHTML = semChaveIA());
    a.innerHTML = `<div class="ia-chat"><div class="msgs" id="ia-m" style="max-height:none;flex:1"></div>\n    <div id="ia-s" class="row" style="padding:10px 12px 0;gap:6px">${S.iaHist.length ? "" : [ "Como calculo o aviso prévio proporcional?", "Posso descontar a falta junto com o DSR?", "Quais os prazos do eSocial na admissão e na demissão?", "Como funciona banco de horas por acordo individual?", "Quando a advertência vira justa causa?" ].map(a => `<button class="btn sec sm" data-s="${esc(a)}">${esc(a)}</button>`).join("")}</div>\n    <div class="row" style="padding:10px;flex-wrap:nowrap"><textarea class="inp" id="ia-t" style="min-height:48px;height:48px;resize:none" placeholder="Pergunte sobre CLT, eSocial, férias, rescisão, jornada…" aria-label="Pergunta"></textarea><button class="btn" id="ia-e">Perguntar</button></div></div>\n    <p class="note">Respostas geradas por IA para orientação. Confira convenção coletiva e confirme com contador ou advogado em casos de risco.${S.iaHist.length ? ' <button class="btn ghost sm" id="ia-l">Nova conversa</button>' : ""}</p>`;
    const e = $("#ia-m", a), o = () => {
        e.innerHTML = S.iaHist.length ? S.iaHist.map(a => `<div class="msg ${"user" === a.role ? "eu" : ""}">${"user" === a.role ? esc(a.content) : mdLeve(a.content)}</div>`).join("") : '<div class="empty" style="margin:auto"><b>Consultor CLT</b>Tire dúvidas de legislação trabalhista com respostas que citam a lei.</div>', 
        e.scrollTop = e.scrollHeight;
    };
    o();
    const t = async t => {
        const s = (t || $("#ia-t", a).value).trim();
        if (!s) return;
        $("#ia-t", a).value = "", $("#ia-s", a).innerHTML = "", S.iaHist.push({
            role: "user",
            content: s
        }), o(), e.insertAdjacentHTML("beforeend", '<div class="msg" id="ia-w">Pensando…</div>'), 
        e.scrollTop = e.scrollHeight;
        const i = $("#ia-e", a);
        i.disabled = !0;
        try {
            const a = await perguntarIA(S.iaHist.slice(-12), `Você é o Consultor CLT do NEXUM RH, especialista em legislação trabalhista brasileira. Hoje é ${(new Date).toLocaleDateString("pt-BR")}. A empresa tem ${ativos().length} colaboradores e regime ${"simples" === (S.data.config.regime || "simples") ? "Simples Nacional" : "Lucro Presumido/Real"}. Responda em português do Brasil, de forma objetiva e prática, citando artigos da CLT, súmulas e OJs do TST, a Portaria MTP 671/2021 e os eventos do eSocial quando se aplicarem. Mostre cálculos passo a passo quando houver números. Avise quando a resposta depender de convenção coletiva. Não invente números de lei; se não tiver certeza, diga.`);
            S.iaHist.push({
                role: "assistant",
                content: a
            });
        } catch (a) {
            S.iaHist.push({
                role: "assistant",
                content: "SEM_CHAVE" === a.message ? "Configure a chave da IA em Configurações > Integrações." : a.message
            });
        }
        i.disabled = !1, o();
    };
    $("#ia-e", a).onclick = () => t(), $("#ia-t", a).onkeydown = a => {
        "Enter" !== a.key || a.shiftKey || (a.preventDefault(), t());
    }, $$("[data-s]", a).forEach(a => a.onclick = () => t(a.dataset.s));
    const s = $("#ia-l", a);
    s && (s.onclick = () => {
        S.iaHist = [], vIA(a);
    });
}

function quintoDiaUtil(a, e) {
    let o = 0;
    for (let t = 1; t <= 31; t++) {
        const s = new Date(a, e, t);
        if (s.getMonth() !== e) break;
        if (0 !== s.getDay() && 5 == ++o) return s;
    }
}

function eventosAgenda(a, e) {
    const o = [], t = (t, s, i, n = {}) => {
        const r = "string" == typeof t ? t : iso(t);
        r >= iso(a) && r <= iso(e) && o.push({
            data: r,
            t: s,
            tipo: i,
            ...n
        });
    };
    S.data.agenda.forEach(a => t(a.data, a.titulo, a.tipo || "manual", {
        hora: a.hora,
        id: a.id,
        obs: a.obs
    })), ativos().forEach(o => {
        const s = pd(o.admissao);
        if ("experiencia" === o.tipo && s && (t(addD(s, 44), `Fim do 1º prazo de experiência: ${o.nome}`, "prazo"), 
        t(addD(s, 89), `Fim da experiência: ${o.nome}`, "prazo")), o.nascimento) {
            const s = pd(o.nascimento);
            for (let i = a.getFullYear(); i <= e.getFullYear(); i++) t(new Date(i, s.getMonth(), s.getDate()), `Aniversário: ${o.nome}`, "aniv");
        }
        const i = statusFerias(o);
        i.limite && i.saldo && t(i.limite, `Limite para conceder férias: ${o.nome}`, "prazo");
    }), S.data.ferias.forEach(a => {
        const e = colabById(a.colabId);
        e && t(a.inicio, `Início das férias: ${e.nome}`, "ferias");
    }), S.data.admis.filter(a => "andamento" === a.status).forEach(a => t(a.inicio, `Início de ${a.nome} (${a.cargo})`, "adm")), 
    S.data.cands.filter(a => a.entrevista).forEach(a => t(a.entrevista.slice(0, 10), `Entrevista: ${a.nome}`, "entrev", {
        hora: a.entrevista.slice(11, 16)
    })), S.data.colab.filter(a => "desligado" === a.status && a.desligamento).forEach(a => t(addD(pd(a.desligamento), 10), `Prazo de pagamento da rescisão: ${a.nome}`, "prazo"));
    for (let o = a.getFullYear(); o <= e.getFullYear(); o++) t(new Date(o, 10, 30), "Prazo da 1ª parcela do 13º salário", "prazo"), 
    t(new Date(o, 11, 20), "Prazo da 2ª parcela do 13º salário", "prazo");
    for (let o = a.getFullYear(); o <= e.getFullYear(); o++) Object.entries(feriadosAno(o, S.data.config)).forEach(([a, e]) => t(a, `Feriado: ${e.nome}`, "feriado"));
    for (let o = a.getFullYear(), s = a.getMonth(); new Date(o, s, 1) <= e; s++) s > 11 && (s = 0, 
    o++), t(quintoDiaUtil(o, s), "Pagamento de salários (5º dia útil)", "pag"), t(new Date(o, s, 20), "Vencimento DAS / FGTS Digital (dia 20)", "pag");
    return o.sort((a, e) => a.data.localeCompare(e.data) || (a.hora || "").localeCompare(e.hora || ""));
}

function vAgenda(a) {
    const e = S.agMes ? pd(S.agMes + "-01") : new Date(hoje().getFullYear(), hoje().getMonth(), 1), o = e.getFullYear(), t = e.getMonth(), s = new Date(o, t, 1), i = new Date(o, t + 1, 0), n = eventosAgenda(s, i), r = eventosAgenda(hoje(), addD(hoje(), 30)), d = {
        prazo: "bad",
        aniv: "ok",
        ferias: "pri",
        adm: "pri",
        entrev: "warn",
        pag: "mut",
        manual: "pri",
        feriado: "warn"
    }, l = [];
    for (let a = 0; a < s.getDay(); a++) l.push('<div class="cal-d vazio"></div>');
    for (let a = 1; a <= i.getDate(); a++) {
        const e = iso(new Date(o, t, a)), s = n.filter(a => a.data === e);
        l.push(`<div class="cal-d ${e === iso(hoje()) ? "hoje" : ""}"><span class="cal-n">${a}</span>${s.slice(0, 3).map(a => `<span class="cal-e ${d[a.tipo]}" title="${esc(a.t)}">${esc(a.t)}</span>`).join("")}${s.length > 3 ? `<span class="hint" style="font-size:11px">+${s.length - 3}</span>` : ""}</div>`);
    }
    a.innerHTML = `<div class="row" style="margin-bottom:14px"><button class="btn sec sm" id="ag-a" aria-label="Mês anterior">‹</button><b style="text-transform:capitalize;font-size:17px;min-width:170px;text-align:center">${e.toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric"
    })}</b><button class="btn sec sm" id="ag-p" aria-label="Próximo mês">›</button><button class="btn ghost sm" id="ag-h">Hoje</button><span class="sp"></span>${podeEditar() ? '<button class="btn" id="ag-n">Novo compromisso</button>' : ""}</div>\n    <div class="cols"><div class="cal"><div class="cal-w">${[ "Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb" ].map(a => `<span>${a}</span>`).join("")}</div><div class="cal-g">${l.join("")}</div></div>\n    <section class="panel"><h2>Próximos 30 dias</h2>${r.length ? `<ul class="list">${r.slice(0, 25).map(a => `<li><span class="pill ${d[a.tipo]}" style="min-width:74px;justify-content:center">${pd(a.data).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short"
    })}</span><div class="t"><div>${esc(a.t)}</div>${a.hora || a.obs ? `<div>${esc([ a.hora, a.obs ].filter(Boolean).join(" · "))}</div>` : ""}</div>${a.id && podeEditar() ? `<button class="btn ghost sm" data-x="${a.id}" style="color:var(--bad)" aria-label="Excluir compromisso">×</button>` : ""}</li>`).join("")}</ul>` : '<div class="empty">Nada nos próximos 30 dias.</div>'}</section></div>`;
    const c = e => {
        S.agMes = iso(new Date(o, t + e, 1)).slice(0, 7), vAgenda(a);
    };
    $("#ag-a", a).onclick = () => c(-1), $("#ag-p", a).onclick = () => c(1), $("#ag-h", a).onclick = () => {
        S.agMes = null, vAgenda(a);
    };
    const p = $("#ag-n", a);
    p && (p.onclick = () => modal("Novo compromisso", `<div class="grid"><div class="fld full"><label for="ag-t">Título</label><input class="inp" id="ag-t" placeholder="Ex.: Exame periódico da equipe"></div><div class="fld"><label for="ag-d">Data</label><input class="inp" type="date" id="ag-d" value="${iso(hoje())}"></div><div class="fld"><label for="ag-hh">Hora</label><input class="inp" type="time" id="ag-hh"></div><div class="fld full"><label for="ag-o">Observação</label><input class="inp" id="ag-o"></div></div>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ag-ok">Salvar</button>',
        onMount: e => $("#ag-ok", e).onclick = () => {
            const o = $("#ag-t", e).value.trim(), t = $("#ag-d", e).value;
            if (!o || !t) return toast("Informe título e data.", !0);
            S.data.agenda.push({
                id: uid(),
                titulo: o,
                data: t,
                hora: $("#ag-hh", e).value,
                obs: $("#ag-o", e).value.trim(),
                tipo: "manual"
            }), save("agenda"), closeModal(), vAgenda(a);
        }
    })), $$("[data-x]", a).forEach(e => e.onclick = () => confirmar("Excluir este compromisso do calendário?", () => {
        S.data.agenda = S.data.agenda.filter(a => a.id !== e.dataset.x), save("agenda"), 
        vAgenda(a);
    }, "Excluir", !0));
}

const VARS_TPL = {
    nome: "Nome",
    cpf: "CPF",
    rg: "RG",
    pis: "PIS",
    cargo: "Cargo",
    setor: "Setor",
    salario: "Salário",
    admissao: "Admissão",
    endereco: "Endereço",
    cidade_colab: "Cidade do colaborador",
    empresa: "Empresa",
    cnpj: "CNPJ",
    cidade: "Cidade da empresa",
    responsavel: "Responsável",
    data_hoje: "Data de hoje"
};

function preencherTpl(a, e) {
    const o = S.data.config.empresa || {}, t = {
        nome: e.nome,
        cpf: e.cpf,
        rg: e.rg,
        pis: e.pis,
        cargo: e.cargo,
        setor: e.depto,
        salario: brl(e.salario),
        admissao: fd(e.admissao),
        endereco: e.endereco,
        cidade_colab: e.cidade,
        empresa: o.nome || S.tenant.nome,
        cnpj: o.cnpj,
        cidade: o.cidade,
        responsavel: o.responsavel,
        data_hoje: (new Date).toLocaleDateString("pt-BR")
    };
    return a.replace(/\{\{\s*(\w+)\s*\}\}/g, (a, e) => null != t[e] && "" !== t[e] ? t[e] : "________");
}

function vTpl(a, e = S.tplAba || "padrao") {
    S.tplAba = e, a.innerHTML = `<div class="tabs">${[ [ "padrao", "Contratos e termos" ], [ "emp", "Contratos empresariais" ], [ "reg", "Regimento interno" ], [ "meus", "Meus templates" ] ].map(([a, o]) => `<button class="${e === a ? "on" : ""}" data-a="${a}">${o}</button>`).join("")}</div><div id="tp"></div>`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => vTpl(a, e.dataset.a));
    const o = $("#tp", a), t = podeEditar();
    if ("padrao" === e) return vDocs(o, "func", !0);
    if ("emp" === e) return vDocs(o, "emp", !0);
    if ("reg" === e) return vDocs(o, "reg", !0);
    const s = S.data.templates.slice().sort((a, e) => a.titulo.localeCompare(e.titulo));
    o.innerHTML = `<div class="row" style="margin-bottom:14px"><span class="hint">Crie seus próprios documentos com campos automáticos como {{nome}} e {{cargo}}.</span><span class="sp"></span>${t ? '<button class="btn" id="tp-n">Novo template</button>' : ""}</div>\n    ${s.length ? `<section class="panel"><ul class="list">${s.map(a => `<li><div class="t"><div>${esc(a.titulo)}</div><div>${"contrato" === a.categoria ? "Contrato" : "Documento"} · atualizado em ${fd(a.em)}</div></div><button class="btn sm" data-g="${a.id}">Gerar</button>${t ? `<button class="btn ghost sm" data-e="${a.id}">Editar</button>` : ""}</li>`).join("")}</ul></section>` : '<div class="panel empty"><b>Nenhum template criado</b>Ex.: termo de uso de uniforme, acordo de banco de horas, autorização de desconto, termo de confidencialidade.</div>'}`;
    const i = e => modal(e ? "Editar template" : "Novo template", `<div class="grid"><div class="fld"><label for="tp-t">Título</label><input class="inp" id="tp-t" value="${esc(e ? e.titulo : "")}"></div><div class="fld"><label for="tp-c">Categoria</label><select class="inp" id="tp-c">${opts([ [ "documento", "Documento" ], [ "contrato", "Contrato" ] ], e ? e.categoria : "documento")}</select></div>\n      <div class="fld full"><label for="tp-x">Texto</label><textarea class="inp" id="tp-x" style="min-height:260px;font-family:Georgia,serif">${esc(e ? e.corpo : "Eu, {{nome}}, CPF {{cpf}}, ocupante do cargo de {{cargo}} na empresa {{empresa}}, declaro que...\n\n{{cidade}}, {{data_hoje}}.")}</textarea></div></div>\n      <div class="hint">Campos: ${Object.keys(VARS_TPL).map(a => `<button class="btn ghost sm" data-v="${a}" style="padding:2px 6px;min-height:0">{{${a}}}</button>`).join(" ")}</div>`, {
        foot: (e ? '<button class="btn sec" id="tp-del" style="color:var(--bad)">Excluir</button><span class="sp"></span>' : "") + '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="tp-ok">Salvar</button>',
        onMount: o => {
            $$("[data-v]", o).forEach(a => a.onclick = () => {
                const e = $("#tp-x", o), t = e.selectionStart;
                e.value = e.value.slice(0, t) + `{{${a.dataset.v}}}` + e.value.slice(e.selectionEnd), 
                e.focus();
            }), $("#tp-ok", o).onclick = () => {
                const t = $("#tp-t", o).value.trim(), s = $("#tp-x", o).value;
                if (!t || !s.trim()) return toast("Informe título e texto.", !0);
                e ? Object.assign(e, {
                    titulo: t,
                    corpo: s,
                    categoria: $("#tp-c", o).value,
                    em: iso(hoje())
                }) : S.data.templates.push({
                    id: uid(),
                    titulo: t,
                    corpo: s,
                    categoria: $("#tp-c", o).value,
                    em: iso(hoje())
                }), save("templates"), closeModal(), vTpl(a, "meus");
            };
            const t = $("#tp-del", o);
            t && (t.onclick = () => {
                S.data.templates = S.data.templates.filter(a => a !== e), save("templates"), closeModal(), 
                vTpl(a, "meus");
            });
        }
    }), n = $("#tp-n", o);
    n && (n.onclick = () => i(null)), $$("[data-e]", o).forEach(a => a.onclick = () => i(S.data.templates.find(e => e.id === a.dataset.e))), 
    $$("[data-g]", o).forEach(a => a.onclick = () => {
        const e = S.data.templates.find(e => e.id === a.dataset.g);
        if (!S.data.colab.length) return toast("Cadastre um colaborador primeiro.", !0);
        modal(`Gerar: ${e.titulo}`, `<div class="fld"><label for="tg-c">Colaborador</label><select class="inp" id="tg-c">${colabOpts("", !1)}</select></div><div class="doc-prev" id="tg-p"></div>`, {
            foot: '<button class="btn sec" id="tg-pr">Imprimir</button>' + (t ? '<button class="btn" id="tg-env">Enviar para assinatura no portal</button>' : ""),
            onMount: a => {
                const o = () => {
                    const o = colabById($("#tg-c", a).value);
                    return `<h2>${esc(e.titulo)}</h2>${esc(preencherTpl(e.corpo, o)).split(/\n{2,}/).map(a => `<p>${a.replace(/\n/g, "<br>")}</p>`).join("")}`;
                }, t = () => $("#tg-p", a).innerHTML = o();
                $("#tg-c", a).onchange = t, t(), $("#tg-pr", a).onclick = () => printDoc(e.titulo, o() + '<div class="ass"><div>Empregador</div><div>Colaborador</div></div>');
                const s = $("#tg-env", a);
                s && (s.onclick = () => {
                    const t = colabById($("#tg-c", a).value);
                    if (!t.portal || !t.portal.ativo) return toast(`${t.nome.split(" ")[0]} ainda não tem acesso ao portal.`, !0);
                    enviarDoc(t, e.titulo, o(), e.categoria, !0), closeModal(), toast("Enviado para assinatura.");
                });
            }
        });
    });
}

function vAudit(a) {
    const e = S.audAba || "acoes";
    a.innerHTML = `<div class="tabs"><button class="${"acoes" === e ? "on" : ""}" data-a="acoes">Ações no sistema</button><button class="${"acessos" === e ? "on" : ""}" data-a="acessos">Acessos</button></div><div id="au-w"></div>`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => {
        S.audAba = e.dataset.a, vAudit(a);
    });
    const o = $("#au-w", a);
    if ("acessos" === e) return vAcessos(o);
    vAuditAcoes(o);
}

function vAuditAcoes(a) {
    const e = (S.audQ || "").toLowerCase(), o = S.data.audit.filter(a => !e || (a.acao + " " + a.por).toLowerCase().includes(e));
    a.innerHTML = `<div class="row" style="margin-bottom:14px"><input class="inp" id="au-q" placeholder="Filtrar por ação ou usuário" value="${esc(S.audQ || "")}" style="max-width:320px" aria-label="Filtrar"><span class="sp"></span><span class="hint">${o.length} registros · guardamos os 500 mais recentes</span><button class="btn sec" id="au-csv">Exportar CSV</button></div>\n    ${o.length ? `<div class="tbl-wrap"><table><thead><tr><th>Quando</th><th>Quem</th><th>Ação</th></tr></thead><tbody>${o.slice(0, 300).map(a => `<tr><td style="white-space:nowrap">${new Date(a.em).toLocaleString("pt-BR")}</td><td>${esc(a.por)}</td><td>${esc(a.acao)}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty">Nenhum registro encontrado.</div>'}`;
    const t = $("#au-q", a);
    t.oninput = () => {
        S.audQ = t.value;
        const e = t.selectionStart;
        vAuditAcoes(a);
        const o = $("#au-q", a);
        o.focus(), o.setSelectionRange(e, e);
    }, $("#au-csv", a).onclick = () => baixar(`auditoria_${iso(hoje())}.csv`, "\ufeffQuando;Quem;Ação\n" + o.map(a => [ new Date(a.em).toLocaleString("pt-BR"), a.por, a.acao ].map(a => `"${String(a).replace(/"/g, '""')}"`).join(";")).join("\n"), "text/csv;charset=utf-8");
}

function alertasGerais() {
    const a = ativos(), e = hoje(), o = [];
    a.forEach(a => {
        const t = pd(a.admissao);
        if (!t) return;
        "experiencia" === a.tipo && [ [ 44, "1º prazo" ], [ 89, "prazo final" ] ].forEach(([s, i]) => {
            const n = addD(t, s), r = diffD(e, n);
            r >= 0 && r <= 15 && o.push({
                p: r,
                t: `Experiência de ${a.nome}`,
                s: `${i} vence em ${fd(iso(n))} (${r} dia${1 === r ? "" : "s"})`,
                cls: "warn",
                v: "colab"
            });
        });
        const s = statusFerias(a);
        "bad" === s.cls ? o.push({
            p: -1,
            t: `Férias vencidas: ${a.nome}`,
            s: `Limite de concessão era ${fd(iso(s.limite))}`,
            cls: "bad",
            v: "ferias"
        }) : "warn" === s.cls && o.push({
            p: diffD(e, s.limite),
            t: `Férias a conceder: ${a.nome}`,
            s: `Conceder até ${fd(iso(s.limite))}`,
            cls: "warn",
            v: "ferias"
        }), a.cpf && a.pis || o.push({
            p: 99,
            t: `Cadastro incompleto: ${a.nome}`,
            s: `Faltando ${[ !a.cpf && "CPF", !a.pis && "PIS" ].filter(Boolean).join(" e ")}`,
            cls: "mut",
            v: "colab"
        });
    });
    const t = S.data.solic.filter(a => "pendente" === a.status).length, s = S.data.docs.filter(a => "pendente" === a.status).length, i = revisoesPend().length, n = S.data.faces.filter(a => "pendente" === a.status).length, r = anomalias(7).filter(a => "bad" === a.g).length;
    t && o.push({
        p: -3,
        t: `${t} solicitaç${t > 1 ? "ões" : "ão"} do portal aguardando você`,
        s: "Aprove ou recuse em Portal do colaborador",
        cls: "warn",
        v: "portal"
    }), i && o.push({
        p: -2,
        t: `${i} marcaç${i > 1 ? "ões" : "ão"} de ponto para revisar`,
        s: "Reconhecimento duvidoso, sem foto ou fora da cerca",
        cls: "warn",
        v: "bio",
        aba: "revisao"
    });
    const d = S.data.dispositivos.reduce((a, e) => a + Object.keys(e.pedidos || {}).length, 0);
    d && o.push({
        p: -2,
        t: `${d} celular${d > 1 ? "es" : ""} aguardando aprovação`,
        s: "Funcionários tentando bater ponto por um aparelho novo",
        cls: "warn",
        v: "bio",
        aba: "aparelhos"
    });
    {
        const a = (S.data.logins || []).filter(a => Date.now() - new Date(a.em) < 6048e5);
        (a.length ? suspeitos(a).size : 0) && can("admin") && o.push({
            p: -3,
            t: "Acesso suspeito: a mesma conta entrou de aparelhos diferentes em poucos minutos",
            s: "Pode ser senha compartilhada. Veja em Logs de Auditoria > Acessos",
            cls: "bad",
            v: "audit",
            aba: "acessos"
        });
    }
    n && o.push({
        p: -2,
        t: `${n} biometria${n > 1 ? "s" : ""} facial${n > 1 ? "is" : ""} para aprovar`,
        s: "Cadastradas pelos colaboradores no portal",
        cls: "warn",
        v: "bio",
        aba: "faces"
    }), r && o.push({
        p: 0,
        t: `${r} inconsistência${r > 1 ? "s" : ""} crítica${r > 1 ? "s" : ""} no ponto (7 dias)`,
        s: "Marcações ímpares, jornadas excessivas ou dias sem registro",
        cls: "bad",
        v: "bio",
        aba: "monitor"
    }), s && o.push({
        p: 50,
        t: `${s} documento${s > 1 ? "s" : ""} aguardando assinatura`,
        s: "Enviados pelo portal e ainda não assinados",
        cls: "mut",
        v: "portal"
    }), S.data.admis.filter(a => "andamento" === a.status).forEach(a => {
        const t = diffD(e, pd(a.inicio));
        t <= 3 && o.push({
            p: t,
            t: `Admissão de ${a.nome} ${t < 0 ? "atrasada" : `começa em ${t} dia(s)`}`,
            s: `eSocial S-2200 deve ser enviado até ${fd(iso(addD(pd(a.inicio), -1)))}`,
            cls: t < 1 ? "bad" : "warn",
            v: "adm"
        });
    }), S.data.colab.filter(a => "desligado" === a.status && a.desligamento).forEach(a => {
        if ((a.checkDem || {})["Pagamento das verbas (até 10 dias)"]) return;
        const t = diffD(e, addD(pd(a.desligamento), 10));
        t >= -30 && t <= 5 && o.push({
            p: t,
            t: `Rescisão de ${a.nome}: pagar até ${fd(iso(addD(pd(a.desligamento), 10)))}`,
            s: "Art. 477, §6º — multa de um salário se atrasar",
            cls: t < 0 ? "bad" : "warn",
            v: "resc"
        });
    });
    {
        const a = e.getFullYear(), t = S.data.folhas.find(e => "13" === e.tipo && e.ano === a) || {}, s = e.getMonth();
        if (10 === s && !t.p1) {
            const t = diffD(e, new Date(a, 10, 30));
            o.push({
                p: t,
                t: `1ª parcela do 13º: pagar até 30/11 (${t} dia${1 === t ? "" : "s"})`,
                s: "Veja os valores em Holerite > 13º salário",
                cls: t <= 7 ? "bad" : "warn",
                v: "folha"
            });
        }
        if (11 === s && !t.p2 && e.getDate() <= 20) {
            const t = diffD(e, new Date(a, 11, 20));
            o.push({
                p: t,
                t: `2ª parcela do 13º: pagar até 20/12 (${t} dia${1 === t ? "" : "s"})`,
                s: "Veja os valores em Holerite > 13º salário",
                cls: t <= 5 ? "bad" : "warn",
                v: "folha"
            });
        }
    }
    try {
        o.push(...alertasNovos());
    } catch (a) {
        console.warn(a);
    }
    try {
        o.push(...alertasDP2());
    } catch (a) {
        console.warn(a);
    }
    return o.sort((a, e) => a.p - e.p);
}
