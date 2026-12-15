const AG_DEMO = () => `nexum:${S.tenant.id}:agendaAvisos`;

async function agendadosLer() {
    if ("undefined" != typeof FB_ON && FB_ON && FB.db) try {
        return (await FB.db.collection("agendaAvisos").where("tid", "==", S.tenant.id).get()).docs.map(a => a.data()).filter(a => !a.enviado);
    } catch (a) {
        return [];
    }
    try {
        return JSON.parse(localStorage.getItem(AG_DEMO()) || "[]").filter(a => !a.enviado);
    } catch (a) {
        return [];
    }
}

async function agendadoSalvar(a) {
    if ("undefined" != typeof FB_ON && FB_ON && FB.db) return FB.db.doc(`agendaAvisos/${a.tid}_${a.id}`).set(a);
    const e = JSON.parse(localStorage.getItem(AG_DEMO()) || "[]");
    e.push(a), localStorage.setItem(AG_DEMO(), JSON.stringify(e));
}

async function agendadoApagar(a) {
    if ("undefined" != typeof FB_ON && FB_ON && FB.db) return FB.db.doc(`agendaAvisos/${a.tid}_${a.id}`).delete();
    localStorage.setItem(AG_DEMO(), JSON.stringify(JSON.parse(localStorage.getItem(AG_DEMO()) || "[]").filter(e => e.id !== a.id)));
}

async function agendadosVencidos() {
    if ("undefined" != typeof FB_ON && FB_ON) return;
    const a = JSON.parse(localStorage.getItem(AG_DEMO()) || "[]"), e = (new Date).toISOString();
    let o = 0;
    a.filter(a => !a.enviado && a.quando <= e).forEach(a => {
        S.data.avisos.push({
            id: a.id,
            titulo: a.titulo,
            texto: a.texto,
            fixado: !!a.fixado,
            ...a.exigeCiencia ? {
                exigeCiencia: !0,
                cientes: []
            } : {},
            em: a.quando,
            por: a.por,
            lidos: [],
            agendado: !0
        }), a.enviado = !0, o++;
    }), o && (localStorage.setItem(AG_DEMO(), JSON.stringify(a)), save("avisos"));
}

{
    const a = pushEnviar;
    pushEnviar = function(e, o, t, n, i) {
        const s = /^aviso-(.+)$/.exec(String(i || ""));
        if (s) {
            const a = (S.data.avisos || []).find(a => a.id === s[1]);
            if (a && a.agendado) return;
        }
        return a.apply(this, arguments);
    };
}

{
    const a = vPortal;
    vPortal = function(e, o, t) {
        const n = a.apply(this, arguments);
        try {
            if ("avisos" !== (o || S.portalAba) || !podeEditar()) return n;
            const a = $("#av-ok", e);
            if (!a || $("#av-qd", e)) return n;
            agendadosVencidos(), a.insertAdjacentHTML("beforebegin", `<label class="row hint" style="gap:6px" for="av-qd">Agendar para <input class="inp" type="datetime-local" id="av-qd" style="width:auto" min="${new Date(Date.now() - 6e4 * (new Date).getTimezoneOffset()).toISOString().slice(0, 16)}"></label>`);
            const i = $("#av-qd", e);
            i.oninput = () => {
                a.textContent = i.value ? "Agendar" : "Publicar";
            };
            const s = a.onclick;
            a.onclick = async () => {
                if (!i.value) return s();
                if (avfLista().length) return toast("O agendamento ainda não leva fotos. Apague a data para publicar agora com as fotos.", !0);
                const o = $("#av-t", e).value.trim(), n = $("#av-x", e).value.trim(), r = new Date(i.value);
                if (!o || !n) return toast("Informe título e mensagem.", !0);
                if (!(r > new Date(Date.now() + 3e5))) return toast("Escolha uma data e hora pelo menos 5 minutos à frente.", !0);
                const d = {
                    tid: S.tenant.id,
                    id: uid(),
                    titulo: o.slice(0, 120),
                    texto: n.slice(0, 3e3),
                    fixado: $("#av-f", e).checked,
                    exigeCiencia: !(!$("#av-c", e) || !$("#av-c", e).checked),
                    quando: r.toISOString(),
                    por: S.user.nome || "",
                    criadoEm: (new Date).toISOString(),
                    enviado: !1
                };
                a.disabled = !0;
                try {
                    await agendadoSalvar(d), audit(`Agendou o comunicado "${o}" para ${r.toLocaleString("pt-BR")}`), 
                    toast(`Comunicado agendado para ${r.toLocaleString("pt-BR", {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit"
                    })}.`), vPortal(e, "avisos", t);
                } catch (e) {
                    a.disabled = !1, toast("Não foi possível agendar: " + (e.code || e.message), !0);
                }
            }, agendadosLer().then(a => {
                if (!a.length || !e.isConnected || $("#av-ag", e)) return;
                const o = document.createElement("section");
                o.className = "panel", o.id = "av-ag", o.innerHTML = `<h2 style="margin:0 0 8px">Agendados</h2><ul class="list">${a.sort((a, e) => a.quando.localeCompare(e.quando)).map(a => `<li><div class="t"><div><span class="pill warn">${new Date(a.quando).toLocaleString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit"
                })}</span> ${esc(a.titulo)}</div><div style="white-space:pre-wrap">${esc(a.texto.slice(0, 160))}${a.texto.length > 160 ? "…" : ""}</div></div><button class="btn ghost sm" data-agx="${a.id}" style="color:var(--bad)">Cancelar</button></li>`).join("")}</ul><p class="hint" style="margin:8px 0 0">Na hora marcada, o comunicado aparece no portal e todos recebem o aviso no celular (e por e-mail, se a empresa ligou).</p>`;
                $("#av-ok", e).closest("section").after(o), $$("[data-agx]", o).forEach(o => o.onclick = () => confirmar("Cancelar este comunicado agendado?", async () => {
                    const n = a.find(a => a.id === o.dataset.agx);
                    await agendadoApagar(n), audit(`Cancelou o comunicado agendado "${n.titulo}"`), 
                    vPortal(e, "avisos", t);
                }, "Cancelar comunicado", !0));
            });
        } catch (a) {
            console.warn(a);
        }
        return n;
    };
}

