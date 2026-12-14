function decidirSolic(a, e) {
    const o = colabById(a.colabId), t = {
        divergencia_pag: 'Confira o comprovante e responda com a justificativa (por exemplo: desconto de vale, data do depósito). "Aprovar" reconhece a diferença: corrija o holerite e republique. "Recusar" mantém o valor, com a sua explicação.',
        desbloqueio: "Ao aprovar, o portal abre só para este funcionário por 1 hora, mesmo com o bloqueio geral.",
        aso: "Ao aprovar, o exame é registrado em Saúde e segurança com o arquivo do ASO.",
        admissao: "Ao aprovar, os dados e a foto entram no cadastro e o checklist da admissão é atualizado.",
        lgpd: "Responda em até 15 dias (LGPD, art. 19, II), pelo campo de resposta. Dados exigidos por lei (folha, ponto, FGTS, INSS) ficam guardados pelo prazo legal.",
        vaga_interna: "Ao aprovar, o funcionário entra na triagem da vaga no Recrutamento.",
        indicacao: 'Ao aprovar, o indicado entra na triagem da vaga, com a origem "Indicação".',
        cadastro: "Ao aprovar, os dados informados substituem os do cadastro; o número de dependentes para o IR passa a valer na próxima folha.",
        justificativa: a.dados.marc ? "Ao aprovar, os horários informados entram no ponto do dia." : "Falta" === a.dados.problema ? "Ao aprovar, a falta fica abonada e não é descontada na folha." : "Ao aprovar, a justificativa fica registrada no histórico do funcionário.",
        ferias: "Ao aprovar, as férias entram programadas no módulo Férias.",
        ajuste_ponto: "Ao aprovar, as marcações do dia são substituídas pelas informadas.",
        he: "banco" === a.dados.destino ? "Ao aprovar, as horas entram como crédito no banco de horas." : "Ao aprovar, o valor da HE é somado aos adicionais da folha aberta do mês.",
        atestado: "Ao aprovar, o atestado vira uma ocorrência no histórico.",
        dados: "Ao aprovar, o cadastro é atualizado.",
        declaracao: "Ao aprovar, a declaração é gerada e enviada ao portal.",
        adiantamento: "Ao aprovar, o valor entra em Adiantamentos & Vales e é descontado na folha do mês.",
        folga: "Ao aprovar, o dia vira folga na escala do funcionário.",
        troca: "Ao aprovar, a troca entra na escala dos dois funcionários."
    }[a.tipo] || "Responda o colaborador com as orientações necessárias.";
    modal(`${TIPOS_SOLIC[a.tipo]} — ${o ? o.nome : ""}`, `<div class="res" style="margin-bottom:14px"><div><span class="hint">Pedido</span><span style="text-align:right">${esc(resumoSolic(a))}</span></div><div><span class="hint">Enviado em</span><span>${new Date(a.criadoEm).toLocaleString("pt-BR")}</span></div></div>\n    ${a.dados && a.dados.anexo ? "application/pdf" === a.dados.anexo.tipo ? `<p><a href="${a.dados.anexo.data}" download="${esc(a.dados.anexo.nome || "anexo.pdf")}">Baixar anexo em PDF</a></p>` : `<img src="${a.dados.anexo.data}" alt="Anexo" style="width:100%;border-radius:8px;margin-bottom:12px">` : ""}\n    <p class="hint" style="margin-top:0">${t}</p>${extraDecisao(a)}<div class="fld"><label for="dc-r">Resposta ao colaborador</label><textarea class="inp" id="dc-r" placeholder="Opcional ao aprovar; recomendado ao recusar"></textarea></div>`, {
        foot: '<button class="btn sec" id="dc-no" style="color:var(--bad)">Recusar</button><button class="btn" id="dc-ok">Aprovar</button>',
        onMount: t => {
            const s = s => {
                if (s && !validarDecisao(a, t)) return;
                const i = s && o ? aplicarSolic(a) : "";
                Object.assign(a, {
                    status: s ? "aprovada" : "recusada",
                    resposta: $("#dc-r", t).value.trim(),
                    decididoEm: (new Date).toISOString(),
                    decididoPor: S.user.nome
                }), save("solic"), audit(`${s ? "Aprovou" : "Recusou"} ${TIPOS_SOLIC[a.tipo]} de ${o ? o.nome : "—"}`), 
                closeModal(), toast(i || (s ? "Solicitação aprovada." : "Solicitação recusada.")), 
                e && e(), atualizarBadge();
            };
            $("#dc-ok", t).onclick = () => s(!0), $("#dc-no", t).onclick = () => s(!1);
        }
    });
}

function montarTopo() {
    const a = $("#q-glob"), e = $("#q-res");
    a && (a.oninput = () => {
        const o = a.value.trim().toLowerCase();
        if (o.length < 2) return e.classList.add("hidden");
        const t = S.data.colab.filter(a => [ a.nome, a.cpf, a.cargo ].join(" ").toLowerCase().includes(o)).slice(0, 7);
        e.innerHTML = t.length ? t.map(a => `<button data-c="${a.id}">${avatar(a, 28)}<span><b>${esc(a.nome)}</b><br><small>${esc(a.cargo || "")}${"desligado" === a.status ? " · desligado" : ""}</small></span></button>`).join("") : '<div class="hint" style="padding:10px">Nenhum colaborador encontrado.</div>', 
        e.classList.remove("hidden"), $$("[data-c]", e).forEach(o => o.onclick = () => {
            e.classList.add("hidden"), a.value = "", verColab(o.dataset.c);
        });
    }, a.onkeydown = o => {
        "Escape" === o.key && (a.value = "", e.classList.add("hidden"));
    }, document.addEventListener("click", a => {
        a.target.closest(".busca") || e.classList.add("hidden");
    }));
    const o = $("#b-busca");
    o && (o.onclick = buscaMenus);
    const t = $("#b-aten");
    t && (t.onclick = () => {
        const a = alertasGerais();
        modal("Atenção", a.length ? `<ul class="list">${a.map((a, e) => `<li class="link" data-i="${e}" style="cursor:pointer"><span class="pill ${a.cls}">${"bad" === a.cls ? "Urgente" : "warn" === a.cls ? "Prazo" : "Aviso"}</span><div class="t"><div>${esc(a.t)}</div><div>${esc(a.s)}</div></div><span aria-hidden="true">›</span></li>`).join("")}</ul>` : '<div class="empty"><b>Tudo em dia</b>Nenhum prazo ou pendência no momento.</div>', {
            onMount: e => $$("[data-i]", e).forEach(e => e.onclick = () => {
                const o = a[e.dataset.i];
                closeModal(), o.aba && (S.bioAba = o.aba, "audit" === o.v && (S.audAba = o.aba)), 
                go(o.v);
            })
        });
    });
    const s = $("#b-inst");
    s && (s.onclick = instalarApp, _instalar || ehIOS() || s.classList.add("hidden")), 
    montarFiltroLoja();
    const i = $("#b-tema");
    i && (i.onclick = () => {
        const a = "dark" === document.documentElement.dataset.theme ? "light" : "dark";
        document.documentElement.dataset.theme = a, localStorage.setItem("nexum:tema", a);
    });
    const n = $("#b-portal");
    if (n && (n.onclick = modalPortalBloq), atualizarTopo(), !DEMO && can("admin") && S.data.colab.length && !sessionStorage.getItem("nexum:bkvisto")) {
        const a = S.data.config.ultimoBackup, e = a ? diffD(pd(a), hoje()) : 99;
        if (e >= 7 && !1 !== S.data.config.backupAuto) fazerBackup(), toast("Backup da semana baixado automaticamente (pasta Downloads)."); else if (e >= 7) {
            const o = document.createElement("div");
            o.className = "bk-card", o.innerHTML = `<b>${a ? `Último backup há ${e} dias` : "Nenhum backup feito ainda"}</b><span>Recomendado: uma vez por semana.</span><div class="row" style="margin-top:8px"><button class="btn sm" id="bk-f">Fazer agora</button><button class="btn ghost sm" id="bk-d" style="color:#fff">Depois</button></div>`, 
            document.body.appendChild(o), $("#bk-f").onclick = () => {
                fazerBackup(), o.remove();
            }, $("#bk-d").onclick = () => {
                sessionStorage.setItem("nexum:bkvisto", "1"), o.remove();
            };
        }
    }
}

function montarFiltroLoja() {
    const a = $("#b-loja");
    if (!a) return;
    const e = (S.data.users || []).find(a => a.id === S.user.id) || S.user, o = "gestor" === e.role && (e.lojas || []).length ? e.lojas : null, t = (S.data.config.lojas || []).filter(a => !o || o.includes(a.id));
    t.length < 2 ? a.classList.add("hidden") : (a.classList.remove("hidden"), a.innerHTML = opts([ [ "", o ? "Minhas lojas" : "Todas as lojas" ], ...t.map(a => [ a.id, a.nome ]) ], S.lojaSel || ""), 
    a.onchange = () => {
        S.lojaSel = a.value || null, go(S.view);
    });
}

function atualizarTopo() {
    montarFiltroLoja();
    const a = alertasGerais().filter(a => "mut" !== a.cls).length, e = $("#bdg-aten");
    e && (e.textContent = a || "");
    const o = $("#b-portal");
    if (o) {
        try {
            verificarFimPortal();
        } catch (a) {}
        const a = !estadoPortal().aberto;
        o.className = "tb " + (a ? "tb-bad" : "tb-ok"), o.textContent = rotuloPortal();
    }
    const t = $("#t-sync");
    t && (t.textContent = "Sincronizado " + (new Date).toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    }));
}

