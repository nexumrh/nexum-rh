Object.assign(MODELOS, MODELOS_NOVOS), MODELOS.aviso.g = "Desligamento e declarações", 
MODELOS.declaracao.g = "Desligamento e declarações", MODELOS.lgpd.g = "Termos e autorizações", 
MODELOS.aviso.cat = MODELOS.declaracao.cat = MODELOS.lgpd.cat = "documento";

const GRUPOS_MOD = [ "Contratos de trabalho", "Aditivos e acordos", "Termos e autorizações", "Desligamento e declarações" ], selModelos = (a, e = "") => `${e}${GRUPOS_MOD.map(e => `<optgroup label="${e}">${Object.entries(MODELOS).filter(([, a]) => a.g === e).map(([e, o]) => `<option value="${e}" ${e === a ? "selected" : ""}>${esc(o.t)}</option>`).join("")}</optgroup>`).join("")}`, camposHtml = (a, e) => (MODELOS[a].campos || []).map(([a, o, t, s, i]) => {
    const n = "valorHora" === a && !t && e ? r2(num(e.salario) / divisorColab(e)).toFixed(2) : t;
    return `<div class="fld"><label for="mx-${a}">${o}</label>${"select" === s ? `<select class="inp" id="mx-${a}" data-mx="${a}">${opts(i, n)}</select>` : `<input class="inp" id="mx-${a}" data-mx="${a}" ${"number" === s ? 'type="number" step="any" min="0"' : ""} value="${esc(n)}">`}</div>`;
}).join(""), lerCampos = a => {
    const e = {};
    return $$("[data-mx]", a).forEach(a => e[a.dataset.mx] = a.value), e;
}, REGIMENTO_PADRAO = "CAPÍTULO I — DISPOSIÇÕES GERAIS\n1. Este regimento estabelece as normas de conduta, disciplina e funcionamento da empresa e se aplica a todos os empregados, estagiários e aprendizes, complementando o contrato de trabalho, a CLT e a convenção coletiva da categoria.\n2. O desconhecimento destas normas não justifica o seu descumprimento. Dúvidas devem ser esclarecidas com o RH ou com a gerência.\n\nCAPÍTULO II — JORNADA E REGISTRO DE PONTO\n3. O horário de trabalho é o definido na escala de cada empregado, disponível no Portal do Colaborador.\n4. É obrigatório registrar o ponto na entrada, na saída e no retorno do intervalo e na saída final, pessoalmente, pelo sistema da empresa. É proibido registrar o ponto por outra pessoa ou pedir que alguém o faça.\n5. Horas extras só podem ser realizadas com autorização prévia da gerência.\n6. Atrasos, saídas antecipadas e faltas devem ser comunicados à gerência com antecedência sempre que possível, e justificados pelo Portal do Colaborador.\n7. O intervalo para repouso e alimentação deve ser integralmente usufruído.\n\nCAPÍTULO III — FALTAS E ATESTADOS\n8. Atestados médicos devem ser enviados pelo Portal do Colaborador em até 48 horas após o início do afastamento, com a apresentação do original quando solicitado.\n9. As faltas legais são as previstas no art. 473 da CLT e na convenção coletiva.\n\nCAPÍTULO IV — APRESENTAÇÃO E UNIFORME\n10. O uso do uniforme e do crachá fornecidos pela empresa é obrigatório durante todo o expediente, mantendo-os limpos e em bom estado.\n11. Os empregados devem zelar pela higiene pessoal e pela boa apresentação.\n\nCAPÍTULO V — ATENDIMENTO AO CLIENTE\n12. O cliente deve ser tratado com cordialidade, respeito e atenção, recebendo informações claras e verdadeiras sobre preços, condições, garantias e trocas.\n13. É proibido discutir com clientes; situações de conflito devem ser levadas à gerência.\n\nCAPÍTULO VI — USO DO CELULAR E DAS REDES SOCIAIS\n14. O uso do celular pessoal durante o atendimento é proibido, salvo para as atividades do trabalho ou em caso de urgência.\n15. É proibido publicar fotos, vídeos ou informações de clientes, colegas, preços internos ou áreas restritas da empresa sem autorização.\n\nCAPÍTULO VII — CAIXA, VALORES E PATRIMÔNIO\n16. Os valores recebidos devem ser registrados no sistema no momento da venda, com a emissão dos comprovantes devidos.\n17. Os bens, aparelhos, mercadorias e equipamentos da empresa e de clientes devem ser tratados com zelo, e qualquer dano, perda ou divergência deve ser comunicado imediatamente.\n\nCAPÍTULO VIII — SIGILO E PROTEÇÃO DE DADOS\n18. Dados de clientes, colegas e da empresa são confidenciais e só podem ser usados para as atividades do trabalho, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).\n19. Senhas e acessos aos sistemas são pessoais e intransferíveis.\n\nCAPÍTULO IX — SAÚDE E SEGURANÇA\n20. É obrigatório cumprir as normas de segurança e usar os equipamentos de proteção fornecidos.\n21. Acidentes de trabalho, por menores que sejam, devem ser comunicados imediatamente à gerência.\n22. É proibido trabalhar sob efeito de bebida alcoólica ou substâncias entorpecentes, bem como portá-las nas dependências da empresa.\n\nCAPÍTULO X — CONDUTA E CONVIVÊNCIA\n23. Não são tolerados assédio moral ou sexual, discriminação de qualquer natureza, agressões ou ofensas. Situações desse tipo podem ser relatadas ao RH, com garantia de sigilo.\n24. É proibido realizar comércio particular nas dependências da empresa sem autorização.\n\nCAPÍTULO XI — MEDIDAS DISCIPLINARES\n25. O descumprimento destas normas poderá resultar, conforme a gravidade e a reincidência, em orientação verbal, advertência escrita, suspensão de até 30 dias (CLT, art. 474) ou dispensa por justa causa (CLT, art. 482).\n26. Toda medida será aplicada de forma proporcional e imediata ao conhecimento do fato, com registro escrito e ciência do empregado.\n\nCAPÍTULO XII — DISPOSIÇÕES FINAIS\n27. Este regimento pode ser atualizado pela empresa, com comunicação prévia aos empregados.\n28. Os casos omissos serão resolvidos pela direção, observada a legislação trabalhista.", textoRegimento = () => (S.data.config.regimento || "").trim() || REGIMENTO_PADRAO, EMPRESARIAIS = {
    prestacao: {
        t: "Contrato de prestação de serviços",
        f: (a, e) => `<h2>Contrato de prestação de serviços</h2>${partesEmp(a, e)}${clausulas([ `<b>Objeto.</b> A CONTRATADA prestará à CONTRATANTE os seguintes serviços: ${esc(a.objeto)}.`, `<b>Preço e pagamento.</b> Pelos serviços, a CONTRATANTE pagará ${brl(+a.valor || 0)}, ${esc(a.pagamento || "mediante emissão de nota fiscal")}. Os tributos incidentes sobre a atividade da CONTRATADA são de sua responsabilidade.`, `<b>Prazo.</b> Este contrato vigora por ${esc(a.prazo || "prazo indeterminado")}, a partir da assinatura, podendo ser rescindido por qualquer das partes mediante aviso escrito com 30 (trinta) dias de antecedência.`, "<b>Autonomia.</b> A CONTRATADA executará os serviços com autonomia técnica, com seus próprios meios e profissionais, sem subordinação, habitualidade imposta ou exclusividade, não se estabelecendo vínculo empregatício entre a CONTRATANTE e a CONTRATADA ou seus prepostos (Código Civil, arts. 593 a 609).", "<b>Responsabilidades.</b> A CONTRATADA responde pela qualidade dos serviços e pelos danos que causar por dolo ou culpa, e é a única responsável pelas obrigações trabalhistas, previdenciárias e fiscais de seus empregados ou prepostos.", "<b>Sigilo e dados pessoais.</b> As partes manterão sigilo sobre as informações recebidas. Se a CONTRATADA tratar dados pessoais por conta da CONTRATANTE, atuará como operadora, apenas conforme as instruções recebidas, adotando medidas de segurança e comunicando qualquer incidente (Lei 13.709/2018).", "<b>Rescisão.</b> O descumprimento de qualquer cláusula autoriza a rescisão imediata pela parte prejudicada, sem prejuízo de perdas e danos.", `<b>Foro.</b> Fica eleito o foro da comarca de ${esc(a.foro || e.cidade || "—")} para dirimir as questões oriundas deste contrato.` ])}${assinEmp(a, e)}`
    },
    sigilo_emp: {
        t: "Acordo de confidencialidade entre empresas (NDA)",
        f: (a, e) => `<h2>Acordo de confidencialidade</h2>${partesEmp(a, e, "PARTE A", "PARTE B")}${clausulas([ `<b>Finalidade.</b> As partes trocarão informações para: ${esc(a.objeto)}.`, "<b>Informações confidenciais.</b> São confidenciais todas as informações técnicas, comerciais, financeiras e de clientes reveladas por uma parte à outra, por qualquer meio, exceto as que já forem públicas ou que a parte receptora comprovadamente já possuía.", "<b>Obrigações.</b> A parte receptora usará as informações apenas para a finalidade acima, limitará o acesso às pessoas que precisem conhecê-las e as devolverá ou destruirá quando solicitada.", `<b>Prazo.</b> As obrigações deste acordo vigoram por ${esc(a.prazo || "5 (cinco) anos")} a partir da assinatura, mesmo que a relação comercial termine antes.`, "<b>Dados pessoais.</b> Dados pessoais eventualmente compartilhados serão tratados nos termos da Lei 13.709/2018.", "<b>Penalidades.</b> A violação sujeita a parte infratora à reparação integral dos danos causados.", `<b>Foro.</b> Fica eleito o foro da comarca de ${esc(a.foro || e.cidade || "—")}.` ])}${assinEmp(a, e, "Parte A", "Parte B")}`
    },
    comodato_emp: {
        t: "Contrato de comodato de equipamento",
        f: (a, e) => `<h2>Contrato de comodato</h2>${partesEmp(a, e, "COMODANTE", "COMODATÁRIA")}${clausulas([ `<b>Objeto.</b> A COMODANTE empresta gratuitamente à COMODATÁRIA o(s) seguinte(s) bem(ns): ${esc(a.objeto)}${+a.valor ? `, com valor estimado de ${brl(+a.valor)}` : ""} (Código Civil, arts. 579 a 585).`, `<b>Prazo.</b> O comodato vigora por ${esc(a.prazo || "prazo indeterminado")}, devendo o bem ser restituído quando solicitado, com aviso de 15 (quinze) dias.`, "<b>Conservação.</b> A COMODATÁRIA usará o bem apenas para o fim combinado, conservando-o como se fosse seu, e responderá por danos causados por mau uso.", `<b>Foro.</b> Fica eleito o foro da comarca de ${esc(a.foro || e.cidade || "—")}.` ])}${assinEmp(a, e, "Comodante", "Comodatária")}`
    }
};

function partesEmp(a, e, o = "CONTRATANTE", t = "CONTRATADA") {
    return `<p><b>${o}:</b> ${empNome(e)}, CNPJ ${esc(e.cnpj || "—")}, com sede em ${esc([ e.endereco, e.cidade ].filter(Boolean).join(", ") || "—")}${e.responsavel ? `, representada por ${esc(e.responsavel)}` : ""}.</p>\n    <p><b>${t}:</b> ${esc(a.razao)}, ${String(a.doc || "").replace(/\D/g, "").length > 11 ? "CNPJ" : "CPF"} ${esc(a.doc || "—")}, com endereço em ${esc(a.endereco || "—")}${a.rep ? `, representada por ${esc(a.rep)}` : ""}.</p>`;
}

