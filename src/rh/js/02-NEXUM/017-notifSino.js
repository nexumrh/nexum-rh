function notifSino() {
    const a = document.querySelector("header.top");
    if (!a || !S.tenant) return;
    let e = document.getElementById("b-notif");
    if (!e) {
        const o = document.getElementById("b-aten"), t = '<button class="tb" id="b-notif" title="Avisos da NEXUM e do Recrutamento" aria-label="Avisos"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg> <span class="bdg" id="bdg-notif"></span></button>';
        o ? o.insertAdjacentHTML("beforebegin", t) : a.insertAdjacentHTML("beforeend", t), 
        e = document.getElementById("b-notif"), e.onclick = notifPainel;
    }
    const o = notifLista().filter(a => !a.lida).length, t = document.getElementById("bdg-notif");
    t && (t.textContent = o || ""), e.classList.toggle("nt-on", o > 0);
}

function notifPainel() {
    const a = notifLista();
    modal("Avisos", `${"Notification" in window && "default" === Notification.permission ? '<div class="row" style="gap:8px;align-items:center;margin-bottom:10px;background:var(--pri-s,#EEF3FF);border-radius:10px;padding:10px 12px"><span style="flex:1;font-size:13.5px">Receba os avisos mesmo com o NEXUM em outra aba.</span><button class="btn sm" id="nt-perm">Ativar notificações</button></div>' : ""}\n    ${a.length ? `<ul class="list">${a.map(a => `<li style="border-left:3px solid ${NOTIF_COR[a.tipo] || NOTIF_COR.nexum};padding-left:10px;${a.lida ? "opacity:.72" : ""}"><div class="t"><div><b>${esc(a.titulo)}</b>${a.lida ? "" : ' <span class="pill" style="font-size:11px">novo</span>'}</div><div>${esc(a.texto || "")}</div><div class="hint" style="font-size:12px">${new Date(a.em).toLocaleString("pt-BR").slice(0, 17)}</div></div>${a.botao ? `<button class="btn sec sm" data-nt="${esc(a.id)}">${esc(a.botao)}</button>` : ""}</li>`).join("")}</ul>` : '<p class="hint" style="margin:0">Nenhum aviso por enquanto. Aqui aparecem os avisos da NEXUM, as respostas do suporte, as notas fiscais e os aprovados que chegam do Recrutamento.</p>'}`, {
        foot: `<button class="btn sec" id="nt-nov" style="margin-right:auto">Novidades do NEXUM</button>${a.length ? '<button class="btn ghost" id="nt-limpa">Limpar lista</button>' : ""}<button class="btn" data-close>Fechar</button>`,
        onMount: e => {
            $("#nt-nov", e).onclick = () => {
                closeModal(!0), notifAcao({
                    rota: "novid"
                });
            }, notifGrava(a.map(a => ({
                ...a,
                lida: !0
            }))), notifSino(), $$("[data-nt]", e).forEach(e => e.onclick = () => {
                closeModal(), notifAcao(a.find(a => a.id === e.dataset.nt));
            });
            const o = $("#nt-limpa", e);
            o && (o.onclick = () => {
                notifGrava([]), notifSino(), closeModal();
            });
            const t = $("#nt-perm", e);
            t && (t.onclick = async () => {
                try {
                    await Notification.requestPermission();
                } catch (a) {}
                closeModal(), notifPainel();
            });
        }
    });
}

const NOTIF_TEN = {
    plano: "Plano",
    expira: "Validade",
    suspenso: "Suspensão",
    bloqueado: "Bloqueio",
    trial: "Teste grátis",
    limite: "Limite"
};

function notifTenant(a) {
    const e = NOTIF.ten;
    if (NOTIF.ten = JSON.parse(JSON.stringify(a)), !e) return;
    const o = a => (NEXUM.planos[a] || {}).nome || a;
    a.plano !== e.plano && notificar({
        id: `pl_${a.plano}_${Date.now()}`,
        titulo: "Seu plano foi alterado",
        texto: `A NEXUM mudou o plano de ${o(e.plano)} para ${o(a.plano)}.`,
        rota: "config",
        botao: "Ver plano"
    }), a.expira !== e.expira && a.expira > (e.expira || "") && notificar({
        id: `ex_${a.expira}`,
        titulo: "Licença renovada",
        texto: `Pagamento confirmado pela NEXUM. Sua licença vale até ${fd(a.expira)}.`,
        rota: "config",
        botao: "Ver plano"
    }), e.trial && !a.trial && notificar({
        id: `tr_${Date.now()}`,
        titulo: "Assinatura ativada",
        texto: "O teste grátis virou assinatura. Obrigado por escolher o NEXUM!"
    }), !!a.suspenso != !!e.suspenso && notificar({
        id: `su_${Date.now()}`,
        tipo: a.suspenso ? "alerta" : "nexum",
        titulo: a.suspenso ? "Acesso suspenso pela NEXUM" : "Acesso reativado",
        texto: a.suspenso ? "O sistema ficou somente para consulta. Fale com o suporte." : "O sistema voltou a funcionar normalmente.",
        rota: a.suspenso ? "sup" : "",
        botao: a.suspenso ? "Falar com o suporte" : ""
    }), !!a.bloqueado == !!e.bloqueado || a.bloqueado || notificar({
        id: `bl_${Date.now()}`,
        titulo: "Acesso desbloqueado",
        texto: "A NEXUM liberou o acesso da sua empresa."
    }), a.limite && a.limite !== e.limite && notificar({
        id: `li_${a.limite}_${Date.now()}`,
        titulo: "Limite de funcionários atualizado",
        texto: `Agora são até ${a.limite > 9999 ? "ilimitados" : a.limite} funcionários.`
    }), JSON.stringify(a.implantacao || null) !== JSON.stringify(e.implantacao || null) && a.implantacao && notificar({
        id: `im_${Date.now()}`,
        titulo: "A equipe NEXUM atualizou a sua implantação",
        texto: "Confira os próximos passos da configuração.",
        rota: "painel",
        botao: "Ver painel"
    });
}

function notifRec() {
    if (!S.data || !S.data.admRec || S.user.contador || !S.tenant) return;
    const a = `nexum:recVistos:${S.tenant.id}`;
    let e;
    try {
        e = new Set(JSON.parse(localStorage.getItem(a) || "[]"));
    } catch (a) {
        e = new Set;
    }
    const o = S.data.admRec.filter(a => !a.teste && !e.has(a.id));
    if (o.length) {
        o.forEach(a => e.add(a.id));
        try {
            localStorage.setItem(a, JSON.stringify([ ...e ].slice(-300)));
        } catch (a) {}
        if (o.length > 2) return notificar({
            id: "recg_" + Date.now(),
            tipo: "rec",
            titulo: `${o.length} aprovados do Recrutamento aguardam admissão`,
            texto: o.slice(0, 5).map(a => a.nome).join(", ") + (o.length > 5 ? "…" : ""),
            rota: "adm",
            botao: "Abrir admissões"
        });
        o.forEach(a => notificar({
            id: "rec_" + a.id,
            tipo: "rec",
            titulo: "Novo candidato aprovado para admissão",
            texto: `${a.nome}${a.cargo ? " · " + a.cargo : ""}${a.loja ? " · " + a.loja : ""}. Veio do NEXUM Recrutamento e Seleção.`,
            rota: "adm",
            botao: "Abrir admissão"
        }));
    }
}

function notifParar() {
    NOTIF.un.forEach(a => {
        try {
            a();
        } catch (a) {}
    }), NOTIF.un = [], NOTIF.tid = null, NOTIF.ten = null, NOTIF.sup = {};
}

function notifIniciar() {
    if (void 0 === S || !S.user || !S.tenant || DEMO) return void (NOTIF.tid && notifParar());
    notifSino();
    try {
        notifRec();
    } catch (a) {}
    if (NOTIF.tid === S.tenant.id || !FB_ON || S.user.contador) return;
    notifParar(), NOTIF.tid = S.tenant.id;
    const a = S.tenant.id, e = FB.db, o = {}, t = (a, e, t) => {
        try {
            NOTIF.un.push(e.onSnapshot(e => {
                const s = !o[a];
                o[a] = !0;
                try {
                    t(e, s);
                } catch (a) {}
            }, () => {}));
        } catch (a) {}
    };
    t("av", e.collection("avisosPlataforma").where("ativo", "==", !0), (e, o) => {
        if (o) return;
        let t = !1;
        e.docChanges().forEach(e => {
            if ("added" !== e.type) return;
            const o = {
                id: e.doc.id,
                ...e.doc.data()
            };
            ("todas" === o.alvo || (o.empresas || []).includes(a)) && (t = !0, notificar({
                id: "av_" + o.id,
                tipo: "bloqueio" === o.tipo ? "alerta" : "nexum",
                titulo: `Novo aviso da NEXUM: ${o.titulo || ""}`,
                texto: o.texto || "",
                rota: "aviso",
                botao: "Ler aviso"
            }));
        }), t && setTimeout(() => {
            try {
                avisosChecar();
            } catch (a) {}
        }, 300);
    }), t("ten", e.doc(`tenants/${a}`), a => {
        a.exists && notifTenant({
            ...a.data(),
            ...FB.tenant(a)
        });
    }), t("nf", e.collection("notasFiscais").where("tid", "==", a), (a, e) => {
        e || a.docChanges().forEach(a => {
            const e = a.doc.data();
            "added" === a.type ? notificar({
                id: "nf_" + a.doc.id,
                tipo: "nf",
                titulo: `Nota fiscal disponível: NFS-e nº ${e.numero || ""}`,
                texto: `Valor ${brl(+e.valor || 0)}${e.competencia ? " · " + e.competencia : ""}. A NEXUM emitiu a nota do seu pagamento.`,
                rota: "config",
                botao: "Ver notas"
            }) : "modified" === a.type && e.pdf && notificar({
                id: "nfp_" + a.doc.id,
                tipo: "nf",
                titulo: `PDF da NFS-e nº ${e.numero || ""} disponível`,
                texto: "Você já pode baixar a nota em Configurações > Plano.",
                rota: "config",
                botao: "Baixar"
            });
        });
    }), t("sug", e.collection("sugestoes").where("tid", "==", a), (a, e) => {
        e || a.docChanges().forEach(a => {
            if ("modified" !== a.type) return;
            const e = a.doc.data(), o = {
                analise: "em análise",
                planejada: "planejada",
                feita: "feita",
                recusada: "não será feita agora"
            }[e.status];
            o && notificar({
                id: `sg_${a.doc.id}_${e.status}_${(e.resposta || "").length}`,
                tipo: "sug",
                titulo: `Sua sugestão está ${o}`,
                texto: `"${e.titulo || ""}"${e.resposta ? " · Resposta da NEXUM: " + e.resposta : ""}`,
                rota: "sug",
                botao: "Ver sugestões"
            });
        });
    });
    try {
        const a = supUid();
        a && t("sup", e.collection("suporte").where("uid", "==", a), (a, e) => {
            a.docs.forEach(a => {
                const o = a.data(), t = NOTIF.sup[a.id];
                if (NOTIF.sup[a.id] = !!o.naoLidoRh, !e && o.naoLidoRh && !t && !SUP.aberto) {
                    const e = (o.msgs || []).slice(-1)[0] || {};
                    notificar({
                        id: `sp_${a.id}_${(o.msgs || []).length}`,
                        tipo: "sup",
                        titulo: "A equipe NEXUM respondeu seu atendimento",
                        texto: `Protocolo ${o.protocolo || a.id}${e.t ? ": " + String(e.t).slice(0, 140) : ""}`,
                        rota: "sup",
                        botao: "Abrir conversa"
                    });
                }
            });
        });
    } catch (a) {}
}

