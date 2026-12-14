const TIPOS_EXAME = {
    admissional: "Admissional",
    periodico: "Periódico",
    retorno: "Retorno ao trabalho",
    mudanca: "Mudança de risco ocupacional",
    demissional: "Demissional"
}, NX_LOGO_DOC = '<svg width="34" height="31" viewBox="20 20 580 520" aria-hidden="true"><path d="M30 528V196c0-30 18-48 46-50L226 260v136z" fill="#5AA2FF"/><path d="M404 124 578 30v330H404z" fill="#3B82F6"/><path d="M36 168c8-32 42-56 78-82 26-19 50-44 74-54 22-9 44-4 60 12l316 290c16 15 16 32 2 46l-96 90c-16 15-38 15-54 0L104 166c-18-16-48-20-68 2z" fill="#9CC8FF"/></svg>', CSS_GUIA = "<style>.gx{font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:11.5px;line-height:1.35;max-width:760px;margin:0 auto}\n.gx .topo{display:flex;align-items:center;gap:12px;background:#0B1E4A;color:#fff;padding:12px 16px;border-radius:6px 6px 0 0}.gx .topo .mx{display:flex;align-items:center;gap:8px;font-weight:800;font-size:17px;letter-spacing:.02em}\n.gx .topo .tt{flex:1;text-align:right}.gx .topo .tt b{display:block;font-size:13.5px;letter-spacing:.02em}.gx .topo .tt span{font-size:10.5px;opacity:.85}\n.gx .faixa{display:flex;justify-content:space-between;border:1px solid #0B1E4A;border-top:0;padding:6px 16px;font-size:10.5px;background:#EEF3FB}\n.gx .q{background:#DCE6F5;border:1px solid #9FB3D3;border-bottom:0;padding:4px 8px;font-weight:700;font-size:10.5px;letter-spacing:.04em;margin-top:10px;color:#0B1E4A}\n.gx table{width:100%;border-collapse:collapse}.gx td{border:1px solid #9FB3D3;padding:5px 8px;vertical-align:top}.gx td small{display:block;font-size:9px;color:#4B5B7A;text-transform:uppercase;letter-spacing:.03em;margin-bottom:2px}.gx td b{font-size:12px}\n.gx .tp td{text-align:center;font-size:11px}.gx .tp .x{font-size:15px;color:#0B1E4A}.gx .tp .on{background:#EEF3FB;font-weight:700}\n.gx .obs{border:1px solid #9FB3D3;border-top:0;padding:7px 9px;font-size:10.5px;color:#273449}\n.gx .ass{display:flex;gap:28px;margin-top:34px}.gx .ass div{flex:1;text-align:center;border-top:1px solid #111827;padding-top:5px;font-size:10.5px}\n.gx .rod{display:flex;justify-content:space-between;align-items:center;margin-top:18px;padding-top:7px;border-top:2px solid #0B1E4A;font-size:9.5px;color:#4B5B7A}.gx .rod b{color:#0B1E4A}</style>";

function docEncaminhamento(a, e, o) {
    const t = S.data.config.empresa || {}, s = S.data.config.sst || {}, i = (a, e, o = 1) => `<td colspan="${o}"><small>${a}</small><b>${e || "&nbsp;"}</b></td>`, n = (String(o.num || "") + (a.cpf || "") + e).split("").reduce((a, e) => 31 * a + e.charCodeAt(0) >>> 0, 7).toString(36).toUpperCase().slice(0, 8), r = {
        admissional: "Exame obrigatório antes de o trabalhador assumir as atividades.",
        periodico: "Exame realizado na periodicidade definida no PCMSO da empresa.",
        retorno: "Exame obrigatório no primeiro dia de volta ao trabalho, após afastamento igual ou superior a 30 dias por doença ou acidente.",
        mudanca: "Exame obrigatório antes da mudança para atividade com risco ocupacional diferente.",
        demissional: "Exame realizado até a data do término do contrato, salvo dispensa prevista na NR-7."
    }[e] || "";
    return `${CSS_GUIA}<div class="gx"><div class="topo"><span class="mx"><img src="${LOGO_MARCA}" alt="NEXUM RH" style="height:34px;display:block"></span><span class="tt"><b>GUIA DE ENCAMINHAMENTO PARA EXAME OCUPACIONAL</b><span>Atestado de Saúde Ocupacional (ASO), conforme a NR-7</span></span></div>\n  <div class="faixa"><span>Guia nº <b>${esc(o.num || "")}</b></span><span>Emitida em <b>${(new Date).toLocaleDateString("pt-BR")}</b></span><span>Comparecer até <b>${o.ate ? fdP(o.ate) : "—"}</b></span></div>\n  <div class="q">EMPREGADOR</div><table><tr>${i("Razão social", esc(t.nome || S.tenant.nome || ""), 2)}${i("CNPJ", esc(t.cnpj || S.tenant.cnpj || ""))}</tr><tr>${i("Endereço", esc([ t.endereco, t.cidade ].filter(Boolean).join(", ")), 2)}${i("Responsável", esc(t.responsavel || S.user && S.user.nome || ""))}</tr></table>\n  <div class="q">TRABALHADOR</div><table><tr>${i("Nome", esc(a.nome), 2)}${i("CPF", esc(a.cpf || ""))}${i("Nascimento", a.nascimento ? fdP(a.nascimento) : "")}</tr><tr>${i("Cargo", esc(a.cargo || ""))}${i("CBO", esc(a.cbo || ""))}${i("Setor / loja", esc(a.depto || a.loja || ""))}${i("Admissão", a.admissao ? fdP(a.admissao) : "")}</tr></table>\n  <div class="q">TIPO DE EXAME</div><table class="tp"><tr>${Object.entries(TIPOS_EXAME).map(([a, o]) => `<td class="${a === e ? "on" : ""}"><span class="x">${a === e ? "☒" : "☐"}</span> ${o}</td>`).join("")}</tr></table>${r ? `<div class="obs">${r}</div>` : ""}\n  <div class="q">CLÍNICA / MÉDICO DO TRABALHO</div><table><tr>${i("Clínica", esc(o.clinica || s.clinica || ""), 2)}${i("Telefone", esc(o.telClinica || s.telClinica || ""))}</tr><tr>${i("Endereço", esc(o.endClinica || s.endClinica || ""), 3)}</tr></table>\n  <div class="q">RISCOS OCUPACIONAIS (PGR) E EXAMES COMPLEMENTARES (PCMSO)</div><table><tr>${i("Riscos a que o trabalhador está ou estará exposto", esc(o.riscos || s.riscos || "Ausência de risco ocupacional específico"))}</tr><tr>${i("Exames complementares", esc(o.exames || "Somente exame clínico"))}</tr></table>\n  <div class="obs">Exame custeado pelo empregador, sem nenhum custo para o trabalhador (NR-7). Apresente esta guia e um documento oficial com foto na clínica. Depois do exame, entregue o ASO ao RH ou envie a foto pelo Portal do Colaborador.</div>\n  <div class="ass"><div>${esc(t.responsavel || S.user && S.user.nome || "Responsável pelo RH")}<br>Responsável pelo RH</div><div>${esc(a.nome)}<br>Recebi esta guia em ____/____/______</div></div>\n  <div class="rod"><span>Emitido pelo <b>NEXUM RH</b></span><span>Código de verificação <b>${n}</b></span></div></div>`;
}

let _h2p = null;

function carregarH2P() {
    return window.html2pdf ? Promise.resolve() : _h2p || (_h2p = new Promise((a, e) => {
        const o = document.createElement("script");
        o.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js", 
        o.onload = a, o.onerror = () => {
            _h2p = null, e(new Error("Sem conexão para gerar o PDF."));
        }, document.head.appendChild(o);
    }), _h2p);
}

function paginasPDF(a) {
    try {
        const e = a.internal.getNumberOfPages(), o = a.internal.pageSize.getWidth(), t = a.internal.pageSize.getHeight();
        for (let s = 1; s <= e; s++) a.setPage(s), a.setFontSize(8), a.setTextColor(90, 102, 128), 
        a.text(`Página ${s} de ${e}`, o - 10, t - 5, {
            align: "right"
        });
    } catch (a) {}
}