const assinEmp = (a, e, o = "Contratante", t = "Contratada") => `<p style="margin-top:22px">${dataExt(e)}.</p><div class="ass"><div>${empNome(e)}<br><small>${o}</small></div><div>${esc(a.razao)}<br><small>${t}</small></div></div><div class="ass"><div>Testemunha 1<br><small>Nome e CPF</small></div><div>Testemunha 2<br><small>Nome e CPF</small></div></div>`;

function vDocs(a, e = S.docAba || "func", o = !1) {
    S.docAba = e, o || (a.innerHTML = `<div class="tabs"><button class="${"func" === e ? "on" : ""}" data-a="func">Funcionários</button><button class="${"emp" === e ? "on" : ""}" data-a="emp">Contratos empresariais</button><button class="${"reg" === e ? "on" : ""}" data-a="reg">Regimento interno</button></div><div id="dc-b"></div>`), 
    o || $$(".tabs button", a).forEach(e => e.onclick = () => vDocs(a, e.dataset.a));
    const t = o ? a : $("#dc-b", a), s = S.data.config.empresa || {}, i = '<p class="note">Modelos de apoio elaborados com base na CLT e nas leis citadas em cada documento. Confira os dados e, no primeiro uso, peça a revisão do seu advogado ou contador, principalmente quando houver convenção coletiva com regras próprias.</p>';
    if ("func" === e) {
        t.innerHTML = `<section class="panel"><h2>Gerar contrato ou documento</h2><div class="grid">\n      <div class="fld"><label for="d-m">Modelo</label><select class="inp" id="d-m">${selModelos(S.docMod || "experiencia")}</select></div>\n      <div class="fld"><label for="d-c">Colaborador</label><select class="inp" id="d-c">${colabOpts("", !1)}</select></div></div><div class="grid" id="d-x"></div>\n      <div class="row"><button class="btn" id="d-ver" ${S.data.colab.length ? "" : "disabled"}>Visualizar documento</button></div>\n      ${S.data.colab.length ? "" : '<p class="note">Cadastre um colaborador para gerar documentos.</p>'}${i}\n      <p class="note">${Object.keys(MODELOS).length} modelos. Os documentos usam os dados da empresa em Configurações > Empresa. Advertências e suspensões são geradas em Ocorrências; avisos e recibos de férias, em Férias.</p></section>`;
        const a = () => {
            const a = $("#d-m", t).value;
            S.docMod = a, $("#d-x", t).innerHTML = camposHtml(a, colabById($("#d-c", t).value));
        };
        $("#d-m", t).onchange = a, $("#d-c", t).onchange = a, a(), $("#d-ver", t).onclick = () => {
            const a = $("#d-m", t).value, e = colabById($("#d-c", t).value);
            if (!e) return;
            const o = MODELOS[a], i = o.f(e, s, lerCampos(t)), n = [ "cpf", "cargo", "admissao" ].filter(a => !e[a]).map(a => ({
                cpf: "CPF",
                cargo: "cargo",
                admissao: "data de admissão"
            }[a])).concat(s.cnpj ? [] : [ "CNPJ da empresa" ]);
            modal(o.t, `${n.length ? `<p class="pill warn" style="white-space:normal">Faltam dados: ${n.join(", ")}. Complete o cadastro para o documento sair completo.</p>` : ""}<div class="doc-prev">${i}</div>`, {
                size: "lg",
                foot: '<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="d-pr">Imprimir / PDF</button>' + (podeEditar() ? '<button class="btn" id="d-env">Enviar para assinatura no portal</button>' : ""),
                onMount: t => {
                    $("#d-pr", t).onclick = () => {
                        printDoc(o.t, i), audit(`Gerou ${o.t} de ${e.nome}`);
                    };
                    const s = $("#d-env", t);
                    s && (s.onclick = () => {
                        e.portal && e.portal.ativo || toast(`${e.nome.split(" ")[0]} ainda não tem acesso ao portal. Libere em Portal do colaborador > Acessos.`, !0), 
                        enviarDoc(e, o.t, i, o.cat || "documento", "declaracao" !== a), closeModal(), toast("Documento enviado ao portal para assinatura.");
                    });
                }
            });
        };
    } else if ("emp" === e) t.innerHTML = `<section class="panel"><h2>Contrato com empresa ou autônomo</h2><div class="grid">\n      <div class="fld full"><label for="ce-m">Modelo</label><select class="inp" id="ce-m">${opts(Object.entries(EMPRESARIAIS).map(([a, e]) => [ a, e.t ]), "prestacao")}</select></div>\n      <div class="fld"><label for="ce-r">Nome ou razão social da outra parte</label><input class="inp" id="ce-r"></div><div class="fld"><label for="ce-d">CNPJ ou CPF</label><input class="inp" id="ce-d" inputmode="numeric"></div>\n      <div class="fld full"><label for="ce-e">Endereço</label><input class="inp" id="ce-e"></div><div class="fld"><label for="ce-rp">Representante (se empresa)</label><input class="inp" id="ce-rp"></div>\n      <div class="fld"><label for="ce-pz">Prazo</label><input class="inp" id="ce-pz" placeholder="Ex.: 12 meses"></div>\n      <div class="fld full"><label for="ce-o">Objeto (o que será feito ou emprestado)</label><textarea class="inp" id="ce-o" placeholder="Ex.: manutenção mensal dos computadores e da rede da loja"></textarea></div>\n      <div class="fld"><label for="ce-v">Valor (R$)</label><input class="inp" id="ce-v" type="number" step="any" min="0"></div><div class="fld"><label for="ce-pg">Forma de pagamento</label><input class="inp" id="ce-pg" placeholder="Ex.: mensal, até o dia 10, por PIX, contra nota fiscal"></div>\n      <div class="fld"><label for="ce-f">Foro (cidade/UF)</label><input class="inp" id="ce-f" value="${esc(s.cidade || "")}"></div></div>\n      <div class="row"><button class="btn" id="ce-ok">Visualizar contrato</button></div>${i}\n      <p class="note">Prestação de serviços não pode esconder uma relação de emprego: se houver pessoalidade, subordinação, habitualidade e salário, o vínculo pode ser reconhecido na Justiça do Trabalho (CLT, art. 3º).</p></section>`, 
    $("#ce-ok", t).onclick = () => {
        const a = {
            razao: $("#ce-r", t).value.trim(),
            doc: $("#ce-d", t).value.trim(),
            endereco: $("#ce-e", t).value.trim(),
            rep: $("#ce-rp", t).value.trim(),
            prazo: $("#ce-pz", t).value.trim(),
            objeto: $("#ce-o", t).value.trim(),
            valor: $("#ce-v", t).value,
            pagamento: $("#ce-pg", t).value.trim(),
            foro: $("#ce-f", t).value.trim()
        };
        if (!a.razao || !a.objeto) return toast("Informe a outra parte e o objeto do contrato.", !0);
        const e = a.doc.replace(/\D/g, "");
        if (e && !(11 === e.length ? cpfValido(a.doc) : 14 === e.length && cnpjOkRH(e))) return toast("CPF ou CNPJ inválido.", !0);
        const o = EMPRESARIAIS[$("#ce-m", t).value], i = o.f(a, s);
        modal(o.t, `<div class="doc-prev">${i}</div>`, {
            size: "lg",
            foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="ce-pr">Imprimir / PDF</button>',
            onMount: e => $("#ce-pr", e).onclick = () => {
                printDoc(o.t, i), audit(`Gerou ${o.t} com ${a.razao}`);
            }
        });
    }; else {
        const a = podeEditar() && can("admin", "rh");
        if (t.innerHTML = `<section class="panel"><h2>Regimento interno</h2><p class="hint" style="margin-top:0">É o conjunto de regras da empresa. O funcionário lê e assina pelo portal (Integração e Regimento interno). Ajuste o modelo à sua realidade e à convenção coletiva.</p>\n      <textarea class="inp" id="rg-t" style="min-height:420px;font-family:inherit" ${a ? "" : "disabled"}>${esc(textoRegimento())}</textarea>\n      ${a ? '<div class="row" style="margin-top:10px"><button class="btn ghost" id="rg-pd">Restaurar modelo</button><span class="sp"></span><button class="btn sec" id="rg-pr">Imprimir</button><button class="btn sec" id="rg-env">Enviar a todos para assinar</button><button class="btn" id="rg-ok">Salvar</button></div>' : ""}</section>`, 
        !a) return;
        $("#rg-pd", t).onclick = () => {
            $("#rg-t", t).value = REGIMENTO_PADRAO, toast("Modelo restaurado. Clique em Salvar para manter.");
        }, $("#rg-ok", t).onclick = () => {
            S.data.config.regimento = $("#rg-t", t).value.trim(), save("config"), audit("Atualizou o regimento interno"), 
            toast("Regimento salvo. Ele aparece no portal dos funcionários.");
        }, $("#rg-pr", t).onclick = () => printDoc("Regimento interno", `<h2>Regimento interno</h2><div style="white-space:pre-line">${esc($("#rg-t", t).value)}</div>`), 
        $("#rg-env", t).onclick = () => {
            S.data.config.regimento = $("#rg-t", t).value.trim(), save("config");
            const a = ativos().filter(a => a.portal && a.portal.ativo);
            if (!a.length) return toast("Ninguém tem acesso ao portal ainda.", !0);
            a.forEach(a => enviarDoc(a, `Regimento interno (${(new Date).toLocaleDateString("pt-BR")})`, MODELOS.regimento.f(a, s), "documento", !0)), 
            toast(`Regimento enviado para ${a.length} funcionário(s) assinar.`);
        };
    }
}

const cnpjOkRH = a => {
    if (14 !== (a = String(a || "").replace(/\D/g, "")).length || /^(\d)\1+$/.test(a)) return !1;
    const e = e => {
        let o = 0, t = e - 7;
        for (let s = 0; s < e; s++) o += +a[s] * t--, t < 2 && (t = 9);
        const s = o % 11;
        return s < 2 ? 0 : 11 - s;
    };
    return e(12) === +a[12] && e(13) === +a[13];
}, hmMin = a => {
    const [e, o] = String(a || "0:0").split(":").map(Number);
    return 60 * (e || 0) + (o || 0);
}, turnoMin = a => {
    let e = hmMin(a.sai) - hmMin(a.ent);
    return e <= 0 && (e += 1440), Math.max(0, e - (+a.int || 0));
}, TURNO = (a, e, o = 60) => ({
    ent: a,
    sai: e,
    int: o
}), ESCALAS_PADRAO = [ {
    id: "padrao44",
    nome: "Seg a sex 8h + sábado 4h",
    tipo: "semanal",
    dias: [ null, TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), TURNO("08:00", "12:00", 0) ]
}, {
    id: "segsex",
    nome: "Seg a sex 8h48 (sábado livre)",
    tipo: "semanal",
    dias: [ null, TURNO("08:00", "17:48"), TURNO("08:00", "17:48"), TURNO("08:00", "17:48"), TURNO("08:00", "17:48"), TURNO("08:00", "17:48"), null ]
}, {
    id: "seisum",
    nome: "6x1 — seg a sáb 7h20",
    tipo: "semanal",
    dias: [ null, TURNO("08:00", "16:20"), TURNO("08:00", "16:20"), TURNO("08:00", "16:20"), TURNO("08:00", "16:20"), TURNO("08:00", "16:20"), TURNO("08:00", "16:20") ]
}, {
    id: "doze36",
    nome: "12x36 — 07:00 às 19:00",
    tipo: "12x36",
    ent: "07:00",
    sai: "19:00",
    int: 60,
    inicio: "2026-01-01"
}, {
    id: "cincodois42",
    nome: "5x2 — seg a sex 8h24 (42h)",
    tipo: "semanal",
    dias: [ null, TURNO("08:00", "17:24"), TURNO("08:00", "17:24"), TURNO("08:00", "17:24"), TURNO("08:00", "17:24"), TURNO("08:00", "17:24"), null ]
}, {
    id: "cincodois40",
    nome: "5x2 — seg a sex 8h (40h)",
    tipo: "semanal",
    dias: [ null, TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), null ]
} ], listaEscalas = a => a && a.escalas && a.escalas.length ? a.escalas : ESCALAS_PADRAO, escalaDe = (a, e) => {
    const o = listaEscalas(e);
    return o.find(e => e.id === (a && a.escalaId)) || o.find(a => a.id === (e && e.escalaPadrao)) || o[0];
};

