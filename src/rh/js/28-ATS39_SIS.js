const ATS39_SIS = 'Você lê atestados médicos e declarações de comparecimento do Brasil a partir de uma foto. Responda SOMENTE um JSON, sem texto fora dele: {"tipo":"atestado" ou "declaracao" ou "outro","data":"AAAA-MM-DD do atendimento ou do início do afastamento","dias":número de dias de afastamento (0 se for só comparecimento),"horas":"HH:MM às HH:MM se for declaração de horas, senão vazio","cid":"código CID se estiver escrito, senão vazio","medico":"nome do médico ou profissional","crm":"número do CRM/CRO/registro","uf":"UF do registro","local":"clínica ou hospital","legivel":true ou false,"sinais":["só se houver: rasura, sem assinatura, sem carimbo, data ilegível, foto cortada, documento não parece atestado"]}. Não invente: deixe vazio o que não estiver na imagem. Se o texto disser "por X dias", use X; se disser "afastamento de A a B", conte os dias.';

async function ats39Comprimir(a) {
    if (!/^data:image\//.test(a)) throw new Error("A leitura automática funciona com foto (JPG ou PNG). Para PDF, preencha os campos.");
    const t = await new Promise((t, o) => {
        const e = new Image;
        e.onload = () => t(e), e.onerror = o, e.src = a;
    }), o = Math.min(1, 1600 / Math.max(t.width, t.height)), e = document.createElement("canvas");
    return e.width = Math.round(t.width * o), e.height = Math.round(t.height * o), e.getContext("2d").drawImage(t, 0, 0, e.width, e.height), 
    e.toDataURL("image/jpeg", .82);
}

async function ats39Ler(a, t) {
    if (!t) throw new Error("A leitura automática não está disponível agora. Preencha os campos.");
    const o = await ats39Comprimir(a);
    let e = "";
    for (const a of [ "meta-llama/llama-4-scout-17b-16e-instruct", "meta-llama/llama-4-maverick-17b-128e-instruct" ]) try {
        const s = await iaFetch("/ia/groq", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: a,
                temperature: 0,
                max_tokens: 600,
                messages: [ {
                    role: "system",
                    content: ATS39_SIS
                }, {
                    role: "user",
                    content: [ {
                        type: "text",
                        text: "Leia este documento e preencha o JSON."
                    }, {
                        type: "image_url",
                        image_url: {
                            url: o
                        }
                    } ]
                } ]
            })
        });
        if (!s.ok) {
            e = 429 === s.status ? "Limite de uso da IA atingido. Tente em um minuto." : "A IA não conseguiu ler agora.";
            continue;
        }
        const i = (((((await s.json()).choices || [])[0] || {}).message || {}).content || "").match(/\{[\s\S]*\}/);
        if (!i) {
            e = "A IA não conseguiu ler o documento.";
            continue;
        }
        const n = JSON.parse(i[0]);
        return n.dias = Math.max(0, Math.min(365, parseInt(n.dias) || 0)), /^\d{4}-\d{2}-\d{2}$/.test(n.data || "") || (n.data = ""), 
        n.cid = String(n.cid || "").toUpperCase().replace(/[^A-Z0-9.]/g, "").slice(0, 8), 
        n.sinais = Array.isArray(n.sinais) ? n.sinais.map(String).filter(Boolean).slice(0, 6) : [], 
        n.em = (new Date).toISOString(), n;
    } catch (a) {
        e = "A IA não conseguiu ler o documento.";
    }
    throw new Error(e || "A IA não conseguiu ler o documento.");
}

