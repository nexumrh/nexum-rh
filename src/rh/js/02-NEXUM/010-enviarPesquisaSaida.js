function enviarPesquisaSaida(a) {
    return a.portal && a.portal.uid ? (S.data.saidas || []).some(e => e.colabId === a.id && "enviada" === e.status) ? toast("A pesquisa já foi enviada e aguarda resposta.") : (S.data.saidas = [ ...S.data.saidas || [], {
        id: uid(),
        colabId: a.id,
        nome: a.nome,
        status: "enviada",
        enviadaEm: (new Date).toISOString(),
        por: S.user.nome
    } ], save("saidas"), audit(`Enviou a pesquisa de desligamento para ${a.nome}`), 
    void toast("Pesquisa enviada ao portal do funcionário.")) : toast("Este funcionário não tem acesso ao portal.", !0);
}

function sincSaidas() {
    let a = !1;
    if ((S.data.saidas || []).filter(a => "respondida" === a.status && !a.importada).forEach(e => {
        const o = colabById(e.colabId), t = e.respostas || {};
        o && (o.saida || (o.saida = {
            motivo: t.motivo || "Outro",
            voltaria: t.voltaria || "talvez",
            notaEmpresa: +t.notaEmpresa || 0,
            notaGestao: +t.notaGestao || 0,
            comentario: t.comentario || "",
            em: String(e.respondidaEm || "").slice(0, 10),
            por: "respondida no portal"
        }, a = !0), e.importada = !0);
    }), a && save("colab"), (S.data.saidas || []).some(a => a.importada && "respondida" === a.status)) {
        const a = JSON.stringify(S.data.saidas);
        a !== S._saidasSinc && (S._saidasSinc = a, save("saidas"));
    }
}

{
    const a = entrevistaSaida;
    entrevistaSaida = function(e) {
        a(e), setTimeout(() => {
            const a = $(".modal-f");
            a && e.portal && e.portal.uid && !$("#sd-pt") && (a.insertAdjacentHTML("afterbegin", '<button class="btn ghost" id="sd-pt" style="margin-right:auto">Enviar para responder no portal</button>'), 
            $("#sd-pt").onclick = () => {
                enviarPesquisaSaida(e), closeModal();
            });
        }, 30);
    };
}

setInterval(() => {
    try {
        S.user && S.data && S.data.saidas && podeEditar() && sincSaidas();
    } catch (a) {}
}, 8e3);

{
    const a = alertasGerais;
    alertasGerais = function() {
        const e = a();
        try {
            S.data.colab.filter(a => "desligado" === a.status && itensPend(a).length && a.desligamento >= iso(addD(hoje(), -60))).forEach(a => e.push({
                p: 1,
                t: `${a.nome} não devolveu ${itensPend(a).length} item(ns) da empresa`,
                s: itensPend(a).map(a => a.item).join(", "),
                cls: "warn",
                v: "patri"
            })), (S.data.consig || []).filter(a => "ativo" === a.situacao && "desligado" === (colabById(a.colabId) || {}).status && sitParc(a).saldo > 0).forEach(a => e.push({
                p: 0,
                t: `Consignado de ${nomeC(a.colabId)} (desligado)`,
                s: `Informe o banco ${a.banco} e marque como quitado ou suspenso`,
                cls: "bad",
                v: "consig"
            }));
            {
                const a = new Set;
                alertasJornada(14).filter(e => "bad" === e.cls && !a.has(e.c.id + e.t) && a.add(e.c.id + e.t)).slice(0, 5).forEach(a => e.push({
                    p: 2,
                    t: `${a.c.nome}: ${a.t.toLowerCase()}`,
                    s: a.s,
                    cls: "bad",
                    v: "escdom"
                }));
            }
        } catch (a) {}
        return e.sort((a, e) => a.p - e.p);
    };
}

async function painelMP(a) {
    if (!FB_ON || !S.tenant || S.user.contador || "admin" !== S.user.role || $("#mp-p", a)) return;
    let e = {};
    try {
        const a = await FB.db.doc("plataforma/mp").get();
        e = a.exists && a.data().links || {};
    } catch (a) {
        return;
    }
    const o = a => e[a] && Object.values(e[a]).some(Boolean);
    if (![ "essencial", "profissional", "empresa" ].some(o)) return;
    const t = $("#cf", a) || a, s = {
        essencial: "Ponto Essencial",
        profissional: "Profissional",
        empresa: "Empresa"
    }, i = Object.keys(s).filter(o), n = i.includes(S.tenant.plano) ? S.tenant.plano : i[0];
    t.insertAdjacentHTML("afterbegin", `<section class="panel" id="mp-p" style="border-color:var(--pri)"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><b>Pague com cartão, PIX ou boleto</b><div class="hint">Pagamento pelo Mercado Pago. Depois de pagar, a NEXUM confere e renova o seu plano em até 1 dia útil.</div></div>\n    <select class="inp" id="mp-pl" style="width:auto" aria-label="Plano">${opts(i.map(a => [ a, `${s[a]}${NEXUM.planos[a] ? " · " + brl(NEXUM.planos[a].preco) + "/mês" : ""}` ]), n)}</select><select class="inp" id="mp-m" style="width:auto" aria-label="Período"></select>\n    ${o("recrutamento") ? `<label class="row hint" style="gap:6px"><input type="checkbox" id="mp-rs" ${S.tenant.recrutamento ? "checked" : ""}> + Recrutamento</label>` : ""}<button class="btn" id="mp-go">Pagar agora</button></div><div id="mp-x"></div></section>`);
    const r = () => {
        const a = $("#mp-pl", t).value, o = $("#mp-m", t).value;
        $("#mp-m", t).innerHTML = opts([ 1, 3, 6, 12 ].filter(o => (e[a] || {})[o]).map(a => [ a, 1 === a ? "1 mês" : a + " meses" ]), o || 1);
    };
    $("#mp-pl", t).onchange = r, r(), $("#mp-go", t).onclick = () => {
        const a = $("#mp-pl", t).value, o = $("#mp-m", t).value, i = (e[a] || {})[o], n = $("#mp-rs", t) && $("#mp-rs", t).checked ? (e.recrutamento || {})[o] : "";
        if (!i) return toast("Este período não está disponível. Escolha outro ou pague pelo PIX.", !0);
        audit(`Abriu o pagamento pelo Mercado Pago (${s[a]}, ${o} mês(es)${n ? " + Recrutamento" : ""})`), 
        window.open(i, "_blank", "noopener"), $("#mp-x", t).innerHTML = n ? `<p class="hint" style="margin:10px 0 0">O plano abriu em outra aba. Falta pagar o Recrutamento: <a class="btn sec sm" href="${esc(n)}" target="_blank" rel="noopener">Pagar o Recrutamento</a></p>` : `<p class="hint" style="margin:10px 0 0">O pagamento abriu em outra aba. Se não abriu, <a href="${esc(i)}" target="_blank" rel="noopener">clique aqui</a>.</p>`, 
        !n && $("#mp-rs", t) && $("#mp-rs", t).checked && toast("O Recrutamento não tem link para este período. Pague pelo PIX ou fale com a NEXUM.", !0);
    };
}

document.head.insertAdjacentHTML("beforeend", "<style>\n.ed-t th,.ed-t td{padding:4px 6px}.ed-c{width:30px;height:30px;border-radius:8px;border:1px solid var(--line);background:var(--sf,#F4F6FB);font-weight:700;cursor:pointer;color:var(--mut)}.ed-c.on{background:var(--pri,#1F5FE8);color:#fff;border-color:transparent}.ed-c:disabled{cursor:default}\n.rk-l{list-style:none;margin:0;padding:0}.rk-l li{display:flex;align-items:center;gap:12px;padding:10px 4px;border-top:1px solid var(--line)}.rk-l li:first-child{border-top:0}.rk-p{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:800;background:var(--sf,#F4F6FB)}.rk-p.top{background:#FFF1C9;color:#8A5A00}\n.cb-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}.cb-c{border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--card,#fff)}\n</style>");

{
    const a = vConfig;
    vConfig = function(e, o) {
        a(e, o);
        try {
            const a = $(".tabs button.on", e);
            a && "plano" === a.dataset.a && painelMP(e);
        } catch (a) {}
    };
}