function pascoa(a) {
    const e = a % 19, o = Math.floor(a / 100), t = a % 100, s = Math.floor(o / 4), i = o % 4, n = Math.floor((o + 8) / 25), r = (19 * e + o - s - Math.floor((o - n + 1) / 3) + 15) % 30, d = (32 + 2 * i + 2 * Math.floor(t / 4) - r - t % 4) % 7, l = Math.floor((e + 11 * r + 22 * d) / 451), c = Math.floor((r + d - 7 * l + 114) / 31);
    return new Date(a, c - 1, (r + d - 7 * l + 114) % 31 + 1);
}

const _ferCache = {}, FER_MOVEL = {
    sagrado: 68,
    corpus: 60
};

function feriadosAno(a, e) {
    const o = e && e.feriadosFac || {}, t = e && e.feriados || [], s = a + JSON.stringify([ o, t ]);
    if (_ferCache[s]) return _ferCache[s];
    const i = {}, n = (e, o, t, s = "nacional") => i[`${a}-${String(e).padStart(2, "0")}-${String(o).padStart(2, "0")}`] = {
        nome: t,
        tipo: s
    };
    n(1, 1, "Confraternização Universal"), n(4, 21, "Tiradentes"), n(5, 1, "Dia do Trabalho"), 
    n(9, 7, "Independência do Brasil"), n(10, 12, "Nossa Senhora Aparecida"), n(11, 2, "Finados"), 
    n(11, 15, "Proclamação da República"), a >= 2024 && n(11, 20, "Dia da Consciência Negra"), 
    n(12, 25, "Natal");
    const r = pascoa(a), d = (a, e, o = "nacional") => i[iso(addD(r, a))] = {
        nome: e,
        tipo: o
    };
    return d(-2, "Sexta-feira Santa"), o.carnaval && (d(-48, "Carnaval (segunda-feira)", "facultativo"), 
    d(-47, "Carnaval (terça-feira)", "facultativo")), o.cinzas && d(-46, "Quarta-feira de Cinzas", "facultativo"), 
    o.corpus && d(60, "Corpus Christi", "facultativo"), t.forEach(e => {
        const o = e.movel ? iso(addD(r, FER_MOVEL[e.movel] || 0)) : e.recorrente ? `${a}-${e.data.slice(-5)}` : e.data;
        if (!o.startsWith(a + "-")) return;
        const t = Array.isArray(e.lojas) && e.lojas.length ? e.lojas : null, s = i[o];
        s && "local" !== s.tipo && t || (s && "local" === s.tipo && t && s.lojas ? s.lojas = [ ...new Set([ ...s.lojas, ...t ]) ] : s && "local" === s.tipo && !s.lojas && t || (i[o] = {
            nome: e.nome,
            tipo: "local",
            id: e.id,
            ...t ? {
                lojas: t
            } : {}
        }));
    }), _ferCache[s] = i;
}

const feriado = (a, e, o) => {
    const t = feriadosAno(+a.slice(0, 4), e)[a];
    return t && (!t.lojas || o && t.lojas.includes(o.loja)) ? t.nome : "";
};

function turnoDia(a, e, o) {
    const t = a && a.excecoes && a.excecoes[iso(e)];
    if (t) return t.folga ? null : {
        ent: t.ent,
        sai: t.sai,
        int: +t.int || 0
    };
    if (feriado(iso(e), o, a)) return null;
    const s = escalaDoDia(a, e, o);
    if ("12x36" === s.tipo) {
        return (diffD(pd(s.inicio || iso(e)), e) % 2 + 2) % 2 == 0 ? {
            ent: s.ent,
            sai: s.sai,
            int: +s.int || 0
        } : null;
    }
    return (s.dias || [])[e.getDay()] || null;
}

const prevMin = (a, e, o) => {
    const t = turnoDia(a, e, o);
    return t ? turnoMin(t) : 0;
}, semanalMin = a => "12x36" === a.tipo ? Math.round(3.5 * turnoMin(a)) : (a.dias || []).reduce((a, e) => a + (e ? turnoMin(e) : 0), 0);

// Escala 5x2 (EC 141/2026, Decreto 13.173/2026, Portaria MTE 2.041/2026 e liminar do STF nas ADIs 8041 e 8042):
// limite semanal e divisor do salário-hora pela data, escala de cada dia e conferência das escalas.
const LEI5X2 = {
    ini42: "2026-12-16",
    ini40: "2027-12-16",
    fimSTF: "2027-12-15"
};

function limiteSemanalMin(a) {
    return (a = a || iso(hoje())) >= LEI5X2.ini40 ? 2400 : a >= LEI5X2.ini42 ? 2520 : 2640;
}

function divisorEscala(a, e) {
    const o = limiteSemanalMin(e), t = a ? semanalMin(a) : 0;
    return Math.round(Math.min(t > 0 ? t : o, o) / 60 * 5) || 220;
}

function escalaDoDia(a, e, o) {
    const t = "string" == typeof e ? e : iso(e), s = (a && a.escalaHist || []).filter(a => a && a.esc && a.ate && t <= a.ate).sort((a, e) => a.ate.localeCompare(e.ate))[0];
    return s ? s.esc : escalaDe(a, o);
}

function divisorColab(a, e) {
    return divisorEscala(e ? escalaDoDia(a, e, S.data.config) : escalaDe(a, S.data.config), e);
}

function guardarEscalaAnterior(a, e) {
    if (!a || !e) return;
    const o = escalaDoDia(a, e, S.data.config);
    a.escalaHist = [ ...(a.escalaHist || []).filter(a => a && a.ate < e), {
        ate: e,
        esc: JSON.parse(JSON.stringify(o))
    } ];
}

function feriasInicioVedado(a, e) {
    const o = a && e ? pd(e) : null;
    return !(!o || isNaN(o)) && [ 1, 2 ].some(e => {
        const t = addD(o, e), s = escalaDoDia(a, t, S.data.config);
        return !!feriado(iso(t), S.data.config, a) || ("12x36" === s.tipo ? 0 === t.getDay() : !(s.dias || [])[t.getDay()]);
    });
}

const dataRefContrato = a => a && a.admissao > iso(hoje()) ? a.admissao : iso(hoje()), jornadaLegalH = a => Math.min(+S.data.config.jornada || 44, limiteSemanalMin(a) / 60), foraDa5x2 = (a, e) => {
    if (!a) return !1;
    const o = e || (iso(hoje()) < LEI5X2.ini42 ? LEI5X2.ini42 : iso(hoje()));
    return semanalMin(a) > limiteSemanalMin(o) || "12x36" !== a.tipo && (a.dias || []).filter(Boolean).length > 5;
};


function resumoEscala(a) {
    if ("12x36" === a.tipo) return `Plantão ${a.ent}–${a.sai}, dia sim, dia não`;
    const e = [ "Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb" ], o = [];
    return [ 1, 2, 3, 4, 5, 6, 0 ].forEach(t => {
        const s = (a.dias || [])[t], i = s ? `${s.ent}–${s.sai}` : null, n = o[o.length - 1];
        i && n && n.k === i && n.ult === (0 === t ? 6 : t - 1) ? (n.ult = t, n.fim = e[t]) : i && o.push({
            k: i,
            ini: e[t],
            fim: e[t],
            ult: t
        });
    }), o.map(a => `${a.ini === a.fim ? a.ini : a.ini + "–" + a.fim} ${a.k}`).join(" · ") || "Sem dias de trabalho";
}

const ESCALA_PADRAO = [ 0, 480, 480, 480, 480, 480, 240 ];

function extratoBH(a, e, o, t, s) {
    const i = [];
    e.filter(e => e.colabId === a && e.marc.length >= 2 && e.marc.length % 2 == 0 && e.data < iso(hoje())).forEach(a => {
        const e = horasTrab(a.marc), o = s ? feriado(a.data, s, t) : "", n = t ? prevMin(t, pd(a.data), s) : ESCALA_PADRAO[pd(a.data).getDay()] || 0;
        let r = e - n;
        Math.abs(r) <= 10 && (r = 0), r && i.push({
            data: a.data,
            min: r,
            desc: o ? `${hm(e)} trabalhadas no feriado (${o})` : n ? `${hm(e)} trabalhadas de ${hm(n)} previstas` : `${hm(e)} trabalhadas em dia de folga`
        });
    }), o.filter(e => e.colabId === a).forEach(a => i.push({
        data: a.data,
        min: a.min,
        desc: a.desc
    })), i.sort((a, e) => a.data.localeCompare(e.data));
    let n = 0;
    return i.forEach(a => a.saldo = n += a.min), {
        ev: i,
        saldo: n
    };
}

const TIPOS_SOLIC = {
    divergencia_pag: "Divergência no pagamento",
    desbloqueio: "Pedido de desbloqueio do portal",
    aso: "ASO enviado pelo funcionário",
    admissao: "Ficha de admissão",
    lgpd: "Pedido sobre dados pessoais (LGPD)",
    vaga_interna: "Candidatura a vaga interna",
    indicacao: "Indicação de candidato",
    cadastro: "Atualização cadastral",
    justificativa: "Justificativa de ponto",
    ferias: "Férias",
    ajuste_ponto: "Ajuste de ponto",
    he: "Hora extra",
    atestado: "Atestado / comprovante",
    segunda_via: "2ª via de documento",
    declaracao: "Declaração",
    adiantamento: "Adiantamento salarial",
    folga: "Folga",
    troca: "Troca de turno",
    dados: "Alteração de dados",
    outro: "Outros assuntos"
}, CAMPOS_DADOS = {
    telefone: "Telefone",
    email: "E-mail",
    cep: "CEP",
    endereco: "Endereço",
    cidade: "Cidade/UF",
    banco: "Banco / Chave PIX"
};

