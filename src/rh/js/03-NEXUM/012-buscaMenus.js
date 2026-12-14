function buscaMenus() {
    const a = $$(".side .nav button[data-v]").map(a => [ a.dataset.v, a.textContent.trim() ]).filter(a => a[1]);
    modal("Ir para…", '<input class="inp" id="bm-q" placeholder="Digite: férias, folha, vagas, comissões…" autocomplete="off"><ul class="list" id="bm-l" style="margin-top:8px;max-height:52vh;overflow:auto"></ul>', {
        onMount: e => {
            const o = $("#bm-q", e), t = a => a.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
            let s = 0, i = [];
            const n = () => {
                const n = t(o.value).split(/\s+/).filter(Boolean);
                i = a.filter(a => n.every(e => t(a[1]).includes(e))), s = Math.min(s, Math.max(0, i.length - 1)), 
                $("#bm-l", e).innerHTML = i.map((a, e) => `<li class="link" data-g="${a[0]}" style="${e === s ? "background:var(--pri-s)" : ""}"><div class="t"><div>${esc(a[1])}</div></div></li>`).join("") || '<li><div class="t"><div>Nada encontrado</div></div></li>', 
                $$("[data-g]", e).forEach(a => a.onclick = () => {
                    closeModal(), go(a.dataset.g);
                });
            };
            o.oninput = () => {
                s = 0, n();
            }, o.onkeydown = a => {
                "ArrowDown" === a.key ? (s = Math.min(i.length - 1, s + 1), n(), a.preventDefault()) : "ArrowUp" === a.key ? (s = Math.max(0, s - 1), 
                n(), a.preventDefault()) : "Enter" === a.key && i[s] && (closeModal(), go(i[s][0]));
            }, n(), setTimeout(() => o.focus(), 30);
        }
    });
}

function alertasNovos() {
    const a = [], e = can("admin", "rh");
    try {
        alertasINSS().forEach(e => a.push({
            p: -1,
            t: `Encaminhar ${e.c.nome} ao INSS`,
            s: `${e.tot} dias de atestado em 60 dias; o INSS paga a partir de ${fd(e.d16)}`,
            cls: "bad",
            v: "afast"
        }));
    } catch (a) {}
    try {
        itensVencimento().filter(a => a.d <= 7 && !/^Férias|^Experiência|^Fim da experiência/.test(a.tipo)).forEach(e => a.push({
            p: e.d,
            t: `${e.tipo}: ${e.c.nome}`,
            s: e.d < 0 ? `venceu em ${fd(e.data)}` : `vence em ${fd(e.data)}`,
            cls: e.d < 0 ? "bad" : "warn",
            v: "venc"
        }));
    } catch (a) {}
    if (e) {
        const e = (S.data.denuncias || []).filter(a => "recebida" === a.status || relatoNaoLido(a)).length;
        e && a.push({
            p: -2,
            t: `${e} conversa(s) com mensagem nova no canal de ética`,
            s: "Trate com sigilo e registre as providências",
            cls: "bad",
            v: "etica"
        });
    }
    (S.pedSenha || []).length && can("admin", "rh") && a.push({
        p: -1,
        t: `${S.pedSenha.length} pedido(s) de nova senha do portal`,
        s: "O funcionário criou a senha; aprove em Portal do Colaborador",
        cls: "warn",
        v: "portal"
    }), (S.data.propostas || []).filter(a => "enviada" !== a.status && S.data.admis.some(e => e.propostaId === a.id && "concluida" !== e.status)).forEach(e => {
        const o = (S.data.admdocs || []).filter(a => a.token === e.id).length;
        a.push({
            p: 0,
            t: `${e.nome} ${"aceita" === e.status ? "aceitou" : "recusou"} a proposta`,
            s: "aceita" === e.status ? `${o} documento(s) enviado(s) pelo link` : e.recusaMotivo || "Sem motivo informado",
            cls: "aceita" === e.status ? "mut" : "warn",
            v: "adm"
        });
    });
    const o = iso(hoje()).slice(0, 7);
    [ iso(addM(hoje(), -1)).slice(0, 7), o ].forEach(e => {
        const o = S.data.comissoes.filter(a => a.comp === e && !a.lancado && num(a.comissao) > 0).length, t = S.data.folhas.find(a => !a.tipo && a.comp === e);
        o && t && !t.fechada && a.push({
            p: 1,
            t: `Comissões de ${mesNome(e)} não lançadas na folha`,
            s: `${o} vendedor(es)`,
            cls: "warn",
            v: "comis"
        });
    });
    S.data.cands.filter(a => "triagem" === a.etapa && a.criado && diffD(pd(a.criado), hoje()) <= 7).length;
    try {
        const e = faltasCobertura(7);
        e.length && a.push({
            p: 0,
            t: "Loja com equipe abaixo do mínimo",
            s: e.slice(0, 3).map(a => `${a.l.nome} em ${a.d.toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "2-digit"
            })} (${a.n}/${a.min})`).join(", "),
            cls: "warn",
            v: "loja"
        });
    } catch (a) {}
    const t = abaixoPiso();
    t.length && a.push({
        p: -1,
        t: `${t.length} salário(s) abaixo do piso da convenção`,
        s: t.slice(0, 3).map(a => a.nome.split(" ")[0]).join(", "),
        cls: "bad",
        v: "conv"
    });
    const s = conv();
    s.dataBase && hoje().getMonth() + 1 === s.dataBase && !(s.reajustes || []).some(a => a.ano === hoje().getFullYear()) && a.push({
        p: 1,
        t: "Mês da data-base da convenção",
        s: "Confira o reajuste da nova convenção e aplique em lote",
        cls: "warn",
        v: "conv"
    });
    const i = iso(addM(hoje(), -1)).slice(0, 7);
    return hoje().getDate() <= 10 && !(S.data.config.resumos || {})[i] && S.data.colab.length && a.push({
        p: 4,
        t: `Resumo de ${mesNome(i)} pronto`,
        s: "Veja e envie ao dono pelo WhatsApp",
        cls: "mut",
        v: "relat"
    }), a;
}

document.addEventListener("keydown", a => {
    (a.ctrlKey || a.metaKey) && "k" === a.key.toLowerCase() && S.user && (a.preventDefault(), 
    buscaMenus());
});

const CSS_DOC_PRO = "<style>.dp{font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#111}.dp table{width:100%;border-collapse:collapse}.dp td,.dp th{border:1px solid #444;padding:4px 6px;vertical-align:top;text-align:left}.dp th{background:#E9ECF2;font-size:10px;text-transform:uppercase;letter-spacing:.03em}\n.dp .cab td{border:0;padding:0}.dp .tit{font-size:14px;font-weight:700;text-align:center;letter-spacing:.04em}.dp .n{text-align:right;white-space:nowrap}.dp .q{background:#0B1E4A;color:#fff;border-radius:3px;font-weight:700;font-size:10.5px;letter-spacing:.05em;padding:4px 6px;margin-top:8px}\n.dp .lb{display:block;font-size:8.5px;color:#555;text-transform:uppercase}.dp .vl{font-size:11.5px;font-weight:600}.dp .tot td{font-weight:700;background:#F4F6FA}.dp .liq{font-size:14px;font-weight:800}.dp .ass{display:flex;gap:40px;margin-top:34px}.dp .ass div{flex:1;border-top:1px solid #111;text-align:center;padding-top:4px;font-size:10.5px}.dp .min{font-size:9.5px;color:#444;margin-top:8px}</style>", celP = (a, e, o = 1) => `<td colspan="${o}"><span class="lb">${a}</span><span class="vl">${null == e || "" === e ? "&nbsp;" : e}</span></td>`, brlP = a => (+a || 0).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

