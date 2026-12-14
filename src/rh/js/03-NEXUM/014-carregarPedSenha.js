async function carregarPedSenha() {
    if (S.tenant) try {
        S.pedSenha = FB_ON ? (await FB.db.collection("pedidosSenha").where("tid", "==", String(S.tenant.id).toLowerCase()).get()).docs.map(a => ({
            id: a.id,
            ...a.data()
        })) : Store.get(String(S.tenant.id).toLowerCase(), "pedidosSenha", []);
    } catch (a) {
        S.pedSenha = S.pedSenha || [];
    }
}

async function apagarPedSenha(a) {
    FB_ON ? await FB.db.collection("pedidosSenha").doc(a).delete() : Store.set(String(S.tenant.id).toLowerCase(), "pedidosSenha", Store.get(String(S.tenant.id).toLowerCase(), "pedidosSenha", []).filter(e => e.id !== a)), 
    S.pedSenha = (S.pedSenha || []).filter(e => e.id !== a);
}

async function painelPedSenha(a) {
    await carregarPedSenha();
    const e = S.pedSenha || [];
    if (!e.length || !can("admin", "rh") || $("#ps-ped", a)) return;
    const o = a => S.data.colab.find(e => (e.cpf || "").replace(/\D/g, "") === a.cpf);
    a.insertAdjacentHTML("afterbegin", `<section class="panel" id="ps-ped" style="border-color:var(--warn)"><h2>Pedidos de nova senha (${e.length})</h2><p class="hint" style="margin-top:0">O funcionário criou a senha no portal. Ao aprovar, o acesso passa a usar essa senha e o pedido é apagado.</p>\n    <ul class="list">${e.map(a => {
        const e = o(a);
        return `<li><div class="t"><div><b>${e ? esc(e.nome) : "CPF não cadastrado"}</b> · CPF ${esc(a.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4"))}</div><div>Pedido em ${fdtR(a.em)}</div></div>${e && "desligado" !== e.status ? `<button class="btn sm" data-psa="${a.id}">Aprovar</button>` : ""}<button class="btn ghost sm" data-psr="${a.id}">Recusar</button></li>`;
    }).join("")}</ul></section>`), $$("[data-psa]", a).forEach(t => t.onclick = async () => {
        const s = e.find(a => a.id === t.dataset.psa), i = o(s);
        t.disabled = !0, await gerarAcesso(i, null, s.senha), await apagarPedSenha(s.id), 
        audit(`Aprovou o pedido de nova senha de ${i.nome}`);
        const n = $("#ps-ped", a);
        n && n.remove(), painelPedSenha(a);
    }), $$("[data-psr]", a).forEach(e => e.onclick = () => confirmar("Recusar este pedido de nova senha?", async () => {
        await apagarPedSenha(e.dataset.psr), audit("Recusou um pedido de nova senha do portal");
        const o = $("#ps-ped", a);
        o && o.remove(), painelPedSenha(a);
    }, "Recusar", !0));
}

function arqHtml(a) {
    return a && a.data ? /^image\//.test(a.tipo || "") ? `<a href="${a.data}" target="_blank" rel="noopener" download="${esc(a.nome || "foto.jpg")}" style="display:block;margin-top:6px"><img src="${a.data}" alt="${esc(a.nome || "Foto")}" style="max-width:220px;max-height:220px;border-radius:8px;display:block"></a>` : `<a href="${a.data}" download="${esc(a.nome || "arquivo")}" style="display:inline-block;margin-top:6px;font-weight:600;color:inherit;text-decoration:underline">Anexo: ${esc(a.nome || "arquivo")}</a>` : "";
}

function lerAnexoChat(a) {
    return new Promise((e, o) => {
        if (/^image\//.test(a.type)) {
            const t = new FileReader;
            return t.onload = () => {
                const s = new Image;
                s.onload = () => {
                    const o = Math.min(1, 1280 / Math.max(s.width, s.height)), t = document.createElement("canvas");
                    t.width = Math.round(s.width * o), t.height = Math.round(s.height * o), t.getContext("2d").drawImage(s, 0, 0, t.width, t.height), 
                    e({
                        nome: a.name.replace(/\.\w+$/, "") + ".jpg",
                        tipo: "image/jpeg",
                        data: t.toDataURL("image/jpeg", .72)
                    });
                }, s.onerror = () => o(new Error("Não foi possível ler a foto.")), s.src = t.result;
            }, void t.readAsDataURL(a);
        }
        if (a.size > 665600) return o(new Error("O arquivo precisa ter até 650 KB. Para fotos, não há limite: elas são reduzidas automaticamente."));
        const t = new FileReader;
        t.onload = () => e({
            nome: a.name,
            tipo: a.type || "application/octet-stream",
            data: t.result
        }), t.onerror = () => o(new Error("Não foi possível ler o arquivo.")), t.readAsDataURL(a);
    });
}

function confPag(a) {
    const e = S.data.assin.some(e => "pagamento" === e.tipo && e.colabId === a.colabId && e.ref === a.comp), o = S.data.solic.find(e => "divergencia_pag" === e.tipo && e.colabId === a.colabId && (e.dados || {}).comp === a.comp);
    return o ? ` · <b style="color:var(--bad)">divergência${"pendente" === o.status ? " (responder em Solicitações)" : " respondida"}</b>` : e ? ' · <span style="color:var(--ok)">conferido</span>' : "";
}

setInterval(() => {
    S.tenant && carregarPedSenha();
}, 6e4), setTimeout(() => {
    S.tenant && carregarPedSenha();
}, 3e3);

const normBusca = a => String(a || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function btnAtestChat(a) {
    if ("colab" !== a.de || !a.arq) return "";
    if (a.atestSolic) {
        const e = S.data.solic.find(e => e.id === a.atestSolic);
        return `<div style="margin-top:6px"><span class="pill ${e && "aprovada" === e.status ? "ok" : "warn"}">${e && "aprovada" === e.status ? "Registrado como atestado" : e && "recusada" === e.status ? "Atestado recusado" : "Atestado aguardando aprovação"}</span></div>`;
    }
    return podeEditar() ? `<div style="margin-top:6px"><button class="btn sec sm" data-atc="${a.id}">Registrar como atestado</button></div>` : "";
}

function atestadoDoChat(a) {
    const e = S.data.chat.find(e => e.id === a);
    if (!e) return;
    const o = colabById(e.colabId) || {};
    modal(`Registrar atestado · ${esc(o.nome || "")}`, `${/^image\//.test(e.arq.tipo) ? `<img src="${e.arq.data}" alt="Atestado" style="width:100%;max-height:260px;object-fit:contain;border-radius:8px;margin-bottom:10px;background:#f4f4f6">` : `<p><a href="${e.arq.data}" download="${esc(e.arq.nome)}">Abrir ${esc(e.arq.nome)}</a></p>`}\n    <div class="grid"><div class="fld"><label for="at-d">Data de início</label><input class="inp" type="date" id="at-d" value="${e.em.slice(0, 10)}"></div><div class="fld"><label for="at-n">Dias de afastamento</label><input class="inp" type="number" min="1" max="15" id="at-n" value="1"></div>\n    <div class="fld full"><label for="at-o">Observação (opcional)</label><input class="inp" id="at-o" placeholder="Ex.: consulta médica, CID informado pelo médico"></div></div><p class="hint">Afastamento de mais de 15 dias segue para o INSS: registre em Afastamentos e licenças.</p>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="at-ok">Continuar para aprovar</button>',
        onMount: a => $("#at-ok", a).onclick = () => {
            const t = $("#at-d", a).value, s = Math.max(1, Math.min(15, parseInt($("#at-n", a).value) || 1));
            if (!t) return toast("Informe a data.", !0);
            const i = {
                id: uid(),
                colabId: e.colabId,
                tipo: "atestado",
                dados: {
                    data: t,
                    dias: s,
                    obs: $("#at-o", a).value.trim() || "Enviado pelo chat",
                    anexo: {
                        nome: e.arq.nome,
                        tipo: e.arq.tipo,
                        data: e.arq.data
                    }
                },
                status: "pendente",
                criadoEm: (new Date).toISOString(),
                origem: "chat"
            };
            S.data.solic.push(i), e.atestSolic = i.id, save("solic"), save("chat"), audit(`Transformou um anexo do chat em atestado de ${o.nome}`), 
            closeModal(), decidirSolic(i, () => go("chat"));
        }
    });
}

const RESP_PADRAO = [ "Olá, {nome}! Seu holerite já está no portal, em Holerites.", "Oi, {nome}! Envie o atestado pelo portal, em Atestados e ocorrências > Enviar atestado, para ele abonar a falta.", "Recebemos, {nome}. Vamos verificar e respondemos ainda hoje.", "{nome}, há documentos esperando a sua assinatura no portal. Toque em Aceito para assinar.", "Seu pedido foi aprovado, {nome}." ], respostasProntas = () => S.data.config.respostas && S.data.config.respostas.length ? S.data.config.respostas : RESP_PADRAO;