function ats39Alertas(a, t) {
    const o = [], e = a => new Date(a + "T12:00:00"), s = (a, t) => Math.round((e(a) - e(t)) / 864e5), i = new Date(Date.now() - 108e5).toISOString().slice(0, 10);
    if (!a) return o;
    !1 === a.legivel && o.push([ "bad", "A foto está difícil de ler. Peça outra foto, com boa luz e o documento inteiro." ]), 
    "outro" === a.tipo && o.push([ "bad", "O documento não parece ser um atestado nem uma declaração de comparecimento." ]), 
    (a.sinais || []).forEach(a => o.push([ "warn", "A IA notou: " + a + "." ])), a.data && t.data && a.data !== t.data && o.push([ "warn", `A data no documento (${a.data.split("-").reverse().join("/")}) é diferente da informada (${t.data.split("-").reverse().join("/")}).` ]), 
    "atestado" === a.tipo && null != t.dias && a.dias && +t.dias !== a.dias && o.push([ "warn", `O documento fala em ${a.dias} dia${1 === a.dias ? "" : "s"}, e foi${1 == +t.dias ? "" : "ram"} informado${1 == +t.dias ? "" : "s"} ${t.dias}.` ]), 
    a.data && a.data > i && o.push([ "bad", "A data do documento está no futuro." ]), 
    a.data && t.enviadoEm && s(t.enviadoEm.slice(0, 10), a.data) > 2 && o.push([ "warn", `Entregue ${s(t.enviadoEm.slice(0, 10), a.data)} dias depois da data do documento. Confira o prazo de entrega da empresa (costuma ser 48 horas).` ]), 
    "atestado" !== a.tipo || a.crm || o.push([ "warn", "Não aparece o número do CRM (ou CRO) do profissional." ]), 
    "atestado" !== a.tipo || a.medico || o.push([ "warn", "Não aparece o nome do profissional." ]), 
    (a.dias || 0) > 15 && o.push([ "warn", "Mais de 15 dias: a partir do 16º dia o afastamento é pelo INSS. Registre em Afastamentos e licenças." ]);
    const n = a.data || t.data, d = a.dias || +t.dias || 1;
    return n && (t.outros || []).forEach(a => {
        if (!a.data) return;
        const t = s(a.data, n) + Math.max(1, a.dias || 1) - 1, e = d - 1;
        s(a.data, n) <= e && t >= 0 && o.push([ "bad", `Já existe atestado deste funcionário que cobre ${a.data.split("-").reverse().join("/")}${a.dias > 1 ? ` (${a.dias} dias)` : ""}. Pode ser o mesmo documento enviado duas vezes.` ]);
    }), a.cid && o.push([ "", "O CID só pode ficar registrado com autorização do funcionário (Resolução CFM 1.658/2002)." ]), 
    o;
}

function ats39Html(a, t) {
    return `<div class="ats39"><b>📄 Leitura da IA</b><div class="ats39-g">${[ [ "Tipo", "declaracao" === a.tipo ? "Declaração de comparecimento" : "atestado" === a.tipo ? "Atestado médico" : "Não identificado" ], [ "Data", (o = a.data, 
    o ? o.split("-").reverse().join("/") : "—") ], [ "Afastamento", "declaracao" === a.tipo ? a.horas || "comparecimento" : `${a.dias || 0} dia${1 === a.dias ? "" : "s"}` ], [ "Profissional", [ a.medico, a.crm ? `CRM ${a.crm}${a.uf ? "/" + a.uf : ""}` : "" ].filter(Boolean).join(" · ") || "—" ], [ "CID", a.cid || "—" ], [ "Local", a.local || "—" ] ].map(([a, t]) => `<div><span>${a}</span>${esc(String(t))}</div>`).join("")}</div>\n    ${t.length ? `<ul class="ats39-a">${t.map(([a, t]) => `<li class="${a}">${esc(t)}</li>`).join("")}</ul>` : '<p class="ats39-ok">✓ Nada estranho: os dados batem.</p>'}<p class="ats39-n">A IA ajuda a conferir; quem decide é o RH.</p></div>`;
    var o;
}

!function() {
    const a = document.createElement("style");
    a.textContent = ".ats39{border:1px solid #BFD3FF;background:#F3F7FF;border-radius:12px;padding:12px 14px;margin:0 0 12px}.ats39>b{color:#1C2E7A}.ats39-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px 14px;margin:8px 0}.ats39-g span{display:block;font-size:11.5px;color:#5B6782}.ats39-a{margin:6px 0 0;padding-left:18px}.ats39-a li{margin:3px 0;font-size:13.5px}.ats39-a li.bad{color:#B42318;font-weight:600}.ats39-a li.warn{color:#8A5300}.ats39-ok{color:#14935B;margin:6px 0 0;font-weight:600}.ats39-n{font-size:11.5px;color:#5B6782;margin:6px 0 0}", 
    document.head.appendChild(a);
}();

