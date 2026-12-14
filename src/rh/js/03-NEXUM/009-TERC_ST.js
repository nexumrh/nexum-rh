const TERC_ST = {
    novo: [ "warn", "Recebido" ],
    andamento: [ "pri", "Em seleção" ],
    concluido: [ "ok", "Concluído" ],
    cancelado: [ "", "Cancelado" ]
}, CAND_ST = {
    apresentado: [ "pri", "Apresentado" ],
    contratado: [ "ok", "Contratado" ],
    recusado: [ "", "Não aprovado" ]
};

async function painelTercRH(a) {
    if (S.user.contador || $("#tr-p", a)) return;
    const e = podeEditar();
    a.insertAdjacentHTML("afterbegin", `<section class="panel" id="tr-p" style="background:linear-gradient(135deg,#F2F6FF,#fff);border-color:#C9D6F2"><div class="row" style="gap:12px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><b>Sem tempo para selecionar? A NEXUM faz por você.</b><div class="hint">Triagem e entrevistas pela nossa equipe. <b>R$ ${TERC.porCandidato}</b> por candidato apresentado e <b>R$ ${TERC.porContratado}</b> por contratado, sem mensalidade.</div></div>${e ? '<button class="btn" id="tr-n">Contratar a seleção</button>' : ""}</div><div id="tr-l"></div></section>`);
    const o = $("#tr-n", a);
    o && (o.onclick = () => pedirTercRH(() => setTimeout(() => go("recr"), 500)));
    const t = await lerTercRH(), s = $("#tr-l", a);
    if (!s || !t.length) return;
    s.innerHTML = `<h3 style="margin:14px 0 6px;font-size:15px">Seus pedidos</h3>${t.map(a => {
        const o = a.candidatos || [];
        return `<div style="border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:8px;background:#fff"><div class="row" style="gap:8px;flex-wrap:wrap"><b style="flex:1">${esc(a.numero || "")} · ${(a.vagas || []).map(a => esc(a.cargo + (a.loja ? " (" + a.loja + ")" : ""))).join(", ") || esc((a.obs || "").slice(0, 60))}</b><span class="pill ${(TERC_ST[a.status] || TERC_ST.novo)[0]}">${(TERC_ST[a.status] || TERC_ST.novo)[1]}</span></div>\n    ${o.length ? `<ul class="list" style="margin-top:6px">${o.map(o => `<li><div class="t"><div><b>${esc(o.nome)}</b> <span class="pill ${(CAND_ST[o.status] || CAND_ST.apresentado)[0]}">${(CAND_ST[o.status] || CAND_ST.apresentado)[1]}</span></div><div>${esc(o.vaga || "")}${o.parecer ? " · " + esc(o.parecer) : ""}</div></div>${o.telefone ? `<a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/55${String(o.telefone).replace(/\D/g, "")}">WhatsApp</a>` : ""}${e && "apresentado" === o.status ? `<button class="btn sm" data-tcc="${a.id}|${o.id}">Contratar</button><button class="btn ghost sm" data-tcr="${a.id}|${o.id}">Não aprovar</button>` : ""}${e && "contratado" === o.status ? `<button class="btn sec sm" data-tca="${a.id}|${o.id}">Abrir admissão</button>` : ""}</li>`).join("")}</ul>` : '<p class="hint" style="margin:6px 0 0">A NEXUM está selecionando. Os candidatos aparecem aqui.</p>'}</div>`;
    }).join("")}`;
    const i = a => {
        const [e, o] = a.split("|"), s = t.find(a => a.id === e);
        return [ s, (s.candidatos || []).find(a => a.id === o) ];
    }, n = async (a, e) => {
        const [o, t] = i(a);
        t.status = e, t.decididoEm = (new Date).toISOString(), t.decididoPor = S.user.nome;
        try {
            return await FB.db.doc(`rsTerceirizado/${o.id}`).update({
                candidatos: o.candidatos,
                atualizadoEm: (new Date).toISOString()
            }), audit(`${"contratado" === e ? "Contratou" : "Não aprovou"} ${t.nome} (seleção NEXUM ${o.numero})`), 
            [ o, t ];
        } catch (a) {
            return FB.falhou(a), null;
        }
    };
    $$("[data-tcc]", s).forEach(a => a.onclick = () => confirmar(`Confirmar a contratação? A NEXUM cobra R$ ${TERC.porContratado} por candidato contratado.`, async () => {
        await n(a.dataset.tcc, "contratado") && (toast("Contratação registrada. Abra a admissão."), 
        go("recr"));
    }, "Contratar")), $$("[data-tcr]", s).forEach(a => a.onclick = async () => {
        await n(a.dataset.tcr, "recusado") && go("recr");
    }), $$("[data-tca]", s).forEach(a => a.onclick = () => {
        const [, e] = i(a.dataset.tca);
        novaAdmissao({
            nome: e.nome,
            telefone: e.telefone || "",
            email: e.email || "",
            cargo: e.vaga || ""
        });
    }), rhTercPagar(s, t);
}

document.head.insertAdjacentHTML("beforeend", "<style>.vfr-box{border:1px dashed var(--line);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px}.vfr-prev{aspect-ratio:1200/630;max-width:360px;border-radius:10px;overflow:hidden;background:var(--sf,#F4F6FB);display:grid;place-items:center;text-align:center;padding:4px}.vfr-prev img{width:100%;height:100%;object-fit:cover}</style>"), 
Object.assign(ICO, {
    compras: '<path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
    consig: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
    quebra: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 7V5h8v2M12 11v4M10 13h4"/>',
    escdom: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="8" cy="15" r="1.5"/>',
    patri: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    expcont: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>',
    ranking: '<path d="M8 21V11M12 21V5M16 21v-7"/><path d="M4 21h16"/>',
    elogios: '<path d="M12 21s-7-4.4-9.3-8.6C1 9 3 5.5 6.5 5.5c2 0 3.5 1.2 5.5 3.5 2-2.3 3.5-3.5 5.5-3.5C21 5.5 23 9 21.3 12.4 19 16.6 12 21 12 21z"/>',
    clube: '<path d="M20 12v9H4v-9"/><path d="M2 7h20v5H2zM12 21V7"/><path d="M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/>'
});

{
    const a = (a, ...e) => {
        const o = NAV.findIndex(e => e[0] === a);
        NAV.splice(o + 1, 0, ...e);
    };
    a("planfer", [ "escdom", "Escala de domingos e feriados", R_EQ, "EQUIPE" ], [ "patri", "Uniformes e aparelhos", R_RH, "EQUIPE" ]), 
    a("comis", [ "compras", "Compras com desconto em folha", R_RH, "FINANCEIRO" ], [ "consig", "Crédito do Trabalhador", R_RH, "FINANCEIRO" ], [ "expcont", "Exportar para a contabilidade", R_RH, "FINANCEIRO" ]), 
    a("etica", [ "clube", "Clube de descontos", R_RH, "COMUNICAÇÃO" ]);
}

const compAdd = (a, e) => iso(addM(new Date(+a.slice(0, 4), +a.slice(5, 7) - 1, 1), e)).slice(0, 7), compDiff = (a, e) => 12 * (+e.slice(0, 4) - +a.slice(0, 4)) + (+e.slice(5, 7) - +a.slice(5, 7)), ultimaFechada = () => S.data.folhas.filter(a => !a.tipo && a.fechada).map(a => a.comp).sort().pop() || "", limiteDescPerc = () => +((S.data.config.descFolha || {}).limite ?? 30), nomeC = a => (colabById(a) || {}).nome || "—", pessCLT = () => ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome));

function parcelaDe(a, e) {
    const o = compDiff(a.inicio, e);
    return o < 0 || o >= +a.parcelas || "quitado" === a.situacao && a.quitadoComp && e > a.quitadoComp || "suspenso" === a.situacao ? null : {
        n: o + 1,
        v: r2(num(a.valorParcela))
    };
}

function descontosExtras(a, e) {
    const o = [];
    (S.data.compras || []).filter(e => e.colabId === a.id).forEach(a => {
        const t = parcelaDe(a, e);
        t && o.push({
            c: "391",
            t: `Compra na empresa: ${a.desc}`,
            ref: `${t.n}/${a.parcelas}`,
            v: t.v,
            origem: "compra"
        });
    }), (S.data.consig || []).filter(e => e.colabId === a.id).forEach(a => {
        const t = parcelaDe(a, e);
        t && o.push({
            c: "392",
            t: `Crédito do Trabalhador: ${a.banco}`,
            ref: `${t.n}/${a.parcelas}`,
            v: t.v,
            origem: "consig"
        });
    });
    const t = (S.data.quebras || []).filter(o => o.colabId === a.id && o.descontar && o.comp === e && num(o.valor) > 0);
    return t.length && o.push({
        c: "393",
        t: "Diferença de caixa",
        ref: String(t.length),
        v: r2(t.reduce((a, e) => a + num(e.valor), 0)),
        origem: "quebra"
    }), o;
}

