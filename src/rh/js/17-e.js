try {
    [ "comport", "comportIA" ].forEach(e => {
        COLS.includes(e) || COLS.push(e), "undefined" != typeof S && S.tenant && S.data && !S.data[e] && (S.data[e] = Store.get(S.tenant.id, e, []));
    });
} catch (e) {
    self.__eng && __eng(e);
}

try {
    if (ICO.comport = '<path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M2 21a7 7 0 0 1 11-5.7"/><path d="m16 18 2 2 4-4"/>', 
    !NAV.some(e => "comport" === e[0])) {
        const e = NAV.findIndex(e => "desemp" === e[0]);
        NAV.splice(e >= 0 ? e + 1 : NAV.length, 0, [ "comport", "Perfil comportamental", R_RH, "EQUIPE" ]);
    }
} catch (e) {
    self.__eng && __eng(e);
}

const cpDe = e => (S.data.comport || []).find(a => a.id === e), cpIA = e => (S.data.comportIA || []).find(a => a.id === e);

function cpEnviarColabs(e) {
    const a = (new Date).toISOString(), o = iso(addD(hoje(), 5));
    S.data.comport = S.data.comport || [];
    const t = [];
    if (e.forEach(e => {
        const r = colabById(e);
        if (!r) return;
        const n = cpDe(e);
        n && n.enviadoEm && !n.respondidoEm || (S.data.comport = S.data.comport.filter(a => a.id !== e), 
        S.data.comport.push({
            id: e,
            colabId: e,
            enviadoEm: a,
            prazo: o,
            por: S.user.nome || "",
            modo: "admissao" === r.status ? "cand" : "colab"
        }), t.push(r));
    }), !t.length) return 0;
    save("comport"), audit(`Enviou o questionário comportamental para ${t.length} pessoa(s)`);
    try {
        pushEnviar({
            colabs: t.map(e => e.id)
        }, "Questionário de perfil de trabalho", "São perguntas rápidas sobre situações do dia a dia de trabalho. Leva uns 10 minutos: responda pelo Portal do Colaborador.", PUSH_PORTAL, "comport");
    } catch (e) {
        self.__eng && __eng(e);
    }
    return t.length;
}

async function cpAnalisarColab(e, a) {
    const o = cpDe(e), t = colabById(e);
    if (!o || !o.respondidoEm || !t) return null;
    const r = cpIA(e);
    if (r && r.de === o.respondidoEm && r.ia && !a) return r;
    const n = cpPontuar(o.respostas || {});
    let s = null;
    try {
        const e = cpPromptIA(n, o.respostas || {}, t.cargo, "", o.modo || "colab");
        s = cpLerIA(await perguntarIA(e.slice(1), e[0].content));
    } catch (e) {
        console.warn(e);
    }
    const i = {
        id: e,
        colabId: e,
        p: n,
        ia: s,
        de: o.respondidoEm,
        modo: o.modo || "colab"
    };
    return S.data.comportIA = [ ...(S.data.comportIA || []).filter(a => a.id !== e), i ], 
    save("comportIA"), i;
}

function cpStatus(e) {
    const a = cpDe(e.id), o = cpIA(e.id);
    return a ? a.respondidoEm ? o && o.ia ? [ CP_REC[o.ia.recomendacao][0], CP_REC[o.ia.recomendacao][1] ] : [ "pri", "Respondido" ] : [ "warn", `Enviado em ${fd(a.enviadoEm.slice(0, 10))}` ] : [ "", "Não enviado" ];
}

function cpVerResultado(e) {
    const a = colabById(e), o = cpDe(e);
    a && o && modal(`Perfil comportamental · ${a.nome}`, '<p class="hint">Analisando as respostas…</p>', {
        size: "lg",
        foot: '<button class="btn ghost" id="cpv-re">Analisar de novo</button><span style="flex:1"></span><button class="btn sec" data-close>Fechar</button>',
        onMount: t => {
            const r = e => {
                t.querySelector(".modal-b").innerHTML = `<p class="hint" style="margin-top:0">${esc(a.cargo || "")} · ${"cand" === o.modo ? "em admissão" : "na equipe"} · respondido em ${fd(o.respondidoEm.slice(0, 10))}</p>${cpResultadoHTML(e.p, e.ia, e.modo)}${e.ia ? "" : '<p class="hint">Conecte a IA em Configurações > Integrações para receber a análise. As notas já estão calculadas.</p>'}<details style="margin-top:8px"><summary style="cursor:pointer">Ver as respostas abertas</summary>${CP_ABERTAS.map((e, a) => `<p style="margin:8px 0 2px"><b>${esc(e)}</b></p><p style="margin:0;white-space:pre-wrap">${esc((o.respostas || {})["a" + a] || "—")}</p>`).join("")}</details>`;
            };
            cpAnalisarColab(e).then(e => e && r(e)), $("#cpv-re", t).onclick = () => {
                t.querySelector(".modal-b").innerHTML = '<p class="hint">Analisando de novo…</p>', 
                cpAnalisarColab(e, !0).then(e => e && r(e));
            };
        }
    });
}

