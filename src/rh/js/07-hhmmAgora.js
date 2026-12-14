const hhmmAgora = () => {
    const a = new Date;
    return 60 * a.getHours() + a.getMinutes();
}, minHH = a => `${String(Math.floor((a % 1440 + 1440) % 1440 / 60)).padStart(2, "0")}:${String((a % 60 + 60) % 60).padStart(2, "0")}`;

function previsoesRH() {
    const a = [], o = iso(hoje()), e = hhmmAgora(), t = S.data.config;
    return ativos().filter(a => "pj" !== a.tipo).forEach(s => {
        const n = regDia(s.id, o), i = n ? (n.marc || []).filter(Boolean).slice().sort() : [];
        if (!i.length) return;
        const c = i.length % 2 == 1, r = horasTrab(c ? i.slice(0, -1) : i), l = c ? r + Math.max(0, e - hmMin(i[i.length - 1])) : r, d = turnoDia(s, hoje(), t), p = s.nome.split(" ").slice(0, 2).join(" ");
        if (c) {
            const o = 600 - l, t = d ? hmMin(d.sai) : null, n = null != t && t > e ? l + (t - e) - (1 === i.length && d.int ? +d.int : 0) : l;
            o <= 0 ? a.push({
                n: 3,
                c: s,
                t: `${p} já passou de 10 horas de trabalho hoje`,
                s: `${hm(l)} trabalhadas. O limite é 8h normais + 2h extras por dia (CLT, art. 59). Peça para bater a saída.`,
                v: "tempo"
            }) : (o <= 150 || n > 600) && a.push({
                n: o <= 60 ? 2 : 1,
                c: s,
                t: `${p} chega ao limite de 10 horas às ${minHH(e + o)}`,
                s: `${hm(l)} trabalhadas até agora${null != t ? `, saída prevista ${d.sai}` : ""}. Combine a saída antes desse horário.`,
                v: "tempo"
            }), 1 === i.length && l >= 300 && a.push({
                n: l >= 360 ? 3 : 2,
                c: s,
                t: l >= 360 ? `${p} passou de 6 horas sem intervalo` : `${p} está há ${hm(l)} sem intervalo`,
                s: "Jornada acima de 6 horas exige intervalo de no mínimo 1 hora (CLT, art. 71). Libere o almoço agora.",
                v: "tempo"
            });
        }
    }), ativos().filter(a => "pj" !== a.tipo).forEach(o => {
        const e = o.nome.split(" ").slice(0, 2).join(" ");
        let t = 0, s = null;
        for (let n = -6; n <= 14; n++) {
            const i = addD(hoje(), n), c = iso(i);
            if (n < 0 ? !(!regDia(o.id, c) || !(regDia(o.id, c).marc || []).length) : !!turnoDia(o, i, S.data.config) && !emFolga(o, c)) {
                if (t || (s = c), t++, 7 === t && n >= 0) {
                    a.push({
                        n: 2,
                        c: o,
                        t: `${e} vai trabalhar 7 dias seguidos sem folga`,
                        s: `De ${fd(s)} a ${fd(c)}. O descanso semanal de 24 horas é obrigatório (CLT, art. 67). Dê uma folga nesse período.`,
                        v: "colab"
                    });
                    break;
                }
            } else t = 0;
        }
    }), (S.data.escdom || []).forEach(o => {
        const e = (o.dias || []).filter(a => "Feriado" !== a.tipo), t = iso(hoje()), s = {};
        e.forEach(o => {
            Object.keys(s).forEach(a => {
                (o.trab || []).includes(a) || (s[a] = 0);
            }), (o.trab || []).forEach(e => {
                if (s[e] = (s[e] || 0) + 1, 3 === s[e] && o.data >= t) {
                    const t = colabById(e);
                    t && !a.some(a => a.c === t && /3 domingos/.test(a.t)) && a.push({
                        n: 2,
                        c: t,
                        t: `${t.nome.split(" ").slice(0, 2).join(" ")} está escalado(a) para 3 domingos seguidos`,
                        s: `Até ${fd(o.data)}. No comércio, a folga deve cair no domingo pelo menos 1 vez a cada 3 semanas (Lei 10.101/2000). Ajuste a escala de domingos.`,
                        v: "escdom"
                    });
                }
            });
        });
    }), a.sort((a, o) => o.n - a.n);
}