const CSS_NXD = ".nxd{font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:11.5px;line-height:1.4;max-width:780px;margin:0 auto;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n.nxb{display:flex;align-items:center;gap:14px;background:linear-gradient(120deg,#0B1E4A,#123A8C);color:#fff;padding:12px 18px;border-radius:8px 8px 0 0}.nxb img{height:34px;width:auto;display:block}\n.nxb .t{flex:1;text-align:right}.nxb .t b{display:block;font-size:14.5px;letter-spacing:.04em;text-transform:uppercase}.nxb .t span{font-size:10.5px;opacity:.85}\n.nxf{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;border:1px solid #0B1E4A;border-top:0;padding:6px 18px;font-size:10.5px;background:#EEF3FB;border-radius:0 0 8px 8px}\n.nxq{background:#DCE6F5;border:1px solid #9FB3D3;border-bottom:0;padding:5px 9px;font-weight:700;font-size:10.5px;letter-spacing:.05em;margin-top:12px;color:#0B1E4A;text-transform:uppercase}\n.nxd table{width:100%;border-collapse:collapse}.nxd .nxc td{border:1px solid #9FB3D3;padding:5px 9px;vertical-align:top}.nxd .nxc td small{display:block;font-size:8.5px;color:#4B5B7A;text-transform:uppercase;letter-spacing:.04em;margin-bottom:2px}.nxd .nxc td b{font-size:12px}\n.nxd .nxt th{background:#0B1E4A;color:#fff;font-size:9.5px;text-transform:uppercase;letter-spacing:.04em;padding:5px 6px;border:1px solid #0B1E4A;text-align:left}.nxd .nxt td{border:1px solid #C9D5EA;padding:4px 6px;font-size:10.5px}\n.nxd .nxt td.n,.nxd .nxt th.n{text-align:right;font-variant-numeric:tabular-nums}.nxd .nxt td.c,.nxd .nxt th.c{text-align:center}.nxd .nxt tr.fs td{background:#F3F6FB;color:#4B5B7A}.nxd .nxt tr.ft td{color:#B42318;font-weight:700}.nxd .nxt tfoot td{background:#EEF3FB;font-weight:700;border-color:#9FB3D3}\n.nxk{display:grid;grid-template-columns:repeat(5,1fr);border:1px solid #9FB3D3;border-top:0}.nxk div{padding:7px 9px;border-right:1px solid #DCE6F5}.nxk div:last-child{border-right:0}.nxk span{display:block;font-size:8.5px;color:#4B5B7A;text-transform:uppercase;letter-spacing:.04em}.nxk b{font-size:14px;color:#0B1E4A}\n.nxo{border:1px solid #9FB3D3;border-top:0;padding:8px 10px;font-size:11px;color:#1F2A44;text-align:justify}.nxo p{margin:0 0 6px}.nxo p:last-child{margin:0}\n.nxs{display:flex;gap:30px;margin-top:40px}.nxs div{flex:1;text-align:center;border-top:1px solid #111827;padding-top:5px;font-size:10.5px}.nxs small{display:block;color:#4B5B7A;font-size:9.5px}\n.nxsel{display:inline-block;border:1.5px solid #0F8A5F;color:#0F8A5F;border-radius:6px;padding:4px 10px;font-size:10px;font-weight:700;margin-top:10px}\n.nxr{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-top:18px;padding-top:7px;border-top:2px solid #0B1E4A;font-size:9px;color:#4B5B7A}.nxr b{color:#0B1E4A}\n.nxtag{display:inline-block;padding:2px 8px;border-radius:99px;font-weight:700;font-size:10px}.nxtag.adv{background:#FFF4E5;color:#9A5B00}.nxtag.sus{background:#FDECEC;color:#B42318}", nxBanda = (a, e, o) => `<div class="nxb"><img src="${LOGO_MARCA}" alt="NEXUM RH"><div class="t"><b>${a}</b>${e ? `<span>${e}</span>` : ""}</div></div><div class="nxf">${o.filter(Boolean).map(a => `<span>${a}</span>`).join("")}</div>`, nxCel = (a, e, o = 1) => `<td colspan="${o}"><small>${a}</small><b>${null == e || "" === e ? "&nbsp;" : e}</b></td>`, nxCodigo = a => String(a).split("").reduce((a, e) => 31 * a + e.charCodeAt(0) >>> 0, 7).toString(36).toUpperCase().slice(0, 8), nxRodape = a => `<div class="nxr"><span>Documento gerado pelo <b>NEXUM RH</b> · nexumdp.com.br</span><span>${a ? `Código de controle <b>${a}</b> · ` : ""}${(new Date).toLocaleString("pt-BR")}</span></div>`;

function nxEmpregador() {
    const a = S.data.config.empresa || {};
    return `<div class="nxq">Empregador</div><table class="nxc"><tr>${nxCel("Razão social", esc(a.nome || S.tenant.nome || ""), 2)}${nxCel("CNPJ", esc(a.cnpj || S.tenant.cnpj || ""))}</tr><tr>${nxCel("Endereço", esc([ a.endereco, a.cidade ].filter(Boolean).join(", ")), 2)}${nxCel("Responsável", esc(a.responsavel || ""))}</tr></table>`;
}

function nxTrabalhador(a) {
    return `<div class="nxq">Trabalhador</div><table class="nxc"><tr>${nxCel("Nome", esc(a.nome || ""), 2)}${nxCel("CPF", esc(a.cpf || ""))}${nxCel("PIS", esc(a.pis || ""))}</tr><tr>${nxCel("Cargo", esc(a.cargo || ""))}${nxCel("Admissão", a.admissao ? fd(a.admissao) : "")}${nxCel("Loja / setor", esc(a.loja ? ((S.data.config.lojas || []).find(e => e.id === a.loja) || {}).nome || "" : a.depto || ""))}${nxCel("Escala", esc((escalaDe(a, S.data.config) || {}).nome || ""))}</tr></table>`;
}

function espelhoProf(a, e) {
    const o = S.data.config, [t, s] = e.split("-").map(Number), i = new Date(t, s, 0).getDate(), n = pontoDoMes(a, e), r = hoje(), d = pd(a.admissao);
    let l = 0, c = 0;
    const p = [];
    for (let e = 1; e <= i; e++) {
        const i = new Date(t, s - 1, e), n = iso(i), m = regDia(a.id, n), u = m ? m.marc.slice().sort() : [], v = turnoDia(a, i, o), b = feriado(n, o, a), f = emFolga(a, n), h = i < r && !(d && d > i), g = u.length && !(u.length % 2), $ = g ? horasTrab(u) : 0, x = h && v && !f ? turnoMin(v) : 0;
        l += $, c += x;
        let S = b ? "Feriado: " + b : f || (v ? "" : 0 === i.getDay() ? "Descanso semanal" : "Folga");
        !S && h && v && !u.length && (S = "Falta"), u.length % 2 && (S = "Marcação incompleta");
        const y = g && x ? $ - x : g && !x ? $ : 0, A = u.length > 4 ? " · +" + u.slice(4).join(" ") : "";
        p.push(`<tr class="${!v || b || 0 === i.getDay() ? "fs" : ""}${"Falta" === S ? " ft" : ""}"><td class="c">${String(e).padStart(2, "0")}</td><td>${i.toLocaleDateString("pt-BR", {
            weekday: "short"
        }).replace(".", "")}</td>${[ 0, 1, 2, 3 ].map(a => `<td class="c">${u[a] || ""}</td>`).join("")}<td class="n">${$ ? hm($) : ""}</td><td class="n">${y ? (y > 0 ? "+" : "") + hm(y) : ""}</td><td>${esc(S + A)}</td></tr>`);
    }
    const m = espelhoAssinado(a.id, e), u = nxCodigo(a.id + e + l);
    return `<div class="nxd">${nxBanda("Espelho de ponto", "Registro eletrônico de jornada · Portaria MTP nº 671/2021", [ `Competência <b>${mesNome(e)}</b>`, `Período <b>01/${String(s).padStart(2, "0")}/${t} a ${i}/${String(s).padStart(2, "0")}/${t}</b>`, `Emitido em <b>${(new Date).toLocaleDateString("pt-BR")}</b>` ])}\n    ${nxEmpregador()}${nxTrabalhador(a)}\n    <div class="nxq">Marcações do mês</div><table class="nxt"><thead><tr><th class="c" style="width:30px">Dia</th><th style="width:38px"></th><th class="c">Entrada</th><th class="c">Saída</th><th class="c">Entrada</th><th class="c">Saída</th><th class="n">Trabalhadas</th><th class="n">Saldo</th><th>Ocorrência</th></tr></thead><tbody>${p.join("")}</tbody>\n    <tfoot><tr><td colspan="6">Totais do mês</td><td class="n">${hm(l)}</td><td class="n">${(l - c > 0 ? "+" : "") + hm(l - c)}</td><td></td></tr></tfoot></table>\n    <div class="nxq">Resumo</div><div class="nxk"><div><span>Dias trabalhados</span><b>${n.dias}</b></div><div><span>Horas trabalhadas</span><b>${hm(l)}</b></div><div><span>Horas previstas</span><b>${hm(c)}</b></div><div><span>Horas extras 50%</span><b>${hm(n.he50)}</b></div><div><span>Horas extras 100%</span><b>${hm(n.he100)}</b></div>\n      <div><span>Adicional noturno</span><b>${hm(n.not)}</b></div><div><span>Atrasos</span><b>${hm(n.atraso)}</b></div><div><span>Faltas</span><b>${n.faltas}</b></div><div><span>Pendências</span><b>${n.pend}</b></div><div><span>Saldo do mês</span><b>${(l - c > 0 ? "+" : "") + hm(l - c)}</b></div></div>\n    <div class="nxq">Declaração</div><div class="nxo"><p>Declaro que as marcações deste espelho correspondem à jornada efetivamente cumprida no período, registradas pelo ponto eletrônico NEXUM RH com reconhecimento facial e localização. Eventuais divergências devem ser comunicadas ao RH para ajuste antes da assinatura.</p></div>\n    ${m ? `<div class="nxsel">Assinado eletronicamente pelo(a) colaborador(a) no Portal em ${new Date(m.em).toLocaleString("pt-BR")}${"facial" === m.metodo ? " com reconhecimento facial" : ""}</div>` : ""}\n    <div class="nxs"><div>${esc(a.nome)}<small>Colaborador(a)</small></div><div>${esc((S.data.config.empresa || {}).nome || S.tenant.nome)}<small>Empregador</small></div></div>${nxRodape(u)}</div>`;
}