function linhasHolerite(a, e) {
    const o = a.ponto || {}, t = [], s = (a, e, o, s) => +s ? t.push([ a, e, o, +s, 0 ]) : 0, i = (a, e, o, s) => +s ? t.push([ a, e, o, 0, +s ]) : 0;
    return s("101", "Salário", 30 - (num((a.ponto || {}).faltasN) || 0) + " d", a.sal), 
    s("010", "Adicionais e comissões", "", a.adic), (a.adicDet || []).forEach((a, e) => s(String(20 + e).padStart(3, "0"), a[0] || a.t || "Adicional", "", a[1] ?? a.v)), 
    (a.adicDet || []).length || s("020", "Adicionais fixos", "", a.adicFix), s("050", "Horas extras 50%", o.he50h ? String(o.he50h).replace(".", ",") : "", o.he50), 
    s("051", "Horas extras 100%", o.he100h ? String(o.he100h).replace(".", ",") : "", o.he100), 
    s("052", "Adicional noturno", "", o.not), s("053", "DSR sobre horas extras e adicionais", "", o.dsr), 
    s("650", "Salário-família", "", a.salFam), i("201", "Faltas", o.faltasN ? String(o.faltasN) : "", o.faltas), 
    i("202", "DSR sobre faltas", "", o.dsrFalta), i("203", "Atrasos", "", o.atraso), 
    i("204", "Dias de afastamento (INSS)", "", a.afastV), i("973", "INSS", e.base ? (e.inss / e.base * 100).toFixed(2).replace(".", ",") + "%" : "", e.inss), 
    i("987", "IRRF s/ salário", (() => {
        const o = T(), t = Math.max(0, e.base - num(a.pensao) - Math.max(e.inss + (a.dep || 0) * o.dep, o.simplificado)), s = o.irrf.find(a => t <= a[0]);
        return e.irrf && s ? (100 * s[1]).toFixed(2).replace(".", ",") + "%" : "";
    })(), e.irrf), i("310", "Pensão alimentícia", "", a.pensao), i("320", "Benefícios (VR, VA, plano de saúde)", "", a.benDesc), 
    i("330", "Contribuição assistencial", "", a.contrib), i("390", "Outros descontos e adiantamentos", "", a.desc), 
    (a.descDet || []).forEach(a => i(a.c, a.t, a.ref || "", a.v)), t;
}

function holeriteProf(a, e, o, t, s, i = {}) {
    const n = linhasHolerite(t, s), r = r2(n.reduce((a, e) => a + e[3], 0)), d = r2(n.reduce((a, e) => a + e[4], 0)), [l, c] = o.split("-"), p = `${new Date(+l, +c - 1, 1).toLocaleDateString("pt-BR", {
        month: "long"
    })}/${l}`, m = T(), u = Math.max(0, r2(s.base - num(t.pensao) - Math.max(s.inss + (t.dep || 0) * m.dep, m.simplificado))), v = Math.max(1, m.irrf.findIndex(a => u <= a[0]) + 1), b = a => a ? brlP(a) : "", f = esc(a.matricula || String(a.id || "").replace(/\D/g, "").slice(-4) || String(a.id || "").slice(-4).toUpperCase()), h = Math.max(0, 14 - n.length);
    return `<style>.rp-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}.rp{font-family:Arial,Helvetica,sans-serif;color:#111;border:1px dashed #999;padding:8px;margin:0 auto 14px;max-width:920px;min-width:760px;page-break-inside:avoid}@media print{.rp{min-width:0}}\n.rp .fr{display:flex;gap:8px;align-items:stretch}.rp .main{flex:1;min-width:0}.rp table{width:100%;border-collapse:collapse}\n.rp .mono{font-family:"Courier New",Courier,monospace}.rp .lb{font-size:9px;color:#555}.rp .bx{border:1px solid #333}\n.rp .cab td{padding:3px 6px;vertical-align:top}.rp .tit{font-size:15px;font-weight:700;color:#555;text-align:right;white-space:nowrap}\n.rp .mesref{display:inline-block;border-bottom:1px solid #333;padding:0 14px;font-size:12.5px}\n.rp .id td{padding:1px 6px;font-size:12px}.rp .id .lb{display:block}\n.rp .it{margin-top:4px}.rp .it th{font-size:9.5px;font-weight:400;color:#444;border:1px solid #333;padding:2px 5px;text-align:center}\n.rp .it td{border-top:0!important;border-bottom:0!important;border-left:1px solid #333;border-right:1px solid #333;padding:0 6px;font-family:"Courier New",Courier,monospace;font-size:12px;line-height:16px;white-space:nowrap}\n.rp .it td.n{text-align:right}.rp .it td.ds{white-space:normal}.rp .it tbody tr:first-child td{padding-top:4px}.rp .it tbody tr:last-child td{border-bottom:1px solid #333!important;padding-bottom:6px}\n.rp .tt td{padding:2px 6px;vertical-align:top}.rp .tt .lb{display:block;text-align:center}.rp .tt .vl{font-family:"Courier New",Courier,monospace;font-size:13px;font-weight:700;text-align:center;display:block}\n.rp .liq{display:flex;align-items:center;gap:8px;font-size:9.5px;color:#444}.rp .seta{font-size:22px;line-height:1;color:#333}\n.rp .rod td{border:1px solid #333;text-align:center;padding:2px 4px}.rp .rod .lb{display:block}.rp .rod .mono{font-size:12px;font-weight:700}\n.rp .lat{width:64px;border:1px solid #333;display:flex}.rp .lat>div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:8px 0}.rp .lat>div+div{border-left:1px solid #ccc}\n.rp .vt{writing-mode:vertical-rl;transform:rotate(180deg);font-size:8.5px;letter-spacing:.03em;text-transform:uppercase;color:#333;white-space:nowrap}.rp .linha{width:1px;background:#333;flex:1;margin:6px 0;max-height:160px}</style>\n<div class="rp-wrap"><div class="rp"><div class="fr"><div class="main">\n<table class="bx cab"><tr><td class="mono" style="font-size:12.5px">${esc(e.nome || "")}<br>CNPJ:&nbsp;&nbsp;&nbsp;${esc(e.cnpj || "—")}</td><td class="tit">Recibo de Pagamento de Salário<br><span class="mesref mono" style="color:#111;font-weight:400">${esc(p)}</span></td></tr></table>\n<table class="bx id" style="margin-top:4px"><tr><td style="width:62px"><span class="lb">Código</span><span class="mono">${f}</span></td><td><span class="lb">Nome do Funcionário</span><span class="mono">${esc(String(a.nome || "").toUpperCase())}</span></td>\n<td style="width:44%"><span class="lb">CBO${a.cbo ? ` ${esc(a.cbo)}` : ""}&nbsp;&nbsp; Emp.&nbsp; Local&nbsp; Depto.&nbsp; Setor&nbsp; Seção&nbsp; Fl.</span><span class="mono">${esc(String(a.cargo || "").toUpperCase())}${a.depto || a.departamento ? ` · ${esc(String(a.depto || a.departamento).toUpperCase())}` : ""}</span></td></tr></table>\n<table class="it"><thead><tr><th style="width:48px">Cód.</th><th>Descrição</th><th style="width:84px">Referência</th><th style="width:104px">Vencimentos</th><th style="width:104px">Descontos</th></tr></thead><tbody>\n${n.map(a => `<tr><td>${a[0]}</td><td class="ds">${esc(String(a[1]).toUpperCase())}</td><td class="n">${esc(a[2] || "")}</td><td class="n">${b(a[3])}</td><td class="n">${b(a[4])}</td></tr>`).join("")}\n${h ? `<tr><td style="height:${16 * h}px"></td><td></td><td></td><td></td><td></td></tr>` : ""}</tbody></table>\n<table class="tt"><tr><td class="bx" rowspan="2" style="width:56%;font-size:10.5px;color:#444">${i.pago ? `Pagamento registrado em ${fdP(i.pago)}.` : ""}${i.obs ? `<br>${esc(i.obs)}` : ""}</td>\n<td class="bx"><span class="lb">Total de Vencimentos</span><span class="vl">${brlP(r)}</span></td><td class="bx"><span class="lb">Total de Descontos</span><span class="vl">${brlP(d)}</span></td></tr>\n<tr><td colspan="2" class="bx"><div class="liq"><span>Valor Líquido</span><span class="seta" aria-hidden="true">⇨</span><span class="vl" style="flex:1;border:1px solid #333;padding:2px 6px">${brlP(r2(r - d))}</span></div></td></tr></table>\n<table class="rod" style="margin-top:4px"><tr><td><span class="lb">Salário Base</span><span class="mono">${brlP(t.sal)}</span></td><td><span class="lb">Sal. Contr. INSS</span><span class="mono">${brlP(s.base)}</span></td><td><span class="lb">Base Cálc. FGTS</span><span class="mono">${brlP(s.base)}</span></td>\n<td><span class="lb">FGTS do Mês</span><span class="mono">${brlP(s.fgts)}</span></td><td><span class="lb">Base Cálc. IRRF</span><span class="mono">${brlP(u)}</span></td><td><span class="lb">Faixa IRRF</span><span class="mono">${String(v).padStart(2, "0")}</span></td></tr></table>\n</div><div class="lat" aria-label="Declaração de recebimento"><div><span class="vt">Declaro ter recebido a importância líquida discriminada neste recibo</span><span class="vt">____/____/______&nbsp;&nbsp;Data</span></div><div><span class="linha"></span><span class="vt">Assinatura do funcionário</span></div></div></div></div></div>${i.assinatura || ""}`;
}