function fazerBackup() {
    const a = {
        produto: "NEXUM RH",
        versao: NEXUM.versao,
        tenant: S.tenant,
        exportadoEm: (new Date).toISOString(),
        dados: {}
    };
    COLS.forEach(e => a.dados[e] = S.data[e]), baixar(`nexum_${S.tenant.id}_${iso(hoje())}.json`, JSON.stringify(a), "application/json"), 
    S.data.config.ultimoBackup = iso(hoje()), save("config"), audit("Baixou backup"), 
    sessionStorage.setItem("nexum:bkvisto", "1");
}

const DIAS_SEM = [ "Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado" ];

function avisosEscala(a, e) {
    const o = semanalMin(a), t = "12x36" === a.tipo ? [ a ] : (a.dias || []).filter(Boolean), s = e || iso(hoje()), i = limiteSemanalMin(s), n = [], d = (a.dias || []).filter(a => !a).length, l = "12x36" !== a.tipo && s >= LEI5X2.ini42 && s <= LEI5X2.fimSTF && t.length <= 5 && o <= 2520 && t.some(a => turnoMin(a) > 480) && t.every(a => turnoMin(a) <= 504);
    o > i && n.push("12x36" === a.tipo ? `A média passa de ${i / 60} horas semanais (${hm(o)}). O que passar disso no mês é compensado ou pago como hora extra (Decreto 13.173/2026, art. 3º).` : `Passa de ${i / 60} horas semanais (${hm(o)}). A Constituição (art. 7º, XIII) limita a jornada a ${i / 60}h por semana${i < 2640 ? ` desde ${2400 === i ? "16/12/2027" : "16/12/2026"} (EC 141/2026)` : ""}.`);
    "12x36" === a.tipo || d || n.push("Não tem nenhum dia de folga na semana. O descanso semanal remunerado é obrigatório (art. 67 da CLT).");
    "12x36" !== a.tipo && 1 === d && s >= LEI5X2.ini42 && n.push("Tem só 1 folga na semana. Desde 16/12/2026 são 2 dias de repouso semanal remunerado, um de preferência no domingo (CF, art. 7º, XV, com a EC 141/2026). Só convenção ou acordo coletivo pode compensar as folgas na média do mês.");
    "12x36" !== a.tipo && t.some(a => turnoMin(a) > 600) && n.push("Algum dia passa de 10 horas de trabalho (8h + 2h extras, art. 59 da CLT).");
    "12x36" !== a.tipo && s >= LEI5X2.ini42 && !l && t.some(a => turnoMin(a) > 480) && n.push("Algum dia passa de 8 horas. Isso só vale com acordo de compensação de horas por escrito (CF, art. 7º, XIII; CLT, art. 59).");
    l && n.push("Dias de até 8h24 para fechar 42 horas em 5 dias valem até 15/12/2027 sem acordo coletivo, e os 24 minutos não contam como hora extra (STF, ADIs 8041 e 8042, decisão liminar).");
    t.some(a => turnoMin(a) > 360 && (+a.int || 0) < 60) && n.push("Jornada acima de 6 horas precisa de pelo menos 1 hora de intervalo (art. 71 da CLT).");
    t.some(a => turnoMin(a) > 240 && turnoMin(a) <= 360 && (+a.int || 0) < 15) && n.push("Jornada entre 4 e 6 horas precisa de 15 minutos de intervalo (art. 71, §1º).");
    "12x36" === a.tipo && n.push("A escala 12x36 precisa estar prevista em acordo individual escrito ou convenção coletiva (art. 59-A da CLT).");
    "12x36" !== a.tipo && s < LEI5X2.ini42 && (o > 2520 || d < 2) && n.push("A partir de 16/12/2026 o limite é de 42 horas por semana, com 2 folgas (EC 141/2026). Ajuste esta escala até lá.");
    "12x36" !== a.tipo && s >= LEI5X2.ini42 && s < LEI5X2.ini40 && o > 2400 && n.push("A partir de 16/12/2027 o limite cai para 40 horas por semana (EC 141/2026, art. 6º).");
    return n;
}