{
    const a = atualizarExtrasFolha;
    atualizarExtrasFolha = function(e) {
        a(e);
        try {
            e.itens.forEach(a => {
                const o = colabById(a.colabId);
                if (!o) return;
                const t = descontosExtras(o, e.comp);
                a.descDet = t.map(a => ({
                    c: a.c,
                    t: a.t,
                    ref: a.ref,
                    v: a.v
                })), a.descExtra = r2(t.reduce((a, e) => a + e.v, 0));
            });
        } catch (a) {
            console.warn("[descontos]", a);
        }
    };
}

function margemLivre(a, e, o) {
    const t = num(a.salario), s = r2(t * limiteDescPerc() / 100), i = r2(descontosExtras(a, e).filter(a => "consig" !== a.origem || !0).reduce((a, e) => a + e.v, 0) - 0);
    return {
        sal: t,
        lim: s,
        usado: i,
        livre: r2(s - i)
    };
}

const sitParc = a => {
    const e = ultimaFechada(), o = e ? Math.max(0, Math.min(+a.parcelas, compDiff(a.inicio, e) + 1)) : 0;
    return {
        pagas: "quitado" === a.situacao ? +a.parcelas : o,
        saldo: "quitado" === a.situacao ? 0 : r2((+a.parcelas - o) * num(a.valorParcela))
    };
};