const fdP = a => a ? new Date(String(a).length > 10 ? a : a + "T12:00").toLocaleDateString("pt-BR") : "", COD_AFAST = {
    sjc: [ "02", "Rescisão sem justa causa por iniciativa do empregador" ],
    pd: [ "07", "Rescisão por iniciativa do empregado" ],
    jc: [ "01", "Rescisão com justa causa por iniciativa do empregador" ],
    acordo: [ "33", "Rescisão por acordo entre as partes (art. 484-A)" ],
    fimexp: [ "06", "Término do contrato a termo (experiência)" ],
    antexp_emp: [ "03", "Rescisão antecipada do contrato a termo pelo empregador (art. 479)" ],
    antexp_col: [ "04", "Rescisão antecipada do contrato a termo pelo empregado (art. 480)" ]
};

function trctProf(a, e, o, t, s = {}) {
    const i = COD_AFAST[o.motivo] || [ "", "" ], n = t.prov || [], r = t.desc || [], d = Math.max(n.length, r.length, 8);
    return `${CSS_DOC_PRO}<style>${CSS_NXD}</style><div class="dp" style="max-width:780px;margin:0 auto">${nxBanda("Termo de Rescisão do Contrato de Trabalho", "Anexo I da Portaria MTE nº 1.621/2010 · motivo conforme a Tabela 19 do eSocial", [ `Trabalhador <b>${esc(a.nome)}</b>`, `Afastamento <b>${fdP(o.dem)}</b>`, `Emitido em <b>${(new Date).toLocaleDateString("pt-BR")}</b>` ])}<div style="height:4px"></div>\n    <div class="q">IDENTIFICAÇÃO DO EMPREGADOR</div><table><tr>${celP("01 CNPJ/CEI", esc(e.cnpj || ""))}${celP("02 Razão social / nome", esc(e.nome || ""), 3)}</tr><tr>${celP("03 Endereço", esc(e.endereco || ""), 2)}${celP("04 Município/UF", esc(e.cidade || ""))}${celP("05 Responsável", esc(e.responsavel || ""))}</tr></table>\n    <div class="q">IDENTIFICAÇÃO DO TRABALHADOR</div><table><tr>${celP("10 PIS/PASEP", esc(a.pis || ""))}${celP("11 Nome", esc(a.nome), 3)}</tr><tr>${celP("12 Endereço", esc(a.endereco || ""), 2)}${celP("13 Município/UF", esc(a.cidade || ""))}${celP("14 CEP", esc(a.cep || ""))}</tr><tr>${celP("15 CPF", esc(a.cpf || ""))}${celP("16 Data de nascimento", a.nascimento ? fdP(a.nascimento) : "")}${celP("17 Nome da mãe", esc(a.mae || ""), 2)}</tr></table>\n    <div class="q">DADOS DO CONTRATO</div><table><tr>${celP("21 Tipo de contrato", esc(o.tipoContrato || "Prazo indeterminado"))}${celP("22 Causa do afastamento", esc(i[1]), 2)}${celP("23 Remuneração p/ fins rescisórios", brlP(o.sal))}</tr>\n    <tr>${celP("24 Data de admissão", fdP(o.adm))}${celP("25 Data do aviso prévio", o.dataAviso ? fdP(o.dataAviso) : "")}${celP("26 Data do afastamento", fdP(o.dem))}${celP("27 Cód. afastamento (eSocial)", i[0])}</tr>\n    <tr>${celP("28 Pensão alimentícia (%)", o.pensao || "")}${celP("29 Categoria do trabalhador", "101 · Empregado geral")}${celP("30 Cargo", esc(a.cargo || ""))}${celP("31 CBO", esc(a.cbo || ""))}</tr></table>\n    <div class="q">DISCRIMINAÇÃO DAS VERBAS RESCISÓRIAS</div><table><tr><th style="width:50%">Verbas rescisórias (proventos)</th><th class="n" style="width:14%">Valor</th><th style="width:22%">Deduções</th><th class="n" style="width:14%">Valor</th></tr>\n    ${[ ...Array(d) ].map((a, e) => `<tr><td>${n[e] ? esc(n[e][0]) : "&nbsp;"}</td><td class="n">${n[e] ? brlP(n[e][1]) : ""}</td><td>${r[e] ? esc(r[e][0]) : ""}</td><td class="n">${r[e] ? brlP(r[e][1]) : ""}</td></tr>`).join("")}\n    <tr class="tot"><td>Total bruto</td><td class="n">${brlP(t.tp)}</td><td>Total de deduções</td><td class="n">${brlP(t.td)}</td></tr><tr class="tot"><td colspan="2"></td><td>Valor líquido</td><td class="n liq">R$ ${brlP(t.liq)}</td></tr></table>\n    ${(t.info || []).length ? `<table style="margin-top:6px"><tr>${t.info.slice(0, 4).map(a => celP(esc(a[0]), esc(a[1]))).join("")}</tr></table>` : ""}\n    <div class="q">QUITAÇÃO</div><p style="margin:6px 0">Foi realizada a rescisão do contrato de trabalho do trabalhador acima qualificado, nos termos do art. 477 da CLT, com o pagamento dos valores discriminados neste termo no prazo de 10 (dez) dias contados do término do contrato (art. 477, § 6º). A quitação refere-se exclusivamente aos valores e às parcelas aqui discriminados (Súmula 330 do TST).</p>\n    <p style="margin:6px 0">${esc(e.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    })}.</p>\n    ${s.assinatura || `<div class="ass"><div>${esc(e.nome || "Empregador")}<br>Empregador ou preposto</div><div>${esc(a.nome)}<br>Trabalhador</div></div>`}\n    ${nxRodape(nxCodigo((a.cpf || a.id) + o.dem + t.liq))}<p class="min">Os depósitos do FGTS e a multa rescisória são recolhidos pela guia do FGTS Digital; as guias do seguro-desemprego, quando cabíveis, são comunicadas pelo Empregador Web.</p></div>`;
}

const ICE_R = {
    iceServers: [ {
        urls: [ "stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302" ]
    } ]
};

function sinal(a, e) {
    if (FB_ON && FB.db) {
        const o = FB.db.doc(`tenants/${a}/reunioes/${e}`);
        return {
            get: async () => (await o.get()).data() || {},
            upd: a => o.set(a, {
                merge: !0
            }),
            ouvir: a => o.onSnapshot(e => a(e.data() || {})),
            add: (a, e) => o.collection(a).add({
                ...e,
                em: (new Date).toISOString()
            }),
            lista: (a, e) => o.collection(a).onSnapshot(a => e(a.docs.map(a => ({
                id: a.id,
                ...a.data()
            })))),
            limpa: async a => {
                const e = await o.collection(a).get();
                await Promise.all(e.docs.map(a => a.ref.delete()));
            }
        };
    }
    const o = `nexum:sala:${a}:${e}`, t = () => JSON.parse(localStorage.getItem(o) || '{"doc":{},"c":{}}'), s = a => {
        localStorage.setItem(o, JSON.stringify(a)), window.dispatchEvent(new StorageEvent("storage", {
            key: o
        }));
    }, i = a => {
        const e = e => {
            e.key && e.key !== o || a();
        };
        return window.addEventListener("storage", e), setTimeout(a, 0), () => window.removeEventListener("storage", e);
    };
    return {
        get: async () => t().doc,
        upd: async a => {
            const e = t();
            e.doc = {
                ...e.doc,
                ...a
            }, s(e);
        },
        ouvir: a => {
            let e = "";
            return i(() => {
                const o = JSON.stringify(t().doc);
                o !== e && (e = o, a(t().doc));
            });
        },
        add: async (a, e) => {
            const o = t();
            (o.c[a] = o.c[a] || []).push({
                id: Math.random().toString(36).slice(2),
                ...e,
                em: (new Date).toISOString()
            }), s(o);
        },
        lista: (a, e) => {
            let o = -1;
            return i(() => {
                const s = t().c[a] || [];
                s.length !== o && (o = s.length, e(s));
            });
        },
        limpa: async a => {
            const e = t();
            e.c[a] = [], s(e);
        }
    };
}

