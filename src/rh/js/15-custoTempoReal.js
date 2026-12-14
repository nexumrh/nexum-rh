function custoTempoReal() {
    const e = hoje(), o = iso(e).slice(0, 7), [t, a] = o.split("-").map(Number), n = new Date(t, a, 0).getDate(), i = Math.min(n, e.getDate()), s = i / n, r = S.data.config, d = "normal" === (r.empresa || {}).regime ? .278 : 0, l = {
        ...r.folhaPonto || {
            he: "folha"
        },
        faltas: !1,
        atrasos: !1
    };
    let c = 0, m = 0, p = 0;
    const u = [];
    ativos().filter(e => "pj" !== e.tipo).forEach(e => {
        const t = num(e.salario) + num(e.adicFix);
        let a = {
            he50: 0,
            he100: 0,
            not: 0,
            dsr: 0,
            min: {
                he50: 0,
                he100: 0
            }
        };
        try {
            a = valoresPonto(e, pontoDoMes(e, o), t, l);
        } catch (e) {
            self.__eng && __eng(e);
        }
        const n = a.he50 + a.he100 + a.not + a.dsr;
        c += t * s, m += n, p += (a.min.he50 || 0) + (a.min.he100 || 0), n > 0 && u.push({
            c: e,
            ex: n,
            min: (a.min.he50 || 0) + (a.min.he100 || 0)
        });
    });
    const f = (c + m) * (1.08 + d), h = (c / (s || 1) + (i ? m / i * n : 0)) * (1.08 + d), v = num(r.tetoFolha), b = v ? Math.round(h / v * 100) : 0;
    return {
        comp: o,
        dia: i,
        nd: n,
        sal: c,
        extra: m,
        heMin: p,
        ate: f,
        proj: h,
        teto: v,
        pct: b,
        enc: d,
        porPessoa: u.sort((e, o) => o.min - e.min).slice(0, 5)
    };
}

function cartaoCusto(e) {
    const o = custoTempoReal(), t = o.teto ? o.pct >= 100 ? "bad" : o.pct >= 90 ? "warn" : "ok" : "";
    return `<section class="${"dono" === e ? "dn-c" : "panel"} cf-rt" id="cf-rt"><div class="cf-h"><h3 style="margin:0">Custo da folha até hoje</h3><span class="hint">dia ${o.dia} de ${o.nd}</span></div>\n    <div class="cf-n"><div><span>Gasto até hoje</span><b>${brl(o.ate)}</b><small>Salários ${brl(o.sal)} · extras ${brl(o.extra)}${o.heMin ? ` (${hmS(Math.round(o.heMin))} de hora extra)` : ""}</small></div>\n      <div><span>Previsão do mês</span><b class="${t}">${brl(o.proj)}</b><small>${o.teto ? `${o.pct}% do teto de ${brl(o.teto)}` : "Defina um teto para receber alerta"}</small></div></div>\n    ${o.teto ? `<div class="cf-bar" role="progressbar" aria-label="Previsão em relação ao teto" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, o.pct)}"><i class="${t}" style="width:${Math.min(100, o.pct)}%"></i></div>` : ""}\n    ${o.teto && o.pct >= 90 ? `<p class="cf-al ${t}">${o.pct >= 100 ? "A previsão do mês passou do teto." : "Atenção: a previsão já está em " + o.pct + "% do teto."} ${o.porPessoa.length ? "Quem mais fez hora extra: " + o.porPessoa.slice(0, 3).map(e => `${esc(primeiroNome(e.c.nome))} (${hmS(Math.round(e.min))})`).join(", ") + "." : ""}</p>` : ""}\n    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">${can("admin") ? '<button class="btn sec sm" id="cf-teto">Definir o teto</button>' : ""}<button class="btn ghost sm" id="cf-det">Como é calculado</button></div></section>`;
}

function ligarCusto(e) {
    const o = $("#cf-teto", e);
    o && (o.onclick = () => modal("Teto da folha do mês", `<p class="hint" style="margin-top:0">Quanto a empresa quer gastar no máximo com a folha por mês (salários, horas extras e encargos). Quando a previsão chegar a 90%, o painel avisa.</p><div class="fld"><label for="cf-v">Teto mensal (R$)</label><input class="inp" id="cf-v" inputmode="decimal" value="${S.data.config.tetoFolha ? String(S.data.config.tetoFolha).replace(".", ",") : ""}"></div>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cf-ok">Salvar</button>',
        onMount: e => $("#cf-ok", e).onclick = () => {
            const o = num(String($("#cf-v", e).value).replace(/\./g, "").replace(",", "."));
            S.data.config.tetoFolha = o > 0 ? o : 0, save("config"), audit("Definiu o teto da folha: " + brl(o)), 
            closeModal(), toast("Teto salvo."), go(S.view);
        }
    }));
    const t = $("#cf-det", e);
    t && (t.onclick = () => modal("Como o custo é calculado", `<ul style="margin:0;padding-left:18px;line-height:1.7"><li><b>Salários</b>: a parte do salário de cada funcionário ativo proporcional aos dias que já passaram no mês.</li><li><b>Extras</b>: horas extras (50% e 100%), adicional noturno e DSR sobre elas, calculados pelo ponto batido até hoje${"banco" === (S.data.config.folhaPonto || {}).he ? " (hoje a empresa manda as extras para o banco de horas, então elas não entram como custo)" : ""}.</li><li><b>Encargos</b>: FGTS de 8%${custoTempoReal().enc ? " e 27,8% de INSS patronal e terceiros (regime normal)" : " (no Simples Nacional o INSS patronal já está no imposto da empresa)"}.</li><li><b>Previsão</b>: salário do mês inteiro mais as extras no mesmo ritmo dos dias que já passaram.</li></ul><p class="note">É uma estimativa para acompanhar o mês. O valor exato sai na folha.</p>`, {
        size: "sm"
    }));
}