function editarEscala(a, e) {
    const o = S.data.config, t = !a, s = a ? JSON.parse(JSON.stringify(a)) : {
        id: "e" + uid(),
        nome: "",
        tipo: "semanal",
        dias: [ null, TURNO("08:00", "17:24"), TURNO("08:00", "17:24"), TURNO("08:00", "17:24"), TURNO("08:00", "17:24"), TURNO("08:00", "17:24"), null ],
        ent: "07:00",
        sai: "19:00",
        int: 60,
        inicio: iso(hoje())
    };
    s.dias || (s.dias = [ null, TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), TURNO("08:00", "17:00"), null ]), 
    modal(t ? "Nova escala" : "Editar escala", `<div class="grid"><div class="fld"><label for="es-n">Nome da escala</label><input class="inp" id="es-n" value="${esc(s.nome)}" placeholder="Ex.: Loja shopping — tarde"></div>\n      <div class="fld"><label for="es-t">Tipo</label><select class="inp" id="es-t">${opts([ [ "semanal", "Semanal (horário por dia da semana)" ], [ "12x36", "Plantão 12x36" ] ], s.tipo)}</select></div></div>\n    <div id="es-sem"><div class="tbl-wrap"><table class="escala-tbl"><thead><tr><th>Dia</th><th>Trabalha</th><th>Entrada</th><th>Saída</th><th>Intervalo</th><th class="n">Horas</th></tr></thead><tbody>\n      ${[ 1, 2, 3, 4, 5, 6, 0 ].map(a => {
        const e = s.dias[a] || TURNO("08:00", "17:00");
        return `<tr data-d="${a}"><td><b>${DIAS_SEM[a]}</b></td><td><input type="checkbox" class="es-on" aria-label="Trabalha ${DIAS_SEM[a]}" ${s.dias[a] ? "checked" : ""}></td>\n        <td><input class="inp es-e" type="time" value="${e.ent}" aria-label="Entrada ${DIAS_SEM[a]}"></td><td><input class="inp es-s" type="time" value="${e.sai}" aria-label="Saída ${DIAS_SEM[a]}"></td>\n        <td><select class="inp es-i" aria-label="Intervalo ${DIAS_SEM[a]}">${opts([ [ 0, "Sem" ], [ 15, "15 min" ], [ 30, "30 min" ], [ 60, "1h" ], [ 90, "1h30" ], [ 120, "2h" ] ], +e.int || 0)}</select></td><td class="n es-h"></td></tr>`;
    }).join("")}</tbody></table></div>\n      <div class="row" style="margin-top:8px"><button class="btn ghost sm" id="es-cp">Copiar o horário de segunda para os outros dias úteis</button></div></div>\n    <div id="es-12" class="grid"><div class="fld"><label for="e2-e">Entrada</label><input class="inp" type="time" id="e2-e" value="${s.ent || "07:00"}"></div><div class="fld"><label for="e2-s">Saída</label><input class="inp" type="time" id="e2-s" value="${s.sai || "19:00"}"></div>\n      <div class="fld"><label for="e2-i">Intervalo</label><select class="inp" id="e2-i">${opts([ [ 0, "Sem" ], [ 30, "30 min" ], [ 60, "1h" ], [ 90, "1h30" ] ], +s.int || 60)}</select></div><div class="fld"><label for="e2-d">Data de um plantão</label><input class="inp" type="date" id="e2-d" value="${s.inicio || iso(hoje())}"><span class="hint">Usada para saber os dias de plantão e de folga.</span></div></div>\n    ${t ? "" : `<div class="grid" style="margin-top:12px"><div class="fld"><label for="es-d">As mudanças valem a partir de</label><input class="inp" type="date" id="es-d" value="${iso(hoje())}"><span class="hint">Os dias antes dessa data continuam com o horário antigo no ponto, no banco de horas e na folha.</span></div></div>`}\n    <div class="res" id="es-tot" style="margin-top:12px"></div><div id="es-av"></div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="es-ok">Salvar escala</button>',
        onMount: a => {
            const i = () => {
                const e = {
                    ...s,
                    nome: $("#es-n", a).value.trim(),
                    tipo: $("#es-t", a).value
                };
                return "12x36" === e.tipo ? Object.assign(e, {
                    ent: $("#e2-e", a).value,
                    sai: $("#e2-s", a).value,
                    int: +$("#e2-i", a).value,
                    inicio: $("#e2-d", a).value || iso(hoje())
                }) : e.dias = [ 0, 1, 2, 3, 4, 5, 6 ].map(e => {
                    const o = $(`tr[data-d="${e}"]`, a);
                    return $(".es-on", o).checked ? TURNO($(".es-e", o).value || "08:00", $(".es-s", o).value || "17:00", +$(".es-i", o).value) : null;
                }), e;
            }, n = () => {
                const e = i();
                $("#es-sem", a).style.display = "12x36" === e.tipo ? "none" : "", $("#es-12", a).style.display = "12x36" === e.tipo ? "" : "none", 
                $$("tr[data-d]", a).forEach(a => {
                    const e = $(".es-on", a).checked;
                    $$(".inp", a).forEach(a => a.disabled = !e), $(".es-h", a).textContent = e ? hm(turnoMin(TURNO($(".es-e", a).value, $(".es-s", a).value, +$(".es-i", a).value))) : "Folga";
                });
                const o = semanalMin(e);
                $("#es-tot", a).innerHTML = `<div><span class="hint">${"12x36" === e.tipo ? "Média semanal" : "Total semanal"}</span><b>${hm(o)}</b></div><div><span class="hint">Resumo</span><span style="text-align:right">${esc(resumoEscala(e))}</span></div>`;
                const t = avisosEscala(e, ($("#es-d", a) || {}).value || iso(hoje()));
                $("#es-av", a).innerHTML = t.map(a => `<p class="pill warn" style="white-space:normal;margin:8px 0 0">${esc(a)}</p>`).join("");
            };
            a.addEventListener("input", n), a.addEventListener("change", n), n(), $("#es-cp", a).onclick = () => {
                const e = $('tr[data-d="1"]', a);
                [ 2, 3, 4, 5 ].forEach(o => {
                    const t = $(`tr[data-d="${o}"]`, a);
                    $(".es-on", t).checked = $(".es-on", e).checked, $(".es-e", t).value = $(".es-e", e).value, 
                    $(".es-s", t).value = $(".es-s", e).value, $(".es-i", t).value = $(".es-i", e).value;
                }), n();
            }, $("#es-ok", a).onclick = () => {
                const a = i();
                if (!a.nome) return toast("Dê um nome para a escala.", !0);
                if ("semanal" === a.tipo && !a.dias.some(Boolean)) return toast("Marque pelo menos um dia de trabalho.", !0);
                "semanal" === a.tipo ? (delete a.ent, delete a.sai, delete a.int, delete a.inicio) : delete a.dias;
                const s = JSON.parse(JSON.stringify(listaEscalas(o))), n = s.findIndex(e => e.id === a.id), r = (document.getElementById("es-d") || {}).value || iso(hoje()), d = a => JSON.stringify([ a.tipo, a.dias, a.ent, a.sai, +a.int || 0, a.inicio ]), l = n >= 0 && d(s[n]) !== d(a) ? S.data.colab.filter(e => "desligado" !== e.status && escalaDe(e, o).id === a.id) : [];
                l.forEach(a => guardarEscalaAnterior(a, iso(addD(pd(r), -1)))), l.length && save("colab"),
                n >= 0 ? s[n] = a : s.push(a), o.escalas = s, o.escalaPadrao || (o.escalaPadrao = s[0].id), 
                save("config"), audit(`${t ? "Criou" : "Alterou"} a escala ${a.nome}${l.length ? ` (vale a partir de ${fd(r)})` : ""}`), closeModal(), 
                toast("Escala salva."), e && e();
            };
        }
    });
}

function painelJornada(a, e) {
    const o = S.data.config, t = listaEscalas(o), s = escalaDe(null, o), i = podeEditar() && can("admin", "rh"), n = a => S.data.colab.filter(e => "desligado" !== e.status && escalaDe(e, o).id === a.id).length, r = S.ferAno || hoje().getFullYear(), d = feriadosAno(r, o), l = o.feriadosFac || {}, c = Object.entries(d).sort((a, e) => a[0].localeCompare(e[0])), x = iso(hoje()) >= LEI5X2.ini42, f = t.filter(a => foraDa5x2(a)), g = S.data.colab.filter(a => "desligado" !== a.status && foraDa5x2(escalaDe(a, o))).length, q = i && ESCALAS_PADRAO.some(a => /^cincodois/.test(a.id) && !t.some(e => e.id === a.id));
    a.innerHTML = `<section class="panel"><div class="row" style="margin-bottom:6px"><h2 style="margin:0">Escalas de trabalho</h2><span class="sp"></span>${i ? '<button class="btn sm" id="ej-n">Nova escala</button>' : ""}</div>\n      <p class="hint" style="margin-top:0">Cada funcionário segue uma escala (escolha no cadastro dele). Ela define os dias de trabalho, o horário de entrada para calcular atrasos e as horas previstas para o banco de horas e o espelho.</p>\n      <div class="note" style="margin:0 0 12px"><p style="margin:0"><b>Escala 5x2.</b> ${x ? "Desde" : "A partir de"} 16/12/2026 a jornada é de até 8 horas por dia e 42 horas por semana, com 2 dias de repouso semanal remunerado, um de preferência no domingo (Constituição, art. 7º, XIII e XV, com a Emenda 141/2026). Em 16/12/2027 o limite cai para 40 horas. O salário não pode ser reduzido, e o salário-hora passa a ser o salário ÷ 210 (÷ 200 com 40 horas), pelo Decreto 13.173/2026. Os dias antes da mudança continuam calculados pela regra antiga.</p>${f.length ? `<p style="margin:8px 0 0">${f.length} escala(s), com ${g} funcionário(s), ${x ? "passam" : "vão passar"} do novo limite. Troque a escala deles no cadastro ou em Ações em lote, informando a data em que a mudança vale.</p>` : ""}${q ? '<div class="row" style="margin-top:8px"><button class="btn sm" id="ej-5x2">Adicionar as escalas 5x2 prontas</button></div>' : ""}</div>\n      <div class="tbl-wrap"><table><thead><tr><th>Escala</th><th>Horários</th><th class="n">Semana</th><th class="n">Funcionários</th><th></th></tr></thead><tbody>${t.map(a => `<tr><td><b>${esc(a.nome)}</b>${a.id === s.id ? ' <span class="pill">Padrão</span>' : ""}${foraDa5x2(a) ? ' <span class="pill warn">Acima do limite da 5x2</span>' : ""}</td><td class="hint">${esc(resumoEscala(a))}</td><td class="n">${hm(semanalMin(a))}${"12x36" === a.tipo ? ' <span class="hint">média</span>' : ""}</td><td class="n">${n(a)}</td>\n        <td class="n" style="white-space:nowrap">${i ? `${a.id !== s.id ? `<button class="btn ghost sm" data-ep="${a.id}">Tornar padrão</button>` : ""}<button class="btn ghost sm" data-ee="${a.id}">Editar</button>${t.length > 1 ? `<button class="btn ghost sm" data-ex="${a.id}" style="color:var(--bad)">Excluir</button>` : ""}` : ""}</td></tr>`).join("")}</tbody></table></div>\n      <p class="note">Funcionários sem escala definida seguem a escala padrão.</p></section>\n    <section class="panel"><div class="row" style="margin-bottom:6px"><h2 style="margin:0">Feriados de ${r}</h2><span class="sp"></span><select class="inp" id="fj-a" style="width:auto" aria-label="Ano">${opts([ r - 1, r, r + 1 ].map(a => [ a, a ]), r)}</select></div>\n      <p class="hint" style="margin-top:0">Em feriado ninguém fica como ausente, e as horas trabalhadas entram inteiras como extra. Os nacionais já estão incluídos; acrescente os do seu estado e da sua cidade.</p>\n      <div class="row" style="gap:18px;margin-bottom:10px">${[ [ "carnaval", "Carnaval (seg e ter)" ], [ "cinzas", "Quarta-feira de Cinzas" ], [ "corpus", "Corpus Christi" ] ].map(([a, e]) => `<label class="row hint" style="gap:6px"><input type="checkbox" data-fac="${a}" ${l[a] ? "checked" : ""} ${i ? "" : "disabled"}> Folga no ${e}</label>`).join("")}</div>\n      <ul class="list">${c.map(([a, e]) => `<li><span class="pill ${"local" === e.tipo ? "warn" : "facultativo" === e.tipo ? "mut" : "ok"}" style="min-width:92px;justify-content:center">${pd(a).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short"
    })}</span><div class="t"><div>${esc(e.nome)}</div><div>${pd(a).toLocaleDateString("pt-BR", {
        weekday: "long"
    })} · ${"local" === e.tipo ? "estadual/municipal" + (e.lojas ? " · só " + esc(e.lojas.map(a => ((o.lojas || []).find(e => e.id === a) || {}).nome || "loja excluída").join(", ")) : "") : "facultativo" === e.tipo ? "ponto facultativo com folga" : "nacional"}</div></div>${"local" === e.tipo && i ? `<button class="btn ghost sm" data-fx="${e.id}" style="color:var(--bad)">Excluir</button>` : ""}</li>`).join("")}</ul>\n      ${i ? '<div class="grid" style="margin-top:14px"><div class="fld"><label for="fj-d">Data</label><input class="inp" type="date" id="fj-d"></div><div class="fld"><label for="fj-n">Nome do feriado</label><input class="inp" id="fj-n" placeholder="Ex.: Aniversário da cidade"></div></div>\n        <div class="row"><label class="row hint" style="gap:6px"><input type="checkbox" id="fj-r" checked> Repete todo ano na mesma data</label><span class="sp"></span><button class="btn sm" id="fj-ok">Adicionar feriado</button></div>' : ""}</section>`;
    const p = $("#ej-n", a);
    const y = $("#ej-5x2", a);
    y && (y.onclick = () => {
        const a = JSON.parse(JSON.stringify(t));
        ESCALAS_PADRAO.filter(e => /^cincodois/.test(e.id) && !a.some(a => a.id === e.id)).forEach(e => a.push(JSON.parse(JSON.stringify(e)))), 
        o.escalaPadrao || (o.escalaPadrao = t[0].id), o.escalas = a, save("config"), audit("Adicionou as escalas 5x2 prontas"), 
        toast("Escalas 5x2 adicionadas."), e();
    }), p && (p.onclick = () => editarEscala(null, e)), $$("[data-ee]", a).forEach(a => a.onclick = () => editarEscala(t.find(e => e.id === a.dataset.ee), e)), 
    $$("[data-ep]", a).forEach(a => a.onclick = () => {
        o.escalas = JSON.parse(JSON.stringify(t)), o.escalaPadrao = a.dataset.ep, save("config"), 
        audit("Alterou a escala padrão"), e();
    }), $$("[data-ex]", a).forEach(a => a.onclick = () => {
        const i = t.find(e => e.id === a.dataset.ex), r = n(i);
        if (i.id === s.id) return toast("Esta é a escala padrão. Escolha outra como padrão antes de excluir.", !0);
        confirmar(`Excluir a escala <b>${esc(i.nome)}</b>?${r ? ` ${r} funcionário(s) passam para a escala padrão.` : ""}`, () => {
            o.escalas = t.filter(a => a.id !== i.id), S.data.colab.forEach(a => {
                a.escalaId === i.id && delete a.escalaId;
            }), r && save("colab"), save("config"), audit(`Excluiu a escala ${i.nome}`), e();
        }, "Excluir", !0);
    }), $("#fj-a", a).onchange = a => {
        S.ferAno = +a.target.value, e();
    }, $$("[data-fac]", a).forEach(a => a.onchange = () => {
        o.feriadosFac = {
            ...o.feriadosFac || {},
            [a.dataset.fac]: a.checked
        }, save("config"), e();
    }), $$("[data-fx]", a).forEach(a => a.onclick = () => {
        const t = (o.feriados || []).find(e => e.id === a.dataset.fx);
        confirmar(`Excluir o feriado <b>${esc((t || {}).nome || "")}</b>?${t && t.recorrente ? " Ele deixa de valer em todos os anos." : ""}`, () => {
            o.feriados = (o.feriados || []).filter(e => e.id !== a.dataset.fx), save("config"), 
            audit("Excluiu um feriado"), e();
        }, "Excluir", !0);
    });
    const m = $("#fj-ok", a);
    m && (m.onclick = () => {
        const t = $("#fj-d", a).value, s = $("#fj-n", a).value.trim();
        if (!t || !s) return toast("Informe a data e o nome do feriado.", !0);
        o.feriados = [ ...o.feriados || [], {
            id: uid(),
            data: t,
            nome: s,
            recorrente: $("#fj-r", a).checked
        } ], save("config"), audit(`Cadastrou o feriado ${s}`), toast("Feriado adicionado."), 
        e();
    });
}

const XLSX_URL = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";

let _xlsx = null;

const carregarXLSX = () => _xlsx || (_xlsx = new Promise((a, e) => {
    if (window.XLSX) return a();
    const o = document.createElement("script");
    o.src = XLSX_URL, o.onload = a, o.onerror = () => {
        _xlsx = null, e(new Error("xlsx"));
    }, document.head.appendChild(o);
})), normCab = a => String(a || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, ""), CAMPOS_IMP = [ [ "nome", "Nome completo", [ "nome", "nomecompleto", "colaborador", "funcionario", "empregado", "nomedofuncionario" ] ], [ "cpf", "CPF", [ "cpf", "cpfdofuncionario" ] ], [ "cargo", "Cargo", [ "cargo", "funcao", "ocupacao" ] ], [ "depto", "Setor", [ "setor", "departamento", "depto", "area", "loja", "unidade" ] ], [ "salario", "Salário", [ "salario", "salariobase", "remuneracao", "salariors" ] ], [ "admissao", "Admissão", [ "admissao", "dataadmissao", "datadeadmissao", "dataentrada", "inicio", "dtadmissao" ] ], [ "nascimento", "Nascimento", [ "nascimento", "datanascimento", "datadenascimento", "dtnascimento", "aniversario" ] ], [ "telefone", "Telefone", [ "telefone", "celular", "whatsapp", "fone", "contato" ] ], [ "email", "E-mail", [ "email", "correioeletronico" ] ], [ "tipo", "Tipo de contrato", [ "tipo", "contrato", "tipodecontrato", "tipocontrato", "vinculo" ] ], [ "pis", "PIS", [ "pis", "pispasep", "nit", "pisnit" ] ], [ "rg", "RG", [ "rg", "identidade" ] ], [ "escala", "Escala", [ "escala", "jornada", "horario", "turno" ] ] ];

function lerDataPlan(a) {
    if ("" === a || null == a) return "";
    if ("number" == typeof a && a > 2e4 && a < 8e4) {
        const e = new Date(Math.round(864e5 * (a - 25569)));
        return `${e.getUTCFullYear()}-${String(e.getUTCMonth() + 1).padStart(2, "0")}-${String(e.getUTCDate()).padStart(2, "0")}`;
    }
    const e = String(a).trim();
    let o = e.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
    if (o) {
        let a = +o[3];
        a < 100 && (a += a > 50 ? 1900 : 2e3);
        const e = new Date(a, +o[2] - 1, +o[1]);
        return e.getDate() === +o[1] && e.getMonth() === +o[2] - 1 ? iso(e) : "";
    }
    return o = e.match(/^(\d{4})-(\d{2})-(\d{2})/), o ? `${o[1]}-${o[2]}-${o[3]}` : "";
}

const tipoPlan = a => {
    const e = normCab(a);
    return e ? e.includes("exper") ? "experiencia" : e.includes("estag") ? "estagio" : e.includes("aprend") ? "aprendiz" : e.includes("pj") || e.includes("autonom") || e.includes("prestador") ? "pj" : "clt" : "clt";
};

function lerCSV(a) {
    const e = (a = a.replace(/^\ufeff/, "")).split(/\r?\n/)[0] || "", o = (e.match(/;/g) || []).length >= (e.match(/,/g) || []).length ? ";" : ",", t = [];
    let s = [], i = "", n = !1;
    for (let e = 0; e < a.length; e++) {
        const r = a[e];
        n ? '"' === r && '"' === a[e + 1] ? (i += '"', e++) : '"' === r ? n = !1 : i += r : '"' === r ? n = !0 : r === o ? (s.push(i), 
        i = "") : "\n" === r || "\r" === r ? ("\r" === r && "\n" === a[e + 1] && e++, s.push(i), 
        t.push(s), s = [], i = "") : i += r;
    }
    return (i || s.length) && (s.push(i), t.push(s)), t;
}

function baixarModeloImp() {
    baixar("modelo_importacao_funcionarios.csv", "\ufeff" + CAMPOS_IMP.map(a => a[1]).join(";") + "\n" + [ "Maria Aparecida Souza;529.982.247-25;Vendedora;Loja Centro;1.850,00;01/03/2025;15/08/1995;(45) 99999-1234;maria@email.com;CLT;123.45678.90-1;12.345.678-9;" + listaEscalas(S.data.config)[0].nome, "João Pedro Lima;;Estoquista;Depósito;1.700,00;10/09/2026;;(45) 98888-4321;;Experiência;;;" ].join("\n") + "\n", "text/csv;charset=utf-8");
}

function analisarPlanilha(a) {
    let e = -1, o = {};
    for (let t = 0; t < Math.min(a.length, 10); t++) {
        const s = {};
        if (a[t].forEach((a, e) => {
            const o = normCab(a), t = CAMPOS_IMP.find(a => a[2].includes(o) || normCab(a[1]) === o);
            t && null == s[t[0]] && (s[t[0]] = e);
        }), Object.keys(s).length >= 2 && null != s.nome) {
            e = t, o = s;
            break;
        }
    }
    if (e < 0) return {
        erro: 'Não encontrei a linha de títulos. A planilha precisa ter pelo menos a coluna "Nome" e mais uma coluna reconhecida, como "CPF" ou "Cargo". Baixe o modelo para ver o formato.'
    };
    const t = new Set(S.data.colab.map(a => (a.cpf || "").replace(/\D/g, "")).filter(Boolean)), s = new Set, i = [], n = (a, e) => null == o[e] ? "" : a[o[e]];
    return a.slice(e + 1).forEach((a, o) => {
        if (!a.some(a => String(a).trim())) return;
        const r = String(n(a, "nome")).trim().replace(/\s+/g, " "), d = [], l = [];
        let c = String(n(a, "cpf")).replace(/\D/g, "");
        c && c.length < 11 && (c = c.padStart(11, "0"));
        const p = lerDataPlan(n(a, "admissao")), m = lerDataPlan(n(a, "nascimento")), u = num(n(a, "salario")), v = String(n(a, "cargo")).trim();
        r || d.push("sem nome"), c && !cpfValido(c) ? d.push("CPF inválido") : c && t.has(c) ? d.push("CPF já cadastrado") : c && s.has(c) && d.push("CPF repetido na planilha"), 
        p ? p > iso(addD(hoje(), 120)) && d.push("admissão muito no futuro") : d.push(n(a, "admissao") ? "data de admissão inválida" : "sem data de admissão"), 
        c || l.push("sem CPF"), u || l.push("sem salário"), v || l.push("sem cargo");
        const b = normCab(n(a, "escala")), f = b ? listaEscalas(S.data.config).find(a => normCab(a.nome) === b || normCab(a.nome).includes(b) || b.includes(normCab(a.nome))) : null;
        b && !f && l.push("escala não encontrada (usa a padrão)"), c && s.add(c);
        const h = c ? c.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : "";
        i.push({
            linha: e + o + 2,
            erros: d,
            avisos: l,
            c: {
                nome: r,
                cpf: h,
                cargo: v || "A definir",
                depto: String(n(a, "depto")).trim(),
                salario: u,
                admissao: p,
                nascimento: m,
                telefone: telFmt(String(n(a, "telefone"))),
                email: String(n(a, "email")).trim(),
                tipo: tipoPlan(n(a, "tipo")),
                pis: String(n(a, "pis")).trim(),
                rg: String(n(a, "rg")).trim(),
                ...f ? {
                    escalaId: f.id
                } : {}
            }
        });
    }), {
        l: i,
        colunas: Object.keys(o).map(a => CAMPOS_IMP.find(e => e[0] === a)[1])
    };
}

function importarColab() {
    modal("Importar funcionários por planilha", '<p style="margin-top:0">Envie uma planilha do Excel (.xlsx) ou um arquivo .csv com uma linha por funcionário. Os títulos das colunas podem estar em qualquer ordem.</p>\n    <div class="res" style="margin-bottom:14px"><div><span class="hint">Obrigatórias</span><span>Nome e data de admissão</span></div><div><span class="hint">Recomendadas</span><span style="text-align:right">CPF, cargo, setor, salário, telefone</span></div><div><span class="hint">Opcionais</span><span style="text-align:right">Nascimento, e-mail, tipo de contrato, PIS, RG, escala</span></div></div>\n    <div class="row"><button class="btn sec" id="im-mod">Baixar planilha modelo</button><span class="sp"></span><label class="btn" style="cursor:pointer">Escolher arquivo<input type="file" id="im-f" accept=".xlsx,.xls,.csv,text/csv" hidden></label></div><p class="hint" id="im-st" style="margin-bottom:0"></p>', {
        onMount: a => {
            $("#im-mod", a).onclick = baixarModeloImp, $("#im-f", a).onchange = async e => {
                const o = e.target.files[0];
                if (!o) return;
                const t = $("#im-st", a);
                let s;
                t.textContent = "Lendo a planilha…";
                try {
                    if (/\.csv$/i.test(o.name) || "text/csv" === o.type) {
                        const a = await o.arrayBuffer();
                        let e = new TextDecoder("utf-8").decode(a);
                        e.includes("�") && (e = new TextDecoder("windows-1252").decode(a)), s = lerCSV(e);
                    } else {
                        await carregarXLSX();
                        const a = XLSX.read(await o.arrayBuffer(), {
                            type: "array"
                        });
                        s = XLSX.utils.sheet_to_json(a.Sheets[a.SheetNames[0]], {
                            header: 1,
                            raw: !0,
                            defval: ""
                        });
                    }
                } catch (a) {
                    return void (t.textContent = "xlsx" === a.message ? "Não foi possível carregar o leitor de Excel. Verifique a internet ou salve a planilha como CSV." : "Não foi possível ler este arquivo. Salve como .xlsx ou .csv e tente de novo.");
                }
                const i = analisarPlanilha(s || []);
                i.erro ? t.textContent = i.erro : i.l.length ? (closeModal(!0), previaImportacao(i, o.name)) : t.textContent = "A planilha não tem nenhuma linha de funcionário abaixo dos títulos.";
            };
        }
    });
}

function previaImportacao(a, e) {
    const o = a.l.filter(a => !a.erros.length), t = a.l.length - o.length, s = Math.max(0, licenca().plano.limite - ativos().length), i = o.slice(0, s);
    modal("Conferir importação", `<p style="margin-top:0"><b>${esc(e)}</b> · colunas reconhecidas: ${a.colunas.map(esc).join(", ")}</p>\n    <div class="row" style="margin-bottom:12px"><span class="pill ok">${o.length} pronto${1 === o.length ? "" : "s"} para importar</span>${t ? `<span class="pill bad">${t} com erro (não entra${1 === t ? "" : "m"})</span>` : ""}${o.length > s ? `<span class="pill warn">Seu plano comporta mais ${s}</span>` : ""}</div>\n    <div class="tbl-wrap" style="max-height:48vh;overflow:auto"><table><thead><tr><th>Linha</th><th>Nome</th><th>CPF</th><th>Cargo</th><th>Admissão</th><th class="n">Salário</th><th>Situação</th></tr></thead><tbody>\n      ${a.l.slice(0, 300).map(a => `<tr${a.erros.length ? ' style="background:var(--bad-s)"' : ""}><td>${a.linha}</td><td><b>${esc(a.c.nome || "—")}</b><div class="hint">${esc(TIPOS_CONTRATO[a.c.tipo].split(" (")[0])}${a.c.depto ? " · " + esc(a.c.depto) : ""}</div></td><td>${esc(a.c.cpf || "—")}</td><td>${esc(a.c.cargo)}</td><td>${fd(a.c.admissao)}</td><td class="n">${a.c.salario ? brl(a.c.salario) : "—"}</td>\n        <td>${a.erros.length ? `<span class="pill bad" style="white-space:normal">${esc(a.erros.join(", "))}</span>` : a.avisos.length ? `<span class="pill warn" style="white-space:normal">${esc(a.avisos.join(", "))}</span>` : '<span class="pill ok">OK</span>'}</td></tr>`).join("")}</tbody></table></div>\n    ${a.l.length > 300 ? `<p class="hint">Mostrando as 300 primeiras de ${a.l.length} linhas.</p>` : ""}\n    <p class="note">Linhas com aviso entram normalmente; complete os dados depois no cadastro. Linhas com erro não entram: corrija na planilha e importe de novo, porque quem já foi importado é reconhecido pelo CPF.</p>`, {
        size: "lg",
        foot: `<button class="btn sec" id="pv-v">Escolher outro arquivo</button><button class="btn" id="pv-ok" ${i.length ? "" : "disabled"}>Importar ${i.length} funcionário${1 === i.length ? "" : "s"}</button>`,
        onMount: a => {
            $("#pv-v", a).onclick = () => {
                closeModal(!0), importarColab();
            }, $("#pv-ok", a).onclick = () => {
                const a = (new Date).toISOString();
                i.forEach(e => S.data.colab.push({
                    id: uid(),
                    ...e.c,
                    status: "ativo",
                    dependentes: 0,
                    lgpd: !1,
                    importado: !0,
                    criadoEm: a
                })), save("colab"), audit(`Importou ${i.length} funcionário(s) da planilha ${e}`), 
                closeModal(), toast(`${i.length} funcionário${1 === i.length ? " importado" : "s importados"}.`), 
                go("colab");
            };
        }
    });
}

function noturnoMin(a) {
    let e = 0;
    for (let o = 0; o + 1 < a.length; o += 2) {
        const t = minutos(a[o]);
        let s = minutos(a[o + 1]);
        s <= t && (s += 1440);
        for (const [a, o] of [ [ -120, 300 ], [ 1320, 1740 ], [ 2760, 3180 ] ]) e += Math.max(0, Math.min(s, o) - Math.max(t, a));
    }
    return e;
}

function pontoDoMes(a, e) {
    const o = S.data.config, [t, s] = e.split("-").map(Number), i = new Date(t, s, 0).getDate(), n = inicioControle(), r = hoje(), d = {
        he50: 0,
        he100: 0,
        not: 0,
        faltas: 0,
        semanasFalta: 0,
        atraso: 0,
        pend: 0,
        uteis: 0,
        repousos: 0,
        dias: 0,
        porDiv: {}
    }, l = new Set;
    for (let e = 1; e <= i; e++) {
        const i = new Date(t, s - 1, e), c = iso(i), p = turnoDia(a, i, o);
        if (0 === i.getDay() || feriado(c, o) ? d.repousos++ : d.uteis++, i >= r || pd(a.admissao) > i || c < n) continue;
        const m = regDia(a.id, c), u = m ? m.marc.slice().sort() : [];
        if (!u.length) {
            const e = emFolga(a, c);
            !p || e && e !== TIPOS_OCORR.suspensao || (d.faltas++, e && (d.suspensao = (d.suspensao || 0) + 1), 
            l.add(iso(addD(i, -i.getDay()))));
            continue;
        }
        if (u.length % 2) {
            d.pend++;
            continue;
        }
        d.dias++;
        const v = horasTrab(u), b = p ? turnoMin(p) : 0, f = v - b, x = divisorEscala(escalaDoDia(a, i, o), c), g = d.porDiv[x] || (d.porDiv[x] = {
            he50: 0,
            he100: 0,
            not: 0,
            atraso: 0
        }), h = noturnoMin(u), w = atrasoMin(a, c, u);
        b ? f > 10 && (d.he50 += f, g.he50 += f) : (d.he100 += v, g.he100 += v), d.not += h, g.not += h, d.atraso += w, g.atraso += w;
    }
    return d.semanasFalta = l.size, d.dias || d.pend || (d.semPonto = d.faltas, d.faltas = 0, 
    d.semanasFalta = 0, d.atraso = 0), d;
}

function valoresPonto(a, e, o, t) {
    const c = Object.entries(e.porDiv || {}).filter(a => +a[0] > 0), s = c.length ? Math.min(...c.map(a => +a[0])) : divisorColab(a), i = o / s, h = a => c.length ? c.reduce((e, [t, s]) => e + o / +t * (s[a] || 0), 0) : i * (e[a] || 0), n = "banco" !== t.he, r = n ? r2(1.5 * h("he50") / 60) : 0, d = n ? r2(2 * h("he100") / 60) : 0, l = r2(.2 * h("not") / 52.5);
    return {
        div: s,
        divs: c.map(a => +a[0]),
        he50: r,
        he100: d,
        not: l,
        dsr: e.uteis ? r2((r + d + l) / e.uteis * e.repousos) : 0,
        faltas: t.faltas ? r2(o / 30 * e.faltas) : 0,
        dsrFalta: t.faltas ? r2(o / 30 * e.semanasFalta) : 0,
        atraso: t.atrasos ? r2(h("atraso") / 60) : 0,
        min: {
            ...e,
            pagaHE: n
        }
    };
}

function importarPonto(a, e) {
    const o = S.data.config, t = o.folhaPonto || {
        he: "folha",
        faltas: !0,
        atrasos: !1
    }, s = (o.fechamentos || {})[a.comp];
    modal(`Importar do ponto — ${mesNome(a.comp)}`, `<p class="hint" style="margin-top:0">Calcula a partir das marcações e da escala de cada funcionário. Horas em folga, domingo e feriado entram como extra de 100%.</p>\n    ${s ? "" : `<p class="pill warn" style="white-space:normal">O ponto de ${mesNome(a.comp)} ainda não foi fechado. Revise as pendências em Ponto Biométrico > Mensal e fechamento antes de pagar.</p>`}\n    <div class="grid"><div class="fld"><label for="ip-he">Horas extras</label><select class="inp" id="ip-he">${opts([ [ "folha", "Pagar na folha (50% e 100%)" ], [ "banco", "Manter no banco de horas" ] ], t.he)}</select></div><div class="fld"><label class="row hint" style="gap:6px;margin-top:26px"><input type="checkbox" id="ip-f" ${t.faltas ? "checked" : ""}> Descontar faltas e o DSR da semana</label><label class="row hint" style="gap:6px"><input type="checkbox" id="ip-a" ${t.atrasos ? "checked" : ""}> Descontar atrasos</label></div></div>\n    <div id="ip-p"></div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ip-ok">Lançar na folha</button>',
        onMount: s => {
            let i = [];
            const n = () => {
                const e = {
                    he: $("#ip-he", s).value,
                    faltas: $("#ip-f", s).checked,
                    atrasos: $("#ip-a", s).checked
                };
                i = a.itens.map(o => {
                    const t = colabById(o.colabId);
                    return t ? {
                        i: o,
                        c: t,
                        o: e,
                        v: valoresPonto(t, pontoDoMes(t, a.comp), r2(num(o.sal) + num(o.adicFix)), e)
                    } : null;
                }).filter(Boolean);
                const o = i.reduce((a, e) => a + e.v.min.pend, 0);
                $("#ip-p", s).innerHTML = `${o ? `<p class="pill warn" style="white-space:normal">${o} dia(s) com marcação ímpar ficaram de fora. Ajuste antes de lançar.</p>` : ""}<div class="tbl-wrap" style="max-height:46vh;overflow:auto"><table><thead><tr><th>Funcionário</th><th class="n">HE 50%</th><th class="n">HE 100%</th><th class="n">Noturno</th><th class="n">DSR</th><th class="n">Faltas</th><th class="n">Atrasos</th><th class="n">Efeito</th></tr></thead><tbody>\n          ${i.map(a => {
                    const e = a.v, o = e.min, t = e.he50 + e.he100 + e.not + e.dsr, s = e.faltas + e.dsrFalta + e.atraso;
                    return `<tr><td><b>${esc(a.c.nome)}</b><div class="hint">${o.semPonto ? '<span style="color:var(--warn)">Sem marcações no mês: faltas não descontadas</span>' : `${o.dias} dias trabalhados${o.pend ? ` · ${o.pend} pendente(s)` : ""}`}</div></td>\n            <td class="n">${o.he50 ? hm(o.he50) : "—"}${e.he50 ? `<div class="hint">${brl(e.he50)}</div>` : ""}</td><td class="n">${o.he100 ? hm(o.he100) : "—"}${e.he100 ? `<div class="hint">${brl(e.he100)}</div>` : ""}</td>\n            <td class="n">${o.not ? hm(o.not) : "—"}${e.not ? `<div class="hint">${brl(e.not)}</div>` : ""}</td><td class="n">${e.dsr ? brl(e.dsr) : "—"}</td>\n            <td class="n">${o.faltas || "—"}${e.faltas ? `<div class="hint">−${brl(e.faltas + e.dsrFalta)}</div>` : ""}</td><td class="n">${o.atraso ? hm(o.atraso) : "—"}${e.atraso ? `<div class="hint">−${brl(e.atraso)}</div>` : ""}</td>\n            <td class="n"><b style="color:${t - s >= 0 ? "var(--ok)" : "var(--bad)"}">${t - s >= 0 ? "+" : "−"}${brl(Math.abs(t - s))}</b></td></tr>`;
                }).join("")}</tbody></table></div>\n          <p class="note">Quem não tem nenhuma marcação no mês fica sem desconto de faltas (pode não usar o ponto). Valor-hora = salário ÷ divisor da escala de cada dia: 220 para 44h; desde 16/12/2026, 210 para 42h e 200 para 40h (Decreto 13.173/2026). Hora noturna reduzida de 52min30s com adicional de 20% (art. 73). DSR sobre extras e noturno pela Súmula 172 do TST. Falta injustificada desconta o dia e o repouso da semana (Lei 605/49, art. 6º).</p>`;
            };
            [ "#ip-he", "#ip-f", "#ip-a" ].forEach(a => $(a, s).onchange = n), n(), $("#ip-ok", s).onclick = () => {
                i.forEach(a => a.i.ponto = a.v), o.folhaPonto = i.length ? i[0].o : t, save("config"), 
                save("folhas"), audit(`Importou o ponto na folha de ${mesNome(a.comp)}`), closeModal(), 
                toast("Valores do ponto lançados na folha."), e && e();
            };
        }
    });
}