setInterval(() => {
    try {
        notifIniciar();
    } catch (a) {}
}, 2500);

const iaChave = () => localStorage.getItem("nexum:iaKey") || void 0 !== S && S.iaPlat || NEXUM.ia.groq || "", iaModelo = () => localStorage.getItem("nexum:iaModelo") || "openai/gpt-oss-120b";

async function perguntarGroq(a, e) {
    const o = iaChave();
    if (!o) throw new Error("SEM_CHAVE");
    const t = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + o
        },
        body: JSON.stringify({
            model: iaModelo(),
            temperature: .3,
            max_tokens: 1800,
            messages: [ {
                role: "system",
                content: e
            }, ...a ]
        })
    });
    if (!t.ok) {
        const a = await t.text();
        throw new Error(401 === t.status ? "Chave da IA inválida. Confira em Configurações > Integrações." : 404 === t.status ? "Modelo de IA indisponível. Troque o modelo em Configurações > Integrações." : 429 === t.status ? "Limite de uso da IA atingido. Aguarde um minuto." : "Falha na IA: " + a.slice(0, 160));
    }
    const s = await t.json();
    return s.choices && s.choices[0] && s.choices[0].message.content || "";
}

async function perguntarClaude(a, e) {
    const o = void 0 !== S && S.iaPlatC || {}, t = {
        ...NEXUM.ia,
        ...o.claude ? {
            claude: o.claude,
            workspace: o.workspace || ""
        } : {}
    };
    if (!t.claude) throw new Error("SEM_CHAVE");
    const s = a.filter(a => a.content).map(a => ({
        role: "assistant" === a.role ? "assistant" : "user",
        content: String(a.content)
    }));
    for (;s.length && "user" !== s[0].role; ) s.shift();
    const i = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
            "content-type": "application/json",
            "x-api-key": t.claude,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true",
            ...t.workspace ? {
                "anthropic-workspace-id": t.workspace
            } : {}
        },
        body: JSON.stringify({
            model: t.modeloClaude || "claude-sonnet-5-5",
            max_tokens: 1800,
            system: e,
            messages: s
        })
    });
    if (!i.ok) {
        const a = await i.text();
        throw new Error(401 === i.status ? "Chave da Anthropic inválida." : 429 === i.status ? "Limite de uso da IA atingido. Aguarde um minuto." : "Falha na IA: " + a.slice(0, 160));
    }
    return ((await i.json()).content || []).filter(a => "text" === a.type).map(a => a.text).join("\n");
}

async function perguntarIA(a, e) {
    try {
        return await perguntarGroq(a, e);
    } catch (o) {
        if (NEXUM.ia.claude) try {
            return await perguntarClaude(a, e);
        } catch (a) {}
        throw o;
    }
}

const mdLeve = a => esc(a).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/^#{1,4}\s*(.+)$/gm, "<b>$1</b>").replace(/^\s*[-*]\s+(.+)$/gm, "• $1").replace(/\n/g, "<br>"), semChaveIA = () => `<div class="panel empty"><b>Conecte a IA para usar este recurso</b>Crie uma chave gratuita em console.groq.com/keys e cole em Configurações > Integrações.${can("admin") ? '<div style="margin-top:12px"><button class="btn" onclick="S.cfgAba=\'integ\';go(\'config\')">Configurar agora</button></div>' : ""}</div>`, expediente = () => {
    const a = S.data.config.expediente || {};
    return {
        entrada: a.entrada || "08:00",
        tol: null != a.tol ? +a.tol : 10
    };
}, atrasoMin = (a, e, o) => {
    if (!o.length) return 0;
    const t = turnoDia(a, pd(e), S.data.config);
    return t ? Math.max(0, minutos(o[0]) - hmMin(t.ent) - expediente().tol) : 0;
}, ROT_MARC = [ "Entrada", "Saída para intervalo", "Retorno do intervalo", "Saída" ], rotMarc = a => ROT_MARC[a] || (a % 2 ? "Saída extra" : "Entrada extra"), origemTxt = a => a ? "totem" === a.origem ? "Totem" : "manual" === a.origem ? "Manual (RH)" : "Portal" : "Ajuste do RH";

function detalhesDia(a, e = iso(hoje())) {
    const o = colabById(a), t = regDia(a, e), s = t ? t.marc.slice().sort() : [], i = S.data.faces.find(e => e.colabId === a), n = podeEditar(), r = !s.length || s.length % 2 ? null : horasTrab(s), d = atrasoMin(o, e, s), l = turnoDia(o, pd(e), S.data.config), c = feriado(e, S.data.config, o);
    modal(`${o.nome} — ${fd(e)}`, `<div class="row" style="margin-bottom:12px">${avatar(o, 44)}<div><b>${esc(o.nome)}</b><div class="hint">${esc(o.cargo || "")}${o.telefone ? " · " + esc(o.telefone) : ""}</div></div><span class="sp"></span>\n      ${i ? !0 !== i.vivo ? '<span class="pill bad">Biometria antiga: refazer</span>' : "aprovado" === i.status ? '<span class="pill ok">Biometria aprovada</span>' : '<span class="pill warn">Biometria pendente</span>' : '<span class="pill mut">Sem biometria</span>'}</div>\n    <div class="res" style="margin-bottom:14px"><div><span class="hint">Escala do dia</span><b>${l ? `${l.ent}–${l.sai}` : c ? "Feriado: " + esc(c) : "Folga"}</b></div><div><span class="hint">Marcações</span><b>${s.length}</b></div><div><span class="hint">Horas trabalhadas</span><b>${null != r ? hm(r) : s.length ? "em andamento" : "—"}</b></div><div><span class="hint">Atraso na entrada</span><b style="color:${d ? "var(--bad)" : "inherit"}">${d ? d + " min" : s.length ? "no horário" : "—"}</b></div></div>\n    ${s.length ? `<ul class="list">${s.map((a, e) => {
        const o = (t.ev || {})[a];
        return `<li>${o && o.foto ? `<img src="${o.foto}" alt="Foto da marcação das ${a}" class="mini-foto">` : '<div class="mini-foto vazia">sem foto</div>'}\n      <div class="t"><div><b>${a}</b> · ${rotMarc(e)}</div><div>${origemTxt(o)}${o && o.aparelho ? ` · ${esc(o.aparelho)}` : ""}${o && o.bio && null != o.bio.dist ? ` · confiança ${confianca(o.bio.dist)}%` : ""}${o && o.cerca ? ` · ${o.cerca.dist} m de ${esc(o.cerca.loja)}` : ""}${o && o.motivo ? ` · ${esc(o.motivo)}` : ""}</div>\n      ${o && o.revisao && !o.revisado ? `<span class="pill warn" style="margin-top:4px;white-space:normal">${esc(o.revisao)}</span>` : o && o.revisado ? `<span class="pill ${"aprovada" === o.revisado ? "ok" : "bad"}" style="margin-top:4px">Revisão: ${o.revisado}</span>` : ""}</div>\n      ${o && o.geo ? `<a class="btn ghost sm" href="https://www.google.com/maps?q=${o.geo.lat},${o.geo.lng}" target="_blank" rel="noopener">Mapa</a>` : ""}</li>`;
    }).join("")}</ul>` : '<div class="empty">Nenhuma marcação neste dia.</div>'}\n    ${t && t.ajustes && t.ajustes.length ? `<p class="note">Ajustes: ${t.ajustes.map(a => `${esc(a.por)} em ${new Date(a.em).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
    })} (${esc(a.j)})`).join("; ")}</p>` : ""}`, {
        foot: n ? '<button class="btn sec" id="dd-aj">Ajustar marcações</button><button class="btn" id="dd-mn">Registrar marcação agora</button>' : "",
        onMount: o => {
            const t = $("#dd-aj", o);
            t && (t.onclick = () => {
                closeModal(!0), ajustarPonto(a, e, () => go(S.view));
            });
            const s = $("#dd-mn", o);
            s && (s.onclick = () => {
                closeModal(!0), pontoManual(a);
            });
        }
    });
}

