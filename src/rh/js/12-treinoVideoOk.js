const treinoVideoOk = e => !e || /^https:\/\/(www\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/)|youtu\.be\/)[\w-]{6,}/i.test(e) || /^https:\/\/\S+\.(mp4|webm)(\?\S*)?$/i.test(e);

function treinoPergsTexto(e) {
    return (e || []).map(e => [ e.p, ...e.o ].join(" | ")).join("\n");
}

function treinoPergsLer(e) {
    return String(e || "").split("\n").map(e => e.split("|").map(e => e.trim())).filter(e => e.length >= 3 && e.every(Boolean)).slice(0, 8).map(e => ({
        p: e[0].slice(0, 200),
        o: e.slice(1, 5).map(e => e.slice(0, 120))
    }));
}

function pixChave(e) {
    const a = String(e.pix || "").trim(), t = (e.pixTipo || "").toLowerCase(), o = a.replace(/\D/g, "");
    return a ? t.includes("mail") || a.includes("@") ? a.toLowerCase() : t.includes("cel") || t.includes("tel") || /^\+/.test(a) || /^\(\d\d\)/.test(a) ? "+55" + o.replace(/^55(?=\d{10,11}$)/, "") : t.includes("cpf") || t.includes("cnpj") || /^\d{11}$|^\d{14}$/.test(o) && /^[\d.\-\/ ]+$/.test(a) ? o : a : "";
}