async function baixarPDF(a, e) {
    try {
        toast("Gerando o PDF…"), await carregarH2P();
        const o = document.createElement("div");
        o.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#fff;display:flex;align-items:center;justify-content:center;font:600 16px Arial,sans-serif;color:#0B1E4A", 
        o.textContent = "Gerando o PDF…", document.body.appendChild(o);
        const t = document.createElement("div");
        t.style.cssText = "width:700px;background:#fff;padding:0;position:relative", t.innerHTML = e, 
        document.body.prepend(t);
        const s = window.scrollY;
        window.scrollTo(0, 0), await new Promise(a => setTimeout(a, 80)), await window.html2pdf().set({
            margin: [ 10, 10, 12, 10 ],
            filename: String(a).replace(/[\\/:*?"<>|]+/g, "-") + ".pdf",
            image: {
                type: "jpeg",
                quality: .97
            },
            html2canvas: {
                scale: 2,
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
        }).from(t).toPdf().get("pdf").then(paginasPDF).save(), t.remove(), o.remove(), window.scrollTo(0, s);
    } catch (a) {
        document.querySelectorAll('body > div[style*="2147483647"]').forEach(a => a.remove()), 
        toast(a.message || "Não foi possível gerar o PDF.", !0);
    }
}

function painelExames(a) {
    $("#ex-p", a) || (a.insertAdjacentHTML("afterbegin", `<section class="panel" id="ex-p"><h2 style="margin-bottom:4px">Encaminhar para exame ocupacional</h2><p class="hint" style="margin-top:0">Emita a guia, baixe em PDF e envie ao Portal do Colaborador, onde o funcionário também baixa em PDF.</p>\n    <div class="row" style="gap:8px;flex-wrap:wrap">${Object.entries(TIPOS_EXAME).map(([a, e]) => `<button class="btn ${"periodico" === a ? "" : "sec"}" data-ex="${a}">${"mudanca" === a ? "Mudança de função" : e}</button>`).join("")}</div></section>`), 
    $$("[data-ex]", a).forEach(a => a.onclick = () => modalEncaminhamento(null, a.dataset.ex)));
}

function modalEncaminhamento(a, e = "periodico", o) {
    const t = S.data.colab.filter(a => "desligado" !== a.status || a.desligamento && diffD(pd(a.desligamento), hoje()) <= 15).sort((a, e) => a.nome.localeCompare(e.nome)), s = S.data.config.sst || {};
    modal("Encaminhar para exame ocupacional", `<div class="grid"><div class="fld"><label for="en-c">Funcionário</label><select class="inp" id="en-c">${opts(t.map(a => [ a.id, a.nome ]), a || "")}</select></div><div class="fld"><label for="en-t">Exame</label><select class="inp" id="en-t">${opts(Object.entries(TIPOS_EXAME), e)}</select></div>\n    <div class="fld"><label for="en-cl">Clínica</label><input class="inp" id="en-cl" value="${esc(s.clinica || "")}"></div><div class="fld"><label for="en-tc">Telefone da clínica</label><input class="inp" id="en-tc" value="${esc(s.telClinica || "")}"></div><div class="fld full"><label for="en-ec">Endereço da clínica</label><input class="inp" id="en-ec" value="${esc(s.endClinica || "")}"></div>\n    <div class="fld full"><label for="en-r">Riscos ocupacionais (do PGR)</label><input class="inp" id="en-r" value="${esc(s.riscos || "")}" placeholder="Ex.: ergonômico (postura em pé); acidente (trânsito, para motoboys)"></div><div class="fld full"><label for="en-x">Exames complementares (do PCMSO)</label><input class="inp" id="en-x" placeholder="Em branco = só exame clínico"></div><div class="fld"><label for="en-a">Comparecer até</label><input class="inp" type="date" id="en-a" value="${iso(addD(hoje(), 5))}"></div></div>`, {
        size: "lg",
        foot: '<button class="btn sec" id="en-pdf">Baixar PDF</button><button class="btn sec" id="en-pr">Visualizar / imprimir</button><button class="btn sec" id="en-wa">WhatsApp</button><button class="btn" id="en-ok">Enviar ao portal</button>',
        onMount: a => {
            const e = () => {
                const e = colabById($("#en-c", a).value), o = $("#en-t", a).value, t = {
                    num: `${(new Date).getFullYear()}-${String((S.data.config.encSeq || 0) + 1).padStart(4, "0")}`,
                    clinica: $("#en-cl", a).value.trim(),
                    telClinica: $("#en-tc", a).value.trim(),
                    endClinica: $("#en-ec", a).value.trim(),
                    riscos: $("#en-r", a).value.trim(),
                    exames: $("#en-x", a).value.trim(),
                    ate: $("#en-a", a).value
                };
                return S.data.config.sst = {
                    ...S.data.config.sst || {},
                    clinica: t.clinica,
                    telClinica: t.telClinica,
                    endClinica: t.endClinica,
                    riscos: t.riscos || (S.data.config.sst || {}).riscos
                }, {
                    c: e,
                    t: o,
                    x: t
                };
            };
            $("#en-pr", a).onclick = () => {
                const {c: a, t: o, x: t} = e();
                printDoc(`Encaminhamento ${TIPOS_EXAME[o]}`, docEncaminhamento(a, o, t));
            }, $("#en-pdf", a).onclick = () => {
                const {c: a, t: o, x: t} = e();
                baixarPDF(`Guia exame ${TIPOS_EXAME[o].toLowerCase()} - ${a.nome}`, docEncaminhamento(a, o, t));
            }, $("#en-wa", a).onclick = () => {
                const {c: a, t: o, x: t} = e(), s = (a.telefone || "").replace(/\D/g, "");
                if (!s) return toast("Funcionário sem telefone.", !0);
                window.open(`https://wa.me/55${s}?text=${encodeURIComponent(`Olá, ${a.nome.split(" ")[0]}! Você está encaminhado(a) para o exame ${TIPOS_EXAME[o].toLowerCase()}.\nClínica: ${t.clinica}\nEndereço: ${t.endClinica}\nTelefone: ${t.telClinica}\nCompareça até ${fd(t.ate)} com documento com foto. A guia está no Portal do Colaborador. Depois, envie a foto do ASO pelo portal.`)}`, "_blank", "noopener");
            }, $("#en-ok", a).onclick = () => {
                const {c: a, t: t, x: s} = e();
                if (!s.clinica) return toast("Informe a clínica.", !0);
                S.data.config.encSeq = (S.data.config.encSeq || 0) + 1, save("config");
                const i = enviarDoc(a, `Encaminhamento: exame ${TIPOS_EXAME[t].toLowerCase()}`, docEncaminhamento(a, t, s), "exame", !1), n = S.data.docs.find(a => a.id === i);
                n && (n.exame = {
                    tipo: t,
                    ate: s.ate,
                    num: s.num
                }, save("docs")), a.portal && a.portal.ativo ? toast("Encaminhamento enviado ao portal.") : toast(`${a.nome.split(" ")[0]} ainda não tem acesso ao portal: use o WhatsApp ou imprima a guia.`, !0), 
                audit(`Encaminhou ${a.nome} para exame ${TIPOS_EXAME[t].toLowerCase()}`), closeModal(), 
                o && o();
            };
        }
    });
}

function painelASOs(a) {
    const e = S.data.solic.filter(a => "aso" === a.tipo && "pendente" === a.status), o = S.data.docs.filter(a => "exame" === a.categoria).sort((a, e) => (e.enviadoEm || "").localeCompare(a.enviadoEm || "")).slice(0, 12);
    a.insertAdjacentHTML("afterbegin", `<div class="row" style="margin-bottom:12px"><span class="hint">A guia vai ao portal; o funcionário faz o exame e envia a foto do ASO, que chega aqui para você aprovar.</span><span class="sp"></span>${podeEditar() ? '<button class="btn" id="ss-enc">Encaminhar para exame</button>' : ""}</div>\n    ${e.length ? `<section class="panel"><h2>ASOs recebidos para aprovar (${e.length})</h2><ul class="list">${e.map(a => `<li><div class="t"><div><b>${esc(nome(a.colabId))}</b> · ${esc(TIPOS_EXAME[a.dados.tipo] || "Exame")}</div><div>Exame em ${fd(a.dados.data)} · resultado informado: ${"inapto" === a.dados.resultado ? "inapto" : "apto"}</div></div>${a.dados.anexo ? `<a class="btn ghost sm" href="${a.dados.anexo.data}" download="${esc(a.dados.anexo.nome || "aso")}">Ver ASO</a>` : ""}<button class="btn sm" data-dec="${a.id}">Analisar</button></li>`).join("")}</ul></section>` : ""}\n    ${o.length ? `<section class="panel"><h2>Encaminhamentos enviados</h2><ul class="list">${o.map(a => `<li><div class="t"><div><b>${esc(nome(a.colabId))}</b> · ${esc(a.titulo)}</div><div>Enviado em ${fdh(a.enviadoEm)}${a.exame && a.exame.ate ? ` · comparecer até ${fd(a.exame.ate)}` : ""}</div></div>${S.data.solic.some(e => "aso" === e.tipo && e.dados.docId === a.id) ? '<span class="pill ok">ASO enviado</span>' : '<span class="pill warn">aguardando ASO</span>'}</li>`).join("")}</ul></section>` : ""}`);
    const t = $("#ss-enc", a);
    t && (t.onclick = () => modalEncaminhamento("", "periodico", () => go("sst"))), 
    $$("[data-dec]", a).forEach(a => a.onclick = () => {
        S.portalAba = "solic", go("portal");
    });
}

function modalDocumentos(a = "todos") {
    const e = S.data.docs.filter(e => "comprovante" !== e.categoria && ("todos" === a || ("pend" === a ? "pendente" === e.status && !1 !== e.requer : e.status === a))).sort((a, e) => (e.enviadoEm || "").localeCompare(a.enviadoEm || "")), o = a => S.data.docs.filter(e => "comprovante" !== e.categoria && ("pend" === a ? "pendente" === e.status && !1 !== e.requer : e.status === a)).length;
    modal("Documentos e assinaturas", `<div class="row" style="margin-bottom:12px">${[ [ "todos", "Todos" ], [ "pend", `Aguardando (${o("pend")})` ], [ "assinado", `Assinados (${o("assinado")})` ], [ "recusado", `Recusados (${o("recusado")})` ] ].map(([e, o]) => `<button class="btn ${e === a ? "" : "sec"} sm" data-fl="${e}">${o}</button>`).join("")}<span class="sp"></span>${podeEditar() ? '<button class="btn sm" id="md-nv">Novo documento ou contrato</button>' : ""}</div>\n    ${e.length ? `<div class="tbl-wrap" style="max-height:60vh;overflow:auto"><table><thead><tr><th>Funcionário</th><th>Documento</th><th>Enviado</th><th>Situação</th><th>Assinatura</th><th></th></tr></thead><tbody>${e.map(a => {
        const e = a.assinatura || {};
        return `<tr><td><b>${esc(nome(a.colabId))}</b></td><td>${esc(a.titulo)}</td><td class="hint">${fdh(a.enviadoEm)}</td><td>${(a => "assinado" === a.status ? '<span class="pill ok">Assinado</span>' : "recusado" === a.status ? '<span class="pill bad">Recusado</span>' : !1 === a.requer ? '<span class="pill">Enviado</span>' : '<span class="pill warn">Aguardando</span>')(a)}${"recusado" === a.status && a.recusa ? `<div class="hint" style="max-width:220px">Motivo: ${esc(a.recusa.motivo)}</div>` : ""}</td>\n      <td>${"assinado" === a.status ? `<div class="row" style="gap:6px;flex-wrap:nowrap">${e.selfie ? `<img src="${e.selfie}" alt="Selfie" style="width:44px;height:44px;object-fit:cover;border-radius:6px">` : ""}<div class="hint">${fdh(e.em)}${e.geo ? "<br>com localização" : ""}</div></div>` : ""}</td><td class="n" style="white-space:nowrap"><button class="btn ghost sm" data-vd="${a.id}">Ver</button>${podeEditar() && "assinado" !== a.status ? `<button class="btn ghost sm" data-rd="${a.id}">Reenviar</button>` : ""}</td></tr>`;
    }).join("")}</tbody></table></div>` : '<div class="panel empty"><b>Nenhum documento</b></div>'}`, {
        size: "lg",
        onMount: e => {
            $$("[data-fl]", e).forEach(a => a.onclick = () => modalDocumentos(a.dataset.fl));
            const o = $("#md-nv", e);
            o && (o.onclick = () => {
                closeModal(), S.tplAba = "padrao", go("docs");
            }), $$("[data-vd]", e).forEach(e => e.onclick = () => {
                const o = S.data.docs.find(a => a.id === e.dataset.vd), t = o.html + ("function" == typeof blocoAssin ? blocoAssin(o) : "");
                modal(o.titulo, `<div class="doc-prev">${t}</div>`, {
                    size: "lg",
                    foot: '<button class="btn sec" id="vd-b">Voltar</button><button class="btn" id="vd-p">Imprimir / PDF</button>',
                    onMount: e => {
                        $("#vd-p", e).onclick = () => printDoc(o.titulo, t), $("#vd-b", e).onclick = () => modalDocumentos(a);
                    }
                });
            }), $$("[data-rd]", e).forEach(e => e.onclick = () => {
                const o = S.data.docs.find(a => a.id === e.dataset.rd);
                o.status = "pendente", delete o.recusa, o.enviadoEm = agoraIso(), save("docs"), 
                audit(`Reenviou "${o.titulo}" para ${nome(o.colabId)}`), toast("Documento reenviado para assinatura."), 
                modalDocumentos(a);
            });
        }
    });
}

function modalHolerites(a) {
    const e = S.data.folhas.find(e => !e.tipo && e.comp === a);
    if (!e) return toast("Gere a folha primeiro.", !0);
    const o = S.data.holerites.filter(e => e.comp === a);
    modal(`Holerites de ${mesNome(a)} no portal`, `<div class="row" style="margin-bottom:12px"><span class="hint">O funcionário assina o holerite no portal com biometria facial e informa se aceita os valores.</span><span class="sp"></span>${podeEditar() ? `<button class="btn sm" id="hp-pub">${o.length ? "Publicar os que faltam" : "Publicar todos no portal"}</button>` : ""}</div>\n    <div class="tbl-wrap" style="max-height:60vh;overflow:auto"><table><thead><tr><th>Funcionário</th><th class="n">Líquido</th><th>Assinatura</th><th>Pago</th><th></th></tr></thead><tbody>${e.itens.map(e => {
        const t = o.find(a => a.colabId === e.colabId), s = t && (n = e.colabId, S.data.assin.filter(e => "holerite" === e.tipo && e.ref === a && e.colabId === n).sort((a, e) => e.em.localeCompare(a.em))[0]), i = colabById(e.colabId) || {
            nome: e.nome
        };
        var n;
        return `<tr><td><b>${esc(i.nome)}</b></td><td class="n">${brl(folhaItem(e).liq)}</td><td>${((a, e) => a ? e && (e.versao || 1) === (a.versao || 1) ? !1 === e.aceito ? `<span class="pill bad">Recusado</span><div class="hint" style="max-width:240px">Motivo: ${esc(e.motivo || "")}</div>` : `<span class="pill ok">Aceito</span><div class="hint">${fdh(e.em)}${"facial" === e.metodo ? " · biometria facial" : e.metodo ? " · " + e.metodo : ""}</div>` : '<span class="pill warn">Aguardando assinatura</span>' : '<span class="pill">Não publicado</span>')(t, s)}</td><td>${t ? `<label class="row hint" style="gap:6px"><input type="checkbox" data-pg="${t.id}" ${t.pagoEm ? "checked" : ""} ${podeEditar() ? "" : "disabled"}> ${t.pagoEm ? fd(t.pagoEm) + confPag(t) : "não"}</label>` : ""}</td>\n        <td class="n" style="white-space:nowrap">${podeEditar() ? t ? `<button class="btn ghost sm" data-rp="${e.colabId}">Republicar</button><button class="btn ghost sm" data-ex="${t.id}" style="color:var(--bad)">Excluir do portal</button>` : `<button class="btn ghost sm" data-p1="${e.colabId}">Publicar</button>` : ""}</td></tr>`;
    }).join("")}</tbody></table></div>`, {
        size: "lg",
        onMount: t => {
            const s = (e, o) => {
                const t = S.data.holerites.find(o => o.comp === a && o.colabId === e.colabId), s = t ? (t.versao || 1) + 1 : 1;
                S.data.holerites = S.data.holerites.filter(o => !(o.comp === a && o.colabId === e.colabId)), 
                S.data.holerites.push({
                    id: `${a}_${e.colabId}`,
                    colabId: e.colabId,
                    comp: a,
                    item: {
                        ...e
                    },
                    versao: s,
                    publicadoEm: agoraIso(),
                    ...o ? {
                        motivoRepub: o
                    } : {},
                    ...t && t.pagoEm ? {
                        pagoEm: t.pagoEm
                    } : {}
                });
            }, i = $("#hp-pub", t);
            i && (i.onclick = () => {
                let t = 0;
                e.itens.forEach(a => {
                    o.some(e => e.colabId === a.colabId) || (s(a), t++);
                }), save("holerites"), audit(`Publicou ${t} holerite(s) de ${mesNome(a)} no portal`), 
                toast(`${t} holerite(s) publicados para assinatura.`), modalHolerites(a);
            }), $$("[data-p1]", t).forEach(o => o.onclick = () => {
                s(e.itens.find(a => a.colabId === o.dataset.p1)), save("holerites"), modalHolerites(a);
            }), $$("[data-rp]", t).forEach(o => o.onclick = async () => {
                const t = await nxPrompt("Motivo da republicação (o funcionário verá):", "Correção de valores");
                null !== t && (s(e.itens.find(a => a.colabId === o.dataset.rp), t.trim() || "Correção"), 
                save("holerites"), audit(`Republicou o holerite de ${nome(o.dataset.rp)} (${mesNome(a)}): ${t}`), 
                toast("Holerite republicado. O funcionário precisa assinar de novo."), modalHolerites(a));
            }), $$("[data-ex]", t).forEach(e => e.onclick = async () => {
                const o = await nxPrompt("Motivo da exclusão do portal:", "Erro no cálculo");
                if (null === o) return;
                const t = S.data.holerites.find(a => a.id === e.dataset.ex);
                S.data.holerites = S.data.holerites.filter(a => a.id !== t.id), save("holerites"), 
                audit(`Excluiu do portal o holerite de ${nome(t.colabId)} (${mesNome(a)}): ${o}`), 
                toast("Holerite retirado do portal."), modalHolerites(a);
            }), $$("[data-pg]", t).forEach(e => e.onchange = () => {
                const o = S.data.holerites.find(a => a.id === e.dataset.pg);
                o.pagoEm = e.checked ? iso(hoje()) : null, save("holerites");
                {
                    const a = colabById(o.colabId);
                    e.checked && a && a.portal && a.portal.ativo && (S.data.chat.push({
                        id: uid(),
                        colabId: o.colabId,
                        de: "rh",
                        texto: `Olá, ${a.nome.split(" ")[0]}! Seu salário de ${mesNome(o.comp)} foi pago em ${fd(o.pagoEm)}. Confira no seu extrato bancário e, se o valor estiver diferente, use o botão "Valor diferente" no holerite para enviar o comprovante.`,
                        em: (new Date).toISOString(),
                        por: S.user.nome,
                        lido: !1
                    }), save("chat"));
                }
                audit(`${e.checked ? "Marcou como pago" : "Desmarcou o pagamento de"} o holerite de ${nome(o.colabId)} (${mesNome(a)})`), 
                modalHolerites(a);
            });
        }
    });
}

function modalComprovante(a) {
    modal("Anexar comprovante ao portal", `<div class="grid"><div class="fld full"><label for="cv-c">Funcionário</label><select class="inp" id="cv-c">${opts(ativos().map(a => [ a.id, a.nome ]), "")}</select></div><div class="fld"><label for="cv-t">Tipo</label><select class="inp" id="cv-t">${opts([ "Pagamento de salário", "Adiantamento salarial", "Vale", "Férias", "13º salário", "Rescisão", "Outro" ].map(a => [ a, a ]), "Pagamento de salário")}</select></div>\n    <div class="fld"><label for="cv-m">Referência</label><input class="inp" type="month" id="cv-m" value="${a || iso(hoje()).slice(0, 7)}"></div><div class="fld"><label for="cv-v">Valor (R$)</label><input class="inp" id="cv-v" inputmode="decimal"></div><div class="fld"><label for="cv-d">Data do pagamento</label><input class="inp" type="date" id="cv-d" value="${iso(hoje())}"></div>\n    <div class="fld full"><label for="cv-a">Comprovante (PDF ou foto)</label><input class="inp" type="file" id="cv-a" accept="application/pdf,image/*"></div></div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cv-ok">Enviar ao portal</button>',
        onMount: a => $("#cv-ok", a).onclick = async () => {
            const e = colabById($("#cv-c", a).value), o = $("#cv-a", a).files[0], t = $("#cv-t", a).value;
            if (!e || !o) return toast("Escolha o funcionário e o arquivo.", !0);
            let s;
            try {
                s = await lerArqRH(o);
            } catch (a) {
                return toast(a.message, !0);
            }
            const i = enviarDoc(e, `Comprovante: ${t} (${mesNome($("#cv-m", a).value)})`, `<h2>Comprovante de ${esc(t.toLowerCase())}</h2><p>Referência: ${mesNome($("#cv-m", a).value)}${num($("#cv-v", a).value) ? ` · Valor: ${brl(num($("#cv-v", a).value))}` : ""} · Pago em ${fd($("#cv-d", a).value)}</p>`, "comprovante", !1), n = S.data.docs.find(a => a.id === i);
            n && (n.anexo = {
                nome: o.name,
                tipo: o.type,
                data: s
            }, save("docs")), audit(`Enviou comprovante (${t}) para ${e.nome}`), closeModal(), 
            toast("Comprovante enviado ao portal.");
        }
    });
}

function cartaDeslig(a, e, o) {
    const t = S.data.config.empresa || {}, s = esc(t.nome || ""), i = `${esc(t.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    })}`, n = (a, e) => `<div class="ass"><div>${a}</div><div>${e}</div></div>`, r = o.avisoDias || 30, d = fd(e.dem);
    return `${{
        sjc: `<h2>Comunicado de dispensa sem justa causa</h2><p>Prezado(a) <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "")}, ${esc(a.cargo || "")}.</p><p>Comunicamos que, por decisão da empresa, seu contrato de trabalho será rescindido <b>sem justa causa</b>, com ${"trabalhado" === e.aviso ? `aviso prévio <b>trabalhado</b> de ${Math.min(r, 30)} dias a partir desta data${r > 30 ? ` e mais ${r - 30} dias de aviso proporcional indenizado (Lei 12.506/2011)` : ""}. Durante o aviso, você poderá optar pela redução de 2 horas diárias ou por faltar 7 dias corridos, sem prejuízo do salário (CLT, art. 488)` : `aviso prévio <b>indenizado</b> de ${r} dias (CLT, art. 487, § 1º; Lei 12.506/2011), com afastamento a partir de ${d}`}.</p><p>As verbas rescisórias serão pagas em até 10 dias contados do término do contrato (art. 477, § 6º). Você terá direito ao saque do FGTS com a multa de 40% e, se preencher os requisitos, ao seguro-desemprego. Compareça ao exame demissional conforme o encaminhamento.</p>`,
        pd: `<h2>Pedido de demissão</h2><p>A ${s}.</p><p>Eu, <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "")}, ocupante do cargo de ${esc(a.cargo || "")}, comunico por livre e espontânea vontade o meu pedido de demissão${"naocumprido" === e.aviso ? ", solicitando a dispensa do cumprimento do aviso prévio, ciente de que a empresa poderá descontar o período não cumprido (CLT, art. 487, § 2º)" : ", cumprindo o aviso prévio de 30 dias (CLT, art. 487)"}.</p><p>Estou ciente de que, nesta modalidade, não há direito à multa de 40% do FGTS, ao saque do FGTS nem ao seguro-desemprego.</p>`,
        jc: `<h2>Comunicado de dispensa por justa causa</h2><p>Prezado(a) <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "")}.</p><p>Comunicamos a rescisão do seu contrato de trabalho <b>por justa causa</b>, com efeito em ${d}, nos termos do art. 482 da CLT, em razão dos fatos já apurados e registrados${e.fatos ? `: ${esc(e.fatos)}` : ""}.</p><p>Serão pagos o saldo de salário e as férias vencidas com 1/3, se houver, em até 10 dias (art. 477, § 6º). A assinatura indica apenas o recebimento deste comunicado.</p>`,
        acordo: `<h2>Termo de rescisão por acordo entre as partes</h2><p>${s} e <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "")}, acordam a extinção do contrato de trabalho em ${d}, nos termos do art. 484-A da CLT: aviso prévio indenizado e multa do FGTS pela metade (20%), demais verbas integrais, saque de até 80% do FGTS e sem direito ao seguro-desemprego.</p><p>As partes declaram que o acordo é livre e de comum consentimento.</p>`,
        fimexp: `<h2>Comunicado de término do contrato de experiência</h2><p>Prezado(a) <b>${esc(a.nome)}</b>.</p><p>Comunicamos que o seu contrato de experiência, iniciado em ${fd(e.adm)}, <b>não será prorrogado nem convertido</b> em contrato por prazo indeterminado, encerrando-se em ${d}, no seu término normal (CLT, art. 443, § 2º, "c"). Nesta hipótese não há aviso prévio nem a indenização do art. 479.</p>`,
        antexp_emp: `<h2>Comunicado de rescisão antecipada do contrato de experiência</h2><p>Prezado(a) <b>${esc(a.nome)}</b>.</p><p>Comunicamos a rescisão antecipada do seu contrato de experiência em ${d}, por iniciativa da empresa, com o pagamento da indenização do art. 479 da CLT (metade da remuneração devida até o fim do contrato).</p>`,
        antexp_col: `<h2>Pedido de rescisão antecipada do contrato de experiência</h2><p>Eu, <b>${esc(a.nome)}</b>, peço a rescisão antecipada do meu contrato de experiência em ${d}, ciente da indenização prevista no art. 480 da CLT, limitada ao valor do art. 479.</p>`
    }[e.motivo] || `<h2>Comunicado de desligamento</h2><p>${esc(a.nome)} — desligamento em ${d}.</p>`}<p>${i}.</p>${"pd" === e.motivo || "antexp_col" === e.motivo ? n(esc(a.nome) + "<br>Empregado(a)", `Recebido por ${s}`) : n(s + "<br>Empregador", esc(a.nome) + "<br>Ciente em ___/___/______")}`;
}

function docAvisoPrevio(a, e) {
    const o = S.data.config.empresa || {}, t = Math.floor(diffD(pd(a.admissao), pd(e.data)) / 365), s = Math.min(90, 30 + 3 * t), i = iso(addD(pd(e.data), ("trabalhado" === e.modo ? 30 : s) - 1));
    return "empresa" === e.quem ? `<h2>Aviso prévio do empregador</h2><p>Prezado(a) <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "")}, ${esc(a.cargo || "")}.</p><p>Pelo presente, comunicamos que a partir de <b>${fd(e.data)}</b> fica V.Sa. em aviso prévio ${"trabalhado" === e.modo ? `<b>trabalhado</b> de 30 dias, até ${fd(i)}${s > 30 ? `, com ${s - 30} dias de aviso proporcional indenizado (Lei 12.506/2011)` : ""}. Escolha a redução da jornada: <br>( ) 2 horas a menos por dia &nbsp;&nbsp; ( ) 7 dias corridos sem trabalhar no final do aviso (CLT, art. 488)` : `<b>indenizado</b> de ${s} dias, ficando dispensado(a) do trabalho a partir desta data`}.</p><p>${esc(o.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR")}.</p><div class="ass"><div>${esc(o.nome || "")}<br>Empregador</div><div>${esc(a.nome)}<br>Ciente em ___/___/______</div></div>` : `<h2>Aviso prévio do empregado (pedido de demissão)</h2><p>A ${esc(o.nome || "")}.</p><p>Eu, <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "")}, comunico meu pedido de demissão e ${"trabalhado" === e.modo ? `cumprirei o aviso prévio de 30 dias, de ${fd(e.data)} a ${fd(iso(addD(pd(e.data), 29)))}` : "solicito a dispensa do cumprimento do aviso prévio, ciente do desconto previsto no art. 487, § 2º, da CLT, caso a empresa não a aceite"}.</p><p>${esc(o.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR")}.</p><div class="ass"><div>${esc(a.nome)}<br>Empregado(a)</div><div>Recebido por ${esc(o.nome || "")}</div></div>`;
}

function docNaoProrrog(a, e) {
    const o = S.data.config.empresa || {};
    return `<h2>Comunicado de não prorrogação do contrato de experiência</h2><p>Prezado(a) <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "")}.</p><p>Comunicamos que o seu contrato de experiência, iniciado em ${fd(a.admissao)}, <b>não será prorrogado</b> e se encerra em <b>${fd(e)}</b>, no seu término normal (CLT, arts. 443, § 2º, "c", e 445, parágrafo único). Não há aviso prévio nem a indenização do art. 479 nesta hipótese. As verbas rescisórias serão pagas em até 10 dias (art. 477, § 6º).</p><p>${esc(o.cidade || "")}, ${(new Date).toLocaleDateString("pt-BR")}.</p><div class="ass"><div>${esc(o.nome || "")}<br>Empregador</div><div>${esc(a.nome)}<br>Ciente em ___/___/______</div></div>`;
}

function modalDocsResc(a) {
    const e = S.data.colab.filter(a => "desligado" !== a.status || a.desligamento && diffD(pd(a.desligamento), hoje()) <= 30).sort((a, e) => a.nome.localeCompare(e.nome)), o = {
        aviso: "Aviso prévio",
        naoprorrog: "Não prorrogação da experiência"
    }[a];
    modal(o, `<div class="grid"><div class="fld full"><label for="dr-c">Funcionário</label><select class="inp" id="dr-c">${opts(e.filter(e => "naoprorrog" !== a || "experiencia" === e.tipo).map(a => [ a.id, a.nome ]), "")}</select></div>\n    ${"aviso" === a ? `<div class="fld"><label for="dr-q">Quem dá o aviso</label><select class="inp" id="dr-q">${opts([ [ "empresa", "A empresa (dispensa)" ], [ "empregado", "O empregado (pedido de demissão)" ] ], "empresa")}</select></div><div class="fld"><label for="dr-m">Aviso</label><select class="inp" id="dr-m">${opts([ [ "trabalhado", "Trabalhado" ], [ "indenizado", "Indenizado ou dispensado" ] ], "trabalhado")}</select></div>` : ""}\n    <div class="fld"><label for="dr-d">${"aviso" === a ? "Data do aviso" : "Término da experiência"}</label><input class="inp" type="date" id="dr-d" value="${iso(hoje())}"></div></div>`, {
        foot: '<button class="btn sec" id="dr-pr">Visualizar / imprimir</button><button class="btn" id="dr-env">Enviar ao portal para assinar</button>',
        onMount: e => {
            const t = () => {
                const o = colabById($("#dr-c", e).value);
                if ("naoprorrog" === a && o && o.admissao) {
                    const a = o.expFim2 && o.expFim2 >= iso(hoje()) ? o.expFim2 : o.expFim1 || iso(addD(pd(o.admissao), 44));
                    $("#dr-d", e).value = a;
                }
            };
            $("#dr-c", e).onchange = t, t();
            const s = () => {
                const o = colabById($("#dr-c", e).value);
                return o ? "aviso" === a ? docAvisoPrevio(o, {
                    quem: $("#dr-q", e).value,
                    modo: $("#dr-m", e).value,
                    data: $("#dr-d", e).value
                }) : docNaoProrrog(o, $("#dr-d", e).value) : "";
            };
            $("#dr-pr", e).onclick = () => {
                const a = s();
                if (!a) return toast("Escolha o funcionário.", !0);
                printDoc(o, a);
            }, $("#dr-env", e).onclick = () => {
                const a = colabById($("#dr-c", e).value), t = s();
                if (!t) return toast("Escolha o funcionário.", !0);
                enviarDoc(a, `${o} (${fd($("#dr-d", e).value)})`, t, "documento", !0), audit(`Enviou ${o.toLowerCase()} para ${a.nome}`), 
                closeModal(), toast("Enviado ao portal para assinatura.");
            };
        }
    });
}

function enviarDocsRescisao(a, e, o) {
    if (!a.portal || !a.portal.ativo) return 0;
    const t = S.data.config.empresa || {};
    enviarDoc(a, `Carta de desligamento (${fd(e.dem)})`, cartaDeslig(a, e, o), "documento", !0);
    const s = enviarDoc(a, `Termo de rescisão (TRCT) — ${fd(e.dem)}`, trctProf(a, t, e, o), "documento", !0), i = S.data.docs.find(a => a.id === s);
    return i && (i.aceite = !0, i.liquido = o.liq, save("docs")), 2;
}

async function iniciarAdmissaoDigital(a) {
    if (S.data.colab.some(e => e.cpf && a.cpf && e.cpf.replace(/\D/g, "") === a.cpf.replace(/\D/g, "") && "desligado" !== e.status)) return toast("Já existe um cadastro ativo com este CPF.", !0);
    const e = {
        id: uid(),
        nome: a.nome,
        cpf: a.cpf,
        telefone: a.telefone,
        email: a.email || "",
        cargo: a.cargo,
        depto: a.depto || "",
        salario: a.salario,
        tipo: a.tipo,
        admissao: a.inicio,
        status: "admissao",
        dependentes: 0,
        criadoEm: agoraIso()
    };
    S.data.colab.push(e), save("colab"), a.colabId = e.id, save("admis");
    const o = enviarDoc(e, "Encaminhamento: exame admissional", docEncaminhamento(e, "admissional", {
        num: `${(new Date).getFullYear()}-${String((S.data.config.encSeq || 0) + 1).padStart(4, "0")}`,
        ate: iso(addD(pd(a.inicio), -1))
    }), "exame", !1);
    S.data.config.encSeq = (S.data.config.encSeq || 0) + 1, save("config");
    const t = S.data.docs.find(a => a.id === o);
    if (t && (t.exame = {
        tipo: "admissional",
        ate: iso(addD(pd(a.inicio), -1))
    }, save("docs")), audit(`Iniciou a admissão digital de ${e.nome}`), !e.cpf) return toast("Informe o CPF para liberar o portal ao candidato.", !0);
    await gerarAcesso(e, "admissao", senhaSugerida());
}

function aplicarFichaAdmissao(a, e) {
    const o = a.dados || {};
    [ "rg", "pis", "nascimento", "mae", "cep", "endereco", "cidade", "email", "telefone", "banco", "escolaridade", "estadoCivil" ].forEach(a => {
        o[a] && (e[a] = o[a]);
    }), o.foto && (e.foto = o.foto), Array.isArray(o.dependentesLista) && (e.dependentesLista = o.dependentesLista, 
    e.dependentes = o.dependentesLista.filter(a => !1 !== a.ir).length);
    const t = S.data.admis.find(a => a.colabId === e.id);
    if (t) {
        const a = {
            "Documento com foto (RG ou CNH) e CPF": o.rg,
            "Comprovante de residência": o.endereco,
            "PIS/NIT": o.pis,
            "Dados bancários ou chave PIX": o.banco
        };
        Object.entries(a).forEach(([a, e]) => {
            e && !t.check[a] && (t.check[a] = `${fd(iso(hoje()))} · informado pelo portal`);
        }), save("admis");
    }
    return save("colab"), "Ficha de admissão aplicada ao cadastro.";
}

function vReunioes(a) {
    const e = (S.data.reunioes || []).slice().sort((a, e) => e.inicio.localeCompare(a.inicio)), o = podeEditar();
    a.innerHTML = `<div class="row" style="margin-bottom:12px"><span class="hint">Sala com câmera, bate-papo e envio de arquivos, para conversar com um funcionário à distância. Ele entra pelo portal.</span><span class="sp"></span>${o ? '<button class="btn" id="ru-n">Nova reunião</button>' : ""}</div>\n    ${e.length ? `<section class="panel"><ul class="list">${e.map(a => `<li><div class="t"><div><b>${esc(a.titulo)}</b> · ${esc(nome(a.colabId))}</div><div>${fdh(a.inicio)} · ${"encerrada" === a.status ? "encerrada" : "agendada"}</div></div>${"encerrada" !== a.status ? `<button class="btn sm" data-ru="${a.id}">Entrar</button>${o ? `<button class="btn ghost sm" data-rx="${a.id}">Encerrar</button>` : ""}` : ""}</li>`).join("")}</ul></section>` : '<div class="panel empty"><b>Nenhuma reunião</b>Marque uma conversa por vídeo com qualquer funcionário que tenha acesso ao portal.</div>'}`;
    const t = $("#ru-n", a);
    t && (t.onclick = () => {
        const a = ativos().filter(a => a.portal && a.portal.ativo);
        if (!a.length) return toast("Ninguém tem acesso ao portal ainda.", !0);
        const e = new Date(Date.now() + 9e5), o = new Date(e.getTime() - 6e4 * e.getTimezoneOffset()).toISOString().slice(0, 16);
        modal("Nova reunião por vídeo", `<div class="fld"><label for="ru-c">Com</label><select class="inp" id="ru-c">${opts(a.map(a => [ a.id, a.nome ]), a[0].id)}</select></div><div class="fld"><label for="ru-t">Assunto</label><input class="inp" id="ru-t" placeholder="Ex.: alinhamento de metas"></div><div class="fld"><label for="ru-d">Data e hora</label><input class="inp" type="datetime-local" id="ru-d" value="${o}"></div>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ru-ok">Agendar</button>',
            onMount: a => $("#ru-ok", a).onclick = () => {
                const e = $("#ru-t", a).value.trim(), o = $("#ru-d", a).value;
                if (!e || !o) return toast("Informe o assunto e a data.", !0);
                const t = {
                    id: uid(),
                    colabId: $("#ru-c", a).value,
                    titulo: e,
                    inicio: new Date(o).toISOString(),
                    status: "agendada",
                    por: S.user.nome,
                    criadoEm: agoraIso()
                };
                S.data.reunioes = [ ...S.data.reunioes || [], t ], save("reunioes"), S.data.chat.push({
                    id: uid(),
                    colabId: t.colabId,
                    de: "rh",
                    texto: `Reunião por vídeo marcada: "${e}", ${fdh(t.inicio)}. Entre pelo portal, em Reuniões.`,
                    em: agoraIso(),
                    por: S.user.nome,
                    lido: !1
                }), save("chat"), audit(`Marcou reunião com ${nome(t.colabId)}`), closeModal(), 
                go("reuniao");
            }
        });
    }), $$("[data-ru]", a).forEach(a => a.onclick = () => {
        const o = e.find(e => e.id === a.dataset.ru);
        abrirReuniao({
            tid: S.tenant.id,
            rid: o.id,
            papel: "host",
            titulo: o.titulo,
            meuNome: `${S.user.nome} (RH)`,
            lerArq: lerArqRH
        });
    }), $$("[data-rx]", a).forEach(a => a.onclick = () => {
        S.data.reunioes.find(e => e.id === a.dataset.rx).status = "encerrada", save("reunioes"), 
        go("reuniao");
    });
}