const aceitePortal = (a, e, o) => (S.data.assin || []).filter(t => t.tipo === a && t.ref === e && (!o || t.colabId === o)).sort((a, e) => String(e.em).localeCompare(String(a.em)))[0], METODO_ACEITE = {
    facial: "biometria facial com prova de vida",
    "assinatura e selfie": "assinatura na tela e selfie",
    foto: "foto no momento do aceite",
    recusa: "recusa registrada no portal"
};

function blocoAceitePortal(a, e) {
    if (!a) return "";
    const o = new Date(a.em).toLocaleString("pt-BR").slice(0, 17), t = !1 === a.aceito, s = t ? "#B42318" : "#0F8A5F";
    return `<div style="margin-top:14px;border:1.5px solid ${s};border-radius:8px;padding:10px 12px;display:flex;gap:12px;align-items:center;font-family:Arial,Helvetica,sans-serif;font-size:10.5px;color:#1B2436;page-break-inside:avoid">${a.foto ? `<img src="${a.foto}" alt="Foto no momento do registro" style="width:64px;height:64px;object-fit:cover;border-radius:6px;flex:none">` : ""}\n    <div style="flex:1"><b style="color:${s};font-size:11.5px">${t ? "RECUSADO PELO(A) EMPREGADO(A) NO PORTAL DO COLABORADOR" : "CIÊNCIA E ASSINATURA ELETRÔNICA PELO PORTAL DO COLABORADOR"}</b><br>${esc(e || "")} · ${o} · ${esc(METODO_ACEITE[a.metodo] || a.metodo || "")}${null != a.dist && "facial" === a.metodo ? ` (distância ${String(a.dist).replace(".", ",")})` : ""}\n    ${a.motivo ? `<br><b>${t ? "Motivo / versão do(a) empregado(a)" : "Observação"}:</b> ${esc(a.motivo)}` : ""}<br><span style="color:#4B5B7A">Código de verificação: ${esc(String(a.hash || "").slice(0, 40))}</span></div>${a.img ? `<img src="${a.img}" alt="Assinatura" style="max-width:150px;max-height:60px;flex:none">` : ""}</div>`;
}

function docOcorr(a) {
    const e = colabById(a.colabId) || {}, o = S.data.config.empresa || {}, t = "suspensao" === a.tipo, s = MOTIVOS_DISC[a.motivo], i = aceitePortal("ocorr", a.id, a.colabId), n = a.inicio || iso(addD(pd(a.data), 1)), r = a.dias || 1, d = iso(addD(pd(n), r - 1)), l = iso(addD(pd(n), r)), c = `${String(a.num || 1).padStart(3, "0")}/${a.data.slice(0, 4)}`;
    return `<div class="nxd">${nxBanda(t ? "Comunicado de suspensão disciplinar" : "Advertência disciplinar por escrito", "Medida disciplinar · CLT, arts. 2º, 474 e 482", [ `Nº <b>${c}</b>`, `Data do fato <b>${fd(a.data)}${a.hora ? " às " + a.hora : ""}</b>`, `Emitido em <b>${(new Date).toLocaleDateString("pt-BR")}</b>` ])}\n    ${nxEmpregador()}${nxTrabalhador(e)}\n    <div class="nxq">Ocorrência</div><table class="nxc"><tr>${nxCel("Tipo", `<span class="nxtag ${t ? "sus" : "adv"}">${t ? "Suspensão" : "Advertência"}</span>`)}${nxCel("Motivo", esc(s ? s.t : TIPOS_OCORR[a.tipo]), 2)}${t ? nxCel("Período", `${fd(n)} a ${fd(d)}`) : nxCel("Base legal", s && s.a ? `CLT, art. 482, "${s.a}"` : "Regimento interno")}</tr></table>\n    <div class="nxq">1. Descrição dos fatos</div><div class="nxo"><p style="white-space:pre-wrap">${esc(a.desc || "")}</p></div>\n    <div class="nxq">2. Medida aplicada</div><div class="nxo">${t ? `<p>Fica V.Sa. <b>SUSPENSO(A)</b> de suas atividades por <b>${r} dia${r > 1 ? "s" : ""}</b>, de ${fd(n)} a ${fd(d)}, devendo retornar ao trabalho em <b>${fd(l)}</b>, no seu horário normal. Os dias de suspensão não são remunerados e podem refletir no descanso semanal remunerado da semana correspondente (Lei 605/1949, art. 6º). A medida respeita o limite de 30 dias consecutivos do art. 474 da CLT.</p>` : "<p>Fica V.Sa. <b>ADVERTIDO(A)</b> por escrito, com o objetivo de orientar e evitar a repetição da conduta.</p>"}</div>\n    <div class="nxq">3. Fundamentação</div><div class="nxo"><p>A medida é aplicada no exercício do poder diretivo e disciplinar do empregador (CLT, art. 2º)${s && s.a ? `, considerando que a conduta caracteriza, em tese, ${ALINEAS[s.a]} (CLT, art. 482, alínea "${s.a}")` : ""}, e com base no regimento interno, observadas a proporcionalidade e a imediatidade.</p></div>\n    <div class="nxq">4. Orientação</div><div class="nxo"><p>Solicitamos que a conduta não se repita. A reincidência poderá levar a medidas mais severas, inclusive à dispensa por justa causa, nos termos do art. 482 da CLT.</p></div>\n    <div class="nxq">5. Manifestação do(a) empregado(a)</div><div class="nxo"><p>Se quiser, registre abaixo a sua versão dos fatos. A assinatura confirma apenas o recebimento deste comunicado, e não a concordância com o seu conteúdo.</p>${i && i.motivo ? `<p style="white-space:pre-wrap;border-left:3px solid #9FB3D3;padding-left:8px"><b>Versão registrada pelo(a) empregado(a) no portal:</b> ${esc(i.motivo)}</p>` : '<p style="border-bottom:1px solid #9FB3D3;height:22px"></p><p style="border-bottom:1px solid #9FB3D3;height:22px"></p>'}</div>\n    <p style="margin:14px 0 0">${dataExt(o)}.</p>\n    <div class="nxs"><div>${empNome(o)}<small>${o.responsavel ? esc(o.responsavel) : "Empregador(a)"}</small></div><div style="position:relative">${i && !1 !== i.aceito && i.img ? `<img src="${i.img}" alt="Assinatura" style="position:absolute;left:50%;transform:translateX(-50%);bottom:calc(100% - 2px);max-height:48px;max-width:180px">` : ""}${esc(e.nome || "")}<small>${i ? !1 === i.aceito ? `Recusou pelo portal em ${new Date(i.em).toLocaleString("pt-BR").slice(0, 17)}` : `Ciente pelo portal em ${new Date(i.em).toLocaleString("pt-BR").slice(0, 17)}` : "Ciente em ____/____/________"}</small></div></div>\n    ${blocoAceitePortal(i, e.nome)}\n    ${i && !1 !== i.aceito ? "" : `<p style="font-size:10px;color:#4B5B7A;margin-top:16px">${i ? "O(A) empregado(a) recusou a ciência pelo portal. Duas testemunhas confirmam que o comunicado foi lido e entregue na data acima." : "Se o(a) empregado(a) se recusar a assinar, duas testemunhas confirmam que o comunicado foi lido e entregue na data acima."}</p>\n    <div class="nxs" style="margin-top:34px"><div>Testemunha 1<small>Nome e CPF</small></div><div>Testemunha 2<small>Nome e CPF</small></div></div>`}${nxRodape(nxCodigo(a.id + a.data))}</div>`;
}