const CAL_TIPOS = {
    aniv: "Aniversários",
    ferias: "Férias",
    afast: "Atestados e afastamentos",
    folga: "Folgas e domingos",
    exame: "Exames",
    feriado: "Feriados",
    prazo: "Prazos",
    pag: "Pagamentos",
    adm: "Admissões e entrevistas",
    manual: "Compromissos"
}, CAL_AFAST = [ "atestado", "afast_inss", "lic_maternidade", "lic_paternidade", "lic_casamento", "lic_luto", "suspensao" ];

{
    const a = eventosAgenda;
    eventosAgenda = function(e, o) {
        const t = a.apply(this, arguments);
        try {
            if (1 !== e.getDate()) return t;
            const a = iso(e), n = iso(o), i = (e, o, i, s) => {
                const r = "string" == typeof e ? e : iso(e);
                r >= a && r <= n && t.push({
                    data: r,
                    t: o,
                    tipo: i,
                    k: s
                });
            };
            S.data.ferias.forEach(a => {
                const e = colabById(a.colabId);
                if (e && a.inicio) for (let o = 1; o < (+a.dias || 0); o++) i(addD(pd(a.inicio), o), `De férias: ${e.nome}`, "ferias", "ferias");
            }), S.data.ocorr.filter(a => CAL_AFAST.includes(a.tipo) && (a.inicio || a.data)).forEach(a => {
                const e = colabById(a.colabId);
                if (!e) return;
                const o = Math.max(1, Math.min(120, +a.dias || 1));
                for (let t = 0; t < o; t++) i(addD(pd(a.inicio || a.data), t), `${TIPOS_OCORR[a.tipo] || "Afastamento"}: ${e.nome}`, "prazo", "afast");
            }), (S.data.escdom || []).forEach(a => (a.dias || []).forEach(e => {
                const o = (e.trab || []).map(a => (colabById(a) || {}).nome).filter(Boolean).map(a => a.split(" ")[0]);
                o.length && i(e.data, `${"feriado" === e.tipo ? "Feriado" : "Domingo"}${a.lojaNome ? " · " + a.lojaNome : ""}: trabalham ${o.join(", ")}`, "manual", "folga");
            })), (S.data.bh || []).filter(a => "folga" === a.tipo || /folga/i.test(a.obs || a.motivo || "")).forEach(a => {
                const e = colabById(a.colabId);
                e && a.data && i(a.data, `Folga: ${e.nome}`, "manual", "folga");
            }), (S.data.docs || []).filter(a => a.exame && a.exame.ate && "cancelado" !== a.status).forEach(a => {
                const e = colabById(a.colabId);
                e && i(a.exame.ate, `Exame ${a.exame.tipo || ""} até hoje: ${e.nome}`, "prazo", "exame");
            }), t.forEach(a => {
                a.k || (a.k = /^Aniversário/.test(a.t) ? "aniv" : /^Início das férias/.test(a.t) ? "ferias" : "feriado" === a.tipo ? "feriado" : "pag" === a.tipo ? "pag" : "adm" === a.tipo || "entrev" === a.tipo ? "adm" : "manual" === a.tipo ? "manual" : "prazo");
            }), t.sort((a, e) => a.data.localeCompare(e.data) || (a.hora || "").localeCompare(e.hora || ""));
        } catch (a) {
            console.warn(a);
        }
        return t;
    };
}