function marcarCiencias(a) {
    $$("[data-pr]:not([data-cz])", a).forEach(a => {
        a.dataset.cz = "1";
        const e = S.data.ocorr.find(e => e.id === a.dataset.pr);
        if (!e) return;
        const o = e.docId && S.data.docs.find(a => a.id === e.docId), t = S.data.assin.filter(a => "ocorr" === a.tipo && a.ref === e.id).sort((a, e) => e.em.localeCompare(a.em))[0];
        let s = "";
        o && "assinado" === o.status ? s = `<button class="btn ghost sm" data-czv="d|${o.id}" style="color:var(--ok)">Ciente em ${new Date(o.assinatura.em).toLocaleDateString("pt-BR")}</button>` : o && "recusado" === o.status ? s = `<button class="btn ghost sm" data-czv="d|${o.id}" style="color:var(--bad)">Recusou</button>` : t ? s = `<button class="btn ghost sm" data-czv="a|${t.id}" style="color:${t.aceito ? "var(--ok)" : "var(--bad)"}">${t.aceito ? `Ciente em ${new Date(t.em).toLocaleDateString("pt-BR")}` : "Recusou"}</button>` : (colabById(e.colabId) || {}).portal && (s = '<span class="hint" style="margin-right:6px">aguardando ciência</span>'), 
        s && a.insertAdjacentHTML("beforebegin", s);
    }), $$("[data-czv]:not([data-czl])", a).forEach(a => {
        a.dataset.czl = "1", a.onclick = () => {
            const [e, o] = a.dataset.czv.split("|");
            if ("d" === e) {
                const a = S.data.docs.find(a => a.id === o), e = a.assinatura || {};
                return modal(a.titulo, "recusado" === a.status ? `<p style="margin-top:0"><b>Recusado em ${fdtR(a.recusa.em)}.</b></p><p style="white-space:pre-wrap">${esc(a.recusa.motivo)}</p>` : `${e.selfie ? `<img src="${e.selfie}" alt="Foto no momento do aceite" style="width:100%;max-width:320px;border-radius:10px;display:block;margin-bottom:10px">` : ""}<p style="margin:0">Aceito por <b>${esc(e.nome || "")}</b> em ${fdtR(e.em)}${"facial" === e.modo ? ", com reconhecimento facial" : ", com foto"}.</p><p class="hint" style="word-break:break-all">Código de integridade: ${esc(e.hash || "")}</p>`, {
                    size: "sm"
                });
            }
            const t = S.data.assin.find(a => a.id === o), s = colabById(t.colabId) || {};
            modal(t.aceito ? "Ciência registrada" : "Recusa do funcionário", t.aceito ? `${t.foto ? `<img src="${t.foto}" alt="Foto no momento da ciência" style="width:100%;max-width:320px;border-radius:10px;display:block;margin-bottom:10px">` : ""}<p style="margin:0"><b>${esc(s.nome || "")}</b> deu ciência em ${fdtR(t.em)}${"facial" === t.metodo ? ", com reconhecimento facial" : ", com foto"}.</p><p class="hint" style="word-break:break-all">Código de integridade: ${esc(t.hash)}</p>` : `<p style="margin-top:0"><b>${esc(s.nome || "")}</b> recusou em ${fdtR(t.em)} e registrou a sua versão:</p><p style="white-space:pre-wrap">${esc(t.motivo)}</p><p class="hint">Se o funcionário se recusar a dar ciência, duas testemunhas podem assinar o documento impresso confirmando que ele foi lido e entregue.</p>`, {
                size: "sm"
            });
        };
    });
}