async function conectarReuniao(a, e, o, t, s) {
    let i;
    try {
        i = await navigator.mediaDevices.getUserMedia({
            video: !0,
            audio: {
                echoCancellation: !0,
                noiseSuppression: !0
            }
        });
    } catch (a) {
        throw s("midia"), new Error("Libere a câmera e o microfone no navegador.");
    }
    o.srcObject = i, o.muted = !0;
    let n = null, r = null;
    const d = [], l = "host" === e ? "iceHost" : "iceGuest", c = "host" === e ? "iceGuest" : "iceHost", p = new Set, m = () => {
        n && n.close(), n = new RTCPeerConnection(ICE_R), i.getTracks().forEach(a => n.addTrack(a, i));
        const e = new MediaStream;
        t.srcObject = e, n.ontrack = a => a.streams[0].getTracks().forEach(a => e.addTrack(a)), 
        n.onconnectionstatechange = () => s(n.connectionState), n.onicecandidate = e => {
            e.candidate && r && a.add(l, {
                ...e.candidate.toJSON(),
                rev: r
            });
        };
    };
    if (d.push(a.lista(c, a => a.forEach(a => {
        !p.has(a.id) && a.rev === r && n && (p.add(a.id), n.addIceCandidate(new RTCIceCandidate({
            candidate: a.candidate,
            sdpMid: a.sdpMid,
            sdpMLineIndex: a.sdpMLineIndex
        })).catch(() => {}));
    }))), "host" === e) {
        await a.limpa("iceHost"), await a.limpa("iceGuest"), r = String(Date.now()), m();
        const e = await n.createOffer();
        await n.setLocalDescription(e), await a.upd({
            offer: {
                type: e.type,
                sdp: e.sdp
            },
            answer: null,
            rev: r,
            hostEm: (new Date).toISOString()
        }), d.push(a.ouvir(a => {
            a.answer && a.ansRev === r && n && !n.currentRemoteDescription && n.setRemoteDescription(new RTCSessionDescription(a.answer)).catch(() => {});
        }));
    } else s("aguardando"), d.push(a.ouvir(async e => {
        if (!e.offer || e.rev === r) return;
        r = e.rev, p.clear(), m(), await n.setRemoteDescription(new RTCSessionDescription(e.offer));
        const o = await n.createAnswer();
        await n.setLocalDescription(o), await a.upd({
            answer: {
                type: o.type,
                sdp: o.sdp
            },
            ansRev: r,
            guestEm: (new Date).toISOString()
        });
    }));
    return {
        sair() {
            d.forEach(a => a && a()), i.getTracks().forEach(a => a.stop()), n && n.close();
        },
        mic(a) {
            i.getAudioTracks().forEach(e => e.enabled = a);
        },
        cam(a) {
            i.getVideoTracks().forEach(e => e.enabled = a);
        }
    };
}

const EST_REU = {
    aguardando: "Aguardando a outra pessoa entrar…",
    new: "Preparando…",
    connecting: "Conectando…",
    connected: "Conectado",
    disconnected: "Conexão instável, reconectando…",
    failed: "Não foi possível conectar. Use o link alternativo.",
    closed: "Reunião encerrada",
    midia: "Câmera ou microfone bloqueados"
};

function abrirReuniao({tid: a, rid: e, papel: o, titulo: t, meuNome: s, lerArq: i}) {
    const n = sinal(a, e), r = document.createElement("div");
    r.className = "reu", r.setAttribute("role", "dialog"), r.setAttribute("aria-label", t), 
    r.innerHTML = `<style>.reu{position:fixed;inset:0;background:#0E1630;z-index:90;display:grid;grid-template-columns:1fr 340px;color:#fff}.reu .pal{display:flex;flex-direction:column;min-width:0}.reu .vids{flex:1;position:relative;background:#0A1024}.reu #r-rem{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}.reu #r-loc{position:absolute;right:14px;bottom:14px;width:min(26%,200px);aspect-ratio:4/3;object-fit:cover;border-radius:10px;border:2px solid rgba(255,255,255,.6)}.reu .est{position:absolute;left:14px;top:12px;background:rgba(0,0,0,.45);padding:5px 12px;border-radius:999px;font-size:13px}.reu .ctl{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:12px}.reu .ctl button,.reu .ctl a{border:0;border-radius:8px;padding:9px 14px;font-weight:600;background:#26304F;color:#fff;cursor:pointer;text-decoration:none;font-size:14px}.reu .ctl .sai{background:#C23A2B}.reu .lat{background:#F3F5FA;color:#14203D;display:flex;flex-direction:column;min-height:0}.reu .lat h3{margin:0;padding:12px 14px;border-bottom:1px solid #DCE1EC;font-size:15px}.reu .msgs{flex:1;overflow-y:auto;padding:10px 14px;display:flex;flex-direction:column;gap:8px}.reu .m{background:#fff;border:1px solid #DCE1EC;border-radius:10px;padding:7px 10px;font-size:14px;max-width:90%;align-self:flex-start;white-space:pre-wrap;word-break:break-word}.reu .m.eu{align-self:flex-end;background:#E6EBFF}.reu .m small{display:block;color:#5F6B85;font-size:11.5px;margin-top:3px}.reu .env{display:flex;gap:6px;padding:10px;border-top:1px solid #DCE1EC}.reu .env input[type=text]{flex:1;border:1px solid #DCE1EC;border-radius:8px;padding:8px 10px;font:inherit}.reu .env button,.reu .env label{border:1px solid #DCE1EC;background:#fff;border-radius:8px;padding:0 10px;font:inherit;cursor:pointer;display:flex;align-items:center}@media(max-width:820px){.reu{grid-template-columns:1fr;grid-template-rows:1fr 42vh}}</style>\n    <div class="pal"><div class="vids"><video id="r-rem" autoplay playsinline></video><video id="r-loc" autoplay playsinline muted></video><div class="est" id="r-est" aria-live="polite">Preparando…</div></div>\n    <div class="ctl"><button id="r-mic" aria-pressed="true">Microfone ligado</button><button id="r-cam" aria-pressed="true">Câmera ligada</button><a href="https://meet.jit.si/nexum-${esc(a)}-${esc(e)}" target="_blank" rel="noopener">Link alternativo</a><button class="sai" id="r-sair">Sair da reunião</button></div></div>\n    <aside class="lat"><h3>Bate-papo</h3><div class="msgs" id="r-msgs" aria-live="polite"></div><form class="env" id="r-f"><input type="text" id="r-t" placeholder="Escreva uma mensagem" aria-label="Mensagem" maxlength="1000"><label title="Anexar arquivo">📎<input type="file" id="r-a" hidden></label><button type="submit">Enviar</button></form></aside>`, 
    document.body.appendChild(r);
    let d = null, l = !0, c = !0;
    const p = a => {
        $("#r-est", r).textContent = EST_REU[a] || a, r.dataset.estado = a;
    };
    conectarReuniao(n, o, $("#r-loc", r), $("#r-rem", r), p).then(a => d = a).catch(a => {
        p("midia"), toast(a.message, !0);
    });
    const m = n.lista("msgs", a => {
        const e = $("#r-msgs", r);
        e && (e.innerHTML = a.sort((a, e) => a.em.localeCompare(e.em)).map(a => `<div class="m ${a.papel === o ? "eu" : ""}">${a.t ? esc(a.t) : ""}${a.arq ? `<a href="${a.arq.data}" download="${esc(a.arq.nome)}">📎 ${esc(a.arq.nome)}</a>` : ""}<small>${esc(a.nome)} · ${new Date(a.em).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit"
        })}</small></div>`).join("") || '<p style="color:#5F6B85;font-size:13px">As mensagens e os arquivos ficam guardados nesta reunião.</p>', 
        e.scrollTop = e.scrollHeight);
    });
    return $("#r-f", r).onsubmit = async a => {
        a.preventDefault();
        const e = $("#r-t", r).value.trim();
        e && ($("#r-t", r).value = "", await n.add("msgs", {
            t: e,
            nome: s,
            papel: o
        }));
    }, $("#r-a", r).onchange = async a => {
        const e = a.target.files[0];
        if (e) {
            try {
                const a = await i(e);
                await n.add("msgs", {
                    arq: {
                        nome: e.name,
                        data: a
                    },
                    nome: s,
                    papel: o
                });
            } catch (a) {
                toast(String(a.message || a), !0);
            }
            a.target.value = "";
        }
    }, $("#r-mic", r).onclick = a => {
        l = !l, d && d.mic(l), a.target.textContent = l ? "Microfone ligado" : "Microfone desligado", 
        a.target.setAttribute("aria-pressed", l);
    }, $("#r-cam", r).onclick = a => {
        c = !c, d && d.cam(c), a.target.textContent = c ? "Câmera ligada" : "Câmera desligada", 
        a.target.setAttribute("aria-pressed", c);
    }, $("#r-sair", r).onclick = () => {
        d && d.sair(), m && m(), r.remove();
    }, r;
}