function painelPrevisoes(a, o) {
    try {
        if (!can("admin", "rh", "gerente") || $("#pv-p", a)) return;
        const e = previsoesRH();
        if (!e.length) return;
        const t = document.createElement("section");
        t.className = "panel", t.id = "pv-p", t.style.borderColor = e.some(a => a.n >= 3) ? "var(--bad)" : "var(--warn)", 
        t.innerHTML = `<div class="row" style="gap:8px;margin-bottom:8px"><h2 style="margin:0;flex:1">Vai dar problema se nada for feito</h2><span class="pill ${e.some(a => a.n >= 3) ? "bad" : "warn"}">${e.length} alerta(s)</span></div><p class="hint" style="margin:0 0 8px">O NEXUM avisa antes da infração acontecer, para você agir a tempo.</p>\n      <ul class="list">${e.slice(0, o ? 4 : 12).map((a, o) => `<li><span class="pill ${a.n >= 3 ? "bad" : 2 === a.n ? "warn" : "mut"}" style="min-width:74px;justify-content:center">${a.n >= 3 ? "Agora" : 2 === a.n ? "Urgente" : "Atenção"}</span><div class="t"><div><b>${esc(a.t)}</b></div><div>${esc(a.s)}</div></div><button class="btn ghost sm" data-pv="${o}">Resolver</button></li>`).join("")}</ul>${e.length > (o ? 4 : 12) ? `<p class="hint" style="margin:6px 0 0">E mais ${e.length - (o ? 4 : 12)}.</p>` : ""}`, 
        a.prepend(t), $$("[data-pv]", t).forEach(a => a.onclick = () => {
            const o = e[+a.dataset.pv];
            "tempo" === o.v && "function" == typeof detalhesDia ? detalhesDia(o.c.id) : go(o.v);
        });
    } catch (a) {
        console.warn("[previsões]", a);
    }
}

if ("function" == typeof vDash) {
    const a = vDash;
    vDash = function(o) {
        const e = a.apply(this, arguments);
        return painelPrevisoes(o, !0), e;
    };
}

if ("function" == typeof vTempo) {
    const a = vTempo;
    vTempo = function(o) {
        const e = a.apply(this, arguments);
        return setTimeout(() => painelPrevisoes(o, !1), 30), e;
    };
}