function publicarHoleriteUm(a, e) {
    const o = a.itens.find(a => a.colabId === e);
    if (!o) return;
    const t = S.data.holerites.find(o => o.comp === a.comp && o.colabId === e);
    S.data.holerites = S.data.holerites.filter(o => !(o.comp === a.comp && o.colabId === e)), 
    S.data.holerites.push({
        id: `${a.comp}_${e}`,
        colabId: e,
        comp: a.comp,
        item: {
            ...o
        },
        publicadoEm: (new Date).toISOString(),
        ...t ? {
            versao: (t.versao || 1) + 1,
            motivoRepub: "Holerite atualizado pelo RH"
        } : {}
    }), save("holerites");
}

function extrasFolha(a, e, o) {
    if (!e) return;
    const t = $("#fo-body", a);
    if (!t) return;
    const s = iso(new Date(+o.slice(0, 4), +o.slice(5), 0)), i = ativos().filter(a => "pj" !== a.tipo && !e.itens.some(e => e.colabId === a.id) && (!a.admissao || a.admissao <= s));
    i.length && !e.fechada && podeEditar() && t.insertAdjacentHTML("afterbegin", `<div class="panel" style="border-color:var(--warn);background:var(--warn-s);padding:12px 16px"><div class="row"><span style="flex:1"><b>${i.length} funcionário(s) ativo(s) fora desta folha:</b> ${i.map(a => esc(a.nome)).join(", ")}. Eles foram cadastrados depois que a folha foi gerada.</span><button class="btn sm" id="fo-inc">Incluir na folha</button></div></div>`);
    const n = $("#fo-inc", a);
    n && (n.onclick = () => {
        i.forEach(a => e.itens.push({
            colabId: a.id,
            nome: a.nome,
            cargo: a.cargo,
            sal: num(a.salario),
            dep: a.dependentes || 0,
            adic: 0,
            desc: descAdiant(a.id, o),
            adiant: descAdiant(a.id, o)
        })), save("folhas"), audit(`Incluiu ${i.length} funcionário(s) na folha de ${mesNome(o)}`), 
        toast("Incluído(s). Importe o ponto de novo para calcular as horas."), vFolhaMensal(a, o);
    });
    const r = $("table", t);
    if (!r || !e.itens.length) return;
    r.closest(".tbl-wrap") && r.closest(".tbl-wrap").insertAdjacentHTML("beforebegin", `<div class="row" style="margin:0 0 12px"><label class="hint" for="fo-sel">Colaborador</label><select class="inp" id="fo-sel" style="width:auto;max-width:320px">${opts([ [ "", `Todos (${e.itens.length})` ], ...e.itens.slice().sort((a, e) => a.nome.localeCompare(e.nome)).map(a => [ a.colabId, a.nome ]) ], S.folhaSel || "")}</select><span id="fo-um" class="row" style="gap:6px"></span></div>`);
    const d = $("#fo-sel", a);
    if (!d) return;
    const l = () => {
        const t = d.value;
        S.folhaSel = t, $$("tr[data-fc]", r).forEach(a => {
            a.style.display = t && a.dataset.fc !== t ? "none" : "";
        });
        const s = $("#fo-um", a);
        if (!t) return void (s.innerHTML = "");
        const i = e.itens.find(a => a.colabId === t), n = S.data.holerites.find(a => a.comp === o && a.colabId === t);
        s.innerHTML = `<button class="btn sec sm" id="fo-u-pr">Ver e imprimir o holerite</button>${podeEditar() ? `<button class="btn sm" id="fo-u-pub">${n ? "Publicar de novo no portal" : "Publicar no portal"}</button>` : ""}${n ? '<span class="pill ok">no portal</span>' : ""}`, 
        $("#fo-u-pr", s).onclick = () => {
            const a = colabById(t) || {
                nome: i.nome,
                cargo: i.cargo
            }, e = S.data.holerites.find(a => a.comp === o && a.colabId === t), s = aceitePortal("holerite", o, t), n = s && (!e || (s.versao || 1) === (e.versao || 1));
            printDoc(`Holerite ${i.nome} ${o}`, holeriteProf(a, S.data.config.empresa || {}, o, i, folhaItem(i), {
                pago: e && e.pagoEm,
                assinatura: n ? blocoAceitePortal(s, a.nome) : ""
            }));
        };
        const c = $("#fo-u-pub", s);
        c && (c.onclick = () => confirmar(`Publicar o holerite de <b>${esc(i.nome)}</b> (${mesNome(o)}) no portal para assinatura?${e.fechada ? "" : "<br><br>A folha ainda está aberta: se mudar os valores, publique de novo."}`, () => {
            publicarHoleriteUm(e, t), audit(`Publicou o holerite de ${i.nome} (${mesNome(o)})`), 
            toast("Holerite publicado no portal."), l();
        }, "Publicar"));
    };
    d.onchange = l, l();
}