function pontoManual(a = "") {
    const e = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome));
    if (!e.length) return toast("Cadastre um funcionário primeiro.", !0);
    const o = new Date, t = `${String(o.getHours()).padStart(2, "0")}:${String(o.getMinutes()).padStart(2, "0")}`;
    modal("Registrar ponto manual", `<p class="hint" style="margin-top:0">Ponto de emergência: use quando o funcionário não conseguir registrar pelo portal ou pelo totem (celular sem bateria, câmera com defeito, sem internet).</p>\n    <div class="grid"><div class="fld full"><label for="pm-c">Funcionário</label><select class="inp" id="pm-c">${opts(e.map(a => [ a.id, a.nome ]), a || e[0].id)}</select></div>\n    <div class="fld"><label for="pm-h">Horário</label><input class="inp" type="time" id="pm-h" value="${t}"></div><div class="fld"><label for="pm-d">Data</label><input class="inp" type="date" id="pm-d" value="${iso(hoje())}" max="${iso(hoje())}"></div>\n    <div class="fld full"><label for="pm-m">Motivo</label><select class="inp" id="pm-m">${opts([ "Celular sem bateria", "Câmera com defeito", "Sem internet", "Falha na biometria", "Esqueceu de registrar", "Trabalho externo", "Outro" ].map(a => [ a, a ]), "Celular sem bateria")}</select></div>\n    <div class="fld full"><label for="pm-o">Observação</label><input class="inp" id="pm-o" placeholder="Opcional"></div></div><div id="pm-w"></div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pm-ok">Registrar</button>',
        onMount: a => {
            const e = () => {
                const e = regDia($("#pm-c", a).value, $("#pm-d", a).value || iso(hoje())), o = e ? e.marc.slice().sort() : [];
                $("#pm-w", a).innerHTML = `<p class="hint" style="margin:0">Marcações do dia: ${o.length ? o.join(" · ") : "nenhuma"}. Esta será a <b>${rotMarc(o.length).toLowerCase()}</b>.</p>`;
            };
            [ "#pm-c", "#pm-d" ].forEach(o => $(o, a).onchange = e), e(), $("#pm-ok", a).onclick = () => {
                const e = $("#pm-c", a).value, o = $("#pm-d", a).value || iso(hoje()), t = $("#pm-h", a).value, s = colabById(e);
                if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) return toast("Informe o horário no formato HH:MM.", !0);
                if (o > iso(hoje())) return toast("Não é possível registrar em data futura.", !0);
                if (pontoFechado(o)) return toast(`O ponto de ${mesNome(o.slice(0, 7))} está fechado.`, !0);
                let i = regDia(e, o);
                if (i || (i = {
                    id: uid(),
                    colabId: e,
                    data: o,
                    marc: []
                }, S.data.ponto.push(i)), i.marc.some(a => Math.abs(minutos(a) - minutos(t)) < 2)) return toast("Já existe uma marcação neste horário.", !0);
                const n = $("#pm-m", a).value + ($("#pm-o", a).value.trim() ? ` — ${$("#pm-o", a).value.trim()}` : "");
                i.marc.push(t), i.marc.sort(), i.ev = i.ev || {}, i.ev[t] = {
                    origem: "manual",
                    foto: null,
                    semFoto: !0,
                    em: (new Date).toISOString(),
                    por: S.user.nome,
                    motivo: n,
                    revisao: null
                }, i.ajustes = [ ...i.ajustes || [], {
                    em: (new Date).toISOString(),
                    por: S.user.nome,
                    j: `Marcação manual ${t}: ${n}`
                } ], save("ponto"), audit(`Registrou ponto manual de ${s.nome} em ${fd(o)} às ${t} (${n})`), 
                closeModal(), toast(`Marcação de ${s.nome.split(" ")[0]} registrada às ${t}.`), 
                go(S.view);
            };
        }
    });
}

function avisarAusentes(a) {
    const e = (S.data.config.empresa || {}).nome || S.tenant.nome, o = linkPortal();
    modal(`Avisar ausentes (${a.length})`, `<p class="hint" style="margin-top:0">Toque em WhatsApp para abrir a conversa com a mensagem pronta. Quem não tem telefone no cadastro aparece sem o botão.</p>\n    <ul class="list">${a.map(a => {
        const t = (a.telefone || "").replace(/\D/g, ""), s = `Olá, ${a.nome.split(" ")[0]}! Ainda não encontramos o seu registro de ponto de hoje (${(new Date).toLocaleDateString("pt-BR")}) na ${e}. Se já está trabalhando, registre pelo portal: ${o}. Se precisar faltar, avise o RH.`;
        return `<li>${avatar(a, 32)}<div class="t"><div>${esc(a.nome)}</div><div>${esc(a.telefone || "sem telefone")}</div></div>${t.length >= 10 ? `<a class="btn sm" href="https://wa.me/55${t}?text=${encodeURIComponent(s)}" target="_blank" rel="noopener">WhatsApp</a>` : ""}</li>`;
    }).join("")}</ul>`);
}

function vTempo(a) {
    const e = iso(hoje()), o = expediente(), t = podeEditar(), s = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome)).map(a => ({
        c: a,
        ...statusAgora(a),
        face: S.data.faces.find(e => e.colabId === a.id)
    }));
    s.forEach(a => a.atraso = atrasoMin(a.c, e, a.m));
    const i = a => s.filter(e => e.st === a).length, n = S.tempoFiltro || "todos", r = (S.tempoQ || "").toLowerCase(), d = s.filter(a => ("todos" === n || ("folga" === n ? [ "folga", "descanso" ].includes(a.st) : "atraso" === n ? a.atraso > 0 : a.st === n)) && (!r || a.c.nome.toLowerCase().includes(r))), l = [];
    S.data.ponto.filter(a => a.data === e).forEach(a => {
        a.marc.slice().sort().forEach((e, o) => l.push({
            r: a,
            h: e,
            i: o,
            e: (a.ev || {})[e],
            c: colabById(a.colabId)
        }));
    }), l.sort((a, e) => e.h.localeCompare(a.h));
    const c = s.filter(a => a.atraso > 0).sort((a, e) => e.atraso - a.atraso), p = s.filter(a => "ausente" === a.st), m = s.filter(a => faceOk(a.face)).length, u = revisoesPend().length, v = S.data.bioFalhas.filter(a => (a.em || "").startsWith(e)).length, b = s.reduce((a, e) => a + (e.m.length >= 2 ? horasTrab(e.m.length % 2 ? e.m.slice(0, -1) : e.m) : 0), 0), f = {
        presente: '<span class="pill ok">Presente</span>',
        saiu: '<span class="pill mut">Saiu</span>',
        ausente: '<span class="pill bad">Ausente</span>',
        folga: '<span class="pill">Afastado</span>',
        descanso: '<span class="pill mut">Folga</span>',
        aguardando: '<span class="pill mut">A entrar</span>'
    };
    a.innerHTML = `<div class="row" style="margin-bottom:16px;align-items:flex-end"><div><div class="hint" style="text-transform:capitalize">${(new Date).toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric"
    })}</div><div class="relogio" id="tr-h">${hhmmss()}</div></div><span class="sp"></span>\n      <button class="btn sec" id="tr-csv">Exportar dia</button>${t ? '<button class="btn sec" id="tr-man">Ponto manual</button><button class="btn" id="tr-totem">Abrir modo totem</button>' : ""}</div>\n    <div class="kpi3"><div class="k ok"><span>Presentes</span><b>${i("presente")}</b></div><div class="k bad"><span>Ausentes</span><b>${i("ausente")}</b></div><div class="k mut"><span>Saíram</span><b>${i("saiu")}</b></div><div class="k pri"><span>Afastados / folga</span><b>${i("folga") + i("descanso")}</b></div></div>\n    <div class="mini-kpis"><button class="mk" data-ir="faces"><b>${m}/${s.length}</b><span>com biometria aprovada</span></button><button class="mk${c.length ? " alerta" : ""}" data-filtro="atraso"><b>${c.length}</b><span>atrasos hoje (tolerância ${o.tol} min)</span></button>\n      <button class="mk${u ? " alerta" : ""}" data-ir="revisao"><b>${u}</b><span>marcações para revisar</span></button><button class="mk" data-ir="falhas"><b>${v}</b><span>falhas de biometria hoje</span></button><div class="mk"><b>${hm(b)}</b><span>horas trabalhadas hoje (equipe)</span></div></div>\n    <div class="cols tempo-cols"><section class="panel" style="padding:0"><div class="tempo-h"><h2 style="margin:0">Status em tempo real</h2><span class="sp"></span>${p.length && t ? `<button class="btn ghost sm" id="tr-avisar">Avisar ausentes (${p.length})</button>` : ""}</div>\n      <div class="tempo-f"><input class="inp" id="tr-q" placeholder="Buscar funcionário" value="${esc(S.tempoQ || "")}" aria-label="Buscar funcionário">${[ [ "todos", `Todos (${s.length})` ], [ "presente", `Presentes (${i("presente")})` ], [ "ausente", `Ausentes (${i("ausente")})` ], [ "saiu", `Saíram (${i("saiu")})` ], [ "aguardando", `A entrar (${i("aguardando")})` ], [ "folga", `Afastados/folga (${i("folga") + i("descanso")})` ], [ "atraso", `Atrasados (${c.length})` ] ].map(([a, e]) => `<button class="chip${a === n ? " on" : ""}" data-filtro="${a}">${e}</button>`).join("")}</div>\n      ${d.length ? `<ul class="list" style="padding:0 18px">${d.map(a => {
        const o = a.m.length ? ((regDia(a.c.id, e) || {}).ev || {})[a.m[a.m.length - 1]] : null;
        return `<li>${avatar(a.c)}<div class="t"><div>${esc(a.c.nome)} ${a.atraso ? `<span class="pill bad" style="font-size:11.5px">${a.atraso} min de atraso</span>` : ""}</div><div>${(a => "presente" === a.st ? `Trabalhando desde ${a.m[a.m.length - 1]}` : "saiu" === a.st ? `Saiu às ${a.m[a.m.length - 1]} · ${hm(horasTrab(a.m))} trabalhadas` : "folga" === a.st ? a.folga : "descanso" === a.st ? a.folga || "Folga pela escala" : "aguardando" === a.st ? `Entra às ${a.tur.ent} (${resumoEscala(escalaDe(a.c, S.data.config)).split(" · ")[0]})` : `Sem registro hoje · entrada prevista ${a.tur ? a.tur.ent : "—"}`)(a)}${a.m.length ? " · " + a.m.join(" · ") : ""}</div><div style="margin-top:3px">${(a => a.face ? !0 !== a.face.vivo ? '<span class="bio-tag bad" title="Cadastro antigo, sem prova de vida">refazer biometria</span>' : "aprovado" === a.face.status ? '<span class="bio-tag ok" title="Biometria aprovada">biometria ok</span>' : '<span class="bio-tag warn" title="Biometria aguardando aprovação">biometria pendente</span>' : '<span class="bio-tag mut" title="Sem biometria">sem biometria</span>')(a)}${o && o.revisao && !o.revisado ? '<span class="bio-tag warn">para revisar</span>' : ""}${o && o.cerca && !o.cerca.dentro ? '<span class="bio-tag bad">fora da loja</span>' : ""}</div></div>\n        <button class="btn ghost sm" data-dd="${a.c.id}">Detalhes</button>${t ? `<button class="btn sec sm" data-aj="${a.c.id}">Editar</button>` : ""}${f[a.st]}</li>`;
    }).join("")}</ul>` : `<div class="empty">${s.length ? "Ninguém neste filtro." : "Nenhum funcionário ativo. Cadastre em Funcionários."}</div>`}</section>\n      <div><section class="panel"><h2>Últimas marcações de hoje</h2>${l.length ? `<ul class="list">${l.slice(0, 12).map(a => `<li class="link" data-dd="${a.r.colabId}" style="cursor:pointer">${a.e && a.e.foto ? `<img src="${a.e.foto}" alt="" class="mini-foto sm">` : `<div class="mini-foto sm vazia">${a.h}</div>`}<div class="t"><div><b>${a.h}</b> · ${esc(a.c ? a.c.nome.split(" ")[0] : "—")}</div><div>${rotMarc(a.i)} · ${origemTxt(a.e)}${a.e && a.e.bio && null != a.e.bio.dist ? ` · ${confianca(a.e.bio.dist)}%` : ""}</div></div>${a.e && a.e.revisao && !a.e.revisado ? '<span class="pill warn">Revisar</span>' : ""}</li>`).join("")}</ul>` : '<div class="empty">Nenhuma marcação hoje ainda.</div>'}</section>\n      <section class="panel"><h2>Atrasados hoje</h2>${c.length ? `<ul class="list">${c.map(a => `<li>${avatar(a.c, 30)}<div class="t"><div>${esc(a.c.nome)}</div><div>Entrou às ${a.m[0]} · previsto ${a.tur ? a.tur.ent : "—"}</div></div><span class="pill bad">${a.atraso} min</span></li>`).join("")}</ul>` : `<div class="empty">Ninguém atrasado. Entrada conforme a escala de cada um, com ${o.tol} min de tolerância.</div>`}</section></div></div>`;
    const h = () => go(S.view);
    $$("[data-aj]", a).forEach(a => a.onclick = () => ajustarPonto(a.dataset.aj, e, h)), 
    $$("[data-dd]", a).forEach(a => a.onclick = () => detalhesDia(a.dataset.dd)), $$("[data-filtro]", a).forEach(a => a.onclick = () => {
        S.tempoFiltro = a.dataset.filtro, h();
    }), $$("[data-ir]", a).forEach(a => a.onclick = () => {
        S.bioAba = a.dataset.ir, go("bio");
    });
    const g = $("#tr-q", a);
    g.oninput = () => {
        S.tempoQ = g.value;
        const a = g.selectionStart;
        h();
        const e = $("#tr-q");
        e && (e.focus(), e.setSelectionRange(a, a));
    };
    const x = $("#tr-totem", a);
    x && (x.onclick = modoTotem);
    const y = $("#tr-man", a);
    y && (y.onclick = () => pontoManual());
    const A = $("#tr-avisar", a);
    A && (A.onclick = () => avisarAusentes(p.map(a => a.c))), $("#tr-csv", a).onclick = () => baixar(`ponto_${e}.csv`, "\ufeffFuncionário;Situação;Marcações;Horas;Atraso (min);Biometria\n" + s.map(a => [ a.c.nome, {
        presente: "Presente",
        saiu: "Saiu",
        ausente: "Ausente",
        folga: a.folga || "Afastado",
        descanso: a.folga || "Folga",
        aguardando: "A entrar"
    }[a.st], a.m.join(" "), !a.m.length || a.m.length % 2 ? "" : hm(horasTrab(a.m)), a.atraso || "", a.face ? "aprovado" === a.face.status ? "Aprovada" : "Pendente" : "Sem" ].map(a => `"${String(a).replace(/"/g, '""')}"`).join(";")).join("\n"), "text/csv;charset=utf-8"), 
    S.relogio = setInterval(() => {
        const a = $("#tr-h");
        a && (a.textContent = hhmmss());
    }, 1e3), S.timer = setInterval(() => {
        $("#modal-root").innerHTML || $(".totem") || document.activeElement === $("#tr-q") || "tempo" !== S.view && ("bio" !== S.view || "hoje" !== (S.bioAba || "hoje")) || go(S.view);
    }, 3e4);
}