function modalRespostas(a, e) {
    const o = t => {
        const s = respostasProntas();
        $("#rp-l", t).innerHTML = s.map((a, e) => `<li><button class="btn ghost sm" data-rpu="${e}" style="flex:1;text-align:left;white-space:normal;justify-content:flex-start">${esc(a)}</button><button class="btn ghost sm" data-rpx="${e}" aria-label="Apagar esta resposta" title="Apagar" style="color:var(--bad)">×</button></li>`).join(""), 
        $$("[data-rpu]", t).forEach(o => o.onclick = () => {
            const t = colabById(a) || {};
            e.value = s[+o.dataset.rpu].replace(/\{nome\}/g, String(t.nome || "").split(" ")[0]), 
            closeModal(), e.focus();
        }), $$("[data-rpx]", t).forEach(a => a.onclick = () => {
            S.data.config.respostas = s.filter((e, o) => o !== +a.dataset.rpx), save("config"), 
            o(t);
        });
    };
    modal("Respostas prontas", '<ul class="list" id="rp-l"></ul><div class="row" style="flex-wrap:nowrap;margin-top:10px"><input class="inp" id="rp-n" placeholder="Nova resposta (use {nome} para o primeiro nome)" maxlength="400"><button class="btn sec" id="rp-a">Salvar</button></div>', {
        onMount: a => {
            o(a), $("#rp-a", a).onclick = () => {
                const e = $("#rp-n", a).value.trim();
                e && (S.data.config.respostas = [ ...respostasProntas(), e ], save("config"), $("#rp-n", a).value = "", 
                o(a));
            };
        }
    });
}

function lembretesAssinatura() {
    if (!(S.tenant && S.data && S.data.colab && podeEditar() && !1 !== S.data.config.lembretes)) return;
    const a = Date.now(), e = 2592e5, o = {};
    let t = !1;
    const s = o => !o.lembreteEm || a - Date.parse(o.lembreteEm) >= e;
    S.data.docs.filter(o => "pendente" === o.status && !1 !== o.requer && o.enviadoEm && a - Date.parse(o.enviadoEm) >= e && (o.lembretes || 0) < 3 && s(o)).forEach(a => {
        (o[a.colabId] = o[a.colabId] || []).push([ "d", a, a.titulo ]);
    }), S.data.holerites.forEach(i => {
        if (!i.publicadoEm) return i.publicadoEm = (new Date).toISOString(), void (t = !0);
        !S.data.assin.some(a => "holerite" === a.tipo && a.colabId === i.colabId && a.ref === i.comp && (a.versao || 1) === (i.versao || 1)) && a - Date.parse(i.publicadoEm) >= e && (i.lembretes || 0) < 3 && s(i) && (o[i.colabId] = o[i.colabId] || []).push([ "h", i, `holerite de ${mesNome(i.comp)}` ]);
    }), Object.entries(o).forEach(([a, e]) => {
        const o = colabById(a);
        o && "desligado" !== o.status && o.portal && o.portal.ativo && (S.data.chat.push({
            id: uid(),
            colabId: a,
            de: "rh",
            texto: `Olá, ${o.nome.split(" ")[0]}! Lembrete: ${1 === e.length ? "falta assinar" : "faltam assinar"} no portal: ${e.map(a => a[2]).join("; ")}. Toque em Aceito em cada um. Se não concordar, use Recuso e explique.`,
            em: (new Date).toISOString(),
            por: "Lembrete automático",
            lido: !1
        }), e.forEach(([a, e]) => {
            e.lembreteEm = (new Date).toISOString(), e.lembretes = (e.lembretes || 0) + 1;
        }), t = !0, audit(`Lembrete automático de assinatura enviado a ${o.nome} (${e.length} item(ns))`));
    }), t && (save("docs"), save("holerites"), save("chat"));
}

function contextoColabIA(a) {
    const e = escalaDe(a, S.data.config), o = statusFerias(a), t = extratoBH(a.id, S.data.ponto, S.data.bh, a, S.data.config).saldo, s = [ 1, 2, 3 ].map(e => {
        const o = addD(hoje(), e), t = turnoDia(a, o, S.data.config);
        return `${fd(iso(o))}: ${t ? t.ent + "-" + t.sai : "folga"}`;
    }).join("; ");
    return `Funcionário: ${a.nome}; cargo: ${a.cargo || "-"}; admissão: ${fd(a.admissao)}; escala: ${resumoEscala(e)}; próximos dias: ${s}; saldo do banco de horas: ${hm(t)}; férias: ${o.saldo ? o.saldo + " dias de saldo" : "sem saldo"}${o.limite ? ", conceder até " + fd(iso(o.limite)) : ""}.`;
}

async function sugerirRespostaIA(a, e, o) {
    const t = colabById(a);
    if (!t) return;
    if (!iaChave()) return toast("Configure a IA em Configurações > Integrações para usar este recurso.", !0);
    const s = S.data.chat.filter(e => e.colabId === a).sort((a, e) => a.em.localeCompare(e.em)).slice(-12).map(a => ({
        role: "colab" === a.de ? "user" : "assistant",
        content: a.texto
    })), i = textoRegimento().slice(0, 3500), n = (S.data.config.empresa || {}).nome || S.tenant.nome;
    o.disabled = !0;
    const r = o.textContent;
    o.textContent = "Pensando…";
    try {
        e.value = (await perguntarIA(s, `Você ajuda o RH da empresa ${n} a responder funcionários pelo chat. Escreva a próxima resposta do RH, em português simples, cordial e curto (até 5 frases), tratando o funcionário pelo primeiro nome. Use só os dados abaixo, o regimento e a legislação trabalhista brasileira. Não invente valores, datas ou promessas; se faltar informação, diga que o RH vai verificar. Não use markdown.\n\n${contextoColabIA(t)}\n\nRegimento interno (trecho):\n${i}`)).trim(), 
        e.focus();
    } catch (a) {
        toast("SEM_CHAVE" === a.message ? "Configure a IA em Configurações > Integrações." : a.message, !0);
    }
    o.disabled = !1, o.textContent = r;
}

document.addEventListener("click", a => {
    const e = a.target.closest && a.target.closest("[data-atc]");
    e && atestadoDoChat(e.dataset.atc);
}), setTimeout(() => {
    try {
        lembretesAssinatura();
    } catch (a) {}
}, 8e3), setInterval(() => {
    try {
        lembretesAssinatura();
    } catch (a) {}
}, 36e5);

const ALINEAS = {
    a: "ato de improbidade",
    b: "mau procedimento",
    e: "desídia no desempenho das funções",
    h: "ato de indisciplina ou de insubordinação",
    j: "ato lesivo da honra ou da boa fama praticado no serviço"
}, MOTIVOS_DISC = {
    atraso: {
        t: "Atraso sem justificativa",
        a: "e",
        norma: "o horário de trabalho previsto no contrato, na escala e no regimento interno",
        txt: "chegou atrasado(a) ao trabalho sem apresentar justificativa válida"
    },
    falta: {
        t: "Falta injustificada",
        a: "e",
        norma: "o dever de assiduidade previsto no contrato e no regimento interno",
        txt: "deixou de comparecer ao trabalho sem comunicação prévia e sem apresentar justificativa legal ou atestado"
    },
    celular: {
        t: "Uso indevido do celular pessoal",
        a: "h",
        norma: "a norma interna sobre o uso do celular durante o expediente",
        txt: "utilizou o celular pessoal para fins particulares durante o atendimento, mesmo ciente da proibição"
    },
    norma: {
        t: "Descumprimento de norma interna",
        a: "h",
        norma: "o regimento interno da empresa, do qual tinha ciência",
        txt: "descumpriu norma interna da empresa da qual tinha ciência"
    },
    insubordinacao: {
        t: "Insubordinação",
        a: "h",
        norma: "o dever de obediência às ordens legítimas do empregador",
        txt: "recusou-se a cumprir ordem direta e legítima de seu superior hierárquico, relacionada às suas atribuições"
    },
    atendimento: {
        t: "Atendimento inadequado ao cliente",
        a: "b",
        norma: "as regras de atendimento ao cliente do regimento interno",
        txt: "tratou cliente de forma inadequada e desrespeitosa durante o atendimento"
    },
    conduta: {
        t: "Conduta inadequada com colega",
        a: "b",
        norma: "as regras de conduta e convivência do regimento interno",
        txt: "teve comportamento desrespeitoso com colega de trabalho"
    },
    uniforme: {
        t: "Sem uniforme ou EPI",
        a: "h",
        norma: "a obrigação de uso do uniforme e dos equipamentos de proteção",
        txt: "apresentou-se ao trabalho sem o uniforme ou sem o equipamento de proteção exigido"
    },
    posto: {
        t: "Saída do posto sem autorização",
        a: "e",
        norma: "o dever de permanência no posto durante o expediente",
        txt: "ausentou-se do posto de trabalho durante o expediente sem autorização da gerência"
    },
    caixa: {
        t: "Divergência no caixa",
        a: "e",
        norma: "as regras de controle de caixa e valores",
        txt: "apresentou divergência no fechamento do caixa sob sua responsabilidade, sem justificativa"
    },
    ponto: {
        t: "Irregularidade no registro de ponto",
        a: "h",
        norma: "as regras de registro de jornada do regimento interno",
        txt: "deixou de registrar corretamente o ponto, em desacordo com as regras de registro de jornada"
    },
    outro: {
        t: "Outro motivo",
        a: "",
        norma: "as normas internas da empresa",
        txt: "praticou a conduta descrita a seguir"
    }
}, historicoDisc = (a, e) => S.data.ocorr.filter(o => o.colabId === a && [ "advertencia", "suspensao" ].includes(o.tipo) && o.id !== e).sort((a, e) => a.data.localeCompare(e.data));