function atalhosDash(a) {
    podeEditar() && (a.insertAdjacentHTML("afterbegin", '<section class="panel" style="padding:14px 18px"><div class="row" style="gap:8px"><b style="margin-right:6px">Atalhos</b>\n    <button class="btn sm" data-at2="ia">Análise do mês</button><button class="btn sec sm" data-at2="fech">Fechamento do mês</button><button class="btn sec sm" data-at="contratos">Contratos e termos</button><button class="btn sec sm" data-at="docs">Documentos enviados</button><button class="btn sec sm" data-at="exame">Encaminhar exame</button><button class="btn sec sm" data-at="folha">Folha e holerites</button><button class="btn sec sm" data-at="novo">Cadastrar funcionário</button></div></section>'), 
    $$("[data-at]", a).forEach(a => a.onclick = () => {
        const e = a.dataset.at;
        "contratos" === e ? (S.tplAba = "padrao", go("docs")) : "docs" === e ? modalDocumentos() : "exame" === e ? modalEncaminhamento("", "admissional", () => go("sst")) : "folha" === e ? go("folha") : formColab();
    }), $$("[data-at2]", a).forEach(a => a.onclick = () => "ia" === a.dataset.at2 ? analiseMesIA() : fechamentoGuiado()));
}

new MutationObserver(() => {
    const a = $("#view");
    a && S.data && S.data.ocorr && requestAnimationFrame(() => marcarCiencias(a));
}).observe(document.documentElement, {
    childList: !0,
    subtree: !0
});