function vComport(e) {
    const a = S.data.colab.filter(e => "desligado" !== e.status && "pj" !== e.tipo && noEscopoLoja(e)).sort((e, a) => ("admissao" === e.status ? -1 : 0) - ("admissao" === a.status ? -1 : 0) || e.nome.localeCompare(a.nome)), o = podeEditar(), t = e => a.filter(a => {
        const o = cpDe(a.id);
        return "env" === e ? o && !o.respondidoEm : "resp" === e ? o && o.respondidoEm : !o;
    }).length;
    e.innerHTML = `<section class="panel"><h2 style="margin:0 0 4px">Perfil comportamental</h2><p class="hint" style="margin:0 0 12px">${cpPerguntas().length} perguntas sobre situações de trabalho: atendimento, equipe, responsabilidade, ética, calma sob pressão, aprendizado, organização e foco em resultado. Para quem está na <b>admissão</b>, a IA diz se compensa contratar; para quem <b>já trabalha</b>, mostra pontos fortes e o que desenvolver. Não é teste psicológico: é apoio à decisão.</p>\n    <div class="kpis" style="margin-bottom:12px"><div class="kpi"><b>${t("nao")}</b><span>não enviados</span></div><div class="kpi"><b>${t("env")}</b><span>esperando resposta</span></div><div class="kpi"><b>${t("resp")}</b><span>respondidos</span></div></div>\n    ${o ? '<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap"><button class="btn sec sm" id="cp-mt">Marcar quem não recebeu</button><button class="btn" id="cp-en" disabled>Enviar para 0</button><button class="btn ghost sm" id="cp-vp">Ver as perguntas</button></div>' : ""}\n    <div class="tbl-wrap"><table><thead><tr>${o ? '<th><span class="sr">Marcar</span></th>' : ""}<th>Nome</th><th>Cargo</th><th>Situação</th><th>Resultado</th><th></th></tr></thead><tbody>${a.map(e => {
        const a = cpStatus(e), t = cpDe(e.id);
        return `<tr>${o ? `<td><input type="checkbox" data-cpk="${e.id}" aria-label="Marcar ${esc(e.nome)}" ${t && !t.respondidoEm ? "disabled" : ""}></td>` : ""}<td><b>${esc(e.nome)}</b>${"admissao" === e.status ? ' <span class="pill pri">admissão</span>' : ""}</td><td>${esc(e.cargo || "")}</td><td>${t ? t.respondidoEm ? `respondido em ${fd(t.respondidoEm.slice(0, 10))}` : `enviado em ${fd(t.enviadoEm.slice(0, 10))}` : '<span class="hint">não enviado</span>'}</td><td>${t && t.respondidoEm ? `<span class="pill ${a[0]}">${a[1]}</span>` : "—"}</td><td class="n">${t && t.respondidoEm ? `<button class="btn sec sm" data-cpv="${e.id}">Ver análise</button>` : ""}</td></tr>`;
    }).join("")}</tbody></table></div></section>`;
    const r = () => {
        const a = $$("[data-cpk]:checked", e).length, o = $("#cp-en", e);
        o && (o.disabled = !a, o.textContent = `Enviar para ${a}`);
    };
    e.addEventListener("change", r);
    const n = $("#cp-mt", e);
    n && (n.onclick = () => {
        $$("[data-cpk]", e).forEach(e => {
            e.disabled || cpDe(e.dataset.cpk) || (e.checked = !0);
        }), r();
    });
    const s = $("#cp-en", e);
    s && (s.onclick = () => {
        const a = $$("[data-cpk]:checked", e).map(e => e.dataset.cpk), o = a.map(colabById).filter(e => !(e.portal && e.portal.ativo));
        confirmar(`Enviar o questionário para <b>${a.length}</b> pessoa(s) pelo Portal do Colaborador? Elas recebem o aviso no celular e por e-mail.${o.length ? `<br><br><span style="color:var(--warn)">${o.length} ainda sem acesso ao portal (${o.slice(0, 4).map(e => esc(primeiroNome(e.nome))).join(", ")}): libere o portal para elas responderem.</span>` : ""}`, () => {
            const o = cpEnviarColabs(a);
            toast(`Questionário enviado para ${o} pessoa(s).`), vComport(e);
        }, "Enviar");
    });
    const i = $("#cp-vp", e);
    i && (i.onclick = () => modal("Perguntas do questionário", `<ol style="padding-left:20px;line-height:1.5">${cpPerguntas().map(e => `<li style="margin:6px 0">${esc(e.t)}${"sit" === e.tipo ? `<ul class="hint" style="margin:2px 0 0;padding-left:16px">${e.op.map(e => `<li>${esc(e)}</li>`).join("")}</ul>` : "lik" === e.tipo ? ' <span class="hint">(de 1 a 5)</span>' : ' <span class="hint">(resposta escrita)</span>'}</li>`).join("")}</ol>`, {
        size: "lg"
    })), $$("[data-cpv]", e).forEach(e => e.onclick = () => cpVerResultado(e.dataset.cpv)), 
    a.filter(e => {
        const a = cpDe(e.id), o = cpIA(e.id);
        return a && a.respondidoEm && !(o && o.de === a.respondidoEm);
    }).slice(0, 3).reduce((e, a) => e.then(() => cpAnalisarColab(a.id)), Promise.resolve()).then(() => {
        "comport" === S.view && e.isConnected && $$("tbody tr", e).forEach(e => {
            const a = e.querySelector("[data-cpv]");
            if (!a) return;
            const o = cpStatus(colabById(a.dataset.cpv));
            e.children[e.children.length - 2].innerHTML = `<span class="pill ${o[0]}">${o[1]}</span>`;
        });
    }).catch(__e => {
        self.__eng && __eng(__e);
    });
}