function vCompras(a) {
    const e = podeEditar(), o = (S.data.compras || []).slice().sort((a, e) => (e.criado || "").localeCompare(a.criado || "")), t = S.data.config.descFolha || {}, s = o.filter(a => "quitado" !== a.situacao && sitParc(a).saldo > 0);
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h2 style="margin:0 0 4px">Compras com desconto em folha</h2><p class="hint" style="margin:0">O funcionário compra um celular ou acessório na loja e paga em parcelas descontadas no holerite, com autorização assinada no portal (CLT, art. 462). Limite atual: <b>${limiteDescPerc()}% do salário</b> somando todos os descontos desta área.</p></div>${e ? '<button class="btn sec" id="cp-lim">Limite</button><button class="btn" id="cp-n">Nova compra</button>' : ""}</div></section>\n    <div class="kpis" style="margin-bottom:14px"><div class="kpi"><b>${s.length}</b><span>compras em andamento</span></div><div class="kpi"><b>${brl(s.reduce((a, e) => a + sitParc(e).saldo, 0))}</b><span>saldo a descontar</span></div><div class="kpi"><b>${brl(o.filter(a => parcelaDe(a, compPadrao())).reduce((a, e) => a + num(e.valorParcela), 0))}</b><span>a descontar em ${mesNome(compPadrao())}</span></div></div>\n    <section class="panel">${o.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Compra</th><th class="n">Total</th><th>Parcelas</th><th class="n">Saldo</th><th>Situação</th><th></th></tr></thead><tbody>${o.map(a => {
        const o = sitParc(a), t = colabById(a.colabId) || {};
        return `<tr><td><b>${esc(nomeC(a.colabId))}</b>${"desligado" === t.status && o.saldo ? '<div><span class="pill bad">desligado com saldo</span></div>' : ""}</td><td>${esc(a.desc)}${a.serie ? `<div class="hint">${esc(a.serie)}</div>` : ""}</td><td class="n">${brl(num(a.total))}</td><td>${o.pagas} de ${a.parcelas} · ${brl(num(a.valorParcela))}<div class="hint">de ${mesNome(a.inicio)} a ${mesNome(compAdd(a.inicio, +a.parcelas - 1))}</div></td><td class="n"><b>${brl(o.saldo)}</b></td><td>${"quitado" === a.situacao ? '<span class="pill ok">Quitada</span>' : "suspenso" === a.situacao ? '<span class="pill warn">Suspensa</span>' : o.saldo ? '<span class="pill pri">Descontando</span>' : '<span class="pill ok">Concluída</span>'}${a.termoId ? `<div class="hint">${"assinado" === (S.data.docs.find(e => e.id === a.termoId) || {}).status ? "termo assinado" : "termo aguardando assinatura"}</div>` : ""}</td><td class="n">${e && o.saldo && "quitado" !== a.situacao ? `<button class="btn ghost sm" data-cq="${a.id}">Quitar</button>` : ""}</td></tr>`;
    }).join("")}</tbody></table></div>` : '<p class="hint" style="margin:0">Nenhuma compra lançada.</p>'}\n    <p class="note">No desligamento, o saldo pode ser descontado nas verbas rescisórias até o limite de uma remuneração mensal (CLT, art. 477, § 5º); o restante precisa ser combinado por escrito com o funcionário.</p></section>`;
    const i = $("#cp-lim", a);
    i && (i.onclick = async () => {
        const e = await nxPrompt("Limite dos descontos de compras, Crédito do Trabalhador e caixa, em % do salário:", limiteDescPerc());
        null != e && (S.data.config.descFolha = {
            ...t,
            limite: Math.max(5, Math.min(70, num(e) || 30))
        }, save("config"), vCompras(a));
    });
    const n = $("#cp-n", a);
    n && (n.onclick = () => formCompra(() => vCompras(a))), $$("[data-cq]", a).forEach(e => e.onclick = () => {
        const o = S.data.compras.find(a => a.id === e.dataset.cq);
        confirmar(`Marcar a compra de ${nomeC(o.colabId)} como quitada (pagamento do saldo de ${brl(sitParc(o).saldo)} por outro meio)?`, () => {
            o.situacao = "quitado", o.quitadoComp = ultimaFechada() || compAdd(compPadrao(), -1), 
            o.quitadoEm = iso(hoje()), save("compras"), audit(`Quitou a compra de ${nomeC(o.colabId)}`), 
            vCompras(a);
        });
    });
}

function formCompra(a) {
    const e = pessCLT(), o = compAdd(compPadrao(), 1);
    modal("Nova compra com desconto em folha", `<div class="grid"><div class="fld full"><label for="co-c">Funcionário</label><select class="inp" id="co-c">${opts(e.map(a => [ a.id, a.nome ]), "")}</select></div>\n      <div class="fld full"><label for="co-d">Produto</label><input class="inp" id="co-d" placeholder="Ex.: iPhone 13 128 GB seminovo"></div><div class="fld"><label for="co-s">IMEI ou número de série (opcional)</label><input class="inp" id="co-s"></div>\n      <div class="fld"><label for="co-t">Valor total (R$)</label><input class="inp" id="co-t" inputmode="decimal"></div><div class="fld"><label for="co-e">Entrada à vista (R$)</label><input class="inp" id="co-e" inputmode="decimal" value="0"></div>\n      <div class="fld"><label for="co-p">Parcelas</label><select class="inp" id="co-p">${opts([ 1, 2, 3, 4, 5, 6, 8, 10, 12 ].map(a => [ a, a + "x" ]), 3)}</select></div><div class="fld"><label for="co-i">Primeiro desconto</label><input class="inp" type="month" id="co-i" value="${o}"></div></div>\n    <div class="res" id="co-r" style="margin-top:6px"></div><label class="check-row"><input type="checkbox" id="co-tm" checked> <span>Enviar a autorização de desconto para o funcionário assinar no portal</span></label>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="co-ok">Lançar compra</button>',
        onMount: e => {
            const o = () => {
                const a = colabById($("#co-c", e).value), o = num($("#co-t", e).value) - num($("#co-e", e).value), t = +$("#co-p", e).value, s = t ? r2(o / t) : 0;
                if (!a) return {
                    vp: s,
                    ok: !1
                };
                const i = margemLivre(a, $("#co-i", e).value);
                return $("#co-r", e).innerHTML = `<div><span class="hint">Parcela</span><b>${brl(s)}</b></div><div><span class="hint">Limite (${limiteDescPerc()}% de ${brl(i.sal)})</span><b>${brl(i.lim)}</b></div><div><span class="hint">Já comprometido no 1º mês</span><b>${brl(i.usado)}</b></div><div><span class="hint">Situação</span><b style="color:${s > i.livre ? "var(--bad)" : "var(--ok)"}">${s > i.livre ? "Passa do limite" : "Dentro do limite"}</b></div>`, 
                {
                    vp: s,
                    ok: s <= i.livre,
                    c: a,
                    t: o,
                    p: t
                };
            };
            $$("input,select", e).forEach(a => a.oninput = a.onchange = o), o(), $("#co-ok", e).onclick = async () => {
                const t = o(), s = $("#co-d", e).value.trim();
                if (!(t.c && s && t.t > 0)) return toast("Informe funcionário, produto e valor.", !0);
                if (!t.ok && !await nxConfirm("A parcela passa do limite configurado. Lançar mesmo assim?")) return;
                const i = {
                    id: uid(),
                    colabId: t.c.id,
                    desc: s.slice(0, 120),
                    serie: $("#co-s", e).value.trim().slice(0, 60),
                    total: num($("#co-t", e).value),
                    entrada: num($("#co-e", e).value),
                    parcelas: t.p,
                    valorParcela: t.vp,
                    inicio: $("#co-i", e).value,
                    situacao: "ativo",
                    criado: iso(hoje()),
                    por: S.user.nome
                };
                if ($("#co-tm", e).checked && t.c.portal && t.c.portal.ativo) {
                    const a = S.data.config.empresa || {};
                    i.termoId = enviarDoc(t.c, `Autorização de desconto: ${i.desc}`, `<h2>Autorização de desconto em folha de pagamento</h2>${partesCLT(t.c, a)}${clausulas([ `O(A) EMPREGADO(A) adquiriu do EMPREGADOR o produto <b>${esc(i.desc)}</b>${i.serie ? ` (IMEI/série ${esc(i.serie)})` : ""}, no valor total de <b>${brl(i.total)}</b>${i.entrada ? `, com entrada de ${brl(i.entrada)}` : ""}.`, `Autoriza, de forma livre e expressa, o desconto do saldo de ${brl(i.total - i.entrada)} em <b>${i.parcelas} parcela(s) de ${brl(i.valorParcela)}</b> no seu salário, a partir da folha de ${mesNome(i.inicio)} (CLT, art. 462).`, "Em caso de desligamento, o saldo restante poderá ser descontado nas verbas rescisórias até o limite de uma remuneração mensal (CLT, art. 477, § 5º); o que exceder será pago pelo(a) EMPREGADO(A) na forma combinada por escrito.", "A compra foi feita por vontade do(a) EMPREGADO(A) e não é condição para a manutenção do emprego." ])}${assinCLT(t.c, a, "Empregado(a)", !1)}`, "documento", !0);
                }
                S.data.compras = [ ...S.data.compras || [], i ], save("compras"), audit(`Lançou compra com desconto em folha para ${t.c.nome}: ${i.desc}`), 
                closeModal(), toast("Compra lançada. As parcelas entram sozinhas na folha."), a && a();
            };
        }
    });
}

function vConsig(a) {
    const e = podeEditar(), o = (S.data.consig || []).slice().sort((a, e) => (e.criado || "").localeCompare(a.criado || "")), t = o.filter(a => "ativo" === a.situacao && sitParc(a).saldo > 0), s = compPadrao();
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h2 style="margin:0 0 4px">Crédito do Trabalhador (consignado CLT)</h2><p class="hint" style="margin:0">Lance aqui os empréstimos consignados que os bancos informarem para a sua empresa pelos canais oficiais (eSocial, FGTS Digital ou portal do programa). As parcelas entram sozinhas no holerite e vão para a exportação da contabilidade. A margem consignável é de até 35% da remuneração; confira sempre as regras em vigor.</p></div>${e ? '<button class="btn" id="cg-n">Lançar contrato</button>' : ""}</div></section>\n    <div class="kpis" style="margin-bottom:14px"><div class="kpi"><b>${t.length}</b><span>contratos ativos</span></div><div class="kpi"><b>${brl(o.filter(a => parcelaDe(a, s)).reduce((a, e) => a + num(e.valorParcela), 0))}</b><span>a descontar em ${mesNome(s)}</span></div><div class="kpi"><b>${new Set(t.map(a => a.colabId)).size}</b><span>funcionários com consignado</span></div></div>\n    <section class="panel">${o.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Banco e contrato</th><th class="n">Parcela</th><th>Andamento</th><th class="n">Saldo</th><th>Situação</th><th></th></tr></thead><tbody>${o.map(a => {
        const o = sitParc(a), t = colabById(a.colabId) || {};
        return `<tr><td><b>${esc(nomeC(a.colabId))}</b>${"desligado" === t.status && o.saldo ? '<div><span class="pill bad">desligado: avise o banco</span></div>' : ""}</td><td>${esc(a.banco)}<div class="hint">contrato ${esc(a.contrato || "—")}</div></td><td class="n">${brl(num(a.valorParcela))}</td><td>${o.pagas} de ${a.parcelas}<div class="hint">desde ${mesNome(a.inicio)}</div></td><td class="n">${brl(o.saldo)}</td><td><span class="pill ${"ativo" === a.situacao ? "pri" : "suspenso" === a.situacao ? "warn" : "ok"}">${{
            ativo: "Ativo",
            suspenso: "Suspenso",
            quitado: "Quitado"
        }[a.situacao]}</span></td>\n      <td class="n" style="white-space:nowrap">${e && "quitado" !== a.situacao ? `<button class="btn ghost sm" data-gs="${a.id}">${"suspenso" === a.situacao ? "Retomar" : "Suspender"}</button><button class="btn ghost sm" data-gq="${a.id}">Quitado</button>` : ""}</td></tr>`;
    }).join("")}</tbody></table></div>` : '<p class="hint" style="margin:0">Nenhum contrato lançado.</p>'}\n    <p class="note">No desligamento: desconte nas verbas rescisórias o que a regra do programa permitir e informe o banco; o restante continua entre o trabalhador e o banco. Contratos suspensos não são descontados (afastamentos, por exemplo).</p></section>`;
    const i = $("#cg-n", a);
    i && (i.onclick = () => {
        modal("Lançar contrato do Crédito do Trabalhador", `<div class="grid"><div class="fld full"><label for="cg-c">Funcionário</label><select class="inp" id="cg-c">${opts(pessCLT().map(a => [ a.id, a.nome ]), "")}</select></div><div class="fld"><label for="cg-b">Banco</label><input class="inp" id="cg-b" placeholder="Ex.: Caixa"></div><div class="fld"><label for="cg-k">Nº do contrato</label><input class="inp" id="cg-k"></div>\n        <div class="fld"><label for="cg-v">Valor da parcela (R$)</label><input class="inp" id="cg-v" inputmode="decimal"></div><div class="fld"><label for="cg-p">Número de parcelas</label><input class="inp" type="number" min="1" max="96" id="cg-p" value="24"></div><div class="fld"><label for="cg-i">Primeiro desconto</label><input class="inp" type="month" id="cg-i" value="${compAdd(s, 1)}"></div></div><div class="res" id="cg-r"></div>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cg-ok">Lançar</button>',
            onMount: e => {
                const o = () => {
                    const a = colabById($("#cg-c", e).value);
                    if (!a) return;
                    const o = num(a.salario), t = calcINSS(o), s = r2(.35 * (o - t)), i = num($("#cg-v", e).value);
                    $("#cg-r", e).innerHTML = `<div><span class="hint">Margem de 35% (salário menos INSS)</span><b>${brl(s)}</b></div><div><span class="hint">Parcela</span><b style="color:${i > s ? "var(--bad)" : "inherit"}">${brl(i)}</b></div>`;
                };
                $$("input,select", e).forEach(a => a.oninput = a.onchange = o), o(), $("#cg-ok", e).onclick = () => {
                    const o = colabById($("#cg-c", e).value), t = num($("#cg-v", e).value), s = parseInt($("#cg-p", e).value) || 0, i = $("#cg-b", e).value.trim();
                    if (!(o && i && t > 0 && s)) return toast("Informe funcionário, banco, parcela e número de parcelas.", !0);
                    S.data.consig = [ ...S.data.consig || [], {
                        id: uid(),
                        colabId: o.id,
                        banco: i.slice(0, 60),
                        contrato: $("#cg-k", e).value.trim().slice(0, 40),
                        valorParcela: t,
                        parcelas: s,
                        inicio: $("#cg-i", e).value,
                        situacao: "ativo",
                        criado: iso(hoje()),
                        por: S.user.nome
                    } ], save("consig"), audit(`Lançou consignado (${i}) de ${o.nome}`), closeModal(), 
                    vConsig(a);
                };
            }
        });
    }), $$("[data-gs]", a).forEach(e => e.onclick = () => {
        const o = S.data.consig.find(a => a.id === e.dataset.gs);
        o.situacao = "suspenso" === o.situacao ? "ativo" : "suspenso", save("consig"), audit(`${"suspenso" === o.situacao ? "Suspendeu" : "Retomou"} o consignado de ${nomeC(o.colabId)}`), 
        vConsig(a);
    }), $$("[data-gq]", a).forEach(e => e.onclick = () => {
        const o = S.data.consig.find(a => a.id === e.dataset.gq);
        confirmar("Marcar o contrato como quitado?", () => {
            o.situacao = "quitado", o.quitadoComp = ultimaFechada() || compAdd(s, -1), save("consig"), 
            vConsig(a);
        });
    });
}