const ats39Chave = () => "function" == typeof iaChave ? iaChave() : "", ats39Outros = (a, t) => [ ...S.data.ocorr.filter(o => o.colabId === a && "atestado" === o.tipo && o.solicId !== t).map(a => ({
    data: a.inicio || a.data,
    dias: +a.dias || 1
})), ...S.data.solic.filter(o => o.colabId === a && "atestado" === o.tipo && o.id !== t && "pendente" === o.status).map(a => ({
    data: (a.dados || {}).data,
    dias: +(a.dados || {}).dias || 1
})) ], ats39Json = a => {
    try {
        return "string" == typeof a ? JSON.parse(a) : a || null;
    } catch (a) {
        return null;
    }
};

{
    const a = decidirSolic;
    decidirSolic = function(t, o) {
        const e = a.apply(this, arguments);
        try {
            if (!t || "atestado" !== t.tipo) return e;
            const a = [ ...document.querySelectorAll(".modal") ].pop(), o = t.dados || {};
            if (!a || $("#ats39", a)) return e;
            const s = a.querySelector('.modal-b img[alt="Anexo"]') || $(".modal-b .res", a);
            if (!s) return e;
            s.insertAdjacentHTML("afterend", '<div id="ats39"></div>');
            const i = $("#ats39", a), n = e => {
                const s = ats39Alertas(e, {
                    data: o.data,
                    dias: o.dias,
                    enviadoEm: t.criadoEm,
                    outros: ats39Outros(t.colabId, t.id)
                });
                i.innerHTML = ats39Html(e, s) + (e.data && e.data !== o.data || "atestado" === e.tipo && e.dias && e.dias !== +o.dias || e.cid || e.medico ? '<div class="row end" style="margin:-4px 0 12px"><button class="btn sec sm" id="ats39-u">Usar os dados lidos pela IA</button></div>' : "");
                const n = $("#ats39-u", a);
                n && (n.onclick = () => {
                    e.data && (o.data = e.data), "atestado" === e.tipo && e.dias && (o.dias = e.dias), 
                    e.cid && (o.cid = e.cid), (e.medico || e.crm) && (o.medico = [ e.medico, e.crm ? `CRM ${e.crm}${e.uf ? "/" + e.uf : ""}` : "" ].filter(Boolean).join(" · ")), 
                    t.dados = o, save("solic");
                    const s = a.querySelector('.modal-b .res span[style*="right"]');
                    s && (s.textContent = resumoSolic(t)), toast("Dados do atestado atualizados. Confira e aprove."), 
                    n.remove();
                });
            }, d = ats39Json(o.ia);
            d ? n(d) : o.anexo && /^data:image\//.test(o.anexo.data || "") && (i.innerHTML = '<div class="ats39"><b>📄 A IA está lendo o atestado…</b></div>', 
            ats39Ler(o.anexo.data, ats39Chave()).then(a => {
                o.ia = JSON.stringify(a), t.dados = o, save("solic"), i.isConnected && n(a);
            }).catch(a => {
                i.isConnected && (i.innerHTML = `<div class="ats39"><b>📄 Leitura da IA</b><p class="hint" style="margin:4px 0 0">${esc(a.message)}</p></div>`);
            }));
        } catch (a) {
            console.warn(a);
        }
        return e;
    };
}