function resumoSolic(a) {
    const e = a.dados || {};
    switch (a.tipo) {
      case "ferias":
        return `${e.dias} dias a partir de ${fd(e.inicio)}${e.abono ? " + abono" : ""}${e.adiant13 ? " + 1ª parcela 13º" : ""}${e.obs ? " — " + e.obs : ""}`;

      case "desbloqueio":
        return e.motivo || "";

      case "divergencia_pag":
        return `${mesNome(e.comp)}: líquido ${brl(e.liquido)}, caiu ${brl(e.recebido)} (diferença ${brl(r2(e.recebido - e.liquido))})${e.obs ? " — " + e.obs : ""}`;

      case "aso":
        return `${{
            admissional: "Admissional",
            periodico: "Periódico",
            retorno: "Retorno ao trabalho",
            mudanca: "Mudança de risco",
            demissional: "Demissional"
        }[e.tipo] || "Exame"} em ${fd(e.data)} · ${"inapto" === e.resultado ? "inapto" : "apto"}`;

      case "admissao":
        return `Dados pessoais${e.foto ? ", foto" : ""}${(e.dependentesLista || []).length ? `, ${e.dependentesLista.length} dependente(s)` : ""}`;

      case "lgpd":
        return `${e.pedidoTxt}: ${e.texto}`;

      case "vaga_interna":
        return `${e.titulo}: ${e.motivo || ""}`;

      case "indicacao":
        return `${e.nome} (${e.telefone}) para ${e.titulo}${e.relacao ? " · " + e.relacao : ""}`;

      case "cadastro":
        return `${[ "endereco", "cidade", "telefone", "email", "pix", "banco" ].filter(a => e[a]).map(a => ({
            endereco: "endereço",
            cidade: "cidade",
            telefone: "telefone",
            email: "e-mail",
            pix: "PIX",
            banco: "conta bancária"
        }[a])).join(", ") || "dados"}${e.dependentesLista ? ` · ${e.dependentesLista.length} dependente(s)` : ""}`;

      case "justificativa":
        return `${fd(e.data)} · ${e.problema}: ${e.motivoTxt || ""}${e.marc ? " (" + e.marc.join(", ") + ")" : ""}${e.texto ? " — " + e.texto : ""}`;

      case "folga":
        return `${fd(e.dia)}${e.motivo ? " — " + e.motivo : ""}`;

      case "troca":
        return `folga em ${fd(e.dia)}, trabalha em ${fd(e.diaTroca)} — troca com ${e.colega || "?"}`;

      case "ajuste_ponto":
        return `${fd(e.data)}: ${(e.marc || []).join(", ")} — ${e.motivo}`;

      case "he":
        return `${fd(e.data)}: ${hm(e.min)} para ${"banco" === e.destino ? "banco de horas" : "pagamento"} — ${e.motivo}`;

      case "atestado":
        return `${fd(e.data)}, ${e.dias} dia(s)${e.obs ? " — " + e.obs : ""}`;

      case "segunda_via":
        return `${e.doc}${e.detalhe ? " — " + e.detalhe : ""}`;

      case "declaracao":
        return e.finalidade || "Declaração de vínculo";

      case "adiantamento":
        return `${brl(e.valor)}${e.motivo ? " — " + e.motivo : ""}`;

      case "dados":
        return `${CAMPOS_DADOS[e.campo] || e.campo}: ${e.valor}`;

      default:
        return `${e.assunto || ""}${e.texto ? " — " + e.texto : ""}`;
    }
}

function blocoAssin(a) {
    const e = a.assinatura;
    if (!e) return "";
    const o = (a, e) => `<tr><th style="text-align:left;width:34%;border:1px solid #bbb;padding:5px 7px">${a}</th><td style="border:1px solid #bbb;padding:5px 7px">${e}</td></tr>`;
    return `<div style="page-break-before:always;font-family:Arial,sans-serif;font-size:11.5px;line-height:1.55;margin-top:28px"><h2 style="font-size:15px;text-align:center;margin:0 0 12px">Certificado de assinatura eletrônica</h2>\n    <table style="width:100%;border-collapse:collapse">${o("Documento", esc(a.titulo))}${o("Identificador", esc(a.id || "—"))}${o("Enviado", `${a.enviadoEm ? new Date(a.enviadoEm).toLocaleString("pt-BR") : "—"}${a.por ? ` por ${esc(a.por)}` : ""}`)}\n    ${o("Assinado por", `${esc(e.nome)} · CPF ${esc(e.cpf || "—")}`)}${o("Data e hora", `${new Date(e.em).toLocaleString("pt-BR")} (horário do aparelho)`)}${o("Localização", e.geo ? `${(+e.geo.lat).toFixed(5)}, ${(+e.geo.lng).toFixed(5)}${e.geo.acc ? ` (precisão de ${Math.round(e.geo.acc)} m)` : ""}` : "não autorizada")}\n    ${o("Aparelho", esc([ e.aparelho, (e.ua || "").slice(0, 120) ].filter(Boolean).join(" · ") || "—"))}${o("Autenticação", "Login individual no Portal do Colaborador" + ("facial" === e.modo ? " e reconhecimento facial no momento do aceite" : e.selfie ? " e foto no momento do aceite" : ""))}${o("Código de integridade (SHA-256)", `<span style="font-family:monospace;word-break:break-all">${esc(e.hash || "—")}</span>`)}</table>\n    <div style="display:flex;gap:18px;align-items:flex-end;margin-top:12px">${e.img ? `<div><div>Assinatura</div><img src="${e.img}" alt="Assinatura" style="height:70px"></div>` : ""}${e.selfie ? `<div><div>Selfie</div><img src="${e.selfie}" alt="Selfie no momento da assinatura" style="height:90px;border-radius:6px"></div>` : ""}</div>\n    <p style="color:#555;margin-top:12px">O código de integridade é calculado sobre o conteúdo do documento, a imagem da assinatura, a data e a identificação do signatário: qualquer alteração posterior gera outro código. Assinatura eletrônica admitida entre as partes (MP 2.200-2/2001, art. 10, § 2º; Lei 14.063/2020).</p></div>`;
}

function enviarDoc(a, e, o, t = "documento", s = !0) {
    const i = uid();
    return S.data.docs.push({
        id: i,
        colabId: a.id,
        titulo: e,
        categoria: t,
        html: o,
        requer: s,
        status: s ? "pendente" : "disponivel",
        enviadoEm: (new Date).toISOString(),
        por: S.user.nome
    }), save("docs"), audit(`Enviou "${e}" para ${a.nome} no portal`), i;
}

function bloquearPortal(a) {
    a.portal && (a.portal.ativo = !1, FB_ON && a.portal.uid && FB.db.doc(`users/${a.portal.uid}`).update({
        ativo: !1
    }).catch(FB.falhou));
}

const linkPortal = a => {
    const e = new URL("nexum_portal.html", location.href);
    return e.search = "", e.hash = "", e.searchParams.set("empresa", S.tenant.id), a && e.searchParams.set("acao", a), 
    e.href;
};

function enviarLinkBio(a) {
    const e = (a.telefone || "").replace(/\D/g, "");
    if (!(a.portal && a.portal.ativo)) return modal("Enviar link de biometria", `<p style="margin-top:0">${esc(a.nome.split(" ")[0])} ainda não tem acesso ao Portal do Colaborador. O cadastro do rosto é feito pelo portal, com login.</p><p class="hint">Ao liberar, o sistema gera uma senha provisória e monta uma mensagem com o link que já abre o cadastro facial depois do login.</p>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="lb-ok">Liberar acesso e enviar link</button>',
        onMount: e => $("#lb-ok", e).onclick = () => {
            closeModal(!0), gerarAcesso(a, "biometria");
        }
    });
    const o = linkPortal("biometria"), t = (S.data.config.empresa || {}).nome || S.tenant.nome, s = `Olá, ${a.nome.split(" ")[0]}! Precisamos do cadastro do seu rosto para o ponto por reconhecimento facial da ${t}.\n\n1. Abra o link no seu celular: ${o}\n2. Entre com seu CPF e sua senha do portal.\n3. Toque em "Começar", encaixe o rosto no oval e siga as instruções da tela (virar o rosto, abrir a boca ou piscar).\n\nLeva menos de um minuto. Depois o RH aprova e o ponto já fica liberado.`;
    modal("Enviar link de biometria", `<p style="margin-top:0">${esc(a.nome.split(" ")[0])} abre o link no celular, entra no portal e o cadastro do rosto começa sozinho. Depois é só você aprovar aqui na aba Biometria.</p>\n    <div class="fld"><label for="lb-l">Link</label><input class="inp" id="lb-l" value="${esc(o)}" readonly></div>\n    <div class="fld"><label for="lb-m">Mensagem</label><textarea class="inp" id="lb-m" style="min-height:170px">${esc(s)}</textarea></div>\n    ${e.length >= 10 ? "" : '<p class="pill warn" style="white-space:normal">Sem WhatsApp no cadastro deste funcionário. Copie a mensagem e envie por onde preferir.</p>'}`, {
        foot: '<button class="btn sec" id="lb-cp">Copiar mensagem</button>' + (e.length >= 10 ? '<button class="btn" id="lb-wa">Enviar no WhatsApp</button>' : ""),
        onMount: o => {
            $("#lb-cp", o).onclick = () => navigator.clipboard.writeText($("#lb-m", o).value).then(() => toast("Mensagem copiada."), () => toast("Selecione o texto e copie manualmente.", !0));
            const t = $("#lb-wa", o);
            t && (t.onclick = () => {
                window.open(`https://wa.me/55${e}?text=${encodeURIComponent($("#lb-m", o).value)}`, "_blank", "noopener"), 
                audit(`Enviou link de biometria para ${a.nome}`), closeModal();
            });
        }
    });
}

const senhaSugerida = () => String(Math.floor(1e5 + 9e5 * Math.random()));