{
    const a = vAgenda;
    vAgenda = function(e) {
        const o = a.apply(this, arguments);
        try {
            const a = new Set(S.calFora || []), o = S.agMes ? pd(S.agMes + "-01") : new Date(hoje().getFullYear(), hoje().getMonth(), 1), t = eventosAgenda(new Date(o.getFullYear(), o.getMonth(), 1), new Date(o.getFullYear(), o.getMonth() + 1, 0)), n = {};
            t.forEach(a => n[a.k] = (n[a.k] || 0) + 1);
            const i = document.createElement("div");
            i.className = "cal-f", i.setAttribute("role", "group"), i.setAttribute("aria-label", "Mostrar no calendário"), 
            i.innerHTML = Object.entries(CAL_TIPOS).map(([e, o]) => `<label class="cal-fk k-${e}${a.has(e) ? "" : " on"}"><input type="checkbox" data-calk="${e}" ${a.has(e) ? "" : "checked"}><i></i>${o}${n[e] ? ` <small>${n[e]}</small>` : ""}</label>`).join("");
            e.querySelector(".row").after(i);
            [ ...e.querySelectorAll(".cal-d:not(.vazio)") ].forEach((e, n) => {
                const i = iso(new Date(o.getFullYear(), o.getMonth(), n + 1)), s = t.filter(e => e.data === i && !a.has(e.k)), r = e.querySelector(".cal-n");
                e.querySelectorAll(".cal-e,.cal-mais,small").forEach(a => a.remove()), s.slice(0, 3).forEach(a => r.insertAdjacentHTML("afterend", `<span class="cal-e k-${a.k}" title="${esc(a.t)}">${esc(a.t.replace(/^(Aniversário|De férias|Início das férias|Atestado médico|Feriado|Folga): /, ""))}</span>`));
                [ ...e.querySelectorAll(".cal-e") ].reverse().forEach(a => e.appendChild(a)), s.length > 3 && e.insertAdjacentHTML("beforeend", `<small class="cal-mais">+${s.length - 3}</small>`), 
                e.title = s.map(a => a.t).join("\n");
            }), $$("[data-calk]", i).forEach(a => a.onchange = () => {
                const o = new Set(S.calFora || []);
                a.checked ? o.delete(a.dataset.calk) : o.add(a.dataset.calk), S.calFora = [ ...o ], 
                vAgenda(e);
            });
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

try {
    const a = NAV.find(a => "agenda" === a[0]);
    a && (a[1] = "Calendário da equipe");
} catch (a) {
    self.__eng && __eng(a);
}

!function() {
    const a = document.createElement("style");
    a.textContent = '\n  .cal-f{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}.cal-fk{display:inline-flex;gap:6px;align-items:center;padding:5px 10px;border:1px solid var(--line);border-radius:99px;font-size:13px;cursor:pointer;opacity:.55}\n  .cal-fk.on{opacity:1}.cal-fk input{position:absolute;opacity:0;width:1px;height:1px}.cal-fk i{width:10px;height:10px;border-radius:50%;background:var(--k)}.cal-fk small{color:var(--mut)}.cal-fk:focus-within{outline:2px solid var(--pri)}\n  .cal-e[class*="k-"]{background:color-mix(in srgb,var(--k) 16%,transparent);color:var(--k)}.cal-mais{font-size:11px;color:var(--mut)}\n  .k-aniv{--k:#16a34a}.k-ferias{--k:#1f5eff}.k-afast{--k:#c62d46}.k-folga{--k:#7c3aed}.k-exame{--k:#0e7490}.k-feriado{--k:#d97706}.k-prazo{--k:#b45309}.k-pag{--k:#64748b}.k-adm{--k:#0ea5e9}.k-manual{--k:#334155}', 
    document.head.appendChild(a);
}();

const waNumRH = a => {
    let e = String(a || "").replace(/\D/g, "");
    return e.length <= 11 && (e = "55" + e), /^55\d{10}$/.test(e) && /[6-9]/.test(e[4]) && (e = e.slice(0, 4) + "9" + e.slice(4)), 
    e;
};

function resumoConsulta(a) {
    const e = S.data.config, o = (e.empresa || {}).nome || S.tenant.nome || "", t = hoje(), n = [ "dom", "seg", "ter", "qua", "qui", "sex", "sáb" ];
    let i = "";
    try {
        const o = extratoBH(a.id, S.data.ponto, S.data.bh, a, e).saldo;
        i = o >= 0 ? `Você tem ${hmS(Math.round(o))} de saldo positivo no banco de horas.` : `Você está devendo ${hmS(Math.round(-o))} no banco de horas.`;
    } catch (a) {
        i = "Não consegui calcular o seu banco de horas agora.";
    }
    let s = "";
    try {
        const e = statusFerias(a), o = S.data.ferias.filter(e => e.colabId === a.id && e.inicio >= iso(t)).sort((a, e) => a.inicio.localeCompare(e.inicio))[0];
        s = o ? `Suas próximas férias começam em ${fd(o.inicio)}, com ${o.dias} dias.` : e.saldo ? `Você tem ${e.saldo} dias de férias para tirar${e.limite ? `, até ${fd(iso(e.limite))}` : ""}. Combine a data com o RH.` : "Em aquisição" === e.txt ? `Você ainda está completando o primeiro ano. As férias liberam em ${fd(iso(addM(pd(a.admissao), 12)))}.` : "Você está com as férias em dia.";
    } catch (a) {
        s = "";
    }
    let r = "";
    try {
        const e = S.data.holerites.filter(e => e.colabId === a.id).sort((a, e) => e.comp.localeCompare(a.comp))[0];
        if (e) {
            const o = S.data.folhas.find(a => !a.tipo && a.comp === e.comp), t = o && o.itens.find(e => e.colabId === a.id), n = t ? folhaItem(t).liq : null, i = "function" == typeof aceitePortal ? aceitePortal("holerite", e.comp, a.id) : null;
            r = `Seu último holerite é de ${mesNome(e.comp)}${null != n ? `, com líquido de ${brl(n)}` : ""}.${e.pagoEm ? ` Pago em ${fd(e.pagoEm)}.` : ""}${i ? " Você já assinou." : " Ele está esperando a sua assinatura no portal."}`;
        } else r = "Ainda não há holerite publicado para você.";
    } catch (a) {
        r = "";
    }
    const d = [];
    for (let o = 0; o < 7; o++) {
        const i = addD(t, o), s = iso(i);
        let r = null;
        try {
            r = emFolga(a, s) ? null : turnoDia(a, i, e);
        } catch (a) {
            self.__eng && __eng(a);
        }
        d.push(`${0 === o ? "hoje" : 1 === o ? "amanhã" : n[i.getDay()] + " " + fd(s).slice(0, 5)}: ${r ? `${r.ent} às ${r.sai}` : "folga"}`);
    }
    return {
        tid: S.tenant.id,
        colabId: a.id,
        nome: String(a.nome || "").split(" ")[0],
        empresa: o,
        cpfFim: String(a.cpf || "").replace(/\D/g, "").slice(-3),
        bh: i,
        ferias: s,
        holerite: r,
        escala: d.join("\n"),
        atualizadoEm: (new Date).toISOString()
    };
}

async function sincConsultaWhats(a) {
    if (!("undefined" != typeof FB_ON && FB_ON && FB.db && S.tenant && S.data && can("admin", "rh"))) return 0;
    if (!(S.data.config || {}).whatsConsulta) return 0;
    const e = `nexum:${S.tenant.id}:waConsulta`;
    if (!a) try {
        if (Date.now() - (+localStorage.getItem(e) || 0) < 144e5) return 0;
    } catch (a) {
        self.__eng && __eng(a);
    }
    const o = ativos().filter(a => "pj" !== a.tipo && String(a.telefone || "").replace(/\D/g, "").length >= 10 && 11 === String(a.cpf || "").replace(/\D/g, "").length);
    let t = 0;
    for (let a = 0; a < o.length; a += 400) {
        const e = FB.db.batch();
        o.slice(a, a + 400).forEach(a => {
            const o = waNumRH(a.telefone);
            e.set(FB.db.doc(`waConsulta/${o}_${S.tenant.id}`), {
                tel: o,
                ...resumoConsulta(a)
            }), t++;
        }), await e.commit();
    }
    try {
        localStorage.setItem(e, String(Date.now()));
    } catch (a) {
        self.__eng && __eng(a);
    }
    return t;
}

setTimeout(() => sincConsultaWhats().catch(a => console.warn("consulta whats", a)), 15e3);

{
    const a = vConfig;
    vConfig = function(e, o) {
        a.apply(this, arguments);
        try {
            const a = $("#av-p", e);
            if (!a || $("#av-wc", a)) return;
            const o = S.data.config || {};
            a.querySelector(".row.end").insertAdjacentHTML("beforebegin", `<label class="row" style="gap:8px;margin:0 0 10px"><input type="checkbox" id="av-wc" ${o.whatsConsulta ? "checked" : ""}> Funcionário consulta pelo WhatsApp da NEXUM: saldo de horas, último holerite, férias e escala da semana</label>`);
            const t = $("#av-ok", a), n = t.onclick;
            t.onclick = () => {
                n(), S.data.config.whatsConsulta = $("#av-wc", a).checked, save("config"), S.data.config.whatsConsulta && sincConsultaWhats(!0).then(a => a && toast(`${a} funcionário(s) já podem consultar pelo WhatsApp.`)).catch(__e => {
                    self.__eng && __eng(__e);
                });
            };
        } catch (a) {
            console.warn(a);
        }
    };
}

const VOZ_ACOES = "ir (abrir uma tela), atestado (lançar atestado de um funcionário), folga (dar folga num dia), comunicado (rascunho de comunicado para todos), pergunta (consultar informação: quem faltou, quem está de férias, aniversários, banco de horas, escala)";

function vozContexto() {
    const a = iso(hoje());
    let e = [];
    try {
        e = ativos().map(a => ({
            c: a,
            ..."function" == typeof statusAgora ? statusAgora(a) : {}
        }));
    } catch (a) {
        self.__eng && __eng(a);
    }
    const o = ativos().slice(0, 150).map(o => {
        let t = "";
        try {
            t = hmS(Math.round(extratoBH(o.id, S.data.ponto, S.data.bh, o, S.data.config).saldo));
        } catch (a) {
            self.__eng && __eng(a);
        }
        const n = e.find(a => a.c.id === o.id) || {}, i = S.data.ferias.filter(e => e.colabId === o.id && iso(addD(pd(e.inicio), (+e.dias || 1) - 1)) >= a).map(a => `${a.inicio}+${a.dias}d`).join(",");
        return `${o.id}|${o.nome}|${o.cargo || ""}|loja:${o.loja || ""}|hoje:${n.st || ""}|bh:${t}|ferias:${i}|nasc:${(o.nascimento || "").slice(5)}`;
    });
    return `Hoje é ${a} (${(new Date).toLocaleDateString("pt-BR", {
        weekday: "long"
    })}). Funcionários (id|nome|cargo|loja|situação agora|banco de horas|férias marcadas|aniversário MM-DD):\n${o.join("\n")}`;
}

async function vozEntender(a) {
    const e = NAV.filter(a => can(...a[2] || [])).map(a => `${a[0]}=${a[1]}`).join("; "), o = `Você transforma o pedido falado de um gestor de RH em UMA ação do sistema NEXUM RH. Responda só com JSON, sem texto fora dele, no formato {"acao":"ir|atestado|folga|comunicado|pergunta|nada","tela":"chave","colabId":"id","data":"AAAA-MM-DD","dias":1,"titulo":"","texto":"","resposta":"","resumo":"frase curta do que será feito"}.\nAções possíveis: ${VOZ_ACOES}. Telas (chave=nome): ${e}.\nRegras: use só ids da lista; se o nome for ambíguo ou não existir, use acao "nada" e explique em "resumo". Datas relativas (hoje, amanhã, sábado, dia 25) viram AAAA-MM-DD. Em "pergunta", responda em "resposta" em português, curto e direto, usando só os dados da lista. Nunca invente dados.`, t = await perguntarIA([ {
        role: "user",
        content: `${vozContexto()}\n\nPedido: ${a}`
    } ], o), n = String(t).match(/\{[\s\S]*\}/);
    if (!n) throw new Error("Não entendi o pedido. Tente de outro jeito.");
    return JSON.parse(n[0]);
}

function vozExecutar(a) {
    const e = a.colabId && colabById(a.colabId), o = /^\d{4}-\d{2}-\d{2}$/.test(a.data || "") ? a.data : iso(hoje());
    if ("ir" !== a.acao) {
        if ("atestado" === a.acao && e) {
            const t = Math.max(1, Math.min(60, parseInt(a.dias) || 1));
            return S.data.ocorr.push({
                id: uid(),
                colabId: e.id,
                tipo: "atestado",
                data: o,
                inicio: o,
                dias: t,
                desc: `Atestado de ${t} dia(s), lançado por comando de voz`
            }), save("ocorr"), audit(`Lançou atestado de ${t} dia(s) para ${e.nome} (comando de voz)`), 
            toast(`Atestado de ${e.nome} lançado. Anexe a foto em Atestados.`), void closeModal();
        }
        return "folga" === a.acao && e ? (e.excecoes = {
            ...e.excecoes || {},
            [o]: {
                folga: !0,
                motivo: "Folga (comando de voz)"
            }
        }, save("colab"), audit(`Deu folga para ${e.nome} em ${fd(o)} (comando de voz)`), 
        toast(`Folga de ${primeiroNome(e.nome)} em ${fd(o)} marcada na escala.`), void closeModal()) : "comunicado" === a.acao ? (closeModal(), 
        S.portalAba = "avisos", go("com"), void setTimeout(() => {
            const e = $("#av-t"), o = $("#av-x");
            e && (e.value = a.titulo || ""), o && (o.value = a.texto || ""), toast("Rascunho pronto. Revise e publique.");
        }, 300)) : void 0;
    }
    NAV.some(e => e[0] === a.tela) && (closeModal(), go(a.tela));
}

function vozDescricao(a) {
    const e = a.colabId && colabById(a.colabId), o = a.data ? fd(a.data) : "hoje";
    return "ir" === a.acao ? `Abrir a tela <b>${esc((NAV.find(e => e[0] === a.tela) || [ , a.tela ])[1])}</b>.` : "atestado" === a.acao && e ? `Lançar <b>atestado de ${parseInt(a.dias) || 1} dia(s)</b> para <b>${esc(e.nome)}</b> a partir de <b>${o}</b>.` : "folga" === a.acao && e ? `Dar <b>folga</b> para <b>${esc(e.nome)}</b> em <b>${o}</b>.` : "comunicado" === a.acao ? `Abrir um <b>rascunho de comunicado</b>: “${esc(a.titulo || "")}”.` : "";
}

function vozModal(a) {
    const e = window.SpeechRecognition || window.webkitSpeechRecognition;
    modal("Comando de voz", `<p class="hint" style="margin-top:0">Fale o que quer fazer. Exemplos: “lançar atestado de 2 dias para o Diego a partir de hoje”, “dar folga para a Carla no sábado”, “quem está de férias em dezembro?”, “abrir o banco de horas”.</p>\n    <div class="vz-mic"><button type="button" class="vz-b" id="vz-b" aria-label="Falar">🎤</button><span id="vz-st" aria-live="polite">${e ? "Toque no microfone e fale." : "Seu navegador não ouve a voz. Escreva o pedido abaixo."}</span></div>\n    <div class="fld"><label for="vz-t">Pedido</label><textarea class="inp" id="vz-t" rows="2" placeholder="Ou escreva aqui">${esc(a || "")}</textarea></div><div id="vz-r" aria-live="polite"></div>`, {
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="vz-ok">Entender</button>',
        onMount: a => {
            const o = $("#vz-st", a), t = $("#vz-t", a), n = $("#vz-r", a);
            let i = null;
            const s = async () => {
                const e = t.value.trim();
                if (!e) return toast("Fale ou escreva o pedido.", !0);
                if (!iaChave()) return toast("Conecte a IA em Configurações > Integrações.", !0);
                n.innerHTML = '<p class="hint">Entendendo…</p>', $("#vz-ok", a).disabled = !0;
                try {
                    const o = await vozEntender(e);
                    "pergunta" === o.acao ? n.innerHTML = `<div class="vz-res"><b>Resposta</b><p>${mdLeve(o.resposta || "Não encontrei essa informação.")}</p></div>` : "nada" !== o.acao && vozDescricao(o) ? (n.innerHTML = `<div class="vz-res"><b>Entendi assim:</b><p>${vozDescricao(o)}</p><div class="row" style="gap:8px"><button class="btn" id="vz-sim">Confirmar</button><button class="btn sec" id="vz-nao">Não é isso</button></div></div>`, 
                    $("#vz-sim", a).onclick = () => vozExecutar(o), $("#vz-nao", a).onclick = () => {
                        n.innerHTML = "", t.focus();
                    }) : n.innerHTML = `<div class="vz-res warn"><b>Não consegui fazer isso</b><p>${esc(o.resumo || "Tente dizer de outro jeito, com o nome do funcionário.")}</p></div>`;
                } catch (a) {
                    n.innerHTML = `<div class="vz-res warn"><b>Não deu certo</b><p>${esc("SEM_CHAVE" === a.message ? "Conecte a IA em Configurações > Integrações." : a.message)}</p></div>`;
                }
                $("#vz-ok", a).disabled = !1;
            };
            $("#vz-ok", a).onclick = s, $("#vz-b", a).onclick = () => {
                if (!e) return t.focus();
                if (i) i.stop(); else {
                    i = new e, i.lang = "pt-BR", i.interimResults = !0, i.maxAlternatives = 1, $("#vz-b", a).classList.add("on"), 
                    o.textContent = "Ouvindo…", i.onresult = a => {
                        t.value = [ ...a.results ].map(a => a[0].transcript).join(" ");
                    }, i.onerror = a => {
                        o.textContent = "not-allowed" === a.error ? "Libere o microfone no navegador." : "Não ouvi direito. Tente de novo.";
                    }, i.onend = () => {
                        i = null, $("#vz-b", a).classList.remove("on"), t.value.trim() ? (o.textContent = "Pronto.", 
                        s()) : "Ouvindo…" === o.textContent && (o.textContent = "Toque no microfone e fale.");
                    };
                    try {
                        i.start();
                    } catch (a) {
                        i = null;
                    }
                }
            };
        }
    });
}

function vozBotao() {
    if (!S.user || S.user.contador || !can("admin", "rh", "gestor") || $("#b-voz")) return;
    const a = document.querySelector("header.top #b-busca") || document.querySelector("header.top .sp");
    a && (a.insertAdjacentHTML("afterend", '<button class="tb" id="b-voz" title="Comando de voz" aria-label="Comando de voz">🎤</button>'), 
    $("#b-voz").onclick = () => vozModal());
}

{
    const a = renderApp;
    renderApp = function() {
        const e = a.apply(this, arguments);
        try {
            vozBotao();
            const a = document.querySelector('.side button[data-v="agenda"] span');
            a && (a.textContent = "Calendário da equipe");
        } catch (a) {
            self.__eng && __eng(a);
        }
        return e;
    };
}

setTimeout(() => {
    try {
        vozBotao();
        const a = document.querySelector('.side button[data-v="agenda"] span');
        a && (a.textContent = "Calendário da equipe");
    } catch (a) {
        self.__eng && __eng(a);
    }
}, 0), function() {
    const a = document.createElement("style");
    a.textContent = ".vz-mic{display:flex;gap:12px;align-items:center;margin:4px 0 12px}.vz-b{width:56px;height:56px;border-radius:50%;border:0;background:var(--pri);color:#fff;font-size:24px;cursor:pointer}\n  .vz-b.on{animation:vzp 1.1s infinite;background:#c62d46}@keyframes vzp{0%{box-shadow:0 0 0 0 rgba(198,45,70,.5)}100%{box-shadow:0 0 0 16px rgba(198,45,70,0)}}\n  .vz-res{border:1px solid var(--line);border-radius:12px;padding:12px;margin-top:10px;display:grid;gap:8px}.vz-res.warn{border-color:var(--warn)}.vz-res p{margin:0}", 
    document.head.appendChild(a);
}();

const DESAFIOS = [ {
    id: "colab",
    aula: "rh-colab-novo",
    t: "Cadastre um funcionário",
    d: "Abra Funcionários e cadastre alguém da sua equipe.",
    tela: "colab",
    conta: () => S.data.colab.length
}, {
    id: "portal",
    aula: "rh-portal",
    t: "Libere o portal para um funcionário",
    d: 'Na ficha do funcionário, use "Liberar portal" e mande o acesso.',
    tela: "colab",
    conta: () => S.data.colab.filter(a => a.portal && a.portal.ativo).length
}, {
    id: "atestado",
    aula: "rh-atest",
    t: "Registre um atestado",
    d: "Em Atestados, registre um atestado com a foto do documento.",
    tela: "atest",
    conta: () => S.data.ocorr.filter(a => "atestado" === a.tipo).length
}, {
    id: "ferias",
    aula: "rh-ferias",
    t: "Programe as férias de alguém",
    d: "Em Férias, escolha um funcionário e programe as próximas férias.",
    tela: "ferias",
    conta: () => S.data.ferias.length
}, {
    id: "aviso",
    aula: "rh-com",
    t: "Publique um comunicado",
    d: "Em Comunicados, escreva um aviso para a equipe e publique (ou agende).",
    tela: "com",
    conta: () => S.data.avisos.length
}, {
    id: "agenda",
    aula: "rh-escdom",
    t: "Monte a escala de domingos",
    d: "Em Escala de domingos e feriados, gere o rodízio de uma loja.",
    tela: "escdom",
    conta: () => (S.data.escdom || []).length
} ], desafiosDe = () => CURSO ? (CURSO.eu.desafios = CURSO.eu.desafios || {}, CURSO.eu.desafios) : {};

function desafioIniciar(a) {
    const e = DESAFIOS.find(e => e.id === a), o = desafiosDe();
    e && (o[a] = {
        inicio: (new Date).toISOString(),
        base: e.conta()
    }, cursoSalvar(!0), S.desafioAtivo = a, closeModal(), go(e.tela), desafioFaixa());
}

function desafioFaixa() {
    document.querySelectorAll(".df-faixa").forEach(a => a.remove());
    const a = S.desafioAtivo, e = DESAFIOS.find(e => e.id === a);
    if (!e || !CURSO) return;
    const o = document.createElement("div");
    o.className = "df-faixa", o.setAttribute("role", "status"), o.innerHTML = `<div><b>Desafio prático: ${esc(e.t)}</b><span>${esc(e.d)} O sistema confere sozinho.</span></div><button class="btn ghost sm" type="button">Sair do desafio</button>`, 
    document.body.appendChild(o), o.querySelector("button").onclick = () => {
        S.desafioAtivo = null, o.remove();
    };
}

setInterval(() => {
    try {
        const a = S.desafioAtivo, e = DESAFIOS.find(e => e.id === a), o = CURSO && desafiosDe();
        if (!e || !o || !o[a] || o[a].feitoEm) return;
        e.conta() > o[a].base && (o[a].feitoEm = (new Date).toISOString(), cursoSalvar(!0), 
        S.desafioAtivo = null, document.querySelectorAll(".df-faixa").forEach(a => a.remove()), 
        audit(`Concluiu o desafio prático "${e.t}"`), modal("Desafio concluído! 🎉", `<p style="margin-top:0">Você fez <b>${esc(e.t.toLowerCase())}</b> no sistema de verdade. É isso: o que você aprendeu na aula já está funcionando na sua empresa.</p><p class="hint">${DESAFIOS.filter(a => !(o[a.id] || {}).feitoEm && CURSO.eu.feitas[a.aula]).length ? "Ainda há desafios liberados no menu Treinamento." : "Novos desafios aparecem conforme você assiste às aulas."}</p>`, {
            size: "sm",
            foot: '<button class="btn sec" data-close>Continuar aqui</button><button class="btn" id="df-tr">Voltar ao treinamento</button>',
            onMount: a => $("#df-tr", a).onclick = () => {
                closeModal(), go("curso");
            }
        }));
    } catch (a) {
        self.__eng && __eng(a);
    }
}, 3e3);

{
    const a = vCurso;
    vCurso = async function(e) {
        const o = await a.apply(this, arguments);
        try {
            if ("curso" !== S.view || !CURSO || $("#df-box", e)) return o;
            const a = desafiosDe(), t = DESAFIOS.filter(a => CURSO.eu.feitas[a.aula] && cursoAulas().some(e => e.id === a.aula));
            if (!t.length) return o;
            const n = t.filter(e => (a[e.id] || {}).feitoEm).length, i = document.createElement("section");
            i.className = "panel", i.id = "df-box", i.innerHTML = `<div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><h2 style="margin:0">Desafios práticos</h2><span class="hint">${n} de ${t.length} concluídos</span></div><p class="hint" style="margin:4px 0 10px">Depois da aula, faça no sistema de verdade. Ele confere sozinho quando você terminar.</p>\n    <ul class="df-l">${t.map(e => {
                const o = (a[e.id] || {}).feitoEm;
                return `<li class="${o ? "ok" : ""}"><span class="df-i">${o ? "✓" : "★"}</span><div><b>${esc(e.t)}</b><small>${o ? "Concluído em " + fd(o.slice(0, 10)) : esc(e.d)}</small></div>${o ? "" : `<button class="btn sm" data-df="${e.id}">Fazer agora</button>`}</li>`;
            }).join("")}</ul>`;
            (e.querySelector("#cs-bus") || e.querySelector(".cs-top")).after(i), $$("[data-df]", i).forEach(a => a.onclick = () => desafioIniciar(a.dataset.df));
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

{
    const a = cursoSalvar;
    let e = null;
    cursoSalvar = function(o) {
        const t = a.apply(this, arguments);
        try {
            if (!CURSO) return t;
            const a = Object.keys(CURSO.eu.feitas || {});
            if (!e) return e = new Set(a), t;
            const o = a.filter(a => !e.has(a));
            o.forEach(a => e.add(a));
            const n = DESAFIOS.find(a => o.includes(a.aula) && !((CURSO.eu.desafios || {})[a.id] || {}).feitoEm), i = $("#cs-palco");
            n && i && !$("#df-ofer", i) && (i.insertAdjacentHTML("beforeend", `<div class="df-ofer" id="df-ofer"><div><b>Desafio prático liberado: ${esc(n.t)}</b><span>${esc(n.d)}</span></div><button class="btn sm" type="button" data-dfo="${n.id}">Fazer agora</button></div>`), 
            i.querySelector("[data-dfo]").onclick = () => desafioIniciar(n.id));
        } catch (a) {
            self.__eng && __eng(a);
        }
        return t;
    };
}

!function() {
    const a = document.createElement("style");
    a.textContent = ".df-l{list-style:none;margin:0;padding:0;display:grid;gap:6px}.df-l li{display:flex;gap:10px;align-items:center;padding:8px 10px;border:1px solid var(--line);border-radius:12px}.df-l li div{flex:1;display:grid}.df-l small{color:var(--mut);font-size:12px}\n  .df-i{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:rgba(242,106,27,.14);color:#f26a1b;font-weight:700}.df-l li.ok .df-i{background:var(--ok);color:#fff}\n  .df-faixa{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9000;width:min(560px,calc(100vw - 24px));display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:#0b1f3a;color:#fff;box-shadow:0 14px 40px rgba(0,0,0,.25)}\n  .df-faixa div{flex:1;display:grid}.df-faixa span{font-size:13px;opacity:.8}.df-faixa .btn{color:#fff;border-color:rgba(255,255,255,.4)}\n  .df-ofer{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:12px;padding:12px;border-radius:12px;background:rgba(242,106,27,.1)}.df-ofer div{display:grid}.df-ofer span{font-size:13px;color:var(--mut)}", 
    document.head.appendChild(a);
}();