function detalhePontoFolha(a) {
    const e = a.ponto;
    if (!e) return;
    const o = rubricasPonto(a).map(([a, e, o]) => `<div><span class="hint">${a}</span><b style="color:${"d" === o ? "var(--bad)" : "var(--ok)"}">${"d" === o ? "−" : "+"}${brl(e)}</b></div>`).join("");
    modal(`Ponto na folha — ${a.nome}`, `<div class="res">${o || '<div><span class="hint">Sem valores do ponto neste mês</span></div>'}</div><p class="note">Divisor ${e.divs && e.divs.length > 1 ? e.divs.sort((a, e) => e - a).join(" e ") : e.div} · ${e.min.dias} dias trabalhados${e.min.pagaHE ? "" : " · horas extras mantidas no banco de horas"}.</p>`, {
        size: "sm"
    });
}

function calc13(a, e) {
    const o = pd(a.admissao), t = new Date(e, 11, 31);
    if (!o || o > t) return null;
    const s = meses13(o, t), i = num(a.salario), n = S.data.folhas.filter(a => !a.tipo && a.comp.startsWith(e + "-") && a.comp < `${e}-12`).map(e => e.itens.find(e => e.colabId === a.id)).filter(Boolean), r = n.length ? r2(n.reduce((a, e) => {
        const o = e.ponto || {};
        return a + num(e.adic) + num(o.he50) + num(o.he100) + num(o.not) + num(o.dsr);
    }, 0) / n.length) : 0, d = r2((i + r) * s / 12), l = S.data.ferias.filter(o => o.colabId === a.id && (o.inicio || "").startsWith(e + "-")).reduce((a, e) => a + num(e.calc && e.calc.d13), 0), c = Math.max(0, r2(d / 2 - l)), p = calcINSS(d), m = calcIRRF(d, p, a.dependentes);
    return {
        c: a,
        avos: s,
        sal: i,
        media: r,
        total: d,
        adiant: l,
        p1: c,
        inss: p,
        irrf: m,
        p2: r2(d - c - l - p - m),
        fgts1: r2((c + l) * T().fgts),
        fgts2: r2((d - c - l) * T().fgts)
    };
}

