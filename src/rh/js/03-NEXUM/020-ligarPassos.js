function ligarPassos(a) {
    const e = $("#pp-x", a);
    e && (e.onclick = () => {
        S.data.config.passosOcultos = !0, save("config"), go("dash");
    }), $$("[data-passo]", a).forEach(a => a.onclick = () => passosInicio().find(e => e.k === a.dataset.passo).ir());
}

function lerLogo(a) {
    return new Promise((e, o) => {
        if (!/^image\//.test(a.type)) return o(new Error("tipo"));
        const t = URL.createObjectURL(a), s = new Image;
        s.onload = () => {
            const a = Math.min(1, 360 / s.width, 140 / s.height), o = document.createElement("canvas");
            o.width = Math.round(s.width * a), o.height = Math.round(s.height * a), o.getContext("2d").drawImage(s, 0, 0, o.width, o.height), 
            URL.revokeObjectURL(t), e(o.toDataURL("image/png"));
        }, s.onerror = () => o(new Error("img")), s.src = t;
    });
}

const RELATORIOS = [ {
    k: "espelho",
    t: "Espelhos de ponto",
    s: "Um espelho por funcionário, com marcações, horas e campo de assinatura.",
    per: "mes"
}, {
    k: "folha",
    t: "Resumo da folha",
    s: "Proventos, descontos, INSS, IRRF, FGTS e líquido de cada funcionário.",
    per: "mes"
}, {
    k: "ponto",
    t: "Horas extras e faltas",
    s: "Horas extras 50% e 100%, adicional noturno, faltas e atrasos do mês.",
    per: "mes"
}, {
    k: "bh",
    t: "Banco de horas",
    s: "Saldo atual de cada funcionário.",
    per: ""
}, {
    k: "abs",
    t: "Absenteísmo",
    s: "Faltas, atestados e taxa de ausência por funcionário.",
    per: "mes"
}, {
    k: "quadro",
    t: "Quadro de funcionários",
    s: "Lista dos ativos com cargo, setor, admissão, escala e salário.",
    per: ""
}, {
    k: "ferias",
    t: "Situação de férias",
    s: "Períodos vencidos e prazos limite para conceder.",
    per: ""
}, {
    k: "aniv",
    t: "Aniversariantes",
    s: "Aniversariantes do mês escolhido.",
    per: "mes"
}, {
    k: "d13",
    t: "13º salário",
    s: "Avos, médias, parcelas e descontos do ano.",
    per: "ano"
} ];

function gerarRelatorio(a, e, o) {
    const t = ativos().slice().sort((a, e) => a.nome.localeCompare(e.nome)), s = (a, e, o = "") => `<table><tr>${a.map(a => `<th${/^[#R$]|Horas|Saldo|Salário|Líquido|INSS|IRRF|FGTS|Proventos|Descontos|Faltas|Avos|Total|parcela|Taxa/i.test(a) ? ' class="n"' : ""}>${a}</th>`).join("")}</tr>${e.join("")}${o}</table>`, i = (a, e) => `<td${e ? ' class="n"' : ""}>${a}</td>`, n = e ? mesNome(e) : "";
    if ("espelho" === a) return printDoc(`Espelhos ${e}`, t.filter(a => "pj" !== a.tipo).map(a => espelhoProf(a, e)).join('<div class="pb"></div>'));
    if ("folha" === a) {
        const a = S.data.folhas.find(a => !a.tipo && a.comp === e);
        if (!a) return toast(`A folha de ${n} ainda não foi gerada.`, !0);
        const o = {
            bruto: 0,
            dBase: 0,
            inss: 0,
            irrf: 0,
            liq: 0,
            fgts: 0
        }, t = a.itens.map(a => {
            const e = folhaItem(a);
            return Object.keys(o).forEach(a => o[a] += e[a]), `<tr>${i(esc(a.nome))}${i(brl(e.bruto), 1)}${i(brl(e.dBase + num(a.desc)), 1)}${i(brl(e.inss), 1)}${i(brl(e.irrf), 1)}${i(brl(e.liq), 1)}${i(brl(e.fgts), 1)}</tr>`;
        });
        return printDoc(`Folha ${e}`, `<h2>Resumo da folha — ${n}${a.fechada ? "" : " (aberta)"}</h2>${s([ "Funcionário", "Proventos", "Descontos", "INSS", "IRRF", "Líquido", "FGTS" ], t, `<tr><th>Totais</th><th class="n">${brl(o.bruto)}</th><th></th><th class="n">${brl(o.inss)}</th><th class="n">${brl(o.irrf)}</th><th class="n">${brl(o.liq)}</th><th class="n">${brl(o.fgts)}</th></tr>`)}`);
    }
    if ("ponto" === a) {
        const a = t.filter(a => "pj" !== a.tipo).map(a => {
            const o = pontoDoMes(a, e);
            return `<tr>${i(esc(a.nome))}${i(o.dias, 1)}${i(o.he50 ? hm(o.he50) : "—", 1)}${i(o.he100 ? hm(o.he100) : "—", 1)}${i(o.not ? hm(o.not) : "—", 1)}${i(o.faltas || "—", 1)}${i(o.atraso ? hm(o.atraso) : "—", 1)}${i(o.pend || "—", 1)}</tr>`;
        });
        return printDoc(`Horas ${e}`, `<h2>Horas extras, noturno e faltas — ${n}</h2>${s([ "Funcionário", "Dias", "Horas extras 50%", "Horas extras 100%", "Horas noturnas", "Faltas", "Atrasos", "Pendências" ], a)}`);
    }
    if ("bh" === a) {
        const a = t.filter(a => "pj" !== a.tipo).map(a => {
            const e = extratoBH(a.id, S.data.ponto, S.data.bh, a, S.data.config).saldo;
            return `<tr>${i(esc(a.nome))}${i(esc(escalaDe(a, S.data.config).nome))}${i((e > 0 ? "+" : "") + hm(e), 1)}</tr>`;
        });
        return printDoc("Banco de horas", `<h2>Banco de horas — saldos em ${(new Date).toLocaleDateString("pt-BR")}</h2>${s([ "Funcionário", "Escala", "Saldo" ], a)}`);
    }
    if ("abs" === a) {
        const a = document.createElement("div");
        vAbs(a, e);
        const o = $("table", a);
        return printDoc(`Absenteísmo ${e}`, `<h2>Absenteísmo — ${n}</h2>${$(".kpis", a) ? `<p>${$$(".kpi", a).map(a => a.innerText.replace("\n", " ")).join(" · ")}</p>` : ""}${o ? o.outerHTML.replace(/<div class="bar"[^]*?<\/div>/g, "") : "<p>Sem dados.</p>"}`);
    }
    if ("quadro" === a) {
        const a = t.map(a => `<tr>${i(esc(a.nome))}${i(esc(a.cargo || ""))}${i(esc(a.depto || ""))}${i(fd(a.admissao))}${i(esc((TIPOS_CONTRATO[a.tipo] || "").split(" (")[0]))}${i(esc(escalaDe(a, S.data.config).nome))}${i(can("gestor") ? "•••" : brl(a.salario), 1)}</tr>`);
        return printDoc("Quadro de funcionários", `<h2>Quadro de funcionários — ${t.length} ativos</h2>${s([ "Nome", "Cargo", "Setor", "Admissão", "Contrato", "Escala", "Salário" ], a)}`);
    }
    if ("ferias" === a) {
        return printDoc("Situação de férias", `<h2>Situação de férias</h2>${s([ "Funcionário", "Admissão", "Saldo", "Limite para conceder", "Situação" ], t.filter(a => "pj" !== a.tipo).map(a => {
            const e = statusFerias(a);
            return `<tr>${i(esc(a.nome))}${i(fd(a.admissao))}${i(null != e.saldo ? e.saldo + " dias" : "—", 1)}${i(e.limite ? fd(iso(e.limite)) : "—")}${i("bad" === e.cls ? "VENCIDAS" : "warn" === e.cls ? "A conceder" : "Em dia")}</tr>`;
        }))}`);
    }
    if ("aniv" === a) {
        const a = +e.slice(5), o = t.filter(e => e.nascimento && +e.nascimento.slice(5, 7) === a).sort((a, e) => a.nascimento.slice(8).localeCompare(e.nascimento.slice(8)));
        return printDoc(`Aniversariantes ${e}`, `<h2>Aniversariantes de ${new Date(2e3, a - 1, 1).toLocaleDateString("pt-BR", {
            month: "long"
        })}</h2>${o.length ? s([ "Dia", "Nome", "Cargo", "Setor" ], o.map(a => `<tr>${i(a.nascimento.slice(8) + "/" + a.nascimento.slice(5, 7))}${i(esc(a.nome))}${i(esc(a.cargo || ""))}${i(esc(a.depto || ""))}</tr>`)) : "<p>Nenhum aniversariante neste mês.</p>"}`);
    }
    if ("d13" === a) {
        const a = t.filter(a => ![ "pj", "estagio" ].includes(a.tipo)).map(a => calc13(a, o)).filter(Boolean);
        return printDoc(`13º ${o}`, `<h2>13º salário — ${o}</h2>${s([ "Funcionário", "Avos", "Salário", "Total", "1ª parcela", "INSS", "IRRF", "2ª parcela" ], a.map(a => `<tr>${i(esc(a.c.nome))}${i(a.avos + "/12", 1)}${i(brl(a.sal), 1)}${i(brl(a.total), 1)}${i(brl(a.p1), 1)}${i(brl(a.inss), 1)}${i(brl(a.irrf), 1)}${i(brl(a.p2), 1)}</tr>`))}`);
    }
}

function vRelat(a) {
    const e = S.relComp || iso(addD(new Date(hoje().getFullYear(), hoje().getMonth(), 1), -1)).slice(0, 7), o = S.relAno || hoje().getFullYear(), t = (S.data.config.empresa || {}).logo;
    a.innerHTML = `<div class="row" style="margin-bottom:16px"><label class="hint" for="rl-c">Mês</label><input class="inp" type="month" id="rl-c" value="${e}" style="width:auto"><label class="hint" for="rl-a">Ano</label><select class="inp" id="rl-a" style="width:auto">${opts([ o - 1, o, o + 1 ].map(a => [ a, a ]), o)}</select><span class="sp"></span>\n      ${t ? `<img src="${t}" alt="Logo da empresa" style="max-height:34px;max-width:140px">` : can("admin") ? '<button class="btn ghost sm" id="rl-logo">Adicionar a logo da empresa</button>' : ""}</div>\n    <div class="rel-grid">${RELATORIOS.map(a => `<section class="panel rel"><b>${a.t}</b><p class="hint">${a.s}</p><div class="row"><span class="pill mut">${"mes" === a.per ? "Por mês" : "ano" === a.per ? "Por ano" : "Posição atual"}</span><span class="sp"></span><button class="btn sm" data-rel="${a.k}">Gerar PDF</button></div></section>`).join("")}</div>\n    <p class="note">O relatório abre pronto para imprimir. Para salvar em PDF, escolha "Salvar como PDF" no destino da impressão. Se nada abrir, permita pop-ups para este site.</p>`, 
    $("#rl-c", a).onchange = a => S.relComp = a.target.value, $("#rl-a", a).onchange = a => S.relAno = +a.target.value;
    const s = $("#rl-logo", a);
    s && (s.onclick = () => {
        S.cfgAba = "empresa", go("config");
    }), $$("[data-rel]", a).forEach(t => t.onclick = () => gerarRelatorio(t.dataset.rel, $("#rl-c", a).value || e, +$("#rl-a", a).value || o));
}

let _instalar = null;

window.addEventListener("beforeinstallprompt", a => {
    a.preventDefault(), _instalar = a, $$(".b-instalar").forEach(a => a.classList.remove("hidden"));
}), window.addEventListener("appinstalled", () => {
    _instalar = null, $$(".b-instalar").forEach(a => a.classList.add("hidden")), toast("Aplicativo instalado.");
});

const ehIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream, instalado = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;

async function instalarApp() {
    if (_instalar) {
        _instalar.prompt();
        "accepted" === (await _instalar.userChoice).outcome && (_instalar = null);
    } else modal("Instalar o aplicativo", ehIOS() ? '<p style="margin-top:0">No iPhone ou iPad, pelo Safari:</p><ol style="line-height:1.8;padding-left:20px;margin:0"><li>Toque no botão <b>Compartilhar</b> (quadrado com seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Toque em <b>Adicionar</b>.</li></ol>' : '<p style="margin-top:0">No Chrome ou no Edge, abra o menu do navegador (⋮ ou …) e escolha <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.</p><p class="hint">Se a opção não aparecer, o aplicativo já pode estar instalado neste aparelho.</p>', {
        size: "sm"
    });
}

function trctHTML(a) {
    const e = S.data.config.empresa || {}, o = a.rescisao || {
        prov: [],
        desc: [],
        liq: 0
    }, t = o.prov.reduce((a, e) => a + num(e[1]), 0), s = o.desc.reduce((a, e) => a + num(e[1]), 0), i = (a, e, o) => `<td style="width:4%;font-size:10px;color:#555">${a}</td><td><span style="font-size:10px;color:#555">${e}</span><br><b>${o || "&nbsp;"}</b></td>`, n = (a, e) => a.map((a, o) => `<tr><td>${e + o}</td><td>${esc(a[0])}</td><td class="n">${brl(a[1])}</td></tr>`).join("");
    return `<h2 style="text-align:center">Termo de Rescisão do Contrato de Trabalho</h2>\n    <table><tr><th colspan="4">Identificação do empregador</th></tr><tr>${i("01", "CNPJ", esc(e.cnpj || "—"))}${i("02", "Razão social", esc(e.nome || S.tenant.nome))}</tr><tr>${i("03", "Endereço", esc(e.endereco || ""))}${i("04", "Município/UF", esc(e.cidade || ""))}</tr></table>\n    <table><tr><th colspan="4">Identificação do trabalhador</th></tr><tr>${i("10", "PIS/PASEP", esc(a.pis || "—"))}${i("11", "Nome", esc(a.nome))}</tr><tr>${i("12", "Endereço", esc(a.endereco || ""))}${i("13", "Município/UF", esc(a.cidade || ""))}</tr><tr>${i("17", "CPF", esc(a.cpf || "—"))}${i("18", "Data de nascimento", fd(a.nascimento))}</tr></table>\n    <table><tr><th colspan="4">Dados do contrato</th></tr><tr>${i("21", "Tipo de contrato", esc((TIPOS_CONTRATO[a.tipo] || "").split(" (")[0]))}${i("22", "Causa do afastamento", esc(a.motivoDeslig || "—"))}</tr><tr>${i("24", "Data de admissão", fd(a.admissao))}${i("26", "Data de afastamento", fd(a.desligamento))}</tr><tr>${i("23", "Remuneração mês anterior", brl(a.salario))}${i("27", "Código de afastamento", "")}</tr></table>\n    <table><tr><th colspan="3">Discriminação das verbas rescisórias</th></tr><tr><th style="width:6%">Rubrica</th><th>Descrição</th><th class="n">Valor</th></tr>${n(o.prov, 50)}<tr><th colspan="2">Total bruto</th><th class="n">${brl(t)}</th></tr>\n      <tr><th colspan="3">Deduções</th></tr>${n(o.desc, 100)}<tr><th colspan="2">Total de deduções</th><th class="n">${brl(s)}</th></tr><tr><th colspan="2">Valor líquido</th><th class="n">${brl(o.liq)}</th></tr></table>\n    <p style="font-size:12px">Foi realizada a rescisão do contrato de trabalho do trabalhador acima qualificado, nos termos do art. 477 da CLT, sendo paga a quantia líquida de <b>${brl(o.liq)}</b>, que o trabalhador declara ter recebido, dando quitação apenas das parcelas e valores aqui discriminados.</p>\n    <div class="ass"><div>Empregador ou preposto</div><div>Trabalhador</div></div><p style="font-size:11px;color:#555">Código de afastamento (campo 27) conforme a tabela do eSocial utilizada pela contabilidade.</p>`;
}

function externoAtivo(a, e = iso(hoje())) {
    return (S.data.externos || []).find(o => o.colabId === a && o.de <= e && o.ate >= e);
}

function painelExterno(a, e) {
    const o = iso(hoje()), t = (S.data.externos || []).filter(a => a.ate >= o).sort((a, e) => a.de.localeCompare(e.de)), s = podeEditar();
    a.insertAdjacentHTML("beforeend", `<section class="panel" style="margin-top:16px"><div class="row" style="margin-bottom:6px"><h2 style="margin:0">Ponto externo autorizado</h2><span class="sp"></span>${s ? '<button class="btn sm" id="ex-novo">Autorizar ponto externo</button>' : ""}</div>\n    <p class="hint" style="margin-top:0">Para entregas, visitas a clientes, eventos ou trabalho em outro local: no período autorizado, o ponto fora da loja é aceito sem cair como "fora da cerca". O celular cadastrado e a biometria continuam valendo.</p>\n    ${t.length ? `<ul class="list">${t.map(a => `<li><div class="t"><div>${esc((colabById(a.colabId) || {}).nome || "—")} · ${fd(a.de)}${a.ate !== a.de ? " a " + fd(a.ate) : ""}</div><div>${esc(a.motivo)} · por ${esc(a.por || "")}</div></div>${a.de <= o ? '<span class="pill ok">Hoje</span>' : '<span class="pill">Agendado</span>'}${s ? `<button class="btn ghost sm" data-exx="${a.id}" style="color:var(--bad)">Cancelar</button>` : ""}</li>`).join("")}</ul>` : '<div class="empty">Nenhuma autorização ativa.</div>'}</section>`);
    const i = $("#ex-novo", a);
    i && (i.onclick = () => {
        const a = ativos().filter(a => "pj" !== a.tipo).sort((a, e) => a.nome.localeCompare(e.nome));
        if (!a.length) return toast("Cadastre funcionários primeiro.", !0);
        modal("Autorizar ponto externo", `<div class="grid"><div class="fld full"><label for="ex-c">Funcionário</label><select class="inp" id="ex-c">${opts(a.map(a => [ a.id, a.nome ]), a[0].id)}</select></div>\n      <div class="fld"><label for="ex-d">De</label><input class="inp" type="date" id="ex-d" value="${o}"></div><div class="fld"><label for="ex-a">Até</label><input class="inp" type="date" id="ex-a" value="${o}"></div>\n      <div class="fld full"><label for="ex-m">Motivo</label><input class="inp" id="ex-m" placeholder="Ex.: entrega para cliente no centro, feira na cidade vizinha"></div></div>`, {
            size: "sm",
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ex-ok">Autorizar</button>',
            onMount: a => $("#ex-ok", a).onclick = () => {
                const o = $("#ex-d", a).value, t = $("#ex-a", a).value, s = $("#ex-m", a).value.trim(), i = colabById($("#ex-c", a).value);
                return !o || !t || t < o ? toast("Confira as datas.", !0) : s ? diffD(pd(o), pd(t)) > 31 ? toast("Autorize no máximo 31 dias por vez.", !0) : (S.data.externos.push({
                    id: uid(),
                    colabId: i.id,
                    de: o,
                    ate: t,
                    motivo: s,
                    por: S.user.nome,
                    em: (new Date).toISOString()
                }), save("externos"), audit(`Autorizou ponto externo de ${i.nome} (${fd(o)} a ${fd(t)}): ${s}`), 
                closeModal(), toast("Ponto externo autorizado."), void e()) : toast("Informe o motivo.", !0);
            }
        });
    }), $$("[data-exx]", a).forEach(a => a.onclick = () => confirmar("Cancelar esta autorização de ponto fora da loja?", () => {
        S.data.externos = S.data.externos.filter(e => e.id !== a.dataset.exx), save("externos"), 
        audit("Cancelou autorização de ponto externo"), e();
    }, "Cancelar autorização", !0));
}

"serviceWorker" in navigator && "https:" === location.protocol && window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {})), 
(() => {
    const a = (a, e) => `<p><b>EMPREGADOR:</b> ${esc(e.nome || S.tenant.nome)}, CNPJ ${esc(e.cnpj || "—")}, ${esc(e.endereco || "")} ${esc(e.cidade || "")}.</p><p><b>EMPREGADO(A):</b> ${esc(a.nome)}, CPF ${esc(a.cpf || "—")}, RG ${esc(a.rg || "—")}, PIS ${esc(a.pis || "—")}, residente em ${esc(a.endereco || "—")} ${esc(a.cidade || "")}.</p>`, e = a => `<p style="margin-top:28px">${esc(a.cidade || "________________")}, ${(new Date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    })}.</p>`, o = a => escalaDe(a, S.data.config);
    Object.assign(MODELOS, {
        indeterminado: {
            t: "Contrato de trabalho por prazo indeterminado",
            f: (t, s) => `<h2>Contrato individual de trabalho por prazo indeterminado</h2>${a(t, s)}\n      <p><b>1.</b> O(A) EMPREGADO(A) é admitido(a) em ${fd(t.admissao)} para exercer a função de <b>${esc(t.cargo || "—")}</b>${t.cbo ? ` (CBO ${esc(t.cbo)})` : ""}, por prazo indeterminado, obrigando-se a executar as atividades inerentes ao cargo.</p>\n      <p><b>2.</b> Salário mensal de <b>${brl(t.salario)}</b>, pago até o 5º dia útil do mês seguinte (CLT, art. 459, §1º).</p>\n      <p><b>3.</b> Jornada: ${esc((a => `${resumoEscala(o(a))} (${hm(semanalMin(o(a)))} semanais)`)(t))}, com intervalo para repouso e alimentação conforme o art. 71 da CLT. Horas extras só mediante autorização e com o adicional legal.</p>\n      <p><b>4.</b> O(A) EMPREGADO(A) poderá ser transferido(a) de setor ou loja da mesma empresa, na mesma cidade, sem prejuízo salarial (art. 469). Descontos legais e os autorizados por escrito poderão ser feitos no salário (art. 462).</p>\n      <p><b>5.</b> O(A) EMPREGADO(A) se compromete a cumprir o regulamento interno e a guardar sigilo sobre informações da empresa e de seus clientes.</p>${e(s)}`
        },
        prorrogacao: {
            t: "Prorrogação do contrato de experiência",
            f: (o, t) => {
                const s = pd(o.admissao), i = s ? addD(s, 44) : null, n = s ? addD(s, 89) : null;
                return `<h2>Termo de prorrogação do contrato de experiência</h2>${a(o, t)}\n      <p>As partes acima prorrogam, de comum acordo, o contrato de experiência iniciado em ${fd(o.admissao)}, cujo primeiro período termina em ${i ? i.toLocaleDateString("pt-BR") : "__/__/____"}, por mais 45 dias, encerrando-se em ${n ? n.toLocaleDateString("pt-BR") : "__/__/____"}, respeitado o limite de 90 dias e uma única prorrogação (CLT, arts. 445, parágrafo único, e 451).</p>\n      <p>Permanecem válidas todas as demais cláusulas do contrato original.</p>${e(t)}`;
            }
        },
        pedido_demissao: {
            t: "Pedido de demissão",
            f: (a, o) => `<h2>Pedido de demissão</h2><p>À ${esc(o.nome || S.tenant.nome)}, CNPJ ${esc(o.cnpj || "—")}.</p>\n      <p>Eu, <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "—")}, ocupante do cargo de ${esc(a.cargo || "—")}, admitido(a) em ${fd(a.admissao)}, comunico por livre e espontânea vontade o meu pedido de demissão.</p>\n      <p>Quanto ao aviso prévio (CLT, art. 487): ( ) cumprirei os 30 dias de aviso &nbsp; ( ) solicito a dispensa do cumprimento, ciente de que o período não trabalhado poderá ser descontado das verbas rescisórias, salvo se a empresa dispensar o desconto.</p>${e(o)}`
        },
        aviso_indenizado: {
            t: "Aviso prévio indenizado (empregador)",
            f: (a, o) => {
                const t = a.admissao ? Math.floor(diffD(pd(a.admissao), hoje()) / 365) : 0, s = Math.min(90, 30 + 3 * t);
                return `<h2>Aviso prévio indenizado</h2><p>Prezado(a) ${esc(a.nome)},</p>\n      <p>Comunicamos que, a partir de ${(new Date).toLocaleDateString("pt-BR")}, seu contrato de trabalho está rescindido sem justa causa, com aviso prévio <b>indenizado</b> de ${s} dias (30 dias + 3 por ano completo de serviço, Lei 12.506/2011), dispensado o cumprimento.</p>\n      <p>As verbas rescisórias serão pagas em até 10 dias a contar do término do contrato (CLT, art. 477, §6º). Compareça para o exame demissional e para a entrega dos documentos.</p>${e(o)}`;
            }
        },
        aviso_empregado: {
            t: "Aviso prévio trabalhado (empregado pede demissão)",
            f: (a, o) => `<h2>Aviso prévio do empregado</h2><p>À ${esc(o.nome || S.tenant.nome)}.</p>\n      <p>Eu, <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "—")}, comunico meu pedido de demissão e cumprirei o aviso prévio de 30 dias a partir de ${(new Date).toLocaleDateString("pt-BR")} (CLT, art. 487, II), encerrando o contrato em ${addD(hoje(), 29).toLocaleDateString("pt-BR")}.</p>${e(o)}`
        },
        autonomo: {
            t: "Contrato de prestação de serviços (autônomo)",
            f: (a, o) => `<h2>Contrato de prestação de serviços autônomos</h2><p><b>CONTRATANTE:</b> ${esc(o.nome || S.tenant.nome)}, CNPJ ${esc(o.cnpj || "—")}.</p><p><b>CONTRATADO(A):</b> ${esc(a.nome)}, CPF ${esc(a.cpf || "—")}, ${esc(a.endereco || "")} ${esc(a.cidade || "")}.</p>\n      <p><b>1. Objeto:</b> prestação de serviços de ${esc(a.cargo || "________________")}, com autonomia na forma de execução, sem exclusividade e sem subordinação, nos termos do art. 442-B da CLT.</p>\n      <p><b>2. Remuneração:</b> ${brl(a.salario)} por ${esc("________________")}, mediante recibo de pagamento a autônomo (RPA) ou nota fiscal, com as retenções legais (INSS e ISS, quando cabíveis).</p>\n      <p><b>3.</b> O(A) CONTRATADO(A) organiza o próprio tempo e meios de trabalho, podendo prestar serviços a terceiros. Não há controle de jornada.</p>\n      <p><b>4.</b> Vigência por prazo indeterminado, podendo ser encerrado por qualquer das partes com aviso de 15 dias.</p>\n      <p class="hint">Atenção: se houver subordinação, horário fixo e pessoalidade, a relação pode ser reconhecida como vínculo de emprego.</p>${e(o)}`
        },
        acordo_bh: {
            t: "Acordo individual de banco de horas",
            f: (o, t) => `<h2>Acordo individual de compensação — banco de horas</h2>${a(o, t)}\n      <p>As partes ajustam, por escrito, a compensação de horas em banco de horas (CLT, art. 59, §5º): as horas trabalhadas além da jornada serão compensadas com folgas ou redução de jornada no prazo máximo de <b>6 meses</b>.</p>\n      <p>Não compensadas no prazo, ou em caso de rescisão, as horas serão pagas como extras, com o adicional de no mínimo 50% (art. 59, §3º). A jornada diária não excederá 10 horas.</p>${e(t)}`
        },
        acordo_12x36: {
            t: "Acordo de jornada 12x36",
            f: (o, t) => `<h2>Acordo individual de jornada 12x36</h2>${a(o, t)}\n      <p>As partes ajustam, por acordo individual escrito, a jornada de 12 horas de trabalho seguidas por 36 horas ininterruptas de descanso, observados ou indenizados os intervalos para repouso e alimentação (CLT, art. 59-A).</p>\n      <p>A remuneração mensal abrange o descanso semanal remunerado e o descanso em feriados, considerando-se compensados os feriados e as prorrogações de trabalho noturno (art. 59-A, parágrafo único).</p>${e(t)}`
        }
    });
})(), Object.assign(MODELOS, MODELOS_NOVOS), delete MODELOS.acordo_bh, Object.entries({
    aviso_indenizado: "Desligamento e declarações",
    aviso_empregado: "Desligamento e declarações",
    autonomo: "Contratos de trabalho",
    acordo_12x36: "Aditivos e acordos"
}).forEach(([a, e]) => {
    MODELOS[a] && (MODELOS[a].g = e, MODELOS[a].cat = "Desligamento e declarações" === e ? "documento" : "contrato");
}), Object.values(MODELOS).forEach(a => {
    a.g || (a.g = "Termos e autorizações", a.cat = a.cat || "documento");
});

const CAMPOS_CAD = [ [ "cpf", "CPF" ], [ "rg", "RG" ], [ "pis", "PIS" ], [ "nascimento", "Nascimento" ], [ "telefone", "Telefone" ], [ "email", "E-mail" ], [ "endereco", "Endereço" ], [ "cep", "CEP" ], [ "cidade", "Cidade" ], [ "banco", "Banco/PIX" ] ], faltando = a => CAMPOS_CAD.filter(([e]) => !String(a[e] || "").trim()).map(a => a[1]), pctCadastro = a => Math.round(100 * (1 - faltando(a).length / CAMPOS_CAD.length));

function blocoCompletude(a) {
    const e = faltando(a), o = pctCadastro(a);
    return `<div style="margin-bottom:14px;padding:12px;border:1px solid var(--line);border-radius:10px"><div class="row"><b>Cadastro ${o}% completo</b><span class="sp"></span>${e.length && a.portal && a.portal.ativo && podeEditar() ? `<button class="btn ghost sm" onclick="pedirDados('${a.id}')">Pedir pelo portal</button>` : ""}</div>\n    <div class="bar" style="margin:8px 0 4px"><i style="width:${o}%;background:${100 === o ? "var(--ok)" : o >= 70 ? "var(--warn)" : "var(--bad)"}"></i></div>${e.length ? `<div class="hint">Faltam: ${e.join(", ")}</div>` : '<div class="hint">Todos os dados principais preenchidos.</div>'}</div>`;
}

function pedirDados(a) {
    const e = colabById(a), o = faltando(e);
    o.length && (S.data.chat.push({
        id: uid(),
        colabId: e.id,
        de: "rh",
        texto: `Olá, ${e.nome.split(" ")[0]}! Para completar seu cadastro, precisamos de: ${o.join(", ")}. Envie pelo portal, em Meu perfil > "Pedir alteração de dados". Obrigado!`,
        em: (new Date).toISOString(),
        por: S.user.nome,
        lido: !1
    }), save("chat"), audit(`Pediu dados pendentes a ${e.nome}`), toast("Pedido enviado pelo chat do portal."));
}

function lojasVisiveis() {
    const a = (S.data.users || []).find(a => a.id === S.user.id) || S.user, e = "gestor" === a.role && (a.lojas || []).length ? a.lojas : null;
    return e ? S.lojaSel && e.includes(S.lojaSel) ? [ S.lojaSel ] : e : S.lojaSel ? [ S.lojaSel ] : null;
}

function noEscopoLoja(a) {
    const e = lojasVisiveis();
    return !e || e.includes(a.loja);
}

function escolherLojasUsuario(a, e) {
    const o = S.data.users.find(e => e.id === a), t = S.data.config.lojas || [];
    modal(`Lojas de ${o.nome}`, `<p class="hint" style="margin-top:0">O gestor só verá funcionários, ponto e relatórios das lojas marcadas. Sem nenhuma marcada, vê todas.</p>${t.map(a => `<label class="check-row"><input type="checkbox" value="${a.id}" ${(o.lojas || []).includes(a.id) ? "checked" : ""}> <span>${esc(a.nome)}</span></label>`).join("")}`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="lu-ok">Salvar</button>',
        onMount: a => $("#lu-ok", a).onclick = () => {
            o.lojas = $$("input:checked", a).map(a => a.value), save("users"), audit(`Definiu as lojas do gestor ${o.nome}`), 
            closeModal(), toast("Lojas do gestor salvas."), e();
        }
    });
}