const MOD_DISP = [ [ "sjc", "Dispensa sem justa causa" ], [ "jc", "Dispensa por justa causa (art. 482)" ], [ "pd", "Pedido de demissão (carta do funcionário)" ], [ "acordo", "Acordo entre as partes (art. 484-A)" ], [ "fimexp", "Término do contrato de experiência" ], [ "antexp_emp", "Rescisão antecipada da experiência pela empresa (art. 479)" ], [ "antexp_col", "Rescisão antecipada da experiência pelo funcionário (art. 480)" ] ], avisoDiasDe = (a, e) => {
    const o = pd(a.admissao), t = pd(e) || hoje();
    if (!o) return 30;
    let s = t.getFullYear() - o.getFullYear();
    return (t.getMonth() < o.getMonth() || t.getMonth() === o.getMonth() && t.getDate() < o.getDate()) && s--, 
    Math.min(90, 30 + 3 * Math.max(0, s));
};

function modalCartaDispensa() {
    modal("Carta de dispensa", `<div class="grid"><div class="fld full"><label for="cd-c">Funcionário</label><select class="inp" id="cd-c">${opts(S.data.colab.filter(a => "pj" !== a.tipo && ("desligado" !== a.status || a.desligamento && diffD(pd(a.desligamento), hoje()) <= 60)).sort((a, e) => a.nome.localeCompare(e.nome)).map(a => [ a.id, a.nome ]), "")}</select></div>\n    <div class="fld full"><label for="cd-m">Modalidade</label><select class="inp" id="cd-m">${opts(MOD_DISP, "sjc")}</select></div><div class="fld"><label for="cd-d">Data do desligamento</label><input class="inp" type="date" id="cd-d" value="${iso(hoje())}"></div>\n    <div class="fld" id="cd-av-w"><label for="cd-av">Aviso prévio</label><select class="inp" id="cd-av">${opts([ [ "indenizado", "Indenizado" ], [ "trabalhado", "Trabalhado" ], [ "naocumprido", "Não cumprido / dispensado" ] ], "indenizado")}</select></div>\n    <div class="fld full" id="cd-f-w" style="display:none"><label for="cd-f">Fatos (obrigatório na justa causa)</label><textarea class="inp" id="cd-f" placeholder="Descreva com data, hora, local e testemunhas. Indique a alínea do art. 482."></textarea></div></div><p class="hint" id="cd-h"></p>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="cd-pr">Imprimir</button><button class="btn" id="cd-env">Enviar ao portal</button>',
        onMount: a => {
            const e = () => $("#cd-m", a).value, o = () => {
                const o = e(), t = colabById($("#cd-c", a).value) || {};
                $("#cd-f-w", a).style.display = "jc" === o ? "" : "none", $("#cd-av-w", a).style.display = [ "sjc", "pd", "acordo" ].includes(o) ? "" : "none", 
                $("#cd-h", a).textContent = [ "sjc", "acordo" ].includes(o) ? `Aviso prévio de ${avisoDiasDe(t, $("#cd-d", a).value)} dias (Lei 12.506/2011)${"acordo" === o ? "; no acordo, o aviso indenizado é pago pela metade" : ""}. Pagamento das verbas em até 10 dias (art. 477, §6º).` : "jc" === o ? "Use a justa causa só com prova documental ou testemunhal. Na dúvida, fale com o advogado." : "";
            };
            [ "#cd-m", "#cd-c", "#cd-d" ].forEach(e => $(e, a).onchange = o), o();
            const t = () => {
                const o = colabById($("#cd-c", a).value);
                if (!o) return toast("Escolha o funcionário.", !0), null;
                const t = e(), s = $("#cd-f", a).value.trim();
                return "jc" === t && s.length < 20 ? (toast("Descreva os fatos da justa causa.", !0), 
                null) : {
                    c: o,
                    html: cartaDeslig(o, {
                        motivo: t,
                        dem: $("#cd-d", a).value,
                        adm: o.admissao,
                        aviso: $("#cd-av", a).value,
                        fatos: s
                    }, {
                        avisoDias: avisoDiasDe(o, $("#cd-d", a).value)
                    }),
                    tit: `${MOD_DISP.find(a => a[0] === t)[1]} (${fd($("#cd-d", a).value)})`
                };
            };
            $("#cd-pr", a).onclick = () => {
                const a = t();
                a && printDoc(a.tit, a.html);
            }, $("#cd-env", a).onclick = () => {
                const a = t();
                if (a) {
                    if (!a.c.portal || !a.c.portal.ativo) return toast("Este funcionário não tem acesso ao portal: use Imprimir.", !0);
                    enviarDoc(a.c, a.tit, a.html, "documento", !0), audit(`Enviou ${a.tit} para ${a.c.nome}`), 
                    toast("Carta enviada ao portal para ciência."), closeModal();
                }
            };
        }
    });
}

function modalReativar() {
    const a = S.data.colab.filter(a => "desligado" === a.status).sort((a, e) => (e.desligamento || "").localeCompare(a.desligamento || ""));
    if (!a.length) return toast("Não há funcionários desligados.", !0);
    modal("Reativar funcionário desligado", `<div class="fld"><label for="ra-c">Funcionário</label><select class="inp" id="ra-c">${opts(a.map(a => [ a.id, `${a.nome}${a.desligamento ? " · desligado em " + fd(a.desligamento) : ""}` ]), "")}</select></div><div class="fld"><label for="ra-d">Nova data de admissão</label><input class="inp" type="date" id="ra-d" value="${iso(hoje())}"></div><p class="hint" id="ra-h"></p>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ra-ok">Reativar</button>',
        onMount: a => {
            const e = () => {
                const e = colabById($("#ra-c", a).value), o = e && e.desligamento ? diffD(pd(e.desligamento), pd($("#ra-d", a).value) || hoje()) : 999;
                $("#ra-h", a).innerHTML = `A reativação abre um <b>novo contrato</b>: o período anterior fica no histórico, e a nova admissão precisa ser informada ao eSocial (S-2200).${o < 90 && e && "sjc" === (e.motivoDeslig || "sjc") ? `<br><br><b style="color:var(--bad)">Atenção:</b> faz só ${o} dias da dispensa sem justa causa. Recontratar em menos de 90 dias pode ser visto como fraude ao FGTS e ao seguro-desemprego (Portaria MTb 384/1992).` : ""}${e && e.recontratar && "sim" !== e.recontratar.v ? `<br><br><b style="color:var(--bad)">Atenção:</b> marcado(a) como ${RECONTRATAR[e.recontratar.v][1].toLowerCase()}${e.recontratar.motivo ? ": " + esc(e.recontratar.motivo) : ""}.` : ""}`;
            };
            $("#ra-c", a).onchange = e, $("#ra-d", a).onchange = e, e(), $("#ra-ok", a).onclick = () => {
                const e = colabById($("#ra-c", a).value), o = $("#ra-d", a).value;
                e && o && (e.contratosAnteriores = [ ...e.contratosAnteriores || [], {
                    admissao: e.admissao,
                    desligamento: e.desligamento || "",
                    motivo: e.motivoDeslig || ""
                } ], e.status = "ativo", e.admissao = o, delete e.desligamento, delete e.motivoDeslig, 
                e.reativadoEm = iso(hoje()), save("colab"), audit(`Reativou ${e.nome} com nova admissão em ${fd(o)}`), 
                closeModal(), toast(`${e.nome.split(" ")[0]} reativado(a). Libere o portal de novo se precisar.`), 
                go("colab"));
            };
        }
    });
}