function pagarPixLote(e) {
    const a = S.data.folhas.find(a => !a.tipo && a.comp === e);
    if (!a || !(a.itens || []).length) return toast("Gere a folha do mês primeiro.", !0);
    const t = S.data.config.empresa || {}, o = t.cidade || (t.cidadeUF || "").split("/")[0] || "BRASIL", i = a => S.data.holerites.find(t => t.colabId === a && t.comp === e), n = e => {
        const t = i(e);
        return t && t.pagoEm || (a.pixPagos || {})[e] || "";
    }, s = a.itens.map(e => {
        const a = S.data.colab.find(a => a.id === e.colabId);
        if (!a) return null;
        const t = folhaItem(e).liq;
        return {
            tipo: "sal",
            id: a.id,
            c: a,
            valor: t,
            chave: pixChave(a),
            pago: n(a.id)
        };
    }).filter(e => e && e.valor > 0), [l, r] = e.split("-").map(Number), c = S.data.adiant.filter(a => (a.data || "").slice(0, 7) === e && "emprestimo" !== a.tipo).map(e => {
        const a = S.data.colab.find(a => a.id === e.colabId);
        return a ? {
            tipo: "vale",
            id: e.id,
            x: e,
            c: a,
            valor: num(e.valor),
            chave: pixChave(a),
            pago: e.pixPagoEm || ""
        } : null;
    }).filter(Boolean), d = S.pixAba || "sal", p = "sal" === d ? s : c, u = p.filter(e => !e.pago), g = u.reduce((e, a) => e + a.valor, 0), m = a => pixCodigo({
        chave: a.chave,
        nome: a.c.nome,
        cidade: o,
        valor: a.valor,
        txid: `${"sal" === d ? "SAL" : "VALE"}${e.replace("-", "")}${String(a.c.id).replace(/[^A-Za-z0-9]/g, "").slice(0, 8)}`
    });
    modal(`Pagar por Pix · ${new Date(l, r - 1, 1).toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric"
    })}`, `<div class="tabs" style="margin-bottom:10px"><button class="${"sal" === d ? "on" : ""}" data-pa="sal">Salários (${s.length})</button><button class="${"vale" === d ? "on" : ""}" data-pa="vale">Vales do mês (${c.length})</button></div>\n    <p class="hint" style="margin-top:0">Cada linha tem o Pix pronto, com a chave do funcionário e o valor. No app do banco, use “Pix copia e cola” ou leia o QR Code e confirme. Depois marque como pago: o funcionário vê no portal. Para pagar todos de uma vez, baixe a planilha e envie no “pagamento em lote” do seu banco.</p>\n    <div class="row" style="margin-bottom:10px"><b>${u.length} a pagar · ${brl(g)}</b><span class="sp"></span><button class="btn sec sm" id="px-csv">Baixar planilha do lote</button>${u.length ? '<button class="btn sm" id="px-all">Marcar todos como pagos</button>' : ""}</div>\n    ${p.length ? `<ul class="list">${p.map(e => `<li style="align-items:flex-start;flex-wrap:wrap"><div class="t" style="flex:1;min-width:0"><div><b>${esc(e.c.nome)}</b> · ${brl(e.valor)} ${e.pago ? `<span class="pill ok">pago ${fd(String(e.pago).slice(0, 10))}</span>` : ""}</div>\n      <div>${e.chave ? `Chave Pix: ${esc(e.chave)}${e.c.pixTipo ? ` (${esc(e.c.pixTipo)})` : ""}` : '<b style="color:var(--bad)">Sem chave Pix no cadastro</b>'}${"vale" === e.tipo ? ` · ${esc("undefined" != typeof TIPOS_ADI && TIPOS_ADI[e.x.tipo] || "vale")} de ${fd(e.x.data)}` : ""}</div></div>\n      ${e.chave && !e.pago ? `<button class="btn ghost sm" data-pq="${e.id}">QR Code</button><button class="btn sec sm" data-pc="${e.id}">Copiar Pix</button><button class="btn sm" data-pp="${e.id}">Paguei</button>` : ""}${e.chave ? "" : `<button class="btn ghost sm" data-pe="${e.c.id}">Pôr a chave</button>`}</li>`).join("")}</ul>` : '<div class="empty">Nada para pagar aqui.</div>'}`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button>',
        onMount: t => {
            const o = e => p.find(a => a.id === e), n = t => {
                const o = (new Date).toISOString();
                t.forEach(e => {
                    if ("vale" === e.tipo) return void (e.x.pixPagoEm = o);
                    const t = i(e.c.id);
                    t ? t.pagoEm = o : (a.pixPagos = a.pixPagos || {}, a.pixPagos[e.c.id] = o);
                }), "vale" === d ? save("adiant") : (save("holerites"), save("folhas")), audit(`Pagou por Pix ${t.length} ${"sal" === d ? "salário(s)" : "vale(s)"} de ${e}`), 
                closeModal(!0), pagarPixLote(e);
            };
            $$("[data-pa]", t).forEach(a => a.onclick = () => {
                S.pixAba = a.dataset.pa, closeModal(!0), pagarPixLote(e);
            }), $$("[data-pc]", t).forEach(e => e.onclick = () => {
                navigator.clipboard.writeText(m(o(e.dataset.pc))).then(() => toast('Pix copiado. Cole no app do banco em "Pix copia e cola".')).catch(() => toast("Não foi possível copiar.", !0));
            }), $$("[data-pq]", t).forEach(e => e.onclick = () => {
                const a = o(e.dataset.pq), t = e.closest("li");
                $(".px-qr", t) || t.insertAdjacentHTML("beforeend", `<div class="px-qr" style="width:180px;margin:6px 0 0 auto">${pixQR(m(a), 4)}</div>`);
            }), $$("[data-pp]", t).forEach(e => e.onclick = () => n([ o(e.dataset.pp) ]));
            const s = $("#px-all", t);
            s && (s.onclick = () => confirmar(`Marcar ${u.length} pagamento(s) como pagos? Faça isso só depois de pagar no banco.`, () => n(u), "Marcar como pagos")), 
            $$("[data-pe]", t).forEach(e => e.onclick = () => {
                closeModal(!0);
                try {
                    formColab(e.dataset.pe);
                } catch (e) {
                    go("colab");
                }
            }), $("#px-csv", t).onclick = () => {
                const a = "\ufeff" + [ [ "Nome", "CPF", "Tipo de chave", "Chave Pix", "Valor", "Descrição" ], ...u.filter(e => e.chave).map(a => [ a.c.nome, a.c.cpf || "", a.c.pixTipo || "", a.chave, a.valor.toFixed(2).replace(".", ","), `${"sal" === d ? "Salário" : "Vale"} ${e}` ]) ].map(e => e.map(e => `"${String(e).replace(/"/g, '""')}"`).join(";")).join("\r\n"), t = document.createElement("a");
                t.href = URL.createObjectURL(new Blob([ a ], {
                    type: "text/csv"
                })), t.download = `pix-${"sal" === d ? "salarios" : "vales"}-${e}.csv`, t.click();
            };
        }
    });
}