const agoraIso = () => (new Date).toISOString();

function nome(a) {
    const e = colabById(a);
    return e ? e.nome : "—";
}

const fdh = a => a ? new Date(a).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
}) : "—", lerArqRH = a => new Promise((e, o) => {
    if (1.37 * a.size > 7e5) return o(new Error("Arquivo grande demais (máximo de cerca de 500 KB). Envie um PDF menor ou uma foto."));
    const t = new FileReader;
    t.onload = () => e(t.result), t.onerror = () => o(new Error("Não foi possível ler o arquivo.")), 
    t.readAsDataURL(a);
});

function estadoPortal(a = S.data.config.portal || {}) {
    const e = Date.now();
    return a.emergenciaAte && e < Date.parse(a.emergenciaAte) ? {
        aberto: !0,
        emergencia: a.emergenciaAte
    } : a.bloqueado ? a.reabreEm && e >= Date.parse(a.reabreEm) ? {
        aberto: !0,
        expirou: !0
    } : {
        aberto: !1,
        ate: a.reabreEm || "",
        ponto: !1 !== a.pontoLivre
    } : {
        aberto: !0
    };
}

function rotuloPortal() {
    const a = estadoPortal();
    return a.emergencia ? `Portal: emergência até ${new Date(a.emergencia).toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    })}` : a.aberto ? "Portal: liberado" : "Portal: bloqueado" + (a.ate ? " até " + fdh(a.ate).slice(0, 16) : "");
}

function modalPortalBloq() {
    const a = S.data.config.portal || {}, e = estadoPortal(), o = (e, o) => {
        S.data.config.portal = {
            ...a,
            ...e
        }, save("config"), audit(o), closeModal(), atualizarTopo(), toast(o + ".");
    };
    if (!podeEditar()) return toast(rotuloPortal());
    const t = new Date(Date.now() + 864e5);
    t.setHours(8, 0, 0, 0);
    var s;
    modal("Acesso ao Portal do Colaborador", e.aberto && !e.emergencia ? `<p style="margin-top:0">O portal está <b>liberado</b>. Ao bloquear, os funcionários veem só o aviso de bloqueio e um botão para pedir o desbloqueio.</p>\n      <div class="fld"><label for="pb-r">Reabrir automaticamente em</label><input class="inp" type="datetime-local" id="pb-r" value="${s = t, 
    new Date(s.getTime() - 6e4 * s.getTimezoneOffset()).toISOString().slice(0, 16)}"><span class="hint">Deixe em branco para reabrir só quando você liberar.</span></div>\n      <div class="fld"><label for="pb-m">Aviso para os funcionários (opcional)</label><input class="inp" id="pb-m" value="${esc(a.msg || "")}" placeholder="Ex.: fechamento da folha em andamento"></div>\n      <label class="row hint" style="gap:8px;align-items:flex-start"><input type="checkbox" id="pb-p" ${!1 !== a.pontoLivre ? "checked" : ""} style="margin-top:4px"> <span>Manter o registro de ponto disponível (recomendado: a empresa deve oferecer meio de registro da jornada, Portaria 671/2021)</span></label>` : `<p style="margin-top:0">${e.emergencia ? `Abertura de emergência ativa até <b>${fdh(e.emergencia)}</b>.` : `Portal <b>bloqueado</b>${e.ate ? ` até <b>${fdh(e.ate)}</b>` : " até você liberar"}${e.ponto ? ", com o registro de ponto disponível" : ", inclusive o registro de ponto"}.`}</p>${a.msg ? `<p class="hint">Aviso exibido: ${esc(a.msg)}</p>` : ""}`, {
        foot: e.aberto && !e.emergencia ? '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pb-ok" style="background:var(--bad);border-color:var(--bad)">Bloquear portal</button>' : (e.emergencia ? '<button class="btn sec" id="pb-fe">Encerrar emergência</button>' : '<button class="btn sec" id="pb-em">Abrir por 1 hora (emergência)</button>') + '<button class="btn" id="pb-lib">Liberar agora</button>',
        onMount: a => {
            const e = $("#pb-ok", a);
            e && (e.onclick = () => {
                const e = $("#pb-r", a).value;
                if (e && Date.parse(e) <= Date.now()) return toast("A data de reabertura precisa ser no futuro.", !0);
                o({
                    bloqueado: !0,
                    reabreEm: e ? new Date(e).toISOString() : "",
                    msg: $("#pb-m", a).value.trim(),
                    pontoLivre: $("#pb-p", a).checked,
                    emergenciaAte: ""
                }, "Bloqueou o portal" + (e ? " até " + fdh(new Date(e).toISOString()) : ""));
            });
            const t = $("#pb-em", a);
            t && (t.onclick = () => o({
                emergenciaAte: new Date(Date.now() + 36e5).toISOString()
            }, "Abriu o portal por 1 hora (emergência)"));
            const s = $("#pb-fe", a);
            s && (s.onclick = () => o({
                emergenciaAte: ""
            }, "Encerrou a abertura de emergência"));
            const i = $("#pb-lib", a);
            i && (i.onclick = () => o({
                bloqueado: !1,
                reabreEm: "",
                emergenciaAte: ""
            }, "Liberou o portal do colaborador"));
        }
    });
}

function verificarFimPortal() {
    if (!podeEditar()) return;
    let a = 0;
    const e = S.data.config.portal || {};
    S.data.colab.filter(a => "desligado" === a.status && a.portal && a.portal.ativo && a.portal.fimEm && Date.now() >= Date.parse(a.portal.fimEm)).forEach(e => {
        bloquearPortal(e), a++, audit(`Acesso ao portal de ${e.nome} encerrado após 72 horas do desligamento`);
    }), a && save("colab"), e.bloqueado && e.reabreEm && Date.now() >= Date.parse(e.reabreEm) && (S.data.config.portal = {
        ...e,
        bloqueado: !1,
        reabreEm: ""
    }, save("config"), audit("Portal reaberto automaticamente na data programada"));
}

const restante = a => {
    const e = Date.parse(a) - Date.now();
    if (e <= 0) return "encerrado";
    const o = Math.floor(e / 36e5), t = Math.floor(e % 36e5 / 6e4);
    return `${o}h${String(t).padStart(2, "0")}`;
};

function painelPortalDeslig(a) {
    const e = S.data.colab.filter(a => "desligado" === a.status && a.portal && a.portal.ativo && a.portal.fimEm);
    e.length && (a.insertAdjacentHTML("afterbegin", `<section class="panel" id="pd72"><h2>Acesso ao portal após o desligamento</h2><p class="hint" style="margin-top:0">No aviso prévio trabalhado, o portal funciona normalmente até o último dia. Depois (ou logo após o desligamento, nos outros casos), fica 3 dias só para consulta e assinatura da rescisão, e então é encerrado sozinho com a mensagem "Contrato de trabalho encerrado".</p>\n    <ul class="list">${e.map(a => `<li><div class="t"><div><b>${esc(a.nome)}</b></div><div>${a.portal.leituraMs && Date.now() < a.portal.leituraMs ? `Cumprindo aviso até ${fd(a.desligamento)} · ` : "Só consulta · "}encerra em ${fdh(a.portal.fimEm)}</div></div><span class="pill warn" data-cr="${a.portal.fimEm}">${restante(a.portal.fimEm)}</span>${podeEditar() ? `<button class="btn ghost sm" data-px="${a.id}|24">+24h</button><button class="btn ghost sm" data-px="${a.id}|0" style="color:var(--bad)">Encerrar agora</button>` : ""}</li>`).join("")}</ul></section>`), 
    $$("[data-px]", a).forEach(a => a.onclick = () => {
        const [e, o] = a.dataset.px.split("|"), t = colabById(e);
        +o ? (t.portal.fimEm = new Date(Date.parse(t.portal.fimEm) + 864e5).toISOString(), 
        audit(`Estendeu em 24h o acesso de ${t.nome}`)) : (bloquearPortal(t), audit(`Encerrou o acesso de ${t.nome} ao portal`)), 
        save("colab"), go("resc");
    }));
}

setInterval(() => {
    $$("[data-cr]").forEach(a => a.textContent = restante(a.dataset.cr));
    try {
        verificarFimPortal();
    } catch (a) {}
}, 3e4);

const DIAS_S = [ "Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb" ];