function sugestaoPena(a) {
    const e = historicoDisc(a).filter(a => diffD(pd(a.data), hoje()) <= 365), o = e.filter(a => "advertencia" === a.tipo).length, t = e.filter(a => "suspensao" === a.tipo).length;
    return e.length ? t ? `Já houve ${t} suspensão(ões) nos últimos 12 meses. Avalie uma suspensão mais longa. A dispensa por justa causa exige falta grave e análise cuidadosa.` : o >= 2 ? `${o} advertências nos últimos 12 meses: a gradação indica suspensão, em geral de 1 a 3 dias.` : "1 advertência nos últimos 12 meses: cabe nova advertência ou uma suspensão curta, conforme a gravidade." : "Sem medidas nos últimos 12 meses: em geral, cabe orientação verbal ou advertência escrita.";
}

function textoFatos(a, e) {
    const o = MOTIVOS_DISC[e.motivo] || MOTIVOS_DISC.outro, t = historicoDisc(a.id);
    let s = `Em ${fd(e.data)}${e.hora ? `, por volta das ${e.hora}` : ""}${e.local ? `, em ${e.local}` : ""}, o(a) colaborador(a) ${a.nome}${a.cargo ? `, ${a.cargo}` : ""}, ${o.txt}${"outro" === e.motivo ? ":" : "."}`;
    return e.detalhes && (s += ` ${e.detalhes.trim().replace(/^./, a => a.toUpperCase()).replace(/([^.!?])$/, "$1.")}`), 
    e.testemunhas && (s += ` O fato foi presenciado por ${e.testemunhas}.`), t.length && (s += ` Registra-se que o(a) colaborador(a) já recebeu ${t.length} medida(s) disciplinar(es) anterior(es): ${t.map(a => `${TIPOS_OCORR[a.tipo].toLowerCase()} em ${fd(a.data)}`).join("; ")}.`), 
    s + ` A conduta contraria ${o.norma}${o.a ? ` e caracteriza, em tese, ${ALINEAS[o.a]} (CLT, art. 482, alínea "${o.a}")` : ""}.`;
}

function formDisc(a, e) {
    const o = $("#o-disc", a);
    if (!o) return;
    if (![ "advertencia", "suspensao" ].includes(e)) return void (o.innerHTML = "");
    const t = iso(addD(hoje(), 1));
    o.innerHTML = `<div class="fld"><label for="o-mo">Motivo</label><select class="inp" id="o-mo">${opts(Object.entries(MOTIVOS_DISC).map(([a, e]) => [ a, e.t ]), "atraso")}</select></div>\n    <div class="fld"><label for="o-h">Horário (opcional)</label><input class="inp" type="time" id="o-h"></div>\n    <div class="fld"><label for="o-l">Local (opcional)</label><input class="inp" id="o-l" placeholder="Ex.: loja do Centro"></div>\n    <div class="fld"><label for="o-te">Quem presenciou (opcional)</label><input class="inp" id="o-te" placeholder="Nome das testemunhas"></div>\n    ${"suspensao" === e ? `<div class="fld"><label for="o-ini">Início da suspensão</label><input class="inp" type="date" id="o-ini" value="${t}" min="${iso(hoje())}"></div>` : ""}\n    <div class="fld full"><label for="o-det">O que aconteceu (detalhes)</label><textarea class="inp" id="o-det" style="min-height:70px" placeholder="Ex.: chegou às 08:40, quarenta minutos após o horário, sem avisar a gerência"></textarea></div>\n    <div class="fld full"><div class="row"><button type="button" class="btn sec sm" id="o-gen">Gerar descrição dos fatos</button>${iaChave() ? '<button type="button" class="btn ghost sm" id="o-ia">Revisar texto com IA</button>' : ""}</div><p class="hint" id="o-sug" style="margin:8px 0 0"></p></div>`;
    const s = () => {
        const o = $("#o-c", a).value, t = colabById(o), s = $("#o-d", a).value, i = [ sugestaoPena(o) ];
        if (s && diffD(pd(s), hoje()) > 30 && i.push("Atenção: o fato tem mais de 30 dias. A punição deve ser imediata ao conhecimento do fato; a demora pode ser entendida como perdão tácito."), 
        historicoDisc(o).some(e => e.data === s && e.motivo === $("#o-mo", a).value) && i.push("Já existe medida para este motivo nesta data. O mesmo fato não pode ser punido duas vezes."), 
        "suspensao" === e && t) {
            const e = parseInt($("#o-n", a).value) || 0, o = $("#o-ini", a).value;
            e > 0 && o && i.push(`Retorno em ${fd(iso(addD(pd(o), e)))}. Desconto estimado: ${brl(r2(num(t.salario) / 30 * e))}, além do reflexo no descanso semanal remunerado.`);
        }
        $("#o-sug", a).textContent = i.join(" ");
    };
    [ "#o-mo", "#o-c", "#o-d", "#o-n", "#o-ini" ].forEach(e => {
        const o = $(e, a);
        o && o.addEventListener("change", s);
    }), s(), $("#o-gen", a).onclick = () => {
        const e = colabById($("#o-c", a).value);
        e && ($("#o-x", a).value = textoFatos(e, {
            motivo: $("#o-mo", a).value,
            data: $("#o-d", a).value,
            hora: $("#o-h", a).value,
            local: $("#o-l", a).value.trim(),
            testemunhas: $("#o-te", a).value.trim(),
            detalhes: $("#o-det", a).value.trim()
        }));
    };
    const i = $("#o-ia", a);
    i && (i.onclick = async () => {
        const e = $("#o-x", a);
        if (!e.value.trim()) return toast("Gere ou escreva a descrição primeiro.", !0);
        i.disabled = !0, i.textContent = "Revisando…";
        try {
            e.value = (await perguntarIA([ {
                role: "user",
                content: e.value
            } ], "Você revisa descrições de fatos para advertências e suspensões trabalhistas no Brasil. Reescreva o texto em português formal, objetivo e impessoal, em terceira pessoa, sem adjetivos ofensivos, sem opiniões e SEM acrescentar fatos, datas, nomes ou artigos de lei que não estejam no texto. Mantenha as referências legais já existentes. Responda só com o texto final, em um parágrafo.")).trim();
        } catch (a) {
            toast("SEM_CHAVE" === a.message ? "Configure a IA em Configurações > Integrações." : a.message, !0);
        }
        i.disabled = !1, i.textContent = "Revisar texto com IA";
    });
}