async function modoTotem() {
    BIO.setRigor((S.data.config.bio || {}).rigor);
    const a = "revisar" === (S.data.config.bio || {}).falha, e = () => S.data.faces.filter(a => faceOk(a) && colabById(a.colabId) && "desligado" !== colabById(a.colabId).status);
    if (!e().length) return toast("Nenhuma biometria aprovada com prova de vida. Cadastre os rostos em Ponto Biométrico > Biometria.", !0);
    const o = document.createElement("div");
    o.className = "totem", o.innerHTML = `<div class="totem-top"><div class="brand"><img class="marca" src="${LOGO_MARCA}" alt="NEXUM"><span class="brand-sub">Ponto</span></div><span class="sp"></span><div class="totem-h" id="tt-h">${(new Date).toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    })}</div><button class="btn sec sm" id="tt-sair">Sair do totem</button></div>\n    <div class="totem-body"><div class="bio-cam" style="width:min(420px,90vw,calc(62vh * .75))"><video id="tt-v" autoplay playsinline muted></video><div class="bio-oval" id="tt-o"></div><div class="bio-topo">Ponto por reconhecimento facial</div><div class="bio-flash"></div></div>\n    <div class="totem-msg" id="tt-m" role="status">Carregando reconhecimento facial…</div><div class="hint" style="color:#fff;opacity:.6">Uma pessoa por vez. Siga o movimento pedido na tela.</div></div>`, 
    document.body.appendChild(o);
    let t = null, s = !0;
    const i = (a, e = "") => {
        const o = $("#tt-m");
        o && (o.textContent = a, o.className = "totem-msg " + e);
    }, n = a => new Promise(e => setTimeout(e, a));
    let r = null;
    const d = () => {
        s = !1, r && r(), t && t.getTracks().forEach(a => a.stop()), clearInterval(l), o.remove(), 
        go(S.view);
    }, l = setInterval(() => {
        const a = $("#tt-h");
        a && (a.textContent = (new Date).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit"
        }));
    }, 1e4);
    $("#tt-sair").onclick = () => confirmar("Sair do modo totem?", d, "Sair"), i("Abrindo a câmera…");
    const c = BIO.carregar();
    try {
        t = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "user",
                width: {
                    ideal: 640
                },
                height: {
                    ideal: 480
                }
            },
            audio: !1
        });
    } catch (a) {
        return void i("Não foi possível abrir a câmera. Libere a permissão da câmera no navegador.", "bad");
    }
    const p = $("#tt-v");
    p.srcObject = t, await BIO.esperarVideo(p), s && (r = BIO.previa(p, p.parentElement)), 
    i("Preparando o reconhecimento facial…");
    try {
        await c;
    } catch (a) {
        return void i("Não foi possível baixar o reconhecimento facial. Verifique a internet.", "bad");
    }
    const m = (a, e, o) => {
        S.data.bioFalhas.push({
            id: uid(),
            colabId: null,
            em: (new Date).toISOString(),
            motivo: e,
            dist: null != o && isFinite(o) ? +o.toFixed(3) : null,
            foto: a.foto || null
        }), S.data.bioFalhas = S.data.bioFalhas.slice(-300), save("bioFalhas");
    }, u = {};
    for (;s; ) {
        i("Aproxime-se da câmera");
        const o = await BIO.sessao(p, {
            desafios: 1,
            amostras: 2,
            timeout: 3e4,
            parar: () => !s,
            ui: {
                msg: a => i(a),
                oval: a => {
                    const e = $("#tt-o");
                    e && (e.className = "bio-oval" + ("ok" === a ? " ok" : ""));
                },
                prog: () => {}
            }
        });
        if (!s || null === o) return;
        if ("modelo" === o.erro) return void i("O reconhecimento facial falhou. Recarregue o totem.", "bad");
        if ("rosto" === o.erro || !o.descs.length) {
            await n(300);
            continue;
        }
        if (!o.vivo || o.erro) {
            m(o, "troca" === o.erro ? "Troca de rosto durante a verificação no totem" : "Prova de vida não concluída no totem (possível foto ou vídeo)"), 
            i("Não foi possível confirmar. Siga o movimento pedido e tente de novo.", "bad"), 
            await n(3e3);
            continue;
        }
        const t = BIO.identificar(o.descs, e());
        if (!t || !(t.ok || t.duvidoso && a)) {
            m(o, t && t.ambiguo ? "Rosto parecido com mais de uma pessoa no totem" : "Rosto não reconhecido no totem", t && t.dist), 
            i("Rosto não reconhecido. Tente de novo ou procure o RH.", "bad"), await n(3e3);
            continue;
        }
        const r = colabById(t.f.colabId), d = new Date, l = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`, c = iso(hoje());
        if (u[r.id] && Date.now() - u[r.id] < 12e4) {
            i(`${r.nome.split(" ")[0]}, seu ponto já foi registrado agora há pouco.`, "ok"), 
            await n(3e3);
            continue;
        }
        let v = regDia(r.id, c);
        v || (v = {
            id: uid(),
            colabId: r.id,
            data: c,
            marc: []
        }, S.data.ponto.push(v)), v.marc.includes(l) || (v.marc.push(l), v.marc.sort(), 
        v.ev = v.ev || {}, v.ev[l] = {
            origem: "totem",
            foto: o.foto,
            semFoto: !1,
            em: d.toISOString(),
            srv: FB_ON ? "__SRV__" : null,
            bio: {
                status: t.ok ? "ok" : "duvidoso",
                dist: +t.dist.toFixed(3),
                vivo: !0,
                desafios: o.desafios
            },
            revisao: t.ok ? null : "Reconhecimento com baixa confiança no totem"
        }, save("ponto")), u[r.id] = Date.now();
        const b = [ "Entrada", "Saída para intervalo", "Retorno do intervalo", "Saída" ][v.marc.indexOf(l)] || "Marcação";
        i(`Olá, ${r.nome.split(" ")[0]}! ${b} registrada às ${l}.`, "ok"), await n(4e3);
    }
}

function anomalias(a = 30) {
    const e = [], o = iso(hoje()), t = iso(addD(hoje(), -a)), s = inicioControle();
    ativos().filter(a => "pj" !== a.tipo).forEach(i => {
        const n = S.data.ponto.filter(a => a.colabId === i.id && a.data >= t).sort((a, e) => a.data.localeCompare(e.data));
        let r = null;
        n.forEach(a => {
            const t = a.marc.slice().sort(), s = fd(a.data), n = (o, t, s) => e.push({
                g: o,
                c: i,
                data: a.data,
                t: t,
                s: s
            });
            t.length % 2 && a.data < o && n("bad", "Marcação ímpar", `${s}: ${t.join(", ")} — falta uma entrada ou saída`);
            const d = t.length % 2 ? 0 : horasTrab(t);
            if (d > 600 && n("bad", "Jornada acima de 10h", `${s}: ${hm(d)} trabalhadas (art. 59 limita a 2h extras por dia)`), 
            t.length >= 4 && d > 360) {
                const a = minutos(t[2]) - minutos(t[1]);
                a < 60 && n("warn", "Intervalo menor que 1h", `${s}: ${hm(a)} de intervalo (art. 71)`);
            }
            if (2 === t.length && d > 360 && n("warn", "Jornada sem intervalo", `${s}: ${hm(d)} seguidas sem intervalo registrado (art. 71)`), 
            r && r.marc.length >= 2 && t.length) {
                const e = r.marc.slice().sort().pop(), o = 1440 * diffD(pd(r.data), pd(a.data)) + minutos(t[0]) - minutos(e);
                o < 660 && n("warn", "Interjornada menor que 11h", `${fd(r.data)} → ${s}: ${hm(o)} de descanso (art. 66)`);
            }
            Object.entries(a.ev || {}).forEach(([a, e]) => {
                e.revisao && !e.revisado && t.includes(a) && n("warn", "Marcação para revisar", `${s} ${a}: ${e.revisao}`);
            }), a.ajustes && a.ajustes.length > 2 && n("mut", "Muitos ajustes manuais", `${s}: ${a.ajustes.length} ajustes no mesmo dia`), 
            r = a;
        });
        for (let o = 1; o <= Math.min(a, 7); o++) {
            const a = addD(hoje(), -o), t = iso(a);
            pd(i.admissao) > a || t < s || (!ESC_DIA(a, i) || regDia(i.id, t) || emFolga(i, t) || e.push({
                g: "bad",
                c: i,
                data: t,
                t: "Dia sem registro",
                s: `${fd(t)} (${a.toLocaleDateString("pt-BR", {
                    weekday: "long"
                })}) sem nenhuma marcação`
            }));
        }
    });
    const i = {
        bad: 0,
        warn: 1,
        mut: 2
    };
    return e.sort((a, e) => i[a.g] - i[e.g] || e.data.localeCompare(a.data));
}

const revisoesPend = () => {
    const a = [];
    return S.data.ponto.forEach(e => Object.entries(e.ev || {}).forEach(([o, t]) => {
        t.revisao && !t.revisado && e.marc.includes(o) && a.push({
            r: e,
            h: o,
            e: t
        });
    })), a.sort((a, e) => e.r.data.localeCompare(a.r.data));
};

function vBio(a, e = S.bioAba || "hoje") {
    S.bioAba = e;
    const o = anomalias(30).filter(a => "bad" === a.g).length, t = revisoesPend().length, s = S.data.faces.filter(a => "pendente" === a.status).length, i = S.data.dispositivos.reduce((a, e) => a + Object.keys(e.pedidos || {}).length, 0), n = [ [ "hoje", "Hoje" ], [ "cal", "Calendário de batidas" ], [ "monitor", "IA Monitor", o ], [ "revisao", "Revisão", t ], [ "faces", "Biometria", s ], [ "mensal", "Mensal e fechamento" ], [ "justif", "Justificativas", S.data.solic.filter(a => "pendente" === a.status && [ "ajuste_ponto", "atestado" ].includes(a.tipo)).length ], [ "geo", "Geolocalização" ], [ "falhas", "Falhas de biometria", S.data.bioFalhas.filter(a => a.em >= iso(addD(hoje(), -7))).length ], [ "aparelhos", "Celulares", i ], [ "analise", "Análise IA" ], [ "conf", "Configurar" ] ];
    a.innerHTML = `<div class="tabs">${n.map(([a, o, t]) => `<button class="${a === e ? "on" : ""}" data-a="${a}">${o}${t ? ` <span class="bdg" style="margin:0 0 0 4px">${t}</span>` : ""}</button>`).join("")}</div><div id="bi"></div>`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => {
        clearInterval(S.timer), clearInterval(S.relogio), vBio(a, e.dataset.a);
    });
    const r = $("#bi", a), d = podeEditar(), l = () => vBio(a, e), c = S.data.config;
    if ("cal" === e) return calBatidas(r);
    if ("hoje" === e) return vTempo(r);
    if ("monitor" === e) {
        const a = anomalias(30), e = S.monFiltro || "todos", o = a.filter(a => "todos" === e || a.g === e);
        r.innerHTML = `<div class="row" style="margin-bottom:14px">${[ [ "todos", `Todos (${a.length})` ], [ "bad", `Críticos (${a.filter(a => "bad" === a.g).length})` ], [ "warn", `Atenção (${a.filter(a => "warn" === a.g).length})` ], [ "mut", "Informativos" ] ].map(([a, o]) => `<button class="btn ${a === e ? "" : "sec"} sm" data-mf="${a}">${o}</button>`).join("")}<span class="sp"></span><span class="hint">Últimos 30 dias · feriados não são considerados</span></div>\n      ${o.length ? `<section class="panel"><ul class="list">${o.slice(0, 200).map(a => `<li>${avatar(a.c, 32)}<div class="t"><div>${esc(a.c.nome)} · ${esc(a.t)}</div><div>${esc(a.s)}</div></div><span class="pill ${"bad" === a.g ? "bad" : "warn" === a.g ? "warn" : "mut"}">${"bad" === a.g ? "Crítico" : "warn" === a.g ? "Atenção" : "Info"}</span>${d ? `<button class="btn ghost sm" data-aj="${a.c.id}|${a.data}">Ajustar</button>` : ""}</li>`).join("")}</ul></section>` : '<div class="panel empty"><b>Nenhuma inconsistência encontrada</b>O monitor verifica marcações ímpares, jornadas acima de 10h, intervalo e interjornada abaixo do mínimo legal, dias sem registro e marcações pendentes de revisão.</div>'}`, 
        $$("[data-mf]", r).forEach(a => a.onclick = () => {
            S.monFiltro = a.dataset.mf, l();
        }), $$("[data-aj]", r).forEach(a => a.onclick = () => {
            const [e, o] = a.dataset.aj.split("|");
            ajustarPonto(e, o, l);
        });
    }
    if ("revisao" === e) {
        const a = revisoesPend();
        r.innerHTML = a.length ? `<p class="hint" style="margin-top:0">Compare a foto do registro com a biometria cadastrada antes de decidir.</p><div class="rev-grid">${a.map(({r: a, h: e, e: o}) => {
            const t = colabById(a.colabId) || {
                nome: "—"
            }, s = S.data.faces.find(e => e.colabId === a.colabId);
            return `<section class="panel rev">\n        <div class="row" style="flex-wrap:nowrap"><div class="rev-fotos">${o.foto ? `<figure><img src="${o.foto}" alt="Foto do registro"><figcaption>Registro</figcaption></figure>` : '<figure><div class="rev-sem">Sem foto</div><figcaption>Registro</figcaption></figure>'}${s && s.foto ? `<figure><img src="${s.foto}" alt="Foto cadastrada"><figcaption>Cadastro</figcaption></figure>` : ""}</div></div>\n        <b>${esc(t.nome)}</b><div class="hint">${fd(a.data)} às ${e} · ${"totem" === o.origem ? "Totem" : "Portal"}${o.bio && null != o.bio.dist ? ` · confiança ${confianca(o.bio.dist)}%` : ""}</div>\n        <p class="pill warn" style="white-space:normal;margin:8px 0">${esc(o.revisao)}</p>\n        ${o.geo ? `<div class="hint"><a href="https://www.google.com/maps?q=${o.geo.lat},${o.geo.lng}" target="_blank" rel="noopener">Ver no mapa</a>${o.cerca ? ` · ${o.cerca.dist} m de ${esc(o.cerca.loja)}` : ""}</div>` : ""}\n        ${d ? `<div class="row" style="margin-top:12px"><button class="btn sec sm" data-an="${a.id}|${e}" style="color:var(--bad)">Anular marcação</button><span class="sp"></span><button class="btn sm" data-ap="${a.id}|${e}">Aprovar</button></div>` : ""}</section>`;
        }).join("")}</div>` : '<div class="panel empty"><b>Nada para revisar</b>Marcações com reconhecimento duvidoso, sem foto, fora da cerca ou sem localização aparecem aqui.</div>';
        const e = (a, e) => {
            const [o, t] = a.split("|"), s = S.data.ponto.find(a => a.id === o), i = colabById(s.colabId);
            s.ev[t].revisado = e ? "aprovada" : "anulada", s.ev[t].revisadoPor = S.user.nome, 
            e || (s.marc = s.marc.filter(a => a !== t)), save("ponto"), audit(`${e ? "Aprovou" : "Anulou"} marcação de ${i ? i.nome : "—"} em ${fd(s.data)} ${t}`), 
            l();
        };
        $$("[data-ap]", r).forEach(a => a.onclick = () => e(a.dataset.ap, !0)), $$("[data-an]", r).forEach(a => a.onclick = () => confirmar("Anular esta marcação? Ela deixa de contar no ponto.", () => e(a.dataset.an, !1), "Anular", !0));
    }
    if ("faces" === e) {
        const e = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome)), o = a => S.data.faces.find(e => e.colabId === a.id), t = e.filter(a => faceOk(o(a))).length, s = e.filter(a => o(a) && "pendente" === o(a).status && !0 === o(a).vivo).length, i = e.filter(a => o(a) && !0 !== o(a).vivo).length, n = "foto" === (c.bio || {}).modo;
        r.innerHTML = `${n ? '<div class="banner" style="border-radius:10px;margin-bottom:14px;background:var(--bad-s);color:var(--bad)"><b>O ponto está no modo somente foto:</b> o sistema não confere quem é a pessoa, então qualquer um consegue bater o ponto de outro funcionário. <button class="btn sm" id="fc-cf" style="margin-left:8px">Ativar reconhecimento facial</button></div>' : ""}\n      ${i ? `<div class="banner" style="border-radius:10px;margin-bottom:14px"><b>${i} cadastro${i > 1 ? "s" : ""} antigo${i > 1 ? "s" : ""}</b> feito${i > 1 ? "s" : ""} sem a prova de vida ao vivo. Como não dá para garantir de quem é o rosto, ${i > 1 ? "eles não valem mais" : "ele não vale mais"}: refaça o cadastro.</div>` : ""}\n      <div class="row" style="margin-bottom:14px;align-items:center"><span class="pill ok">${t} aprovada${1 === t ? "" : "s"}</span><span class="pill warn">${s} aguardando</span><span class="pill mut">${e.length - t - s} sem cadastro válido</span><span class="sp"></span>${d ? '<button class="btn" id="fc-novo">Cadastrar biometria</button>' : ""}</div>\n      ${e.length ? `<div class="tbl-wrap"><table><thead><tr><th>Colaborador</th><th>Biometria</th><th>Origem</th><th></th></tr></thead><tbody>${e.map(a => {
            const e = o(a), t = e && !0 !== e.vivo;
            return `<tr>\n        <td><div class="name-cell">${avatar(a)}<div><b>${esc(a.nome)}</b><small>${esc(a.cargo || "")}</small></div></div></td>\n        <td>${e ? t ? '<span class="pill bad">Cadastro antigo: refazer</span>' : "aprovado" === e.status ? `<span class="pill ok">Aprovada</span> <span class="hint">prova de vida · ${e.descs.length} amostras</span>` : '<span class="pill warn">Aguardando aprovação</span>' : '<span class="pill mut">Sem cadastro</span>'}</td>\n        <td>${e ? ("portal" === e.origem ? "Portal" : "RH") + " · " + new Date(e.em).toLocaleDateString("pt-BR") : "—"}</td>\n        <td class="n" style="white-space:nowrap">${d ? e && !t && "pendente" === e.status ? `<button class="btn ghost sm" data-fr="${a.id}" style="color:var(--bad)">Recusar</button><button class="btn sm" data-fa="${a.id}">Ver e aprovar</button>` : `${!e || t ? `<button class="btn ghost sm" data-fl="${a.id}">Enviar link</button>` : ""}<button class="btn ${e && !t ? "ghost" : "sec"} sm" data-fn="${a.id}">${e ? "Refazer" : "Cadastrar"}</button>${e ? `<button class="btn ghost sm" data-fx="${a.id}" style="color:var(--bad)">Remover</button>` : ""}` : ""}</td></tr>`;
        }).join("")}</tbody></table></div>` : `<div class="panel empty"><b>Nenhum funcionário cadastrado ainda</b>Cadastre os funcionários primeiro; depois volte aqui para cadastrar o rosto de cada um.${d ? '<div style="margin-top:14px"><button class="btn" id="fc-colab">Cadastrar funcionário</button></div>' : ""}</div>`}\n      <p class="note">Todo cadastro é feito ao vivo: a tela pede movimentos sorteados (virar o rosto, abrir a boca ou piscar), então foto ou vídeo de outra pessoa não serve. Um mesmo rosto não pode ser cadastrado para duas pessoas. Para aprovar, você confere a foto e confirma que é o funcionário.</p>`;
        const p = a => a.nome.split(" ")[0], m = (a, e) => {
            S.data.faces = S.data.faces.filter(e => e.colabId !== a.id), S.data.faces.push({
                id: a.id,
                colabId: a.id,
                descs: e.descs,
                foto: e.foto,
                status: "aprovado",
                origem: "rh",
                vivo: !0,
                desafios: e.desafios,
                em: (new Date).toISOString(),
                aprovadoPor: S.user.nome
            }), save("faces"), audit(`Cadastrou biometria facial de ${a.nome}`);
        }, u = a => "camera" === a.erro ? "Não foi possível abrir a câmera. Libere a permissão da câmera no navegador." : "modelo" === a.erro ? "Não foi possível baixar o reconhecimento facial. Verifique a internet." : "troca" === a.erro ? "O rosto mudou durante o cadastro. Só uma pessoa pode aparecer na câmera." : "vivo" === a.erro ? "Os movimentos pedidos não foram concluídos. Tente de novo seguindo as instruções da tela." : a.erro || a.descs.length < 5 ? "Não foi possível ler o rosto com nitidez. Tente com mais luz e o rosto centralizado no oval." : "", v = a => `<div class="pill bad" style="white-space:normal;display:block;margin:12px 0 0"><b>Este rosto já está cadastrado para ${a.map(a => esc((colabById(a.f.colabId) || {
            nome: "outra pessoa"
        }).nome)).join(", ")}.</b> Um mesmo rosto não pode ser de duas pessoas. Isso costuma indicar cadastro no funcionário errado ou uma tentativa de bater ponto pelo colega.</div>`, b = (a, e) => {
            const o = BIO.semelhantes(e.descs, S.data.faces, a.id);
            modal(`Confirmar cadastro — ${a.nome}`, `<div style="text-align:center"><img src="${e.foto}" alt="Rosto capturado" style="width:190px;border-radius:12px"></div>\n        ${o.length ? v(o) : `<p style="margin:14px 0 0;text-align:center">Confirme que a pessoa que acabou de fazer o cadastro é <b>${esc(a.nome)}</b>. Ao confirmar, você atesta a identidade dela e o rosto já fica aprovado.</p>`}`, {
                size: "sm",
                foot: o.length ? '<button class="btn" data-close>Entendi</button>' : '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cc-ok">Sim, é essa pessoa. Cadastrar</button>',
                onMount: o => {
                    const t = $("#cc-ok", o);
                    t && (t.onclick = () => {
                        m(a, e), closeModal(), toast(`Biometria de ${p(a)} cadastrada e aprovada.`), l();
                    });
                }
            });
        }, f = async a => {
            const e = await BIO.capturar({
                titulo: `Cadastro facial — ${p(a)}`,
                desafios: 2,
                amostras: 4
            });
            if (!e) return;
            const o = e.vivo && !e.erro ? "" : u(e);
            if (o) return toast(o, !0);
            b(a, e);
        }, h = (a = "") => {
            if (!e.length) return toast("Cadastre um funcionário primeiro.", !0);
            const t = a => {
                const e = o(a);
                return `${a.nome}${e ? !0 !== e.vivo ? " — cadastro antigo (refazer)" : "aprovado" === e.status ? " — já cadastrada" : " — aguardando aprovação" : ""}`;
            }, s = a || (e.find(a => !o(a) || !0 !== o(a).vivo) || e[0]).id;
            modal("Cadastrar biometria", `<div class="fld"><label for="cb-c">Funcionário</label><select class="inp" id="cb-c">${opts(e.map(a => [ a.id, t(a) ]), s)}</select></div>\n        <div id="cb-av"></div>\n        <p style="font-weight:600;margin:16px 0 10px">Como deseja cadastrar?</p>\n        <div class="bio-opcoes"><button class="bio-op" id="cb-cam"><span class="bio-op-ic">${I.p(ICO.bio)}</span><b>Pela câmera, agora</b><span>O funcionário fica sozinho na frente do computador e segue as instruções da tela: virar o rosto, abrir a boca ou piscar. Leva uns 15 segundos.</span></button>\n          <button class="bio-op" id="cb-link"><span class="bio-op-ic">${I.p('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>')}</span><b>Enviar link para o celular</b><span>O funcionário cadastra o próprio rosto pelo portal, de onde estiver. Depois você confere a foto e aprova.</span></button></div>\n        <p class="note" style="margin-bottom:0">Não há como cadastrar por foto enviada: uma foto não prova que a pessoa está presente. O cadastro só vale se for feito ao vivo.</p>`, {
                onMount: a => {
                    const e = () => colabById($("#cb-c", a).value), t = () => {
                        const t = e(), s = o(t);
                        $("#cb-av", a).innerHTML = s ? `<p class="pill ${!0 !== s.vivo ? "bad" : "aprovado" === s.status ? "ok" : "warn"}" style="white-space:normal;margin:4px 0 0">${!0 !== s.vivo ? "Este cadastro é antigo (sem prova de vida). Cadastrar de novo substitui o atual." : "aprovado" === s.status ? "Este funcionário já tem biometria. Cadastrar de novo substitui a atual." : "Este funcionário enviou o rosto pelo portal. Cadastrar aqui substitui o envio e já aprova."}</p>` : "";
                    };
                    $("#cb-c", a).onchange = t, t(), $("#cb-cam", a).onclick = () => {
                        const a = e();
                        closeModal(), f(a);
                    }, $("#cb-link", a).onclick = () => {
                        const a = e();
                        closeModal(!0), enviarLinkBio(a);
                    };
                }
            });
        }, g = $("#fc-novo", r);
        g && (g.onclick = () => h());
        const x = $("#fc-cf", r);
        x && (x.onclick = () => vBio(a, "conf"));
        const y = $("#fc-colab", r);
        y && (y.onclick = () => {
            go("colab"), formColab();
        }), $$("[data-fn]", r).forEach(a => a.onclick = () => h(a.dataset.fn)), $$("[data-fl]", r).forEach(a => a.onclick = () => enviarLinkBio(colabById(a.dataset.fl))), 
        $$("[data-fa]", r).forEach(a => a.onclick = () => {
            const e = S.data.faces.find(e => e.colabId === a.dataset.fa), o = colabById(a.dataset.fa), t = BIO.semelhantes(e.descs, S.data.faces, o.id), s = BIO.consistencia(e.descs), i = t.length || !s.ok;
            modal(`Aprovar biometria — ${o.nome}`, `<div style="text-align:center"><img src="${e.foto}" alt="Rosto enviado pelo funcionário" style="width:200px;border-radius:12px"></div>\n        ${t.length ? v(t) : ""}${s.ok ? "" : '<div class="pill bad" style="white-space:normal;display:block;margin:12px 0 0"><b>As imagens deste cadastro não parecem ser da mesma pessoa.</b> Recuse e peça para refazer, com só uma pessoa na frente da câmera.</div>'}\n        ${i ? "" : `<p style="margin:14px 0 0;text-align:center">Confirme que a foto é de <b>${esc(o.nome)}</b>. Ao aprovar, você atesta a identidade: depois disso o ponto só é aceito com esse rosto.</p><p class="hint" style="text-align:center;margin:6px 0 0">Verificado ao vivo: prova de vida concluída e nenhum outro funcionário com esse rosto.</p>`}`, {
                size: "sm",
                foot: i ? '<button class="btn sec" data-close>Fechar</button>' : '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="fa-ok">Sim, é essa pessoa. Aprovar</button>',
                onMount: a => {
                    const t = $("#fa-ok", a);
                    t && (t.onclick = () => {
                        e.status = "aprovado", e.aprovadoPor = S.user.nome, e.aprovadoEm = (new Date).toISOString(), 
                        save("faces"), audit(`Aprovou biometria de ${o.nome}`), closeModal(), toast("Biometria aprovada."), 
                        l();
                    });
                }
            });
        }), $$("[data-fr],[data-fx]", r).forEach(a => a.onclick = () => {
            const e = a.dataset.fr || a.dataset.fx, o = colabById(e);
            confirmar(`Remover a biometria de <b>${esc(o.nome)}</b>? Ele precisará cadastrar de novo.`, () => {
                S.data.faces = S.data.faces.filter(a => a.colabId !== e), save("faces"), audit(`Removeu biometria de ${o.nome}`), 
                l();
            }, "Remover", !0);
        });
    }
    if ("mensal" === e) {
        const a = S.bioComp || iso(hoje()).slice(0, 7), [e, o] = a.split("-").map(Number), t = new Date(e, o, 0).getDate(), s = (c.fechamentos || {})[a], i = inicioControle(), n = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome)).map(s => {
            let n = 0, r = 0, d = 0, l = 0, c = 0;
            for (let a = 1; a <= t; a++) {
                const t = new Date(e, o - 1, a), p = iso(t);
                if (t >= hoje() || pd(s.admissao) > t || p < i) continue;
                const m = regDia(s.id, p), u = m ? m.marc : [], v = emFolga(s, p);
                u.length ? (d++, u.length % 2 ? c++ : n += horasTrab(u), r += ESC_DIA(t, s)) : ESC_DIA(t, s) && !v && l++;
            }
            const p = revisoesPend().filter(e => e.r.colabId === s.id && e.r.data.startsWith(a)).length;
            return {
                c: s,
                trab: n,
                prev: r,
                dias: d,
                falt: l,
                imp: c,
                rev: p,
                saldo: n - r
            };
        }), p = n.reduce((a, e) => a + e.imp + e.rev, 0);
        r.innerHTML = `<div class="row" style="margin-bottom:14px"><input class="inp" type="month" id="bm-c" value="${a}" style="width:auto" aria-label="Mês"><span class="sp"></span>\n        ${s ? `<span class="pill ok">Fechado por ${esc(s.por)} em ${new Date(s.em).toLocaleDateString("pt-BR")}</span>` : '<span class="pill warn">Aberto</span>'}\n        <button class="btn sec sm" id="bm-pr">Imprimir espelhos</button>${s && d ? '<button class="btn sec sm" id="bm-co">Cobrar assinaturas</button>' : ""}${d ? s ? '<button class="btn sec sm" id="bm-ra">Reabrir mês</button>' : '<button class="btn sm" id="bm-fe">Fechar mês</button>' : ""}</div>\n      <div class="tbl-wrap"><table><thead><tr><th>Colaborador</th><th class="n">Dias</th><th class="n">Trabalhadas</th><th class="n">Previstas</th><th class="n">Saldo</th><th class="n">Faltas</th><th class="n">Pendências</th><th>Espelho</th></tr></thead><tbody>\n      ${n.map(e => `<tr><td><b>${esc(e.c.nome)}</b></td><td class="n">${e.dias}</td><td class="n">${hm(e.trab)}</td><td class="n">${hm(e.prev)}</td><td class="n" style="color:${e.saldo > 0 ? "var(--ok)" : e.saldo < 0 ? "var(--bad)" : "inherit"}">${e.saldo > 0 ? "+" : ""}${hm(e.saldo)}</td><td class="n">${e.falt || ""}</td><td class="n">${e.imp + e.rev ? `<span class="pill warn">${e.imp + e.rev}</span>` : ""}</td><td>${espelhoAssinado(e.c.id, a) ? '<span class="pill ok">Assinado</span>' : s ? '<span class="pill warn">Pendente</span>' : '<span class="hint">após fechar</span>'}</td></tr>`).join("")}</tbody></table></div>\n      <p class="note">Fechar o mês trava os ajustes de ponto do período. Resolva as pendências (marcações ímpares e revisões) antes de fechar.</p>`, 
        $("#bm-c", r).onchange = a => {
            S.bioComp = a.target.value, l();
        }, $("#bm-pr", r).onclick = () => printDoc(`Espelhos ${a}`, n.map(e => espelhoProf(e.c, a)).join('<div class="pb"></div>'));
        const m = $("#bm-fe", r);
        m && (m.onclick = () => confirmar(`${p ? `<b>Há ${p} pendência(s) no mês.</b> ` : ""}Fechar o ponto de ${mesNome(a)}? Os ajustes ficam travados.`, () => {
            c.fechamentos = {
                ...c.fechamentos || {},
                [a]: {
                    em: (new Date).toISOString(),
                    por: S.user.nome
                }
            }, save("config"), audit(`Fechou o ponto de ${mesNome(a)}`);
            try {
                const e = n.map(a => a.c).filter(e => e.portal && e.portal.ativo && !espelhoAssinado(e.id, a));
                e.forEach(e => S.data.chat.push({
                    id: uid(),
                    colabId: e.id,
                    de: "rh",
                    texto: `Olá, ${e.nome.split(" ")[0]}! O espelho de ponto de ${mesNome(a)} foi fechado e está pronto para você conferir e assinar no portal, em "Espelho de ponto".`,
                    em: (new Date).toISOString(),
                    por: S.user.nome,
                    lido: !1
                })), e.length && (save("chat"), toast(`Espelho enviado para assinatura de ${e.length} funcionário(s).`));
            } catch (a) {}
            l();
        }, "Fechar mês"));
        const u = $("#bm-co", r);
        u && (u.onclick = () => cobrarEspelhos(a, n.map(a => a.c)));
        const v = $("#bm-ra", r);
        v && (v.onclick = () => {
            const e = {
                ...c.fechamentos || {}
            };
            delete e[a], c.fechamentos = e, save("config"), audit(`Reabriu o ponto de ${mesNome(a)}`), 
            l();
        });
    }
    if ("justif" === e) {
        const a = S.data.solic.filter(a => "pendente" === a.status && [ "ajuste_ponto", "atestado" ].includes(a.tipo)).sort((a, e) => a.criadoEm.localeCompare(e.criadoEm));
        r.innerHTML = a.length ? `<div class="tbl-wrap"><table><thead><tr><th>Pedido em</th><th>Colaborador</th><th>Tipo</th><th>Detalhes</th><th></th></tr></thead><tbody>${a.map(a => `<tr><td>${new Date(a.criadoEm).toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
        })}</td><td><b>${esc((colabById(a.colabId) || {}).nome || "—")}</b></td><td>${TIPOS_SOLIC[a.tipo]}</td><td>${esc(resumoSolic(a))}</td><td class="n">${d ? `<button class="btn sm" data-dec="${a.id}">Decidir</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Nenhuma justificativa pendente</b>Pedidos de ajuste de ponto e atestados enviados pelo portal aparecem aqui.</div>', 
        $$("[data-dec]", r).forEach(a => a.onclick = () => decidirSolic(S.data.solic.find(e => e.id === a.dataset.dec), l));
    }
    if ("geo" === e) {
        const a = c.lojas || [], e = c.cerca || {
            modo: "alertar"
        }, o = [];
        S.data.ponto.filter(a => a.data === iso(hoje())).forEach(a => Object.entries(a.ev || {}).forEach(([e, t]) => {
            a.marc.includes(e) && "portal" === t.origem && o.push({
                r: a,
                h: e,
                e: t
            });
        })), r.innerHTML = `<div class="cols"><section class="panel"><h2>Lojas e cerca virtual</h2>\n        ${a.length ? `<ul class="list">${a.map(a => `<li><div class="t"><div>${esc(a.nome)}</div><div>${isFinite(+a.lat) && +a.lat ? `${(+a.lat).toFixed(5)}, ${(+a.lng).toFixed(5)} · raio ${a.raio || 150} m` : "Sem localização: a cerca virtual não vale para esta loja"}</div></div>${isFinite(+a.lat) && +a.lat ? `<a class="btn ghost sm" href="https://www.google.com/maps?q=${a.lat},${a.lng}" target="_blank" rel="noopener">Mapa</a>` : ""}${d ? `<button class="btn ghost sm" data-lx="${a.id}" style="color:var(--bad)">Excluir</button>` : ""}</li>`).join("")}</ul>` : '<p class="hint">Sem lojas cadastradas: a localização é registrada, mas não é conferida.</p>'}\n        ${d ? `<div class="grid" style="margin-top:14px"><div class="fld full"><label for="lj-n">Nome da loja</label><input class="inp" id="lj-n" placeholder="Ex.: Loja Centro"></div>\n          <div class="fld"><label for="lj-a">Latitude</label><input class="inp" id="lj-a" inputmode="decimal"></div><div class="fld"><label for="lj-o">Longitude</label><input class="inp" id="lj-o" inputmode="decimal"></div>\n          <div class="fld"><label for="lj-r">Raio (metros)</label><input class="inp" id="lj-r" type="number" min="30" value="150"></div></div>\n          <div class="row"><button class="btn sec sm" id="lj-aqui">Usar minha localização</button><span class="sp"></span><button class="btn sm" id="lj-ok">Adicionar loja</button></div>\n          <div class="fld" style="margin-top:16px"><label for="lj-m">Fora da cerca</label><select class="inp" id="lj-m">${opts([ [ "alertar", "Registrar e mandar para revisão" ], [ "bloquear", "Não permitir o registro" ] ], e.modo)}</select></div>` : ""}\n      </section>\n      <section class="panel"><h2>Registros de hoje pelo portal</h2>${o.length ? `<ul class="list">${o.map(({r: a, h: e, e: o}) => `<li><div class="t"><div>${esc((colabById(a.colabId) || {}).nome || "—")} · ${e}</div><div>${o.cerca ? `${o.cerca.dist} m de ${esc(o.cerca.loja)}` : o.geo ? "Sem loja para comparar" : "Localização não informada"}</div></div>${o.cerca ? o.cerca.dentro ? '<span class="pill ok">Dentro</span>' : '<span class="pill bad">Fora</span>' : '<span class="pill mut">—</span>'}${o.geo ? `<a class="btn ghost sm" href="https://www.google.com/maps?q=${o.geo.lat},${o.geo.lng}" target="_blank" rel="noopener">Mapa</a>` : ""}</li>`).join("")}</ul>` : '<div class="empty">Nenhum registro pelo portal hoje.</div>'}</section></div>`;
        const t = $("#lj-aqui", r);
        t && (t.onclick = () => {
            if (!navigator.geolocation) return toast("Este navegador não informa a localização.", !0);
            navigator.geolocation.getCurrentPosition(a => {
                $("#lj-a", r).value = a.coords.latitude.toFixed(6), $("#lj-o", r).value = a.coords.longitude.toFixed(6), 
                toast(`Localização capturada (±${Math.round(a.coords.accuracy)} m).`);
            }, () => toast("Permita o acesso à localização no navegador.", !0), {
                enableHighAccuracy: !0,
                timeout: 1e4
            });
        });
        const s = $("#lj-ok", r);
        s && (s.onclick = () => {
            const e = $("#lj-n", r).value.trim(), o = num($("#lj-a", r).value), t = num($("#lj-o", r).value), s = parseInt($("#lj-r", r).value) || 150;
            if (!e || !o || !t || Math.abs(o) > 90 || Math.abs(t) > 180) return toast("Informe nome, latitude e longitude válidas.", !0);
            c.lojas = [ ...a, {
                id: uid(),
                nome: e,
                lat: o,
                lng: t,
                raio: Math.max(30, s)
            } ], save("config"), atualizarTopo(), audit(`Cadastrou a loja ${e} na cerca virtual`), 
            l();
        });
        const i = $("#lj-m", r);
        i && (i.onchange = () => {
            c.cerca = {
                modo: i.value
            }, save("config"), toast("Regra da cerca salva.");
        }), $$("[data-lx]", r).forEach(e => e.onclick = () => confirmar("Excluir esta loja da cerca virtual?", () => {
            c.lojas = a.filter(a => a.id !== e.dataset.lx), save("config"), l();
        }, "Excluir", !0)), painelExterno(r, l);
    }
    if ("aparelhos" === e) {
        const e = {
            exigir: !0,
            primeiroAuto: !0,
            ...c.dispositivo || {}
        }, o = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome)), t = a => S.data.dispositivos.find(e => e.colabId === a.id) || {}, s = [];
        S.data.dispositivos.forEach(a => Object.entries(a.pedidos || {}).forEach(([e, o]) => {
            const t = colabById(a.colabId);
            t && s.push({
                c: t,
                h: e,
                p: o
            });
        }));
        const i = a => a ? new Date(a).toLocaleDateString("pt-BR") : "";
        r.innerHTML = `${e.exigir ? "" : '<div class="banner" style="border-radius:10px;margin-bottom:14px;background:var(--bad-s);color:var(--bad)"><b>O celular cadastrado está desligado:</b> o funcionário consegue bater ponto de qualquer aparelho. <button class="btn sm" id="ap-cf" style="margin-left:8px">Ligar</button></div>'}\n      <p class="hint" style="margin-top:0">Cada funcionário só bate ponto pelo celular aprovado. ${e.primeiroAuto ? "O primeiro celular usado é aprovado automaticamente; outro aparelho chega aqui como pedido." : "Todo celular novo chega aqui como pedido para você aprovar."} Se a pessoa trocar de celular ou limpar os dados do navegador, é só aprovar o novo aparelho.</p>\n      ${s.length ? `<section class="panel" style="border-color:var(--warn)"><h2>Pedidos de aprovação (${s.length})</h2><ul class="list">${s.map(a => `<li>${avatar(a.c, 32)}<div class="t"><div>${esc(a.c.nome)}</div><div>${esc(a.p.nome || "Aparelho")} · pedido em ${i(a.p.em)}</div></div>${podeEditar() ? `<button class="btn ghost sm" data-apr="${a.c.id}|${a.h}" style="color:var(--bad)">Recusar</button><button class="btn sm" data-apa="${a.c.id}|${a.h}">Aprovar</button>` : ""}</li>`).join("")}</ul></section>` : ""}\n      ${o.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Celular de ponto aprovado</th><th></th></tr></thead><tbody>${o.map(a => {
            const e = Object.entries(t(a).aparelhos || {});
            return `<tr><td><div class="name-cell">${avatar(a)}<div><b>${esc(a.nome)}</b><small>${esc(a.cargo || "")}</small></div></div></td>\n        <td>${e.length ? e.map(([e, o]) => `<div class="row" style="gap:6px;flex-wrap:nowrap"><span class="pill ok">${esc(o.nome || "Aparelho")}</span><span class="hint">desde ${i(o.em)}</span>${podeEditar() ? `<button class="btn ghost sm" data-apx="${a.id}|${e}" style="color:var(--bad);padding:2px 6px" aria-label="Remover ${esc(o.nome || "aparelho")}">Remover</button>` : ""}</div>`).join("") : '<span class="pill mut">Nenhum ainda</span>'}</td><td></td></tr>`;
        }).join("")}</tbody></table></div>` : '<div class="panel empty">Nenhum funcionário ativo.</div>'}`;
        const n = (a, e, o) => {
            let t = S.data.dispositivos.find(e => e.colabId === a);
            t || (t = {
                id: a,
                colabId: a,
                aparelhos: {},
                pedidos: {}
            }, S.data.dispositivos.push(t)), t.aparelhos = {
                ...t.aparelhos || {}
            }, t.pedidos = {
                ...t.pedidos || {}
            }, e(t), save("dispositivos"), audit(`${o} — ${(colabById(a) || {}).nome}`), l();
        };
        $$("[data-apa]", r).forEach(a => a.onclick = () => {
            const [e, o] = a.dataset.apa.split("|"), t = colabById(e), s = S.data.dispositivos.find(a => a.colabId === e), i = s.pedidos[o], r = Object.keys(s.aparelhos || {}).length;
            modal("Aprovar celular", `<p style="margin-top:0">Aprovar <b>${esc(i.nome || "este aparelho")}</b> para ${esc(t.nome)} bater ponto?</p>${r ? '<label class="row hint" style="gap:6px"><input type="checkbox" id="ap-sub" checked> Substituir o celular aprovado anterior (recomendado: um aparelho por pessoa)</label>' : ""}<p class="hint">Confirme com o funcionário que o aparelho é dele. Aprovar o celular de um colega permitiria bater ponto por ele.</p>`, {
                size: "sm",
                foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ap-ok">Aprovar</button>',
                onMount: a => $("#ap-ok", a).onclick = () => {
                    const t = $("#ap-sub", a) && $("#ap-sub", a).checked;
                    closeModal(), n(e, a => {
                        t && (a.aparelhos = {}), a.aparelhos[o] = {
                            nome: i.nome,
                            em: (new Date).toISOString(),
                            aprovadoPor: S.user.nome
                        }, delete a.pedidos[o];
                    }, "Aprovou celular de ponto"), toast("Celular aprovado.");
                }
            });
        }), $$("[data-apr]", r).forEach(a => a.onclick = () => {
            const [e, o] = a.dataset.apr.split("|");
            n(e, a => {
                delete a.pedidos[o];
            }, "Recusou celular de ponto");
        }), $$("[data-apx]", r).forEach(a => a.onclick = () => {
            const [e, o] = a.dataset.apx.split("|"), t = colabById(e);
            confirmar(`Remover este celular de <b>${esc(t.nome)}</b>? Ele não conseguirá mais bater ponto por esse aparelho.`, () => n(e, a => {
                delete a.aparelhos[o];
            }, "Removeu celular de ponto"), "Remover", !0);
        });
        const d = $("#ap-cf", r);
        d && (d.onclick = () => vBio(a, "conf"));
    }
    if ("falhas" === e) {
        const a = S.data.bioFalhas.slice().sort((a, e) => e.em.localeCompare(a.em)).slice(0, 150);
        r.innerHTML = a.length ? `<div class="row" style="margin-bottom:12px"><span class="hint">Tentativas recusadas pelo reconhecimento facial.</span><span class="sp"></span>${d ? '<button class="btn sec sm" id="fl-lp">Apagar com mais de 30 dias</button>' : ""}</div>\n      <section class="panel"><ul class="list">${a.map(a => `<li>${a.foto ? `<img src="${a.foto}" alt="" style="width:48px;height:60px;object-fit:cover;border-radius:6px">` : '<div class="av">?</div>'}<div class="t"><div>${esc(a.colabId ? (colabById(a.colabId) || {}).nome || "—" : "Não identificado")}</div><div>${new Date(a.em).toLocaleString("pt-BR")} · ${esc(a.motivo)}${null != a.dist ? ` · confiança ${confianca(a.dist)}%` : ""}</div></div></li>`).join("")}</ul></section>` : '<div class="panel empty"><b>Nenhuma falha registrada</b>Quando o rosto não confere ou a piscada não é detectada, a tentativa fica registrada aqui com a foto.</div>';
        const e = $("#fl-lp", r);
        e && (e.onclick = () => {
            S.data.bioFalhas = S.data.bioFalhas.filter(a => a.em >= iso(addD(hoje(), -30))), 
            save("bioFalhas"), l();
        });
    }
    if ("analise" === e) {
        const a = anomalias(30);
        r.innerHTML = `<section class="panel"><h2>Análise do ponto com IA</h2><p class="hint" style="margin-top:0">A IA lê o resumo dos últimos 30 dias (${a.length} ocorrências) e aponta padrões, riscos trabalhistas e sugestões. Nenhum dado pessoal além do primeiro nome é enviado.</p>\n      <button class="btn" id="an-go" ${a.length ? "" : "disabled"}>Gerar análise</button><div id="an-r" style="margin-top:16px"></div></section>`, 
        $("#an-go", r).onclick = async () => {
            if (!iaChave()) return void ($("#an-r", r).innerHTML = semChaveIA());
            const e = $("#an-go", r);
            e.disabled = !0, $("#an-r", r).innerHTML = '<p class="hint">Analisando…</p>';
            const o = a.slice(0, 120).map(a => `${a.c.nome.split(" ")[0]} | ${a.t} | ${a.s}`).join("\n");
            try {
                const a = await perguntarIA([ {
                    role: "user",
                    content: `Ocorrências do ponto nos últimos 30 dias (${ativos().length} colaboradores, escala 44h):\n${o}\n\nFaça: 1) resumo em 3 linhas; 2) padrões por colaborador; 3) riscos trabalhistas com o artigo da CLT; 4) ações práticas para o RH nesta semana.`
                } ], "Você é um analista de RH especialista em controle de jornada e CLT brasileira (arts. 58, 59, 66, 71, 74 e Portaria MTP 671/2021). Responda em português do Brasil, direto e prático.");
                $("#an-r", r).innerHTML = `<div class="ia-txt">${mdLeve(a)}</div>`;
            } catch (a) {
                $("#an-r", r).innerHTML = "SEM_CHAVE" === a.message ? semChaveIA() : `<p class="pill bad">${esc(a.message)}</p>`;
            }
            e.disabled = !1;
        };
    }
    if ("conf" === e) {
        const a = {
            modo: "facial",
            rigor: "padrao",
            falha: "bloquear",
            ...c.bio || {}
        }, e = c.portal || {}, o = e.horario || {
            ativo: !1,
            ini: "06:00",
            fim: "23:00"
        };
        r.innerHTML = `<section class="panel"><h2>Como o ponto é conferido no portal e no totem</h2>\n        <label class="check-row"><input type="radio" name="bm" value="facial" ${"foto" !== a.modo ? "checked" : ""}> <span><b>Reconhecimento facial com prova de vida (recomendado)</b><br><span class="hint">Compara o rosto com o cadastro aprovado e pede movimentos sorteados (virar o rosto, abrir a boca ou piscar). Foto, vídeo e rosto de outra pessoa não passam.</span></span></label>\n        <label class="check-row"><input type="radio" name="bm" value="foto" ${"foto" === a.modo ? "checked" : ""}> <span><b>Somente foto (não confere quem é a pessoa)</b><br><span class="hint">Só tira uma foto na hora do ponto. <b>Qualquer pessoa consegue bater o ponto de qualquer funcionário.</b> Use apenas se aceitar esse risco.</span></span></label>\n        <div class="grid" style="margin-top:12px"><div class="fld"><label for="bm-r">Rigor do reconhecimento</label><select class="inp" id="bm-r">${opts([ [ "rigoroso", "Rigoroso — menos risco de confundir pessoas, pode pedir para repetir" ], [ "padrao", "Padrão — recomendado" ], [ "flexivel", "Flexível — aceita mais variação de luz e ângulo" ] ], a.rigor)}</select></div>\n          <div class="fld"><label for="bm-f">Quando o rosto não confere</label><select class="inp" id="bm-f">${opts([ [ "bloquear", "Não registrar o ponto (recomendado)" ], [ "revisar", "Registrar e mandar para revisão do RH" ] ], a.falha)}</select></div></div>\n        <p class="note">No modo recomendado, quem não tem biometria aprovada não consegue bater o ponto: cadastre e aprove os rostos na aba Biometria. Se alguém não conseguir registrar (celular sem bateria, câmera com defeito), use "Ponto manual" na aba Hoje. Nenhum sistema de reconhecimento feito só no navegador é à prova de tudo: o que ele faz é barrar foto, vídeo e rosto de outra pessoa, e deixar rastro de toda tentativa em Falhas de biometria.</p></section>\n      <section class="panel"><h2>Celular cadastrado</h2>\n        <label class="check-row"><input type="checkbox" id="dv-e" ${!1 !== (c.dispositivo || {}).exigir ? "checked" : ""}> <span><b>Só aceitar ponto do celular aprovado de cada funcionário (recomendado)</b><br><span class="hint">Para fraudar, a pessoa precisaria do rosto ao vivo e do celular do colega ao mesmo tempo. O totem e o Ponto manual não são afetados.</span></span></label>\n        <label class="check-row"><input type="checkbox" id="dv-a" ${!1 !== (c.dispositivo || {}).primeiroAuto ? "checked" : ""}> <span><b>Aprovar automaticamente o primeiro celular de cada funcionário</b><br><span class="hint">Facilita a implantação. Desmarcado, todo celular precisa da sua aprovação na aba Celulares.</span></span></label></section>\n      <section class="panel"><h2>Expediente</h2><p class="hint" style="margin-top:0">Usado para calcular atrasos no painel e no absenteísmo.</p>\n        <p class="hint" style="margin-top:0">O horário de entrada de cada funcionário vem da escala dele (Configurações > Escalas e feriados).</p><div class="row"><label class="hint" for="ex-t">Tolerância de atraso</label><input class="inp" type="number" id="ex-t" min="0" max="60" value="${expediente().tol}" style="width:90px"><span class="hint">minutos</span></div>\n        <p class="note">A CLT (art. 58, §1º) não considera atraso variações de até 5 minutos por marcação, limitadas a 10 minutos por dia.</p></section>\n      <section class="panel"><h2>Acesso ao portal</h2>\n        <label class="check-row"><input type="checkbox" id="pc-h" ${o.ativo ? "checked" : ""}> <span><b>Liberar o portal só em um horário</b><br><span class="hint">Fora do horário, só o registro de ponto continua disponível.</span></span></label>\n        <div class="row"><label class="hint" for="pc-i">Das</label><input class="inp" type="time" id="pc-i" value="${o.ini}" style="width:auto"><label class="hint" for="pc-f">às</label><input class="inp" type="time" id="pc-f" value="${o.fim}" style="width:auto"></div>\n        <p class="note">Para bloquear tudo na hora, use o botão "Portal" no topo da tela.</p></section>\n      ${d ? '<div class="row end"><button class="btn" id="bc-ok">Salvar configurações</button></div>' : ""}`;
        const t = $("#bc-ok", r);
        t && (t.onclick = () => {
            c.bio = {
                modo: $("input[name=bm]:checked", r).value,
                rigor: $("#bm-r", r).value,
                falha: $("#bm-f", r).value
            }, c.dispositivo = {
                exigir: $("#dv-e", r).checked,
                primeiroAuto: $("#dv-a", r).checked
            }, c.expediente = {
                tol: Math.min(60, Math.max(0, parseInt($("#ex-t", r).value) || 0))
            }, c.portal = {
                ...e,
                horario: {
                    ativo: $("#pc-h", r).checked,
                    ini: $("#pc-i", r).value || "06:00",
                    fim: $("#pc-f", r).value || "23:00"
                }
            }, save("config"), audit("Alterou configurações do ponto biométrico"), toast("Configurações salvas.");
        });
    }
}