function blocoCadastroExtra(a) {
    const e = a.horario || {
        ent: "08:00",
        almSai: "12:00",
        almVol: "13:00",
        cafe: !1,
        cafeSai: "15:30",
        cafeVol: "15:45",
        sai: "17:48",
        dias: [ 1, 2, 3, 4, 5 ]
    }, o = (a.dependentesLista, (a, o) => `<div class="fld"><label for="hx-${a}">${o}</label><input class="inp" type="time" id="hx-${a}" data-h="${a}" value="${esc(e[a] || "")}"></div>`);
    return `<div class="fld full" id="f-expw"><label for="f-expDias">Período de experiência</label><select class="inp" id="f-expDias" data-x="expDias">${opts([ [ "30", "30 dias + prorrogação de 60" ], [ "45", "45 dias + prorrogação de 45" ], [ "60", "60 dias + prorrogação de 30" ], [ "90", "90 dias, sem prorrogação" ] ], String(a.expDias || 45))}</select><span class="hint" id="f-exph"></span></div>\n    <fieldset class="full" style="border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin:0 0 12px"><legend style="font-weight:700;padding:0 6px">Horário de trabalho</legend>\n      <label class="row hint" style="gap:8px;margin-bottom:8px"><input type="checkbox" id="hx-on" ${a.horario && a.horario.ativo ? "checked" : ""}> Usar horário individual (substitui a escala)</label>\n      <div id="hx-c" class="grid">${o("ent", "Entrada")}${o("almSai", "Saída para o almoço")}${o("almVol", "Volta do almoço")}${o("sai", "Saída final")}\n        <label class="row hint full" style="gap:8px"><input type="checkbox" id="hx-cafe" ${e.cafe ? "checked" : ""}> Faz pausa para o café à tarde</label><div class="full grid" id="hx-cw" style="gap:0 16px">${o("cafeSai", "Saída para o café")}${o("cafeVol", "Volta do café")}</div>\n        <div class="fld full"><span class="lbl" style="font-weight:600;font-size:13.5px">Dias de trabalho</span><div class="row" style="gap:6px 14px">${DIAS_S.map((a, o) => `<label class="row hint" style="gap:5px"><input type="checkbox" data-dia="${o}" ${(e.dias || []).includes(o) ? "checked" : ""}> ${a}</label>`).join("")}</div></div><p class="hint full" id="hx-r" style="margin:0"></p></div></fieldset>\n    <fieldset class="full" style="border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin:0 0 12px"><legend style="font-weight:700;padding:0 6px">Dependentes</legend><div id="dp-l"></div><button type="button" class="btn sec sm" id="dp-n">Adicionar dependente</button><p class="hint" style="margin:8px 0 0">Os marcados para o IR reduzem o imposto. Filhos até 14 anos entram no salário-família.</p></fieldset>`;
}

function ligarCadastroExtra(a, e) {
    const o = (e.dependentesLista || []).map(a => ({
        ...a
    })), t = () => {
        const e = $("#f-expw", a), o = $("#f-tipo", a).value;
        e.style.display = "experiencia" === o ? "" : "none";
        const t = +$("#f-expDias", a).value, s = $("#f-admissao", a).value;
        if (!s) return;
        const i = iso(addD(pd(s), t - 1)), n = iso(addD(pd(s), 89));
        $("#f-exph", a).textContent = 90 === t ? `Termina em ${fd(n)}.` : `1º período até ${fd(i)}; prorrogação a partir de ${fd(iso(addD(pd(s), t)))} até ${fd(n)} (total de 90 dias, CLT art. 445).`;
    }, s = () => {
        const e = $("#hx-on", a).checked;
        $("#hx-c", a).style.display = e ? "" : "none", $("#f-escalaId", a).closest(".fld").style.display = e ? "none" : "", 
        $("#hx-cw", a).style.display = $("#hx-cafe", a).checked ? "" : "none";
        const o = e => $(`#hx-${e}`, a).value, t = a => {
            const [e, o] = String(a || "0:0").split(":").map(Number);
            return 60 * e + o;
        }, s = t(o("almVol")) - t(o("almSai")), i = t(o("sai")) - t(o("ent")) - Math.max(0, s), n = $$("[data-dia]", a).filter(a => a.checked).length;
        $("#hx-r", a).textContent = o("ent") && o("sai") ? `${Math.floor(i / 60)}h${String(i % 60).padStart(2, "0")} por dia, ${n} dia(s): ${Math.floor(i * n / 60)}h${String(i * n % 60).padStart(2, "0")} por semana.${i * n > 2640 ? " Atenção: passa de 44 horas semanais (CF, art. 7º, XIII)." : ""}${s < 60 && i > 360 ? " Atenção: intervalo menor que 1 hora (CLT, art. 71)." : ""}` : "";
    }, i = () => {
        $("#dp-l", a).innerHTML = o.map((a, e) => `<div class="row" data-dp="${e}" style="flex-wrap:wrap;gap:6px;margin-bottom:8px"><input class="inp" data-k="nome" value="${esc(a.nome || "")}" placeholder="Nome" style="flex:2;min-width:150px"><input class="inp" data-k="cpf" value="${esc(a.cpf || "")}" placeholder="CPF" style="flex:1;min-width:120px"><input class="inp" type="date" data-k="nasc" value="${a.nasc || ""}" style="width:auto"><select class="inp" data-k="par" style="width:auto">${opts([ [ "filho", "Filho(a)" ], [ "conjuge", "Cônjuge" ], [ "pais", "Pai/mãe" ], [ "outro", "Outro" ] ], a.par || "filho")}</select><label class="row hint" style="gap:4px"><input type="checkbox" data-k="ir" ${!1 !== a.ir ? "checked" : ""}> IR</label><button type="button" class="btn ghost sm" data-rm="${e}" style="color:var(--bad)">Remover</button></div>`).join("") || '<p class="hint" style="margin:0 0 8px">Nenhum dependente.</p>', 
        $$("[data-rm]", a).forEach(a => a.onclick = () => {
            n(), o.splice(+a.dataset.rm, 1), i();
        });
    }, n = () => $$("[data-dp]", a).forEach(a => {
        const e = o[+a.dataset.dp];
        $$("[data-k]", a).forEach(a => e[a.dataset.k] = "checkbox" === a.type ? a.checked : a.value.trim());
    });
    return $("#dp-n", a).onclick = () => {
        n(), o.push({
            par: "filho",
            ir: !0
        }), i();
    }, [ "#f-tipo", "#f-admissao", "#f-expDias" ].forEach(e => $(e, a).addEventListener("change", t)), 
    $$("#hx-c input, #hx-on", a).forEach(a => a.addEventListener("input", s)), t(), 
    s(), i(), () => {
        n();
        const t = $("#hx-on", a).checked, s = e => $(`#hx-${e}`, a).value, i = {
            expDias: +$("#f-expDias", a).value,
            dependentesLista: o.filter(a => a.nome)
        };
        if (i.dependentesLista.some(a => a.cpf && !cpfValido(a.cpf))) return toast("Há um CPF de dependente inválido.", !0), 
        null;
        if (t) {
            if (!s("ent") || !s("sai") || s("sai") <= s("ent")) return toast("Confira a entrada e a saída do horário.", !0), 
            null;
            if (s("almSai") && s("almVol") && s("almVol") <= s("almSai")) return toast("A volta do almoço deve ser depois da saída.", !0), 
            null;
            if (i.horario = {
                ativo: !0,
                ent: s("ent"),
                almSai: s("almSai"),
                almVol: s("almVol"),
                cafe: $("#hx-cafe", a).checked,
                cafeSai: s("cafeSai"),
                cafeVol: s("cafeVol"),
                sai: s("sai"),
                dias: $$("[data-dia]", a).filter(a => a.checked).map(a => +a.dataset.dia)
            }, !i.horario.dias.length) return toast("Marque os dias de trabalho.", !0), null;
        } else i.horario = {
            ...e.horario || {},
            ativo: !1
        };
        if (i.dependentesLista.length && (i.dependentes = i.dependentesLista.filter(a => !1 !== a.ir).length), 
        "experiencia" === $("#f-tipo", a).value && $("#f-admissao", a).value) {
            const e = $("#f-admissao", a).value;
            i.expFim1 = iso(addD(pd(e), i.expDias - 1)), i.expFim2 = iso(addD(pd(e), 89));
        }
        return i;
    };
}

function aplicarHorario(a) {
    if (!a || !a.horario || !a.horario.ativo) return;
    const e = S.data.config, o = a.horario, t = a => {
        const [e, o] = String(a || "0:0").split(":").map(Number);
        return 60 * e + o;
    };
    e.escalas && e.escalas.length || (e.escalas = JSON.parse(JSON.stringify(ESCALAS_PADRAO)));
    const s = "pess_" + a.id, i = o.almSai && o.almVol ? Math.max(0, t(o.almVol) - t(o.almSai)) : 0, n = {
        id: s,
        nome: `Horário individual: ${a.nome.split(" ")[0]}`,
        tipo: "semanal",
        pessoal: a.id,
        dias: [ 0, 1, 2, 3, 4, 5, 6 ].map(a => o.dias.includes(a) ? TURNO(o.ent, o.sai, i) : null),
        horario: o
    };
    e.escalas = [ ...e.escalas.filter(a => a.id !== s), n ], a.escalaId = s, save("config");
}