{
    const e = go;
    go = function(a) {
        if ("comport" !== a) return e.apply(this, arguments);
        {
            S.view = "comport", $$(".side .nav button[data-v]").forEach(e => e.classList.toggle("on", "comport" === e.dataset.v));
            const e = $("#t-view");
            e && (e.textContent = "Perfil comportamental");
            const a = $("#view");
            a.innerHTML = "", vComport(a);
            const o = $(".content");
            o && (o.scrollTop = 0);
            try {
                $("#side").classList.remove("open");
            } catch (e) {
                self.__eng && __eng(e);
            }
        }
    };
}

{
    const e = vAdm;
    vAdm = function(a) {
        const o = e.apply(this, arguments);
        try {
            if (!podeEditar()) return o;
            $$(".adm[data-p]", a).forEach(e => {
                const a = S.data.admis.find(a => a.id === e.dataset.p);
                if (!a || "concluida" === a.status || e.querySelector(".cp-adm")) return;
                const o = a.colabId && colabById(a.colabId), t = o && cpDe(o.id), r = o && cpStatus(o);
                e.insertAdjacentHTML("beforeend", `<div class="cp-adm row" style="gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center">${o ? t && t.respondidoEm ? `<span class="pill ${r[0]}">${r[1]}</span><button class="btn sec sm" data-cpa="${o.id}">Ver análise</button>` : t ? '<span class="pill warn">Questionário enviado</span>' : `<button class="btn sec sm" data-cpe="${o.id}">Enviar questionário comportamental</button>` : '<span class="hint" style="font-size:12px">Questionário comportamental: inicie a admissão digital para enviar.</span>'}</div>`);
            }), $$("[data-cpe]", a).forEach(e => e.onclick = a => {
                a.stopPropagation(), cpEnviarColabs([ e.dataset.cpe ]), toast("Questionário enviado pelo portal, com aviso no celular e por e-mail."), 
                go("adm");
            }), $$("[data-cpa]", a).forEach(e => e.onclick = a => {
                a.stopPropagation(), cpVerResultado(e.dataset.cpa);
            });
        } catch (e) {
            console.warn(e);
        }
        return o;
    };
}

{
    const e = verColab;
    verColab = function(a) {
        const o = e.apply(this, arguments);
        try {
            const e = cpDe(a);
            if (!e) return o;
            const t = cpStatus(colabById(a)), r = document.querySelector("#modal-root .modal-b .res");
            if (!r) return o;
            r.insertAdjacentHTML("afterend", `<div class="em-box"><b>Perfil comportamental</b>${e.respondidoEm ? `<div class="row" style="gap:8px;align-items:center"><span class="pill ${t[0]}">${t[1]}</span><button class="btn sec sm" id="v-cpv">Ver análise</button></div>` : `<span class="hint">Enviado em ${fd(e.enviadoEm.slice(0, 10))}, aguardando a resposta.</span>`}</div>`);
            const n = $("#v-cpv");
            n && (n.onclick = () => cpVerResultado(a));
        } catch (e) {
            self.__eng && __eng(e);
        }
        return o;
    };
}