function vQuebra(a) {
    const e = podeEditar(), o = S.qbComp || compPadrao(), t = (S.data.quebras || []).filter(a => (a.data || "").startsWith(o)).sort((a, e) => e.data.localeCompare(a.data)), s = {};
    t.forEach(a => {
        s[a.colabId] = (s[a.colabId] || 0) + num(a.valor);
    }), a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h2 style="margin:0 0 4px">Quebra de caixa</h2><p class="hint" style="margin:0">Registre as diferenças de caixa de cada fechamento. O desconto no salário só é permitido se houver acordo escrito ou dolo (CLT, art. 462, § 1º); quem recebe a gratificação de quebra de caixa (em Benefícios &gt; Adicionais) costuma ter o acordo no contrato.</p></div><input class="inp" type="month" id="qb-m" value="${o}" style="width:auto">${e ? '<button class="btn" id="qb-n">Registrar diferença</button>' : ""}</div></section>\n    <div class="kpis" style="margin-bottom:14px"><div class="kpi"><b>${t.length}</b><span>diferenças no mês</span></div><div class="kpi"><b>${brl(t.filter(a => num(a.valor) > 0).reduce((a, e) => a + num(e.valor), 0))}</b><span>faltas de caixa</span></div><div class="kpi"><b>${brl(t.filter(a => a.descontar).reduce((a, e) => a + num(e.valor), 0))}</b><span>para descontar na folha</span></div><div class="kpi"><b>${brl(-t.filter(a => num(a.valor) < 0).reduce((a, e) => a + num(e.valor), 0))}</b><span>sobras</span></div></div>\n    <section class="panel">${t.length ? `<div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Funcionário</th><th>Loja</th><th class="n">Diferença</th><th>Desconto</th><th>Observação</th><th></th></tr></thead><tbody>${t.map(a => {
        return `<tr><td>${fd(a.data)}</td><td><b>${esc(nomeC(a.colabId))}</b></td><td>${esc((o = a.loja, 
        ((S.data.config.lojas || []).find(a => a.id === o) || {}).nome || ""))}</td><td class="n" style="color:${num(a.valor) > 0 ? "var(--bad)" : "var(--ok)"}">${num(a.valor) > 0 ? "falta " : "sobra "}${brl(Math.abs(num(a.valor)))}</td><td>${a.descontar ? `<span class="pill warn">na folha de ${mesNome(a.comp)}</span>` : '<span class="hint">não descontar</span>'}</td><td class="hint">${esc(a.obs || "")}</td><td class="n">${e ? `<button class="btn ghost sm" data-qx="${a.id}">Excluir</button>` : ""}</td></tr>`;
        var o;
    }).join("")}</tbody></table></div>` : '<p class="hint" style="margin:0">Nenhuma diferença registrada neste mês.</p>'}\n    ${Object.keys(s).length ? `<h3 style="margin:14px 0 6px">Por funcionário no mês</h3><p class="hint" style="margin:0">${Object.entries(s).sort((a, e) => e[1] - a[1]).map(([a, e]) => `${esc(nomeC(a))}: <b>${brl(e)}</b>`).join(" · ")}</p>` : ""}</section>`, 
    $("#qb-m", a).onchange = e => {
        S.qbComp = e.target.value, vQuebra(a);
    };
    const i = $("#qb-n", a);
    i && (i.onclick = () => {
        modal("Registrar diferença de caixa", `<div class="grid"><div class="fld full"><label for="qd-c">Funcionário (operador do caixa)</label><select class="inp" id="qd-c">${opts(pessCLT().map(a => [ a.id, a.nome ]), "")}</select></div><div class="fld"><label for="qd-d">Data do caixa</label><input class="inp" type="date" id="qd-d" value="${iso(hoje())}"></div><div class="fld"><label for="qd-t">Tipo</label><select class="inp" id="qd-t">${opts([ [ "falta", "Falta de caixa" ], [ "sobra", "Sobra de caixa" ] ], "falta")}</select></div>\n        <div class="fld"><label for="qd-v">Valor (R$)</label><input class="inp" id="qd-v" inputmode="decimal"></div><div class="fld"><label for="qd-l">Loja</label><select class="inp" id="qd-l">${opts([ [ "", "—" ], ...(S.data.config.lojas || []).map(a => [ a.id, a.nome ]) ], "")}</select></div>\n        <div class="fld full"><label for="qd-o">Observação (conferido por, motivo)</label><input class="inp" id="qd-o"></div></div>\n      <label class="check-row"><input type="checkbox" id="qd-ds"> <span><b>Descontar no salário</b> (há acordo escrito ou dolo comprovado). Vai para a folha do mês e o funcionário recebe a ciência no portal.</span></label>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="qd-ok">Registrar</button>',
            onMount: e => $("#qd-ok", e).onclick = () => {
                const o = colabById($("#qd-c", e).value), t = num($("#qd-v", e).value), s = $("#qd-d", e).value;
                if (!(o && t > 0 && s)) return toast("Informe funcionário, data e valor.", !0);
                const i = "falta" === $("#qd-t", e).value, n = i && $("#qd-ds", e).checked, r = {
                    id: uid(),
                    colabId: o.id,
                    data: s,
                    valor: i ? t : -t,
                    loja: $("#qd-l", e).value || o.loja || "",
                    obs: $("#qd-o", e).value.trim().slice(0, 200),
                    descontar: n,
                    comp: s.slice(0, 7),
                    criado: (new Date).toISOString(),
                    por: S.user.nome
                };
                if (n && o.portal && o.portal.ativo) {
                    const a = S.data.config.empresa || {};
                    r.termoId = enviarDoc(o, `Ciência de diferença de caixa (${fd(s)})`, `<h2>Termo de ciência de diferença de caixa</h2>${partesCLT(o, a)}${clausulas([ `No fechamento do caixa de <b>${fd(s)}</b>${r.loja ? ` na loja ${esc((S.data.config.lojas || []).find(a => a.id === r.loja)?.nome || "")}` : ""}, sob a responsabilidade do(a) EMPREGADO(A), foi apurada falta de <b>${brl(t)}</b>.${r.obs ? ` Observação: ${esc(r.obs)}.` : ""}`, `Conforme o acordo de responsabilidade pelo caixa (CLT, art. 462, § 1º), o valor será descontado na folha de ${mesNome(r.comp)}.`, "O(A) EMPREGADO(A) pode registrar a sua discordância ao recusar este documento no portal, informando o motivo." ])}${assinCLT(o, a, "Empregado(a)", !1)}`, "documento", !0);
                }
                S.data.quebras = [ ...S.data.quebras || [], r ], save("quebras"), audit(`Registrou ${i ? "falta" : "sobra"} de caixa de ${brl(t)} (${o.nome})`), 
                closeModal(), vQuebra(a);
            }
        });
    }), $$("[data-qx]", a).forEach(e => e.onclick = () => confirmar("Excluir este registro?", () => {
        S.data.quebras = S.data.quebras.filter(a => a.id !== e.dataset.qx), save("quebras"), 
        vQuebra(a);
    }, "Excluir", !0));
}

const domingosEFeriados = (a, e, o) => {
    const t = [], s = S.data.config;
    for (let i = new Date(a); t.length < 200 && diffD(a, i) < 7 * e; i = addD(i, 1)) {
        const a = iso(i), e = feriado(a, s, o ? {
            loja: o
        } : null);
        (0 === i.getDay() || e) && t.push({
            data: a,
            tipo: 0 === i.getDay() ? e ? "Domingo e feriado" : "Domingo" : "Feriado",
            nome: e || ""
        });
    }
    return t;
};

function gerarRodizio(a, e, o, t = {}, s = null) {
    const i = {}, n = {};
    a.forEach(a => {
        i[a] = t[a] || 0, n[a] = 0;
    });
    const r = [];
    return e.forEach(e => {
        const t = "Feriado" !== e.tipo, d = (s ? a.filter(a => !s(a, e.data)) : a).slice().sort((a, e) => (t ? (i[a] >= 2) - (i[e] >= 2) : 0) || n[a] - n[e] || a.localeCompare(e)), l = d.filter(a => !(t && i[a] >= 2)).slice(0, o);
        l.length < o && d.filter(a => !l.includes(a)).slice(0, o - l.length).forEach(a => l.push(a)), 
        a.forEach(a => {
            l.includes(a) ? (n[a]++, t && i[a]++) : t && (i[a] = 0);
        }), r.push({
            ...e,
            trab: l
        });
    }), r;
}