const ROT_AJ = [ "Entrada", "Saída para o almoço", "Volta do almoço", "Saída para o café", "Volta do café", "Saída final" ];

function camposMarcacao(a) {
    const e = (a || []).slice().sort(), o = e.length >= 6 ? e.slice(0, 6) : 2 === e.length ? [ e[0], "", "", "", "", e[1] ] : 4 === e.length ? [ e[0], e[1], e[2], "", "", e[3] ] : [ ...e, "", "", "", "", "", "" ].slice(0, 6);
    if (3 === e.length || 5 === e.length) for (let a = 0; a < 6; a++) o[a] = e[a] || "";
    return `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${ROT_AJ.map((a, e) => `<div class="fld"><label for="aj-${e}">${a}</label><input class="inp" type="time" id="aj-${e}" data-aj value="${o[e] || ""}"></div>`).join("")}</div>${e.length > 6 ? `<p class="hint">Marcações extras mantidas: ${e.slice(6).join(", ")}</p>` : ""}`;
}

function vHora(a) {
    return num(a.salario) / (Math.round(semanalMin(escalaDe(a, S.data.config)) / 60 * 5) || 220);
}

const hmS = a => `${a < 0 ? "−" : ""}${Math.floor(Math.abs(a) / 60)}h${String(Math.abs(a) % 60).padStart(2, "0")}`;

function painelAcoesBH(a) {
    if (!podeEditar() || $("#bh-acts", a)) return;
    const e = (S.data.config.bhFech || []).slice(-1)[0];
    a.insertAdjacentHTML("afterbegin", `<div class="row" id="bh-acts" style="margin-bottom:12px"><span class="hint">Calculado direto das marcações do ponto biométrico e dos lançamentos.${e ? ` Último fechamento salvo em ${fdh(e.em)}.` : ""}</span><span class="sp"></span><button class="btn sec sm" id="bh-rc">Recalcular</button><button class="btn sec sm" id="bh-sv">Salvar fechamento</button><button class="btn sec sm" id="bh-cp">Compensação</button><button class="btn sec sm" id="bh-pg">Pagar horas</button><button class="btn sec sm" id="bh-pr">Imprimir / exportar</button></div>`);
    const o = () => ativos().map(a => ({
        c: a,
        s: extratoBH(a.id, S.data.ponto, S.data.bh, a, S.data.config).saldo
    }));
    $("#bh-rc", a).onclick = () => {
        const a = o();
        toast(`Banco de horas recalculado: ${a.filter(a => a.s > 0).length} com saldo positivo, ${a.filter(a => a.s < 0).length} com saldo negativo.`), 
        go("bh");
    }, $("#bh-sv", a).onclick = () => {
        const a = o();
        S.data.config.bhFech = [ ...(S.data.config.bhFech || []).slice(-23), {
            em: agoraIso(),
            por: S.user.nome,
            saldos: Object.fromEntries(a.map(a => [ a.c.id, a.s ]))
        } ], save("config"), audit("Salvou o fechamento do banco de horas"), toast("Fechamento salvo com o saldo de todos."), 
        go("bh");
    }, $("#bh-cp", a).onclick = () => {
        return modal("Compensação de horas", `<p class="hint" style="margin-top:0">Registra uma folga ou saída antecipada paga com o saldo do banco de horas.</p><div class="fld"><label for="cp-c">Funcionário</label><select class="inp" id="cp-c">${a = () => !0, 
        opts(o().filter(a).map(a => [ a.c.id, `${a.c.nome} (${hmS(a.s)})` ]), "")}</select></div><div class="grid"><div class="fld"><label for="cp-d">Data</label><input class="inp" type="date" id="cp-d" value="${iso(hoje())}"></div><div class="fld"><label for="cp-h">Horas a compensar</label><input class="inp" type="time" id="cp-h" value="08:00"></div></div><label class="row hint" style="gap:8px"><input type="checkbox" id="cp-f" checked> Folga do dia inteiro (não conta como falta)</label>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cp-ok">Registrar compensação</button>',
            onMount: a => $("#cp-ok", a).onclick = () => {
                const e = colabById($("#cp-c", a).value), o = $("#cp-d", a).value, [t, s] = $("#cp-h", a).value.split(":").map(Number), i = 60 * t + s;
                if (!e || !o || !i) return toast("Preencha funcionário, data e horas.", !0);
                S.data.bh.push({
                    id: uid(),
                    colabId: e.id,
                    data: o,
                    min: -i,
                    desc: "Compensação (folga paga com o banco de horas)",
                    por: S.user.nome
                }), save("bh"), $("#cp-f", a).checked && (S.data.ocorr.push({
                    id: uid(),
                    colabId: e.id,
                    tipo: "abono",
                    data: o,
                    inicio: o,
                    dias: 1,
                    desc: "Folga compensatória (banco de horas)"
                }), save("ocorr")), audit(`Registrou compensação de ${hmS(i)} para ${e.nome}`), 
                closeModal(), toast("Compensação registrada."), go("bh");
            }
        });
        var a;
    }, $("#bh-pg", a).onclick = () => {
        const a = o().filter(a => a.s > 0);
        if (!a.length) return toast("Ninguém tem saldo positivo para pagar.", !0);
        modal("Pagar horas do banco", `<p class="hint" style="margin-top:0">As horas pagas entram na folha como hora extra com adicional e saem do banco de horas (CLT, art. 59, § 3º).</p><div class="fld"><label for="pg-c">Funcionário</label><select class="inp" id="pg-c">${opts(a.map(a => [ a.c.id, `${a.c.nome} (${hmS(a.s)})` ]), a[0].c.id)}</select></div>\n      <div class="grid"><div class="fld"><label for="pg-h">Horas a pagar</label><input class="inp" type="time" id="pg-h"></div><div class="fld"><label for="pg-a">Adicional</label><select class="inp" id="pg-a">${opts([ [ "50", "50%" ], [ "100", "100%" ] ], "50")}</select></div><div class="fld"><label for="pg-m">Na folha de</label><input class="inp" type="month" id="pg-m" value="${iso(hoje()).slice(0, 7)}"></div></div><p class="hint" id="pg-v"></p>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pg-ok">Lançar na folha</button>',
            onMount: e => {
                const o = () => {
                    const t = a.find(a => a.c.id === $("#pg-c", e).value);
                    $("#pg-h", e).value && o.c === t.c.id || ($("#pg-h", e).value = `${String(Math.floor(t.s / 60)).padStart(2, "0")}:${String(t.s % 60).padStart(2, "0")}`, 
                    o.c = t.c.id);
                    const [s, i] = $("#pg-h", e).value.split(":").map(Number), n = 60 * s + i;
                    $("#pg-v", e).textContent = `Valor: ${brl(r2(vHora(t.c) * (1 + +$("#pg-a", e).value / 100) * n / 60))}`;
                };
                $$("input,select", e).forEach(a => a.addEventListener("input", o)), o(), $("#pg-ok", e).onclick = () => {
                    const o = a.find(a => a.c.id === $("#pg-c", e).value), [t, s] = $("#pg-h", e).value.split(":").map(Number), i = 60 * t + s, n = $("#pg-m", e).value;
                    if (!i || i > o.s) return toast("Informe horas até o saldo disponível.", !0);
                    const r = S.data.folhas.find(a => !a.tipo && a.comp === n);
                    if (!r || r.fechada) return toast(r ? "A folha deste mês está fechada." : `Gere a folha de ${mesNome(n)} primeiro.`, !0);
                    const d = r.itens.find(a => a.colabId === o.c.id);
                    if (!d) return toast("Funcionário não está nesta folha.", !0);
                    const l = r2(vHora(o.c) * (1 + +$("#pg-a", e).value / 100) * i / 60);
                    d.adic = r2(num(d.adic) + l), S.data.bh.push({
                        id: uid(),
                        colabId: o.c.id,
                        data: iso(hoje()),
                        min: -i,
                        desc: `Pago na folha de ${mesNome(n)} (${$("#pg-a", e).value}%)`,
                        por: S.user.nome
                    }), save("folhas"), save("bh"), audit(`Pagou ${hmS(i)} do banco de horas de ${o.c.nome}`), 
                    closeModal(), toast(`${brl(l)} lançados na folha.`), go("bh");
                };
            }
        });
    }, $("#bh-pr", a).onclick = () => modal("Imprimir ou exportar", `<div class="fld"><label for="bp-c">Funcionário</label><select class="inp" id="bp-c">${opts([ [ "*", "Todos (resumo dos saldos)" ], ...ativos().map(a => [ a.id, a.nome ]) ], "*")}</select></div>`, {
        foot: '<button class="btn sec" id="bp-csv">Exportar CSV</button><button class="btn" id="bp-pr">Imprimir / PDF</button>',
        onMount: a => {
            const e = () => {
                const e = $("#bp-c", a).value;
                if ("*" === e) return {
                    t: "Banco de horas: saldos",
                    cab: [ "Funcionário", "Cargo", "Saldo" ],
                    l: o().map(a => [ a.c.nome, a.c.cargo || "", hmS(a.s) ])
                };
                const t = colabById(e), s = extratoBH(e, S.data.ponto, S.data.bh, t, S.data.config);
                return {
                    t: `Extrato do banco de horas: ${t.nome}`,
                    cab: [ "Data", "Descrição", "Horas" ],
                    l: [ ...(s.ev || []).map(a => [ fd(a.data), a.desc || "", hmS(a.min) ]), [ "", "Saldo", hmS(s.saldo) ] ]
                };
            };
            $("#bp-pr", a).onclick = () => {
                const a = e();
                printDoc(a.t, `<h2>${esc(a.t)}</h2><p style="font-family:Arial;font-size:12px">Emitido em ${fdh(agoraIso())}</p><table><tr>${a.cab.map(a => `<th>${a}</th>`).join("")}</tr>${a.l.map(a => `<tr>${a.map(a => `<td>${esc(a)}</td>`).join("")}</tr>`).join("")}</table><div class="ass"><div>Empresa</div><div>Funcionário</div></div>`);
            }, $("#bp-csv", a).onclick = () => {
                const a = e();
                baixar("banco_de_horas.csv", "\ufeff" + [ a.cab, ...a.l ].map(a => a.map(a => `"${String(a).replace(/"/g, '""')}"`).join(";")).join("\n"), "text/csv");
            };
        }
    });
}