const CP_COMP = {
    atend: "Atendimento ao cliente",
    equipe: "Trabalho em equipe",
    resp: "Responsabilidade e pontualidade",
    etica: "Ética e honestidade",
    emoc: "Calma sob pressão",
    aprend: "Vontade de aprender",
    org: "Organização e atenção",
    result: "Foco em resultado"
}, CP_SIT = [ [ "Um cliente chega irritado, falando alto, porque o produto que comprou deu defeito.", [ [ "Peço calma, escuto tudo sem interromper e explico o que dá para fazer agora.", {
    atend: 3,
    emoc: 3
} ], [ "Digo que não fui eu quem vendeu e chamo outra pessoa.", {
    atend: 0,
    equipe: 1
} ], [ "Explico a política de troca de forma firme para ele entender que não adianta gritar.", {
    atend: 1,
    emoc: 1
} ], [ "Chamo o gerente na hora, sem conversar.", {
    atend: 1,
    emoc: 2
} ] ] ], [ "Faltam 10 minutos para fechar a loja e chega um cliente querendo ver vários produtos.", [ [ "Atendo com a mesma atenção e aviso com educação o horário de fechamento.", {
    atend: 3,
    result: 2
} ], [ "Digo que a loja já está fechando e peço para ele voltar amanhã.", {
    atend: 0
} ], [ "Atendo rápido, mostrando só o básico.", {
    atend: 1,
    result: 1
} ], [ "Peço para um colega atender porque já arrumei meu setor.", {
    atend: 1,
    equipe: 0
} ] ] ], [ "No fechamento, o seu caixa tem 50 reais a mais do que o sistema mostra.", [ [ "Aviso o responsável e registro a diferença.", {
    etica: 3,
    org: 3
} ], [ "Guardo para cobrir alguma falta que aparecer depois.", {
    etica: 0,
    org: 1
} ], [ "Não falo nada, porque sobrou e não faltou.", {
    etica: 0
} ], [ "Confiro de novo as vendas do dia antes de qualquer coisa.", {
    etica: 2,
    org: 3
} ] ] ], [ "Um colega pede para você bater o ponto dele porque vai chegar 15 minutos atrasado.", [ [ "Não bato e sugiro que ele avise o gerente.", {
    etica: 3,
    equipe: 2
} ], [ "Bato, porque amanhã pode ser eu precisando.", {
    etica: 0,
    equipe: 1
} ], [ "Bato só desta vez.", {
    etica: 0
} ], [ "Finjo que não vi a mensagem.", {
    etica: 1,
    equipe: 0
} ] ] ], [ "Você percebe que errou o preço de um produto numa venda que já foi concluída.", [ [ "Aviso o gerente na hora e ajudo a resolver com o cliente.", {
    etica: 3,
    resp: 3
} ], [ "Espero alguém perceber.", {
    etica: 0,
    resp: 0
} ], [ "Corrijo sozinho no sistema sem contar para ninguém.", {
    etica: 1,
    resp: 1
} ], [ "Anoto para lembrar e conto no fim do mês.", {
    etica: 1,
    resp: 1,
    org: 1
} ] ] ], [ "A meta do mês está difícil e falta uma semana.", [ [ "Faço um plano: retomo contatos de clientes e ofereço produtos complementares.", {
    result: 3,
    org: 2
} ], [ "Faço o meu trabalho normal; meta é responsabilidade do gerente.", {
    result: 0
} ], [ "Pressiono os clientes até eles comprarem.", {
    result: 1,
    atend: 0,
    etica: 1
} ], [ "Peço ajuda aos colegas que estão vendendo mais para aprender com eles.", {
    result: 2,
    aprend: 3,
    equipe: 2
} ] ] ], [ "O gerente pede para você aprender a usar um sistema novo, que parece complicado.", [ [ "Peço para alguém me mostrar e treino até pegar o jeito.", {
    aprend: 3,
    equipe: 1
} ], [ "Digo que prefiro continuar do jeito antigo.", {
    aprend: 0
} ], [ "Uso só quando não tem jeito.", {
    aprend: 1
} ], [ "Procuro um vídeo ou tutorial sozinho, fora do horário se precisar.", {
    aprend: 3,
    resp: 1
} ] ] ], [ "Dois colegas estão discutindo na frente dos clientes.", [ [ "Peço com calma que continuem a conversa nos fundos e sigo atendendo.", {
    equipe: 3,
    emoc: 3,
    atend: 2
} ], [ "Não me meto, não é problema meu.", {
    equipe: 0
} ], [ "Tomo partido de quem está certo.", {
    equipe: 1,
    emoc: 1
} ], [ "Aviso o gerente depois do atendimento.", {
    equipe: 2,
    resp: 1
} ] ] ], [ "Você vai faltar amanhã por um compromisso que surgiu.", [ [ "Aviso o gerente hoje, com antecedência, e combino como fica.", {
    resp: 3,
    equipe: 2
} ], [ "Aviso amanhã de manhã.", {
    resp: 1
} ], [ "Não aviso e explico depois.", {
    resp: 0,
    equipe: 0
} ], [ "Peço a um colega para avisar por mim.", {
    resp: 1
} ] ] ], [ "O estoque está bagunçado e ninguém pediu para você arrumar.", [ [ "Arrumo quando tenho um tempo livre e aviso o que encontrei.", {
    org: 3,
    resp: 2,
    equipe: 2
} ], [ "Deixo como está, não é minha função.", {
    org: 0
} ], [ "Comento com os colegas que está bagunçado.", {
    org: 1,
    equipe: 1
} ], [ "Arrumo só a parte que eu uso.", {
    org: 2
} ] ] ], [ "Um cliente pede um desconto que você não pode dar.", [ [ "Explico que não posso, mostro outras vantagens e, se for o caso, consulto o gerente.", {
    atend: 3,
    result: 2,
    etica: 2
} ], [ "Dou o desconto para não perder a venda.", {
    etica: 0,
    result: 1
} ], [ "Digo apenas que não pode.", {
    atend: 1
} ], [ "Prometo um desconto na próxima compra sem confirmar.", {
    etica: 0,
    atend: 1
} ] ] ], [ "Seu gerente chama a sua atenção por um erro, na frente de outras pessoas.", [ [ "Escuto, depois converso em particular e corrijo o erro.", {
    emoc: 3,
    aprend: 2
} ], [ "Respondo na hora que ele está errado.", {
    emoc: 0
} ], [ "Fico chateado e passo o dia sem falar com ninguém.", {
    emoc: 1,
    equipe: 1
} ], [ "Peço desculpas e não toco mais no assunto.", {
    emoc: 2
} ] ] ], [ "Um cliente esqueceu o celular no balcão e foi embora.", [ [ "Guardo em lugar seguro, aviso o responsável e tento contato.", {
    etica: 3,
    atend: 3,
    org: 2
} ], [ "Deixo no balcão; se ele voltar, está lá.", {
    etica: 1,
    org: 0
} ], [ "Levo para casa para não sumir.", {
    etica: 0
} ], [ "Entrego ao segurança do shopping.", {
    etica: 2,
    atend: 1
} ] ] ], [ "A loja está cheia e um colega novo não sabe fazer uma troca.", [ [ "Ajudo rapidamente e depois explico com calma como funciona.", {
    equipe: 3,
    atend: 2
} ], [ "Mando ele perguntar ao gerente.", {
    equipe: 1
} ], [ "Faço por ele sem explicar, para ir mais rápido.", {
    equipe: 1,
    result: 1
} ], [ "Deixo ele se virar, assim aprende.", {
    equipe: 0
} ] ] ], [ "Você recebe uma tarefa com prazo, mas tem dúvida de como fazer.", [ [ "Pergunto logo no começo para não errar.", {
    resp: 3,
    aprend: 2,
    org: 2
} ], [ "Faço do meu jeito e vejo no que dá.", {
    resp: 1
} ], [ "Espero alguém perceber que não fiz.", {
    resp: 0
} ], [ "Pesquiso sozinho e pergunto só se travar.", {
    aprend: 2,
    resp: 2
} ] ] ], [ "Um cliente elogia você para o gerente.", [ [ "Agradeço e conto que o time todo ajudou no atendimento.", {
    equipe: 3,
    atend: 2
} ], [ "Agradeço e peço um aumento.", {
    equipe: 0,
    result: 1
} ], [ "Agradeço.", {
    atend: 2
} ], [ "Fico sem graça e mudo de assunto.", {
    atend: 1
} ] ] ] ], CP_LIK = [ [ "Gosto de conversar com pessoas que não conheço.", "atend" ], [ "Fico impaciente quando o cliente demora para decidir.", "atend", 1 ], [ "Faço o possível para o cliente sair satisfeito, mesmo quando dá trabalho.", "atend" ], [ "Prefiro trabalhar sozinho a dividir tarefas.", "equipe", 1 ], [ "Ajudo colegas mesmo quando não é minha obrigação.", "equipe" ], [ "Me dou bem com pessoas de jeitos diferentes do meu.", "equipe" ], [ "Costumo chegar antes do horário.", "resp" ], [ "Às vezes esqueço compromissos de trabalho.", "resp", 1 ], [ "Quando prometo algo, cumpro.", "resp" ], [ "Regras existem para ser seguidas, mesmo quando ninguém está olhando.", "etica" ], [ "Um pequeno desvio não faz mal se ninguém sai prejudicado.", "etica", 1 ], [ "Conto quando erro, mesmo que ninguém tenha percebido.", "etica" ], [ "Em dias de muito movimento, consigo manter a calma.", "emoc" ], [ "Críticas me deixam abalado por muito tempo.", "emoc", 1 ], [ "Consigo resolver problemas mesmo sob pressão.", "emoc" ], [ "Gosto de aprender coisas novas no trabalho.", "aprend" ], [ "Prefiro fazer sempre do mesmo jeito.", "aprend", 1 ], [ "Peço retorno sobre como posso melhorar.", "aprend" ], [ "Mantenho meu espaço de trabalho arrumado.", "org" ], [ "Confiro o que faço antes de entregar.", "org" ], [ "Perco coisas com frequência.", "org", 1 ], [ "Metas me motivam a trabalhar melhor.", "result" ], [ "Faço só o necessário.", "result", 1 ], [ "Procuro jeitos de vender mais ou fazer melhor.", "result" ] ], CP_CHECK = [ [ "Chego no horário combinado.", "resp", 6 ], [ "Ajudo quem está com dificuldade, mesmo sem ser pedido.", "equipe", 4 ], [ "Nunca fiquei irritado com ninguém no trabalho.", "ideal" ], [ "Nunca cometi nenhum erro em um emprego.", "ideal" ] ], CP_ABERTAS = [ "Conte uma situação difícil que você viveu com um cliente ou colega e o que fez.", "Por que você quer (ou gosta de) trabalhar nesta função?" ];