async function fotoParaIA(a) {
    const o = await new Promise((o, e) => {
        const t = new FileReader;
        t.onload = () => o(t.result), t.onerror = e, t.readAsDataURL(a);
    });
    if (!/^data:image\//.test(o)) throw new Error("Envie uma foto (JPG ou PNG) do documento.");
    const e = await new Promise((a, e) => {
        const t = new Image;
        t.onload = () => a(t), t.onerror = e, t.src = o;
    }), t = Math.min(1, 1600 / Math.max(e.width, e.height)), s = document.createElement("canvas");
    return s.width = Math.round(e.width * t), s.height = Math.round(e.height * t), s.getContext("2d").drawImage(e, 0, 0, s.width, s.height), 
    s.toDataURL("image/jpeg", .82);
}

async function lerDocumentosIA(a) {
    const o = 'Você lê documentos brasileiros (RG, CNH, CPF, Carteira de Trabalho física ou digital, comprovante de residência, certidão) para preencher o cadastro de um funcionário. Responda SOMENTE com JSON, sem comentários, no formato {"nome":"","cpf":"","rg":"","orgao":"","pis":"","nascimento":"AAAA-MM-DD","mae":"","pai":"","naturalidade":"","cep":"","endereco":"","cidade":"","uf":"","ctps":"","serieCtps":"","cnh":"","tituloEleitor":""}. Deixe vazio o que não estiver legível. Não invente dados. Números só com dígitos.', e = `Leia ${a.length > 1 ? "os documentos" : "o documento"} das imagens e preencha o JSON.`, t = iaChave();
    let s, n = "", i = "";
    if (t) for (const s of [ "meta-llama/llama-4-scout-17b-16e-instruct", "meta-llama/llama-4-maverick-17b-128e-instruct" ]) try {
        const c = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + t
            },
            body: JSON.stringify({
                model: s,
                temperature: 0,
                max_tokens: 900,
                messages: [ {
                    role: "system",
                    content: o
                }, {
                    role: "user",
                    content: [ {
                        type: "text",
                        text: e
                    }, ...a.map(a => ({
                        type: "image_url",
                        image_url: {
                            url: a
                        }
                    })) ]
                } ]
            })
        });
        if (c.ok) {
            if (n = ((await c.json()).choices[0].message.content || "").trim(), n) break;
        } else i = 401 === c.status ? "Chave da IA inválida. Confira em Configurações > Integrações." : 429 === c.status ? "Limite de uso da IA atingido. Aguarde um minuto." : "A IA não conseguiu ler agora.";
    } catch (a) {
        i = "Sem conexão com a IA.";
    }
    if (!n) {
        const t = "undefined" != typeof S && S.iaPlatC || {}, s = {
            ...NEXUM.ia,
            ...t.claude ? {
                claude: t.claude,
                workspace: t.workspace || ""
            } : {}
        };
        if (s.claude) try {
            const t = await fetch("https://api.anthropic.com/v1/messages", {
                method: "POST",
                headers: {
                    "content-type": "application/json",
                    "x-api-key": s.claude,
                    "anthropic-version": "2023-06-01",
                    "anthropic-dangerous-direct-browser-access": "true",
                    ...s.workspace ? {
                        "anthropic-workspace-id": s.workspace
                    } : {}
                },
                body: JSON.stringify({
                    model: s.modeloClaude || "claude-sonnet-5-5",
                    max_tokens: 900,
                    system: o,
                    messages: [ {
                        role: "user",
                        content: [ ...a.map(a => ({
                            type: "image",
                            source: {
                                type: "base64",
                                media_type: "image/jpeg",
                                data: a.split(",")[1]
                            }
                        })), {
                            type: "text",
                            text: e
                        } ]
                    } ]
                })
            });
            t.ok && (n = ((await t.json()).content || []).filter(a => "text" === a.type).map(a => a.text).join("").trim());
        } catch (a) {}
    }
    if (!n) throw new Error(i || "Conecte a IA em Configurações > Integrações para ler documentos.");
    try {
        s = JSON.parse((n.match(/\{[\s\S]*\}/) || [ "{}" ])[0]);
    } catch (a) {
        throw new Error("Não consegui entender a leitura. Tire a foto de novo, com boa luz e o documento inteiro.");
    }
    return s;
}

const MAPA_DOC = [ [ "nome", /^nome completo$|^nome$/i ], [ "cpf", /^cpf$/i ], [ "rg", /^rg$|^rg \(identidade\)|^identidade/i ], [ "pis", /^pis/i ], [ "nascimento", /^nascimento|^data de nascimento/i ], [ "mae", /^nome da m[ãa]e/i ], [ "pai", /^nome do pai/i ], [ "cep", /^cep$/i ], [ "endereco", /^endere[çc]o/i ], [ "cidade", /^cidade/i ], [ "ctps", /^ctps|^carteira de trabalho/i ], [ "naturalidade", /^naturalidade/i ], [ "cnh", /^cnh/i ], [ "tituloEleitor", /^t[íi]tulo de eleitor/i ] ];