function pedirSenhaPortal(a, e) {
    modal(`Senha do portal · ${a.nome}`, `<p class="hint" style="margin-top:0">A senha fica fixa até o RH trocar. Se o funcionário esquecer, é só definir uma nova aqui: a anterior deixa de funcionar na hora.</p><div class="fld"><label for="ps-s">Senha</label><div class="row" style="flex-wrap:nowrap"><input class="inp" id="ps-s" value="${senhaSugerida()}" autocomplete="new-password" maxlength="30"><button type="button" class="btn ghost sm" id="ps-g">Gerar outra</button></div><span class="hint">Mínimo de 6 caracteres.</span></div>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ps-ok">Salvar senha</button>',
        onMount: a => {
            $("#ps-g", a).onclick = () => {
                $("#ps-s", a).value = senhaSugerida();
            }, $("#ps-ok", a).onclick = () => {
                const o = $("#ps-s", a).value.trim();
                if (o.length < 6) return toast("A senha precisa ter pelo menos 6 caracteres.", !0);
                closeModal(), e(o);
            };
        }
    });
}

async function criarLoginLivre(a, e, o) {
    for (let t = 0; t < 15; t++, e++) try {
        return {
            novo: await FB.criarLogin(FB.emailColab(S.tenant.id, a, e), o),
            v: e
        };
    } catch (a) {
        if (!a || "auth/email-already-in-use" !== a.code) throw a;
    }
    throw Object.assign(new Error("Não foi possível criar o acesso: muitas versões antigas deste CPF. Fale com o suporte."), {
        code: "nexum/versoes"
    });
}

async function criarAcessoPortal(a, e, o) {
    const t = (a.cpf || "").replace(/\D/g, "");
    if (!cpfValido(t)) return toast(`${a.nome.split(" ")[0]}: cadastre um CPF válido para liberar o portal.`, !0), 
    null;
    const s = o ? String(o) : senhaSugerida();
    if (FB_ON) {
        const e = await sha(`${String(S.tenant.id).toLowerCase()}:${t}`);
        let o = 0;
        try {
            const a = await FB.db.doc(`logins/${e}`).get();
            a.exists && (o = +(a.data() || {}).v || 0);
        } catch (a) {}
        let i, n = Math.max(a.portal && a.portal.v || 0, o) + 1;
        try {
            ({novo: i, v: n} = await criarLoginLivre(t, n, s));
            const o = FB.db.batch();
            o.set(FB.db.doc(`users/${i}`), {
                tenantId: S.tenant.id,
                tipo: "colab",
                colabId: a.id,
                nome: a.nome,
                ativo: !0
            }), a.portal && a.portal.uid && o.update(FB.db.doc(`users/${a.portal.uid}`), {
                ativo: !1
            }), o.set(FB.db.doc(`logins/${e}`), {
                tid: S.tenant.id,
                v: n
            }), await o.commit();
        } catch (a) {
            return FB.falhou(a), null;
        }
        a.portal = {
            ativo: !0,
            uid: i,
            v: n,
            em: (new Date).toISOString()
        };
        const r = S.data.acessos.find(e => e.colabId === a.id);
        r ? r.trocar = !1 : S.data.acessos.push({
            id: a.id,
            colabId: a.id,
            trocar: !1
        }), save("acessos");
    } else a.portal = {
        ...a.portal || {},
        hash: await sha(`${S.tenant.id}:colab:${t}:${s}`),
        ativo: !0,
        trocar: !1,
        em: (new Date).toISOString()
    };
    save("colab"), audit(`Liberou/renovou acesso ao portal de ${a.nome}`);
    const i = linkPortal(e);
    return {
        senha: s,
        msg: `Olá, ${a.nome.split(" ")[0]}! Seu acesso ao Portal do Colaborador da ${(S.data.config.empresa || {}).nome || S.tenant.nome}:\n\nLink: ${i}\nCódigo da empresa: ${S.tenant.id}\nCPF: ${a.cpf}\nSenha: ${s}\n\nGuarde sua senha. Se esquecer, peça uma nova ao RH.${"biometria" === e ? "\nEm seguida, o portal pede o cadastro do seu rosto para o ponto: encaixe o rosto no oval e siga as instruções da tela (virar o rosto, abrir a boca ou piscar)." : ""}`,
        tel: (a.telefone || "").replace(/\D/g, "")
    };
}

async function gerarAcesso(a, e, o) {
    if (!o) return pedirSenhaPortal(a, o => gerarAcesso(a, e, o));
    const t = await criarAcessoPortal(a, e, o);
    if (!t) return;
    const {senha: s, msg: i, tel: n} = t;
    modal("Acesso ao portal liberado", `<div class="res"><div><span class="hint">Código da empresa</span><b>${esc(S.tenant.id)}</b></div><div><span class="hint">CPF</span><b>${esc(a.cpf)}</b></div><div><span class="hint">Senha</span><b>${s}</b></div></div><p class="note">Envie agora: por segurança, a senha não fica salva no sistema. Ela vale até o RH definir outra. Se ${esc(a.nome.split(" ")[0])} esquecer, use Nova senha do portal.</p>`, {
        size: "sm",
        foot: '<button class="btn sec" id="ga-cp">Copiar mensagem</button>' + (n.length >= 10 ? `<a class="btn" href="https://wa.me/55${n}?text=${encodeURIComponent(i)}" target="_blank" rel="noopener">Enviar no WhatsApp</a>` : ""),
        onMount: a => $("#ga-cp", a).onclick = () => navigator.clipboard.writeText(i).then(() => toast("Mensagem copiada."), () => toast("Não foi possível copiar. Anote os dados acima.", !0))
    });
}

function aplicarSolic(a) {
    const e = colabById(a.colabId), o = a.dados;
    if ("folga" === a.tipo || "troca" === a.tipo) return aplicarFolgaTroca(a);
    if ("desbloqueio" === a.tipo) return e.portal = {
        ...e.portal || {},
        emergenciaAte: new Date(Date.now() + 36e5).toISOString()
    }, save("colab"), "Portal aberto para o funcionário por 1 hora.";
    if ("aso" === a.tipo) {
        e.asos = [ ...e.asos || [], {
            id: uid(),
            tipo: o.tipo,
            data: o.data,
            resultado: o.resultado,
            arquivo: o.anexo || null,
            origem: "portal"
        } ], [ "periodico", "admissional", "retorno", "mudanca" ].includes(o.tipo) && (e.asoData = o.data), 
        save("colab");
        const a = S.data.admis.find(a => a.colabId === e.id && "concluida" !== a.status);
        return a && "admissional" === o.tipo && (a.check["Exame admissional (ASO)"] = `${fd(o.data)} · ${o.resultado}`, 
        save("admis")), `Exame registrado: ${o.resultado}.`;
    }
    if ("admissao" === a.tipo) return aplicarFichaAdmissao(a, e);
    if ("lgpd" === a.tipo) return "Pedido registrado como atendido. A resposta escrita fica visível para o funcionário.";
    if ("vaga_interna" === a.tipo || "indicacao" === a.tipo) {
        const t = S.data.vagas.find(a => a.id === o.vagaId);
        if (!t) return "Vaga não encontrada; nada foi criado.";
        const s = "indicacao" === a.tipo, i = String(s ? o.telefone : e.telefone || "").replace(/\D/g, ""), n = 11 === i.length ? `(${i.slice(0, 2)}) ${i.slice(2, 7)}-${i.slice(7)}` : i;
        return S.data.cands.push({
            id: uid(),
            vagaId: t.id,
            nome: s ? o.nome : e.nome,
            telefone: n,
            email: s ? "" : e.email || "",
            origem: s ? "Indicação" : "Recrutamento interno",
            etapa: "triagem",
            criado: iso(hoje()),
            notas: s ? `Indicado(a) por ${e.nome}${o.relacao ? " (" + o.relacao + ")" : ""}. ${o.obs || ""}` : `Funcionário(a) atual: ${e.cargo || ""}. ${o.motivo || ""}`,
            ...s ? {
                indicadoPor: e.id
            } : {
                colabId: e.id
            },
            hist: [ {
                etapa: "triagem",
                em: (new Date).toISOString()
            } ]
        }), save("cands"), `${s ? o.nome : e.nome} entrou na triagem da vaga ${t.titulo}.`;
    }
    if ("cadastro" === a.tipo) return [ "endereco", "cidade", "cep", "telefone", "email", "pix", "banco", "agencia", "conta" ].forEach(a => {
        o[a] && (e[a] = o[a]);
    }), Array.isArray(o.dependentesLista) && (e.dependentesLista = o.dependentesLista, 
    e.dependentes = o.dependentesLista.filter(a => a.ir).length), save("colab"), `Cadastro atualizado${Array.isArray(o.dependentesLista) ? `; dependentes para IR: ${e.dependentes}` : ""}.`;
    if ("justificativa" === a.tipo) {
        if (o.marc && o.marc.length) {
            let a = S.data.ponto.find(a => a.colabId === e.id && a.data === o.data);
            return a || (a = {
                id: uid(),
                colabId: e.id,
                data: o.data,
                marc: []
            }, S.data.ponto.push(a)), a.marc = [ ...new Set([ ...a.marc, ...o.marc ]) ].sort(), 
            a.ajustado = {
                por: S.user.nome,
                em: (new Date).toISOString(),
                motivo: "Justificativa pelo portal"
            }, save("ponto"), "Marcações incluídas no ponto do dia.";
        }
        return "Falta" === o.problema ? (S.data.ocorr.push({
            id: uid(),
            colabId: e.id,
            tipo: "atestado" === o.motivo ? "atestado" : "abono",
            data: o.data,
            dias: 1,
            desc: `Justificada pelo portal: ${o.motivoTxt}${o.texto ? " — " + o.texto : ""}`,
            solicId: a.id
        }), save("ocorr"), "atestado" === o.motivo ? "Atestado registrado: a falta não será descontada." : "Falta abonada: não será descontada.") : (S.data.ocorr.push({
            id: uid(),
            colabId: e.id,
            tipo: "outro",
            data: o.data,
            dias: 0,
            desc: `${o.problema} justificado: ${o.motivoTxt}${o.texto ? " — " + o.texto : ""}`,
            solicId: a.id
        }), save("ocorr"), "Justificativa aceita e registrada no histórico.");
    }
    if ("ferias" === a.tipo) {
        const a = statusFerias(e);
        return S.data.ferias.push({
            id: uid(),
            colabId: e.id,
            inicio: o.inicio,
            dias: o.dias,
            abono: !!o.abono,
            aquis: a.aquis ? iso(a.aquis) : e.admissao,
            calc: calcFerias(e, o.dias, o.abono, o.adiant13)
        }), save("ferias"), "Férias programadas. Gere o aviso e o recibo em Férias.";
    }
    if ("ajuste_ponto" === a.tipo) {
        let a = S.data.ponto.find(a => a.colabId === e.id && a.data === o.data);
        return a || (a = {
            id: uid(),
            colabId: e.id,
            data: o.data,
            marc: []
        }, S.data.ponto.push(a)), a.marc = o.marc.slice().sort(), save("ponto"), "Ponto ajustado.";
    }
    if ("he" === a.tipo) {
        if ("banco" === o.destino) return S.data.bh.push({
            id: uid(),
            colabId: e.id,
            data: o.data,
            min: o.min,
            desc: `Hora extra autorizada — ${o.motivo}`
        }), save("bh"), "Horas lançadas no banco de horas.";
        const a = r2(num(e.salario) / divisorColab(e, o.data) * 1.5 * o.min / 60), t = o.data.slice(0, 7), s = S.data.folhas.find(a => a.comp === t && !a.fechada), i = s && s.itens.find(a => a.colabId === e.id);
        return i ? (i.adic = r2(num(i.adic) + a), save("folhas"), `${brl(a)} somado aos adicionais da folha de ${mesNome(t)}.`) : `Valor estimado ${brl(a)} (HE 50%, divisor ${divisorColab(e, o.data)}). Lance nos adicionais ao gerar a folha de ${mesNome(t)}.`;
    }
    if ("atestado" === a.tipo) return S.data.ocorr.push({
        id: uid(),
        colabId: e.id,
        tipo: "atestado",
        data: o.data,
        dias: o.dias,
        desc: o.obs || "Atestado enviado pelo portal",
        solicId: a.id
    }), save("ocorr"), "Atestado registrado nas ocorrências.";
    if ("dados" === a.tipo) return e[o.campo] = o.valor, save("colab"), "Cadastro atualizado.";
    if ("adiantamento" === a.tipo) {
        const a = iso(hoje()).slice(0, 7);
        return S.data.adiant.push({
            id: uid(),
            colabId: e.id,
            tipo: "adiantamento",
            valor: num(o.valor),
            parcelas: 1,
            data: iso(hoje()),
            comp: a,
            desc: o.motivo ? `Pedido pelo portal: ${o.motivo}` : "Pedido pelo portal"
        }), save("adiant"), `Adiantamento lançado. Será descontado na folha de ${mesNome(a)}.`;
    }
    return "declaracao" === a.tipo ? (enviarDoc(e, "Declaração de vínculo empregatício", MODELOS.declaracao.f(e, S.data.config.empresa || {}), "documento", !1), 
    "Declaração enviada ao portal.") : "";
}

function vPortal(a, e = S.portalAba || "solic", o = !1) {
    o || (S.portalAba = e);
    const t = S.data.solic.filter(a => "pendente" === a.status).length, s = S.data.chat.filter(a => "colab" === a.de && !a.lido).length, i = [ [ "solic", "Solicitações" + (t ? ` (${t})` : "") ], [ "docs", "Documentos" ], [ "avisos", "Avisos" ], [ "bh", "Banco de horas" ], [ "chat", "Chat" + (s ? ` (${s})` : "") ], [ "acessos", "Acessos" ] ];
    a.innerHTML = o ? '<div id="pt"></div>' : `<div class="tabs">${i.map(([a, o]) => `<button class="${a === e ? "on" : ""}" data-a="${a}">${o}</button>`).join("")}</div><div id="pt"></div>`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => vPortal(a, e.dataset.a));
    const n = $("#pt", a), r = podeEditar(), d = a => esc((colabById(a) || {}).nome || "—"), l = () => {
        vPortal(a, e, o), atualizarBadge();
    };
    if ("solic" === e) {
        const a = normBusca(S.solicBusca), e = S.portalFiltro || "pendente", o = S.data.solic.filter(a => "todas" === e || a.status === e).filter(e => !a || normBusca(`${d(e.colabId)} ${TIPOS_SOLIC[e.tipo] || e.tipo} ${resumoSolic(e)}`).includes(a)).sort((a, o) => "pendente" === e ? a.criadoEm.localeCompare(o.criadoEm) : o.criadoEm.localeCompare(a.criadoEm));
        n.innerHTML = `<div class="row" style="margin-bottom:14px"><select class="inp" id="ps-f" style="width:auto" aria-label="Situação">${opts([ [ "pendente", "Aguardando decisão" ], [ "aprovada", "Aprovadas" ], [ "recusada", "Recusadas" ], [ "todas", "Todas" ] ], e)}</select><input class="inp" id="ps-q" placeholder="Buscar por nome, tipo ou detalhe" value="${esc(S.solicBusca || "")}" style="max-width:340px"></div>\n      ${o.length ? `<div class="tbl-wrap"><table><thead><tr><th>Pedido em</th><th>Colaborador</th><th>Tipo</th><th>Detalhes</th><th>Situação</th><th></th></tr></thead><tbody>${o.map(a => `<tr>\n        <td style="white-space:nowrap">${new Date(a.criadoEm).toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
        })}</td><td><b>${d(a.colabId)}</b></td><td>${TIPOS_SOLIC[a.tipo]}</td>\n        <td>${esc(resumoSolic(a))}${a.resposta ? `<div class="hint">Resposta: ${esc(a.resposta)}</div>` : ""}</td>\n        <td>${"pendente" === a.status ? '<span class="pill warn">Pendente</span>' : "aprovada" === a.status ? '<span class="pill ok">Aprovada</span>' : '<span class="pill bad">Recusada</span>'}</td>\n        <td class="n">${a.dados && a.dados.anexo ? `<button class="btn ghost sm" data-anx="${a.id}">Anexo</button>` : ""}${r && "pendente" === a.status ? `<button class="btn sm" data-dec="${a.id}">Decidir</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<div class="panel empty"><b>${"pendente" === e ? "Nada aguardando você" : "Nenhuma solicitação"}</b>Pedidos de férias, ajuste de ponto, horas extras, atestados e documentos feitos no portal aparecem aqui.</div>`}`, 
        $("#ps-f", n).onchange = a => {
            S.portalFiltro = a.target.value, l();
        }, $$("[data-anx]", n).forEach(a => a.onclick = () => {
            const e = S.data.solic.find(e => e.id === a.dataset.anx).dados.anexo;
            modal(e.nome || "Anexo", "application/pdf" === e.tipo ? `<iframe src="${e.data}" title="Anexo" style="width:100%;height:65vh;border:0"></iframe>` : `<img src="${e.data}" alt="Anexo enviado" style="width:100%;border-radius:8px">`, {
                foot: `<a class="btn sec" href="${e.data}" download="${esc(e.nome || "anexo")}">Baixar</a>`
            });
        }), $$("[data-dec]", n).forEach(a => a.onclick = () => decidirSolic(S.data.solic.find(e => e.id === a.dataset.dec), l));
    }
    if ("docs" === e) {
        setTimeout(() => {
            const e = $("#pt") || a;
            e && !$("#md-open", e) && (e.insertAdjacentHTML("afterbegin", '<div class="row" style="margin-bottom:12px"><span class="hint">Veja quem assinou, quem recusou e o motivo, com a foto e a hora de cada assinatura.</span><span class="sp"></span><button class="btn" id="md-open">Documentos e assinaturas</button></div>'), 
            $("#md-open", e).onclick = () => modalDocumentos());
        }, 0);
        const e = S.data.docs.slice().sort((a, e) => e.enviadoEm.localeCompare(a.enviadoEm));
        n.innerHTML = `<div class="row" style="margin-bottom:14px"><span class="hint">Documentos e contratos enviados para os colaboradores lerem e assinarem no celular.</span><span class="sp"></span>${r ? '<button class="btn" id="pd-n">Enviar documento</button>' : ""}</div>\n      ${e.length ? `<div class="tbl-wrap"><table><thead><tr><th>Enviado</th><th>Colaborador</th><th>Documento</th><th>Situação</th><th></th></tr></thead><tbody>${e.map(a => `<tr><td>${new Date(a.enviadoEm).toLocaleDateString("pt-BR")}</td><td><b>${d(a.colabId)}</b></td><td>${esc(a.titulo)}${"contrato" === a.categoria ? ' <span class="pill mut">Contrato</span>' : ""}</td>\n        <td>${"assinado" === a.status ? `<span class="pill ok">Assinado ${new Date(a.assinatura.em).toLocaleDateString("pt-BR")}</span>` : "pendente" === a.status ? '<span class="pill warn">Aguardando</span>' : '<span class="pill mut">Disponível</span>'}</td>\n        <td class="n"><button class="btn ghost sm" data-vd="${a.id}">Abrir</button>${r && "assinado" !== a.status ? `<button class="btn ghost sm" data-xd="${a.id}" style="color:var(--bad)">Cancelar</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Nenhum documento enviado</b>Envie contratos, termos e comunicados para assinatura eletrônica com assinatura desenhada, data, hora e código SHA-256.</div>'}`;
        const o = $("#pd-n", n);
        o && (o.onclick = () => {
            const a = ativos().filter(a => a.portal && a.portal.ativo);
            if (!a.length) return toast("Nenhum colaborador com acesso ao portal. Libere na aba Acessos.", !0);
            modal("Enviar documento", `<div class="grid"><div class="fld full"><label for="nd-c">Para</label><select class="inp" id="nd-c"><option value="*">Todos com acesso ao portal (${a.length})</option>${opts(a.map(a => [ a.id, a.nome ]), "")}</select></div>\n        <div class="fld"><label for="nd-m">Modelo</label><select class="inp" id="nd-m">${selModelos("livre", '<option value="livre" selected>Texto livre</option>')}</select></div>\n        <div class="fld"><label for="nd-cat">Aparece em</label><select class="inp" id="nd-cat">${opts([ [ "documento", "Documentos" ], [ "contrato", "Meus contratos" ] ], "documento")}</select></div>\n        <div class="fld full" id="nd-lv"><label for="nd-t">Título</label><input class="inp" id="nd-t" placeholder="Ex.: Regimento interno 2026"><label for="nd-x" style="margin-top:10px">Conteúdo</label><textarea class="inp" id="nd-x" style="min-height:180px" placeholder="Escreva ou cole o texto do documento"></textarea></div>\n        <label class="row hint full"><input type="checkbox" id="nd-as" checked> Exigir assinatura do colaborador</label></div>`, {
                foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="nd-ok">Enviar</button>',
                onMount: e => {
                    $("#nd-m", e).onchange = a => {
                        $("#nd-lv", e).classList.toggle("hidden", "livre" !== a.target.value), MODELOS[a.target.value] && ($("#nd-cat", e).value = MODELOS[a.target.value].cat || "documento");
                    }, $("#nd-ok", e).onclick = () => {
                        const o = $("#nd-m", e).value, t = $("#nd-c", e).value, s = "*" === t ? a : [ colabById(t) ], i = "livre" === o ? $("#nd-t", e).value.trim() : MODELOS[o].t, n = $("#nd-x", e).value.trim();
                        if (!("livre" !== o || i && n)) return toast("Informe o título e o conteúdo.", !0);
                        s.forEach(a => enviarDoc(a, i, "livre" === o ? `<h2>${esc(i)}</h2>${n.split(/\n{2,}/).map(a => `<p>${esc(a).replace(/\n/g, "<br>")}</p>`).join("")}` : MODELOS[o].f(a, S.data.config.empresa || {}), $("#nd-cat", e).value, $("#nd-as", e).checked)), 
                        closeModal(), toast(`Enviado para ${s.length} colaborador${s.length > 1 ? "es" : ""}.`), 
                        l();
                    };
                }
            });
        }), $$("[data-vd]", n).forEach(a => a.onclick = () => {
            const e = S.data.docs.find(e => e.id === a.dataset.vd);
            modal(e.titulo, `<div class="doc-prev">${e.html}${blocoAssin(e)}</div>`, {
                foot: '<button class="btn" id="vd-pr">Imprimir</button>',
                onMount: a => $("#vd-pr", a).onclick = () => printDoc(e.titulo, e.html + blocoAssin(e))
            });
        }), $$("[data-xd]", n).forEach(a => a.onclick = () => confirmar("Cancelar o envio deste documento? Ele some do portal do colaborador.", () => {
            S.data.docs = S.data.docs.filter(e => e.id !== a.dataset.xd), save("docs"), audit("Cancelou documento enviado ao portal"), 
            l();
        }, "Cancelar envio", !0));
    }
    if ("avisos" === e) {
        const a = S.data.avisos.slice().sort((a, e) => e.fixado - a.fixado || e.em.localeCompare(a.em)), e = ativos().filter(a => a.portal && a.portal.ativo).length;
        n.innerHTML = `${r ? '<section class="panel"><h2>Publicar aviso</h2><div class="fld"><label for="av-t">Título</label><input class="inp" id="av-t"></div><div class="fld"><label for="av-x">Mensagem</label><textarea class="inp" id="av-x"></textarea></div><div class="row"><label class="row hint"><input type="checkbox" id="av-f"> Fixar no topo</label><label class="row hint"><input type="checkbox" id="av-c"> Pedir confirmação de ciência</label><span class="sp"></span><button class="btn" id="av-ok">Publicar</button></div></section>' : ""}\n      ${a.length ? `<section class="panel"><ul class="list">${a.map(a => `<li style="align-items:flex-start"><div class="t"><div>${a.fixado ? '<span class="pill">Fixado</span> ' : ""}${esc(a.titulo)}</div><div style="white-space:pre-wrap;color:var(--txt)">${esc(a.texto)}</div><div>${new Date(a.em).toLocaleString("pt-BR")} · lido por ${(a.lidos || []).length} de ${e}${a.exigeCiencia ? ` · <b>ciente: ${(a.cientes || []).length} de ${e}</b>` : ""}</div></div>${r && a.exigeCiencia && (a.cientes || []).length < e ? `<button class="btn sec sm" data-lc="${a.id}">Lembrar quem falta</button>` : ""}${r ? `<button class="btn ghost sm" data-xa="${a.id}" style="color:var(--bad)">Excluir</button>` : ""}</li>`).join("")}</ul></section>` : '<div class="panel empty">Nenhum aviso publicado.</div>'}`;
        const o = $("#av-ok", n);
        o && (o.onclick = () => {
            const a = $("#av-t", n).value.trim(), e = $("#av-x", n).value.trim();
            if (!a || !e) return toast("Informe título e mensagem.", !0);
            S.data.avisos.push({
                id: uid(),
                titulo: a,
                texto: e,
                fixado: $("#av-f", n).checked,
                ...$("#av-c", n) && $("#av-c", n).checked ? {
                    exigeCiencia: !0,
                    cientes: []
                } : {},
                em: (new Date).toISOString(),
                por: S.user.nome,
                lidos: []
            }), save("avisos"), audit(`Publicou aviso: ${a}`), toast("Aviso publicado no portal."), 
            l();
        }), $$("[data-lc]", n).forEach(a => a.onclick = () => {
            const e = S.data.avisos.find(e => e.id === a.dataset.lc), o = ativos().filter(a => a.portal && a.portal.ativo && !(e.cientes || []).includes(a.id));
            o.forEach(a => S.data.chat.push({
                id: uid(),
                colabId: a.id,
                de: "rh",
                texto: `Olá, ${a.nome.split(" ")[0]}! Leia o aviso "${e.titulo}" na tela inicial do portal e toque em "Estou ciente".`,
                em: (new Date).toISOString(),
                por: S.user.nome,
                lido: !1
            })), save("chat"), toast(`Lembrete enviado para ${o.length} pessoa(s): ${o.map(a => a.nome.split(" ")[0]).join(", ")}.`);
        }), $$("[data-xa]", n).forEach(a => a.onclick = () => confirmar("Excluir este aviso?", () => {
            S.data.avisos = S.data.avisos.filter(e => e.id !== a.dataset.xa), save("avisos"), 
            l();
        }, "Excluir", !0));
    }
    if ("bh" === e) {
        const a = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome));
        n.innerHTML = a.length ? `<div class="tbl-wrap"><table><thead><tr><th>Colaborador</th><th class="n">Saldo</th><th></th></tr></thead><tbody>${a.map(a => {
            const e = extratoBH(a.id, S.data.ponto, S.data.bh, a, S.data.config).saldo;
            return `<tr><td><b>${esc(a.nome)}</b></td><td class="n" style="color:${e > 0 ? "var(--ok)" : e < 0 ? "var(--bad)" : "inherit"};font-weight:700">${e > 0 ? "+" : ""}${hm(e)}</td><td class="n"><button class="btn ghost sm" data-ex="${a.id}">Extrato</button>${r ? `<button class="btn ghost sm" data-lc="${a.id}">Lançar</button>` : ""}</td></tr>`;
        }).join("")}</tbody></table></div>\n      <p class="note">Calculado pelas marcações completas de cada dia contra a escala de cada colaborador (Configurações > Escalas e feriados), com tolerância de 10 minutos diários (art. 58, §1º). Horas em feriado e em dia de folga entram inteiras como crédito. O colaborador vê o mesmo extrato no portal.</p>` : '<div class="panel empty">Sem colaboradores ativos.</div>', 
        $$("[data-ex]", n).forEach(a => a.onclick = () => {
            const e = colabById(a.dataset.ex), {ev: o, saldo: t} = extratoBH(e.id, S.data.ponto, S.data.bh, e, S.data.config);
            modal(`Banco de horas — ${e.nome}`, o.length ? `<div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Motivo</th><th class="n">Mov.</th><th class="n">Saldo</th></tr></thead><tbody>${o.slice().reverse().map(a => `<tr><td>${fd(a.data)}</td><td>${esc(a.desc)}</td><td class="n">${a.min > 0 ? "+" : ""}${hm(a.min)}</td><td class="n"><b>${hm(a.saldo)}</b></td></tr>`).join("")}</tbody><tfoot><tr><td colspan="3">Saldo atual</td><td class="n">${hm(t)}</td></tr></tfoot></table></div>` : '<div class="empty">Sem movimentações.</div>');
        }), $$("[data-lc]", n).forEach(a => a.onclick = () => {
            const e = colabById(a.dataset.lc);
            modal(`Lançar no banco — ${e.nome}`, `<div class="grid"><div class="fld"><label for="lc-d">Data</label><input class="inp" type="date" id="lc-d" value="${iso(hoje())}"></div><div class="fld"><label for="lc-t">Tipo</label><select class="inp" id="lc-t">${opts([ [ "-1", "Débito (folga compensada)" ], [ "1", "Crédito" ] ], "-1")}</select></div>\n        <div class="fld"><label for="lc-h">Horas (HH:MM)</label><input class="inp" id="lc-h" placeholder="04:00"></div><div class="fld full"><label for="lc-x">Descrição</label><input class="inp" id="lc-x" placeholder="Ex.: folga compensatória"></div></div>`, {
                size: "sm",
                foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="lc-ok">Lançar</button>',
                onMount: a => $("#lc-ok", a).onclick = () => {
                    const o = $("#lc-h", a).value.trim();
                    if (!/^\d{1,3}:[0-5]\d$/.test(o)) return toast("Use o formato HH:MM.", !0);
                    const [t, s] = o.split(":").map(Number), i = (60 * t + s) * +$("#lc-t", a).value, n = $("#lc-x", a).value.trim() || (i < 0 ? "Compensação" : "Crédito manual");
                    S.data.bh.push({
                        id: uid(),
                        colabId: e.id,
                        data: $("#lc-d", a).value,
                        min: i,
                        desc: n
                    }), save("bh"), audit(`Lançou ${hm(i)} no banco de horas de ${e.nome}`), closeModal(), 
                    toast("Lançamento salvo."), l();
                }
            });
        });
    }
    if ("metas" === e) {
        const a = S.data.metas.slice().sort((a, e) => e.periodo.localeCompare(a.periodo) || d(a.colabId).localeCompare(d(e.colabId)));
        n.innerHTML = `<div class="row" style="margin-bottom:14px"><span class="sp"></span>${r ? '<button class="btn" id="mt-n">Definir meta</button>' : ""}</div>\n      ${a.length ? `<div class="tbl-wrap"><table><thead><tr><th>Colaborador</th><th>Meta</th><th>Mês</th><th class="n">Alvo</th><th class="n">Realizado</th><th>Progresso</th><th></th></tr></thead><tbody>${a.map(a => {
            const e = a.alvo ? Math.min(100, Math.round(num(a.realizado) / num(a.alvo) * 100)) : 0, o = e => "R$" === a.unidade ? brl(e) : `${(+e || 0).toLocaleString("pt-BR")} ${esc(a.unidade || "")}`;
            return `<tr>\n        <td><b>${d(a.colabId)}</b></td><td>${esc(a.titulo)}</td><td>${a.periodo.split("-").reverse().join("/")}</td><td class="n">${o(a.alvo)}</td>\n        <td class="n">${r ? `<input class="inp" data-rz="${a.id}" value="${String(a.realizado || 0).replace(".", ",")}" aria-label="Realizado">` : o(a.realizado)}</td>\n        <td><div class="row" style="flex-wrap:nowrap"><div class="bar"><i style="width:${e}%"></i></div><b>${e}%</b></div></td><td class="n">${r ? `<button class="btn ghost sm" data-xm="${a.id}" style="color:var(--bad)">Excluir</button>` : ""}</td></tr>`;
        }).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Nenhuma meta definida</b>Defina metas individuais ou para toda a equipe. Cada colaborador acompanha o próprio progresso no portal.</div>'}`, 
        $$("[data-rz]", n).forEach(a => a.onchange = () => {
            const e = S.data.metas.find(e => e.id === a.dataset.rz);
            e.realizado = num(a.value), e.atualizadoEm = (new Date).toISOString(), save("metas"), 
            l();
        }), $$("[data-xm]", n).forEach(a => a.onclick = () => confirmar("Excluir esta meta?", () => {
            S.data.metas = S.data.metas.filter(e => e.id !== a.dataset.xm), save("metas"), l();
        }, "Excluir", !0));
        const e = $("#mt-n", n);
        e && (e.onclick = () => modal("Definir meta", `<div class="grid"><div class="fld full"><label for="mt-c">Para</label><select class="inp" id="mt-c"><option value="*">Todos os ativos</option>${colabOpts("")}</select></div>\n      <div class="fld full"><label for="mt-t">Meta</label><input class="inp" id="mt-t" placeholder="Ex.: Vendas de aparelhos"></div>\n      <div class="fld"><label for="mt-a">Alvo</label><input class="inp" id="mt-a" inputmode="decimal"></div><div class="fld"><label for="mt-u">Unidade</label><select class="inp" id="mt-u">${opts([ [ "R$", "R$" ], [ "un", "Unidades" ], [ "%", "%" ], [ "pts", "Pontos" ] ], "R$")}</select></div>\n      <div class="fld"><label for="mt-p">Mês</label><input class="inp" type="month" id="mt-p" value="${iso(hoje()).slice(0, 7)}"></div></div>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="mt-ok">Salvar meta</button>',
            onMount: a => $("#mt-ok", a).onclick = () => {
                const e = $("#mt-t", a).value.trim(), o = num($("#mt-a", a).value);
                if (!e || !o) return toast("Informe a meta e o alvo.", !0);
                const t = $("#mt-c", a).value, s = "*" === t ? ativos() : [ colabById(t) ];
                s.forEach(t => S.data.metas.push({
                    id: uid(),
                    colabId: t.id,
                    titulo: e,
                    alvo: o,
                    realizado: 0,
                    unidade: $("#mt-u", a).value,
                    periodo: $("#mt-p", a).value,
                    atualizadoEm: (new Date).toISOString()
                })), save("metas"), audit(`Definiu meta "${e}" para ${s.length} colaborador(es)`), 
                closeModal(), toast("Meta salva."), l();
            }
        }));
    }
    if ("pesq" === e) {
        const a = S.data.pesq.filter(a => "nr1" !== a.tipo).sort((a, e) => e.criadaEm.localeCompare(a.criadaEm)), e = ativos().filter(a => a.portal && a.portal.ativo).length;
        n.innerHTML = `<div class="row" style="margin-bottom:14px"><span class="hint">Respostas anônimas, notas de 1 a 5.</span><span class="sp"></span>${r ? '<button class="btn sec" id="pq-e">Pesquisa eNPS</button><button class="btn" id="pq-n">Nova pesquisa</button>' : ""}</div>\n      ${a.length ? a.map(a => {
            const o = a.respostas || [];
            return `<section class="panel"><div class="panel-head"><h2>${esc(a.titulo)}</h2><span class="sp"></span><span class="pill ${a.ativa ? "ok" : "mut"}">${a.ativa ? "Aberta" : "Encerrada"}</span><span class="hint">${o.length} de ${e} responderam</span>${r ? `<button class="btn sec sm" data-tg="${a.id}">${a.ativa ? "Encerrar" : "Reabrir"}</button>` : ""}</div>\n        ${"enps" === a.tipo ? blocoENPS(a) : a.perguntas.map((a, e) => {
                const t = o.length ? o.reduce((a, o) => a + o.notas[e], 0) / o.length : 0;
                return `<div class="row" style="margin-bottom:8px;flex-wrap:nowrap"><span style="flex:1">${esc(a)}</span><div class="bar" style="width:140px"><i style="width:${t / 5 * 100}%"></i></div><b style="width:42px;text-align:right">${o.length ? t.toFixed(1).replace(".", ",") : "—"}</b></div>`;
            }).join("")}\n        ${o.some(a => a.comentario) ? `<h3 style="font-size:14px;margin:14px 0 8px">Comentários</h3><ul class="list">${o.filter(a => a.comentario).map(a => `<li><div class="t" style="white-space:pre-wrap">${esc(a.comentario)}</div></li>`).join("")}</ul>` : ""}</section>`;
        }).join("") : '<div class="panel empty"><b>Nenhuma pesquisa criada</b>Meça o clima da equipe com perguntas simples. Os colaboradores respondem pelo portal sem se identificar.</div>'}`;
        const o = $("#pq-e", n);
        o && (o.onclick = () => {
            S.data.pesq.push({
                id: uid(),
                tipo: "enps",
                titulo: `eNPS · ${mesNome(iso(hoje()).slice(0, 7))}`,
                perguntas: [ ENPS_Q ],
                ativa: !0,
                criadaEm: (new Date).toISOString(),
                respostas: [],
                responderam: []
            }), save("pesq"), audit("Abriu pesquisa eNPS"), toast("Pesquisa eNPS aberta no portal."), 
            l();
        }), $$("[data-tg]", n).forEach(a => a.onclick = () => {
            const e = S.data.pesq.find(e => e.id === a.dataset.tg);
            e.ativa = !e.ativa, save("pesq"), l();
        });
        const t = $("#pq-n", n);
        t && (t.onclick = () => modal("Nova pesquisa de clima", '<div class="fld"><label for="pq-t">Título</label><input class="inp" id="pq-t" placeholder="Ex.: Clima do 4º trimestre"></div>\n      <div class="fld"><label for="pq-q">Afirmações (uma por linha)</label><textarea class="inp" id="pq-q" style="min-height:150px">Sinto que meu trabalho é reconhecido\nTenho as ferramentas de que preciso\nMeu gestor me dá retorno com frequência\nRecomendaria a empresa a um amigo</textarea><span class="hint">O colaborador responde de 1 (discordo totalmente) a 5 (concordo totalmente).</span></div>', {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pq-ok">Abrir pesquisa</button>',
            onMount: a => $("#pq-ok", a).onclick = () => {
                const e = $("#pq-t", a).value.trim(), o = $("#pq-q", a).value.split("\n").map(a => a.trim()).filter(Boolean);
                if (!e || !o.length) return toast("Informe título e ao menos uma afirmação.", !0);
                S.data.pesq.push({
                    id: uid(),
                    titulo: e,
                    perguntas: o.slice(0, 15),
                    ativa: !0,
                    criadaEm: (new Date).toISOString(),
                    respostas: [],
                    responderam: []
                }), save("pesq"), audit(`Abriu pesquisa de clima: ${e}`), closeModal(), toast("Pesquisa aberta no portal."), 
                l();
            }
        }));
    }
    if ("chat" === e) {
        const a = [ ...new Set(S.data.chat.map(a => a.colabId)) ].map(a => {
            const e = S.data.chat.filter(e => e.colabId === a);
            return {
                id: a,
                ult: e.reduce((a, e) => a.em > e.em ? a : e),
                nl: e.filter(a => "colab" === a.de && !a.lido).length
            };
        }).sort((a, e) => e.ult.em.localeCompare(a.ult.em)), e = S.chatColab && colabById(S.chatColab) ? S.chatColab : (a[0] || {}).id, o = ativos().filter(e => e.portal && e.portal.ativo && !a.some(a => a.id === e.id)), t = normBusca(S.chatBusca), s = t ? a.filter(a => normBusca(d(a.id)).includes(t) || S.data.chat.some(e => e.colabId === a.id && normBusca(e.texto).includes(t))) : a;
        n.innerHTML = `<div class="row" style="margin-bottom:10px;gap:10px"><input class="inp" id="ch-busca" placeholder="Buscar por nome ou por qualquer mensagem" value="${esc(S.chatBusca || "")}" style="max-width:380px"><span class="sp"></span><label class="row hint" style="gap:6px"><input type="checkbox" id="ch-lemb" ${!1 === S.data.config.lembretes ? "" : "checked"} ${podeEditar() ? "" : "disabled"}> Lembrete automático de assinatura (após 3 dias)</label></div><div class="chat-rh"><div class="cl">${t && !s.length ? '<p class="hint" style="padding:12px">Nada encontrado.</p>' : ""}${s.map(a => `<button data-cc="${a.id}" class="${a.id === e ? "on" : ""}"><div class="av">${iniciais((colabById(a.id) || {}).nome)}</div><div style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${d(a.id)}</b><span class="hint" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(a.ult.texto)}</span></div><span class="bdg">${a.nl || ""}</span></button>`).join("")}\n        ${o.length ? `<div style="padding:12px"><select class="inp" id="ch-new" aria-label="Iniciar conversa"><option value="">Iniciar conversa com…</option>${opts(o.map(a => [ a.id, a.nome ]), "")}</select></div>` : ""}</div>\n      <div class="th">${e ? `<div style="padding:12px 16px;border-bottom:1px solid var(--line);font-weight:700">${d(e)}</div><div class="msgs" id="ch-m"></div>${r ? '<div class="row" style="padding:10px;flex-wrap:nowrap"><textarea class="inp" id="ch-t" style="min-height:44px;height:44px;resize:none" placeholder="Responder" aria-label="Mensagem"></textarea><button class="btn sec" id="ch-rp" title="Respostas prontas">Respostas</button><label class="btn sec" title="Anexar arquivo ou foto" style="cursor:pointer;white-space:nowrap">Anexar<input type="file" id="ch-arq" accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx" style="display:none"></label><button class="btn sec" id="ch-ia" title="A IA escreve uma sugestão com os dados do funcionário; você revisa antes de enviar">Sugerir com IA</button><button class="btn" id="ch-e">Enviar</button></div>' : ""}` : '<div class="empty" style="margin:auto"><b>Nenhuma conversa</b>As mensagens enviadas pelo portal aparecem aqui.</div>'}</div></div>`, 
        r && n.insertAdjacentHTML("afterbegin", `<label class="check-row" style="margin-bottom:10px"><input type="checkbox" id="ch-auto" ${!1 !== S.data.config.chatAssistente ? "checked" : ""}> <span>OLIVIA, assistente virtual do portal: responde na hora sobre banco de horas, férias, holerite, escala, atestados e regimento, usando os dados do próprio funcionário. O que ela não souber vem para você.</span></label>`);
        const i = $("#ch-auto", n);
        i && (i.onchange = () => {
            S.data.config.chatAssistente = i.checked, save("config"), audit((i.checked ? "Ligou" : "Desligou") + " a OLIVIA, assistente virtual do chat"), 
            toast(i.checked ? "OLIVIA ligada." : "OLIVIA desligada.");
        }), $$("[data-cc]", n).forEach(a => a.onclick = () => {
            S.chatColab = a.dataset.cc, l();
        });
        const c = $("#ch-new", n);
        if (c && (c.onchange = a => {
            a.target.value && (S.chatColab = a.target.value, S.data.chat.push({
                id: uid(),
                colabId: a.target.value,
                de: "rh",
                texto: "Olá! Estou à disposição por aqui.",
                em: (new Date).toISOString(),
                por: S.user.nome,
                lido: !1
            }), save("chat"), l());
        }), e) {
            const a = $("#ch-m", n), o = S.data.chat.filter(a => a.colabId === e).sort((a, e) => a.em.localeCompare(e.em));
            a.innerHTML = o.map(a => `<div class="msg ${"rh" === a.de ? "eu" : ""}" style="white-space:pre-line">${esc(a.texto || "")}${arqHtml(a.arq)}${btnAtestChat(a)}<small>${"rh" === a.de ? esc(a.por || "RH") + " · " : "ia" === a.de ? "OLIVIA · " : ""}${new Date(a.em).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit"
            })}${"rh" === a.de ? a.lido ? " · lida" : " · enviada" : ""}</small></div>`).join(""), 
            a.scrollTop = a.scrollHeight, o.some(a => "colab" === a.de && !a.lido) && (o.forEach(a => {
                "colab" === a.de && (a.lido = !0);
            }), save("chat"), atualizarBadge());
            const t = () => {
                const a = $("#ch-t", n).value.trim();
                a && (S.chatColab = e, S.data.chat.push({
                    id: uid(),
                    colabId: e,
                    de: "rh",
                    texto: a.slice(0, 2e3),
                    em: (new Date).toISOString(),
                    por: S.user.nome,
                    lido: !1
                }), save("chat"), l(), setTimeout(() => {
                    const a = $("#ch-t");
                    a && a.focus();
                }, 0));
            }, s = $("#ch-rp", n);
            s && (s.onclick = () => modalRespostas(e, $("#ch-t", n)));
            const i = $("#ch-arq", n);
            i && (i.onchange = async () => {
                const a = i.files[0];
                if (a) try {
                    const o = await lerAnexoChat(a), t = $("#ch-t", n);
                    S.chatColab = e, S.data.chat.push({
                        id: uid(),
                        colabId: e,
                        de: "rh",
                        texto: (t.value || "").trim().slice(0, 2e3),
                        arq: o,
                        em: (new Date).toISOString(),
                        por: S.user.nome,
                        lido: !1
                    }), save("chat"), audit(`Enviou um anexo no chat para ${d(e)}`), l();
                } catch (a) {
                    toast(a.message, !0);
                }
            });
            const r = $("#ch-ia", n);
            r && (r.onclick = () => sugerirRespostaIA(e, $("#ch-t", n), r));
            const c = $("#ch-e", n);
            c && (c.onclick = t, $("#ch-t", n).onkeydown = a => {
                "Enter" !== a.key || a.shiftKey || (a.preventDefault(), t());
            });
        }
    }
    if ("acessos" === e) {
        const a = ativos().sort((a, e) => a.nome.localeCompare(e.nome)), e = new URL("nexum_portal.html", location.href).href;
        n.innerHTML = `<section class="panel"><div class="row"><div style="flex:1;min-width:220px"><b>Endereço do portal</b><div class="hint" style="word-break:break-all">${esc(e)}</div></div><button class="btn sec sm" id="ac-cp">Copiar link</button></div>\n      </section>\n      ${a.length ? `<div class="tbl-wrap"><table><thead><tr><th>Colaborador</th><th>CPF</th><th>Acesso</th><th>Último acesso</th><th></th></tr></thead><tbody>${a.map(a => {
            const e = a.portal && {
                ...a.portal,
                ...S.data.acessos.find(e => e.colabId === a.id) || {}
            };
            return `<tr><td><b>${esc(a.nome)}</b></td><td>${esc(a.cpf || "—")}</td>\n        <td>${e ? e.ativo ? e.trocar ? '<span class="pill warn">Aguardando 1º acesso</span>' : '<span class="pill ok">Ativo</span>' : '<span class="pill bad">Bloqueado</span>' : '<span class="pill mut">Sem acesso</span>'}</td>\n        <td>${e && e.ultimoAcesso ? new Date(e.ultimoAcesso).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit"
            }) : "—"}</td>\n        <td class="n">${r ? `<button class="btn ghost sm" data-ga="${a.id}">${e ? "Nova senha" : "Liberar acesso"}</button>${e && e.ativo ? `<button class="btn ghost sm" data-bl="${a.id}" style="color:var(--bad)">Bloquear</button>` : ""}` : ""}</td></tr>`;
        }).join("")}</tbody></table></div>` : '<div class="panel empty">Sem colaboradores ativos.</div>'}`, 
        $("#ac-cp", n).onclick = () => navigator.clipboard.writeText(e).then(() => toast("Link copiado."), () => toast("Não foi possível copiar.", !0)), 
        $$("[data-ga]", n).forEach(a => a.onclick = async () => {
            await gerarAcesso(colabById(a.dataset.ga));
        }), $$("[data-bl]", n).forEach(a => a.onclick = () => {
            const e = colabById(a.dataset.bl);
            confirmar(`Bloquear o acesso de <b>${esc(e.nome)}</b> ao portal?`, () => {
                bloquearPortal(e), save("colab"), audit(`Bloqueou o portal de ${e.nome}`), l();
            }, "Bloquear", !0);
        });
    }
    {
        const e = $("#ch-busca", a);
        e && (e.oninput = () => {
            S.chatBusca = e.value;
            const t = e.selectionStart;
            vPortal(a, "chat", o);
            const s = $("#ch-busca", a);
            s && (s.focus(), s.setSelectionRange(t, t));
        });
        const t = $("#ch-lemb", a);
        t && (t.onchange = () => {
            S.data.config.lembretes = t.checked, save("config"), audit((t.checked ? "Ligou" : "Desligou") + " os lembretes automáticos de assinatura"), 
            toast(t.checked ? "Lembretes ligados." : "Lembretes desligados.");
        });
        const s = $("#ps-q", a);
        s && (s.oninput = () => {
            S.solicBusca = s.value;
            const e = s.selectionStart;
            vPortal(a, "solic", o);
            const t = $("#ps-q", a);
            t && (t.focus(), t.setSelectionRange(e, e));
        });
    }
}