function v13(a) {
    const e = S.ano13 || hoje().getFullYear(), o = S.data.folhas.find(a => "13" === a.tipo && a.ano === e) || null, t = podeEditar(), s = ativos().filter(a => ![ "pj", "estagio" ].includes(a.tipo)).map(a => calc13(a, e)).filter(Boolean).sort((a, e) => a.c.nome.localeCompare(e.c.nome)), i = a => r2(s.reduce((e, o) => e + o[a], 0)), n = diffD(hoje(), new Date(e, 10, 30)), r = diffD(hoje(), new Date(e, 11, 20)), d = (a, e) => o && o[a] ? `<span class="pill ok">Paga em ${fd(o[a].em.slice(0, 10))}</span>` : e < 0 ? '<span class="pill bad">Prazo vencido</span>' : `<span class="pill ${e <= 15 ? "warn" : ""}">Faltam ${e} dias</span>`;
    a.innerHTML = `<div class="row" style="margin-bottom:16px"><select class="inp" id="d3-a" style="width:auto" aria-label="Ano">${opts([ e - 1, e, e + 1 ].map(a => [ a, a ]), e)}</select><span class="sp"></span><button class="btn sec sm" id="d3-csv">Exportar CSV</button></div>\n    <div class="kpis"><div class="kpi"><b style="font-size:22px">${brl(i("total"))}</b><span>13º total da equipe</span></div><div class="kpi"><b style="font-size:22px">${brl(i("p1"))}</b><span>1ª parcela · até 30/11</span></div><div class="kpi"><b style="font-size:22px">${brl(i("p2"))}</b><span>2ª parcela líquida · até 20/12</span></div><div class="kpi"><b style="font-size:22px">${brl(i("fgts1") + i("fgts2"))}</b><span>FGTS sobre o 13º</span></div></div>\n    <div class="cols" style="margin-bottom:6px"><section class="panel"><div class="row"><h2 style="margin:0">1ª parcela</h2><span class="sp"></span>${d("p1", n)}</div><p class="hint">Metade do 13º, sem descontos. Quem recebeu o adiantamento nas férias tem o valor abatido.</p>\n      <div class="row"><button class="btn sec sm" data-rec="1">Recibos</button>${t ? '<button class="btn sec sm" data-env="1">Enviar ao portal</button>' + (o && o.p1 ? "" : '<button class="btn sm" data-pg="p1">Marcar como paga</button>') : ""}</div></section>\n    <section class="panel"><div class="row"><h2 style="margin:0">2ª parcela</h2><span class="sp"></span>${d("p2", r)}</div><p class="hint">Restante do 13º, com INSS e IRRF calculados sobre o valor total.</p>\n      <div class="row"><button class="btn sec sm" data-rec="2">Recibos</button>${t ? '<button class="btn sec sm" data-env="2">Enviar ao portal</button>' + (o && o.p2 ? "" : '<button class="btn sm" data-pg="p2">Marcar como paga</button>') : ""}</div></section></div>\n    ${s.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th class="n">Avos</th><th class="n">Salário</th><th class="n">Média variáveis</th><th class="n">13º total</th><th class="n">1ª parcela</th><th class="n">INSS</th><th class="n">IRRF</th><th class="n">2ª líquida</th></tr></thead><tbody>\n      ${s.map(a => `<tr><td><b>${esc(a.c.nome)}</b>${a.adiant ? `<div class="hint">Adiantado nas férias: ${brl(a.adiant)}</div>` : ""}</td><td class="n">${a.avos}/12</td><td class="n">${brl(a.sal)}</td><td class="n">${a.media ? brl(a.media) : "—"}</td><td class="n"><b>${brl(a.total)}</b></td><td class="n">${brl(a.p1)}</td><td class="n">${brl(a.inss)}</td><td class="n">${brl(a.irrf)}</td><td class="n"><b>${brl(a.p2)}</b></td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty">Sem funcionários com direito a 13º neste ano.</div>'}\n    <p class="note">Avos: meses com 15 dias ou mais trabalhados (Lei 4.090/62). Média das horas extras, adicional noturno e adicionais lançados nas folhas de janeiro a novembro. Confira com a contabilidade a tributação exclusiva do IRRF sobre o 13º.</p>`, 
    $("#d3-a", a).onchange = e => {
        S.ano13 = +e.target.value, v13(a);
    };
    const l = (a, o) => `<h2>Recibo de 13º salário — ${o}ª parcela de ${e}</h2><p><b>${esc(a.c.nome)}</b> · ${esc(a.c.cargo || "")} · CPF ${esc(a.c.cpf || "—")} · ${a.avos}/12 avos</p>\n    <table><tr><th>Descrição</th><th class="n">Proventos</th><th class="n">Descontos</th></tr>${1 === o ? `<tr><td>13º salário — 1ª parcela (${a.avos}/12)</td><td class="n">${brl(a.p1)}</td><td></td></tr>` : `<tr><td>13º salário integral (${a.avos}/12)</td><td class="n">${brl(a.total)}</td><td></td></tr><tr><td>Adiantamento — 1ª parcela</td><td></td><td class="n">${brl(a.p1)}</td></tr>${a.adiant ? `<tr><td>Adiantamento pago nas férias</td><td></td><td class="n">${brl(a.adiant)}</td></tr>` : ""}<tr><td>INSS sobre 13º</td><td></td><td class="n">${brl(a.inss)}</td></tr><tr><td>IRRF sobre 13º</td><td></td><td class="n">${brl(a.irrf)}</td></tr>`}\n    <tr><th>Líquido a receber</th><th class="n" colspan="2">${brl(1 === o ? a.p1 : a.p2)}</th></tr></table><div class="ass"><div>Assinatura do colaborador</div></div>`;
    $$("[data-rec]", a).forEach(a => a.onclick = () => {
        if (!s.length) return toast("Sem funcionários.", !0);
        const o = +a.dataset.rec;
        printDoc(`13º ${o}ª parcela ${e}`, s.map(a => l(a, o) + '<div class="pb"></div>').join(""));
    }), $$("[data-env]", a).forEach(a => a.onclick = () => {
        const o = +a.dataset.env, t = s.filter(a => a.c.portal && a.c.portal.ativo);
        if (!t.length) return toast("Nenhum desses funcionários tem acesso ao portal.", !0);
        confirmar(`Enviar o recibo da ${o}ª parcela para assinatura de ${t.length} funcionário(s) no portal?${s.length - t.length ? ` ${s.length - t.length} sem acesso ficam de fora.` : ""}`, () => {
            t.forEach(a => enviarDoc(a.c, `Recibo 13º — ${o}ª parcela ${e}`, l(a, o), "documento", !0)), 
            toast("Recibos enviados ao portal.");
        }, "Enviar");
    }), $$("[data-pg]", a).forEach(o => o.onclick = () => {
        const t = o.dataset.pg;
        confirmar(`Registrar a ${"p1" === t ? "1ª" : "2ª"} parcela do 13º de ${e} como paga?`, () => {
            let o = S.data.folhas.find(a => "13" === a.tipo && a.ano === e);
            o || (o = {
                id: uid(),
                tipo: "13",
                ano: e,
                comp: `${e}-13`,
                fechada: !0,
                itens: []
            }, S.data.folhas.push(o)), o[t] = {
                em: (new Date).toISOString(),
                por: S.user.nome,
                valores: s.map(a => ({
                    colabId: a.c.id,
                    valor: "p1" === t ? a.p1 : a.p2
                }))
            }, save("folhas"), audit(`Registrou a ${"p1" === t ? "1ª" : "2ª"} parcela do 13º de ${e} como paga`), 
            v13(a);
        }, "Registrar");
    }), $("#d3-csv", a).onclick = () => baixar(`13_salario_${e}.csv`, "\ufeffFuncionário;Avos;Salário;Média variáveis;13º total;1ª parcela;INSS;IRRF;2ª líquida\n" + s.map(a => [ a.c.nome, a.avos, a.sal, a.media, a.total, a.p1, a.inss, a.irrf, a.p2 ].map(a => "number" == typeof a ? String(a).replace(".", ",") : `"${a}"`).join(";")).join("\n"), "text/csv;charset=utf-8");
}