const MODELOS = {
    experiencia: {
        t: "Contrato de trabalho por experiência",
        f: (a, e) => `<h2>Contrato de trabalho por prazo de experiência</h2>\n    <p><b>EMPREGADOR:</b> ${esc(e.nome)}, CNPJ ${esc(e.cnpj || "—")}, ${esc(e.endereco || "")} ${esc(e.cidade || "")}.</p>\n    <p><b>EMPREGADO(A):</b> ${esc(a.nome)}, CPF ${esc(a.cpf || "—")}, RG ${esc(a.rg || "—")}, PIS ${esc(a.pis || "—")}, residente em ${esc([ a.endereco, a.cidade ].filter(Boolean).join(", ") || "—")}.</p>\n    <p><b>1.</b> O(A) EMPREGADO(A) é admitido(a) para exercer a função de <b>${esc(a.cargo)}</b>${a.cbo ? ` (CBO ${esc(a.cbo)})` : ""}, mediante salário mensal de <b>${brl(a.salario)}</b>.</p>\n    <p><b>2.</b> O presente contrato vigora por experiência de 45 (quarenta e cinco) dias, de ${fd(a.admissao)} a ${fd(iso(addD(pd(a.admissao), 44)))}, podendo ser prorrogado uma única vez por igual período, não excedendo 90 dias (CLT, art. 445, parágrafo único).</p>\n    <p><b>3.</b> A jornada de trabalho será de até ${jornadaLegalH(dataRefContrato(a))} horas semanais, conforme escala definida pelo EMPREGADOR.</p>\n    <p><b>4.</b> Vencido o prazo sem manifestação das partes, o contrato passa a vigorar por prazo indeterminado. A rescisão antecipada observará os arts. 479 e 480 da CLT.</p>\n    <p><b>5.</b> O(A) EMPREGADO(A) declara ciência do tratamento de seus dados pessoais para fins do contrato de trabalho e obrigações legais, nos termos da Lei 13.709/2018 (LGPD).</p>\n    <p>${esc(e.cidade || "")}, ${fd(a.admissao)}.</p><div class="ass"><div>Empregador</div><div>Empregado(a)</div></div>\n    <p style="margin-top:40px"><b>Prorrogação:</b> fica prorrogado o presente contrato até ${fd(iso(addD(pd(a.admissao), 89)))}.</p><div class="ass"><div>Empregador</div><div>Empregado(a)</div></div>`
    },
    aviso: {
        t: "Aviso prévio do empregador",
        f: (a, e) => `<h2>Aviso prévio</h2>\n    <p>Ao(À) Sr(a). <b>${esc(a.nome)}</b>, ${esc(a.cargo)}, CPF ${esc(a.cpf || "—")}.</p>\n    <p>Comunicamos que, a partir desta data, V.Sa. está sendo pré-avisado(a) do término do contrato de trabalho mantido com ${esc(e.nome)}, iniciado em ${fd(a.admissao)}.</p>\n    <p>Opção quanto à redução de jornada (CLT, art. 488): (  ) redução de 2 horas diárias  (  ) 7 dias corridos ao final do aviso.</p>\n    <p>${esc(e.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR")}.</p><div class="ass"><div>Empregador</div><div>Ciente do(a) colaborador(a)</div></div>`
    },
    declaracao: {
        t: "Declaração de vínculo empregatício",
        f: (a, e) => `<h2>Declaração</h2>\n    <p>Declaramos, para os devidos fins, que <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "—")}, ${"desligado" === a.status ? `trabalhou nesta empresa de ${fd(a.admissao)} a ${fd(a.desligamento)}` : `trabalha nesta empresa desde ${fd(a.admissao)}`}, exercendo a função de <b>${esc(a.cargo)}</b>${"desligado" !== a.status ? `, com salário mensal de ${brl(a.salario)}` : ""}.</p>\n    <p>${esc(e.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR")}.</p><div class="ass"><div>${esc(e.responsavel || e.nome)}<br>${esc(e.nome)}</div></div>`
    },
    lgpd: {
        t: "Termo de ciência LGPD",
        f: (a, e) => `<h2>Termo de ciência sobre tratamento de dados pessoais</h2>\n    <p>Eu, <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "—")}, declaro estar ciente de que ${esc(e.nome)} trata meus dados pessoais para execução do contrato de trabalho, cumprimento de obrigações legais e regulatórias (eSocial, FGTS, INSS, Receita Federal) e exercício regular de direitos, nos termos dos arts. 7º, II, V e VI da Lei 13.709/2018.</p>\n    <p>Os dados serão armazenados pelo prazo exigido pela legislação trabalhista e previdenciária. Posso solicitar acesso, correção e informações sobre o tratamento a qualquer momento junto ao RH.</p>\n    <p>${esc(e.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR")}.</p><div class="ass"><div>${esc(a.nome)}</div></div>`
    }
}, dataExt = a => `${a.cidade ? esc(a.cidade) + ", " : ""}${(new Date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
})}`, empNome = a => esc(a.nome || S.tenant && S.tenant.nome || "EMPREGADOR"), endColab = a => esc([ a.endereco, a.cidade ].filter(Boolean).join(", ") || "—");

function partesCLT(a, e, o = "EMPREGADO(A)") {
    return `<p><b>EMPREGADOR(A):</b> ${empNome(e)}, inscrito(a) no CNPJ sob o nº ${esc(e.cnpj || "—")}, com sede em ${esc([ e.endereco, e.cidade ].filter(Boolean).join(", ") || "—")}${e.responsavel ? `, neste ato representado(a) por ${esc(e.responsavel)}` : ""}.</p>\n    <p><b>${o}:</b> ${esc(a.nome)}, inscrito(a) no CPF sob o nº ${esc(a.cpf || "—")}, RG nº ${esc(a.rg || "—")}${a.pis ? `, PIS/NIT nº ${esc(a.pis)}` : ""}${a.nascimento ? `, nascido(a) em ${fd(a.nascimento)}` : ""}, residente e domiciliado(a) em ${endColab(a)}.</p>`;
}

const assinCLT = (a, e, o = "Empregado(a)", t = !0) => `<p style="margin-top:22px">${dataExt(e)}.</p><div class="ass"><div>${empNome(e)}<br><small>Empregador(a)</small></div><div>${esc(a.nome)}<br><small>${o}</small></div></div>${t ? '<div class="ass"><div>Testemunha 1<br><small>Nome e CPF</small></div><div>Testemunha 2<br><small>Nome e CPF</small></div></div>' : ""}`, clausulas = a => {
    let e = 0;
    return a.filter(Boolean).map(a => `<p><b>CLÁUSULA ${++e}ª.</b> ${a}</p>`).join("");
}, jornadaTxt = a => {
    const e = escalaDe(a, S.data.config);
    return `${esc(resumoEscala(e))}, totalizando ${hm(semanalMin(e))} semanais${"12x36" === e.tipo ? " em média" : ""}`;
}, CARGOS = [ {
    k: "vendedor",
    re: /vend|consultor|atendente/i,
    nome: "Vendedor(a) / Atendente",
    atrib: [ "atender e orientar clientes sobre produtos, planos, acessórios e serviços", "realizar vendas, orçamentos e cadastros no sistema, conferindo documentos e dados do cliente", "organizar e repor a exposição de produtos e manter o ponto de venda limpo e organizado", "informar corretamente preços, condições de pagamento, garantias e trocas, nos termos do Código de Defesa do Consumidor", "participar das metas e campanhas comerciais definidas pela empresa" ],
    extra: () => "Havendo remuneração por comissões, as regras de cálculo, as metas e os percentuais constarão de termo aditivo próprio, sendo devido o repouso semanal remunerado sobre as comissões (Lei 605/1949, art. 7º; Súmula 27 do TST), assegurado sempre o salário mínimo ou o piso da categoria."
}, {
    k: "caixa",
    re: /caixa|operador/i,
    nome: "Operador(a) de caixa",
    atrib: [ "receber pagamentos em dinheiro, cartão, PIX e demais meios aceitos, emitindo os comprovantes e documentos fiscais", "abrir e fechar o caixa, conferindo os valores com o responsável", "zelar pela guarda dos valores sob sua responsabilidade durante o expediente", "comunicar imediatamente à gerência qualquer diferença ou irregularidade" ],
    extra: () => "Eventual desconto por diferença de caixa somente ocorrerá em caso de dolo ou mediante prévia e expressa concordância do(a) EMPREGADO(A), nos limites do art. 462, § 1º, da CLT. Havendo gratificação de quebra de caixa, ela constará de termo próprio."
}, {
    k: "estoque",
    re: /estoqu|almox|repositor|log[ií]stic/i,
    nome: "Estoquista / Repositor(a)",
    atrib: [ "receber, conferir e registrar mercadorias e aparelhos, inclusive por número de série ou IMEI", "armazenar e organizar o estoque, zelando pela conservação dos produtos", "separar mercadorias para venda e transferência entre lojas", "participar de inventários e comunicar divergências" ]
}, {
    k: "gerente",
    re: /gerent|supervis|coorden|encarreg|l[ií]der/i,
    nome: "Gerente / Supervisor(a)",
    atrib: [ "coordenar a equipe da unidade, a escala de trabalho e a qualidade do atendimento", "acompanhar metas, indicadores e resultados da unidade", "zelar pelo cumprimento das normas internas, de segurança e do regimento", "representar a empresa perante clientes e fornecedores nos limites da delegação recebida" ],
    extra: () => "Caso o(a) EMPREGADO(A) exerça cargo de gestão com poderes de mando e receba gratificação de função não inferior a 40% (quarenta por cento) do salário efetivo, aplicar-se-á o art. 62, II e parágrafo único, da CLT, conforme termo aditivo próprio. Sem esses requisitos, a jornada será controlada normalmente."
}, {
    k: "tecnico",
    re: /t[eé]cnic|assist[eê]ncia|manuten|reparo/i,
    nome: "Técnico(a) de manutenção",
    atrib: [ "diagnosticar, reparar e testar aparelhos eletrônicos e celulares, registrando os serviços no sistema", "preencher a ordem de serviço com o estado do aparelho na entrada e na saída", "zelar pela guarda dos aparelhos de clientes, das peças e das ferramentas", "orientar o cliente sobre o serviço realizado e a garantia" ],
    extra: () => 'O(A) EMPREGADO(A) deverá preservar a privacidade dos dados contidos nos aparelhos de clientes, sendo vedado acessar, copiar ou divulgar fotos, mensagens, contas ou quaisquer informações pessoais, sob pena de falta grave (CLT, art. 482, "g") e de responsabilização nos termos da Lei 13.709/2018.'
}, {
    k: "financeiro",
    re: /financ|cr[eé]dito|cobran|analista|faturament/i,
    nome: "Analista financeiro(a) / de crédito",
    atrib: [ "analisar propostas de crédito e financiamento conforme a política da empresa e dos parceiros", "conferir documentos e informações cadastrais de clientes", "acompanhar recebimentos, cobranças e conciliações", "emitir os relatórios financeiros solicitados pela gestão" ],
    extra: () => "O(A) EMPREGADO(A) terá acesso a dados financeiros e cadastrais de clientes e se obriga a utilizá-los exclusivamente para as finalidades do trabalho, observando a Lei 13.709/2018 (LGPD) e o dever de sigilo."
}, {
    k: "admin",
    re: /administr|assistente|auxiliar|recep|\brh\b|recursos humanos|secret/i,
    nome: "Auxiliar administrativo(a)",
    atrib: [ "executar rotinas administrativas, de arquivo e de atendimento", "lançar e conferir informações nos sistemas da empresa", "apoiar as áreas de pessoal, financeiro e compras", "atender clientes e fornecedores por telefone, mensagens, e-mail e presencialmente" ]
}, {
    k: "limpeza",
    re: /limpez|servi[cç]os gerais|zelador|copeir|faxin/i,
    nome: "Auxiliar de serviços gerais",
    atrib: [ "executar a limpeza e a conservação das instalações", "repor materiais de higiene e copa", "zelar pelos equipamentos e produtos de limpeza, usando os EPIs fornecidos" ]
}, {
    k: "entregador",
    re: /entreg|motoboy|motoqu|motorista|courier/i,
    nome: "Entregador(a) / Motorista",
    atrib: [ "realizar entregas e coletas de mercadorias e documentos", "conferir mercadorias e comprovantes de entrega", "zelar pelo veículo e pelos itens transportados, cumprindo a legislação de trânsito" ],
    extra: a => /moto/i.test(a.cargo || "") ? "Por utilizar motocicleta no exercício da função, o(a) EMPREGADO(A) fará jus ao adicional de periculosidade de 30% (trinta por cento) sobre o salário-base (CLT, art. 193, § 4º), observada a regulamentação vigente." : "O(A) EMPREGADO(A) deverá manter habilitação válida e compatível com o veículo utilizado."
} ], cargoDe = (a, e) => (e && "auto" !== e ? CARGOS.find(a => a.k === e) : CARGOS.find(e => e.re.test(a.cargo || ""))) || null, campoCargo = [ "cargoK", "Atribuições do cargo", "auto", "select", [ [ "auto", "Detectar pelo cargo" ], ...CARGOS.map(a => [ a.k, a.nome ]), [ "geral", "Genéricas" ] ] ];