function checarRodizio(a, e) {
    const o = [], t = {};
    return e.forEach(a => t[a] = 0), a.filter(a => "Feriado" !== a.tipo).forEach(a => e.forEach(e => {
        (a.trab || []).includes(e) ? (t[e]++, t[e] >= 3 && o.push(`${nomeC(e)} trabalha 3 domingos seguidos (até ${fd(a.data)})`)) : t[e] = 0;
    })), [ ...new Set(o) ];
}

function alertasJornada(a = 30) {
    const e = iso(addD(hoje(), -a)), o = [];
    return ativos().filter(a => "pj" !== a.tipo).forEach(a => {
        const t = S.data.ponto.filter(o => o.colabId === a.id && o.data >= e && (o.marc || []).filter(Boolean).length).sort((a, e) => a.data.localeCompare(e.data));
        let s = 0, i = null;
        t.forEach(e => {
            const t = e.marc.filter(Boolean).slice().sort();
            if (i) {
                const n = i.marc.filter(Boolean).slice().sort(), r = new Date(`${i.data}T${n[n.length - 1]}:00`), d = (new Date(`${e.data}T${t[0]}:00`) - r) / 36e5;
                1 === diffD(pd(i.data), pd(e.data)) && d < 11 && d > 0 && o.push({
                    c: a,
                    t: "Menos de 11 horas entre jornadas",
                    s: `${fd(i.data)} saiu ${n[n.length - 1]} e voltou ${fd(e.data)} às ${t[0]} (${d.toFixed(1).replace(".", ",")} h)`,
                    cls: "bad"
                }), s = 1 === diffD(pd(i.data), pd(e.data)) ? s + 1 : 1;
            } else s = 1;
            7 === s && o.push({
                c: a,
                t: "7 dias seguidos sem folga",
                s: `Sem descanso semanal até ${fd(e.data)}`,
                cls: "bad"
            }), i = e;
        });
        const n = [];
        for (let a = addD(hoje(), -21); a <= hoje(); a = addD(a, 1)) 0 === a.getDay() && n.push(iso(a));
        n.length >= 3 && n.slice(-3).every(e => S.data.ponto.some(o => o.colabId === a.id && o.data === e && (o.marc || []).length)) && o.push({
            c: a,
            t: "3 domingos seguidos trabalhados",
            s: "No comércio, o repouso deve cair no domingo pelo menos uma vez a cada 3 semanas (Lei 10.101/2000, art. 6º)",
            cls: "warn"
        });
    }), o;
}

function vEscDom(a) {
    const e = podeEditar(), o = S.data.config.lojas || [], t = S.edLoja || (o[0] || {}).id || "", s = (S.data.escdom || []).find(a => a.id === (t || "geral")), i = ativos().filter(a => "pj" !== a.tipo && (!t || a.loja === t)).sort((a, e) => a.nome.localeCompare(e.nome)), n = Object.values(alertasJornada().reduce((a, e) => {
        const o = e.c.id + e.t;
        return a[o] = a[o] ? {
            ...e,
            n: a[o].n + 1
        } : {
            ...e,
            n: 1
        }, a;
    }, {})), r = s ? s.dias : [], d = s ? checarRodizio(r, i.map(a => a.id)) : [];
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h2 style="margin:0 0 4px">Escala de domingos e feriados</h2><p class="hint" style="margin:0">Monta o rodízio da loja garantindo pelo menos um domingo de folga a cada 3 semanas (Lei 10.101/2000) e mostra quem trabalha em cada feriado. A escala aparece para o funcionário no portal, em Minha escala.</p></div>${o.length ? `<select class="inp" id="ed-l" style="width:auto">${opts(o.map(a => [ a.id, a.nome ]), t)}</select>` : ""}${e ? '<button class="btn" id="ed-g">Gerar escala</button>' : ""}</div></section>\n    ${n.length ? `<section class="panel" style="border-color:var(--warn)"><h2 style="margin-bottom:8px">Alertas de jornada (últimos 30 dias)</h2><ul class="list">${n.slice(0, 20).map(a => `<li><span class="pill ${a.cls}">${"bad" === a.cls ? "Infração" : "Atenção"}</span><div class="t"><div><b>${esc(a.c.nome)}</b> · ${esc(a.t)}${a.n > 1 ? ` <span class="pill">${a.n} vezes</span>` : ""}</div><div>${a.n > 1 ? "Última: " : ""}${esc(a.s)}</div></div></li>`).join("")}</ul></section>` : '<section class="panel"><p class="hint" style="margin:0">Nenhum alerta de descanso nos últimos 30 dias: intervalo de 11 horas entre jornadas, folga semanal e domingos estão em dia.</p></section>'}\n    <section class="panel">${s && r.length ? `<div class="row" style="margin-bottom:8px"><h2 style="flex:1;margin:0">Escala gerada em ${fd(String(s.geradoEm || "").slice(0, 10))}</h2><span class="hint">mínimo de ${s.minimo} pessoa(s) por dia · clique para trocar</span></div>${d.length ? `<p style="color:var(--bad);margin:0 0 8px">${d.map(esc).join("<br>")}</p>` : ""}\n      <div class="tbl-wrap"><table class="ed-t"><thead><tr><th>Funcionário</th>${r.map(a => `<th class="n" title="${esc(a.nome || a.tipo)}">${a.data.slice(8)}/${a.data.slice(5, 7)}<div class="hint" style="font-weight:400">${"Feriado" === a.tipo ? "fer." : a.tipo.startsWith("Domingo e") ? "dom+fer" : "dom"}</div></th>`).join("")}<th class="n">Trab.</th></tr></thead><tbody>${i.map(a => `<tr><td><b>${esc(a.nome.split(" ").slice(0, 2).join(" "))}</b></td>${r.map((o, t) => {
        const s = (o.trab || []).includes(a.id), i = emFolga(a, o.data);
        return `<td class="n"><button class="ed-c ${s ? "on" : ""}${i ? " au" : ""}" data-ed="${t}|${a.id}" ${e ? "" : "disabled"} title="${i ? esc(i) + (s ? ": escalado(a) mesmo assim" : "") : ""}" aria-label="${esc(a.nome)} em ${fd(o.data)}: ${i ? esc(i) : s ? "trabalha" : "folga"}">${i ? s ? "!" : esc(i.slice(0, 2)) : s ? "T" : "F"}</button></td>`;
    }).join("")}<td class="n">${r.filter(e => (e.trab || []).includes(a.id)).length}</td></tr>`).join("")}\n        <tr><td class="hint">Trabalhando</td>${r.map(a => `<td class="n hint" style="color:${(a.trab || []).length < s.minimo ? "var(--bad)" : "inherit"}">${(a.trab || []).length}</td>`).join("")}<td></td></tr></tbody></table></div>\n      <div class="row end" style="margin-top:10px"><button class="btn sec" id="ed-pdf">Imprimir</button></div>` : `<p class="hint" style="margin:0">${i.length ? "Nenhuma escala gerada para esta loja ainda." : "Nenhum funcionário nesta loja."}</p>`}</section>`;
    const l = $("#ed-l", a);
    l && (l.onchange = () => {
        S.edLoja = l.value, vEscDom(a);
    });
    const c = $("#ed-g", a);
    c && (c.onclick = () => modal("Gerar escala de domingos e feriados", `<div class="grid"><div class="fld"><label for="eg-i">A partir de</label><input class="inp" type="date" id="eg-i" value="${iso(hoje())}"></div><div class="fld"><label for="eg-s">Semanas</label><select class="inp" id="eg-s">${opts([ [ 4, "4 semanas" ], [ 8, "8 semanas" ], [ 12, "12 semanas" ] ], 8)}</select></div><div class="fld"><label for="eg-m">Pessoas trabalhando por domingo ou feriado</label><input class="inp" type="number" min="1" id="eg-m" value="${Math.max(1, Math.ceil(i.length / 2))}"></div></div><p class="hint">${i.length} funcionário(s) nesta loja. Para respeitar a folga a cada 3 domingos, use no máximo ${Math.floor(2 * i.length / 3) || 1} pessoa(s) por domingo.</p>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="eg-ok">Gerar</button>',
        onMount: e => $("#eg-ok", e).onclick = () => {
            const s = Math.max(1, parseInt($("#eg-m", e).value) || 1);
            if (!i.length) return toast("Nenhum funcionário nesta loja.", !0);
            if (s > i.length) return toast("Há menos funcionários que o mínimo pedido.", !0);
            const n = domingosEFeriados(pd($("#eg-i", e).value), +$("#eg-s", e).value, t), r = gerarRodizio(i.map(a => a.id), n, s, {}, (a, e) => {
                const o = colabById(a);
                return !(!o || !emFolga(o, e));
            }), d = t || "geral", l = {
                id: d,
                loja: t,
                lojaNome: (o.find(a => a.id === t) || {}).nome || "",
                minimo: s,
                dias: r.map(a => ({
                    data: a.data,
                    tipo: a.tipo,
                    nome: a.nome,
                    trab: a.trab
                })),
                geradoEm: (new Date).toISOString(),
                por: S.user.nome
            };
            S.data.escdom = [ ...(S.data.escdom || []).filter(a => a.id !== d), l ], save("escdom"), 
            audit(`Gerou a escala de domingos e feriados (${l.lojaNome || "geral"})`), closeModal(), 
            vEscDom(a), toast(checarRodizio(l.dias, i.map(a => a.id)).length ? "Escala gerada, mas com problemas: veja em vermelho." : "Escala gerada respeitando o rodízio.");
        }
    })), $$("[data-ed]", a).forEach(e => e.onclick = () => {
        const [o, t] = e.dataset.ed.split("|"), i = s.dias[+o];
        i.trab = i.trab.includes(t) ? i.trab.filter(a => a !== t) : [ ...i.trab, t ], save("escdom"), 
        vEscDom(a);
    });
    const p = $("#ed-pdf", a);
    p && (p.onclick = () => printDoc(`Escala de domingos e feriados ${s.lojaNome || ""}`, `<h2>Escala de domingos e feriados${s.lojaNome ? " · " + esc(s.lojaNome) : ""}</h2><table style="width:100%;border-collapse:collapse;font-size:11px"><thead><tr><th style="border:1px solid #444;padding:4px">Funcionário</th>${r.map(a => `<th style="border:1px solid #444;padding:4px">${a.data.slice(8)}/${a.data.slice(5, 7)}<br>${"Feriado" === a.tipo ? "feriado" : "dom"}</th>`).join("")}</tr></thead><tbody>${i.map(a => `<tr><td style="border:1px solid #444;padding:4px">${esc(a.nome)}</td>${r.map(e => `<td style="border:1px solid #444;padding:4px;text-align:center">${(e.trab || []).includes(a.id) ? "T" : "F"}</td>`).join("")}</tr>`).join("")}</tbody></table><p style="font-size:10px">T = trabalha · F = folga. Repouso semanal coincidindo com o domingo pelo menos uma vez a cada 3 semanas (Lei 10.101/2000, art. 6º).</p>`));
}