function cpPerguntas() {
    const e = [];
    CP_SIT.forEach((a, o) => e.push({
        id: "s" + o,
        tipo: "sit",
        t: a[0],
        op: a[1].map(e => e[0])
    })), CP_LIK.forEach((a, o) => e.push({
        id: "l" + o,
        tipo: "lik",
        t: a[0]
    })), CP_CHECK.forEach((a, o) => e.push({
        id: "c" + o,
        tipo: "lik",
        t: a[0]
    })), CP_ABERTAS.forEach((a, o) => e.push({
        id: "a" + o,
        tipo: "aberta",
        t: a
    }));
    const a = e.filter(e => "sit" === e.tipo), o = e.filter(e => "lik" === e.tipo), t = e.filter(e => "aberta" === e.tipo), r = [];
    for (let e = 0; e < a.length; e++) r.push(a[e]), r.push(...o.splice(0, 2));
    return r.push(...o, ...t), r;
}

function cpPontuar(e) {
    const a = e || {}, o = {}, t = {};
    Object.keys(CP_COMP).forEach(e => {
        o[e] = 0, t[e] = 0;
    }), CP_SIT.forEach((e, r) => {
        const n = a["s" + r];
        new Set(e[1].flatMap(e => Object.keys(e[1]))).forEach(e => {
            t[e] += 3;
        }), null != n && e[1][+n] && Object.entries(e[1][+n][1]).forEach(([e, a]) => {
            o[e] += a;
        });
    }), CP_LIK.forEach((e, r) => {
        const n = +a["l" + r];
        t[e[1]] += 4, n >= 1 && n <= 5 && (o[e[1]] += e[2] ? 5 - n : n - 1);
    });
    const r = {};
    Object.keys(CP_COMP).forEach(e => r[e] = t[e] ? Math.round(o[e] / t[e] * 100) : 0);
    const n = (e, o) => +a[e] && +a[o] ? Math.abs(+a[e] - +a[o]) : 0, s = n("c0", "l6") + n("c1", "l4"), i = [ "c2", "c3" ].filter(e => 5 == +a[e]).length, c = Object.keys(a).filter(e => "" !== a[e] && null != a[e]).length, p = cpPerguntas().length, d = Math.round(Object.values(r).reduce((e, a) => e + a, 0) / Object.keys(r).length);
    return {
        comp: r,
        geral: d,
        coerencia: s >= 5 ? "baixa" : s >= 3 ? "media" : "boa",
        idealizado: i >= 2 ? "alto" : 1 === i ? "medio" : "baixo",
        completo: c >= p - 2,
        respondidas: c,
        total: p
    };
}