{
    const e = vDash;
    vDash = function(o) {
        const t = e.apply(this, arguments);
        try {
            if (can("admin", "rh") && !$("#cf-rt", o)) {
                const e = o.querySelector(".kpis");
                (e || o.firstElementChild || o).insertAdjacentHTML(e ? "afterend" : "beforebegin", cartaoCusto("dash")), 
                ligarCusto(o);
            }
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

{
    const e = vDono;
    vDono = function(o) {
        const t = e.apply(this, arguments);
        try {
            if (!$("#cf-rt", o)) {
                const e = [ ...o.querySelectorAll(".dn-c h3") ].find(e => /Dinheiro do mês/.test(e.textContent));
                (e ? e.closest(".dn-c") : o.querySelector(".dn-c")).insertAdjacentHTML("afterend", cartaoCusto("dono")), 
                ligarCusto(o);
            }
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

function itensComColab(e) {
    return [ ...(e.itensEmpresa || []).map(e => ({
        k: "i",
        x: e,
        nome: `${e.qtd > 1 ? e.qtd + " x " : ""}${e.item}${e.serie ? ` (${e.serie})` : ""}`,
        tipo: TIPO_ITEM[e.tipo] || "Item",
        valor: num(e.valor)
    })), ...(e.epis || []).map(e => ({
        k: "e",
        x: e,
        nome: `${e.item}${e.ca ? ` (CA ${e.ca})` : ""}`,
        tipo: "EPI",
        valor: 0
    })) ];
}

function termoDevolucao(e, o) {
    const t = S.data.config.empresa || {}, a = o.filter(e => e.x.devolvido), n = o.filter(e => !e.x.devolvido), i = e => `<table style="width:100%;border-collapse:collapse;font-size:12px;margin:6px 0 14px"><thead><tr><th style="text-align:left;border-bottom:1px solid #999;padding:5px">Item</th><th style="text-align:left;border-bottom:1px solid #999;padding:5px">Tipo</th><th style="text-align:left;border-bottom:1px solid #999;padding:5px">Situação</th></tr></thead><tbody>${e.map(e => `<tr><td style="padding:5px;border-bottom:1px solid #ddd">${esc(e.nome)}</td><td style="padding:5px;border-bottom:1px solid #ddd">${esc(e.tipo)}</td><td style="padding:5px;border-bottom:1px solid #ddd">${e.x.devolvido ? `Devolvido em ${fd(e.x.devolvidoEm || iso(hoje()))}${e.x.estado ? " · " + esc(e.x.estado) : ""}` : "Não devolvido"}</td></tr>`).join("")}</tbody></table>`;
    return `<h2 style="text-align:center">Termo de devolução de materiais da empresa</h2>\n    <p>Empresa: <b>${esc(t.nome || S.tenant.nome || "")}</b>${t.cnpj ? " · CNPJ " + esc(t.cnpj) : ""}<br>Funcionário(a): <b>${esc(e.nome)}</b>${e.cpf ? " · CPF " + esc(e.cpf) : ""}${e.cargo ? " · " + esc(e.cargo) : ""}<br>Desligamento: ${e.desligamento ? fd(e.desligamento) : fd(iso(hoje()))}</p>\n    ${a.length ? `<p>O(a) funcionário(a) devolveu à empresa os materiais abaixo, que estavam sob sua guarda:</p>${i(a)}` : "<p>Nenhum material devolvido até esta data.</p>"}\n    ${n.length ? `<p>Ficaram <b>pendentes</b> de devolução:</p>${i(n)}<p style="font-size:11px">A empresa poderá cobrar os itens não devolvidos somente nos termos do art. 462, § 1º, da CLT (dano causado com dolo ou desconto previamente acordado).</p>` : ""}\n    <p>Declaro que as informações acima são verdadeiras.</p><p style="margin-top:8px">${esc(t.cidade || "")}${t.cidade ? ", " : ""}${(new Date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    })}.</p>\n    <table style="width:100%;margin-top:48px;font-size:12px"><tr><td style="width:50%;text-align:center;padding:0 12px"><div style="border-top:1px solid #000;padding-top:4px">${esc(e.nome)}<br>Funcionário(a)</div></td><td style="width:50%;text-align:center;padding:0 12px"><div style="border-top:1px solid #000;padding-top:4px">${esc(t.responsavel || t.nome || "Empresa")}<br>Pela empresa</div></td></tr></table>`;
}

function modalDevolucao(e, o) {
    const t = itensComColab(e), a = podeEditar(), n = [ "Em bom estado", "Com desgaste natural", "Danificado", "Incompleto" ];
    modal(`Devolução no desligamento · ${e.nome}`, `<p class="hint" style="margin-top:0">O que está com ${esc(primeiroNome(e.nome))} segundo o sistema (Uniformes e aparelhos e EPI). Marque o que foi devolvido e imprima o termo para os dois assinarem.</p>\n    ${t.length ? `<div class="tbl-wrap"><table><thead><tr><th>Devolveu</th><th>Item</th><th>Tipo</th><th>Estado</th></tr></thead><tbody>${t.map((e, o) => `<tr><td><input type="checkbox" data-dvn="${o}" ${e.x.devolvido ? "checked disabled" : ""} ${a ? "" : "disabled"} aria-label="Devolveu ${esc(e.nome)}"></td><td><b>${esc(e.nome)}</b>${e.valor ? `<div class="hint">${brl(e.valor)}</div>` : ""}</td><td>${esc(e.tipo)}</td><td>${e.x.devolvido ? esc(e.x.estado || "Devolvido") + (e.x.devolvidoEm ? " · " + fd(e.x.devolvidoEm) : "") : `<select class="inp" data-dve="${o}" style="min-width:160px" ${a ? "" : "disabled"}>${opts(n.map(e => [ e, e ]), n[0])}</select>`}</td></tr>`).join("")}</tbody></table></div>` : '<div class="empty" style="padding:14px"><b>Nenhum material registrado com este funcionário.</b>Se ele tem crachá, chave ou uniforme, registre abaixo.</div>'}\n    ${a ? `<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">Registrar um item que não estava no sistema</summary><div class="grid" style="margin-top:8px"><div class="fld"><label for="dv-t">Tipo</label><select class="inp" id="dv-t">${opts(Object.entries(TIPO_ITEM), "cracha")}</select></div><div class="fld"><label for="dv-i">Item</label><input class="inp" id="dv-i" placeholder="Ex.: crachá, chave da loja"></div></div><div class="row end"><button class="btn sec sm" id="dv-add">Adicionar como devolvido</button></div></details>` : ""}`, {
        size: "lg",
        foot: '<button class="btn sec" id="dv-pr">Imprimir termo</button><span style="flex:1"></span><button class="btn sec" data-close>Fechar</button>' + (a ? '<button class="btn" id="dv-ok">Salvar devolução</button>' : ""),
        onMount: a => {
            $("#dv-pr", a).onclick = () => printDoc(`Termo de devolução · ${e.nome}`, termoDevolucao(e, itensComColab(e)));
            const n = $("#dv-add", a);
            n && (n.onclick = () => {
                const t = $("#dv-i", a).value.trim();
                if (!t) return toast("Escreva o item.", !0);
                e.itensEmpresa = [ ...e.itensEmpresa || [], {
                    id: uid(),
                    tipo: $("#dv-t", a).value,
                    item: t.slice(0, 120),
                    qtd: 1,
                    serie: "",
                    valor: 0,
                    entrega: e.admissao || iso(hoje()),
                    devolvido: !0,
                    devolvidoEm: iso(hoje()),
                    estado: "Em bom estado"
                } ], save("colab"), audit(`Registrou devolução de ${t} por ${e.nome}`), modalDevolucao(e, o);
            });
            const i = $("#dv-ok", a);
            i && (i.onclick = () => {
                let n = 0;
                $$("[data-dvn]", a).forEach(e => {
                    const o = t[+e.dataset.dvn];
                    e.checked && !o.x.devolvido && (o.x.devolvido = !0, o.x.devolvidoEm = iso(hoje()), 
                    o.x.estado = ($(`[data-dve="${e.dataset.dvn}"]`, a) || {}).value || "Em bom estado", 
                    n++);
                }), e.devolucao = {
                    em: (new Date).toISOString(),
                    pendentes: itensComColab(e).filter(e => !e.x.devolvido).length
                }, save("colab"), n && audit(`Registrou a devolução de ${n} item(ns) por ${e.nome}`), 
                closeModal(), toast(n ? `${n} item(ns) marcados como devolvidos.` : "Salvo."), o && o();
            });
        }
    });
}

{
    const e = vResc;
    vResc = function(o) {
        const t = e.apply(this, arguments);
        try {
            const e = $("#r-res", o), a = $("#r-f", o);
            if (!e || !a) return t;
            const n = () => {
                const o = colabById($("#r-c", a).value);
                if (!o || $("#r-dv", e) || !e.querySelector(".res")) return;
                const t = itensComColab(o), i = t.filter(e => !e.x.devolvido).length, s = document.createElement("div");
                s.className = "dv-box", s.id = "r-dv", s.innerHTML = `<div><b>Devolução de materiais</b><span>${t.length ? i ? `${i} item(ns) ainda com ${esc(primeiroNome(o.nome))}` : "Tudo devolvido" : "Nenhum material registrado"}</span></div><button class="btn ${i ? "" : "sec"} sm" type="button">Conferir devolução</button>`, 
                e.appendChild(s), s.querySelector("button").onclick = () => modalDevolucao(o, () => {
                    const o = $("#r-dv", e);
                    o && o.remove(), n();
                });
            };
            new MutationObserver(() => n()).observe(e, {
                childList: !0
            }), n();
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

async function pdfBase64(e) {
    await carregarH2P();
    const o = document.createElement("div");
    o.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#fff;display:flex;align-items:center;justify-content:center;font:600 16px Arial,sans-serif;color:#0B1E4A", 
    o.textContent = "Preparando o PDF…";
    const t = document.createElement("div");
    t.style.cssText = "width:700px;background:#fff;padding:0;position:relative", t.innerHTML = e, 
    document.body.appendChild(o), document.body.prepend(t);
    const a = window.scrollY;
    window.scrollTo(0, 0);
    try {
        await new Promise(e => setTimeout(e, 80));
        const e = await window.html2pdf().set({
            margin: [ 10, 10, 12, 10 ],
            image: {
                type: "jpeg",
                quality: .9
            },
            html2canvas: {
                scale: 1.6,
                backgroundColor: "#ffffff",
                scrollX: 0,
                scrollY: 0
            },
            jsPDF: {
                unit: "mm",
                format: "a4",
                orientation: "portrait"
            },
            pagebreak: {
                mode: [ "css", "legacy" ]
            }
        }).from(t).outputPdf("datauristring");
        return String(e).split(",")[1];
    } finally {
        t.remove(), o.remove(), window.scrollTo(0, a);
    }
}

function holeriteHTMLDe(e, o) {
    const t = colabById(o.colabId) || {
        nome: o.nome,
        cargo: o.cargo
    }, a = S.data.holerites.find(t => t.comp === e.comp && t.colabId === o.colabId);
    return holeriteProf(t, S.data.config.empresa || {}, e.comp, o, folhaItem(o), {
        pago: a && a.pagoEm
    });
}

async function holeriteEmail(e, o) {
    const t = colabById(o.colabId);
    if (!t || !t.email) throw new Error(`${o.nome}: sem e-mail no cadastro.`);
    const a = await pdfBase64(holeriteHTMLDe(e, o));
    if (a.length > 26e5) throw new Error("O PDF ficou grande demais para o e-mail.");
    return acessoPorEmail({
        tipo: "holerite",
        colabId: t.id,
        comp: e.comp,
        pdf: a,
        arquivo: `Holerite ${mesNome(e.comp)} - ${t.nome}.pdf`.replace(/[\\/:*?"<>|]+/g, "-")
    });
}

function modalHoleriteEmail(e) {
    const o = e.itens.map(e => ({
        i: e,
        c: colabById(e.colabId)
    })).filter(e => e.c), t = o.filter(e => e.c.email), a = o.filter(e => !e.c.email);
    modal(`Holerites de ${mesNome(e.comp)} por e-mail`, `<p class="hint" style="margin-top:0">Cada funcionário recebe o próprio holerite em PDF no e-mail do cadastro. O holerite continua no portal para assinar.</p>\n    <p><b>${t.length}</b> com e-mail${a.length ? ` · <span style="color:var(--warn)">${a.length} sem e-mail: ${a.slice(0, 6).map(e => esc(primeiroNome(e.c.nome))).join(", ")}${a.length > 6 ? "…" : ""}</span>` : ""}</p>\n    <div class="cs-bar" style="margin-top:10px" aria-hidden="true"><i id="he-b" style="width:0%"></i></div><p class="hint" id="he-s" aria-live="polite"></p>`, {
        size: "sm",
        foot: `<button class="btn sec" data-close>Fechar</button><button class="btn" id="he-ok" ${t.length ? "" : "disabled"}>Enviar ${t.length}</button>`,
        onMount: o => $("#he-ok", o).onclick = async a => {
            a.currentTarget.disabled = !0;
            let n = 0;
            const i = [];
            for (let a = 0; a < t.length; a++) {
                $("#he-s", o).textContent = `Enviando ${a + 1} de ${t.length}: ${t[a].c.nome}`;
                try {
                    await holeriteEmail(e, t[a].i), n++;
                } catch (e) {
                    if (i.push(e.message), /ligado|permiss/i.test(e.message)) break;
                }
                $("#he-b", o).style.width = Math.round((a + 1) / t.length * 100) + "%";
            }
            $("#he-s", o).textContent = `${n} enviado(s).${i.length ? " Problemas: " + i.slice(0, 3).join(" · ") : ""}`, 
            n && audit(`Enviou ${n} holerite(s) de ${mesNome(e.comp)} por e-mail`);
        }
    });
}

{
    const e = vFolhaMensal;
    vFolhaMensal = function(o, t) {
        const a = e.apply(this, arguments);
        try {
            const e = S.data.folhas.find(e => !e.tipo && e.comp === S.folhaComp), t = $("#fo-hol", o);
            if (!e || !t || !podeEditar() || $("#fo-em", o)) return a;
            t.insertAdjacentHTML("afterend", '<button class="btn sec sm" id="fo-em">Holerites por e-mail</button>'), 
            $("#fo-em", o).onclick = () => modalHoleriteEmail(e);
            const n = $("#fo-um", o);
            if (n) {
                const o = () => {
                    const o = S.folhaSel, t = o && e.itens.find(e => e.colabId === o);
                    if (!t || $("#fo-u-em", n) || !n.children.length) return;
                    const a = colabById(o);
                    n.insertAdjacentHTML("beforeend", `<button class="btn sec sm" id="fo-u-em" ${a && a.email ? "" : 'disabled title="Sem e-mail no cadastro"'}>Mandar por e-mail</button>`), 
                    $("#fo-u-em", n).onclick = async o => {
                        const n = o.currentTarget;
                        n.disabled = !0, n.textContent = "Enviando…";
                        try {
                            await holeriteEmail(e, t), n.textContent = "Enviado ✓", toast(`Holerite enviado para ${a.email}.`), 
                            audit(`Enviou o holerite de ${a.nome} (${mesNome(e.comp)}) por e-mail`);
                        } catch (e) {
                            n.disabled = !1, n.textContent = "Mandar por e-mail", toast(e.message, !0);
                        }
                    };
                };
                new MutationObserver(o).observe(n, {
                    childList: !0
                }), o();
            }
        } catch (e) {
            console.warn(e);
        }
        return a;
    };
}

async function emergenciaDe(e) {
    if ("undefined" != typeof FB_ON && FB_ON && FB.db && FB.tid) try {
        const o = await FB.col("emergencia").doc(e).get();
        return o.exists ? o.data() : null;
    } catch (e) {
        return null;
    }
    try {
        return JSON.parse(localStorage.getItem(`nexum:${S.tenant.id}:emergencia:${e}`) || "null");
    } catch (e) {
        return null;
    }
}

{
    const e = verColab;
    verColab = function(o) {
        const t = e.apply(this, arguments);
        try {
            const e = colabById(o), a = document.querySelector("#modal-root .modal-b .res");
            if (!e || !a) return t;
            const n = document.createElement("div");
            n.className = "em-box", n.id = "v-emerg", n.innerHTML = '<b>Contato de emergência</b><span class="hint">Carregando…</span>', 
            a.after(n), emergenciaDe(o).then(e => {
                const o = e && e.contatos || [];
                n.isConnected && (n.innerHTML = "<b>Contato de emergência</b>" + (o.length ? o.map(e => {
                    const o = String(e.tel || "").replace(/\D/g, "");
                    return `<div class="em-it"><div><span>${esc(e.nome)}</span><small>${esc(e.parentesco || "")}${e.obs ? " · " + esc(e.obs) : ""}</small></div>${o.length >= 10 ? `<a class="btn sm" href="tel:+55${o}">Ligar ${esc(e.tel)}</a>` : ""}</div>`;
                }).join("") + (e.em ? `<small class="hint">Atualizado pelo funcionário em ${fd(String(e.em).slice(0, 10))}</small>` : "") : '<span class="hint">Não cadastrado. O funcionário cadastra no Portal do Colaborador, em Meu perfil.</span>'));
            });
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

!function() {
    const e = document.createElement("style");
    e.textContent = "\n  .cf-rt .cf-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:10px}.cf-n{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}\n  .cf-n div{display:grid;gap:2px}.cf-n span{font-size:13px;color:var(--mut)}.cf-n b{font-size:22px}.cf-n small{font-size:12px;color:var(--mut)}.cf-n b.bad,.cf-al.bad{color:var(--bad)}.cf-n b.warn,.cf-al.warn{color:var(--warn)}\n  .cf-bar{height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin-top:12px}.cf-bar i{display:block;height:100%;background:var(--ok)}.cf-bar i.warn{background:var(--warn)}.cf-bar i.bad{background:var(--bad)}\n  .cf-al{margin:10px 0 0;font-weight:600;font-size:14px}\n  .dv-box{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:14px;padding:12px 14px;border:1px solid var(--line);border-radius:12px}.dv-box div{display:grid}.dv-box span{font-size:13px;color:var(--mut)}\n  .em-box{display:grid;gap:6px;margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:12px}.em-it{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}.em-it div{display:grid}.em-it small{color:var(--mut);font-size:12px}", 
    document.head.appendChild(e);
}();

const FICHA_RH = {
    rg: "rg",
    pis: "pis",
    nascimento: "nascimento",
    mae: "mae",
    estadoCivil: "estadoCivil",
    escolaridade: "escolaridade",
    cep: "cep",
    endereco: "endereco",
    cidade: "cidade",
    banco: "banco"
};

let _fichaPend = null;

{
    const e = novaAdmissao;
    novaAdmissao = function(o = {}) {
        try {
            const e = o.admRecId && (S.data.admRec || []).find(e => e.id === o.admRecId);
            _fichaPend = e && e.ficha ? {
                admRecId: o.admRecId,
                nome: o.nome,
                ficha: e.ficha
            } : null;
        } catch (e) {
            _fichaPend = null;
        }
        const t = e.apply(this, arguments);
        if (_fichaPend) {
            const e = document.querySelector("#modal-root .modal-b");
            e && e.insertAdjacentHTML("afterbegin", '<p class="pill ok" style="white-space:normal;margin:0 0 10px">O candidato já preencheu a ficha de admissão no Recrutamento: RG, endereço, banco e contato de emergência entram no cadastro.</p>');
        }
        return t;
    };
}

{
    const e = save;
    save = function(o) {
        if ("admis" === o && _fichaPend) {
            const e = S.data.admis.slice().reverse().find(e => e.nome === _fichaPend.nome && !e.ficha);
            e && (e.ficha = _fichaPend.ficha, _fichaPend = null);
        }
        return e.apply(this, arguments);
    };
}

function aplicarFichaPre(e, o) {
    if (e && o) {
        if (Object.entries(FICHA_RH).forEach(([t, a]) => {
            o[t] && !e[a] && (e[a] = o[t]);
        }), o.emergNome || o.emergTel) {
            const t = {
                id: e.id,
                colabId: e.id,
                contatos: [ {
                    nome: o.emergNome || "Contato",
                    parentesco: "",
                    tel: o.emergTel || ""
                } ],
                em: (new Date).toISOString()
            };
            if ("undefined" != typeof FB_ON && FB_ON && FB.db) FB.col("emergencia").doc(e.id).set(t).catch(__e => {
                self.__eng && __eng(__e);
            }); else try {
                localStorage.setItem(`nexum:${S.tenant.id}:emergencia:${e.id}`, JSON.stringify(t));
            } catch (e) {
                self.__eng && __eng(e);
            }
        }
        o.uniforme && (e.obs = [ e.obs, `Uniforme: ${o.uniforme}` ].filter(Boolean).join(" · "));
    }
}

{
    const e = iniciarAdmissaoDigital;
    iniciarAdmissaoDigital = async function(o) {
        const t = await e.apply(this, arguments);
        try {
            if (o.ficha && o.colabId) {
                const e = colabById(o.colabId);
                aplicarFichaPre(e, o.ficha), save("colab"), audit(`Usou a ficha preenchida no Recrutamento por ${e.nome}`);
            }
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}