function guiaPagamento(a) {
    const e = S.data.folhas.find(e => !e.tipo && e.comp === a);
    if (!e) return toast(`Gere a folha de ${mesNome(a)} primeiro.`, !0);
    const o = e.itens.map(a => {
        const e = colabById(a.colabId) || {}, o = folhaItem(a);
        return {
            c: e,
            i: a,
            liq: r2(o.liq)
        };
    }).filter(a => a.liq > 0).sort((a, e) => (a.c.nome || a.i.nome).localeCompare(e.c.nome || e.i.nome)), t = r2(o.reduce((a, e) => a + e.liq, 0)), s = o.filter(a => !a.c.pix && !a.c.banco).length, i = (() => {
        const [e, o] = a.split("-").map(Number);
        let t = new Date(e, o, 1), s = 0;
        for (;s < 5; ) 0 !== t.getDay() && 6 !== t.getDay() && s++, s < 5 && (t = addD(t, 1));
        return t;
    })();
    printDoc(`Guia de pagamento ${a}`, `<div class="nxd">${nxBanda("Guia de pagamento de salários", "Para o financeiro efetuar os pagamentos", [ `Competência <b>${mesNome(a)}</b>`, `Pagar até <b>${i.toLocaleDateString("pt-BR")}</b> (5º dia útil)`, `${o.length} pagamento(s)` ])}\n    ${nxEmpregador()}\n    <div class="nxq">Valores a pagar</div><table class="nxt"><thead><tr><th style="width:24px" class="c">#</th><th>Funcionário</th><th>CPF</th><th>Chave PIX ou conta</th><th class="n">Líquido a pagar</th><th class="c" style="width:48px">Pago</th></tr></thead><tbody>\n    ${o.map((a, e) => {
        return `<tr><td class="c">${e + 1}</td><td><b>${esc(a.c.nome || a.i.nome)}</b><div style="color:#4B5B7A;font-size:9.5px">${esc(a.c.cargo || "")}</div></td><td>${esc(a.c.cpf || "")}</td><td>${o = a.c, 
        o.pix ? `<b>PIX</b> ${esc(o.pix)}${o.pixTipo ? ` <span style="color:#4B5B7A">(${esc(o.pixTipo)})</span>` : ""}` : o.banco ? `${esc(o.banco)}${o.agencia ? " · ag. " + esc(o.agencia) : ""}${o.conta ? " · cc " + esc(o.conta) : ""}` : '<span style="color:#B42318">Sem PIX nem conta cadastrados</span>'}</td><td class="n"><b>${brl(a.liq)}</b></td><td class="c">☐</td></tr>`;
        var o;
    }).join("")}</tbody>\n    <tfoot><tr><td colspan="4">Total a pagar</td><td class="n">${brl(t)}</td><td></td></tr></tfoot></table>\n    ${s ? `<div class="nxo" style="color:#B42318"><b>${s} funcionário(s) sem chave PIX ou conta bancária.</b> Cadastre em Funcionários antes de pagar.</div>` : ""}\n    <div class="nxq">Orientações</div><div class="nxo"><p>Os valores são o líquido do holerite de cada funcionário (salário, adicionais e descontos já calculados). Confira o nome do favorecido no app do banco antes de confirmar cada PIX e guarde os comprovantes: eles podem ser enviados ao funcionário pelo NEXUM RH em Holerites › Pago.</p><p>Prazo legal: até o 5º dia útil do mês seguinte ao trabalhado (CLT, art. 459, § 1º).</p></div>\n    <div class="nxs"><div>${esc(S.user.nome || "")}<small>RH · conferido em ${(new Date).toLocaleDateString("pt-BR")}</small></div><div>&nbsp;<small>Financeiro · pago em ____/____/________</small></div></div>${nxRodape(nxCodigo(a + t))}</div>`), 
    audit(`Gerou a guia de pagamento de ${mesNome(a)} (${brl(t)})`);
}

function painelDesligados(a) {
    if (!a || $("#dl-rt", a)) return;
    const e = S.data.colab.filter(a => "desligado" === a.status).sort((a, e) => (e.desligamento || "").localeCompare(a.desligamento || ""));
    e.length && (a.insertAdjacentHTML("beforeend", `<section class="panel" id="dl-rt"><div class="row" style="margin-bottom:8px"><h2 style="margin:0;flex:1">Reativar funcionários desligados (${e.length})</h2><button class="btn ghost sm" id="dl-ex">Ver ex-funcionários</button></div><p class="hint" style="margin-top:0">Para recontratar alguém que já foi desligado, use "Reativar": abre um novo contrato e mantém o histórico do anterior.</p>\n    <ul class="list">${e.slice(0, 15).map(a => `<li><div class="t"><div><b>${esc(a.nome)}</b> · ${esc(a.cargo || "")}</div><div>Desligado em ${fd(a.desligamento)} · ${esc(MOTIVOS[a.motivoDeslig] || "motivo não informado")}</div></div>${podeEditar() ? `<button class="btn sec sm" data-rtv="${a.id}">Reativar</button>` : ""}</li>`).join("")}</ul>${e.length > 15 ? '<p class="hint">Mostrando os 15 mais recentes. Os demais estão em Ex-funcionários.</p>' : ""}</section>`), 
    $("#dl-ex", a).onclick = () => go("exfunc"), $$("[data-rtv]", a).forEach(a => a.onclick = () => {
        modalReativar(), setTimeout(() => {
            const e = $("#ra-c");
            e && (e.value = a.dataset.rtv, e.dispatchEvent(new Event("change")));
        }, 30);
    }));
}

document.addEventListener("click", a => {
    const e = a.target.closest && a.target.closest("#fi-gp");
    e && !e.disabled && guiaPagamento(S.finComp || iso(hoje()).slice(0, 7));
}), function a() {
    let e = 0;
    const o = () => {
        e = 0, document.querySelectorAll(".tabs").forEach(a => {
            if (a.scrollWidth <= a.clientWidth) return;
            const e = a.querySelector("button.on");
            if (!e || a.dataset.sx === (e.dataset.a || e.textContent)) return;
            a.dataset.sx = e.dataset.a || e.textContent;
            const o = e.offsetLeft - a.offsetLeft - (a.clientWidth - e.offsetWidth) / 2;
            a.scrollLeft = Math.max(0, o);
        });
    };
    new MutationObserver(() => {
        e || (e = requestAnimationFrame(o));
    }).observe(document.body, {
        childList: !0,
        subtree: !0
    });
}();

{
    const a = go;
    go = function(e) {
        const o = a.apply(this, arguments);
        try {
            "resc" === e && painelDesligados($("#view")), "portal" === e && painelQRPortal($("#view"));
        } catch (a) {}
        return o;
    };
}

function painelQRPortal(a) {
    if (!a || $("#qr-pt", a) || !S.tenant) return;
    const e = linkPortal();
    a.insertAdjacentHTML("afterbegin", `<section class="panel" id="qr-pt"><div class="row" style="gap:16px;flex-wrap:wrap;align-items:center"><div style="width:96px;flex:none">${pixQR(e, 3)}</div><div style="flex:1;min-width:220px"><h2 style="margin:0 0 4px">QR Code do Portal do Colaborador</h2><p class="hint" style="margin:0 0 6px">A equipe aponta a câmera do celular e o portal abre já com a sua empresa. Imprima o cartaz e cole perto do ponto, no caixa ou na copa.</p><code style="font-size:12px;word-break:break-all">${esc(e)}</code></div><div class="row" style="gap:8px"><button class="btn sec" id="qr-cp">Copiar link</button><button class="btn" id="qr-pr">Imprimir cartaz</button></div></div></section>`), 
    $("#qr-cp", a).onclick = () => navigator.clipboard.writeText(e).then(() => toast("Link copiado."), () => toast("Copie o link manualmente.", !0)), 
    $("#qr-pr", a).onclick = () => {
        const a = S.data.config.empresa || {};
        printDoc("Cartaz do Portal do Colaborador", `<div class="nxd" style="text-align:center;max-width:640px">${nxBanda("Portal do Colaborador", esc(a.nome || S.tenant.nome), [ "Ponto, holerites e documentos no celular" ])}\n      <h2 style="font-size:28px;text-transform:none;letter-spacing:0;margin:34px 0 6px;color:#0B1E4A">Aponte a câmera do celular</h2><p style="text-align:center;font-size:15px;color:#4B5B7A;margin:0 0 20px">e entre com o seu CPF e a senha enviada pelo RH</p>\n      <div style="width:330px;margin:0 auto;border:8px solid #0B1E4A;border-radius:18px;padding:12px">${pixQR(e, 8)}</div>\n      <p style="text-align:center;font-size:12px;color:#4B5B7A;margin:16px 0 4px">ou acesse</p><p style="text-align:center;font-size:14px;font-weight:700;word-break:break-all;color:#0B1E4A">${esc(e)}</p>\n      <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:22px;margin:26px 0 8px;font-size:13px;color:#1F2A44"><span>✓ Bater o ponto</span><span>✓ Ver e assinar holerites</span><span>✓ Pedir férias</span><span>✓ Falar com o RH</span></div>${nxRodape("")}</div>`);
    };
}

const TERC_CONTRATO_VERSAO = "1.0 (11/10/2026)";