function preencherPorDoc(a, o) {
    let e = 0;
    return $$("label", a).forEach(t => {
        const s = t.textContent.trim().replace(/\s*\(.*\)\s*$/, ""), n = MAPA_DOC.find(([, a]) => a.test(s));
        if (!n) return;
        const i = t.htmlFor ? a.querySelector("#" + CSS.escape(t.htmlFor)) : t.parentElement.querySelector("input,textarea");
        if (!i || i.readOnly || i.disabled) return;
        let c = o[n[0]];
        "cidade" === n[0] && c && o.uf && (c = `${c}/${o.uf}`), "rg" === n[0] && c && o.orgao && (c = `${c} ${o.orgao}`), 
        "cpf" === n[0] && (c = (a => {
            const o = String(a || "").replace(/\D/g, "");
            return 11 === o.length ? `${o.slice(0, 3)}.${o.slice(3, 6)}.${o.slice(6, 9)}-${o.slice(9)}` : a;
        })(c)), "nascimento" === n[0] && (c = (a => {
            const o = String(a || "").trim();
            if (/^\d{4}-\d{2}-\d{2}$/.test(o)) return o;
            const e = o.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
            return e ? `${e[3]}-${e[2]}-${e[1]}` : "";
        })(c)), !c || i.value && i.value.trim() && "nome" !== n[0] || (i.value = String(c).slice(0, 160), 
        i.dispatchEvent(new Event("input", {
            bubbles: !0
        })), i.dispatchEvent(new Event("change", {
            bubbles: !0
        })), i.classList.add("lido-ia"), e++);
    }), e;
}

function botaoFotoDoc(a) {
    if (!a || $("#fd-b", a)) return;
    const o = $$("label", a).map(a => a.textContent.trim());
    if (!o.some(a => /^CPF$/i.test(a)) || !o.some(a => /^Nome completo$|^Nome$/i.test(a))) return;
    const e = $(".modal-b", a);
    e && (e.insertAdjacentHTML("afterbegin", '<div class="fd-box"><div><b>Preencher com a foto dos documentos</b><span>Tire foto do RG ou CNH, CPF e carteira de trabalho. A IA lê e preenche os campos para você conferir. As fotos não ficam guardadas.</span></div><label class="btn sm" id="fd-b" tabindex="0">Tirar ou escolher fotos<input type="file" accept="image/*" multiple capture="environment" id="fd-i" hidden></label></div><div id="fd-st" class="hint" style="margin:-4px 0 10px"></div>'), 
    $("#fd-b", a).onkeydown = o => {
        "Enter" !== o.key && " " !== o.key || (o.preventDefault(), $("#fd-i", a).click());
    }, $("#fd-i", a).onchange = async o => {
        const e = [ ...o.target.files ].slice(0, 4);
        if (!e.length) return;
        const t = $("#fd-st", a);
        t.textContent = `Lendo ${e.length} foto(s)…`;
        try {
            const o = [];
            for (const a of e) o.push(await fotoParaIA(a));
            const s = await lerDocumentosIA(o), n = preencherPorDoc(a, s), i = String(s.cpf || "").replace(/\D/g, "");
            t.innerHTML = n ? `<b style="color:var(--ok)">${n} campo(s) preenchido(s).</b> Confira cada um antes de salvar${i && "function" == typeof cpfOk && !cpfOk(i) ? ' — <b style="color:var(--bad)">o CPF lido não é válido, confira</b>' : ""}.` : "Não consegui ler os dados. Tire outra foto, com boa luz e o documento inteiro.", 
            audit("Leu documentos com IA no cadastro");
        } catch (a) {
            t.innerHTML = `<span style="color:var(--bad)">${esc(a.message || a)}</span>`;
        }
        o.target.value = "";
    });
}

