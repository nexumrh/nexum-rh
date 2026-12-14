const FER_UF = {
    AC: [ [ "01-23", "Dia do Evangélico" ], [ "06-15", "Aniversário do Acre" ], [ "09-05", "Dia da Amazônia" ], [ "11-17", "Tratado de Petrópolis" ] ],
    AL: [ [ "06-24", "São João" ], [ "06-29", "São Pedro" ], [ "09-16", "Emancipação Política de Alagoas" ], [ "11-30", "Dia do Evangélico" ] ],
    AM: [ [ "09-05", "Elevação do Amazonas a Província" ] ],
    AP: [ [ "03-19", "Dia de São José" ], [ "05-15", "Dia de Cristo Redentor" ], [ "09-13", "Criação do Território do Amapá" ] ],
    BA: [ [ "07-02", "Independência da Bahia" ] ],
    CE: [ [ "03-25", "Data Magna do Ceará" ] ],
    DF: [ [ "04-21", "Fundação de Brasília" ], [ "11-30", "Dia do Evangélico" ] ],
    ES: [],
    GO: [],
    MA: [ [ "07-28", "Adesão do Maranhão à Independência" ] ],
    MG: [ [ "04-21", "Data Magna de Minas Gerais" ] ],
    MS: [ [ "10-11", "Criação do Estado de Mato Grosso do Sul" ] ],
    MT: [],
    PA: [ [ "08-15", "Adesão do Pará à Independência" ] ],
    PB: [ [ "08-05", "Fundação do Estado da Paraíba" ] ],
    PE: [ [ "03-06", "Revolução Pernambucana (Data Magna)" ] ],
    PI: [ [ "10-19", "Dia do Piauí" ] ],
    PR: [],
    RJ: [ [ "04-23", "Dia de São Jorge" ], [ "carnaval", "Carnaval (feriado estadual)" ] ],
    RN: [ [ "10-03", "Mártires de Cunhaú e Uruaçu" ] ],
    RO: [ [ "01-04", "Criação do Estado de Rondônia" ] ],
    RR: [ [ "10-05", "Criação do Estado de Roraima" ] ],
    RS: [ [ "09-20", "Revolução Farroupilha" ] ],
    SC: [ [ "08-11", "Data Magna de Santa Catarina" ] ],
    SE: [ [ "07-08", "Emancipação Política de Sergipe" ] ],
    SP: [ [ "07-09", "Revolução Constitucionalista" ] ],
    TO: [ [ "09-08", "Nossa Senhora da Natividade" ], [ "10-05", "Criação do Estado do Tocantins" ] ]
}, FER_CIDADE = {
    "foz do iguacu": [ [ "06-10", "Aniversário de Foz do Iguaçu" ], [ "06-24", "São João Batista (padroeiro)" ], [ "corpus", "Corpus Christi" ] ],
    curitiba: [ [ "09-08", "Nossa Senhora da Luz dos Pinhais" ], [ "corpus", "Corpus Christi" ] ],
    "sao paulo": [ [ "01-25", "Aniversário de São Paulo" ], [ "corpus", "Corpus Christi" ] ],
    "rio de janeiro": [ [ "01-20", "São Sebastião (padroeiro)" ], [ "corpus", "Corpus Christi" ] ],
    "belo horizonte": [ [ "08-15", "Assunção de Nossa Senhora" ], [ "12-08", "Imaculada Conceição" ], [ "corpus", "Corpus Christi" ] ],
    "porto alegre": [ [ "02-02", "Nossa Senhora dos Navegantes" ], [ "corpus", "Corpus Christi" ] ]
}, FER_SIGLAS = Object.keys(FER_UF), semAcento = a => String(a || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

function cidadeUfEmpresa() {
    const a = String(((S.data.config || {}).empresa || {}).cidade || "").trim(), o = a.match(/^(.*?)[\s,/–-]+([A-Za-z]{2})$/);
    return o && FER_SIGLAS.includes(o[2].toUpperCase()) ? {
        cidade: o[1].trim(),
        uf: o[2].toUpperCase()
    } : {
        cidade: a,
        uf: "foz do iguacu" === semAcento(a) || "curitiba" === semAcento(a) ? "PR" : ""
    };
}

function importarFeriados(a) {
    const o = S.data.config, e = cidadeUfEmpresa(), t = (a, o) => {
        const e = (FER_UF[a] || []).map(([o, e]) => ({
            d: o,
            n: e,
            o: "Estadual · " + a
        }));
        return (FER_CIDADE[semAcento(o)] || []).forEach(([a, o]) => {
            e.some(o => o.d === a) || e.push({
                d: a,
                n: o,
                o: "Municipal"
            });
        }), e;
    }, i = a => !("corpus" !== a.d || !(o.feriadosFac || {}).corpus) || ("carnaval" === a.d ? !!(o.feriadosFac || {}).carnaval : (o.feriados || []).some(o => o.recorrente && !(o.lojas || []).length && (FER_MOVEL[a.d] ? o.movel === a.d : !o.movel && o.data.slice(-5) === a.d))), s = (a, o) => {
        const e = t(a, o);
        return e.length ? `<ul class="list">${e.map((a, o) => {
            return `<li><label class="row" style="gap:10px;flex:1;cursor:pointer"><input type="checkbox" data-fi="${o}" ${i(a) ? "disabled" : "checked"}><div class="t"><div><b>${esc(a.n)}</b></div><div>${e = a.d, 
            "corpus" === e ? "data móvel (60 dias após a Páscoa)" : "sagrado" === e ? "data móvel (68 dias após a Páscoa)" : "carnaval" === e ? "data móvel (segunda e terça)" : `${e.slice(3)}/${e.slice(0, 2)}`} · ${esc(a.o)}${i(a) ? " · já cadastrado" : ""}</div></div></label></li>`;
            var e;
        }).join("")}</ul>` : `<p class="hint">${a ? `O estado ${a} não tem feriado estadual próprio além dos nacionais.` : "Escolha o estado."}${o && !FER_CIDADE[semAcento(o)] ? " Ainda não temos a lista desta cidade: cadastre os feriados municipais abaixo, na tela de feriados, com a data e o nome (a prefeitura publica a lista oficial)." : ""}</p>`;
    };
    modal("Importar feriados do estado e da cidade", `<div class="grid"><div class="fld"><label for="fi-uf">Estado</label><select class="inp" id="fi-uf"><option value="">Escolha</option>${opts(FER_SIGLAS.map(a => [ a, a ]), e.uf)}</select></div><div class="fld"><label for="fi-c">Cidade</label><input class="inp" id="fi-c" value="${esc(e.cidade)}" placeholder="Ex.: Foz do Iguaçu"></div>${(o.lojas || []).length > 1 ? `<div class="fld full"><label for="fi-lj">Vale para</label><select class="inp" id="fi-lj">${opts([ [ "", "Toda a empresa" ], ...(o.lojas || []).map(a => [ a.id, "Só a loja " + a.nome ]) ], "")}</select></div>` : ""}</div>\n    <div id="fi-l" style="margin-top:10px">${s(e.uf, e.cidade)}</div>\n    <p class="note">Os feriados entram como "repete todo ano". Confira na prefeitura se houve mudança por lei municipal; você pode excluir qualquer um depois.</p>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="fi-ok">Importar marcados</button>',
        onMount: e => {
            const i = () => {
                $("#fi-l", e).innerHTML = s($("#fi-uf", e).value, $("#fi-c", e).value);
            };
            $("#fi-uf", e).onchange = i, $("#fi-c", e).oninput = i, $("#fi-ok", e).onclick = () => {
                const i = t($("#fi-uf", e).value, $("#fi-c", e).value), s = $$("[data-fi]:checked:not(:disabled)", e).map(a => i[+a.dataset.fi]);
                if (!s.length) return toast("Nada marcado para importar.", !0);
                const n = hoje().getFullYear(), r = ($("#fi-lj", e) || {}).value || "";
                s.forEach(a => {
                    r || "corpus" !== a.d && "carnaval" !== a.d ? o.feriados = [ ...o.feriados || [], FER_MOVEL[a.d] ? {
                        id: uid(),
                        data: `${n}-01-01`,
                        movel: a.d,
                        nome: a.n,
                        recorrente: !0,
                        ...r ? {
                            lojas: [ r ]
                        } : {}
                    } : "carnaval" === a.d ? null : {
                        id: uid(),
                        data: `${n}-${a.d}`,
                        nome: a.n,
                        recorrente: !0,
                        ...r ? {
                            lojas: [ r ]
                        } : {}
                    } ].filter(Boolean) : o.feriadosFac = {
                        ...o.feriadosFac || {},
                        [a.d]: !0
                    };
                }), !(o.empresa || {}).cidade && $("#fi-c", e).value.trim() && (o.empresa = {
                    ...o.empresa || {},
                    cidade: `${$("#fi-c", e).value.trim()}/${$("#fi-uf", e).value}`
                }), save("config"), audit(`Importou ${s.length} feriado(s) estaduais/municipais`), 
                closeModal(), toast(`${s.length} feriado(s) importado(s).`), a();
            };
        }
    });
}

if ("function" == typeof painelJornada) {
    const a = painelJornada;
    painelJornada = function(o, e) {
        a(o, e);
        try {
            const a = $("#fj-ok", o), t = a && a.closest("section");
            if (!t || $("#fi-b", t)) return;
            t.querySelector(".row").insertAdjacentHTML("beforeend", '<button class="btn sec sm" id="fi-b" style="margin-left:8px">Importar do estado e da cidade</button>'), 
            $("#fi-b", t).onclick = () => importarFeriados(e);
        } catch (a) {
            console.warn(a);
        }
    };
}

function aplicarEscDom(a, {ent: o, sai: e, int: t, comp: i}) {
    const s = iso(hoje()), n = +((S.data.config.lojas || []).find(o => o.id === a.loja) || {}).minimo || 0, r = new Set;
    let d = 0, c = 0, l = 0, p = 0;
    const u = ativos().filter(o => "pj" !== o.tipo && (!a.loja || o.loja === a.loja));
    return removerEscDom(a, !0), a.dias.filter(a => a.data >= s).forEach(s => u.forEach(u => {
        const f = turnoNormal(u, s.data), m = (s.trab || []).includes(u.id);
        u.excecoes = u.excecoes || {};
        const g = u.excecoes[s.data];
        if (!g || "escdom" === g.origem) if (m) {
            if (!f && (u.excecoes[s.data] = {
                ent: o,
                sai: e,
                int: t,
                motivo: "Escala de " + ("Feriado" === s.tipo ? "feriado" : "domingo"),
                origem: "escdom",
                esc: a.id
            }, d++, r.add(u), i)) {
                let o = null;
                for (let a = 1; a <= 6; a++) {
                    const e = addD(pd(s.data), a), t = iso(e);
                    if (0 === e.getDay() || u.excecoes[t] || !turnoDia(u, e, S.data.config) || emFolga(u, t)) continue;
                    const i = escaladosDia(u.loja || "", e).length - 1;
                    n && i < n || (!o || i > o.q) && (o = {
                        ds: t,
                        q: i
                    });
                }
                o ? (u.excecoes[o.ds] = {
                    folga: !0,
                    motivo: `Folga compensatória (${"Feriado" === s.tipo ? "feriado" : "domingo"} ${fd(s.data)})`,
                    origem: "escdom",
                    esc: a.id
                }, l++) : p++;
            }
        } else f && (u.excecoes[s.data] = {
            folga: !0,
            motivo: "Folga da escala de domingos",
            origem: "escdom",
            esc: a.id
        }, c++, r.add(u));
    })), a.aplicada = {
        em: (new Date).toISOString(),
        por: S.user.nome,
        ent: o,
        sai: e,
        int: t,
        comp: i
    }, save("colab"), save("escdom"), audit(`Aplicou a escala de domingos e feriados na jornada (${a.lojaNome || "geral"})`), 
    {
        nT: d,
        nF: c,
        nC: l,
        semC: p
    };
}

function removerEscDom(a, o) {
    const e = iso(hoje());
    let t = 0;
    return S.data.colab.forEach(o => {
        o.excecoes && Object.keys(o.excecoes).forEach(i => {
            const s = o.excecoes[i];
            i >= e && s && "escdom" === s.origem && s.esc === a.id && (delete o.excecoes[i], 
            t++);
        });
    }), o || (delete a.aplicada, save("colab"), save("escdom"), audit(`Removeu da jornada a escala de domingos e feriados (${a.lojaNome || "geral"})`)), 
    t;
}

if ("function" == typeof vEscDom) {
    const a = vEscDom;
    vEscDom = function(o) {
        a(o);
        try {
            if (!podeEditar()) return;
            const a = S.data.config.lojas || [], e = S.edLoja || (a[0] || {}).id || "", t = (S.data.escdom || []).find(a => a.id === (e || "geral"));
            if (!t || !(t.dias || []).length) return;
            const i = $("#ed-pdf", o);
            if (!i) return;
            const s = t.aplicada;
            i.insertAdjacentHTML("beforebegin", `${s ? `<span class="hint" style="margin-right:auto">Aplicada na jornada em ${fd(s.em.slice(0, 10))} (${esc(s.ent)}–${esc(s.sai)}${s.comp ? ", com folga compensatória" : ""})</span><button class="btn ghost sm" id="ed-rm" style="color:var(--bad)">Remover da jornada</button>` : ""}<button class="btn sec" id="ed-ap">${s ? "Aplicar de novo" : "Aplicar na jornada"}</button>`);
            const n = $("#ed-rm", o);
            n && (n.onclick = () => confirmar("Tirar da jornada os horários e folgas criados por esta escala (só de hoje em diante)?", () => {
                const a = removerEscDom(t);
                toast(`${a} dia(s) voltaram para a escala normal.`), vEscDom(o);
            }, "Remover", !0)), $("#ed-ap", o).onclick = () => {
                const e = s || {};
                modal("Aplicar a escala na jornada", `<p class="hint" style="margin-top:0">Quem está com <b>T</b> passa a ter horário naquele domingo ou feriado; quem está com <b>F</b> e normalmente trabalharia fica de folga. Assim o ponto, os atrasos e o banco de horas já consideram a escala, e o funcionário vê no portal. Só muda os dias de hoje em diante e não mexe em trocas ou folgas já aprovadas.</p>\n      <div class="grid"><div class="fld"><label for="ea-e">Entrada</label><input class="inp" type="time" id="ea-e" value="${esc(e.ent || "08:00")}"></div><div class="fld"><label for="ea-s">Saída</label><input class="inp" type="time" id="ea-s" value="${esc(e.sai || "14:00")}"></div><div class="fld"><label for="ea-i">Intervalo (min)</label><input class="inp" type="number" min="0" id="ea-i" value="${e.int ?? 0}"></div></div>\n      <label class="check-row"><input type="checkbox" id="ea-c" ${!1 === e.comp ? "" : "checked"}> <span>Dar uma folga compensatória nos 6 dias seguintes, no dia com mais gente na loja${(a.find(a => a.id === t.loja) || {}).minimo ? ", sem deixar a loja abaixo do mínimo" : ""}</span></label>\n      <p class="note">Com folga compensatória, o domingo ou feriado conta como dia normal. Sem ela, as horas do feriado continuam indo como extra.</p>`, {
                    foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ea-ok">Aplicar</button>',
                    onMount: a => $("#ea-ok", a).onclick = () => {
                        const e = $("#ea-e", a).value, i = $("#ea-s", a).value;
                        if (!e || !i) return toast("Informe entrada e saída.", !0);
                        const s = aplicarEscDom(t, {
                            ent: e,
                            sai: i,
                            int: Math.max(0, parseInt($("#ea-i", a).value) || 0),
                            comp: $("#ea-c", a).checked
                        });
                        closeModal(), vEscDom(o), toast(`Aplicada: ${s.nT} dia(s) de trabalho, ${s.nF} folga(s) de domingo${s.nC ? `, ${s.nC} folga(s) compensatória(s)` : ""}.${s.semC ? ` ${s.semC} sem folga possível (loja no mínimo): ajuste à mão.` : ""}`, s.semC > 0);
                    }
                });
            };
        } catch (a) {
            console.warn(a);
        }
    };
}

const UNDO = {
    snap: {},
    t: null,
    ignora: new Set([ "audit", "acessos", "faces", "bioFalhas", "config" ])
}, undoNuvem = () => "undefined" != typeof FB_ON && FB_ON && FB.tid === (S.tenant || {}).id;

function undoAnterior(a) {
    if (undoNuvem()) return FB.cache && Array.isArray(FB.cache[a]) ? FB.cache[a] : null;
    if (UNDO.snap[a]) return UNDO.snap[a];
    try {
        const o = localStorage.getItem(Store.k(S.tenant.id, a));
        return o ? JSON.parse(o) : null;
    } catch (a) {
        return null;
    }
}

if ("function" == typeof save) {
    const a = save;
    save = function(o) {
        let e = [];
        try {
            if (!UNDO.restaurando && !UNDO.ignora.has(o) && Array.isArray(S.data[o])) {
                const a = undoAnterior(o);
                if (Array.isArray(a)) {
                    const t = new Set(S.data[o].map(a => a && String(a.id)));
                    e = a.filter(a => a && null != a.id && !t.has(String(a.id)));
                }
            }
        } catch (a) {
            self.__eng && __eng(a);
        }
        const t = a.apply(this, arguments);
        try {
            !undoNuvem() && Array.isArray(S.data[o]) && !UNDO.ignora.has(o) && S.data[o].length < 3e3 && (UNDO.snap[o] = JSON.parse(JSON.stringify(S.data[o])));
        } catch (a) {
            self.__eng && __eng(a);
        }
        return e.length && e.length <= 30 && !UNDO.restaurando && mostrarDesfazer(o, e), 
        t;
    };
}

function mostrarDesfazer(a, o) {
    clearTimeout(UNDO.t), $$(".undo-bar").forEach(a => a.remove());
    const e = a => a.nome || a.titulo || a.tipo && TIPOS_OCORR && TIPOS_OCORR[a.tipo] || "", t = 1 === o.length ? e(o[0]) ? `“${String(e(o[0])).slice(0, 40)}” excluído` : "Registro excluído" : `${o.length} registros excluídos`, i = document.createElement("div");
    i.className = "undo-bar", i.setAttribute("role", "status"), i.innerHTML = `<span>${esc(t)}</span><button type="button">Desfazer</button><i></i>`, 
    document.body.appendChild(i), i.querySelector("button").onclick = () => {
        clearTimeout(UNDO.t), i.remove(), UNDO.restaurando = !0;
        try {
            const e = new Set((S.data[a] || []).map(a => String(a.id)));
            S.data[a] = [ ...S.data[a] || [], ...o.filter(a => !e.has(String(a.id))) ], save(a), 
            audit(`Desfez a exclusão de ${o.length} registro(s)`);
        } finally {
            UNDO.restaurando = !1;
        }
        S.view && go(S.view), toast("Pronto, foi restaurado.");
    }, UNDO.t = setTimeout(() => i.remove(), 1e4);
}

function passosRH() {
    const a = ("function" == typeof passosInicio ? passosInicio() : []).map(a => ({
        t: a.t,
        d: a.s,
        ok: a.ok,
        f: a.ir
    }));
    return a.push({
        t: "Ative os avisos no celular",
        d: "Saiba na hora de pedidos, atestados e mensagens.",
        ok: "function" == typeof pushLigado && pushLigado(),
        f: () => "function" == typeof pushAtivar && pushAtivar(!1).then(() => setTimeout(desenharPassos, 600))
    }), a;
}

document.head.insertAdjacentHTML("beforeend", "<style>\n.undo-bar{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:14px;background:#0b1530;color:#fff;border-radius:12px;padding:11px 12px 11px 18px;box-shadow:0 12px 30px rgba(0,0,0,.28);font-size:14px;max-width:calc(100vw - 32px);overflow:hidden}\n.undo-bar button{background:#2e7cf6;color:#fff;border:0;border-radius:8px;padding:7px 14px;font-weight:700;cursor:pointer;font:inherit;font-weight:700}\n.undo-bar i{position:absolute;left:0;bottom:0;height:3px;background:#5aa2ff;animation:undo-t 10s linear forwards}\n@keyframes undo-t{from{width:100%}to{width:0}}\n.pp-fab{position:fixed;right:24px;bottom:100px;z-index:900;display:flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:10px 16px;background:linear-gradient(135deg,#1250d4,#2e93ff);color:#fff;font:inherit;font-weight:700;box-shadow:0 10px 26px rgba(18,80,212,.35);cursor:pointer}\n.pp-fab b{background:rgba(255,255,255,.22);border-radius:999px;padding:1px 8px;font-size:12px}\n.pp-box{position:fixed;right:24px;bottom:152px;z-index:901;width:min(360px,calc(100vw - 32px));background:var(--card,#fff);color:var(--tx,#0b1530);border:1px solid var(--line,#dfe5f0);border-radius:16px;box-shadow:0 18px 44px rgba(10,20,50,.22);padding:16px;max-height:calc(100vh - 190px);overflow:auto}\n.pp-box h3{margin:0 0 2px;font-size:16px}.pp-bar{height:6px;border-radius:9px;background:var(--line,#e6ebf3);margin:10px 0 12px;overflow:hidden}.pp-bar span{display:block;height:100%;background:linear-gradient(90deg,#1250d4,#2e93ff)}\n.pp-it{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid var(--line,#eef1f6)}.pp-it .ck{flex:0 0 22px;height:22px;border-radius:50%;border:2px solid var(--line,#c9d3e3);display:grid;place-items:center;font-size:12px;font-weight:800}\n.pp-it.ok .ck{background:#16a34a;border-color:#16a34a;color:#fff}.pp-it.ok .tt{text-decoration:line-through;opacity:.6}.pp-it .tt{font-weight:600;font-size:14px}.pp-it .ds{font-size:12.5px;opacity:.7;margin-top:2px}\n.pp-it button{margin-left:auto;flex:0 0 auto}\n@media (max-width:560px){.pp-fab{bottom:96px;right:12px;padding:9px 13px}.pp-box{right:12px;bottom:146px;max-height:calc(100vh - 170px)}}\n</style>");

const PP_K = () => `nexum:pp:${(S.tenant || {}).id || ""}:${(S.user || {}).email || ""}`;

function desenharPassos() {
    if ($$(".pp-fab,.pp-box").forEach(a => a.remove()), !S.user || S.user.contador || !can("admin", "rh") || !$("#view") || "dash" === S.view || (S.data.config || {}).passosOcultos) return;
    let a = {};
    try {
        a = JSON.parse(localStorage.getItem(PP_K())) || {};
    } catch (a) {
        self.__eng && __eng(a);
    }
    const o = passosRH(), e = o.filter(a => a.ok).length;
    if (e === o.length) return;
    const t = document.createElement("button");
    t.className = "pp-fab", t.type = "button", t.innerHTML = `Primeiros passos <b>${e}/${o.length}</b>`, 
    document.body.appendChild(t);
    const i = () => {
        try {
            localStorage.setItem(PP_K(), JSON.stringify(a));
        } catch (a) {
            self.__eng && __eng(a);
        }
    }, s = () => {
        $$(".pp-box").forEach(a => a.remove());
        const t = document.createElement("div");
        t.className = "pp-box", t.setAttribute("role", "dialog"), t.setAttribute("aria-label", "Primeiros passos"), 
        t.innerHTML = `<div class="row"><h3 style="flex:1">Primeiros passos no NEXUM</h3><button class="x" aria-label="Minimizar" style="background:none;border:0;font-size:22px;cursor:pointer;color:inherit">×</button></div><div class="hint">${e} de ${o.length} concluídos</div><div class="pp-bar"><span style="width:${Math.round(100 * e / o.length)}%"></span></div>\n      ${o.map((a, o) => `<div class="pp-it ${a.ok ? "ok" : ""}"><span class="ck">${a.ok ? "✓" : o + 1}</span><div><div class="tt">${esc(a.t)}</div><div class="ds">${esc(a.d)}</div></div>${a.ok ? "" : `<button class="btn sm" data-pp="${o}">Fazer</button>`}</div>`).join("")}\n      <div class="row end" style="margin-top:10px"><button class="btn ghost sm" id="pp-off">Não mostrar mais</button></div>`, 
        document.body.appendChild(t), t.querySelector(".x").onclick = () => {
            t.remove(), a.aberto = !1, i();
        }, $$("[data-pp]", t).forEach(e => e.onclick = () => {
            o[+e.dataset.pp].f(), innerWidth < 700 && (t.remove(), a.aberto = !1, i());
        }), $("#pp-off", t).onclick = () => {
            S.data.config.passosOcultos = !0, save("config"), desenharPassos(), toast("Tudo bem. Os primeiros passos não aparecem mais.");
        };
    };
    t.onclick = () => {
        $(".pp-box") ? ($(".pp-box").remove(), a.aberto = !1) : (s(), a.aberto = !0), i();
    }, a.aberto && s();
}

if ("function" == typeof go) {
    const a = go;
    go = function(o) {
        const e = a.apply(this, arguments);
        try {
            setTimeout(desenharPassos, 50);
        } catch (a) {
            self.__eng && __eng(a);
        }
        return e;
    };
}