const espelhoAssinado = (a, e) => S.data.assin.find(o => o.colabId === a && "espelho" === o.tipo && o.ref === e);

function cobrarEspelhos(a, e) {
    const o = e.filter(e => !espelhoAssinado(e.id, a) && e.portal && e.portal.ativo);
    if (!o.length) return toast("Todos com acesso ao portal já assinaram.");
    o.forEach(e => S.data.chat.push({
        id: uid(),
        colabId: e.id,
        de: "rh",
        texto: `Olá, ${e.nome.split(" ")[0]}! O espelho de ponto de ${mesNome(a)} está disponível para assinatura no portal, em "Espelho de ponto". Confira e assine, por favor.`,
        em: (new Date).toISOString(),
        por: S.user.nome,
        lido: !1
    })), save("chat"), audit(`Cobrou assinatura do espelho de ${mesNome(a)} de ${o.length} funcionário(s)`), 
    toast(`Lembrete enviado para ${o.length} funcionário(s).`);
}

var qrcode = function() {
    var a = function(a, e) {
        var o = a, t = c[e], s = null, i = 0, n = null, r = [], d = {}, l = function(a, e) {
            s = function(a) {
                for (var e = new Array(a), o = 0; o < a; o += 1) {
                    e[o] = new Array(a);
                    for (var t = 0; t < a; t += 1) e[o][t] = null;
                }
                return e;
            }(i = 4 * o + 17), p(0, 0), p(i - 7, 0), p(0, i - 7), u(), m(), b(a, e), o >= 7 && v(a), 
            null == n && (n = h(o, t, r)), f(n, e);
        }, p = function(a, e) {
            for (var o = -1; o <= 7; o += 1) if (!(a + o <= -1 || i <= a + o)) for (var t = -1; t <= 7; t += 1) e + t <= -1 || i <= e + t || (s[a + o][e + t] = 0 <= o && o <= 6 && (0 == t || 6 == t) || 0 <= t && t <= 6 && (0 == o || 6 == o) || 2 <= o && o <= 4 && 2 <= t && t <= 4);
        }, m = function() {
            for (var a = 8; a < i - 8; a += 1) null == s[a][6] && (s[a][6] = a % 2 == 0);
            for (var e = 8; e < i - 8; e += 1) null == s[6][e] && (s[6][e] = e % 2 == 0);
        }, u = function() {
            for (var a = $.getPatternPosition(o), e = 0; e < a.length; e += 1) for (var t = 0; t < a.length; t += 1) {
                var i = a[e], n = a[t];
                if (null == s[i][n]) for (var r = -2; r <= 2; r += 1) for (var d = -2; d <= 2; d += 1) s[i + r][n + d] = -2 == r || 2 == r || -2 == d || 2 == d || 0 == r && 0 == d;
            }
        }, v = function(a) {
            for (var e = $.getBCHTypeNumber(o), t = 0; t < 18; t += 1) {
                var n = !a && 1 == (e >> t & 1);
                s[Math.floor(t / 3)][t % 3 + i - 8 - 3] = n;
            }
            for (t = 0; t < 18; t += 1) {
                n = !a && 1 == (e >> t & 1);
                s[t % 3 + i - 8 - 3][Math.floor(t / 3)] = n;
            }
        }, b = function(a, e) {
            for (var o = t << 3 | e, n = $.getBCHTypeInfo(o), r = 0; r < 15; r += 1) {
                var d = !a && 1 == (n >> r & 1);
                r < 6 ? s[r][8] = d : r < 8 ? s[r + 1][8] = d : s[i - 15 + r][8] = d;
            }
            for (r = 0; r < 15; r += 1) {
                d = !a && 1 == (n >> r & 1);
                r < 8 ? s[8][i - r - 1] = d : r < 9 ? s[8][15 - r - 1 + 1] = d : s[8][15 - r - 1] = d;
            }
            s[i - 8][8] = !a;
        }, f = function(a, e) {
            for (var o = -1, t = i - 1, n = 7, r = 0, d = $.getMaskFunction(e), l = i - 1; l > 0; l -= 2) for (6 == l && (l -= 1); ;) {
                for (var c = 0; c < 2; c += 1) if (null == s[t][l - c]) {
                    var p = !1;
                    r < a.length && (p = 1 == (a[r] >>> n & 1)), d(t, l - c) && (p = !p), s[t][l - c] = p, 
                    -1 == (n -= 1) && (r += 1, n = 7);
                }
                if ((t += o) < 0 || i <= t) {
                    t -= o, o = -o;
                    break;
                }
            }
        }, h = function(a, e, o) {
            for (var t = y.getRSBlocks(a, e), s = A(), i = 0; i < o.length; i += 1) {
                var n = o[i];
                s.put(n.getMode(), 4), s.put(n.getLength(), $.getLengthInBits(n.getMode(), a)), 
                n.write(s);
            }
            var r = 0;
            for (i = 0; i < t.length; i += 1) r += t[i].dataCount;
            if (s.getLengthInBits() > 8 * r) throw "code length overflow. (" + s.getLengthInBits() + ">" + 8 * r + ")";
            for (s.getLengthInBits() + 4 <= 8 * r && s.put(0, 4); s.getLengthInBits() % 8 != 0; ) s.putBit(!1);
            for (;!(s.getLengthInBits() >= 8 * r || (s.put(236, 8), s.getLengthInBits() >= 8 * r)); ) s.put(17, 8);
            return function(a, e) {
                for (var o = 0, t = 0, s = 0, i = new Array(e.length), n = new Array(e.length), r = 0; r < e.length; r += 1) {
                    var d = e[r].dataCount, l = e[r].totalCount - d;
                    t = Math.max(t, d), s = Math.max(s, l), i[r] = new Array(d);
                    for (var c = 0; c < i[r].length; c += 1) i[r][c] = 255 & a.getBuffer()[c + o];
                    o += d;
                    var p = $.getErrorCorrectPolynomial(l), m = S(i[r], p.getLength() - 1).mod(p);
                    for (n[r] = new Array(p.getLength() - 1), c = 0; c < n[r].length; c += 1) {
                        var u = c + m.getLength() - n[r].length;
                        n[r][c] = u >= 0 ? m.getAt(u) : 0;
                    }
                }
                var v = 0;
                for (c = 0; c < e.length; c += 1) v += e[c].totalCount;
                var b = new Array(v), f = 0;
                for (c = 0; c < t; c += 1) for (r = 0; r < e.length; r += 1) c < i[r].length && (b[f] = i[r][c], 
                f += 1);
                for (c = 0; c < s; c += 1) for (r = 0; r < e.length; r += 1) c < n[r].length && (b[f] = n[r][c], 
                f += 1);
                return b;
            }(s, t);
        };
        d.addData = function(a, e) {
            var o = null;
            switch (e = e || "Byte") {
              case "Numeric":
                o = E(a);
                break;

              case "Alphanumeric":
                o = C(a);
                break;

              case "Byte":
                o = w(a);
                break;

              case "Kanji":
                o = D(a);
                break;

              default:
                throw "mode:" + e;
            }
            r.push(o), n = null;
        }, d.isDark = function(a, e) {
            if (a < 0 || i <= a || e < 0 || i <= e) throw a + "," + e;
            return s[a][e];
        }, d.getModuleCount = function() {
            return i;
        }, d.make = function() {
            if (o < 1) {
                for (var a = 1; a < 40; a++) {
                    for (var e = y.getRSBlocks(a, t), s = A(), i = 0; i < r.length; i++) {
                        var n = r[i];
                        s.put(n.getMode(), 4), s.put(n.getLength(), $.getLengthInBits(n.getMode(), a)), 
                        n.write(s);
                    }
                    var c = 0;
                    for (i = 0; i < e.length; i++) c += e[i].dataCount;
                    if (s.getLengthInBits() <= 8 * c) break;
                }
                o = a;
            }
            l(!1, function() {
                for (var a = 0, e = 0, o = 0; o < 8; o += 1) {
                    l(!0, o);
                    var t = $.getLostPoint(d);
                    (0 == o || a > t) && (a = t, e = o);
                }
                return e;
            }());
        }, d.createTableTag = function(a, e) {
            a = a || 2;
            var o = "";
            o += '<table style="', o += " border-width: 0px; border-style: none;", o += " border-collapse: collapse;", 
            o += " padding: 0px; margin: " + (e = typeof e > "u" ? 4 * a : e) + "px;", o += '">', 
            o += "<tbody>";
            for (var t = 0; t < d.getModuleCount(); t += 1) {
                o += "<tr>";
                for (var s = 0; s < d.getModuleCount(); s += 1) o += '<td style="', o += " border-width: 0px; border-style: none;", 
                o += " border-collapse: collapse;", o += " padding: 0px; margin: 0px;", o += " width: " + a + "px;", 
                o += " height: " + a + "px;", o += " background-color: ", o += d.isDark(t, s) ? "#000000" : "#ffffff", 
                o += ";", o += '"/>';
                o += "</tr>";
            }
            return o += "</tbody>", o += "</table>";
        }, d.createSvgTag = function(a, e, o, t) {
            var s = {};
            "object" == typeof arguments[0] && (a = (s = arguments[0]).cellSize, e = s.margin, 
            o = s.alt, t = s.title), a = a || 2, e = typeof e > "u" ? 4 * a : e, (o = "string" == typeof o ? {
                text: o
            } : o || {}).text = o.text || null, o.id = o.text ? o.id || "qrcode-description" : null, 
            (t = "string" == typeof t ? {
                text: t
            } : t || {}).text = t.text || null, t.id = t.text ? t.id || "qrcode-title" : null;
            var i, n, r, l, c = d.getModuleCount() * a + 2 * e, p = "";
            for (l = "l" + a + ",0 0," + a + " -" + a + ",0 0,-" + a + "z ", p += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"', 
            p += s.scalable ? "" : ' width="' + c + 'px" height="' + c + 'px"', p += ' viewBox="0 0 ' + c + " " + c + '" ', 
            p += ' preserveAspectRatio="xMinYMin meet"', p += t.text || o.text ? ' role="img" aria-labelledby="' + g([ t.id, o.id ].join(" ").trim()) + '"' : "", 
            p += ">", p += t.text ? '<title id="' + g(t.id) + '">' + g(t.text) + "</title>" : "", 
            p += o.text ? '<description id="' + g(o.id) + '">' + g(o.text) + "</description>" : "", 
            p += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>', p += '<path d="', 
            n = 0; n < d.getModuleCount(); n += 1) for (r = n * a + e, i = 0; i < d.getModuleCount(); i += 1) d.isDark(n, i) && (p += "M" + (i * a + e) + "," + r + l);
            return p += '" stroke="transparent" fill="black"/>', p += "</svg>";
        }, d.createDataURL = function(a, e) {
            a = a || 2, e = typeof e > "u" ? 4 * a : e;
            var o = d.getModuleCount() * a + 2 * e, t = e, s = o - e;
            return M(o, o, function(e, o) {
                if (t <= e && e < s && t <= o && o < s) {
                    var i = Math.floor((e - t) / a), n = Math.floor((o - t) / a);
                    return d.isDark(n, i) ? 0 : 1;
                }
                return 1;
            });
        }, d.createImgTag = function(a, e, o) {
            a = a || 2, e = typeof e > "u" ? 4 * a : e;
            var t = d.getModuleCount() * a + 2 * e, s = "";
            return s += "<img", s += ' src="', s += d.createDataURL(a, e), s += '"', s += ' width="', 
            s += t, s += '"', s += ' height="', s += t, s += '"', o && (s += ' alt="', s += g(o), 
            s += '"'), s += "/>";
        };
        var g = function(a) {
            for (var e = "", o = 0; o < a.length; o += 1) {
                var t = a.charAt(o);
                switch (t) {
                  case "<":
                    e += "&lt;";
                    break;

                  case ">":
                    e += "&gt;";
                    break;

                  case "&":
                    e += "&amp;";
                    break;

                  case '"':
                    e += "&quot;";
                    break;

                  default:
                    e += t;
                }
            }
            return e;
        };
        return d.createASCII = function(a, e) {
            if ((a = a || 1) < 2) return function(a) {
                a = typeof a > "u" ? 2 : a;
                var e, o, t, s, i, n = 1 * d.getModuleCount() + 2 * a, r = a, l = n - a, c = {
                    "██": "█",
                    "█ ": "▀",
                    " █": "▄",
                    "  ": " "
                }, p = {
                    "██": "▀",
                    "█ ": "▀",
                    " █": " ",
                    "  ": " "
                }, m = "";
                for (e = 0; e < n; e += 2) {
                    for (t = Math.floor((e - r) / 1), s = Math.floor((e + 1 - r) / 1), o = 0; o < n; o += 1) i = "█", 
                    r <= o && o < l && r <= e && e < l && d.isDark(t, Math.floor((o - r) / 1)) && (i = " "), 
                    r <= o && o < l && r <= e + 1 && e + 1 < l && d.isDark(s, Math.floor((o - r) / 1)) ? i += " " : i += "█", 
                    m += a < 1 && e + 1 >= l ? p[i] : c[i];
                    m += "\n";
                }
                return n % 2 && a > 0 ? m.substring(0, m.length - n - 1) + Array(n + 1).join("▀") : m.substring(0, m.length - 1);
            }(e);
            a -= 1, e = typeof e > "u" ? 2 * a : e;
            var o, t, s, i, n = d.getModuleCount() * a + 2 * e, r = e, l = n - e, c = Array(a + 1).join("██"), p = Array(a + 1).join("  "), m = "", u = "";
            for (o = 0; o < n; o += 1) {
                for (s = Math.floor((o - r) / a), u = "", t = 0; t < n; t += 1) i = 1, r <= t && t < l && r <= o && o < l && d.isDark(s, Math.floor((t - r) / a)) && (i = 0), 
                u += i ? c : p;
                for (s = 0; s < a; s += 1) m += u + "\n";
            }
            return m.substring(0, m.length - 1);
        }, d.renderTo2dContext = function(a, e) {
            e = e || 2;
            for (var o = d.getModuleCount(), t = 0; t < o; t++) for (var s = 0; s < o; s++) a.fillStyle = d.isDark(t, s) ? "black" : "white", 
            a.fillRect(t * e, s * e, e, e);
        }, d;
    };
    a.stringToBytesFuncs = {
        default: function(a) {
            for (var e = [], o = 0; o < a.length; o += 1) {
                var t = a.charCodeAt(o);
                e.push(255 & t);
            }
            return e;
        }
    }, a.stringToBytes = a.stringToBytesFuncs.default, a.createStringToBytes = function(a, e) {
        var o = function() {
            for (var o = I(a), t = function() {
                var a = o.read();
                if (-1 == a) throw "eof";
                return a;
            }, s = 0, i = {}; ;) {
                var n = o.read();
                if (-1 == n) break;
                var r = t(), d = t() << 8 | t();
                i[String.fromCharCode(n << 8 | r)] = d, s += 1;
            }
            if (s != e) throw s + " != " + e;
            return i;
        }();
        return function(a) {
            for (var e = [], t = 0; t < a.length; t += 1) {
                var s = a.charCodeAt(t);
                if (s < 128) e.push(s); else {
                    var i = o[a.charAt(t)];
                    "number" == typeof i ? (255 & i) == i ? e.push(i) : (e.push(i >>> 8), e.push(255 & i)) : e.push(63);
                }
            }
            return e;
        };
    };
    var e, o, t, s, i, n = 1, r = 2, d = 4, l = 8, c = {
        L: 1,
        M: 0,
        Q: 3,
        H: 2
    }, p = 0, m = 1, u = 2, v = 3, b = 4, f = 5, h = 6, g = 7, $ = (e = [ [], [ 6, 18 ], [ 6, 22 ], [ 6, 26 ], [ 6, 30 ], [ 6, 34 ], [ 6, 22, 38 ], [ 6, 24, 42 ], [ 6, 26, 46 ], [ 6, 28, 50 ], [ 6, 30, 54 ], [ 6, 32, 58 ], [ 6, 34, 62 ], [ 6, 26, 46, 66 ], [ 6, 26, 48, 70 ], [ 6, 26, 50, 74 ], [ 6, 30, 54, 78 ], [ 6, 30, 56, 82 ], [ 6, 30, 58, 86 ], [ 6, 34, 62, 90 ], [ 6, 28, 50, 72, 94 ], [ 6, 26, 50, 74, 98 ], [ 6, 30, 54, 78, 102 ], [ 6, 28, 54, 80, 106 ], [ 6, 32, 58, 84, 110 ], [ 6, 30, 58, 86, 114 ], [ 6, 34, 62, 90, 118 ], [ 6, 26, 50, 74, 98, 122 ], [ 6, 30, 54, 78, 102, 126 ], [ 6, 26, 52, 78, 104, 130 ], [ 6, 30, 56, 82, 108, 134 ], [ 6, 34, 60, 86, 112, 138 ], [ 6, 30, 58, 86, 114, 142 ], [ 6, 34, 62, 90, 118, 146 ], [ 6, 30, 54, 78, 102, 126, 150 ], [ 6, 24, 50, 76, 102, 128, 154 ], [ 6, 28, 54, 80, 106, 132, 158 ], [ 6, 32, 58, 84, 110, 136, 162 ], [ 6, 26, 54, 82, 110, 138, 166 ], [ 6, 30, 58, 86, 114, 142, 170 ] ], 
    o = 1335, t = 7973, i = function(a) {
        for (var e = 0; 0 != a; ) e += 1, a >>>= 1;
        return e;
    }, (s = {}).getBCHTypeInfo = function(a) {
        for (var e = a << 10; i(e) - i(o) >= 0; ) e ^= o << i(e) - i(o);
        return 21522 ^ (a << 10 | e);
    }, s.getBCHTypeNumber = function(a) {
        for (var e = a << 12; i(e) - i(t) >= 0; ) e ^= t << i(e) - i(t);
        return a << 12 | e;
    }, s.getPatternPosition = function(a) {
        return e[a - 1];
    }, s.getMaskFunction = function(a) {
        switch (a) {
          case p:
            return function(a, e) {
                return (a + e) % 2 == 0;
            };

          case m:
            return function(a, e) {
                return a % 2 == 0;
            };

          case u:
            return function(a, e) {
                return e % 3 == 0;
            };

          case v:
            return function(a, e) {
                return (a + e) % 3 == 0;
            };

          case b:
            return function(a, e) {
                return (Math.floor(a / 2) + Math.floor(e / 3)) % 2 == 0;
            };

          case f:
            return function(a, e) {
                return a * e % 2 + a * e % 3 == 0;
            };

          case h:
            return function(a, e) {
                return (a * e % 2 + a * e % 3) % 2 == 0;
            };

          case g:
            return function(a, e) {
                return (a * e % 3 + (a + e) % 2) % 2 == 0;
            };

          default:
            throw "bad maskPattern:" + a;
        }
    }, s.getErrorCorrectPolynomial = function(a) {
        for (var e = S([ 1 ], 0), o = 0; o < a; o += 1) e = e.multiply(S([ 1, x.gexp(o) ], 0));
        return e;
    }, s.getLengthInBits = function(a, e) {
        if (1 <= e && e < 10) switch (a) {
          case n:
            return 10;

          case r:
            return 9;

          case d:
          case l:
            return 8;

          default:
            throw "mode:" + a;
        } else if (e < 27) switch (a) {
          case n:
            return 12;

          case r:
            return 11;

          case d:
            return 16;

          case l:
            return 10;

          default:
            throw "mode:" + a;
        } else {
            if (!(e < 41)) throw "type:" + e;
            switch (a) {
              case n:
                return 14;

              case r:
                return 13;

              case d:
                return 16;

              case l:
                return 12;

              default:
                throw "mode:" + a;
            }
        }
    }, s.getLostPoint = function(a) {
        for (var e = a.getModuleCount(), o = 0, t = 0; t < e; t += 1) for (var s = 0; s < e; s += 1) {
            for (var i = 0, n = a.isDark(t, s), r = -1; r <= 1; r += 1) if (!(t + r < 0 || e <= t + r)) for (var d = -1; d <= 1; d += 1) s + d < 0 || e <= s + d || 0 == r && 0 == d || n == a.isDark(t + r, s + d) && (i += 1);
            i > 5 && (o += 3 + i - 5);
        }
        for (t = 0; t < e - 1; t += 1) for (s = 0; s < e - 1; s += 1) {
            var l = 0;
            a.isDark(t, s) && (l += 1), a.isDark(t + 1, s) && (l += 1), a.isDark(t, s + 1) && (l += 1), 
            a.isDark(t + 1, s + 1) && (l += 1), (0 == l || 4 == l) && (o += 3);
        }
        for (t = 0; t < e; t += 1) for (s = 0; s < e - 6; s += 1) a.isDark(t, s) && !a.isDark(t, s + 1) && a.isDark(t, s + 2) && a.isDark(t, s + 3) && a.isDark(t, s + 4) && !a.isDark(t, s + 5) && a.isDark(t, s + 6) && (o += 40);
        for (s = 0; s < e; s += 1) for (t = 0; t < e - 6; t += 1) a.isDark(t, s) && !a.isDark(t + 1, s) && a.isDark(t + 2, s) && a.isDark(t + 3, s) && a.isDark(t + 4, s) && !a.isDark(t + 5, s) && a.isDark(t + 6, s) && (o += 40);
        var c = 0;
        for (s = 0; s < e; s += 1) for (t = 0; t < e; t += 1) a.isDark(t, s) && (c += 1);
        return o += Math.abs(100 * c / e / e - 50) / 5 * 10;
    }, s), x = function() {
        for (var a = new Array(256), e = new Array(256), o = 0; o < 8; o += 1) a[o] = 1 << o;
        for (o = 8; o < 256; o += 1) a[o] = a[o - 4] ^ a[o - 5] ^ a[o - 6] ^ a[o - 8];
        for (o = 0; o < 255; o += 1) e[a[o]] = o;
        var t = {
            glog: function(a) {
                if (a < 1) throw "glog(" + a + ")";
                return e[a];
            },
            gexp: function(e) {
                for (;e < 0; ) e += 255;
                for (;e >= 256; ) e -= 255;
                return a[e];
            }
        };
        return t;
    }();
    function S(a, e) {
        if (typeof a.length > "u") throw a.length + "/" + e;
        var o = function() {
            for (var o = 0; o < a.length && 0 == a[o]; ) o += 1;
            for (var t = new Array(a.length - o + e), s = 0; s < a.length - o; s += 1) t[s] = a[s + o];
            return t;
        }(), t = {
            getAt: function(a) {
                return o[a];
            },
            getLength: function() {
                return o.length;
            },
            multiply: function(a) {
                for (var e = new Array(t.getLength() + a.getLength() - 1), o = 0; o < t.getLength(); o += 1) for (var s = 0; s < a.getLength(); s += 1) e[o + s] ^= x.gexp(x.glog(t.getAt(o)) + x.glog(a.getAt(s)));
                return S(e, 0);
            },
            mod: function(a) {
                if (t.getLength() - a.getLength() < 0) return t;
                for (var e = x.glog(t.getAt(0)) - x.glog(a.getAt(0)), o = new Array(t.getLength()), s = 0; s < t.getLength(); s += 1) o[s] = t.getAt(s);
                for (s = 0; s < a.getLength(); s += 1) o[s] ^= x.gexp(x.glog(a.getAt(s)) + e);
                return S(o, 0).mod(a);
            }
        };
        return t;
    }
    var y = function() {
        var a = [ [ 1, 26, 19 ], [ 1, 26, 16 ], [ 1, 26, 13 ], [ 1, 26, 9 ], [ 1, 44, 34 ], [ 1, 44, 28 ], [ 1, 44, 22 ], [ 1, 44, 16 ], [ 1, 70, 55 ], [ 1, 70, 44 ], [ 2, 35, 17 ], [ 2, 35, 13 ], [ 1, 100, 80 ], [ 2, 50, 32 ], [ 2, 50, 24 ], [ 4, 25, 9 ], [ 1, 134, 108 ], [ 2, 67, 43 ], [ 2, 33, 15, 2, 34, 16 ], [ 2, 33, 11, 2, 34, 12 ], [ 2, 86, 68 ], [ 4, 43, 27 ], [ 4, 43, 19 ], [ 4, 43, 15 ], [ 2, 98, 78 ], [ 4, 49, 31 ], [ 2, 32, 14, 4, 33, 15 ], [ 4, 39, 13, 1, 40, 14 ], [ 2, 121, 97 ], [ 2, 60, 38, 2, 61, 39 ], [ 4, 40, 18, 2, 41, 19 ], [ 4, 40, 14, 2, 41, 15 ], [ 2, 146, 116 ], [ 3, 58, 36, 2, 59, 37 ], [ 4, 36, 16, 4, 37, 17 ], [ 4, 36, 12, 4, 37, 13 ], [ 2, 86, 68, 2, 87, 69 ], [ 4, 69, 43, 1, 70, 44 ], [ 6, 43, 19, 2, 44, 20 ], [ 6, 43, 15, 2, 44, 16 ], [ 4, 101, 81 ], [ 1, 80, 50, 4, 81, 51 ], [ 4, 50, 22, 4, 51, 23 ], [ 3, 36, 12, 8, 37, 13 ], [ 2, 116, 92, 2, 117, 93 ], [ 6, 58, 36, 2, 59, 37 ], [ 4, 46, 20, 6, 47, 21 ], [ 7, 42, 14, 4, 43, 15 ], [ 4, 133, 107 ], [ 8, 59, 37, 1, 60, 38 ], [ 8, 44, 20, 4, 45, 21 ], [ 12, 33, 11, 4, 34, 12 ], [ 3, 145, 115, 1, 146, 116 ], [ 4, 64, 40, 5, 65, 41 ], [ 11, 36, 16, 5, 37, 17 ], [ 11, 36, 12, 5, 37, 13 ], [ 5, 109, 87, 1, 110, 88 ], [ 5, 65, 41, 5, 66, 42 ], [ 5, 54, 24, 7, 55, 25 ], [ 11, 36, 12, 7, 37, 13 ], [ 5, 122, 98, 1, 123, 99 ], [ 7, 73, 45, 3, 74, 46 ], [ 15, 43, 19, 2, 44, 20 ], [ 3, 45, 15, 13, 46, 16 ], [ 1, 135, 107, 5, 136, 108 ], [ 10, 74, 46, 1, 75, 47 ], [ 1, 50, 22, 15, 51, 23 ], [ 2, 42, 14, 17, 43, 15 ], [ 5, 150, 120, 1, 151, 121 ], [ 9, 69, 43, 4, 70, 44 ], [ 17, 50, 22, 1, 51, 23 ], [ 2, 42, 14, 19, 43, 15 ], [ 3, 141, 113, 4, 142, 114 ], [ 3, 70, 44, 11, 71, 45 ], [ 17, 47, 21, 4, 48, 22 ], [ 9, 39, 13, 16, 40, 14 ], [ 3, 135, 107, 5, 136, 108 ], [ 3, 67, 41, 13, 68, 42 ], [ 15, 54, 24, 5, 55, 25 ], [ 15, 43, 15, 10, 44, 16 ], [ 4, 144, 116, 4, 145, 117 ], [ 17, 68, 42 ], [ 17, 50, 22, 6, 51, 23 ], [ 19, 46, 16, 6, 47, 17 ], [ 2, 139, 111, 7, 140, 112 ], [ 17, 74, 46 ], [ 7, 54, 24, 16, 55, 25 ], [ 34, 37, 13 ], [ 4, 151, 121, 5, 152, 122 ], [ 4, 75, 47, 14, 76, 48 ], [ 11, 54, 24, 14, 55, 25 ], [ 16, 45, 15, 14, 46, 16 ], [ 6, 147, 117, 4, 148, 118 ], [ 6, 73, 45, 14, 74, 46 ], [ 11, 54, 24, 16, 55, 25 ], [ 30, 46, 16, 2, 47, 17 ], [ 8, 132, 106, 4, 133, 107 ], [ 8, 75, 47, 13, 76, 48 ], [ 7, 54, 24, 22, 55, 25 ], [ 22, 45, 15, 13, 46, 16 ], [ 10, 142, 114, 2, 143, 115 ], [ 19, 74, 46, 4, 75, 47 ], [ 28, 50, 22, 6, 51, 23 ], [ 33, 46, 16, 4, 47, 17 ], [ 8, 152, 122, 4, 153, 123 ], [ 22, 73, 45, 3, 74, 46 ], [ 8, 53, 23, 26, 54, 24 ], [ 12, 45, 15, 28, 46, 16 ], [ 3, 147, 117, 10, 148, 118 ], [ 3, 73, 45, 23, 74, 46 ], [ 4, 54, 24, 31, 55, 25 ], [ 11, 45, 15, 31, 46, 16 ], [ 7, 146, 116, 7, 147, 117 ], [ 21, 73, 45, 7, 74, 46 ], [ 1, 53, 23, 37, 54, 24 ], [ 19, 45, 15, 26, 46, 16 ], [ 5, 145, 115, 10, 146, 116 ], [ 19, 75, 47, 10, 76, 48 ], [ 15, 54, 24, 25, 55, 25 ], [ 23, 45, 15, 25, 46, 16 ], [ 13, 145, 115, 3, 146, 116 ], [ 2, 74, 46, 29, 75, 47 ], [ 42, 54, 24, 1, 55, 25 ], [ 23, 45, 15, 28, 46, 16 ], [ 17, 145, 115 ], [ 10, 74, 46, 23, 75, 47 ], [ 10, 54, 24, 35, 55, 25 ], [ 19, 45, 15, 35, 46, 16 ], [ 17, 145, 115, 1, 146, 116 ], [ 14, 74, 46, 21, 75, 47 ], [ 29, 54, 24, 19, 55, 25 ], [ 11, 45, 15, 46, 46, 16 ], [ 13, 145, 115, 6, 146, 116 ], [ 14, 74, 46, 23, 75, 47 ], [ 44, 54, 24, 7, 55, 25 ], [ 59, 46, 16, 1, 47, 17 ], [ 12, 151, 121, 7, 152, 122 ], [ 12, 75, 47, 26, 76, 48 ], [ 39, 54, 24, 14, 55, 25 ], [ 22, 45, 15, 41, 46, 16 ], [ 6, 151, 121, 14, 152, 122 ], [ 6, 75, 47, 34, 76, 48 ], [ 46, 54, 24, 10, 55, 25 ], [ 2, 45, 15, 64, 46, 16 ], [ 17, 152, 122, 4, 153, 123 ], [ 29, 74, 46, 14, 75, 47 ], [ 49, 54, 24, 10, 55, 25 ], [ 24, 45, 15, 46, 46, 16 ], [ 4, 152, 122, 18, 153, 123 ], [ 13, 74, 46, 32, 75, 47 ], [ 48, 54, 24, 14, 55, 25 ], [ 42, 45, 15, 32, 46, 16 ], [ 20, 147, 117, 4, 148, 118 ], [ 40, 75, 47, 7, 76, 48 ], [ 43, 54, 24, 22, 55, 25 ], [ 10, 45, 15, 67, 46, 16 ], [ 19, 148, 118, 6, 149, 119 ], [ 18, 75, 47, 31, 76, 48 ], [ 34, 54, 24, 34, 55, 25 ], [ 20, 45, 15, 61, 46, 16 ] ], e = function(a, e) {
            var o = {};
            return o.totalCount = a, o.dataCount = e, o;
        }, o = {};
        return o.getRSBlocks = function(o, t) {
            var s = function(e, o) {
                switch (o) {
                  case c.L:
                    return a[4 * (e - 1) + 0];

                  case c.M:
                    return a[4 * (e - 1) + 1];

                  case c.Q:
                    return a[4 * (e - 1) + 2];

                  case c.H:
                    return a[4 * (e - 1) + 3];

                  default:
                    return;
                }
            }(o, t);
            if (typeof s > "u") throw "bad rs block @ typeNumber:" + o + "/errorCorrectionLevel:" + t;
            for (var i = s.length / 3, n = [], r = 0; r < i; r += 1) for (var d = s[3 * r + 0], l = s[3 * r + 1], p = s[3 * r + 2], m = 0; m < d; m += 1) n.push(e(l, p));
            return n;
        }, o;
    }(), A = function() {
        var a = [], e = 0, o = {
            getBuffer: function() {
                return a;
            },
            getAt: function(e) {
                var o = Math.floor(e / 8);
                return 1 == (a[o] >>> 7 - e % 8 & 1);
            },
            put: function(a, e) {
                for (var t = 0; t < e; t += 1) o.putBit(1 == (a >>> e - t - 1 & 1));
            },
            getLengthInBits: function() {
                return e;
            },
            putBit: function(o) {
                var t = Math.floor(e / 8);
                a.length <= t && a.push(0), o && (a[t] |= 128 >>> e % 8), e += 1;
            }
        };
        return o;
    }, E = function(a) {
        var e = n, o = a, t = {
            getMode: function() {
                return e;
            },
            getLength: function(a) {
                return o.length;
            },
            write: function(a) {
                for (var e = o, t = 0; t + 2 < e.length; ) a.put(s(e.substring(t, t + 3)), 10), 
                t += 3;
                t < e.length && (e.length - t == 1 ? a.put(s(e.substring(t, t + 1)), 4) : e.length - t == 2 && a.put(s(e.substring(t, t + 2)), 7));
            }
        }, s = function(a) {
            for (var e = 0, o = 0; o < a.length; o += 1) e = 10 * e + i(a.charAt(o));
            return e;
        }, i = function(a) {
            if ("0" <= a && a <= "9") return a.charCodeAt(0) - 48;
            throw "illegal char :" + a;
        };
        return t;
    }, C = function(a) {
        var e = r, o = a, t = {
            getMode: function() {
                return e;
            },
            getLength: function(a) {
                return o.length;
            },
            write: function(a) {
                for (var e = o, t = 0; t + 1 < e.length; ) a.put(45 * s(e.charAt(t)) + s(e.charAt(t + 1)), 11), 
                t += 2;
                t < e.length && a.put(s(e.charAt(t)), 6);
            }
        }, s = function(a) {
            if ("0" <= a && a <= "9") return a.charCodeAt(0) - 48;
            if ("A" <= a && a <= "Z") return a.charCodeAt(0) - 65 + 10;
            switch (a) {
              case " ":
                return 36;

              case "$":
                return 37;

              case "%":
                return 38;

              case "*":
                return 39;

              case "+":
                return 40;

              case "-":
                return 41;

              case ".":
                return 42;

              case "/":
                return 43;

              case ":":
                return 44;

              default:
                throw "illegal char :" + a;
            }
        };
        return t;
    }, w = function(e) {
        var o = d, t = a.stringToBytes(e), s = {
            getMode: function() {
                return o;
            },
            getLength: function(a) {
                return t.length;
            },
            write: function(a) {
                for (var e = 0; e < t.length; e += 1) a.put(t[e], 8);
            }
        };
        return s;
    }, D = function(e) {
        var o = l, t = a.stringToBytesFuncs.SJIS;
        if (!t) throw "sjis not supported.";
        !function(a, e) {
            var o = t("友");
            if (2 != o.length || 38726 != (o[0] << 8 | o[1])) throw "sjis not supported.";
        }();
        var s = t(e), i = {
            getMode: function() {
                return o;
            },
            getLength: function(a) {
                return ~~(s.length / 2);
            },
            write: function(a) {
                for (var e = s, o = 0; o + 1 < e.length; ) {
                    var t = (255 & e[o]) << 8 | 255 & e[o + 1];
                    if (33088 <= t && t <= 40956) t -= 33088; else {
                        if (!(57408 <= t && t <= 60351)) throw "illegal char at " + (o + 1) + "/" + t;
                        t -= 49472;
                    }
                    t = 192 * (t >>> 8 & 255) + (255 & t), a.put(t, 13), o += 2;
                }
                if (o < e.length) throw "illegal char at " + (o + 1);
            }
        };
        return i;
    }, k = function() {
        var a = [], e = {
            writeByte: function(e) {
                a.push(255 & e);
            },
            writeShort: function(a) {
                e.writeByte(a), e.writeByte(a >>> 8);
            },
            writeBytes: function(a, o, t) {
                o = o || 0, t = t || a.length;
                for (var s = 0; s < t; s += 1) e.writeByte(a[s + o]);
            },
            writeString: function(a) {
                for (var o = 0; o < a.length; o += 1) e.writeByte(a.charCodeAt(o));
            },
            toByteArray: function() {
                return a;
            },
            toString: function() {
                var e = "";
                e += "[";
                for (var o = 0; o < a.length; o += 1) o > 0 && (e += ","), e += a[o];
                return e += "]";
            }
        };
        return e;
    }, I = function(a) {
        var e = a, o = 0, t = 0, s = 0, i = {
            read: function() {
                for (;s < 8; ) {
                    if (o >= e.length) {
                        if (0 == s) return -1;
                        throw "unexpected end of file./" + s;
                    }
                    var a = e.charAt(o);
                    if (o += 1, "=" == a) return s = 0, -1;
                    a.match(/^\s$/) || (t = t << 6 | n(a.charCodeAt(0)), s += 6);
                }
                var i = t >>> s - 8 & 255;
                return s -= 8, i;
            }
        }, n = function(a) {
            if (65 <= a && a <= 90) return a - 65;
            if (97 <= a && a <= 122) return a - 97 + 26;
            if (48 <= a && a <= 57) return a - 48 + 52;
            if (43 == a) return 62;
            if (47 == a) return 63;
            throw "c:" + a;
        };
        return i;
    }, M = function(a, e, o) {
        for (var t = function(a, e) {
            var o = a, t = e, s = new Array(a * e), i = {
                setPixel: function(a, e, t) {
                    s[e * o + a] = t;
                },
                write: function(a) {
                    a.writeString("GIF87a"), a.writeShort(o), a.writeShort(t), a.writeByte(128), a.writeByte(0), 
                    a.writeByte(0), a.writeByte(0), a.writeByte(0), a.writeByte(0), a.writeByte(255), 
                    a.writeByte(255), a.writeByte(255), a.writeString(","), a.writeShort(0), a.writeShort(0), 
                    a.writeShort(o), a.writeShort(t), a.writeByte(0);
                    var e = n(2);
                    a.writeByte(2);
                    for (var s = 0; e.length - s > 255; ) a.writeByte(255), a.writeBytes(e, s, 255), 
                    s += 255;
                    a.writeByte(e.length - s), a.writeBytes(e, s, e.length - s), a.writeByte(0), a.writeString(";");
                }
            }, n = function(a) {
                for (var e = 1 << a, o = 1 + (1 << a), t = a + 1, i = r(), n = 0; n < e; n += 1) i.add(String.fromCharCode(n));
                i.add(String.fromCharCode(e)), i.add(String.fromCharCode(o));
                var d = k(), l = function(a) {
                    var e = a, o = 0, t = 0, s = {
                        write: function(a, s) {
                            if (a >>> s) throw "length over";
                            for (;o + s >= 8; ) e.writeByte(255 & (a << o | t)), s -= 8 - o, a >>>= 8 - o, t = 0, 
                            o = 0;
                            t |= a << o, o += s;
                        },
                        flush: function() {
                            o > 0 && e.writeByte(t);
                        }
                    };
                    return s;
                }(d);
                l.write(e, t);
                var c = 0, p = String.fromCharCode(s[c]);
                for (c += 1; c < s.length; ) {
                    var m = String.fromCharCode(s[c]);
                    c += 1, i.contains(p + m) ? p += m : (l.write(i.indexOf(p), t), i.size() < 4095 && (i.size() == 1 << t && (t += 1), 
                    i.add(p + m)), p = m);
                }
                return l.write(i.indexOf(p), t), l.write(o, t), l.flush(), d.toByteArray();
            }, r = function() {
                var a = {}, e = 0, o = {
                    add: function(t) {
                        if (o.contains(t)) throw "dup key:" + t;
                        a[t] = e, e += 1;
                    },
                    size: function() {
                        return e;
                    },
                    indexOf: function(e) {
                        return a[e];
                    },
                    contains: function(e) {
                        return typeof a[e] < "u";
                    }
                };
                return o;
            };
            return i;
        }(a, e), s = 0; s < e; s += 1) for (var i = 0; i < a; i += 1) t.setPixel(i, s, o(i, s));
        var n = k();
        t.write(n);
        for (var r = function() {
            var a = 0, e = 0, o = 0, t = "", s = {}, i = function(a) {
                t += String.fromCharCode(n(63 & a));
            }, n = function(a) {
                if (!(a < 0)) {
                    if (a < 26) return 65 + a;
                    if (a < 52) return a - 26 + 97;
                    if (a < 62) return a - 52 + 48;
                    if (62 == a) return 43;
                    if (63 == a) return 47;
                }
                throw "n:" + a;
            };
            return s.writeByte = function(t) {
                for (a = a << 8 | 255 & t, e += 8, o += 1; e >= 6; ) i(a >>> e - 6), e -= 6;
            }, s.flush = function() {
                if (e > 0 && (i(a << 6 - e), a = 0, e = 0), o % 3 != 0) for (var s = 3 - o % 3, n = 0; n < s; n += 1) t += "=";
            }, s.toString = function() {
                return t;
            }, s;
        }(), d = n.toByteArray(), l = 0; l < d.length; l += 1) r.writeByte(d[l]);
        return r.flush(), "data:image/gif;base64," + r;
    };
    return a;
}();