function simularContratacao(a = {}) {
    const o = S.data.config.lojas || [], e = (S.data.config.empresa || {}).regime || "simples";
    modal("Quanto custa contratar?", `<p class="hint" style="margin-top:0">Estimativa do custo mensal de um funcionário CLT para a empresa, com os encargos e as provisões de férias e 13º.</p>\n    <div class="grid"><div class="fld"><label for="sc-c">Cargo</label><input class="inp" id="sc-c" value="${esc(a.cargo || "")}" placeholder="Ex.: Vendedor(a)"></div><div class="fld"><label for="sc-s">Salário (R$)</label><input class="inp" id="sc-s" inputmode="decimal" value="${esc(a.sal || "")}" placeholder="2.000,00"></div>\n      ${o.length ? `<div class="fld"><label for="sc-l">Loja</label><select class="inp" id="sc-l">${opts([ [ "", "Sem loja" ], ...o.map(a => [ a.id, a.nome ]) ], a.loja || "")}</select></div>` : ""}\n      <div class="fld"><label for="sc-r">Regime da empresa</label><select class="inp" id="sc-r">${opts([ [ "simples", "Simples Nacional (comércio)" ], [ "lucro", "Lucro Presumido ou Real" ] ], e)}</select></div>\n      <div class="fld"><label for="sc-vt">Vale-transporte por dia (R$)</label><input class="inp" id="sc-vt" inputmode="decimal" placeholder="0,00"></div><div class="fld"><label for="sc-d">Dias de trabalho no mês</label><input class="inp" id="sc-d" type="number" value="22"></div>\n      <div class="fld"><label for="sc-b">Outros benefícios por mês (R$)</label><input class="inp" id="sc-b" inputmode="decimal" placeholder="Vale-alimentação, plano…"></div><div class="fld"><label for="sc-he">Horas extras previstas por mês</label><input class="inp" id="sc-he" type="number" value="0"></div></div>\n    <div id="sc-r2" style="margin-top:8px"></div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="sc-adm">Começar a admissão</button>',
        onMount: a => {
            const o = () => {
                const o = num($("#sc-s", a).value), e = "simples" === $("#sc-r", a).value, t = Math.max(0, +$("#sc-he", a).value || 0) * o / 220 * 1.5, s = o + t, n = .08 * s, i = s / 12 * (4 / 3), c = s / 12, r = .08 * (i + c), l = e ? 0 : .278 * (s + i + c), d = Math.max(0, num($("#sc-vt", a).value) * (+$("#sc-d", a).value || 0) - .06 * o), p = num($("#sc-b", a).value), m = s + n + i + c + r + l + d + p, u = $("#sc-l", a) ? $("#sc-l", a).value : "", f = ativos().filter(a => "pj" !== a.tipo && (!u || a.loja === u)).reduce((a, o) => a + num(o.salario), 0), h = (a, o, e) => `<tr><td>${a}${e ? `<div class="hint">${e}</div>` : ""}</td><td class="n">${brl(o)}</td></tr>`;
                $("#sc-r2", a).innerHTML = o ? `<div class="sc-tot"><div><span>Custo mensal para a empresa</span><b>${brl(m)}</b><span>${brl(12 * m)} por ano · ${(m / o).toFixed(2).replace(".", ",")}x o salário</span></div>${f ? `<div><span>Salários ${u ? "da loja" : "da empresa"} hoje</span><b>${brl(f)}</b><span>passa para ${brl(f + o)} (+${Math.round(o / f * 100)}%)</span></div>` : ""}</div>\n          <div class="tbl-wrap"><table><tbody>${h("Salário", o)}${t ? h("Horas extras (50%)", t, `${$("#sc-he", a).value}h no mês, divisor 220`) : ""}${h("FGTS (8%)", n)}${h("Férias + 1/3 (provisão)", i, "1/12 por mês")}${h("13º salário (provisão)", c, "1/12 por mês")}${h("FGTS sobre férias e 13º", r)}\n            ${e ? h("INSS patronal", 0, "No Simples Nacional (comércio), já está no DAS") : h("INSS patronal, RAT e terceiros", l, "cerca de 27,8%; confirme a alíquota com o contador")}${d ? h("Vale-transporte", d, "parte da empresa, já descontados 6% do salário") : ""}${p ? h("Outros benefícios", p) : ""}</tbody></table></div>\n          <p class="note">É uma estimativa para decidir a contratação. Não inclui exame admissional, uniforme nem a convenção coletiva da sua categoria. Confirme com o seu contador.</p>` : '<p class="hint">Informe o salário para ver o custo.</p>';
            };
            $$("input,select", a).forEach(a => a.oninput = a.onchange = o), o(), $("#sc-adm", a).onclick = () => {
                closeModal(), go("adm");
            };
        }
    });
}

if (new MutationObserver(() => {
    const a = $("#modal-root .modal");
    a && botaoFotoDoc(a);
}).observe(document.body, {
    childList: !0,
    subtree: !0
}), "function" == typeof atalhosDash) {
    const a = atalhosDash;
    atalhosDash = function(o) {
        a.apply(this, arguments);
        try {
            const a = $('[data-at="novo"]', o);
            a && !$("[data-at3]", o) && (a.insertAdjacentHTML("afterend", '<button class="btn sec sm" data-at3="sim">Simular contratação</button>'), 
            $("[data-at3]", o).onclick = () => simularContratacao());
        } catch (a) {}
    };
}

if ("function" == typeof vAdm) {
    const a = vAdm;
    vAdm = function(o) {
        const e = a.apply(this, arguments);
        try {
            const a = [ ...o.querySelectorAll("button") ].find(a => "Nova admissão" === a.textContent.trim());
            a && !$("#sc-ad", o) && (a.insertAdjacentHTML("beforebegin", '<button class="btn sec" id="sc-ad">Quanto custa contratar?</button>'), 
            $("#sc-ad", o).onclick = () => simularContratacao());
        } catch (a) {}
        return e;
    };
}

function fechamentoAuto(a) {
    const o = `${a}-01`, e = iso(new Date(+a.slice(0, 4), +a.slice(5), 0)), t = S.data.ponto.filter(a => {
        return (t = a.data) && t >= o && t <= e && (a.marc || []).filter(Boolean).length % 2 == 1;
        var t;
    }), s = S.data.solic.filter(a => "pendente" === a.status && [ "ajuste_ponto", "atestado", "justificativa", "folga", "adiantamento" ].includes(a.tipo)), n = () => {
        let o = S.data.folhas.find(o => !o.tipo && o.comp === a), t = [];
        if (o && o.fechada) return toast(`A folha de ${mesRot(a)} já está fechada.`, !0);
        if (!o) {
            const s = ativos().filter(a => "pj" !== a.tipo && (!a.admissao || a.admissao <= e));
            if (!s.length) return toast("Não há colaboradores CLT ativos.", !0);
            o = {
                id: uid(),
                comp: a,
                fechada: !1,
                itens: s.map(o => ({
                    colabId: o.id,
                    nome: o.nome,
                    cargo: o.cargo,
                    sal: num(o.salario),
                    dep: o.dependentes || 0,
                    adic: 0,
                    desc: descAdiant(o.id, a),
                    adiant: descAdiant(o.id, a)
                }))
            }, S.data.folhas.push(o), t.push(`Folha gerada com ${o.itens.length} funcionário(s)`);
        }
        const s = S.data.config.folhaPonto || {
            he: "folha",
            faltas: !0,
            atrasos: !1
        };
        let n = 0;
        o.itens.forEach(o => {
            const e = colabById(o.colabId);
            e && (o.ponto = valoresPonto(e, pontoDoMes(e, a), r2(num(o.sal) + num(o.adicFix)), s), 
            n++);
        }), save("folhas"), t.push(`Ponto importado para ${n} funcionário(s) (${"banco" === s.he ? "horas extras no banco" : "horas extras pagas na folha"})`), 
        audit(`Fechamento automático: folha e ponto de ${mesRot(a)}`), conferirFolha(o, () => {
            o.fechada = !0, save("folhas"), publicarHolerites(o, !0), audit(`Fechou a folha de ${mesRot(a)} pelo fechamento automático`), 
            t.push("Folha conferida e fechada", `${o.itens.length} holerite(s) publicado(s) no portal`);
            const e = o.itens.reduce((a, o) => {
                const e = folhaItem(o);
                return {
                    liq: a.liq + (+e.liq || 0),
                    fgts: a.fgts + (+e.fgts || 0)
                };
            }, {
                liq: 0,
                fgts: 0
            });
            setTimeout(() => modal(`Fechamento de ${mesRot(a)}`, `<ul class="list">${t.map(a => `<li><span class="pill ok">✓</span><div class="t"><div>${esc(a)}</div></div></li>`).join("")}</ul>\n        <div class="sc-tot" style="margin-top:12px"><div><span>Líquido a pagar</span><b>${brl(e.liq)}</b></div><div><span>FGTS do mês</span><b>${brl(e.fgts)}</b></div></div><p class="hint">Falta só o que depende de você: pagar os salários e enviar ao contador.</p>`, {
                size: "sm",
                foot: '<button class="btn sec" id="fa-pg">Marcar salários pagos</button><button class="btn" id="fa-ct">Enviar ao contador</button>',
                onMount: o => {
                    $("#fa-pg", o).onclick = () => {
                        closeModal(!0), modalHolerites(a);
                    }, $("#fa-ct", o).onclick = () => {
                        closeModal(!0), modalContador(a);
                    };
                }
            }), 350);
        });
    };
    if (!t.length && !s.length) return n();
    modal("Antes de fechar o mês", `<p class="hint" style="margin-top:0">Estas pendências podem mudar os valores da folha. Resolva antes, ou continue e ajuste depois reabrindo a folha.</p><ul class="list">\n      ${t.length ? `<li><span class="pill warn">${t.length}</span><div class="t"><div><b>Dia(s) com batida faltando</b></div><div>${[ ...new Set(t.map(a => (colabById(a.colabId) || {}).nome || "")) ].slice(0, 5).map(esc).join(", ")}</div></div><button class="btn ghost sm" id="fa-p">Ver o ponto</button></li>` : ""}\n      ${s.length ? `<li><span class="pill warn">${s.length}</span><div class="t"><div><b>Pedido(s) de ajuste, atestado ou folga esperando</b></div></div><button class="btn ghost sm" id="fa-s">Ver pedidos</button></li>` : ""}</ul>`, {
        foot: '<button class="btn sec" data-close>Voltar</button><button class="btn" id="fa-ok">Continuar mesmo assim</button>',
        onMount: a => {
            const o = $("#fa-p", a);
            o && (o.onclick = () => {
                closeModal(), go("ponto");
            });
            const e = $("#fa-s", a);
            e && (e.onclick = () => {
                closeModal(), go("portal");
            }), $("#fa-ok", a).onclick = () => {
                closeModal(!0), n();
            };
        }
    });
}

if ("function" == typeof fechamentoGuiado) {
    const a = fechamentoGuiado;
    fechamentoGuiado = function(o = compPadrao()) {
        a.apply(this, arguments);
        try {
            const a = $("#modal-root .modal"), e = S.data.folhas.find(a => !a.tipo && a.comp === o);
            if (!a || !podeEditar() || e && e.fechada || $("#fa-go", a)) return;
            $(".modal-b", a).insertAdjacentHTML("afterbegin", `<div class="fd-box" style="margin-bottom:14px"><div><b>Fechamento automático</b><span>Gera a folha, importa o ponto, confere, fecha e publica os holerites de ${esc(mesRot(o))} de uma vez. Você só confirma.</span></div><button class="btn" id="fa-go">Fazer tudo agora</button></div>`), 
            $("#fa-go", a).onclick = () => {
                closeModal(!0), fechamentoAuto(o);
            };
        } catch (a) {
            console.warn(a);
        }
    };
}

const MOTIVOS_CANC = [ "O preço ficou alto para nós", "Não tivemos tempo de implantar", "Faltou um recurso que precisamos", "Achei difícil de usar", "Fechei ou vendi a empresa", "Vamos usar outro sistema", "Outro motivo" ];

async function cancelarAssinatura() {
    if (!FB_ON || !S.tenant) return toast("Disponível na conta em uso real.", !0);
    let a = null;
    try {
        const o = await FB.db.doc(`cancelamentos/${S.tenant.id}`).get();
        a = o.exists ? o.data() : null;
    } catch (a) {}
    if (a && "pedido" === a.status) return modal("Cancelamento pedido", `<p style="margin-top:0">Você pediu o cancelamento em ${fd(String(a.em).slice(0, 10))}. A assinatura não será renovada e o sistema funciona até <b>${fd(S.tenant.expira)}</b>.</p><p class="hint">Motivo: ${esc(a.motivo)}${a.detalhe ? " · " + esc(a.detalhe) : ""}</p>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="cc-volta">Quero continuar com o NEXUM</button>',
        onMount: o => $("#cc-volta", o).onclick = async () => {
            try {
                await FB.db.doc(`cancelamentos/${S.tenant.id}`).set({
                    ...a,
                    status: "desistiu",
                    desistiuEm: (new Date).toISOString()
                }), audit("Desistiu do cancelamento da assinatura"), closeModal(), toast("Que bom! A assinatura continua normalmente.");
            } catch (a) {
                toast(a.message, !0);
            }
        }
    });
    modal("Cancelar a assinatura", `<p style="margin-top:0">Antes de cancelar, conta pra gente o motivo. É obrigatório e ajuda a melhorar o NEXUM.</p>\n    <div class="fld"><span class="lbl">Por que você quer cancelar?</span>${MOTIVOS_CANC.map((a, o) => `<label class="check-row"><input type="radio" name="cc-m" value="${o}"> <span>${a}</span></label>`).join("")}</div>\n    <div class="fld"><label for="cc-d">Conte um pouco mais</label><textarea class="inp" id="cc-d" maxlength="600" placeholder="Qual recurso faltou, qual sistema vai usar, o que podemos melhorar…"></textarea></div>\n    <p class="hint">O sistema continua funcionando até <b>${fd(S.tenant.expira)}</b>, e a cobrança automática para. Você pode baixar o backup dos dados quando quiser. Se preferir, fale com a gente antes: muita coisa resolvemos na hora.</p>`, {
        foot: '<button class="btn sec" data-close>Voltar</button><button class="btn bad" id="cc-ok">Confirmar o cancelamento</button>',
        onMount: a => $("#cc-ok", a).onclick = async () => {
            const o = $('input[name="cc-m"]:checked', a), e = $("#cc-d", a).value.trim();
            if (!o) return toast("Escolha o motivo do cancelamento.", !0);
            const t = MOTIVOS_CANC[+o.value];
            if (/Outro|Faltou|outro sistema/.test(t) && e.length < 5) return toast("Conte um pouco mais sobre o motivo.", !0);
            const s = $("#cc-ok", a);
            s.disabled = !0;
            try {
                await FB.db.doc(`cancelamentos/${S.tenant.id}`).set({
                    tid: S.tenant.id,
                    empresa: String(S.tenant.nome || "").slice(0, 120),
                    motivo: t,
                    detalhe: e.slice(0, 600),
                    em: (new Date).toISOString(),
                    por: String(S.user.nome || "").slice(0, 80),
                    expira: S.tenant.expira || "",
                    status: "pedido"
                }), audit(`Pediu o cancelamento da assinatura: ${t}`), closeModal(), toast(`Cancelamento registrado. O sistema funciona até ${fd(S.tenant.expira)}.`);
            } catch (a) {
                s.disabled = !1, toast("Não foi possível registrar: " + (a.message || a), !0);
            }
        }
    });
}