{
    const a = aplicarSolic;
    aplicarSolic = function(t) {
        const o = a.apply(this, arguments);
        try {
            if (t && "atestado" === t.tipo) {
                const a = S.data.ocorr.find(a => a.solicId === t.id), o = t.dados || {};
                a && (o.cid && !a.cid && (a.cid = o.cid), o.medico && !/CRM/.test(a.desc || "") && (a.desc = [ a.desc, o.medico ].filter(Boolean).join(" · ")), 
                save("ocorr"));
            }
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    };
}

{
    const a = vOcorr;
    vOcorr = function(t, o, e) {
        const s = a.apply(this, arguments);
        try {
            if (!e || "atestado" !== e.tipo) return s;
            const a = $("#o-novo", t);
            if (!a) return s;
            const o = a.onclick;
            a.onclick = function() {
                o.apply(this, arguments);
                const a = [ ...document.querySelectorAll(".modal") ].pop();
                if (!a || !$("#o-cid", a) || $("#o39-f", a)) return;
                let t = null, e = null;
                $("#o-x", a).closest(".grid").insertAdjacentHTML("beforebegin", '<div class="fld"><label for="o39-f">Foto do atestado <span class="hint">(a IA preenche os campos)</span></label><input class="inp" type="file" id="o39-f" accept="image/*" capture="environment"></div><div id="o39-r"></div>'), 
                $("#o39-f", a).onchange = async o => {
                    const s = o.target.files[0];
                    if (!s) return;
                    const i = $("#o39-r", a);
                    i.innerHTML = '<div class="ats39"><b>📄 A IA está lendo o atestado…</b></div>';
                    try {
                        t = await ats39Comprimir(await new Promise((a, t) => {
                            const o = new FileReader;
                            o.onload = () => a(o.result), o.onerror = t, o.readAsDataURL(s);
                        })), e = await ats39Ler(t, ats39Chave()), e.data && ($("#o-d", a).value = e.data), 
                        "atestado" === e.tipo && e.dias && ($("#o-n", a).value = e.dias), e.cid && ($("#o-cid", a).value = e.cid), 
                        !e.medico && !e.crm || $("#o-x", a).value.trim() || ($("#o-x", a).value = [ "declaracao" === e.tipo ? "Declaração de comparecimento" + (e.horas ? " " + e.horas : "") : "Atestado médico", e.medico, e.crm ? `CRM ${e.crm}${e.uf ? "/" + e.uf : ""}` : "", e.local ].filter(Boolean).join(" · ")), 
                        i.innerHTML = ats39Html(e, ats39Alertas(e, {
                            data: e.data,
                            dias: e.dias,
                            outros: ats39Outros($("#o-c", a).value)
                        }));
                    } catch (a) {
                        i.innerHTML = `<p class="hint">${esc(a.message)}</p>`;
                    }
                };
                $("#o-ok", a).addEventListener("click", () => {
                    const a = new Set(S.data.ocorr.map(a => a.id));
                    setTimeout(() => {
                        try {
                            if (!t) return;
                            const o = S.data.ocorr.find(t => !a.has(t.id) && "atestado" === t.tipo);
                            if (!o) return;
                            const s = uid();
                            S.data.solic.push({
                                id: s,
                                colabId: o.colabId,
                                tipo: "atestado",
                                dados: {
                                    data: o.data,
                                    dias: o.dias,
                                    obs: o.desc || "",
                                    anexo: {
                                        nome: "atestado.jpg",
                                        tipo: "image/jpeg",
                                        data: t
                                    },
                                    ...e ? {
                                        ia: JSON.stringify(e)
                                    } : {}
                                },
                                status: "aprovada",
                                origem: "rh",
                                criadoEm: (new Date).toISOString(),
                                decididoEm: (new Date).toISOString(),
                                decididoPor: S.user.nome
                            }), o.solicId = s, save("solic"), save("ocorr");
                        } catch (a) {
                            console.warn(a);
                        }
                    }, 0);
                }, !0);
            };
        } catch (a) {
            console.warn(a);
        }
        return s;
    };
}

{
    const a = vAtend;
    vAtend = function(t) {
        const o = a.apply(this, arguments);
        try {
            if ($("#nt39", t)) return o;
            const a = new Date(Date.now() - 7776e6).toISOString(), e = (S.data.atend || []).filter(t => +t.nota >= 1 && (t.notaEm || "") >= a), s = a => a.length ? a.reduce((a, t) => a + +t.nota, 0) / a.length : 0, i = a => "★".repeat(Math.round(a)) + "☆".repeat(5 - Math.round(a)), n = {};
            e.forEach(a => {
                const t = a.responsavelNome || "Sem responsável";
                (n[t] = n[t] || []).push(a);
            });
            const d = e.filter(a => a.notaComentario).sort((a, t) => t.notaEm.localeCompare(a.notaEm)).slice(0, 5), r = `<section class="panel" id="nt39"><div class="row" style="gap:14px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:220px"><h2 style="margin:0 0 2px">Satisfação com o atendimento</h2><p class="hint" style="margin:0">Quando o RH conclui um atendimento, o funcionário dá uma nota de 1 a 5 no portal. Últimos 90 dias.</p></div>\n      ${e.length ? `<div style="text-align:right"><b style="font-size:26px">${s(e).toFixed(1).replace(".", ",")}</b> <span style="color:#E8A33A;font-size:18px">${i(s(e))}</span><div class="hint">${e.length} ${1 === e.length ? "avaliação" : "avaliações"}</div></div>` : ""}</div>\n    ${e.length ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">${Object.entries(n).sort((a, t) => s(t[1]) - s(a[1])).map(([a, t]) => `<span class="pill">${esc(a.split(" ")[0])}: <b>${s(t).toFixed(1).replace(".", ",")}</b> (${t.length})</span>`).join("")}</div>\n      ${d.length ? `<ul class="list" style="margin-top:8px">${d.map(a => `<li><span class="pill ${+a.nota >= 4 ? "ok" : +a.nota <= 2 ? "bad" : "warn"}">${a.nota} ★</span><div class="t"><div>${esc(a.notaComentario)}</div><div>${esc(nome(a.colabId))} · protocolo ${esc(a.id)}${a.responsavelNome ? " · atendido por " + esc(a.responsavelNome.split(" ")[0]) : ""}</div></div></li>`).join("")}</ul>` : ""}` : '<p class="hint" style="margin:8px 0 0">Ainda sem avaliações. Elas aparecem aqui depois dos próximos atendimentos concluídos.</p>'}</section>`, c = t.querySelector("section.panel");
            c ? c.insertAdjacentHTML("afterend", r) : t.insertAdjacentHTML("afterbegin", r);
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

function ag39Eventos(a) {
    const t = S.data.config, o = ((t.lojas || []).find(t => t.id === a.loja) || {}).nome || "", e = [];
    let s = null;
    for (let i = -7; i <= 45; i++) {
        const n = addD(hoje(), i), d = iso(n), r = emFolga(a, d);
        if ("Férias" === r) {
            s && s.ate === iso(addD(n, -1)) ? s.ate = d : (s = {
                d: d,
                ate: d,
                t: "Férias"
            }, e.push(s));
            continue;
        }
        if (s = null, r) {
            e.push({
                d: d,
                t: r
            });
            continue;
        }
        const c = turnoDia(a, n, t), l = feriado(d, t, a);
        c && c.ent && c.sai ? e.push({
            d: d,
            ini: c.ent,
            fim: c.sai,
            t: `Trabalho${o ? " · " + o : ""}${l ? " (feriado: " + l + ")" : ""}`,
            l: o
        }) : e.push({
            d: d,
            t: l ? `Folga · ${l}` : "Folga"
        });
    }
    return e.slice(0, 400);
}

let _ag39t = null;

function ag39Atualizar() {
    clearTimeout(_ag39t), _ag39t = setTimeout(async () => {
        try {
            if (!("undefined" != typeof FB_ON && FB_ON && FB.db && S.tenant && podeEditar())) return;
            const a = await FB.db.collection("escalaFeed").where("tid", "==", S.tenant.id).get(), t = (new Date).toISOString(), o = ((S.data.config.empresa || {}).nome || S.tenant.nome || "").slice(0, 80);
            for (const e of a.docs) {
                const a = e.data(), s = colabById(a.colabId);
                s && !1 !== a.ativo && ("desligado" !== s.status ? await e.ref.set({
                    tid: S.tenant.id,
                    colabId: s.id,
                    empresa: o,
                    eventos: ag39Eventos(s),
                    em: t,
                    ativo: !0
                }).catch(__e => {
                    self.__eng && __eng(__e);
                }) : await e.ref.set({
                    ...a,
                    ativo: !1,
                    em: t
                }).catch(__e => {
                    self.__eng && __eng(__e);
                }));
            }
        } catch (a) {
            console.warn("[NEXUM] agenda", a.code || a);
        }
    }, 6e3);
}

{
    const a = save;
    save = function(t) {
        const o = a.apply(this, arguments);
        try {
            [ "colab", "ferias", "ocorr", "config", "escdom" ].includes(t) && ag39Atualizar();
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    };
}