if ("function" == typeof vTrein && (vTrein = function(e) {
    const a = S.data.config.treinamentos || [], t = podeEditar() && can("admin", "rh");
    if (e.innerHTML = `<div class="row" style="margin-bottom:14px"><span class="hint">Cadastre os treinamentos da sua empresa: regras da loja, atendimento, segurança, LGPD. Com vídeo, o funcionário assiste no portal sem poder adiantar, responde as perguntas e assina que entendeu.</span><span class="sp"></span>${t ? '<button class="btn" id="tr-n">Novo treinamento</button>' : ""}</div>\n    ${a.length ? a.map(e => {
        const a = ativos().filter(a => treinosDe(a).includes(e)), o = a.filter(a => treinoFeito(a.id, e.id)), i = a.filter(a => !treinoFeito(a.id, e.id)), n = i.filter(a => prazoTreino(e, a) && prazoTreino(e, a) < iso(hoje()));
        return `<section class="panel"><div class="panel-head"><h2>${esc(e.titulo)} ${e.obrigatorio ? '<span class="pill warn">Obrigatório</span>' : ""}${e.video ? ' <span class="pill">vídeo</span>' : ""}${(e.perguntas || []).length ? ` <span class="pill">${e.perguntas.length} pergunta(s)</span>` : ""}</h2><b>${o.length}/${a.length}</b></div>\n        <div class="bar"><i class="${a.length && o.length === a.length ? "done" : ""}" style="width:${a.length ? Math.round(o.length / a.length * 100) : 0}%"></i></div>\n        <p class="hint">${e.cargos ? `Cargos: ${esc(e.cargos)} · ` : "Todos os funcionários · "}${e.prazoDias ? `prazo de ${e.prazoDias} dias` : "sem prazo"}${e.ciencia ? " · pede ciência" : ""}${e.video ? ` · <a href="${esc(e.video)}" target="_blank" rel="noopener">ver o vídeo</a>` : e.link ? ` · <a href="${esc(e.link)}" target="_blank" rel="noopener">abrir link</a>` : ""}</p>\n        ${o.length ? `<details><summary class="hint" style="cursor:pointer">Quem concluiu (${o.length})</summary><ul class="list" style="margin-top:6px">${o.map(a => {
            const t = treinoFeito(a.id, e.id);
            return `<li><div class="t"><div><b>${esc(a.nome)}</b></div><div>${new Date(t.em).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            })}${t.assistiu ? " · assistiu o vídeo até o fim" : ""}${t.quiz ? ` · acertou ${t.quiz.acertos} de ${t.quiz.total}${t.quiz.tentativas > 1 ? ` (${t.quiz.tentativas} tentativas)` : ""}` : ""}${t.ciente ? " · assinou a ciência" : ""}</div></div></li>`;
        }).join("")}</ul></details>` : ""}\n        ${i.length ? `<p class="hint" style="margin:6px 0 0">Pendentes: ${i.map(e => `${esc(e.nome.split(" ")[0])}${n.includes(e) ? ' <span class="pill bad">atrasado</span>' : ""}`).join(", ")}</p>` : ""}\n        ${t ? `<div class="row" style="margin-top:10px">${i.length ? `<button class="btn sec sm" data-tl="${e.id}">Lembrar pendentes pelo chat</button>` : ""}<span class="sp"></span><button class="btn ghost sm" data-te="${e.id}">Editar</button><button class="btn ghost sm" data-tx="${e.id}" style="color:var(--bad)">Excluir</button></div>` : ""}</section>`;
    }).join("") : '<div class="panel empty"><b>Nenhum treinamento cadastrado</b>Cadastre treinamentos obrigatórios, como atendimento, segurança e LGPD. Pode ser um vídeo seu no YouTube.</div>'}`, 
    !t) return;
    const o = a => modal(a ? "Editar treinamento" : "Novo treinamento", `<div class="grid"><div class="fld full"><label for="tn-t">Título</label><input class="inp" id="tn-t" value="${esc(a ? a.titulo : "")}"></div>\n      <div class="fld full"><label for="tn-v">Vídeo da aula (YouTube ou arquivo .mp4)</label><input class="inp" id="tn-v" placeholder="https://youtu.be/..." value="${esc(a && a.video || "")}"><p class="hint">Grave com o celular e suba no YouTube como <b>Não listado</b>: só quem tem o link vê. O funcionário assiste dentro do portal, sem poder adiantar.</p></div>\n      <div class="fld full"><label for="tn-l">Ou um link de curso externo (ELEVARE, PDF…)</label><input class="inp" id="tn-l" placeholder="https://" value="${esc(a && a.link || "")}"></div>\n      <div class="fld full"><label for="tn-d">Descrição</label><textarea class="inp" id="tn-d">${esc(a && a.desc || "")}</textarea></div>\n      <div class="fld full"><label for="tn-q">Perguntas depois do vídeo (opcional)</label><textarea class="inp" id="tn-q" rows="4" placeholder="Uma por linha: pergunta | resposta certa | resposta errada | outra errada">${esc(a ? treinoPergsTexto(a.perguntas) : "")}</textarea><p class="hint">A primeira resposta de cada linha é a certa; no portal elas aparecem embaralhadas. O funcionário precisa acertar todas.</p></div>\n      <div class="fld"><label for="tn-c">Só para os cargos (opcional)</label><input class="inp" id="tn-c" placeholder="Ex.: vendedor, caixa" value="${esc(a && a.cargos || "")}"></div><div class="fld"><label for="tn-p">Prazo (dias)</label><input class="inp" type="number" min="0" id="tn-p" value="${a ? a.prazoDias || 0 : 15}"></div>\n      <label class="row hint full"><input type="checkbox" id="tn-o" ${!a || a.obrigatorio ? "checked" : ""}> Obrigatório</label>\n      <label class="row hint full"><input type="checkbox" id="tn-s" ${!a || a.ciencia ? "checked" : ""}> Pedir ciência no fim ("Assisti, entendi e vou cumprir"), que vale como registro assinado</label></div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="tn-ok">Salvar</button>',
        onMount: t => $("#tn-ok", t).onclick = () => {
            const o = $("#tn-t", t).value.trim(), i = $("#tn-l", t).value.trim(), n = $("#tn-v", t).value.trim(), s = treinoPergsLer($("#tn-q", t).value);
            if (!o) return toast("Informe o título.", !0);
            if (i && !/^https?:\/\//.test(i)) return toast("O link deve começar com https://", !0);
            if (!treinoVideoOk(n)) return toast("Use um link do YouTube ou de um arquivo .mp4.", !0);
            if ($("#tn-q", t).value.trim() && !s.length) return toast("Escreva as perguntas assim: pergunta | certa | errada | errada", !0);
            const l = {
                titulo: o,
                link: i,
                video: n,
                perguntas: s,
                desc: $("#tn-d", t).value.trim(),
                cargos: $("#tn-c", t).value.trim(),
                prazoDias: parseInt($("#tn-p", t).value) || 0,
                obrigatorio: $("#tn-o", t).checked,
                ciencia: $("#tn-s", t).checked
            };
            S.data.config.treinamentos = a ? (S.data.config.treinamentos || []).map(e => e.id === a.id ? {
                ...e,
                ...l
            } : e) : [ ...S.data.config.treinamentos || [], {
                id: uid(),
                ...l,
                criado: iso(hoje())
            } ], save("config"), audit(`${a ? "Editou" : "Criou"} o treinamento ${o}`), closeModal(), 
            vTrein(e);
        }
    });
    $("#tr-n", e).onclick = () => o(null), $$("[data-te]", e).forEach(e => e.onclick = () => o(a.find(a => a.id === e.dataset.te))), 
    $$("[data-tx]", e).forEach(a => a.onclick = () => confirmar("Excluir este treinamento?", () => {
        S.data.config.treinamentos = (S.data.config.treinamentos || []).filter(e => e.id !== a.dataset.tx), 
        save("config"), vTrein(e);
    }, "Excluir", !0)), $$("[data-tl]", e).forEach(e => e.onclick = () => {
        const t = a.find(a => a.id === e.dataset.tl), o = ativos().filter(e => e.portal && treinosDe(e).includes(t) && !treinoFeito(e.id, t.id));
        o.forEach(e => S.data.chat.push({
            id: uid(),
            colabId: e.id,
            de: "rh",
            texto: `Olá, ${e.nome.split(" ")[0]}! O treinamento "${t.titulo}" está pendente. Ele fica no portal, em Treinamentos.`,
            em: (new Date).toISOString(),
            por: S.user.nome,
            lido: !1
        })), save("chat"), toast(`Lembrete enviado para ${o.length} pessoa(s).`);
    });
}), "function" == typeof vFolhaMensal) {
    const e = vFolhaMensal;
    vFolhaMensal = function(a) {
        const t = e.apply(this, arguments);
        try {
            const e = S.folhaComp, t = S.data.folhas.find(a => !a.tipo && a.comp === e);
            if (t && (t.itens || []).length && podeEditar() && !$("#px-b", a)) {
                const t = [ ...a.querySelectorAll("button") ].find(e => /Anexar comprovante/.test(e.textContent)) || [ ...a.querySelectorAll("button") ].find(e => /Fechar folha|Holerites/.test(e.textContent)), o = document.createElement("button");
                o.className = "btn sec sm", o.id = "px-b", o.type = "button", o.textContent = "Pagar por Pix", 
                o.onclick = () => pagarPixLote(e), t ? t.after(o) : a.prepend(o);
            }
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

try {
    ICO.org = '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-3h14v3"/>';
} catch (e) {
    self.__eng && __eng(e);
}

try {
    if (!NAV.some(e => "org" === e[0])) {
        const e = NAV.findIndex(e => "colab" === e[0]);
        NAV.splice(e + 1, 0, [ "org", "Organograma", R_TODOS, "EQUIPE" ]);
    }
} catch (e) {
    self.__eng && __eng(e);
}

try {
    "undefined" != typeof ROTAS_PONTO && ROTAS_PONTO.add && ROTAS_PONTO.add("org");
} catch (e) {
    self.__eng && __eng(e);
}

const LIDER = /gerente|supervis|coordena|l[ií]der|encarregad|diretor|s[óo]ci[oa]|propriet|chefe/i;

function orgArvore() {
    const e = ativos(), a = new Set(e.map(e => e.id)), t = {};
    return e.forEach(o => {
        const i = (t => {
            if ("topo" === t.gestorId) return null;
            if (t.gestorId && a.has(t.gestorId) && t.gestorId !== t.id) return t.gestorId;
            if (LIDER.test(t.cargo || "")) return null;
            const o = e.find(e => e.id !== t.id && (e.loja || "") === (t.loja || "") && LIDER.test(e.cargo || "") && !e.gestorId);
            return o ? o.id : null;
        })(o);
        (t[i || "raiz"] = t[i || "raiz"] || []).push(o);
    }), {
        at: e,
        filhos: t
    };
}

function vOrg(e) {
    const {at: a, filhos: t} = orgArvore(), o = podeEditar() && can("admin", "rh"), i = S.data.config.lojas || [], n = e => (i.find(a => a.id === e) || {}).nome || "", s = e => String(e || "?").split(" ").filter(Boolean).slice(0, 2).map(e => e[0]).join("").toUpperCase(), l = new Set, r = (e, a) => l.has(e.id) ? "" : (l.add(e.id), 
    `<li><div class="og-c${LIDER.test(e.cargo || "") ? " lid" : ""}" ${o ? `data-og="${e.id}" role="button" tabindex="0"` : ""} aria-label="${esc(e.nome)}, ${esc(e.cargo || "sem cargo")}"><span class="og-a">${e.foto ? `<img src="${esc(e.foto)}" alt="">` : s(e.nome)}</span><b>${esc(e.nome.split(" ").slice(0, 2).join(" "))}</b><small>${esc(e.cargo || "Sem cargo")}${n(e.loja) ? " · " + esc(n(e.loja)) : ""}</small></div>${(t[e.id] || []).length && a < 8 ? `<ul>${t[e.id].map(e => r(e, a + 1)).join("")}</ul>` : ""}</li>`), c = (t.raiz || []).sort((e, a) => LIDER.test(a.cargo || "") - LIDER.test(e.cargo || "") || e.nome.localeCompare(a.nome)), d = (S.data.config.empresa || {}).nome || S.tenant.nome || "Empresa";
    e.innerHTML = `<div class="row" style="margin-bottom:12px"><span class="hint">Montado sozinho pelos cargos e lojas: gerentes, supervisores e líderes ficam em cima da equipe da loja deles. ${o ? "Clique em uma pessoa para mudar a quem ela responde." : ""}</span><span class="sp"></span><button class="btn sec sm" id="og-pr">Imprimir</button></div>\n    <section class="panel og-w"><div class="og"><ul><li><div class="og-c topo"><span class="og-a">${esc(s(d))}</span><b>${esc(d)}</b><small>${a.length} pessoas</small></div><ul>${c.map(e => r(e, 0)).join("")}</ul></li></ul></div></section>`, 
    $("#og-pr", e).onclick = () => printDoc(`Organograma ${d}`, `<style>${ORG_CSS}</style><h1 style="font-family:Arial;font-size:20px">${esc(d)}: organograma</h1><div class="og">${$(".og", e).innerHTML}</div>`), 
    $$("[data-og]", e).forEach(t => {
        const o = () => {
            const o = a.find(e => e.id === t.dataset.og);
            modal(`A quem ${o.nome.split(" ")[0]} responde?`, `<div class="fld"><label for="og-g">Responde a</label><select class="inp" id="og-g"><option value="">Automático (pelo cargo e pela loja)</option><option value="topo" ${"topo" === o.gestorId ? "selected" : ""}>Ninguém: fica no topo</option>${a.filter(e => e.id !== o.id).map(e => `<option value="${e.id}" ${o.gestorId === e.id ? "selected" : ""}>${esc(e.nome)} · ${esc(e.cargo || "")}</option>`).join("")}</select></div>`, {
                foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="og-ok">Salvar</button>',
                onMount: a => $("#og-ok", a).onclick = () => {
                    const t = $("#og-g", a).value;
                    let i = t;
                    const n = new Set([ o.id ]);
                    for (;i && "topo" !== i; ) {
                        if (n.has(i)) return toast("Assim a pessoa ficaria abaixo dela mesma. Escolha outra.", !0);
                        n.add(i), i = (S.data.colab.find(e => e.id === i) || {}).gestorId;
                    }
                    const s = S.data.colab.find(e => e.id === o.id);
                    t ? s.gestorId = t : delete s.gestorId, save("colab"), audit(`Organograma: ${o.nome} responde a ${t ? "topo" === t ? "ninguém" : (S.data.colab.find(e => e.id === t) || {}).nome : "automático"}`), 
                    closeModal(), vOrg(e);
                }
            });
        };
        t.onclick = o, t.onkeydown = e => {
            "Enter" !== e.key && " " !== e.key || (e.preventDefault(), o());
        };
    });
}

const ORG_CSS = ".og{overflow:auto;padding:10px 0}.og ul{display:flex;justify-content:center;padding-top:18px;position:relative;margin:0;padding-left:0}.og li{list-style:none;text-align:center;position:relative;padding:18px 6px 0}\n  .og li::before,.og li::after{content:'';position:absolute;top:0;right:50%;border-top:1.5px solid #c3cde0;width:50%;height:18px}.og li::after{right:auto;left:50%;border-left:1.5px solid #c3cde0}.og li:only-child::before,.og li:only-child::after{display:none}.og li:only-child{padding-top:0}\n  .og li:first-child::before,.og li:last-child::after{border:0 none}.og li:last-child::before{border-right:1.5px solid #c3cde0;border-radius:0 6px 0 0}.og li:first-child::after{border-radius:6px 0 0 0}.og ul ul::before{content:'';position:absolute;top:0;left:50%;border-left:1.5px solid #c3cde0;width:0;height:18px}\n  .og>ul{padding-top:0}.og-c{display:inline-grid;justify-items:center;gap:2px;min-width:120px;max-width:160px;padding:10px 8px;border:1px solid #d9e1ee;border-radius:12px;background:#fff;color:#14213a}.og-c.lid{border-color:#f26a1b}.og-c.topo{background:#0b1f3a;color:#fff;border-color:#0b1f3a}\n  .og-c b{font-size:13px}.og-c small{font-size:11px;opacity:.75}.og-a{width:38px;height:38px;border-radius:50%;background:#e8eefc;color:#1f5eff;display:grid;place-items:center;font-weight:700;font-size:13px;overflow:hidden}.og-a img{width:100%;height:100%;object-fit:cover}.og-c.topo .og-a{background:#f26a1b;color:#fff}\n  [data-og]{cursor:pointer}[data-og]:hover,[data-og]:focus-visible{outline:2px solid #1f5eff;outline-offset:2px}";

function painelIndique(e) {
    if (!S.tenant || !S.user || S.user.contador || !can("admin", "rh") || !e || $("#ig-p", e)) return;
    const a = `https://vendas.nexumdp.com.br/?ind=${encodeURIComponent(S.tenant.id)}`, t = document.createElement("section");
    t.className = "panel", t.id = "ig-p", t.innerHTML = `<h2 style="margin:0 0 4px">Indique o NEXUM e ganhe 1 mês grátis</h2><p class="hint" style="margin:0 0 10px">Mande o seu link para outra empresa. Quando ela assinar, você ganha um mês grátis na sua assinatura.</p>\n    <div class="row" style="gap:8px;flex-wrap:wrap"><input class="inp" readonly value="${esc(a)}" aria-label="Seu link de indicação" style="flex:1;min-width:220px"><button class="btn sec" id="ig-c">Copiar link</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Uso o NEXUM no ponto e no RH da minha empresa e recomendo: ponto pelo rosto, folha e portal do funcionário. Conheça pelo meu link: ${a}`)}">Mandar no WhatsApp</a></div>`, 
    e.appendChild(t), $("#ig-c", t).onclick = () => navigator.clipboard.writeText(a).then(() => toast("Link copiado.")).catch(() => toast(a));
}