if ("function" == typeof vConfig) {
    const a = vConfig;
    vConfig = function(o, e) {
        a.apply(this, arguments);
        try {
            const a = $(".tabs button.on", o);
            if (!a || "plano" !== a.dataset.a || !FB_ON || "admin" !== S.user.role || S.user.contador || S.tenant.trial || $("#cc-p", o)) return;
            const e = $("#cf", o) || o;
            e.insertAdjacentHTML("beforeend", '<section class="panel" id="cc-p"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:220px"><b>Cancelar a assinatura</b><div class="hint">A renovação automática para e o sistema funciona até o fim do período pago.</div></div><button class="btn ghost sm" id="cc-b" style="color:var(--bad)">Cancelar a assinatura</button></div></section>'), 
            $("#cc-b", e).onclick = cancelarAssinatura;
        } catch (a) {}
    };
}

document.head.insertAdjacentHTML("beforeend", "<style>\n.fd-box{display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:12px 14px;border-radius:12px;border:1px dashed var(--pri,#1250d4);background:rgba(18,80,212,.05);margin-bottom:12px}.fd-box div{flex:1;min-width:200px;display:grid;gap:2px}.fd-box span{font-size:13px;opacity:.78}\n.lido-ia{background:rgba(15,138,95,.07)!important;border-color:var(--ok,#0F8A5F)!important}\n.sc-tot{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:12px}.sc-tot div{border:1px solid var(--line,#E2E7F2);border-radius:12px;padding:12px 14px;display:grid;gap:2px}.sc-tot b{font-size:24px;font-variant-numeric:tabular-nums}.sc-tot span{font-size:13px;opacity:.72}\n</style>");