function calBatidas(a, e = S.calColab, o = S.calComp || iso(hoje()).slice(0, 7)) {
    const t = ativos().sort((a, e) => a.nome.localeCompare(e.nome));
    e = e || (t[0] || {}).id, S.calColab = e, S.calComp = o;
    const s = colabById(e);
    if (!s) return void (a.innerHTML = '<div class="panel empty"><b>Nenhum funcionário</b></div>');
    const [i, n] = o.split("-").map(Number), r = new Date(i, n - 1, 1), d = new Date(i, n, 0).getDate(), l = [];
    for (let a = 0; a < r.getDay(); a++) l.push("<div></div>");
    for (let a = 1; a <= d; a++) {
        const o = new Date(i, n - 1, a), t = iso(o), r = S.data.ponto.find(a => a.colabId === e && a.data === t), d = r ? r.marc.slice().sort() : [], c = turnoDia(s, o, S.data.config), p = emFolga(s, t), m = feriado(t, S.data.config, s), u = t > iso(hoje()), v = d.length ? d.length % 2 ? [ "warn", "incompleto" ] : [ "ok", hmS(horasTrab(d)) ] : p ? [ "mut", p ] : m ? [ "mut", "feriado" ] : c ? u ? [ "", "" ] : [ "bad", "falta" ] : [ "mut", "folga" ];
        l.push(`<button class="cal-d ${t === iso(hoje()) ? "hj" : ""}" data-cd="${t}" ${d.length || c ? "" : 'tabindex="-1"'}><b>${a}</b>${d.map(a => `<span>${a}</span>`).join("")}${v[1] ? `<em class="pill ${v[0]}">${esc(v[1])}</em>` : ""}</button>`);
    }
    a.innerHTML = `<style>.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.cal-h{font-size:12px;color:var(--mut);text-align:center;font-weight:600}.cal-d{min-height:96px;border:1px solid var(--line);border-radius:8px;background:var(--sf);padding:6px;text-align:left;display:flex;flex-direction:column;gap:1px;cursor:pointer;font-size:12px}.cal-d b{font-size:14px}.cal-d.hj{border-color:var(--pri);box-shadow:0 0 0 2px var(--pri-s)}.cal-d em{font-style:normal;margin-top:auto;font-size:11px;padding:1px 6px}@media(max-width:700px){.cal-d span{display:none}.cal-d{min-height:60px}}</style>\n    <div class="row" style="margin-bottom:12px"><select class="inp" id="cb-c" style="width:auto">${opts(t.map(a => [ a.id, a.nome ]), e)}</select><input class="inp" type="month" id="cb-m" value="${o}" style="width:auto"><span class="hint">Marcações do ponto biométrico. Clique no dia para ver ou ajustar.</span></div>\n    <div class="cal">${DIAS_S.map(a => `<div class="cal-h">${a}</div>`).join("")}${l.join("")}</div>`, 
    $("#cb-c", a).onchange = e => calBatidas(a, e.target.value, o), $("#cb-m", a).onchange = o => calBatidas(a, e, o.target.value), 
    $$("[data-cd]", a).forEach(t => t.onclick = () => ajustarPonto(e, t.dataset.cd, () => calBatidas(a, e, o)));
}

function formLoja(a, e) {
    modal(a ? "Editar loja" : "Cadastrar loja", `<div class="grid"><div class="fld full"><label for="lo-n">Nome da loja ou unidade</label><input class="inp" id="lo-n" value="${esc(a ? a.nome : "")}" placeholder="Ex.: Loja Centro"></div><div class="fld"><label for="lo-c">CNPJ da filial (opcional)</label><input class="inp" id="lo-c" value="${esc(a && a.cnpj || "")}"></div><div class="fld"><label for="lo-t">Telefone</label><input class="inp" id="lo-t" value="${esc(a && a.tel || "")}"></div><div class="fld full"><label for="lo-e">Endereço</label><input class="inp" id="lo-e" value="${esc(a && a.endereco || "")}"></div><div class="fld full"><label for="lo-ci">Cidade/UF</label><input class="inp" id="lo-ci" value="${esc(a && a.cidade || "")}" placeholder="Ex.: Cascavel/PR"><small class="hint">Com a cidade, o sistema já cadastra os feriados dela para esta loja.</small></div></div>`, {
        foot: (a ? '<button class="btn ghost" id="lo-x" style="color:var(--bad);margin-right:auto">Excluir</button>' : "") + '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="lo-ok">Salvar</button>',
        onMount: o => {
            $("#lo-ok", o).onclick = () => {
                const t = $("#lo-n", o).value.trim();
                if (t.length < 2) return toast("Informe o nome da loja.", !0);
                const s = {
                    nome: t,
                    cnpj: $("#lo-c", o).value.trim(),
                    tel: $("#lo-t", o).value.trim(),
                    endereco: $("#lo-e", o).value.trim(),
                    cidade: $("#lo-ci", o).value.trim()
                }, i = !a || semAcento(a.cidade) !== semAcento(s.cidade);
                let n = a;
                a ? Object.assign(a, s) : S.data.config.lojas = [ ...S.data.config.lojas || [], n = {
                    id: uid(),
                    ...s
                } ];
                const r = i && s.cidade && "function" == typeof ferAutoLoja ? ferAutoLoja(n) : null;
                save("config"), audit(`${a ? "Editou" : "Cadastrou"} a loja ${t}`), closeModal(), 
                toast(r && r.n ? `Loja salva. ${r.n} feriado(s) de ${r.cid} cadastrado(s) ${r.loja ? "só para esta loja" : "para a empresa"}.` : r && r.semLista ? `Loja salva. Ainda não temos a lista de feriados de ${r.cid}: cadastre em Configurações > Jornada.` : "Loja salva."), 
                e && e();
            };
            const t = $("#lo-x", o);
            t && (t.onclick = () => {
                const o = S.data.colab.filter(e => e.loja === a.id && "desligado" !== e.status).length;
                if (o) return toast(`${o} funcionário(s) estão nesta loja. Mude a loja deles antes de excluir.`, !0);
                confirmar(`Excluir a loja ${esc(a.nome)}?`, () => {
                    S.data.config.lojas = S.data.config.lojas.filter(e => e.id !== a.id), save("config"), 
                    audit(`Excluiu a loja ${a.nome}`), e && e();
                }, "Excluir", !0);
            });
        }
    });
}