function cpPromptIA(e, a, o, t, r) {
    const n = Object.entries(e.comp).map(([e, a]) => `${CP_COMP[e]}: ${a}`).join("; ");
    return [ {
        role: "system",
        content: `Você é um analista de RH de varejo no Brasil. Recebe o resultado de um questionário de comportamento no trabalho (não é teste psicológico) e escreve uma análise curta e justa para a empresa. ${"colab" === r ? 'A pessoa já trabalha na empresa: diga como ela se encaixa na função hoje e o que desenvolver. Em "recomendacao" use "destaque" (muito bem), "adequado" ou "desenvolver" (precisa de atenção).' : 'A pessoa é candidata: diga se compensa seguir com a contratação para esta vaga. Em "recomendacao" use "recomendado", "avaliar" (seguir com cuidado, conferir na entrevista) ou "nao_recomendado".'}\nRegras: use só o que está nos dados; nunca considere idade, gênero, raça, religião, gravidez, saúde, deficiência, origem ou vida pessoal; se a coerência for baixa ou as respostas parecerem idealizadas, diga que o resultado é menos confiável; nunca afirme diagnóstico ou traço de personalidade. Responda só com JSON: {"recomendacao":"","nota":0-100,"resumo":"2 ou 3 frases","fortes":["até 3"],"atencao":["até 3"],"perguntas":["2 ou 3 perguntas para checar na entrevista ou na conversa de feedback"]}`
    }, {
        role: "user",
        content: `Cargo: ${o || "não informado"}\n${t ? "Descrição da vaga: " + String(t).slice(0, 600) + "\n" : ""}Notas de 0 a 100 por competência: ${n}\nNota geral: ${e.geral}\nCoerência das respostas: ${e.coerencia}. Respostas idealizadas: ${e.idealizado}. Respondeu ${e.respondidas} de ${e.total}.\nResposta aberta 1 (${CP_ABERTAS[0]}): ${String(a.a0 || "").slice(0, 800)}\nResposta aberta 2 (${CP_ABERTAS[1]}): ${String(a.a1 || "").slice(0, 500)}`
    } ];
}

const CP_REC = {
    recomendado: [ "ok", "Recomendado" ],
    avaliar: [ "warn", "Avaliar com cuidado" ],
    nao_recomendado: [ "bad", "Não recomendado" ],
    destaque: [ "ok", "Destaque na função" ],
    adequado: [ "ok", "Adequado à função" ],
    desenvolver: [ "warn", "Precisa desenvolver" ]
};

function cpLerIA(e) {
    const a = String(e || "").match(/\{[\s\S]*\}/);
    if (!a) throw new Error("A IA não respondeu no formato esperado.");
    const o = JSON.parse(a[0]);
    return {
        recomendacao: CP_REC[o.recomendacao] ? o.recomendacao : "avaliar",
        nota: Math.max(0, Math.min(100, Math.round(+o.nota || 0))),
        resumo: String(o.resumo || "").slice(0, 600),
        fortes: (o.fortes || []).slice(0, 3).map(e => String(e).slice(0, 160)),
        atencao: (o.atencao || []).slice(0, 3).map(e => String(e).slice(0, 160)),
        perguntas: (o.perguntas || []).slice(0, 3).map(e => String(e).slice(0, 200)),
        em: (new Date).toISOString()
    };
}