function registrarHist(a, e, o, t, s, i = iso(hoje())) {
    String(o ?? "") !== String(t ?? "") && (a.historico = [ ...a.historico || [], {
        tipo: e,
        de: o,
        para: t,
        motivo: s || "",
        data: i,
        por: S.user.nome,
        em: (new Date).toISOString()
    } ]);
}

function loteEscala(a, e) {
    modal(`Mudar escala de ${a.length} funcionário${a.length > 1 ? "s" : ""}`, `<div class="fld"><label for="le-e">Nova escala</label><select class="inp" id="le-e">${opts(listaEscalas(S.data.config).map(a => [ a.id, `${a.nome} · ${resumoEscala(a)}` ]), escalaDe(a[0], S.data.config).id)}</select></div><div class="fld"><label for="le-d">Vale a partir de</label><input class="inp" type="date" id="le-d" value="${iso(hoje())}"><span class="hint">Os dias antes dessa data continuam com a escala antiga no ponto, no banco de horas e na folha.</span></div><p class="hint">${a.map(a => esc(a.nome.split(" ")[0])).join(", ")}</p>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="le-ok">Aplicar</button>',
        onMount: o => $("#le-ok", o).onclick = () => {
            const t = $("#le-e", o).value, s = a => (listaEscalas(S.data.config).find(e => e.id === a) || {}).nome, i = $("#le-d", o).value || iso(hoje());
            a.forEach(a => {
                escalaDe(a, S.data.config).id !== t && (guardarEscalaAnterior(a, iso(addD(pd(i), -1))), registrarHist(a, "escala", s(escalaDe(a, S.data.config).id), s(t), "", i)), 
                a.escalaId = t;
            }), save("colab"), audit(`Mudou a escala de ${a.length} funcionário(s) para ${s(t)}`), 
            closeModal(), toast("Escala aplicada."), e();
        }
    });
}

function loteReajuste(a, e) {
    modal(`Reajuste salarial — ${a.length} funcionário${a.length > 1 ? "s" : ""}`, `<div class="grid"><div class="fld"><label for="lr-t">Tipo</label><select class="inp" id="lr-t">${opts([ [ "pct", "Percentual (%)" ], [ "soma", "Acréscimo em R$" ], [ "fixo", "Novo salário fixo" ] ], "pct")}</select></div><div class="fld"><label for="lr-v">Valor</label><input class="inp" id="lr-v" inputmode="decimal" placeholder="Ex.: 5,5"></div>\n      <div class="fld"><label for="lr-m">Motivo</label><select class="inp" id="lr-m">${opts([ "Dissídio / convenção coletiva", "Reajuste do salário mínimo", "Mérito", "Promoção", "Correção salarial", "Outro" ].map(a => [ a, a ]), "Dissídio / convenção coletiva")}</select></div><div class="fld"><label for="lr-d">Vigência</label><input class="inp" type="date" id="lr-d" value="${iso(new Date(hoje().getFullYear(), hoje().getMonth(), 1))}"></div></div>\n    <div id="lr-p"></div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="lr-ok">Aplicar reajuste</button>',
        onMount: o => {
            const t = a => {
                const e = $("#lr-t", o).value, t = num($("#lr-v", o).value), s = num(a.salario);
                return r2("pct" === e ? s * (1 + t / 100) : "soma" === e ? s + t : t);
            }, s = () => {
                const e = a.filter(a => t(a) < num(a.salario));
                return $("#lr-p", o).innerHTML = `<div class="tbl-wrap" style="max-height:40vh;overflow:auto"><table><thead><tr><th>Funcionário</th><th class="n">Atual</th><th class="n">Novo</th><th class="n">Diferença</th></tr></thead><tbody>${a.map(a => `<tr><td>${esc(a.nome)}</td><td class="n">${brl(a.salario)}</td><td class="n"><b>${brl(t(a))}</b></td><td class="n" style="color:${t(a) < num(a.salario) ? "var(--bad)" : "var(--ok)"}">${brl(t(a) - num(a.salario))}</td></tr>`).join("")}</tbody></table></div>\n          ${e.length ? `<p class="pill bad" style="white-space:normal">${e.length} ficaria(m) com salário menor. A redução salarial é proibida (Constituição, art. 7º, VI), salvo acordo coletivo.</p>` : ""}`, 
                e.length;
            };
            o.addEventListener("input", s), o.addEventListener("change", s), s(), $("#lr-ok", o).onclick = () => {
                if (!num($("#lr-v", o).value)) return toast("Informe o valor do reajuste.", !0);
                if (s()) return toast("Corrija o reajuste: há salários que diminuiriam.", !0);
                const i = $("#lr-m", o).value, n = $("#lr-d", o).value || iso(hoje());
                a.forEach(a => {
                    const e = t(a);
                    registrarHist(a, "salario", num(a.salario), e, i, n), a.salario = e;
                }), save("colab"), audit(`Aplicou reajuste (${i}) em ${a.length} funcionário(s)`), 
                closeModal(), toast("Reajuste aplicado. A próxima folha já usa os novos salários."), 
                e();
            };
        }
    });
}