const TIPO_ITEM = {
    uniforme: "Uniforme",
    aparelho: "Celular ou aparelho",
    cracha: "Crachá",
    chave: "Chave ou cartão de acesso",
    outro: "Outro"
}, itensPend = a => (a.itensEmpresa || []).filter(a => !a.devolvido);

function vPatri(a) {
    const e = podeEditar(), o = S.data.colab.filter(a => (a.itensEmpresa || []).length), t = S.data.colab.filter(a => "desligado" === a.status && itensPend(a).length), s = o.flatMap(a => (a.itensEmpresa || []).map(e => ({
        c: a,
        x: e
    }))).sort((a, e) => (a.x.devolvido ? 1 : 0) - (e.x.devolvido ? 1 : 0) || e.x.entrega.localeCompare(a.x.entrega));
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h2 style="margin:0 0 4px">Uniformes e aparelhos da empresa</h2><p class="hint" style="margin:0">Entregue uniformes, celulares corporativos, crachás e chaves com termo assinado no portal e controle a devolução no desligamento. Os EPIs com CA ficam em Saúde e segurança.</p></div>${e ? '<button class="btn" id="pt-n">Registrar entrega</button>' : ""}</div></section>\n    ${t.length ? `<section class="panel" style="border-color:var(--bad)"><h2 style="margin-bottom:8px">Desligados que ainda não devolveram</h2><ul class="list">${t.map(a => `<li><div class="t"><div><b>${esc(a.nome)}</b> · desligado em ${fd(a.desligamento)}</div><div>${itensPend(a).map(a => esc(a.item)).join(", ")}</div></div></li>`).join("")}</ul></section>` : ""}\n    <section class="panel">${s.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Item</th><th>Tipo</th><th>Entrega</th><th>Situação</th><th></th></tr></thead><tbody>${s.map(({c: a, x: o}) => `<tr><td><b>${esc(a.nome)}</b>${"desligado" === a.status ? ' <span class="pill">desligado</span>' : ""}</td><td>${esc(o.item)}${o.qtd > 1 ? ` (${o.qtd})` : ""}${o.serie ? `<div class="hint">${esc(o.serie)}</div>` : ""}${num(o.valor) ? `<div class="hint">valor ${brl(num(o.valor))}</div>` : ""}</td><td>${TIPO_ITEM[o.tipo] || o.tipo}</td><td>${fd(o.entrega)}</td><td>${o.devolvido ? `<span class="pill ok">Devolvido ${fd(o.devolvidoEm)}</span>${o.estado ? `<div class="hint">${esc(o.estado)}</div>` : ""}` : '<span class="pill pri">Com o funcionário</span>'}</td><td class="n">${e && !o.devolvido ? `<button class="btn ghost sm" data-pd="${a.id}|${o.id}">Devolução</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : '<p class="hint" style="margin:0">Nenhum item entregue registrado.</p>'}</section>`;
    const i = $("#pt-n", a);
    i && (i.onclick = () => {
        modal("Registrar entrega", `<div class="grid"><div class="fld full"><label for="pe-c">Funcionário</label><select class="inp" id="pe-c">${opts(ativos().sort((a, e) => a.nome.localeCompare(e.nome)).map(a => [ a.id, a.nome ]), "")}</select></div><div class="fld"><label for="pe-t">Tipo</label><select class="inp" id="pe-t">${opts(Object.entries(TIPO_ITEM), "uniforme")}</select></div><div class="fld"><label for="pe-q">Quantidade</label><input class="inp" type="number" min="1" id="pe-q" value="1"></div>\n        <div class="fld full"><label for="pe-i">Item</label><input class="inp" id="pe-i" placeholder="Ex.: camiseta polo M / Samsung A15 corporativo"></div><div class="fld"><label for="pe-s">IMEI, série ou patrimônio</label><input class="inp" id="pe-s"></div><div class="fld"><label for="pe-v">Valor estimado (R$)</label><input class="inp" id="pe-v" inputmode="decimal"></div><div class="fld"><label for="pe-d">Entrega</label><input class="inp" type="date" id="pe-d" value="${iso(hoje())}"></div></div>\n      <label class="check-row"><input type="checkbox" id="pe-tm" checked> <span>Enviar o termo para assinatura no portal</span></label>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pe-ok">Registrar</button>',
            onMount: e => $("#pe-ok", e).onclick = () => {
                const o = colabById($("#pe-c", e).value), t = $("#pe-i", e).value.trim();
                if (!o || !t) return toast("Informe funcionário e item.", !0);
                const s = {
                    id: uid(),
                    tipo: $("#pe-t", e).value,
                    item: t.slice(0, 120),
                    qtd: Math.max(1, parseInt($("#pe-q", e).value) || 1),
                    serie: $("#pe-s", e).value.trim().slice(0, 60),
                    valor: num($("#pe-v", e).value),
                    entrega: $("#pe-d", e).value || iso(hoje()),
                    devolvido: !1
                };
                if ($("#pe-tm", e).checked && o.portal && o.portal.ativo) {
                    const a = S.data.config.empresa || {}, e = `${s.qtd > 1 ? s.qtd + " x " : ""}${s.item}${s.serie ? ` (${s.serie})` : ""}`;
                    s.termoId = enviarDoc(o, `Termo de entrega: ${s.item}`, "aparelho" === s.tipo ? MODELOS.equipamento.f(o, a, {
                        itens: e,
                        valor: s.valor
                    }) : MODELOS.epi.f(o, a, {
                        itens: e
                    }), "documento", !0);
                }
                o.itensEmpresa = [ ...o.itensEmpresa || [], s ], save("colab"), audit(`Entregou ${s.item} para ${o.nome}`), 
                closeModal(), vPatri(a);
            }
        });
    }), $$("[data-pd]", a).forEach(e => e.onclick = () => {
        const [o, t] = e.dataset.pd.split("|"), s = colabById(o), i = s.itensEmpresa.find(a => a.id === t);
        modal(`Devolução · ${esc(i.item)}`, `<div class="grid"><div class="fld"><label for="pv-d">Data</label><input class="inp" type="date" id="pv-d" value="${iso(hoje())}"></div><div class="fld"><label for="pv-e">Estado</label><select class="inp" id="pv-e">${opts([ "Em bom estado", "Com desgaste natural", "Danificado", "Não devolvido (extraviado)" ].map(a => [ a, a ]), "Em bom estado")}</select></div></div>`, {
            size: "sm",
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pv-ok">Registrar devolução</button>',
            onMount: e => $("#pv-ok", e).onclick = () => {
                i.devolvido = !0, i.devolvidoEm = $("#pv-d", e).value, i.estado = $("#pv-e", e).value, 
                save("colab"), audit(`Registrou a devolução de ${i.item} (${s.nome})`), closeModal(), 
                vPatri(a);
            }
        });
    });
}