function clausulaFuncao(a, e) {
    const o = "geral" === e.cargoK ? null : cargoDe(a, e.cargoK);
    return `O(A) EMPREGADO(A) exercerá a função de <b>${esc(a.cargo || "—")}</b>${a.cbo ? ` (CBO ${esc(a.cbo)})` : ""}${o ? `, compreendendo, entre outras atividades compatíveis com a sua condição pessoal (CLT, art. 456, parágrafo único): ${o.atrib.join("; ")}.` : ", obrigando-se a todo e qualquer serviço compatível com a sua condição pessoal (CLT, art. 456, parágrafo único)."}`;
}

const clausulaCargoExtra = (a, e) => {
    const o = "geral" === e.cargoK ? null : cargoDe(a, e.cargoK);
    return o && o.extra ? o.extra(a) : "";
}, comunsCLT = (a, e) => [ "O salário será pago até o 5º (quinto) dia útil do mês subsequente ao vencido (CLT, art. 459, § 1º), mediante depósito em conta ou outro meio que permita comprovação, com a entrega do respectivo demonstrativo.", `A jornada observará a escala ${jornadaTxt(a)}, podendo ser alterada pelo EMPREGADOR dentro dos limites legais. O registro do ponto é obrigatório (CLT, art. 74, § 2º) e será feito pelo sistema eletrônico da empresa, com reconhecimento facial e localização no momento da marcação, para prevenir fraudes, conforme o aviso de privacidade entregue ao(à) EMPREGADO(A).`, "As horas extras somente serão prestadas quando autorizadas e serão pagas com adicional mínimo de 50% (cinquenta por cento) (Constituição Federal, art. 7º, XVI), ou compensadas em banco de horas, se houver acordo escrito. O trabalho entre 22h e 5h terá adicional noturno de 20% (vinte por cento) e hora reduzida (CLT, art. 73).", "O(A) EMPREGADO(A) prestará serviços no estabelecimento indicado pelo EMPREGADOR, podendo ser designado(a) para outra unidade da empresa no mesmo município, o que não caracteriza transferência (CLT, art. 469).", "Serão descontados do salário os valores previstos em lei, em convenção coletiva ou autorizados por escrito. Em caso de dano causado pelo(a) EMPREGADO(A), o desconto será lícito na hipótese de dolo e, havendo culpa, fica desde já acordado, nos termos do art. 462, § 1º, da CLT.", "O(A) EMPREGADO(A) declara ter recebido o regimento interno da empresa e se compromete a cumpri-lo, assim como as normas de segurança, de uso de uniforme e de atendimento ao cliente.", 'O(A) EMPREGADO(A) guardará sigilo sobre informações da empresa, de clientes e de fornecedores a que tiver acesso, durante e após o contrato, e tratará dados pessoais somente para as finalidades do trabalho, nos termos da Lei 13.709/2018 (LGPD), constituindo a violação falta grave (CLT, art. 482, "g").' ], MODELOS_NOVOS = {
    experiencia: {
        g: "Contratos de trabalho",
        t: "Contrato de trabalho por experiência",
        cat: "contrato",
        campos: [ [ "dias", "Duração (dias)", "45", "number" ], [ "prorr", "Prorrogação (dias)", "45", "number" ], campoCargo ],
        f: (a, e, o = {}) => {
            const t = Math.min(+o.dias || 45, 90), s = Math.max(0, Math.min(+o.prorr || 0, 90 - t)), i = a.admissao || iso(hoje());
            return `<h2>Contrato individual de trabalho por prazo de experiência</h2>${partesCLT(a, e)}<p>As partes celebram o presente contrato de experiência, nos termos dos arts. 443, § 2º, "c", e 445, parágrafo único, da CLT, mediante as cláusulas seguintes:</p>${clausulas([ clausulaFuncao(a, o), clausulaCargoExtra(a, o), `O salário mensal será de <b>${brl(a.salario)}</b>.`, `Este contrato vigora por <b>${t} dias</b>, de ${fd(i)} a ${fd(iso(addD(pd(i), t - 1)))}${s ? `, prorrogando-se automaticamente, uma única vez, por mais <b>${s} dias</b>, até ${fd(iso(addD(pd(i), t + s - 1)))}, salvo comunicação em contrário de qualquer das partes antes do término do primeiro período (CLT, art. 451)` : ""}. A soma dos períodos não excederá 90 (noventa) dias. Continuando a prestação de serviços após o término, o contrato passará a vigorar por prazo indeterminado.`, ...comunsCLT(a), "Na rescisão antecipada sem justa causa, aplicam-se os arts. 479 e 480 da CLT.", "As controvérsias decorrentes deste contrato serão dirimidas pela Justiça do Trabalho, nos termos do art. 651 da CLT." ])}<p>E, por estarem de acordo, assinam o presente em duas vias.</p>${assinCLT(a, e)}`;
        }
    },
    indeterminado: {
        g: "Contratos de trabalho",
        t: "Contrato de trabalho por prazo indeterminado",
        cat: "contrato",
        campos: [ campoCargo ],
        f: (a, e, o = {}) => `<h2>Contrato individual de trabalho por prazo indeterminado</h2>${partesCLT(a, e)}<p>As partes celebram o presente contrato de trabalho, regido pela Consolidação das Leis do Trabalho, mediante as cláusulas seguintes:</p>${clausulas([ clausulaFuncao(a, o), clausulaCargoExtra(a, o), `O(A) EMPREGADO(A) foi admitido(a) em <b>${fd(a.admissao)}</b>, com salário mensal de <b>${brl(a.salario)}</b>.`, ...comunsCLT(a), "O contrato vigora por prazo indeterminado e poderá ser rescindido por qualquer das partes, observados o aviso prévio (CLT, art. 487, e Lei 12.506/2011) e as demais disposições legais.", "As controvérsias decorrentes deste contrato serão dirimidas pela Justiça do Trabalho, nos termos do art. 651 da CLT." ])}${assinCLT(a, e)}`
    },
    determinado: {
        g: "Contratos de trabalho",
        t: "Contrato de trabalho por prazo determinado",
        cat: "contrato",
        campos: [ [ "meses", "Prazo (meses, até 24)", "6", "number" ], [ "motivo", "Justificativa do prazo", "serviço de natureza transitória: reforço de equipe na nova unidade", "text" ], campoCargo ],
        f: (a, e, o = {}) => {
            const t = Math.min(Math.max(+o.meses || 6, 1), 24), s = a.admissao || iso(hoje()), i = iso(addD(addM(pd(s), t), -1));
            return `<h2>Contrato individual de trabalho por prazo determinado</h2>${partesCLT(a, e)}${clausulas([ clausulaFuncao(a, o), clausulaCargoExtra(a, o), `O salário mensal será de <b>${brl(a.salario)}</b>.`, `O contrato é celebrado por prazo determinado de <b>${t} ${t > 1 ? "meses" : "mês"}</b>, de ${fd(s)} a ${fd(i)}, com fundamento no art. 443, § 2º, da CLT, em razão de: <b>${esc(o.motivo || "")}</b>. O prazo total, incluída eventual prorrogação única (CLT, art. 451), não excederá 2 (dois) anos (CLT, art. 445).`, ...comunsCLT(a), "Na rescisão antecipada sem justa causa, aplicam-se os arts. 479 e 480 da CLT. Um novo contrato por prazo determinado com o(a) mesmo(a) EMPREGADO(A) só poderá ser firmado após 6 (seis) meses do término deste, salvo as exceções do art. 452 da CLT.", "As controvérsias decorrentes deste contrato serão dirimidas pela Justiça do Trabalho, nos termos do art. 651 da CLT." ])}${assinCLT(a, e)}`;
        }
    },
    parcial: {
        g: "Contratos de trabalho",
        t: "Contrato de trabalho em regime de tempo parcial",
        cat: "contrato",
        campos: [ [ "horas", "Horas semanais (até 30)", "25", "number" ], campoCargo ],
        f: (a, e, o = {}) => {
            const t = Math.min(+o.horas || 25, 30);
            return `<h2>Contrato de trabalho em regime de tempo parcial</h2>${partesCLT(a, e)}${clausulas([ clausulaFuncao(a, o), clausulaCargoExtra(a, o), `O(A) EMPREGADO(A) cumprirá jornada de <b>${t} horas semanais</b>, em regime de tempo parcial (CLT, art. 58-A). ${t > 26 ? "Por ser jornada superior a 26 horas semanais, não haverá prestação de horas suplementares." : "Poderão ser prestadas até 6 (seis) horas suplementares semanais, pagas com adicional de 50% (cinquenta por cento) ou compensadas até a semana seguinte (CLT, art. 58-A, §§ 3º a 5º)."}`, `O salário mensal de <b>${brl(a.salario)}</b> é proporcional à jornada, em relação aos empregados que cumprem, nas mesmas funções, tempo integral (CLT, art. 58-A, § 1º).`, ...comunsCLT(a).slice(0, 1), ...comunsCLT(a).slice(3), "As férias seguirão o art. 130 da CLT (art. 58-A, § 7º). O contrato vigora por prazo indeterminado, e as controvérsias serão dirimidas pela Justiça do Trabalho (CLT, art. 651)." ])}${assinCLT(a, e)}`;
        }
    },
    intermitente: {
        g: "Contratos de trabalho",
        t: "Contrato de trabalho intermitente",
        cat: "contrato",
        campos: [ [ "valorHora", "Valor da hora (R$)", "", "number" ], campoCargo ],
        f: (a, e, o = {}) => `<h2>Contrato de trabalho intermitente</h2>${partesCLT(a, e)}<p>Celebrado nos termos dos arts. 443, § 3º, e 452-A da CLT.</p>${clausulas([ clausulaFuncao(a, o), clausulaCargoExtra(a, o), `O valor da hora de trabalho será de <b>${brl(+o.valorHora || 0)}</b>, que não será inferior ao valor horário do salário mínimo nem ao devido aos demais empregados do estabelecimento que exerçam a mesma função (CLT, art. 452-A, caput).`, "O EMPREGADOR convocará o(a) EMPREGADO(A) por qualquer meio eficaz de comunicação, informando a jornada com pelo menos 3 (três) dias corridos de antecedência. O(A) EMPREGADO(A) terá 1 (um) dia útil para responder, presumindo-se a recusa no silêncio, e a recusa não descaracteriza a subordinação (art. 452-A, §§ 1º a 3º).", "O período de inatividade não será considerado tempo à disposição do EMPREGADOR, podendo o(a) EMPREGADO(A) prestar serviços a outros contratantes (art. 452-A, § 5º).", "Ao final de cada período de prestação de serviço, o(a) EMPREGADO(A) receberá a remuneração, as férias proporcionais com acréscimo de um terço, o décimo terceiro salário proporcional, o repouso semanal remunerado e os adicionais legais, com recibo discriminado (art. 452-A, §§ 6º e 7º). O EMPREGADOR recolherá a contribuição previdenciária e o FGTS sobre os valores pagos (art. 452-A, § 8º).", "O registro do ponto é obrigatório nos períodos convocados, pelo sistema eletrônico da empresa. Aplicam-se as demais disposições do art. 452-A da CLT e as normas internas da empresa.", "As controvérsias decorrentes deste contrato serão dirimidas pela Justiça do Trabalho, nos termos do art. 651 da CLT." ])}${assinCLT(a, e)}`
    },
    aprendiz: {
        g: "Contratos de trabalho",
        t: "Contrato de aprendizagem (Jovem Aprendiz)",
        cat: "contrato",
        campos: [ [ "entidade", "Entidade formadora", "", "text" ], [ "curso", "Programa/curso de aprendizagem", "", "text" ], [ "meses", "Duração (meses, até 24)", "12", "number" ], [ "horas", "Jornada diária (até 6h)", "6", "number" ] ],
        f: (a, e, o = {}) => {
            const t = Math.min(+o.meses || 12, 24), s = a.admissao || iso(hoje());
            return `<h2>Contrato de aprendizagem</h2>${partesCLT(a, e, "APRENDIZ")}<p>Celebrado nos termos dos arts. 428 a 433 da CLT.</p>${clausulas([ `O(A) APRENDIZ, inscrito(a) no programa de aprendizagem <b>${esc(o.curso || "—")}</b>, desenvolvido pela entidade formadora <b>${esc(o.entidade || "—")}</b>, receberá formação técnico-profissional metódica, compatível com o seu desenvolvimento físico, moral e psicológico, executando com zelo as tarefas necessárias a essa formação (CLT, art. 428).`, `O contrato vigora por prazo determinado de <b>${t} meses</b>, de ${fd(s)} a ${fd(iso(addD(addM(pd(s), t), -1)))}, não podendo exceder 2 (dois) anos, salvo para aprendiz com deficiência (art. 428, § 3º).`, `A jornada será de até <b>${Math.min(+o.horas || 6, 6)} horas diárias</b>, nelas incluídas as atividades teóricas, sendo vedadas a prorrogação e a compensação de jornada (art. 432).`, `O(A) APRENDIZ receberá o salário de <b>${brl(a.salario)}</b> mensais, garantido o salário mínimo hora, salvo condição mais favorável (art. 428, § 2º). O FGTS será recolhido à alíquota de 2% (dois por cento) (Lei 8.036/1990, art. 15, § 7º).`, "A validade deste contrato pressupõe a anotação na Carteira de Trabalho, a matrícula e a frequência do(a) APRENDIZ à escola, caso não tenha concluído o ensino médio, e a inscrição no programa de aprendizagem (art. 428, § 1º).", "O contrato se extingue no seu termo, quando o(a) APRENDIZ completar 24 (vinte e quatro) anos ou antecipadamente nas hipóteses do art. 433 da CLT." ])}${assinCLT(a, e, "Aprendiz (e responsável legal, se menor de 18 anos)")}`;
        }
    },
    estagio: {
        g: "Contratos de trabalho",
        t: "Termo de compromisso de estágio",
        cat: "contrato",
        campos: [ [ "instituicao", "Instituição de ensino", "", "text" ], [ "curso", "Curso", "", "text" ], [ "bolsa", "Bolsa mensal (R$)", "", "number" ], [ "horas", "Horas diárias (até 6)", "6", "number" ], [ "meses", "Duração (meses, até 24)", "12", "number" ], [ "supervisor", "Supervisor(a) do estágio", "", "text" ], [ "seguro", "Seguradora e apólice", "", "text" ] ],
        f: (a, e, o = {}) => {
            const t = Math.min(+o.meses || 12, 24), s = a.admissao || iso(hoje());
            return `<h2>Termo de compromisso de estágio</h2><p><b>CONCEDENTE:</b> ${empNome(e)}, CNPJ ${esc(e.cnpj || "—")}, com sede em ${esc([ e.endereco, e.cidade ].filter(Boolean).join(", ") || "—")}.</p>\n        <p><b>ESTAGIÁRIO(A):</b> ${esc(a.nome)}, CPF ${esc(a.cpf || "—")}, residente em ${endColab(a)}, regularmente matriculado(a) no curso <b>${esc(o.curso || "—")}</b>.</p><p><b>INSTITUIÇÃO DE ENSINO:</b> ${esc(o.instituicao || "—")}.</p>\n        <p>As partes celebram este termo nos termos da Lei 11.788/2008, mediante as cláusulas seguintes:</p>${clausulas([ "O estágio tem por objetivo o aprendizado de competências próprias da atividade profissional e a contextualização curricular, e não cria vínculo empregatício de qualquer natureza, desde que observados os requisitos do art. 3º da Lei 11.788/2008.", `A jornada será de <b>${Math.min(+o.horas || 6, 6)} horas diárias</b>, limitada a 30 (trinta) horas semanais, compatível com as atividades escolares (art. 10).`, `O estágio terá duração de <b>${t} meses</b>, de ${fd(s)} a ${fd(iso(addD(addM(pd(s), t), -1)))}, não podendo exceder 2 (dois) anos na mesma concedente, exceto para estagiário com deficiência (art. 11).`, `O(A) ESTAGIÁRIO(A) receberá bolsa mensal de <b>${brl(+o.bolsa || 0)}</b> e auxílio-transporte (art. 12), e terá direito a recesso de 30 (trinta) dias a cada ano de estágio, preferencialmente nas férias escolares, remunerado e proporcional ao período estagiado (art. 13).`, `A CONCEDENTE contratou seguro contra acidentes pessoais em favor do(a) ESTAGIÁRIO(A): <b>${esc(o.seguro || "—")}</b> (art. 9º, IV), e designa como supervisor(a) <b>${esc(o.supervisor || "—")}</b>, com formação ou experiência na área (art. 9º, III).`, "O(A) ESTAGIÁRIO(A) cumprirá as normas internas da CONCEDENTE e guardará sigilo sobre as informações a que tiver acesso. A CONCEDENTE enviará à instituição de ensino, a cada 6 (seis) meses, o relatório de atividades (art. 9º, VII).", "O termo poderá ser rescindido a qualquer tempo por qualquer das partes, mediante comunicação escrita, e será encerrado automaticamente com a conclusão ou interrupção do curso." ])}\n        <p style="margin-top:22px">${dataExt(e)}.</p><div class="ass"><div>${empNome(e)}<br><small>Concedente</small></div><div>${esc(a.nome)}<br><small>Estagiário(a)</small></div></div><div class="ass"><div>${esc(o.instituicao || "Instituição de ensino")}<br><small>Instituição de ensino</small></div><div>${esc(o.supervisor || "Supervisor(a)")}<br><small>Supervisor(a) do estágio</small></div></div>`;
        }
    },
    prorrogacao: {
        g: "Aditivos e acordos",
        t: "Termo de prorrogação do contrato de experiência",
        cat: "contrato",
        campos: [ [ "dias", "Prorrogar por (dias)", "45", "number" ] ],
        f: (a, e, o = {}) => `<h2>Termo de prorrogação do contrato de experiência</h2>${partesCLT(a, e)}${clausulas([ `As partes prorrogam, por <b>${+o.dias || 45} dias</b>, o contrato de experiência iniciado em ${fd(a.admissao)}, nos termos do art. 451 da CLT, observado o limite total de 90 (noventa) dias (art. 445, parágrafo único).`, "Esta é a única prorrogação admitida. Continuando a prestação de serviços após o seu término, o contrato passará a vigorar por prazo indeterminado. Ficam mantidas as demais cláusulas do contrato original." ])}${assinCLT(a, e)}`
    },
    bancohoras: {
        g: "Aditivos e acordos",
        t: "Acordo individual de banco de horas",
        cat: "contrato",
        campos: [ [ "meses", "Período de compensação (meses, até 6)", "6", "number" ] ],
        f: (a, e, o = {}) => `<h2>Acordo individual de compensação de jornada (banco de horas)</h2>${partesCLT(a, e)}${clausulas([ `As partes ajustam o regime de banco de horas por acordo individual escrito, nos termos do art. 59, § 5º, da CLT, com compensação no período máximo de <b>${Math.min(+o.meses || 6, 6)} meses</b>.`, "O acréscimo de horas não excederá 2 (duas) horas diárias nem a jornada de 10 (dez) horas diárias (art. 59, caput e § 2º). As horas serão registradas no ponto eletrônico e o saldo ficará disponível ao(à) EMPREGADO(A) no Portal do Colaborador.", "As horas não compensadas no período, ou existentes na rescisão do contrato, serão pagas como horas extras, com adicional de no mínimo 50% (cinquenta por cento), calculadas sobre o valor da remuneração na data do pagamento (art. 59, § 3º).", "As folgas compensatórias serão combinadas entre as partes com antecedência. Havendo convenção ou acordo coletivo com regras diferentes, prevalecerão as normas coletivas." ])}${assinCLT(a, e)}`
    },
    compensacao: {
        g: "Aditivos e acordos",
        t: "Acordo de compensação de jornada (mensal)",
        cat: "contrato",
        f: (a, e) => `<h2>Acordo de compensação de jornada</h2>${partesCLT(a, e)}${clausulas([ "As partes ajustam que o excesso de horas em um dia poderá ser compensado pela correspondente diminuição em outro dia, desde que a compensação ocorra no mesmo mês (CLT, art. 59, § 6º), respeitado o limite de 10 (dez) horas diárias.", "A prestação de horas extras habituais não descaracteriza o acordo; as horas que excederem a jornada semanal e não forem compensadas no mês serão pagas como extras (CLT, art. 59-B)." ])}${assinCLT(a, e)}`
    },
    comissao: {
        g: "Aditivos e acordos",
        t: "Termo aditivo de comissões",
        cat: "contrato",
        campos: [ [ "perc", "Comissão (%)", "2", "number" ], [ "base", "Base de cálculo", "valor líquido das vendas efetivamente pagas", "text" ] ],
        f: (a, e, o = {}) => `<h2>Termo aditivo — remuneração por comissões</h2>${partesCLT(a, e)}${clausulas([ `Além do salário fixo de ${brl(a.salario)}, o(a) EMPREGADO(A) receberá comissão de <b>${esc(o.perc || "0")}%</b> sobre o ${esc(o.base || "")}, apurada mensalmente e paga junto com o salário do mês seguinte.`, "Sobre as comissões será pago o repouso semanal remunerado (Lei 605/1949, art. 7º; Súmula 27 do TST), e elas integrarão a remuneração para férias, 13º salário, FGTS e verbas rescisórias.", "A comissão é devida após a ultimação da transação (Lei 3.207/1957, art. 3º). Verificada a insolvência do comprador, o EMPREGADOR poderá estornar a comissão paga (art. 7º da mesma lei). Em nenhuma hipótese a remuneração mensal será inferior ao salário mínimo ou ao piso da categoria.", "As metas e campanhas poderão ser alteradas pelo EMPREGADOR com aviso prévio, sem redução do percentual aqui ajustado (CLT, art. 468)." ])}${assinCLT(a, e)}`
    },
    confianca: {
        g: "Aditivos e acordos",
        t: "Termo de cargo de confiança (art. 62, II)",
        cat: "contrato",
        campos: [ [ "perc", "Gratificação de função (%)", "40", "number" ] ],
        f: (a, e, o = {}) => `<h2>Termo aditivo — cargo de gestão</h2>${partesCLT(a, e)}${clausulas([ `O(A) EMPREGADO(A) passa a exercer o cargo de gestão <b>${esc(a.cargo || "")}</b>, com poderes de mando e de representação, coordenando equipe e tomando decisões em nome do EMPREGADOR.`, `Pelo exercício do cargo, receberá gratificação de função de <b>${Math.max(+o.perc || 40, 40)}%</b> do salário efetivo, não inferior aos 40% (quarenta por cento) exigidos pelo art. 62, parágrafo único, da CLT, ficando excluído(a) do controle de jornada nos termos do art. 62, II.`, "A reversão ao cargo efetivo poderá ocorrer a critério do EMPREGADOR, sem direito à manutenção da gratificação (CLT, art. 468, §§ 1º e 2º)." ])}${assinCLT(a, e)}`
    },
    teletrabalho: {
        g: "Aditivos e acordos",
        t: "Termo aditivo de teletrabalho",
        cat: "contrato",
        campos: [ [ "modo", "Modalidade", "jornada", "select", [ [ "jornada", "Por jornada (com controle de ponto)" ], [ "producao", "Por produção ou tarefa" ] ] ], [ "equip", "Equipamentos e reembolsos", "notebook e celular fornecidos pela empresa; reembolso de internet de R$ 50,00 mensais", "text" ] ],
        f: (a, e, o = {}) => `<h2>Termo aditivo — teletrabalho</h2>${partesCLT(a, e)}${clausulas([ "Por mútuo acordo, a prestação de serviços passa a ocorrer preponderantemente fora das dependências do EMPREGADOR, em regime de teletrabalho (CLT, arts. 75-B e 75-C, § 1º).", "producao" === o.modo ? "O teletrabalho será por produção ou tarefa, não se aplicando o controle de jornada (CLT, arts. 62, III, e 75-B, § 3º)." : "O teletrabalho será por jornada, mantido o registro do ponto pelo sistema eletrônico e as regras de horas extras do contrato.", `Equipamentos, infraestrutura e reembolsos: <b>${esc(o.equip || "")}</b>. Essas utilidades não integram a remuneração (CLT, art. 75-D).`, "O(A) EMPREGADO(A) recebeu instruções sobre as precauções para evitar doenças e acidentes de trabalho e se compromete a segui-las (CLT, art. 75-E).", "O EMPREGADOR poderá determinar o retorno ao regime presencial, garantido prazo de transição mínimo de 15 (quinze) dias, com registro em aditivo (CLT, art. 75-C, § 2º)." ])}${assinCLT(a, e)}`
    },
    equipamento: {
        g: "Termos e autorizações",
        t: "Termo de responsabilidade por equipamento",
        cat: "documento",
        campos: [ [ "itens", "Equipamentos entregues", "celular corporativo marca/modelo, IMEI ___, com carregador", "text" ], [ "valor", "Valor estimado (R$)", "", "number" ] ],
        f: (a, e, o = {}) => `<h2>Termo de responsabilidade e cessão de equipamento</h2>${partesCLT(a, e)}${clausulas([ `O EMPREGADOR entrega ao(à) EMPREGADO(A), em comodato e para uso exclusivo no trabalho, os seguintes bens: <b>${esc(o.itens || "")}</b>${+o.valor ? `, com valor estimado de ${brl(+o.valor)}` : ""}, em perfeito estado de funcionamento.`, "O(A) EMPREGADO(A) se compromete a zelar pela guarda e conservação dos bens, a não emprestá-los a terceiros e a comunicar imediatamente qualquer dano, perda, furto ou roubo, apresentando boletim de ocorrência quando for o caso.", "Os bens deverão ser devolvidos no estado em que foram recebidos, ressalvado o desgaste natural, quando solicitados ou no desligamento. Em caso de dano ou extravio, o desconto será lícito na hipótese de dolo e, havendo culpa, fica desde já acordado (CLT, art. 462, § 1º).", "O EMPREGADOR poderá acessar o conteúdo corporativo dos equipamentos para fins de segurança e auditoria, sendo vedado o armazenamento de conteúdo pessoal sensível." ])}${assinCLT(a, e, "Empregado(a)", !1)}`
    },
    epi: {
        g: "Termos e autorizações",
        t: "Termo de entrega de uniforme e EPI",
        cat: "documento",
        campos: [ [ "itens", "Itens entregues", "2 camisetas do uniforme; 1 crachá", "text" ] ],
        f: (a, e, o = {}) => `<h2>Termo de entrega de uniforme e equipamentos de proteção</h2>${partesCLT(a, e)}${clausulas([ `O(A) EMPREGADO(A) declara ter recebido gratuitamente os seguintes itens: <b>${esc(o.itens || "")}</b>.`, "Compromete-se a usar os itens apenas para o trabalho, a guardá-los e conservá-los, a comunicar qualquer dano ou extravio e a devolvê-los no desligamento. A higienização do uniforme é de sua responsabilidade, salvo procedimentos especiais (CLT, art. 456-A, parágrafo único).", 'Em relação aos equipamentos de proteção individual, cumprirá as obrigações da NR-6, ciente de que a recusa injustificada ao seu uso constitui ato faltoso (CLT, art. 158, parágrafo único, "b").' ])}${assinCLT(a, e, "Empregado(a)", !1)}`
    },
    sigilo: {
        g: "Termos e autorizações",
        t: "Termo de confidencialidade e sigilo",
        cat: "documento",
        campos: [ [ "anos", "Sigilo após o desligamento (anos)", "5", "number" ] ],
        f: (a, e, o = {}) => `<h2>Termo de confidencialidade e sigilo</h2>${partesCLT(a, e)}${clausulas([ "São informações confidenciais todos os dados de clientes, fornecedores, preços, margens, estratégias, senhas, sistemas, relatórios e quaisquer informações não públicas do EMPREGADOR a que o(a) EMPREGADO(A) tiver acesso em razão do trabalho.", `O(A) EMPREGADO(A) se obriga a não divulgar, copiar, fotografar, transferir ou usar essas informações para fins alheios ao trabalho, durante o contrato e por <b>${+o.anos || 5} anos</b> após o seu término.`, "Os dados pessoais de clientes e colegas serão tratados exclusivamente para as finalidades do trabalho, com as medidas de segurança orientadas pelo EMPREGADOR, nos termos da Lei 13.709/2018 (LGPD).", 'A violação deste termo constitui falta grave (CLT, art. 482, "g"), sem prejuízo da reparação dos danos causados.' ])}${assinCLT(a, e, "Empregado(a)", !1)}`
    },
    imagem: {
        g: "Termos e autorizações",
        t: "Autorização de uso de imagem e voz",
        cat: "documento",
        f: (a, e) => `<h2>Autorização de uso de imagem e voz</h2><p>Eu, <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "—")}, autorizo ${empNome(e)}, CNPJ ${esc(e.cnpj || "—")}, a utilizar, a título gratuito, minha imagem e voz captadas em fotos e vídeos durante o trabalho, em materiais institucionais, de treinamento e de divulgação, inclusive em redes sociais e no site da empresa.</p>\n      <p>A autorização vale durante o contrato de trabalho e pode ser revogada a qualquer tempo, por escrito, sem efeito sobre materiais já publicados até a revogação. É vedado o uso que atente contra a minha honra, boa fama ou respeitabilidade (Código Civil, art. 20). Os dados serão tratados nos termos da Lei 13.709/2018.</p>\n      <p>${dataExt(e)}.</p><div class="ass"><div>${esc(a.nome)}</div></div>`
    },
    desconto: {
        g: "Termos e autorizações",
        t: "Autorização de desconto em folha",
        cat: "documento",
        campos: [ [ "motivo", "Motivo do desconto", "adiantamento salarial", "text" ], [ "valor", "Valor total (R$)", "", "number" ], [ "parcelas", "Parcelas", "1", "number" ] ],
        f: (a, e, o = {}) => {
            const t = +o.valor || 0, s = Math.max(1, +o.parcelas || 1);
            return `<h2>Autorização de desconto em folha de pagamento</h2><p>Eu, <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "—")}, autorizo ${empNome(e)} a descontar do meu salário o valor total de <b>${brl(t)}</b>, referente a <b>${esc(o.motivo || "")}</b>, em ${s} parcela${s > 1 ? "s" : ""} mensa${s > 1 ? "is" : "l"} de ${brl(r2(t / s))}.</p>\n        <p>Declaro que esta autorização é dada por livre e espontânea vontade, sem coação (CLT, art. 462; Súmula 342 do TST). Em caso de rescisão do contrato, o saldo poderá ser descontado das verbas rescisórias, respeitado o limite de uma remuneração (CLT, art. 477, § 5º).</p>\n        <p>${dataExt(e)}.</p><div class="ass"><div>${esc(a.nome)}</div></div>`;
        }
    },
    vt: {
        g: "Termos e autorizações",
        t: "Opção pelo vale-transporte",
        cat: "documento",
        campos: [ [ "opcao", "Opção", "sim", "select", [ [ "sim", "Quero receber" ], [ "nao", "Não quero receber" ] ] ], [ "trajeto", "Trajeto e linhas", "", "text" ] ],
        f: (a, e, o = {}) => `<h2>Declaração de opção pelo vale-transporte</h2><p>Eu, <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "—")}, residente em ${endColab(a)}, declaro que <b>${"nao" === o.opcao ? "NÃO DESEJO" : "DESEJO"}</b> receber o vale-transporte (Lei 7.418/1985).</p>\n      ${"nao" === o.opcao ? "" : `<p>Trajeto residência–trabalho–residência: <b>${esc(o.trajeto || "—")}</b>. Estou ciente de que será descontado até 6% (seis por cento) do meu salário-base (Lei 7.418/1985, art. 4º, parágrafo único) e de que a declaração falsa ou o uso indevido do benefício constitui falta grave, nos termos da regulamentação (Decreto 10.854/2021). Comprometo-me a atualizar estas informações sempre que mudarem.</p>`}\n      <p>${dataExt(e)}.</p><div class="ass"><div>${esc(a.nome)}</div></div>`
    },
    regimento: {
        g: "Termos e autorizações",
        t: "Regimento interno — termo de ciência",
        cat: "documento",
        f: (a, e) => `<h2>Regimento interno</h2><div style="white-space:pre-line">${esc(textoRegimento())}</div><h3 style="margin-top:24px">Termo de ciência</h3><p>Eu, <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "—")}, declaro que recebi, li e compreendi o regimento interno de ${empNome(e)} e me comprometo a cumpri-lo.</p><p>${dataExt(e)}.</p><div class="ass"><div>${esc(a.nome)}</div></div>`
    },
    pedido_demissao: {
        g: "Desligamento e declarações",
        t: "Pedido de demissão",
        cat: "documento",
        campos: [ [ "aviso", "Aviso prévio", "trabalhado", "select", [ [ "trabalhado", "Vou cumprir o aviso" ], [ "dispensa", "Peço dispensa do aviso" ] ] ] ],
        f: (a, e, o = {}) => `<h2>Pedido de demissão</h2><p>A ${empNome(e)}.</p><p>Eu, <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "—")}, ocupante do cargo de ${esc(a.cargo || "")}, comunico, por livre e espontânea vontade, meu pedido de demissão.</p>\n      <p>${"dispensa" === o.aviso ? "Solicito a dispensa do cumprimento do aviso prévio. Estou ciente de que, não sendo aceita a dispensa e não havendo o cumprimento, o EMPREGADOR poderá descontar o valor correspondente ao período (CLT, art. 487, § 2º)." : "Cumprirei o aviso prévio de 30 (trinta) dias a partir desta data (CLT, art. 487)."}</p><p>${dataExt(e)}.</p><div class="ass"><div>${esc(a.nome)}<br><small>Empregado(a)</small></div><div>Recebido por ${empNome(e)}</div></div>`
    }
};