async function lotePortal(a, e) {
    const o = a.filter(a => !cpfValido((a.cpf || "").replace(/\D/g, ""))), t = a.filter(a => !o.includes(a)), s = t.filter(a => a.portal && a.portal.ativo);
    modal("Liberar portal em lote", `<p style="margin-top:0">${t.length - s.length} funcionário(s) recebem acesso novo.${s.length ? ` ${s.length} já têm acesso.` : ""}${o.length ? ` ${o.length} sem CPF válido ficam de fora: ${o.map(a => esc(a.nome.split(" ")[0])).join(", ")}.` : ""}</p>\n    ${s.length ? '<label class="row hint" style="gap:6px"><input type="checkbox" id="lp-n"> Gerar nova senha também para quem já tem acesso</label>' : ""}<div id="lp-r"></div>`, {
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="lp-ok">Liberar acessos</button>',
        onMount: a => $("#lp-ok", a).onclick = async () => {
            const o = t.filter(e => !(e.portal && e.portal.ativo) || $("#lp-n", a) && $("#lp-n", a).checked);
            if (!o.length) return toast("Ninguém para liberar.", !0);
            const s = $("#lp-ok", a);
            s.disabled = !0;
            const i = [];
            for (const e of o) {
                $("#lp-r", a).innerHTML = `<p class="hint">Liberando ${i.length + 1} de ${o.length}…</p>`;
                const t = await criarAcessoPortal(e);
                t && i.push({
                    c: e,
                    ...t
                });
            }
            s.remove(), e(), $("#lp-r", a).innerHTML = `<ul class="list">${i.map(a => `<li><div class="t"><div>${esc(a.c.nome)}</div><div>Senha: <b>${a.senha}</b></div></div>${a.tel.length >= 10 ? `<a class="btn sm" href="https://wa.me/55${a.tel}?text=${encodeURIComponent(a.msg)}" target="_blank" rel="noopener">WhatsApp</a>` : ""}</li>`).join("")}</ul><button class="btn sec sm" id="lp-cp">Copiar todas as mensagens</button>`, 
            $("#lp-cp", a).onclick = () => navigator.clipboard.writeText(i.map(a => a.msg).join("\n\n———\n\n")).then(() => toast("Mensagens copiadas."));
        }
    });
}