const diaUtilAte = a => {
    const e = new Date(a);
    for (;[ 0, 6 ].includes(e.getDay()); ) e.setDate(e.getDate() - 1);
    return e;
};

function modal13() {
    const a = hoje().getFullYear();
    modal("Calculadora de 13º salário", `<div class="row" style="margin-bottom:12px"><select class="inp" id="d13-c" style="width:auto;max-width:280px">${opts(ativos().filter(a => ![ "pj", "estagio" ].includes(a.tipo)).sort((a, e) => a.nome.localeCompare(e.nome)).map(a => [ a.id, a.nome ]), "")}</select><input class="inp" type="number" id="d13-a" value="${a}" style="width:100px"></div><div id="d13-r"></div>`, {
        size: "lg",
        onMount: a => {
            const e = () => {
                const e = colabById($("#d13-c", a).value), o = +$("#d13-a", a).value, t = e && calc13(e, o), s = $("#d13-r", a);
                if (!t) return void (s.innerHTML = '<p class="hint">Sem 13º para este ano (admissão posterior ou sem dados).</p>');
                const i = diaUtilAte(new Date(o, 10, 30)), n = diaUtilAte(new Date(o, 11, 20)), r = r2(t.total - t.inss - t.irrf - t.adiant), d = (a, e, o) => `<tr><td>${a}</td><td class="n">${o ? `<b>${brl(e)}</b>` : brl(e)}</td></tr>`;
                s.innerHTML = `<p style="margin-top:0"><b>${t.avos}/12 avos</b> (cada mês com 15 dias ou mais de trabalho conta 1 avo) · salário ${brl(t.sal)}${t.media ? ` + média de variáveis ${brl(t.media)} (horas extras, adicionais e comissões)` : ""} · <b>13º bruto ${brl(t.total)}</b></p>\n        <div class="cols"><section class="panel" style="margin:0"><h2>Em 2 parcelas</h2><table class="tbl"><tbody>\n          <tr><td colspan="2"><b>1ª parcela</b> · pagar até <b>${i.toLocaleDateString("pt-BR")}</b></td></tr>${d("Metade do 13º, sem INSS e sem IRRF", r2(t.total / 2))}${t.adiant ? d("(−) adiantado nas férias", t.adiant) : ""}${d("Valor a pagar", t.p1, !0)}\n          <tr><td colspan="2" style="padding-top:12px"><b>2ª parcela</b> · pagar até <b>${n.toLocaleDateString("pt-BR")}</b></td></tr>${d("13º bruto", t.total)}${d("(−) 1ª parcela e adiantamentos", r2(t.p1 + t.adiant))}${d("(−) INSS sobre o 13º inteiro", t.inss)}${d("(−) IRRF exclusivo na fonte", t.irrf)}${d("Valor a pagar", t.p2, !0)}\n          </tbody></table><p class="hint">FGTS: ${brl(t.fgts1)} até o dia 20 do mês seguinte à 1ª parcela e ${brl(t.fgts2)} até 20/01.</p></section>\n        <section class="panel" style="margin:0"><h2>Em parcela única</h2><table class="tbl"><tbody>${d("13º bruto", t.total)}${d("(−) INSS", t.inss)}${d("(−) IRRF", t.irrf)}${t.adiant ? d("(−) adiantado nas férias", t.adiant) : ""}${d("Valor a pagar", r, !0)}</tbody></table>\n          <p class="hint">A parcela única só é permitida se for paga até <b>${i.toLocaleDateString("pt-BR")}</b> (prazo da 1ª parcela). Pagar tudo em dezembro, de uma vez, gera multa por atraso da 1ª parcela.</p></section></div>\n        <p class="hint">Prazos da Lei 4.749/1965: 1ª parcela entre 1º de fevereiro e 30 de novembro (ou junto com as férias, se o funcionário pedir em janeiro); 2ª parcela até 20 de dezembro. Quando o prazo cai em fim de semana, o sistema mostra o dia útil anterior. Na rescisão, o 13º proporcional entra no TRCT.</p>`;
            };
            $("#d13-c", a).onchange = e, $("#d13-a", a).onchange = e, e();
        }
    });
}