const EV_PADRAO = {
    101: "Salário",
    "010": "Adicionais e comissões",
    "020": "Adicionais fixos",
    "050": "Horas extras 50%",
    "051": "Horas extras 100%",
    "052": "Adicional noturno",
    "053": "DSR sobre horas extras",
    650: "Salário-família",
    201: "Faltas",
    202: "DSR sobre faltas",
    203: "Atrasos",
    204: "Afastamento (INSS)",
    973: "INSS",
    987: "IRRF",
    310: "Pensão alimentícia",
    320: "Benefícios",
    330: "Contribuição assistencial",
    390: "Outros descontos e adiantamentos",
    391: "Compra na empresa",
    392: "Crédito do Trabalhador",
    393: "Diferença de caixa"
};

function linhasExport(a) {
    const e = S.data.folhas.find(e => !e.tipo && e.comp === a);
    if (!e) return null;
    e.fechada || atualizarExtrasFolha(e);
    const o = S.data.config.mapaContabil || {}, t = [];
    return e.itens.forEach(a => {
        const e = colabById(a.colabId) || {
            nome: a.nome
        };
        linhasHolerite(a, folhaItem(a)).forEach(([a, s, i, n, r]) => {
            const d = String(a).replace(/\D/g, "").padStart(3, "0").slice(0, 3);
            t.push({
                cpf: String(e.cpf || "").replace(/\D/g, ""),
                matricula: e.matricula || "",
                nome: e.nome,
                evento: o[d] || d,
                nossoCodigo: d,
                descricao: s,
                referencia: i || "",
                tipo: n ? "P" : "D",
                valor: r2(n || r)
            });
        });
    }), t;
}

function vExpCont(a) {
    const e = [ ...new Set(S.data.folhas.filter(a => !a.tipo).map(a => a.comp)) ].sort().reverse(), o = S.ecComp || e[0] || compPadrao(), t = S.data.config.mapaContabil || {}, s = linhasExport(o), i = S.data.config.expFmt || {
        sep: ";",
        dec: ","
    };
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h2 style="margin:0 0 4px">Exportar para a contabilidade</h2><p class="hint" style="margin:0">Gera o arquivo da folha com um evento por linha (CPF, matrícula, código do evento, referência e valor). Cada sistema contábil (Domínio, Alterdata, Questor e outros) tem os próprios códigos: peça a tabela ao seu contador e preencha uma vez aqui.</p></div>${e.length ? `<select class="inp" id="ec-c" style="width:auto">${opts(e.map(a => [ a, mesNome(a) ]), o)}</select>` : ""}</div></section>\n    ${s ? `<section class="panel"><div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><b style="flex:1">${s.length} lançamentos de ${new Set(s.map(a => a.cpf + a.nome)).size} funcionário(s)</b><label class="hint">Separador <select class="inp" id="ec-s" style="width:auto">${opts([ [ ";", "ponto e vírgula" ], [ ",", "vírgula" ], [ "\t", "tabulação" ] ], i.sep)}</select></label><label class="hint">Decimal <select class="inp" id="ec-d" style="width:auto">${opts([ [ ",", "vírgula" ], [ ".", "ponto" ] ], i.dec)}</select></label><button class="btn" id="ec-b">Baixar arquivo</button></div>\n      <div class="tbl-wrap" style="max-height:340px;overflow:auto"><table><thead><tr><th>Funcionário</th><th>Evento</th><th>Descrição</th><th class="n">Ref.</th><th class="n">Valor</th></tr></thead><tbody>${s.slice(0, 200).map(a => `<tr><td>${esc(a.nome)}</td><td><code>${esc(a.evento)}</code></td><td>${esc(a.descricao)}</td><td class="n">${esc(a.referencia)}</td><td class="n" style="color:${"D" === a.tipo ? "var(--bad)" : "inherit"}">${"D" === a.tipo ? "−" : ""}${brl(a.valor)}</td></tr>`).join("")}</tbody></table></div></section>` : '<div class="panel empty"><b>Nenhuma folha gerada</b>Gere a folha do mês em Holerite para exportar.</div>'}\n    <section class="panel"><h2 style="margin-bottom:6px">Códigos do sistema do contador</h2><p class="hint" style="margin-top:0">Deixe em branco para usar o código do NEXUM.</p><div class="grid">${Object.entries(EV_PADRAO).map(([a, e]) => `<div class="fld"><label for="ev-${a}">${a} · ${e}</label><input class="inp" id="ev-${a}" data-ev="${a}" value="${esc(t[a] || "")}" placeholder="${a}"></div>`).join("")}</div><div class="row end"><button class="btn sec" id="ec-m">Salvar códigos</button></div></section>`;
    const n = $("#ec-c", a);
    n && (n.onchange = () => {
        S.ecComp = n.value, vExpCont(a);
    }), $("#ec-m", a).onclick = () => {
        const e = {};
        $$("[data-ev]", a).forEach(a => {
            a.value.trim() && (e[a.dataset.ev] = a.value.trim().slice(0, 20));
        }), S.data.config.mapaContabil = e, save("config"), audit("Atualizou os códigos de eventos da contabilidade"), 
        toast("Códigos salvos."), vExpCont(a);
    };
    const r = $("#ec-b", a);
    r && (r.onclick = () => {
        const e = $("#ec-s", a).value, t = $("#ec-d", a).value;
        S.data.config.expFmt = {
            sep: e,
            dec: t
        }, save("config");
        const i = a => {
            const o = String(a ?? "");
            return o.includes(e) || o.includes('"') ? `"${o.replace(/"/g, '""')}"` : o;
        }, n = [ "competencia", "cpf", "matricula", "nome", "evento", "descricao", "referencia", "tipo", "valor" ].join(e) + "\r\n" + s.map(a => {
            return [ o, a.cpf, a.matricula, a.nome, a.evento, a.descricao, a.referencia, a.tipo, (s = a.valor, 
            s.toFixed(2).replace(".", t)) ].map(i).join(e);
            var s;
        }).join("\r\n"), r = document.createElement("a");
        r.href = URL.createObjectURL(new Blob([ "\ufeff" + n ], {
            type: "text/csv;charset=utf-8"
        })), r.download = `folha_${o}_${S.tenant.id}.csv`, r.click(), setTimeout(() => URL.revokeObjectURL(r.href), 2e3), 
        audit(`Exportou a folha de ${mesNome(o)} para a contabilidade`);
    });
}

function rankingDe(a) {
    const e = S.data.config.lojas || [];
    return S.data.comissoes.filter(e => e.comp === a && num(e.vendas) > 0).map(a => {
        const o = colabById(a.colabId) || {}, t = S.data.metas.find(e => e.colabId === a.colabId && /r\$|reais|venda/i.test((e.unidade || "") + " " + (e.titulo || "")) && num(e.alvo) > 0), s = String(o.nome || "").split(" ").filter(Boolean), i = s.length > 1 ? `${s[0]} ${s[s.length - 1][0]}.` : s[0] || "";
        return {
            colabId: a.colabId,
            nome: i,
            loja: o.loja || "",
            lojaNome: (n = o.loja, (e.find(a => a.id === n) || {}).nome || "Sem loja"),
            vendas: r2(num(a.vendas)),
            pct: t ? Math.round(num(a.vendas) / num(t.alvo) * 100) : null
        };
        var n;
    }).sort((a, e) => e.vendas - a.vendas);
}