function loteDoc(a) {
    const e = S.data.templates;
    if (!e.length) return toast("Crie um template em Templates de Documentos primeiro.", !0);
    const o = a.filter(a => a.portal && a.portal.ativo);
    modal("Enviar documento em lote", `<div class="fld"><label for="ld-t">Documento</label><select class="inp" id="ld-t">${opts(e.map(a => [ a.id, a.titulo ]), e[0].id)}</select></div><p class="hint">${o.length} de ${a.length} têm acesso ao portal e vão receber o documento para assinar, preenchido com os dados de cada um.</p>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ld-ok">Enviar</button>',
        onMount: a => $("#ld-ok", a).onclick = () => {
            if (!o.length) return toast("Nenhum selecionado tem acesso ao portal.", !0);
            const t = e.find(e => e.id === $("#ld-t", a).value);
            o.forEach(a => enviarDoc(a, t.titulo, `<h2>${esc(t.titulo)}</h2>${esc(preencherTpl(t.corpo, a)).split(/\n{2,}/).map(a => `<p>${a.replace(/\n/g, "<br>")}</p>`).join("")}`, t.categoria, !0)), 
            closeModal(), toast(`Documento enviado para ${o.length} funcionário(s).`);
        }
    });
}

function passosInicio() {
    const a = S.data.config, e = a.empresa || {};
    return [ {
        k: "empresa",
        t: "Complete os dados da empresa",
        s: "Razão social, CNPJ e cidade aparecem nos documentos.",
        ok: !(!e.cnpj || !e.cidade),
        ir: () => {
            S.cfgAba = "empresa", go("config");
        },
        adm: !0
    }, {
        k: "logo",
        t: "Envie a logo da empresa",
        s: "Ela sai no topo de relatórios, recibos e documentos.",
        ok: !!e.logo,
        ir: () => {
            S.cfgAba = "empresa", go("config");
        },
        adm: !0
    }, {
        k: "escala",
        t: "Confira as escalas e os feriados",
        s: "Ajuste horários e cadastre os feriados da sua cidade.",
        ok: !(!a.escalas && !a.jornadaConferida),
        ir: () => {
            S.cfgAba = "jornada", go("config");
        },
        adm: !0
    }, {
        k: "colab",
        t: "Cadastre os funcionários",
        s: "Um por um ou importando uma planilha do Excel.",
        ok: S.data.colab.length > 0,
        ir: () => go("colab")
    }, {
        k: "loja",
        t: "Cadastre a loja no mapa",
        s: "Para conferir se o ponto foi batido no local de trabalho.",
        ok: (a.lojas || []).length > 0,
        ir: () => {
            S.bioAba = "geo", go("bio");
        }
    }, {
        k: "portal",
        t: "Libere o portal para a equipe",
        s: "Cada um recebe a senha pelo WhatsApp e já pode bater ponto.",
        ok: S.data.colab.some(a => a.portal && a.portal.ativo),
        ir: () => go("colab")
    }, {
        k: "bio",
        t: "Cadastre a biometria facial",
        s: "Ao vivo: pelo computador ou mandando o link para o celular.",
        ok: S.data.faces.some(faceOk),
        ir: () => {
            S.bioAba = "faces", go("bio");
        }
    } ].filter(a => !a.adm || can("admin"));
}

function painelPassos() {
    if (S.data.config.passosOcultos || !can("admin", "rh")) return "";
    const a = passosInicio(), e = a.filter(a => a.ok).length;
    return e === a.length ? "" : `<section class="panel passos"><div class="row"><div><h2 style="margin:0">Primeiros passos</h2><div class="hint">${e} de ${a.length} concluídos · deixe tudo pronto para a equipe começar</div></div><span class="sp"></span><button class="btn ghost sm" id="pp-x">Ocultar</button></div>\n    <div class="bar" style="margin:12px 0 6px"><i style="width:${e / a.length * 100}%"></i></div>\n    <ol class="passos-l">${a.map(a => `<li class="${a.ok ? "ok" : ""}"><span class="pp-n">${a.ok ? "✓" : ""}</span><div class="t"><b>${a.t}</b><div class="hint">${a.s}</div></div>${a.ok ? '<span class="pill ok">Feito</span>' : `<button class="btn sm" data-passo="${a.k}">Fazer agora</button>`}</li>`).join("")}</ol></section>`;
}