if (function() {
    const e = document.createElement("style");
    e.textContent = ORG_CSS + ".og-w{overflow:auto}", document.head.appendChild(e);
}(), "function" == typeof go) {
    const e = go;
    go = function(a) {
        try {
            if ("org" === a) {
                if (!document.getElementById("view")) return;
                clearInterval(S.timer), clearInterval(S.relogio), S.view = "org", $$(".side .nav button[data-v]").forEach(e => e.classList.toggle("on", "org" === e.dataset.v));
                const e = $("#side");
                e && e.classList.remove("open"), $("#t-view").textContent = "Organograma";
                const a = $("#view");
                a.innerHTML = "", vOrg(a);
                try {
                    atualizarBadge();
                } catch (e) {
                    self.__eng && __eng(e);
                }
                return void ($(".content").scrollTop = 0);
            }
        } catch (e) {
            console.warn(e);
        }
        const t = e.apply(this, arguments);
        try {
            "dash" === S.view && painelIndique($("#view"));
        } catch (e) {
            self.__eng && __eng(e);
        }
        return t;
    };
}

setTimeout(() => {
    try {
        S.tenant && document.getElementById("nav") && !document.querySelector('.side .nav button[data-v="org"]') && "function" == typeof renderApp && renderApp();
    } catch (e) {
        self.__eng && __eng(e);
    }
}, 0);