function vRanking(a) {
    const e = podeEditar(), o = [ ...new Set(S.data.comissoes.map(a => a.comp)) ].sort().reverse(), t = S.rkComp || o[0] || iso(hoje()).slice(0, 7), s = rankingDe(t), i = (S.data.ranking || []).find(a => a.id === t);
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h2 style="margin:0 0 4px">Ranking de vendas</h2><p class="hint" style="margin:0">Usa as vendas lançadas em Comissões. Publique para a equipe ver no portal: você escolhe se mostra os valores ou só a posição e o % da meta.</p></div>${o.length ? `<select class="inp" id="rk-c" style="width:auto">${opts(o.map(a => [ a, mesNome(a) ]), t)}</select>` : ""}${e && s.length ? `<button class="btn" id="rk-p">${i ? "Atualizar no portal" : "Publicar no portal"}</button>` : ""}</div>${i ? `<p class="hint" style="margin:8px 0 0">Publicado em ${fd(String(i.publicadoEm).slice(0, 10))}${i.valores ? ", com valores" : ", sem valores"}. <button class="btn ghost sm" id="rk-x">Tirar do portal</button></p>` : ""}</section>\n    <section class="panel">${s.length ? `<ol class="rk-l">${s.map((a, e) => `<li><span class="rk-p ${e < 3 ? "top" : ""}">${e + 1}º</span><span style="flex:1"><b>${esc(a.nome)}</b><span class="hint" style="display:block">${esc(a.lojaNome)}</span></span>${null != a.pct ? `<span class="pill ${a.pct >= 100 ? "ok" : a.pct >= 80 ? "warn" : ""}">${a.pct}% da meta</span>` : ""}<b style="min-width:110px;text-align:right">${brl(a.vendas)}</b></li>`).join("")}</ol>` : '<p class="hint" style="margin:0">Nenhuma venda lançada em Comissões neste mês.</p>'}</section>`;
    const n = $("#rk-c", a);
    n && (n.onchange = () => {
        S.rkComp = n.value, vRanking(a);
    });
    const r = $("#rk-p", a);
    r && (r.onclick = () => modal("Publicar ranking no portal", '<label class="check-row"><input type="checkbox" id="rp-v"> <span>Mostrar o valor vendido de cada pessoa (sem marcar, o portal mostra só a posição e o % da meta)</span></label>', {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="rp-ok">Publicar</button>',
        onMount: e => $("#rp-ok", e).onclick = () => {
            const o = $("#rp-v", e).checked;
            S.data.ranking = [ ...(S.data.ranking || []).filter(a => a.id !== t), {
                id: t,
                comp: t,
                valores: o,
                itens: s.map(a => ({
                    colabId: a.colabId,
                    nome: a.nome,
                    lojaNome: a.lojaNome,
                    pct: a.pct,
                    ...o ? {
                        vendas: a.vendas
                    } : {}
                })),
                publicadoEm: (new Date).toISOString(),
                por: S.user.nome
            } ], save("ranking"), audit(`Publicou o ranking de vendas de ${mesNome(t)}`), closeModal(), 
            vRanking(a), toast("Ranking publicado no portal.");
        }
    }));
    const d = $("#rk-x", a);
    d && (d.onclick = () => {
        S.data.ranking = S.data.ranking.filter(a => a.id !== t), save("ranking"), vRanking(a);
    });
}

function vElogios(a) {
    const e = (S.data.elogios || []).slice().sort((a, e) => (e.em || "").localeCompare(a.em || "")), o = new Date(Date.now() - 2592e6).toISOString(), t = {};
    e.filter(a => !a.oculto && a.em >= o).forEach(a => {
        t[a.para] = (t[a.para] || 0) + 1;
    }), a.innerHTML = `<section class="panel"><h2 style="margin:0 0 4px">Mural de reconhecimento</h2><p class="hint" style="margin:0">No portal, os funcionários elogiam os colegas. Você pode ocultar mensagens inadequadas e usar o mural nas avaliações e premiações.</p></section>\n    ${Object.keys(t).length ? `<section class="panel"><h2 style="margin-bottom:8px">Mais reconhecidos (30 dias)</h2><p style="margin:0">${Object.entries(t).sort((a, e) => e[1] - a[1]).slice(0, 8).map(([a, e]) => `${esc(nomeC(a))} <span class="pill pri">${e}</span>`).join(" · ")}</p></section>` : ""}\n    <section class="panel">${e.length ? `<ul class="list">${e.map(a => `<li style="${a.oculto ? "opacity:.5" : ""}"><span style="font-size:22px">${esc(a.selo || "👏")}</span><div class="t"><div><b>${esc(a.deNome)}</b> para <b>${esc(a.paraNome)}</b>${a.oculto ? ' <span class="pill">oculto</span>' : ""}</div><div>${esc(a.texto)} · ${fd(String(a.em).slice(0, 10))}</div></div>${podeEditar() ? `<button class="btn ghost sm" data-eo="${a.id}">${a.oculto ? "Mostrar" : "Ocultar"}</button>` : ""}</li>`).join("")}</ul>` : '<p class="hint" style="margin:0">Nenhum elogio ainda.</p>'}</section>`, 
    $$("[data-eo]", a).forEach(e => e.onclick = () => {
        const o = S.data.elogios.find(a => a.id === e.dataset.eo);
        o.oculto = !o.oculto, save("elogios"), audit((o.oculto ? "Ocultou" : "Mostrou") + " um elogio no mural"), 
        vElogios(a);
    });
}

function vClube(a) {
    const e = podeEditar(), o = S.data.config.clube || [];
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h2 style="margin:0 0 4px">Clube de descontos</h2><p class="hint" style="margin:0">Parceiros da cidade que dão desconto para a sua equipe. Aparece no portal, em Clube de descontos, com o cupom e o contato.</p></div>${e ? '<button class="btn" id="cb-n">Novo parceiro</button>' : ""}</div></section>\n    <section class="panel">${o.length ? `<div class="cb-g">${o.map(a => `<div class="cb-c"><div class="row"><b style="flex:1">${esc(a.nome)}</b><span class="pill ok">${esc(a.desconto)}</span></div><div class="hint">${esc(a.categoria || "")}${a.endereco ? " · " + esc(a.endereco) : ""}</div>${a.como ? `<p style="margin:6px 0 0">${esc(a.como)}</p>` : ""}${a.cupom ? `<p style="margin:6px 0 0">Cupom: <code>${esc(a.cupom)}</code></p>` : ""}${e ? `<div class="row end" style="margin-top:8px"><button class="btn ghost sm" data-cbx="${a.id}">Excluir</button></div>` : ""}</div>`).join("")}</div>` : '<p class="hint" style="margin:0">Nenhum parceiro ainda. Comece por academias, farmácias, restaurantes e escolas perto das lojas.</p>'}</section>`;
    const t = $("#cb-n", a);
    t && (t.onclick = () => modal("Novo parceiro", `<div class="grid"><div class="fld"><label for="cn-n">Parceiro</label><input class="inp" id="cn-n"></div><div class="fld"><label for="cn-d">Desconto</label><input class="inp" id="cn-d" placeholder="Ex.: 15% ou R$ 20"></div><div class="fld"><label for="cn-c">Categoria</label><input class="inp" id="cn-c" list="cn-l" placeholder="Academia"><datalist id="cn-l">${[ "Academia", "Farmácia", "Restaurante", "Educação", "Saúde", "Beleza", "Serviços", "Lazer" ].map(a => `<option value="${a}">`).join("")}</datalist></div><div class="fld"><label for="cn-e">Endereço ou site</label><input class="inp" id="cn-e"></div><div class="fld"><label for="cn-u">Cupom (opcional)</label><input class="inp" id="cn-u"></div><div class="fld"><label for="cn-w">WhatsApp do parceiro (opcional)</label><input class="inp" id="cn-w"></div><div class="fld full"><label for="cn-h">Como usar</label><input class="inp" id="cn-h" placeholder="Mostre a carteirinha digital do portal no caixa"></div></div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cn-ok">Salvar</button>',
        onMount: e => $("#cn-ok", e).onclick = () => {
            const t = $("#cn-n", e).value.trim(), s = $("#cn-d", e).value.trim();
            if (!t || !s) return toast("Informe o parceiro e o desconto.", !0);
            S.data.config.clube = [ ...o, {
                id: uid(),
                nome: t.slice(0, 80),
                desconto: s.slice(0, 40),
                categoria: $("#cn-c", e).value.trim().slice(0, 40),
                endereco: $("#cn-e", e).value.trim().slice(0, 160),
                cupom: $("#cn-u", e).value.trim().slice(0, 40),
                whatsapp: $("#cn-w", e).value.replace(/\D/g, "").slice(0, 13),
                como: $("#cn-h", e).value.trim().slice(0, 200)
            } ], save("config"), audit(`Cadastrou o parceiro ${t} no clube de descontos`), closeModal(), 
            vClube(a);
        }
    })), $$("[data-cbx]", a).forEach(e => e.onclick = () => confirmar("Excluir este parceiro?", () => {
        S.data.config.clube = o.filter(a => a.id !== e.dataset.cbx), save("config"), vClube(a);
    }, "Excluir", !0));
}