function contratoTercHTML(a, e = {}) {
    const o = a => String(null == a ? "" : a).replace(/[&<>"]/g, a => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;"
    }[a])), t = a.contrato || {}, s = a.vagas || [], i = t.em ? new Date(t.em).toLocaleString("pt-BR") : "", n = a.precos || {}, r = n.porCandidato || 200, d = n.porContratado || 400, l = (a, e, t = 1) => `<td colspan="${t}"><small>${a}</small><b>${o(e) || "&nbsp;"}</b></td>`;
    return `<div class="ctc"><style>.ctc{font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:11px;line-height:1.5;max-width:780px;margin:0 auto;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n  .ctc .b{display:flex;align-items:center;gap:14px;background:linear-gradient(120deg,#0B1E4A,#123A8C);color:#fff;padding:12px 16px;border-radius:8px 8px 0 0}.ctc .b img{height:32px}.ctc .b .t{flex:1;text-align:right}.ctc .b .t b{display:block;font-size:13.5px;letter-spacing:.04em;text-transform:uppercase}.ctc .b .t span{font-size:10px;opacity:.85}\n  .ctc .f{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;border:1px solid #0B1E4A;border-top:0;padding:5px 16px;font-size:10px;background:#EEF3FB;border-radius:0 0 8px 8px}\n  .ctc .q{background:#DCE6F5;border:1px solid #9FB3D3;border-bottom:0;padding:4px 8px;font-weight:700;font-size:10px;letter-spacing:.05em;margin-top:10px;color:#0B1E4A;text-transform:uppercase}\n  .ctc table{width:100%;border-collapse:collapse}.ctc td,.ctc th{border:1px solid #9FB3D3;padding:5px 8px;vertical-align:top;text-align:left;font-size:11px}.ctc td small{display:block;font-size:8px;color:#4B5B7A;text-transform:uppercase;margin-bottom:1px}.ctc td b{font-size:11px}.ctc th{background:#0B1E4A;color:#fff;font-size:9px;text-transform:uppercase}\n  .ctc .o{border:1px solid #9FB3D3;border-top:0;padding:7px 10px;text-align:justify}.ctc .o p{margin:0 0 5px}.ctc .o p:last-child{margin:0}\n  .ctc .ass{display:flex;gap:26px;margin-top:16px;align-items:flex-end}.ctc .ass>div{flex:1;text-align:center;font-size:10px}.ctc .ass img{max-height:70px;max-width:260px;display:block;margin:0 auto -4px}.ctc .ass .ln{border-top:1px solid #111827;padding-top:4px;margin-top:6px}.ctc .ass small{display:block;color:#4B5B7A;font-size:9px}\n  .ctc .sel{border:1.5px solid #0F8A5F;border-radius:6px;padding:6px 10px;color:#0F5D41;font-size:9.5px;margin-top:10px}.ctc .h{font-family:"Courier New",monospace;font-size:8.5px;word-break:break-all;color:#4B5B7A;margin-top:6px}\n  .ctc .r{display:flex;justify-content:space-between;margin-top:12px;padding-top:6px;border-top:2px solid #0B1E4A;font-size:8.5px;color:#4B5B7A}</style>\n  <div class="b">${void 0 !== LOGO_MARCA ? `<img src="${LOGO_MARCA}" alt="NEXUM RH">` : '<b style="font-size:18px">NEXUM RH</b>'}<div class="t"><b>Contrato de prestação de serviços</b><span>Recrutamento e seleção terceirizados · versão ${o(t.versao || TERC_CONTRATO_VERSAO)}</span></div></div>\n  <div class="f"><span>Pedido <b>${o(a.numero || "")}</b></span><span>Assinado em <b>${o(i || "—")}</b></span><span>${s.length} vaga(s)</span></div>\n  <div class="q">1. Partes</div><table><tr>${l("Contratada", e.razao || "NEXUM RH", 2)}${l("CNPJ", e.cnpj || "")}</tr><tr>${l("Contratante", a.empresa, 2)}${l("CNPJ", a.cnpj)}</tr><tr>${l("Responsável", t.nome || a.responsavel)}${l("CPF do responsável", t.cpf)}${l("Cidade/UF", a.cidade)}</tr><tr>${l("E-mail", a.email, 2)}${l("WhatsApp", a.whatsapp)}</tr></table>\n  <div class="q">2. Objeto e vagas</div><div class="o"><p>A CONTRATADA prestará à CONTRATANTE o serviço de recrutamento e seleção de candidatos para as vagas abaixo, com divulgação, triagem, testes e entrevistas (inclusive por vídeo), apresentando os candidatos com o perfil pedido e um parecer de cada um.</p></div>\n  ${s.length ? `<table><tr><th>Cargo</th><th>Loja</th><th>Quantidade</th><th>Salário</th></tr>${s.map(a => `<tr><td>${o(a.cargo)}</td><td>${o(a.loja)}</td><td>${o(a.qtd || 1)}</td><td>${o(a.salario)}</td></tr>`).join("")}</table>` : ""}${a.obs ? `<div class="o"><p><b>Perfil e observações:</b> ${o(a.obs)}</p></div>` : ""}\n  <div class="q">3. Preço e definições</div><div class="o"><p><b>R$ ${r},00 por candidato apresentado</b> e <b>R$ ${d},00 por candidato contratado</b>. Não há mensalidade, taxa de adesão nem fidelidade.</p><p>Candidato <b>apresentado</b> é o enviado à CONTRATANTE com currículo e parecer. Candidato <b>contratado</b> é o apresentado que for admitido pela CONTRATANTE, ou por empresa do mesmo grupo, em qualquer cargo, em até 90 dias da apresentação.</p></div>\n  <div class="q">4. Pagamento</div><div class="o"><p>Os valores dos apresentados são cobrados após a apresentação, e o do contratado, após a admissão, com vencimento em 5 dias úteis da cobrança, por PIX ou link de pagamento. Atrasos ficam sujeitos a multa de 2% e juros de 1% ao mês. A CONTRATANTE informará à CONTRATADA a admissão de candidato apresentado.</p></div>\n  <div class="q">5. Obrigações</div><div class="o"><p><b>CONTRATANTE:</b> informar dados verdadeiros da vaga (cargo, loja, salário, horário e benefícios); dar retorno sobre os candidatos em até 5 dias úteis; usar os dados dos candidatos só para este processo; não praticar discriminação (Lei nº 9.029/1995).</p><p><b>CONTRATADA:</b> conduzir a seleção com ética e sem discriminação; proteger os dados pessoais dos candidatos (Lei nº 13.709/2018); manter a CONTRATANTE informada do andamento. O anúncio pode mostrar o nome e a foto da loja; o endereço só é passado ao candidato aprovado, no fim, para falar com o gerente.</p></div>\n  <div class="q">6. Vínculo, vigência e encerramento</div><div class="o"><p>A decisão de contratar é sempre da CONTRATANTE, única empregadora do candidato contratado. A CONTRATADA não garante a permanência nem o desempenho do contratado e não responde pelas obrigações do contrato de trabalho. Este contrato vale até o preenchimento das vagas e pode ser encerrado pela CONTRATANTE a qualquer momento, pagando apenas o que já foi entregue. Aplicam-se, no que couber, o Contrato de Prestação de Serviços e a Política de Privacidade publicados em nexumdp.com.br. Fica eleito o foro da comarca da sede da CONTRATADA, ressalvado o direito do consumidor de propor ação no seu domicílio.</p></div>\n  <div class="q">7. Assinatura eletrônica</div><div class="o"><p>As partes reconhecem a validade da assinatura eletrônica deste contrato, nos termos dos arts. 107 e 425 do Código Civil e do art. 10, § 2º, da MP nº 2.200-2/2001. Foram registrados a data e a hora, os dados acima, a assinatura desenhada e o código de integridade abaixo.</p></div>\n  <div class="ass"><div>${t.assinatura ? `<img src="${t.assinatura}" alt="Assinatura">` : '<div style="height:60px"></div>'}<div class="ln">${o(t.nome || a.responsavel || "")}<small>CONTRATANTE · ${o(a.empresa || "")}${t.cpf ? " · CPF " + o(t.cpf) : ""}</small></div></div><div><div style="height:60px;display:flex;align-items:flex-end;justify-content:center;font-size:9.5px;color:#0F5D41">Aceite registrado pela plataforma</div><div class="ln">${o(e.razao || "NEXUM RH")}<small>CONTRATADA${e.cnpj ? " · CNPJ " + o(e.cnpj) : ""}</small></div></div></div>\n  ${t.em ? `<div class="sel">✓ Assinado eletronicamente em ${o(i)}${t.navegador ? " · " + o(String(t.navegador).slice(0, 90)) : ""}</div>` : ""}${t.hash ? `<div class="h">Código de integridade (SHA-256): ${o(t.hash)}</div>` : ""}\n  <div class="r"><span>NEXUM RH · nexumdp.com.br</span><span>Gerado em ${(new Date).toLocaleString("pt-BR")}</span></div></div>`;
}

function quadroAssinatura(a) {
    const e = a.getContext("2d");
    let o = !1, t = !1;
    (() => {
        const o = a.getBoundingClientRect(), t = window.devicePixelRatio || 1;
        a.width = o.width * t, a.height = o.height * t, e.setTransform(t, 0, 0, t, 0, 0), 
        e.lineWidth = 2.2, e.lineCap = "round", e.lineJoin = "round", e.strokeStyle = "#0B1E4A";
    })();
    const s = e => {
        const o = a.getBoundingClientRect();
        return [ e.clientX - o.left, e.clientY - o.top ];
    };
    return a.onpointerdown = t => {
        t.preventDefault(), a.setPointerCapture(t.pointerId), o = !0;
        const [i, n] = s(t);
        e.beginPath(), e.moveTo(i, n);
    }, a.onpointermove = a => {
        if (!o) return;
        const [i, n] = s(a);
        e.lineTo(i, n), e.stroke(), t = !0;
    }, a.onpointerup = a.onpointercancel = () => {
        o = !1;
    }, {
        limpar: () => {
            e.clearRect(0, 0, a.width, a.height), t = !1;
        },
        vazio: () => !t,
        imagem: () => {
            const e = document.createElement("canvas"), o = 520, t = Math.round(o * a.height / a.width);
            e.width = o, e.height = t;
            const s = e.getContext("2d");
            return s.fillStyle = "#fff", s.fillRect(0, 0, o, t), s.drawImage(a, 0, 0, o, t), 
            e.toDataURL("image/jpeg", .8);
        }
    };
}