function cpResultadoHTML(e, a, o) {
    const t = e => String(null == e ? "" : e).replace(/[&<>"']/g, e => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[e])), r = a && CP_REC[a.recomendacao];
    return `<div class="cp-res">${a ? `<div class="cp-rec cp-${r[0]}"><b>${r[1]}</b><span>Nota da IA: ${a.nota} de 100</span></div><p class="cp-rs">${t(a.resumo)}</p>` : ""}\n    <div class="cp-bars">${Object.entries(e.comp).map(([e, a]) => `<div class="cp-bar"><span>${CP_COMP[e]}</span><i><b style="width:${a}%"></b></i><em>${a}</em></div>`).join("")}</div>\n    <p class="cp-conf">Coerência das respostas: <b>${{
        boa: "boa",
        media: "média",
        baixa: "baixa"
    }[e.coerencia]}</b>${"baixo" !== e.idealizado ? ` · respostas ${"alto" === e.idealizado ? "muito " : ""}idealizadas` : ""} · ${e.respondidas} de ${e.total} respondidas</p>\n    ${a && a.fortes.length ? `<div class="cp-l"><b>Pontos fortes</b><ul>${a.fortes.map(e => `<li>${t(e)}</li>`).join("")}</ul></div>` : ""}${a && a.atencao.length ? `<div class="cp-l"><b>Pontos de atenção</b><ul>${a.atencao.map(e => `<li>${t(e)}</li>`).join("")}</ul></div>` : ""}\n    ${a && a.perguntas.length ? `<div class="cp-l"><b>${"colab" === o ? "Para conversar no feedback" : "Para checar na entrevista"}</b><ul>${a.perguntas.map(e => `<li>${t(e)}</li>`).join("")}</ul></div>` : ""}\n    <p class="cp-av">Apoio à decisão: não é teste psicológico e não substitui ${"colab" === o ? "a conversa com a pessoa" : "a entrevista"}. Não use como único motivo para ${"colab" === o ? "desligar ou promover" : "reprovar"} alguém.</p></div>`;
}

function cpResponder({titulo: e, intro: a, chave: o, salvar: t, aoFim: r}) {
    const n = cpPerguntas(), s = Math.ceil(n.length / 6);
    let i = 0, c = {};
    try {
        c = JSON.parse(localStorage.getItem(o) || "{}");
    } catch (e) {
        self.__eng && __eng(e);
    }
    const p = document.createElement("div");
    p.className = "cp-ov", p.setAttribute("role", "dialog"), p.setAttribute("aria-modal", "true"), 
    p.setAttribute("aria-label", e), document.body.appendChild(p);
    const d = e => String(null == e ? "" : e).replace(/[&<>"']/g, e => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[e])), l = () => {
        const u = n.slice(6 * i, 6 * i + 6), m = n.filter(e => null != c[e.id] && "" !== c[e.id]).length;
        p.innerHTML = `<div class="cp-box"><header><b>${d(e)}</b><button type="button" class="cp-x" aria-label="Fechar e continuar depois">×</button></header><div class="cp-pr" aria-hidden="true"><i style="width:${Math.round(m / n.length * 100)}%"></i></div><p class="cp-pi">Parte ${i + 1} de ${s} · ${m} de ${n.length} respondidas</p>\n      ${0 === i ? `<p class="cp-in">${d(a)}</p>` : ""}\n      ${u.map(e => `<fieldset class="cp-q" data-q="${e.id}"><legend>${d(e.t)}</legend>${"sit" === e.tipo ? e.op.map((a, o) => `<label><input type="radio" name="${e.id}" value="${o}" ${String(c[e.id]) === String(o) ? "checked" : ""}> ${d(a)}</label>`).join("") : "lik" === e.tipo ? `<div class="cp-lk">${[ 1, 2, 3, 4, 5 ].map(a => `<label><input type="radio" name="${e.id}" value="${a}" ${+c[e.id] === a ? "checked" : ""}><span>${a}</span></label>`).join("")}</div><div class="cp-lkl"><span>Discordo totalmente</span><span>Concordo totalmente</span></div>` : `<textarea name="${e.id}" rows="3" maxlength="900" placeholder="Escreva com suas palavras">${d(c[e.id] || "")}</textarea>`}</fieldset>`).join("")}\n      <footer>${i ? '<button type="button" class="cp-b sec" data-cp="ant">Voltar</button>' : "<span></span>"}<button type="button" class="cp-b" data-cp="${i + 1 < s ? "prox" : "fim"}">${i + 1 < s ? "Continuar" : "Enviar respostas"}</button></footer></div>`, 
        p.querySelectorAll("input,textarea").forEach(e => e.addEventListener("TEXTAREA" === e.tagName ? "input" : "change", () => {
            c[e.name] = (e.tagName, e.value), (() => {
                try {
                    localStorage.setItem(o, JSON.stringify(c));
                } catch (e) {
                    self.__eng && __eng(e);
                }
            })();
        })), p.querySelector(".cp-x").onclick = () => p.remove();
        const g = p.querySelector('[data-cp="ant"]');
        g && (g.onclick = () => {
            i--, l(), p.scrollTop = 0;
        }), p.querySelector('[data-cp="prox"],[data-cp="fim"]').onclick = async e => {
            const a = u.filter(e => "aberta" !== e.tipo && (null == c[e.id] || "" === c[e.id]));
            if (a.length) {
                const e = p.querySelector(`[data-q="${a[0].id}"]`);
                return e.classList.add("cp-falta"), void e.scrollIntoView({
                    block: "center"
                });
            }
            if ("prox" === e.currentTarget.dataset.cp) return i++, l(), void (p.scrollTop = 0);
            e.currentTarget.disabled = !0, e.currentTarget.textContent = "Enviando…";
            try {
                await t(c);
                try {
                    localStorage.removeItem(o);
                } catch (e) {
                    self.__eng && __eng(e);
                }
                p.innerHTML = '<div class="cp-box cp-ok"><b>Respostas enviadas. Obrigado!</b><p>Não existe resposta certa ou errada: o objetivo é conhecer o seu jeito de trabalhar.</p><button type="button" class="cp-b">Fechar</button></div>', 
                p.querySelector(".cp-b").onclick = () => {
                    p.remove(), r && r();
                };
            } catch (a) {
                e.currentTarget.disabled = !1, e.currentTarget.textContent = "Enviar respostas", 
                alert("Não foi possível enviar agora. Confira a internet e tente de novo.");
            }
        };
    };
    l();
}

!function() {
    const e = document.createElement("style");
    e.textContent = "\n  .cp-ov{position:fixed;inset:0;z-index:10050;background:rgba(6,16,46,.6);overflow:auto;padding:16px}.cp-box{max-width:640px;margin:0 auto;background:var(--card,#fff);color:var(--tx,var(--ink,#0b1530));border-radius:16px;padding:16px 18px;display:grid;gap:12px}\n  .cp-box header{display:flex;justify-content:space-between;align-items:center;gap:10px}.cp-box header b{font-size:18px}.cp-x{border:0;background:none;font-size:26px;cursor:pointer;color:inherit;line-height:1}\n  .cp-pr{height:8px;border-radius:99px;background:rgba(127,127,127,.2);overflow:hidden}.cp-pr i{display:block;height:100%;background:linear-gradient(90deg,#1f5eff,#f26a1b)}.cp-pi,.cp-in{margin:0;font-size:13px;opacity:.75}.cp-in{opacity:.9;font-size:14px}\n  .cp-q{border:1px solid rgba(127,127,127,.3);border-radius:12px;padding:10px 12px;margin:0;display:grid;gap:6px}.cp-q legend{font-weight:600;padding:0 4px;font-size:15px}.cp-q>label{display:flex;gap:8px;align-items:flex-start;cursor:pointer;font-size:14px;line-height:1.4}.cp-q.cp-falta{border-color:#c62d46;box-shadow:0 0 0 2px rgba(198,45,70,.2)}\n  .cp-lk{display:flex;gap:6px}.cp-lk label{flex:1;cursor:pointer}.cp-lk input{position:absolute;opacity:0}.cp-lk span{display:grid;place-items:center;height:40px;border-radius:10px;border:1px solid rgba(127,127,127,.35);font-weight:700}.cp-lk input:checked+span{background:#1f5eff;color:#fff;border-color:#1f5eff}.cp-lk input:focus-visible+span{outline:2px solid #1f5eff}\n  .cp-lkl{display:flex;justify-content:space-between;font-size:11px;opacity:.65}.cp-q textarea{width:100%;font:inherit;border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:8px;background:transparent;color:inherit;box-sizing:border-box}\n  .cp-box footer{display:flex;justify-content:space-between;gap:8px}.cp-b{border:0;border-radius:10px;padding:11px 18px;background:#1f5eff;color:#fff;font:inherit;font-weight:700;cursor:pointer}.cp-b.sec{background:transparent;color:inherit;border:1px solid rgba(127,127,127,.4)}.cp-b:disabled{opacity:.5}\n  .cp-ok{text-align:center;padding:30px 18px}.cp-ok b{font-size:20px}\n  .cp-res{display:grid;gap:10px}.cp-rec{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;padding:10px 12px;border-radius:12px}.cp-rec b{font-size:17px}.cp-rec span{font-size:13px;opacity:.8}.cp-ok.cp-rec,.cp-rec.cp-ok{background:rgba(22,163,74,.12);color:#15803d}.cp-rec.cp-warn{background:rgba(217,119,6,.13);color:#b45309}.cp-rec.cp-bad{background:rgba(198,45,70,.12);color:#b91c3c}\n  .cp-rs{margin:0;line-height:1.5}.cp-bars{display:grid;gap:5px}.cp-bar{display:grid;grid-template-columns:minmax(120px,190px) 1fr 34px;gap:8px;align-items:center;font-size:13px}.cp-bar i{height:8px;border-radius:99px;background:rgba(127,127,127,.2);overflow:hidden}.cp-bar i b{display:block;height:100%;background:#1f5eff}.cp-bar em{font-style:normal;text-align:right;font-weight:700}\n  .cp-conf,.cp-av{margin:0;font-size:12px;opacity:.75}.cp-l ul{margin:4px 0 0;padding-left:18px}.cp-l li{margin:2px 0;font-size:14px}", 
    document.head.appendChild(e);
}();