const cpfOk = a => {
    const e = String(a).replace(/\D/g, "");
    if (11 !== e.length || /^(\d)\1+$/.test(e)) return !1;
    const o = a => {
        let o = 0;
        for (let t = 0; t < a; t++) o += +e[t] * (a + 1 - t);
        const t = 10 * o % 11;
        return 10 === t ? 0 : t;
    };
    return o(9) === +e[9] && o(10) === +e[10];
};

function assinarContratoTerc(a, e, o) {
    modal("Contrato da seleção terceirizada", `<div style="max-height:44vh;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:10px;background:#fff">${contratoTercHTML({
        ...a,
        contrato: {
            nome: a.responsavel,
            versao: TERC_CONTRATO_VERSAO
        }
    }, e)}</div>\n    <div class="grid" style="margin-top:12px"><div class="fld"><label for="ct-n">Nome de quem assina</label><input class="inp" id="ct-n" value="${String(a.responsavel || "").replace(/"/g, "&quot;")}"></div><div class="fld"><label for="ct-c">CPF de quem assina</label><input class="inp" id="ct-c" inputmode="numeric" placeholder="000.000.000-00"></div></div>\n    <div class="fld"><span class="lbl">Assine abaixo com o dedo ou o mouse</span><canvas id="ct-cv" style="width:100%;height:150px;border:1.5px dashed var(--line);border-radius:12px;background:#FAFBFE;touch-action:none;cursor:crosshair"></canvas><div class="row" style="margin-top:4px"><span class="hint" style="flex:1">A assinatura vai no contrato em PDF, junto com a data, a hora e um código de integridade.</span><button type="button" class="btn ghost sm" id="ct-l">Limpar</button></div></div>\n    <label class="row" style="gap:8px;align-items:flex-start"><input type="checkbox" id="ct-ac" style="margin-top:4px"> <span class="hint">Li e concordo com o contrato acima, inclusive com os valores de R$ ${(a.precos || {}).porCandidato || 200} por candidato apresentado e R$ ${(a.precos || {}).porContratado || 400} por candidato contratado.</span></label>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ct-ok">Assinar, enviar e baixar o PDF</button>',
        onMount: t => {
            const s = quadroAssinatura($("#ct-cv", t));
            $("#ct-l", t).onclick = () => s.limpar(), $("#ct-c", t).oninput = a => {
                const e = a.target.value.replace(/\D/g, "").slice(0, 11);
                a.target.value = e.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
            }, $("#ct-ok", t).onclick = async () => {
                const i = $("#ct-n", t).value.trim(), n = $("#ct-c", t).value.trim();
                if (i.length < 5) return toast("Informe o nome completo de quem assina.", !0);
                if (!cpfOk(n)) return toast("Confira o CPF de quem assina.", !0);
                if (s.vazio()) return toast("Faça a assinatura no quadro.", !0);
                if (!$("#ct-ac", t).checked) return toast("Marque que leu e concorda com o contrato.", !0);
                const r = $("#ct-ok", t);
                r.disabled = !0, r.textContent = "Enviando…";
                const d = {
                    versao: TERC_CONTRATO_VERSAO,
                    nome: i.slice(0, 120),
                    cpf: n,
                    em: (new Date).toISOString(),
                    navegador: navigator.userAgent.slice(0, 160),
                    assinatura: s.imagem()
                };
                try {
                    const t = JSON.stringify({
                        numero: a.numero,
                        empresa: a.empresa,
                        cnpj: a.cnpj,
                        vagas: a.vagas,
                        nome: d.nome,
                        cpf: d.cpf,
                        em: d.em,
                        versao: d.versao,
                        assinatura: d.assinatura.length
                    });
                    d.hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", (new TextEncoder).encode(t)))).map(a => a.toString(16).padStart(2, "0")).join(""), 
                    await o(d), closeModal(), await baixarPDF(`Contrato seleção terceirizada ${a.numero}`, contratoTercHTML({
                        ...a,
                        contrato: d
                    }, e));
                } catch (a) {
                    r.disabled = !1, r.textContent = "Assinar, enviar e baixar o PDF", toast("Não foi possível enviar: " + (a.code || a.message), !0);
                }
            };
        }
    });
}

Object.assign(ICO, {
    psi: '<path d="M12 21c-4.4-2.6-8-6-8-10.2A4.8 4.8 0 0 1 12 7a4.8 4.8 0 0 1 8 3.8C20 15 16.4 18.4 12 21z"/><path d="M8 12h2l1.5-2.5L13 14l1.5-2H16"/>',
    passivo: '<path d="M4 19h16"/><path d="M6 15l4-4 3 3 5-6"/><circle cx="18" cy="8" r="1.5"/><path d="M12 3v2M3 12h2"/>',
    exfunc: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 8l4 4M21 8l-4 4"/>',
    sug: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'
});

{
    const a = (a, ...e) => {
        const o = NAV.findIndex(e => e[0] === a);
        NAV.splice(o + 1, 0, ...e);
    };
    a("sst", [ "psi", "Riscos psicossociais (NR-1)", R_RH, "EQUIPE" ]), a("resc", [ "passivo", "Quanto custa demitir", R_RH, "CONTRATAÇÃO" ], [ "exfunc", "Ex-funcionários", R_RH, "CONTRATAÇÃO" ]), 
    a("relat", [ "sug", "Sugestões e melhorias", R_EQ, "FERRAMENTAS" ]);
}

[ "psi", "psiResp" ].forEach(a => {
    COLS.includes(a) || COLS.push(a);
});

const NR1_DIMS = [ [ "carga", "Carga de trabalho e metas", 3, [ "Consigo fazer o meu trabalho dentro do horário normal, sem precisar correr o tempo todo.", "As metas que recebo são possíveis de alcançar.", "Não sou cobrado(a) de forma exagerada ou humilhante pelos resultados." ], [ "Revisar as metas com a equipe, com base no movimento real de cada loja", "Combinar com os gestores uma forma de cobrança sem exposição (conversa individual, não no grupo)", "Conferir se o número de pessoas por turno dá conta do movimento" ] ], [ "jornada", "Jornada, pausas e descanso", 3, [ "Consigo fazer as minhas pausas e o intervalo de almoço completos.", "Tenho folgas suficientes para descansar e ficar com a família.", "Raramente preciso ficar além do horário ou responder mensagens de trabalho na folga." ], [ "Garantir o intervalo completo com revezamento por escala", "Proibir mensagens de trabalho fora do horário, salvo emergência", "Revisar a escala de domingos e feriados para distribuir melhor as folgas" ] ], [ "autonomia", "Autonomia e participação", 2, [ "Tenho liberdade para decidir como organizar o meu trabalho.", "Minhas ideias e opiniões são ouvidas." ], [ "Fazer uma reunião rápida por mês para ouvir sugestões da equipe", "Deixar a equipe participar da organização da vitrine, da escala e das tarefas" ] ], [ "lideranca", "Apoio da liderança", 2, [ "Meu gestor me ajuda quando tenho dificuldade.", "Recebo orientação clara e com respeito.", "Posso falar de um problema com o meu gestor sem medo." ], [ "Treinar os gestores em feedback e comunicação respeitosa", "Fazer conversas individuais de 15 minutos por mês entre gestor e funcionário", "Divulgar que o RH pode ser procurado diretamente" ] ], [ "colegas", "Relacionamento com colegas", 2, [ "Existe cooperação entre as pessoas da equipe.", "Os conflitos na equipe são resolvidos de forma justa." ], [ "Definir regras claras de divisão de clientes e comissões", "Mediar conflitos com o RH presente, registrando o combinado" ] ], [ "respeito", "Respeito, assédio e discriminação", 3, [ "No meu trabalho, ninguém é humilhado, xingado ou exposto na frente dos outros.", "Nunca presenciei nem sofri assédio sexual, piadas ofensivas ou discriminação aqui.", "Se acontecer algo assim, sei que posso denunciar e serei protegido(a)." ], [ "Divulgar o Canal de ética do portal e garantir que não haverá retaliação", "Fazer treinamento sobre assédio moral e sexual para toda a equipe (Lei 14.457/2022)", "Apurar todo relato recebido e registrar as medidas tomadas" ] ], [ "clientes", "Atendimento ao público e segurança", 3, [ "Me sinto seguro(a) para trabalhar (contra assaltos, clientes agressivos e ameaças).", "Quando um cliente me trata mal, a empresa me apoia." ], [ "Combinar um procedimento para clientes agressivos (chamar o gestor, encerrar o atendimento)", "Revisar a segurança da loja (câmeras, botão de pânico, fechamento em dupla)", "Oferecer conversa de apoio depois de assaltos ou situações graves" ] ], [ "clareza", "Clareza de papel e mudanças", 2, [ "Sei exatamente o que se espera de mim no trabalho.", "Quando algo muda (regras, metas, horários), sou avisado(a) com antecedência e entendo o porquê." ], [ "Entregar a descrição do cargo para cada funcionário", "Avisar mudanças pelo portal com antecedência e explicar o motivo" ] ], [ "reconhecimento", "Reconhecimento e justiça", 2, [ "Sinto que o meu esforço é reconhecido.", "As regras, folgas e oportunidades são aplicadas de forma justa para todos." ], [ "Elogiar resultados em público e agradecer o esforço da equipe nas reuniões", "Publicar critérios claros para promoções, folgas e comissões" ] ], [ "bemestar", "Bem-estar e desgaste", 3, [ "Saio do trabalho sem me sentir esgotado(a) na maior parte dos dias.", "Consigo me desligar do trabalho quando estou em casa." ], [ "Acompanhar de perto quem tem muitas horas extras ou banco de horas alto", "Divulgar canais de apoio (CVV 188, UBS, convênio) e permitir saída para consultas" ] ] ], ljNome = a => ((S.data.config.lojas || []).find(e => e.id === a) || {}).nome || "", NR1_MIN_LOJA = 5, NR1_MIN_GERAL = 3, nr1Perguntas = () => {
    const a = [], e = [];
    return NR1_DIMS.forEach((o, t) => o[3].forEach(o => {
        a.push(o), e.push(t);
    })), {
        perguntas: a,
        dims: e,
        grupos: NR1_DIMS.map(a => a[1])
    };
}, nr1Nivel = a => null == a ? [ "mut", "Sem dados", 0 ] : a < 2.75 ? [ "bad", "Alto", 3 ] : a < 3.75 ? [ "warn", "Moderado", 2 ] : [ "ok", "Baixo", 1 ], nr1Classe = (a, e) => {
    const o = nr1Nivel(a)[2];
    if (!o) return [ "mut", "—" ];
    const t = o * e;
    return t >= 6 ? [ "bad", "Alto" ] : t >= 4 ? [ "warn", "Moderado" ] : [ "ok", "Baixo" ];
}, nr1Rodadas = () => (S.data.pesq || []).filter(a => "nr1" === a.tipo).sort((a, e) => (e.criadaEm || "").localeCompare(a.criadaEm || "")), nr1Resp = a => (S.data.psiResp || []).filter(e => e.rodada === a);

function nr1Medias(a, e) {
    const o = e.dims || nr1Perguntas().dims;
    return NR1_DIMS.map((e, t) => {
        const s = [];
        return a.forEach(a => (a.notas || []).forEach((a, e) => {
            o[e] === t && a && s.push(+a);
        })), s.length ? {
            m: s.reduce((a, e) => a + e, 0) / s.length,
            desf: s.filter(a => a <= 2).length / s.length,
            n: s.length
        } : {
            m: null,
            desf: 0,
            n: 0
        };
    });
}

function nr1Grupos(a) {
    const e = S.data.config.lojas || [], o = {};
    a.forEach(a => {
        (o[a.loja || ""] = o[a.loja || ""] || []).push(a);
    });
    const t = [], s = [];
    return Object.entries(o).forEach(([a, o]) => {
        o.length >= NR1_MIN_LOJA ? t.push({
            nome: (e.find(e => e.id === a) || {}).nome || (a ? "Loja removida" : "Sem loja definida"),
            l: o
        }) : s.push(...o);
    }), s.length >= NR1_MIN_LOJA && t.push({
        nome: t.length ? "Demais lojas (agrupadas)" : "Todas as lojas",
        l: s
    }), {
        grupos: t,
        ocultas: s.length < NR1_MIN_LOJA ? s.length : 0
    };
}

function vPsi(a, e = S.psiAba || "res") {
    S.psiAba = e;
    const o = nr1Rodadas(), t = podeEditar(), s = o.find(a => a.id === S.psiRod) || o[0];
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h2 style="margin:0 0 4px">Riscos psicossociais (NR-1)</h2><p class="hint" style="margin:0">A NR-1 exige que o gerenciamento de riscos (GRO/PGR) inclua os fatores psicossociais: metas abusivas, jornada, assédio, falta de apoio e outros. A equipe responde um questionário <b>anônimo</b> pelo portal; aqui você vê o resultado por loja, monta o plano de ação e imprime o inventário para o PGR.</p></div>${t ? '<button class="btn" id="ps-n">Abrir nova avaliação</button>' : ""}</div></section>\n    ${o.length ? `<div class="tabs"><button data-a="res" class="${"res" === e ? "on" : ""}">Resultado</button><button data-a="plano" class="${"plano" === e ? "on" : ""}">Plano de ação</button><button data-a="rod" class="${"rod" === e ? "on" : ""}">Avaliações</button><button data-a="doc" class="${"doc" === e ? "on" : ""}">Inventário para o PGR</button></div><div id="ps-b"></div>` : '<div class="panel empty"><b>Nenhuma avaliação ainda</b>Abra a primeira avaliação: a equipe responde em cerca de 5 minutos pelo portal, sem se identificar.</div>'}`;
    const i = $("#ps-n", a);
    if (i && (i.onclick = () => abrirNR1(a)), $$(".tabs button", a).forEach(e => e.onclick = () => vPsi(a, e.dataset.a)), 
    !o.length) return;
    const n = $("#ps-b", a), r = o.length > 1 ? `<div class="fld" style="max-width:360px"><label for="ps-r">Avaliação</label><select class="inp" id="ps-r">${opts(o.map(a => [ a.id, `${a.titulo}${a.ativa ? " (aberta)" : ""}` ]), s.id)}</select></div>` : "", d = () => {
        const o = $("#ps-r", n);
        o && (o.onchange = () => {
            S.psiRod = o.value, vPsi(a, e);
        });
    };
    if ("res" === e) {
        const e = nr1Resp(s.id), o = (s.responderam || []).length, i = s.convidados || ativos().length;
        if (e.length < NR1_MIN_GERAL) return n.innerHTML = `${r}<section class="panel empty"><b>${e.length} resposta(s) até agora</b>Para proteger o anonimato, o resultado aparece a partir de ${NR1_MIN_GERAL} respostas. ${s.ativa ? "Lembre a equipe de responder pelo portal." : ""}${s.ativa && t ? '<div style="margin-top:12px"><button class="btn sec" id="ps-lb">Copiar lembrete para o WhatsApp</button></div>' : ""}</section>`, 
        d(), void ligLembrete(n, s);
        const l = nr1Medias(e, s), {grupos: c, ocultas: p} = nr1Grupos(e), m = c.map(a => ({
            ...a,
            md: nr1Medias(a.l, s)
        })), u = a => {
            const e = nr1Nivel(a.m);
            return `<td class="ps-c ${e[0]}" title="${e[1]}${null != a.m ? " · " + Math.round(100 * a.desf) + "% de respostas desfavoráveis" : ""}">${null == a.m ? "—" : a.m.toFixed(1).replace(".", ",")}</td>`;
        }, v = l.map((a, e) => ({
            x: a,
            i: e
        })).filter(({x: a, i: e}) => "Alto" === nr1Classe(a.m, NR1_DIMS[e][2])[1]), b = e.filter(a => a.comentario).map(a => a.comentario);
        n.innerHTML = `${r}<div class="kpis" style="margin-bottom:14px"><div class="kpi"><b>${Math.min(100, Math.round(o / Math.max(1, i) * 100))}%</b><span>de participação (${o} de ${i})</span></div><div class="kpi"><b style="color:var(--bad)">${v.length}</b><span>fatores com risco alto</span></div><div class="kpi"><b>${l.filter((a, e) => "Moderado" === nr1Classe(a.m, NR1_DIMS[e][2])[1]).length}</b><span>com risco moderado</span></div><div class="kpi"><b>${(S.data.psi || []).filter(a => a.rodada === s.id && "concluida" !== a.status).length}</b><span>ações em aberto</span></div></div>\n      <section class="panel"><h2 style="margin-bottom:4px">Mapa de calor</h2><p class="hint" style="margin-top:0">Nota média de 1 a 5 (quanto maior, melhor). Vermelho abaixo de 2,75; amarelo abaixo de 3,75. Lojas com menos de ${NR1_MIN_LOJA} respostas entram agrupadas, para ninguém ser identificado.${p ? ` ${p} resposta(s) de lojas pequenas só entram no total geral.` : ""}</p>\n        <div class="tbl-wrap"><table class="ps-t"><thead><tr><th>Fator de risco</th><th class="n">Geral</th>${m.map(a => `<th class="n">${esc(a.nome)}<div class="hint" style="font-weight:400">${a.l.length} resp.</div></th>`).join("")}<th>Classificação</th>${t ? "<th></th>" : ""}</tr></thead><tbody>\n        ${NR1_DIMS.map((a, e) => {
            const o = nr1Classe(l[e].m, a[2]);
            return `<tr><td><b>${esc(a[1])}</b><div class="hint">${Math.round(100 * l[e].desf)}% desfavorável</div></td>${u(l[e])}${m.map(a => u(a.md[e])).join("")}<td><span class="pill ${o[0]}">${o[1]}</span></td>${t ? `<td class="n">${"Baixo" !== o[1] ? `<button class="btn ghost sm" data-pa="${e}">Criar ação</button>` : ""}</td>` : ""}</tr>`;
        }).join("")}</tbody></table></div>\n        <p class="note">A classificação junta o resultado da pesquisa (probabilidade) com a gravidade do fator (severidade). Assédio, segurança, carga, jornada e desgaste têm severidade alta.</p></section>\n      <section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><h2 style="margin:0;flex:1">Comentários da equipe (${b.length})</h2>${b.length >= 3 ? '<button class="btn sec sm" id="ps-ia">Resumo da IA</button>' : ""}</div>\n        ${b.length ? `<ul class="list" style="margin-top:10px">${b.slice().sort(() => Math.random() - .5).map(a => `<li><div class="t" style="white-space:pre-wrap">${esc(a)}</div></li>`).join("")}</ul>` : '<p class="hint" style="margin:8px 0 0">Nenhum comentário.</p>'}\n        <p class="note">Os comentários aparecem em ordem aleatória e sem loja. Se um relato indicar assédio ou risco grave, trate pelo Canal de ética e registre a apuração.</p></section>`, 
        d(), $$("[data-pa]", n).forEach(e => e.onclick = () => formAcaoNR1(a, s, +e.dataset.pa));
        const f = $("#ps-ia", n);
        f && (f.onclick = async () => {
            modal("Resumo da IA", '<div id="ps-ir"><p class="hint">A IA está lendo os comentários…</p></div>', {
                size: "lg"
            });
            const a = NR1_DIMS.map((a, e) => `${a[1]}: ${null == l[e].m ? "sem dados" : l[e].m.toFixed(1)}`).join("; ");
            try {
                const e = await perguntarIA([ {
                    role: "user",
                    content: `Avaliação de riscos psicossociais (NR-1) de uma empresa de varejo. Médias de 1 a 5 por fator: ${a}.\n\nComentários anônimos da equipe:\n${b.map(a => "- " + a.slice(0, 600)).join("\n")}\n\nFaça: 1) os 3 a 5 temas que mais aparecem, com quantos comentários tocam em cada um; 2) sinais que pedem atenção imediata (assédio, ameaça, esgotamento), sem tentar identificar quem escreveu; 3) cinco ações práticas e baratas para o plano de ação, com prazo sugerido.`
                } ], "Você é um especialista brasileiro em saúde e segurança do trabalho e em riscos psicossociais (NR-1). Responda em português do Brasil, em tópicos curtos. Nunca tente identificar autores, nunca invente fatos e não faça diagnósticos de saúde."), o = $("#ps-ir");
                o && (o.innerHTML = `<div style="line-height:1.6">${mdLeve(e)}</div><p class="note">Resumo gerado por IA. Confira com os comentários originais antes de decidir.</p>`);
            } catch (a) {
                const e = $("#ps-ir");
                e && (e.innerHTML = NEXUM.ia && (NEXUM.ia.groq || NEXUM.ia.claude) ? `<p style="color:var(--bad)">${esc(a.message || "Falha na IA.")}</p>` : semChaveIA());
            }
        });
    }
    if ("plano" === e) {
        const e = (S.data.psi || []).filter(a => a.rodada === s.id).sort((a, e) => ("concluida" === a.status) - ("concluida" === e.status) || (a.prazo || "").localeCompare(e.prazo || "")), o = iso(hoje()), i = a => "concluida" === a.status ? [ "ok", "Concluída" ] : a.prazo && a.prazo < o ? [ "bad", "Atrasada" ] : "andamento" === a.status ? [ "pri", "Em andamento" ] : [ "warn", "A fazer" ];
        n.innerHTML = `${r}<section class="panel"><div class="row" style="margin-bottom:10px"><span class="hint">Cada fator com risco moderado ou alto precisa de ao menos uma ação, com responsável, prazo e prova de que foi feita.</span><span class="sp"></span>${t ? '<button class="btn" id="pa-n">Nova ação</button>' : ""}</div>\n      ${e.length ? `<div class="tbl-wrap"><table><thead><tr><th>Ação</th><th>Fator</th><th>Responsável</th><th>Prazo</th><th>Situação</th><th></th></tr></thead><tbody>${e.map(a => `<tr><td><b>${esc(a.acao)}</b>${a.evidencia ? `<div class="hint">Prova: ${esc(a.evidencia)}</div>` : ""}</td><td>${esc((NR1_DIMS[a.dim] || [])[1] || "")}${a.loja ? `<div class="hint">${esc(ljNome(a.loja))}</div>` : ""}</td><td>${esc(a.resp || "—")}</td><td>${fd(a.prazo)}</td><td><span class="pill ${i(a)[0]}">${i(a)[1]}</span></td><td class="n">${t ? `<button class="btn ghost sm" data-pe="${a.id}">Atualizar</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : '<div class="empty"><b>Nenhuma ação ainda</b>No mapa de calor, use "Criar ação" nos fatores em amarelo ou vermelho.</div>'}</section>`, 
        d();
        const l = $("#pa-n", n);
        l && (l.onclick = () => formAcaoNR1(a, s, 0)), $$("[data-pe]", n).forEach(e => e.onclick = () => formAcaoNR1(a, s, null, (S.data.psi || []).find(a => a.id === e.dataset.pe)));
    }
    "rod" === e && (n.innerHTML = `<section class="panel"><ul class="list">${o.map(a => {
        const e = a.ativa && a.ate && a.ate < iso(hoje());
        return `<li><div class="t"><div><b>${esc(a.titulo)}</b></div><div>Aberta em ${fdP(a.criadaEm)}${a.ate ? " · até " + fd(a.ate) : ""} · ${(a.responderam || []).length} de ${a.convidados || "—"} responderam</div></div><span class="pill ${a.ativa ? e ? "warn" : "ok" : "mut"}">${a.ativa ? e ? "Prazo encerrado" : "Aberta" : "Encerrada"}</span>${t ? `${a.ativa ? `<button class="btn ghost sm" data-lb="${a.id}">Lembrete</button>` : ""}<button class="btn ghost sm" data-tg="${a.id}">${a.ativa ? "Encerrar" : "Reabrir"}</button>${(a.responderam || []).length ? "" : `<button class="btn ghost sm" data-rx="${a.id}" style="color:var(--bad)">Excluir</button>`}` : ""}</li>`;
    }).join("")}</ul>\n      <p class="note">Repita a avaliação pelo menos uma vez por ano e sempre que houver mudança grande (nova loja, troca de gestor, metas novas) ou um relato grave no Canal de ética.</p></section>`, 
    $$("[data-tg]", n).forEach(e => e.onclick = () => {
        const o = S.data.pesq.find(a => a.id === e.dataset.tg);
        o.ativa = !o.ativa, save("pesq"), audit(`${o.ativa ? "Reabriu" : "Encerrou"} a avaliação de riscos psicossociais "${o.titulo}"`), 
        vPsi(a, "rod");
    }), $$("[data-rx]", n).forEach(e => e.onclick = () => confirmar("Excluir esta avaliação? Ninguém respondeu ainda.", () => {
        S.data.pesq = S.data.pesq.filter(a => a.id !== e.dataset.rx), save("pesq"), vPsi(a, "rod");
    }, "Excluir", !0)), $$("[data-lb]", n).forEach(a => a.onclick = () => copiarLembreteNR1(S.data.pesq.find(e => e.id === a.dataset.lb)))), 
    "doc" === e && (n.innerHTML = `${r}<section class="panel" style="max-width:760px"><h2>Inventário de riscos psicossociais</h2><p class="hint" style="margin-top:0">Documento para anexar ao PGR (Programa de Gerenciamento de Riscos), com a metodologia, o resultado por fator, a classificação e o plano de ação. Deve ser revisado e assinado pelo responsável pelo PGR da empresa (técnico de segurança, SESMT ou consultoria).</p>\n      <div class="grid"><div class="fld"><label for="pd-r">Responsável pela avaliação</label><input class="inp" id="pd-r" value="${esc(S.data.config.psiResp || S.user.nome || "")}"></div><div class="fld"><label for="pd-t">Responsável técnico pelo PGR (se houver)</label><input class="inp" id="pd-t" value="${esc(S.data.config.psiTec || "")}" placeholder="Nome e registro"></div></div>\n      <div class="row end"><button class="btn" id="pd-p">Gerar e imprimir</button></div></section>`, 
    d(), $("#pd-p", n).onclick = () => {
        S.data.config.psiResp = $("#pd-r", n).value.trim(), S.data.config.psiTec = $("#pd-t", n).value.trim(), 
        save("config"), docNR1(s, S.data.config.psiResp, S.data.config.psiTec), audit(`Gerou o inventário de riscos psicossociais (${s.titulo})`);
    });
}
