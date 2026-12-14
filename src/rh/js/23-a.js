!function() {
    const a = document.createElement("style");
    a.textContent = ".ed-c.au{background:#FFF4E5;color:#9A5B00;border-color:#F3C77A}.ed-c.on.au{background:#FDE2E2;color:#B42318;border-color:#F5A3A3}\n.c37-ck{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-direction:column;gap:6px}.c37-ck li{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;line-height:1.4}.c37-ck li i{font-style:normal;flex:0 0 20px;text-align:center}\n.c37-box{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:12px;background:var(--sf,#F7F9FC)}.c37-ata{white-space:pre-wrap;font-family:inherit;min-height:260px}\n.reu .ctl button.at37.on{background:#B42318;color:#fff}.reu .tr37{position:absolute;left:14px;right:14px;bottom:14px;max-width:62%;background:rgba(0,0,0,.55);padding:6px 10px;border-radius:10px;font-size:13px;line-height:1.35;max-height:72px;overflow:hidden}", 
    document.head.appendChild(a);
}();

const FER_FONTE37 = "Decreto Judiciário nº 621/2025 do TJPR (feriados municipais de 2026)", FER_PR37 = {
    cascavel: [ [ "11-14", "Aniversário de Cascavel" ] ],
    londrina: [ [ "sagrado", "Sagrado Coração de Jesus (padroeiro)" ], [ "12-10", "Aniversário de Londrina" ] ],
    maringa: [ [ "05-10", "Aniversário de Maringá" ], [ "08-15", "Nossa Senhora da Glória (padroeira)" ] ],
    toledo: [ [ "12-14", "Aniversário de Toledo" ] ],
    "ponta grossa": [ [ "07-26", "Sant'Ana (padroeira)" ], [ "09-15", "Aniversário de Ponta Grossa" ] ],
    medianeira: [ [ "05-31", "Nossa Senhora Medianeira (padroeira)" ], [ "07-25", "Emancipação de Medianeira" ] ],
    "sao jose dos pinhais": [ [ "01-08", "Emancipação de São José dos Pinhais" ], [ "03-19", "São José (padroeiro)" ] ],
    guarapuava: [ [ "02-02", "Nossa Senhora de Belém (padroeira)" ], [ "12-09", "Aniversário de Guarapuava" ] ],
    "pato branco": [ [ "06-29", "São Pedro (padroeiro)" ], [ "12-14", "Emancipação de Pato Branco" ] ],
    "francisco beltrao": [ [ "08-15", "Nossa Senhora da Glória (padroeira)" ], [ "11-14", "Emancipação de Francisco Beltrão" ] ],
    umuarama: [ [ "06-26", "Fundação de Umuarama" ], [ "08-15", "Assunção de Nossa Senhora" ], [ "10-04", "São Francisco de Assis (padroeiro)" ] ],
    apucarana: [ [ "01-28", "Aniversário de Apucarana" ], [ "02-11", "Nossa Senhora de Lourdes (padroeira)" ] ],
    arapongas: [ [ "10-10", "Aniversário de Arapongas" ], [ "10-12", "Padroeira de Arapongas" ] ],
    colombo: [ [ "02-05", "Instalação do Município de Colombo" ], [ "05-26", "Patrona dos Produtores Colombenses" ], [ "10-07", "Nossa Senhora do Rosário (padroeira)" ] ],
    paranagua: [ [ "07-29", "Dia do Evangelho" ], [ "10-07", "Nossa Senhora do Rosário" ], [ "11-20", "Dia de Promoção da Igualdade Racial" ] ],
    "marechal candido rondon": [ [ "07-25", "Emancipação de Marechal Cândido Rondon" ], [ "10-31", "Reforma Protestante" ] ],
    "sao miguel do iguacu": [ [ "07-25", "Dia do Colono" ], [ "09-29", "São Miguel Arcanjo (padroeiro)" ], [ "11-28", "Emancipação de São Miguel do Iguaçu" ] ],
    "campo mourao": [ [ "03-19", "São José (padroeiro)" ], [ "10-14", "Aniversário de Campo Mourão" ] ],
    cambe: [ [ "06-13", "Santo Antônio (padroeiro)" ], [ "10-11", "Aniversário de Cambé" ] ],
    sarandi: [ [ "10-14", "Emancipação de Sarandi" ], [ "11-27", "Padroeira de Sarandi" ] ],
    araucaria: [ [ "02-11", "Emancipação de Araucária" ], [ "10-30", "Padroeira de Araucária" ] ],
    pinhais: [ [ "03-20", "Emancipação de Pinhais" ] ],
    "almirante tamandare": [ [ "10-28", "Emancipação de Almirante Tamandaré" ], [ "12-08", "Padroeira de Almirante Tamandaré" ] ],
    "telemaco borba": [ [ "03-06", "Dia Mundial da Oração" ], [ "03-21", "Instalação do Município de Telêmaco Borba" ], [ "06-27", "Padroeira de Telêmaco Borba" ] ],
    castro: [ [ "03-19", "Aniversário de Castro" ], [ "07-26", "Sant'Ana (padroeira)" ] ],
    irati: [ [ "07-15", "Aniversário de Irati" ], [ "09-08", "Padroeira de Irati" ] ],
    cianorte: [ [ "05-13", "Padroeira de Cianorte" ], [ "07-26", "Emancipação de Cianorte" ] ],
    "santa helena": [ [ "05-26", "Emancipação de Santa Helena" ], [ "07-25", "Dia do Colono e do Motorista" ], [ "10-31", "Dia da Reforma" ] ],
    matelandia: [ [ "05-26", "Padroeira de Matelândia" ], [ "07-25", "Emancipação de Matelândia" ] ],
    palotina: [ [ "01-22", "Padroeiro de Palotina" ], [ "07-25", "Emancipação de Palotina" ] ],
    guaira: [ [ "02-02", "Padroeira de Guaíra" ], [ "10-31", "Dia do Evangélico" ], [ "11-14", "Aniversário de Guaíra" ] ],
    corbelia: [ [ "10-28", "Padroeiro de Corbélia" ], [ "10-31", "Dia da Reforma" ], [ "12-08", "Aniversário de Corbélia" ] ],
    capanema: [ [ "05-31", "Padroeira de Capanema" ], [ "11-14", "Emancipação de Capanema" ] ],
    "dois vizinhos": [ [ "06-13", "Padroeiro de Dois Vizinhos" ], [ "07-25", "Dia do Colono" ], [ "11-28", "Dia do Município de Dois Vizinhos" ], [ "12-08", "Imaculada Conceição" ] ]
};

Object.entries(FER_PR37).forEach(([a, e]) => {
    FER_CIDADE[a] || (FER_CIDADE[a] = e);
});

const FER_CID_UF37 = {
    "sao paulo": "SP",
    "rio de janeiro": "RJ",
    "belo horizonte": "MG",
    "porto alegre": "RS",
    "foz do iguacu": "PR",
    curitiba: "PR"
};

function cidUf37(a) {
    const e = (a = String(a || "").trim()).match(/^(.*?)[\s,/–-]+([A-Za-z]{2})$/);
    return e && FER_SIGLAS.includes(e[2].toUpperCase()) ? {
        cidade: e[1].trim(),
        uf: e[2].toUpperCase()
    } : {
        cidade: a,
        uf: FER_CID_UF37[semAcento(a)] || ""
    };
}

function ferAutoLoja(a) {
    const e = S.data.config, o = cidUf37(a.cidade), t = cidadeUfEmpresa();
    if (!o.cidade) return null;
    const n = semAcento(o.cidade) === semAcento(t.cidade) || !(e.lojas || []).some(e => e.id !== a.id), i = FER_CIDADE[semAcento(o.cidade)], s = o.uf && !n && o.uf === t.uf ? [] : FER_UF[o.uf] || [];
    if (!i && !s.length) return {
        n: 0,
        semLista: !0,
        cid: o.cidade
    };
    const r = n ? null : [ a.id ], c = hoje().getFullYear();
    let d = 0;
    if ([ ...s, ...i || [] ].forEach(([o, t]) => {
        "carnaval" !== o ? "corpus" !== o || r ? (o => (e.feriados || []).some(e => e.recorrente && (FER_MOVEL[o] ? e.movel === o : !e.movel && e.data.slice(-5) === o) && (!(e.lojas || []).length || r && e.lojas.includes(a.id))))(o) || (e.feriados = [ ...e.feriados || [], {
            id: uid(),
            data: FER_MOVEL[o] ? `${c}-01-01` : `${c}-${o}`,
            ...FER_MOVEL[o] ? {
                movel: o
            } : {},
            nome: t,
            recorrente: !0,
            auto: !0,
            ...r ? {
                lojas: r
            } : {}
        } ], d++) : (e.feriadosFac || {}).corpus || (e.feriadosFac = {
            ...e.feriadosFac || {},
            corpus: !0
        }, d++) : r || (e.feriadosFac || {}).carnaval || (e.feriadosFac = {
            ...e.feriadosFac || {},
            carnaval: !0
        }, d++);
    }), e.empresa && e.empresa.cidade || (e.empresa = {
        ...e.empresa || {},
        cidade: o.uf ? `${o.cidade}/${o.uf}` : o.cidade
    }), d) try {
        audit(`Cadastrou ${d} feriado(s) de ${o.cidade} ${r ? "para a loja " + a.nome : "para a empresa"}`);
    } catch (a) {
        self.__eng && __eng(a);
    }
    return {
        n: d,
        cid: o.cidade,
        loja: !!r,
        semLista: !i
    };
}

Object.keys(FER_PR37).forEach(a => FER_CID_UF37[a] = "PR"), cidadeUfEmpresa = function() {
    return cidUf37(((S.data.config || {}).empresa || {}).cidade);
};

{
    const a = importarFeriados;
    importarFeriados = function() {
        const e = a.apply(this, arguments);
        try {
            const a = [ ...document.querySelectorAll(".modal") ].pop(), e = a && a.querySelector("p.note");
            e && !e.dataset.f37 && (e.dataset.f37 = 1, e.insertAdjacentHTML("beforeend", ` Cidades do Paraná conferidas no ${FER_FONTE37}.`));
        } catch (a) {
            self.__eng && __eng(a);
        }
        return e;
    };
}

function fer37Pendente() {
    const a = hoje(), e = a.getFullYear() + (11 === a.getMonth() ? 1 : 0);
    return 11 === a.getMonth() || 0 === a.getMonth() && a.getDate() <= 10 ? (S.data.config.ferRevisado || 0) >= e ? 0 : e : 0;
}

{
    const a = vDash;
    vDash = function(e) {
        const o = a.apply(this, arguments);
        try {
            const a = fer37Pendente();
            if (!a || !podeEditar() || $("#fe37-dz", e)) return o;
            const t = S.data.config, n = (t.feriados || []).filter(a => a.recorrente).length, i = (t.feriados || []).filter(e => !e.recorrente && e.data.startsWith(String(a - 1))).length;
            e.insertAdjacentHTML("afterbegin", `<section class="panel" id="fe37-dz" style="border-left:4px solid var(--warn)"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:220px"><b>Confira os feriados de ${a}</b><div class="hint">${n ? `${1 === n ? "Um feriado estadual ou municipal se repete" : n + " feriados estaduais e municipais se repetem"} sozinho${1 === n ? "" : "s"}. ` : "Nenhum feriado estadual ou municipal cadastrado ainda. "}${i ? `${i} feriado(s) de ${a - 1} eram só daquele ano: veja se repetem. ` : ""}Prefeituras costumam publicar pontos facultativos e feriados transferidos em dezembro.</div></div><button class="btn sm" id="fe37-v">Ver feriados de ${a}</button><button class="btn ghost sm" id="fe37-ok">Já conferi</button></div></section>`), 
            $("#fe37-v", e).onclick = () => {
                S.ferAno = a, S.cfgAba = "jornada", go("config");
            }, $("#fe37-ok", e).onclick = () => {
                S.data.config.ferRevisado = a, save("config"), $("#fe37-dz", e).remove(), toast("Anotado.");
            };
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

setTimeout(function a() {
    try {
        const a = fer37Pendente();
        if (!(a && S.tenant && S.user && podeEditar() && "undefined" != typeof FB_ON && FB_ON)) return;
        const e = `nexum:${S.tenant.id}:fer37`;
        if (localStorage.getItem(e) === String(a)) return;
        localStorage.setItem(e, String(a)), pushEnviar({
            rh: !0,
            papeis: [ "admin", "rh" ]
        }, `Confira os feriados de ${a}`, "Veja se a prefeitura publicou feriados ou pontos facultativos novos para o ano que vem.", "", "fer37-" + a);
    } catch (a) {
        self.__eng && __eng(a);
    }
}, 9e3), TIPOS_SOLIC.folga_bh = "Folga sugerida pelo RH (banco de horas)";

{
    const a = resumoSolic;
    resumoSolic = function(e) {
        if (e && "folga_bh" === e.tipo) {
            const a = e.dados || {};
            return `folga em ${fd(a.dia)}, compensando ${hmS(+a.min || 0)} do banco · ${"proposta" === e.status ? "aguardando o funcionário" : "aceita" === e.status ? "aceita" : "recusada" === e.status ? "recusada" + (e.motivo ? ": " + e.motivo : "") : e.status}`;
        }
        return a.apply(this, arguments);
    };
}

const sf37Prop = () => (S.data.solic || []).filter(a => "folga_bh" === a.tipo);

function sf37Propor(a, e, o) {
    S.data.solic.push({
        id: uid(),
        colabId: a.id,
        tipo: "folga_bh",
        status: "proposta",
        dados: {
            dia: e,
            min: o
        },
        criadoEm: (new Date).toISOString(),
        por: S.user.nome
    }), save("solic");
    try {
        audit(`Sugeriu folga a ${a.nome} em ${fd(e)} (banco de horas)`);
    } catch (a) {
        self.__eng && __eng(a);
    }
    try {
        pushEnviar({
            colabs: [ a.id ]
        }, "O RH sugeriu uma folga", `Folga em ${fd(e)} usando ${hmS(o)} do seu banco de horas. Aceite ou recuse no portal.`, "nexum_portal.html", "folgasug-" + a.id + e);
    } catch (a) {
        self.__eng && __eng(a);
    }
}

function esc37Tirar(a, e, o) {
    let t = !1;
    return (S.data.escdom || []).forEach(n => (n.dias || []).forEach(n => {
        if (n.data !== e) return;
        const i = n.trab || [];
        i.includes(a) && (n.trab = i.filter(e => e !== a), o && !n.trab.includes(o) && n.trab.push(o), 
        t = !0);
    })), t && save("escdom"), t;
}

function sf37Aplicar() {
    if (!podeEditar()) return;
    let a = 0;
    sf37Prop().filter(a => "aceita" === a.status && !a.aplicadaEm).forEach(e => {
        const o = colabById(e.colabId), t = e.dados || {};
        o && t.dia && (darFolgaBH(o, t.dia, +t.min || 0), esc37Tirar(o.id, t.dia), e.aplicadaEm = (new Date).toISOString(), 
        a++);
    }), a && (save("solic"), toast(`${a} folga(s) aceita(s) pelo portal entraram na escala e no banco de horas.`));
}

{
    const a = renderApp;
    renderApp = function() {
        const e = a.apply(this, arguments);
        return setTimeout(() => {
            try {
                sf37Aplicar();
            } catch (a) {
                console.warn(a);
            }
        }, 1200), e;
    };
}

{
    const a = load;
    load = function() {
        const e = a.apply(this, arguments);
        return setTimeout(() => {
            try {
                S.user && sf37Aplicar();
            } catch (a) {
                self.__eng && __eng(a);
            }
        }, 1500), e;
    };
}

{
    const a = painelAcoesBH;
    painelAcoesBH = function(e) {
        const o = a.apply(this, arguments);
        try {
            const a = $("#sf-p", e), t = sf37Prop().filter(a => a.dados && a.dados.dia >= iso(hoje()));
            if (!a) return o;
            const n = t.filter(a => "proposta" === a.status), i = t.filter(a => "proposta" !== a.status).slice(-6);
            $$("[data-sf]", a).forEach(a => {
                const [e, o] = a.dataset.sf.split("|");
                t.some(a => a.colabId === e && a.dados.dia === o && "recusada" !== a.status) && (a.disabled = !0, 
                a.title = "Já sugerida"), a.onclick = () => {
                    const [e, o, t] = a.dataset.sf.split("|"), n = colabById(e);
                    if (!n) return;
                    const i = n.portal && n.portal.ativo;
                    modal(`Folga para ${esc(n.nome.split(" ")[0])} em ${fd(o)}`, `<p style="margin-top:0">Saem <b>${hmS(+t)}</b> do banco de horas.</p><div class="c37-ck">${i ? '<label class="check-row"><input type="radio" name="sf37" value="p" checked> <span><b>Sugerir pelo portal</b> (recomendado): o funcionário aceita ou recusa. Quando aceitar, a folga entra na escala e no banco sozinha.</span></label>' : ""}<label class="check-row"><input type="radio" name="sf37" value="d" ${i ? "" : "checked"}> <span><b>Marcar direto</b>: já combinei com o funcionário.</span></label></div>`, {
                        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="sf37-ok">Confirmar</button>',
                        onMount: a => $("#sf37-ok", a).onclick = () => {
                            const e = ($("input[name=sf37]:checked", a) || {}).value;
                            closeModal(), "p" === e ? (sf37Propor(n, o, +t), toast(`Sugestão enviada para ${n.nome.split(" ")[0]} no portal.`)) : (darFolgaBH(n, o, +t), 
                            esc37Tirar(n.id, o), toast(`Folga marcada para ${n.nome.split(" ")[0]} em ${fd(o)}.`)), 
                            go("bh");
                        }
                    });
                };
            }), (n.length || i.length) && a.insertAdjacentHTML("beforeend", `<div class="c37-box" style="margin:12px 0 0"><b>Sugestões enviadas pelo portal</b><ul class="list" style="margin-top:6px">${[ ...n, ...i ].map(a => `<li><div class="t"><div>${esc(nome(a.colabId))} · ${pd(a.dados.dia).toLocaleDateString("pt-BR", {
                weekday: "short",
                day: "2-digit",
                month: "2-digit"
            })} (${hmS(+a.dados.min || 0)})</div><div>${"proposta" === a.status ? "Aguardando resposta" : "aceita" === a.status ? "Aceita: já está na escala e no banco" : "Recusada" + (a.motivo ? ": " + esc(a.motivo) : "")}</div></div>${"proposta" === a.status ? `<button class="btn ghost sm" data-sf37x="${a.id}">Cancelar</button>` : `<span class="pill ${"aceita" === a.status ? "ok" : "bad"}">${a.status}</span>`}</li>`).join("")}</ul></div>`), 
            $$("[data-sf37x]", a).forEach(a => a.onclick = () => confirmar("Cancelar esta sugestão de folga? O funcionário deixa de vê-la no portal.", () => {
                S.data.solic = S.data.solic.filter(e => e.id !== a.dataset.sf37x), save("solic"), 
                go("bh");
            }, "Cancelar sugestão", !0));
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

function esc37Conflitos(a) {
    const e = [];
    return (a && a.dias || []).forEach((a, o) => {
        a.data < iso(hoje()) || (a.trab || []).forEach(t => {
            const n = colabById(t), i = n && emFolga(n, a.data);
            i && e.push({
                k: o,
                d: a,
                c: n,
                au: i
            });
        });
    }), e;
}

function esc37Substituto(a, e, o) {
    const t = a.dias[e], n = a.loja || "", i = ativos().filter(a => !("pj" === a.tipo || n && a.loja !== n || a.id === o || (t.trab || []).includes(a.id) || emFolga(a, t.data))), s = e => a.dias.filter(a => (a.trab || []).includes(e.id)).length;
    return i.filter(o => "Feriado" === t.tipo || (o => {
        let t = 0;
        for (let n = e - 1; n >= 0 && t < 3; n--) {
            const e = a.dias[n];
            if ("Feriado" !== e.tipo) {
                if (!(e.trab || []).includes(o.id)) break;
                t++;
            }
        }
        return t;
    })(o) < 2).sort((a, e) => s(a) - s(e) || a.nome.localeCompare(e.nome))[0] || null;
}

{
    const a = vEscDom;
    vEscDom = function(e) {
        const o = a.apply(this, arguments);
        try {
            const a = S.data.config.lojas || [], t = S.edLoja || (a[0] || {}).id || "", n = (S.data.escdom || []).find(a => a.id === (t || "geral")), i = esc37Conflitos(n);
            if (!i.length || $("#ed37-c", e)) return o;
            e.querySelectorAll("section.panel")[0].insertAdjacentHTML("afterend", `<section class="panel" id="ed37-c" style="border-color:var(--bad)"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><h2 style="flex:1;margin:0">Escalados que vão estar ausentes (${i.length})</h2>${podeEditar() ? '<button class="btn sm" id="ed37-t">Substituir todos</button>' : ""}</div><p class="hint" style="margin:0 0 8px">Férias, atestados e licenças lançados depois de gerar a escala. A substituição escolhe quem trabalhou menos domingos e respeita a folga a cada 3 domingos.</p>\n    <ul class="list">${i.map(a => {
                const e = esc37Substituto(n, a.k, a.c.id);
                return `<li><div class="t"><div><b>${esc(a.c.nome)}</b> · ${esc(a.au)} em ${fd(a.d.data)}</div><div>${e ? `Sugestão: ${esc(e.nome)}` : "Ninguém disponível para cobrir"}</div></div>${podeEditar() && e ? `<button class="btn sec sm" data-ed37="${a.k}|${a.c.id}|${e.id}">Trocar por ${esc(e.nome.split(" ")[0])}</button>` : ""}</li>`;
            }).join("")}</ul></section>`);
            const s = (a, e, o) => {
                const t = n.dias[+a];
                t.trab = (t.trab || []).filter(a => a !== e), o && !t.trab.includes(o) && t.trab.push(o);
            };
            $$("[data-ed37]", e).forEach(a => a.onclick = () => {
                const [o, t, i] = a.dataset.ed37.split("|");
                s(o, t, i), save("escdom"), audit(`Escala de domingos: trocou ${nome(t)} por ${nome(i)} em ${fd(n.dias[+o].data)}`), 
                vEscDom(e);
            });
            const r = $("#ed37-t", e);
            r && (r.onclick = () => {
                let a = 0;
                esc37Conflitos(n).forEach(e => {
                    const o = esc37Substituto(n, e.k, e.c.id);
                    s(e.k, e.c.id, o && o.id), a++;
                }), save("escdom"), audit(`Escala de domingos: substituiu ${a} ausência(s)`), toast(`${a} ausência(s) ajustada(s).`), 
                vEscDom(e);
            });
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

{
    const a = aplicarFolgaTroca;
    aplicarFolgaTroca = function(e) {
        const o = a.apply(this, arguments);
        try {
            const a = e.dados || {};
            if ("string" == typeof o && !/não aplicada/.test(o)) {
                let t = !1;
                if ("folga" === e.tipo ? t = esc37Tirar(e.colabId, a.dia) : a.colegaId && (t = esc37Tirar(e.colabId, a.dia, a.colegaId), 
                t = esc37Tirar(a.colegaId, a.diaTroca, e.colabId) || t), t) return o + " A escala de domingos e feriados foi atualizada.";
            }
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

const semIni37 = a => addD(a, -a.getDay());

{
    const a = avisosTroca;
    avisosTroca = function(e, o, t, n) {
        const i = a.apply(this, arguments);
        try {
            const a = (a, e) => turnoDia(a, pd(e), S.data.config);
            [ [ e, n, t, a(o, n) ], [ o, t, n, a(e, t) ] ].forEach(([a, e, o, t]) => {
                if (!t) return;
                const n = a.excecoes;
                a.excecoes = {
                    ...n || {},
                    [o]: {
                        folga: !0
                    },
                    [e]: {
                        ...t
                    }
                };
                try {
                    const o = a => turnoMin(a), n = o(t);
                    n > 600 && i.push(`${a.nome.split(" ")[0]} faria ${hm(n)} de trabalho em ${fd(e)}. O limite é de 10 horas por dia, já com as 2 horas extras (CLT, art. 59).`);
                    const s = semIni37(pd(e));
                    let r = 0;
                    for (let e = 0; e < 7; e++) {
                        const t = turnoDia(a, addD(s, e), S.data.config);
                        t && (r += o(t));
                    }
                    r > limiteSemanalMin(e) + 720 && i.push(`${a.nome.split(" ")[0]} passaria de ${hm(r)} na semana de ${fd(iso(s))}: acima de ${limiteSemanalMin(e) / 60} horas mais as extras permitidas (CF, art. 7º, XIII).`);
                } finally {
                    a.excecoes = n;
                }
            });
        } catch (a) {
            console.warn(a);
        }
        return [ ...new Set(i) ];
    };
}

{
    const a = extraDecisao;
    extraDecisao = function(e) {
        let o = a.apply(this, arguments);
        try {
            if ("troca" !== e.tipo) return o;
            const a = e.dados || {}, t = colabById(e.colabId), n = colabById(a.colegaId);
            t && n && avisosTroca(t, n, a.dia, a.diaTroca).length && (o += '<label class="check-row" style="margin-top:6px"><input type="checkbox" id="dc37-f"> <span>Entendi os avisos da CLT acima e quero aprovar mesmo assim (fica registrado no histórico)</span></label>');
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    };
}

{
    const a = validarDecisao;
    validarDecisao = function(e, o) {
        const t = a.apply(this, arguments);
        if (!t || "troca" !== e.tipo) return t;
        try {
            const a = e.dados || {}, t = colabById(e.colabId), n = colabById(a.colegaId), i = t && n ? avisosTroca(t, n, a.dia, a.diaTroca) : [];
            if (i.length && (!$("#dc37-f", o) || !$("#dc37-f", o).checked)) return toast(`Esta troca descumpre a CLT: ${i[0]} Recuse ou marque que quer aprovar mesmo assim.`, !0), 
            !1;
            if (i.length) {
                a.avisosCLT = i;
                try {
                    registrarHist(t, "escala", "", `Troca aprovada com aviso da CLT: ${i.join(" ")}`.slice(0, 300), S.user.nome);
                } catch (a) {
                    self.__eng && __eng(a);
                }
            }
        } catch (a) {
            console.warn(a);
        }
        return t;
    };
}

function ct37Checar(a) {
    const e = S.data.folhas.find(e => !e.tipo && e.comp === a), o = [], t = (a, e, t) => o.push({
        ok: a,
        t: e,
        s: t
    });
    if (t(!!e, e ? "Folha do mês criada" : "A folha do mês ainda não foi criada", e ? "" : "Crie em Holerite antes de entregar."), 
    e) {
        t(!!e.fechada, e.fechada ? "Folha fechada" : "Folha ainda aberta", e.fechada ? "" : "Feche a folha para o contador receber os números finais.");
        const o = (e.itens || []).map(a => colabById(a.colabId)).filter(Boolean).filter(a => !String(a.cpf || "").replace(/\D/g, "") || !String(a.pis || "").replace(/\D/g, ""));
        t(!o.length, o.length ? `${o.length} funcionário(s) sem CPF ou PIS` : "CPF e PIS de todos preenchidos", o.slice(0, 5).map(a => a.nome.split(" ")[0]).join(", ") + (o.length > 5 ? "…" : ""));
        const n = ativos().filter(o => "pj" !== o.tipo && S.data.ponto.some(e => e.colabId === o.id && (e.data || "").startsWith(a)) && !(e.itens || []).some(a => a.colabId === o.id));
        t(!n.length, n.length ? `${n.length} funcionário(s) com ponto no mês fora da folha` : "Todos que bateram ponto estão na folha", n.slice(0, 5).map(a => a.nome.split(" ")[0]).join(", "));
        const i = (S.data.holerites || []).filter(e => e.comp === a).length;
        t(i >= (e.itens || []).length || "aviso", i >= (e.itens || []).length ? "Holerites publicados no portal" : (e.itens || []).length - i + " holerite(s) ainda não publicados", "");
    }
    const n = (S.data.solic || []).filter(e => "pendente" === e.status && [ "ajuste_ponto", "justificativa", "atestado", "he" ].includes(e.tipo) && String((e.dados || {}).dia || (e.dados || {}).data || e.criadoEm || "").slice(0, 7) <= a);
    t(!n.length, n.length ? `${n.length} pedido(s) de ponto, atestado ou hora extra sem decisão` : "Nenhum pedido de ponto pendente", n.length ? "Decida antes: eles mudam horas, faltas e descontos." : "");
    const i = S.data.colab.filter(e => (e.admissao || "").startsWith(a)), s = S.data.colab.filter(e => (e.desligamento || "").startsWith(a));
    return (i.length || s.length) && t("aviso", `${i.length} admissão(ões) e ${s.length} desligamento(s) no mês`, "Confirme com o contador o S-2200 e o S-2299 no eSocial."), 
    t(!!Object.keys(S.data.config.mapaContabil || {}).length || "aviso", Object.keys(S.data.config.mapaContabil || {}).length ? "Códigos do sistema do contador cadastrados" : "Códigos do sistema do contador não cadastrados", Object.keys(S.data.config.mapaContabil || {}).length ? "" : "Opcional: sem eles, o arquivo sai com os códigos do NEXUM."), 
    o.map(a => {
        return {
            ...a,
            ok: (e = a.ok, "aviso" === e ? "aviso" : !!e)
        };
        var e;
    });
}

let _ct37 = null;

async function ct37Logs() {
    if ("undefined" == typeof FB_ON || !FB_ON || !FB.db || !S.tenant) return [];
    if (_ct37 && _ct37.tid === S.tenant.id && Date.now() - _ct37.em < 12e4) return _ct37.l;
    try {
        const a = await FB.db.collection(`tenants/${S.tenant.id}/contadorLog`).where("em", ">=", new Date(Date.now() - 7776e6).toISOString()).get();
        _ct37 = {
            tid: S.tenant.id,
            em: Date.now(),
            l: a.docs.map(a => a.data()).sort((a, e) => e.em.localeCompare(a.em))
        };
    } catch (a) {
        _ct37 = {
            tid: S.tenant.id,
            em: Date.now(),
            l: []
        };
    }
    return _ct37.l;
}

function ct37Registrar(a, e) {
    try {
        if (!("undefined" != typeof FB_ON && FB_ON && FB.db && S.tenant && S.user && S.user.contador && FB.auth.currentUser)) return;
        const o = FB.auth.currentUser.uid, t = `${a}_${e}_${o}`;
        FB.db.doc(`tenants/${S.tenant.id}/contadorLog/${t}`).set({
            comp: a,
            oque: e,
            em: (new Date).toISOString(),
            uid: o,
            email: FB.auth.currentUser.email || ""
        }).catch(a => console.warn("[NEXUM] registro do contador", a.code || a));
    } catch (a) {
        self.__eng && __eng(a);
    }
}

{
    const a = modalContador;
    modalContador = function(e) {
        const o = a.apply(this, arguments);
        try {
            const a = [ ...document.querySelectorAll(".modal") ].pop(), t = a && ($(".modal-b", a) || a);
            if (!t) return o;
            if (S.user.contador) return ct37Registrar(e, "arquivos"), o;
            const n = ct37Checar(e), i = n.filter(a => !1 === a.ok).length;
            t.insertAdjacentHTML("afterbegin", `<div class="c37-box" id="ct37-ck"><b>${i ? `Antes de entregar: ${i} ponto(s) para resolver` : "Conferência antes de entregar: tudo certo"}</b><ul class="c37-ck" style="margin:8px 0 0">${n.map(a => `<li><i>${!0 === a.ok ? "✅" : "aviso" === a.ok ? "⚠️" : "❌"}</i><span><b style="font-weight:600">${esc(a.t)}</b>${a.s ? `<br><span class="hint">${esc(a.s)}</span>` : ""}</span></li>`).join("")}</ul><div class="hint" id="ct37-dl" style="margin-top:8px"></div></div>`), 
            ct37Logs().then(o => {
                const t = o.filter(a => a.comp === e), n = $("#ct37-dl", a);
                n && (n.innerHTML = t.length ? `📥 O contador ${"espelhos" === t[0].oque ? "imprimiu os espelhos" : "abriu os arquivos"} de ${esc(mesNome(e))} em ${new Date(t[0].em).toLocaleString("pt-BR").slice(0, 17)}${t[0].email ? ` (${esc(t[0].email)})` : ""}.` : (S.data.config.entregas || []).some(a => a.comp === e) ? "O contador ainda não abriu os arquivos deste mês." : "");
            });
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

{
    const a = painelEntregas;
    painelEntregas = function(e) {
        const o = a.apply(this, arguments);
        try {
            $$("[data-en-e]", e).forEach(a => a.addEventListener("click", () => ct37Registrar(a.dataset.enE, "espelhos")));
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    };
}

{
    const a = vDash;
    vDash = function(e) {
        const o = a.apply(this, arguments);
        try {
            if (!S.user || S.user.contador || ![ "admin", "rh" ].includes(S.user.role) || $("#ct37-av", e)) return o;
            const a = (S.data.config.entregas || []).slice().sort((a, e) => e.comp.localeCompare(a.comp))[0];
            if (!a || (S.data.config.ct37Visto || "") === a.comp) return o;
            ct37Logs().then(o => {
                const t = o.find(e => e.comp === a.comp);
                if (!e.isConnected || $("#ct37-av", e)) return;
                const n = Math.floor((Date.now() - Date.parse(a.em)) / 864e5);
                !t && n < 3 || (e.insertAdjacentHTML("afterbegin", `<section class="panel" id="ct37-av" style="border-left:4px solid ${t ? "var(--ok)" : "var(--warn)"}"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:220px"><b>${t ? `📥 O contador recebeu a folha de ${esc(mesNome(a.comp))}` : `O contador ainda não abriu a folha de ${esc(mesNome(a.comp))}`}</b><div class="hint">${t ? `Abriu em ${new Date(t.em).toLocaleString("pt-BR").slice(0, 17)}${t.email ? " · " + esc(t.email) : ""}` : `Entregue há ${n} dias. Vale lembrar o escritório.`}</div></div><button class="btn ghost sm" id="ct37-ok">Ok</button></div></section>`), 
                $("#ct37-ok", e).onclick = () => {
                    t && (S.data.config.ct37Visto = a.comp, save("config")), $("#ct37-av", e).remove();
                });
            });
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

const SR37 = () => window.SpeechRecognition || window.webkitSpeechRecognition;

function tr37Iniciar(a, e, o) {
    const t = SR37();
    if (!t) return null;
    const n = new t;
    let i = !0;
    n.lang = "pt-BR", n.continuous = !0, n.interimResults = !0, n.onresult = t => {
        let n = "";
        for (let o = t.resultIndex; o < t.results.length; o++) {
            const i = t.results[o][0].transcript.trim();
            t.results[o].isFinal ? i && a.add("transc", {
                quem: e,
                t: i
            }).catch(__e => {
                self.__eng && __eng(__e);
            }) : n += i + " ";
        }
        o && o(n);
    }, n.onerror = a => {
        "not-allowed" === a.error && (i = !1, toast("Libere o microfone para a transcrição.", !0));
    }, n.onend = () => {
        if (i) try {
            n.start();
        } catch (a) {
            self.__eng && __eng(a);
        }
    };
    try {
        n.start();
    } catch (a) {
        return null;
    }
    return {
        parar() {
            i = !1;
            try {
                n.stop();
            } catch (a) {
                self.__eng && __eng(a);
            }
        }
    };
}

const lerUmaVez37 = (a, e) => new Promise(o => {
    let t = null;
    const n = setTimeout(() => {
        t && t(), o([]);
    }, 6e3);
    t = a.lista(e, a => {
        clearTimeout(n), setTimeout(() => t && t(), 0), o(a);
    });
});

async function ata37Gerar(a) {
    const e = sinal(S.tenant.id, a.id), [o, t] = await Promise.all([ lerUmaVez37(e, "transc"), lerUmaVez37(e, "msgs") ]), n = [ ...o.map(a => ({
        em: a.em,
        t: `${a.quem}: ${a.t}`
    })), ...t.filter(a => a.t).map(a => ({
        em: a.em,
        t: `${a.nome} (no bate-papo): ${a.t}`
    })) ].sort((a, e) => a.em.localeCompare(e.em)).map(a => a.t).join("\n").slice(-14e3);
    if (!n.trim()) throw new Error("Esta reunião não tem transcrição nem mensagens. Ligue a ata na próxima reunião, ou escreva a ata à mão.");
    const i = colabById(a.colabId);
    return {
        txt: (await perguntarIA([ {
            role: "user",
            content: `Reunião: "${a.titulo}" em ${fdh(a.inicio)} entre ${S.user.nome} (RH) e ${i ? i.nome : "o funcionário"}.\n\nTranscrição (reconhecimento de voz, pode ter erros):\n${n}`
        } ], 'Você redige atas de reunião de RH no Brasil, em português claro e neutro. Use só o que está na transcrição: não invente fatos, nomes, valores ou datas. Formato em texto simples, sem markdown pesado:\nATA DE REUNIÃO\nParticipantes:\nAssunto:\nResumo: (3 a 6 frases)\nPontos tratados: (lista com "- ")\nDecisões: (lista com "- "; escreva "Nenhuma decisão registrada" se não houver)\nPróximos passos: (lista com "- Responsável: ação, prazo" quando citado)\nObservações: (pontos sensíveis, ou "Nenhuma")')).trim(),
        n: o.length
    };
}

function ata37Html(a, e) {
    const o = colabById(a.colabId), t = S.data.config.empresa || {};
    return `<h2>Ata de reunião</h2><p><b>${esc(t.nome || "")}</b> · ${esc(a.titulo)} · ${fdh(a.inicio)}${o ? ` · com ${esc(o.nome)}` : ""}</p><div style="white-space:pre-wrap;line-height:1.55">${esc(e)}</div><p style="font-size:11px;color:#555;margin-top:18px">Ata redigida com apoio de IA a partir da transcrição da reunião e revisada pelo RH.</p>`;
}

function ata37Modal(a) {
    modal(`Ata · ${esc(a.titulo)}`, `<p class="hint" style="margin-top:0">${a.ata ? `Salva em ${fdh(a.ata.em)}${a.ata.enviadaEm ? ` · enviada ao funcionário em ${fdh(a.ata.enviadaEm)}` : ""}.` : "Gerada pela IA a partir da transcrição e do bate-papo. Revise antes de salvar."}</p><div id="at37-b">${a.ata ? "" : '<p class="hint">Lendo a transcrição e escrevendo a ata…</p>'}</div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="at37-g">Gerar de novo</button><button class="btn sec" id="at37-p">Imprimir</button><button class="btn sec" id="at37-e">Enviar ao funcionário</button><button class="btn" id="at37-s">Salvar</button>',
        onMount: e => {
            const o = $("#at37-b", e), t = a => {
                o.innerHTML = `<textarea class="inp c37-ata" id="at37-t">${esc(a)}</textarea>`;
            }, n = () => ($("#at37-t", e) || {}).value || "", i = async () => {
                o.innerHTML = '<p class="hint">Lendo a transcrição e escrevendo a ata…</p>';
                try {
                    const e = await ata37Gerar(a);
                    t(e.txt);
                } catch (a) {
                    o.innerHTML = `<p class="hint" style="color:var(--bad)">${esc("SEM_CHAVE" === a.message ? "Conecte a IA em Configurações > Integrações." : a.message)}</p><textarea class="inp c37-ata" id="at37-t" placeholder="Escreva a ata aqui"></textarea>`;
                }
            };
            a.ata ? t(a.ata.texto) : i();
            const s = () => {
                const e = n().trim();
                return e ? (a.ata = {
                    ...a.ata || {},
                    texto: e.slice(0, 2e4),
                    em: (new Date).toISOString(),
                    por: S.user.nome
                }, save("reunioes"), audit(`Salvou a ata da reunião "${a.titulo}"`), !0) : (toast("A ata está vazia.", !0), 
                !1);
            };
            $("#at37-g", e).onclick = i, $("#at37-s", e).onclick = () => {
                s() && (toast("Ata salva."), closeModal(), go("reuniao"));
            }, $("#at37-p", e).onclick = () => {
                n().trim() && printDoc(`Ata ${a.titulo}`, ata37Html(a, n()));
            }, $("#at37-e", e).onclick = () => {
                const e = colabById(a.colabId);
                if (!e || !e.portal || !e.portal.ativo) return toast("O funcionário não tem acesso ao portal.", !0);
                s() && (enviarDoc(e, `Ata da reunião: ${a.titulo}`, ata37Html(a, a.ata.texto), "documento", !0), 
                a.ata.enviadaEm = (new Date).toISOString(), save("reunioes"), toast("Ata enviada para ciência no portal."), 
                closeModal(), go("reuniao"));
            };
        }
    });
}

{
    const a = abrirReuniao;
    abrirReuniao = function(e) {
        const o = a.apply(this, arguments);
        try {
            if (!e || "host" !== e.papel) return o;
            const a = sinal(e.tid, e.rid), t = $(".ctl", o);
            let n = null;
            const i = document.createElement("button");
            i.className = "at37", i.type = "button", i.textContent = SR37() ? "📝 Ligar ata automática" : "📝 Ata (use o Chrome)", 
            i.title = "Transcreve a conversa para a IA escrever a ata no fim", t.insertBefore(i, $("#r-sair", o));
            const s = document.createElement("div");
            s.className = "tr37", s.hidden = !0, $(".vids", o).appendChild(s), i.onclick = () => {
                if (!SR37()) return toast("A transcrição funciona no Google Chrome ou no Edge.", !0);
                if (n) return n.parar(), n = null, a.upd({
                    transcAtiva: !1
                }), i.classList.remove("on"), i.textContent = "📝 Ligar ata automática", void (s.hidden = !0);
                if (n = tr37Iniciar(a, e.meuNome, a => {
                    s.hidden = !a, s.textContent = a;
                }), !n) return;
                a.upd({
                    transcAtiva: !0,
                    transcEm: (new Date).toISOString()
                }), a.add("msgs", {
                    t: "📝 A transcrição para a ata foi ligada. O que for falado vai virar a ata da reunião.",
                    nome: "NEXUM",
                    papel: "sis"
                }).catch(__e => {
                    self.__eng && __eng(__e);
                }), i.classList.add("on"), i.textContent = "⏺ Gravando a ata · parar";
                const o = (S.data.reunioes || []).find(a => a.id === e.rid);
                o && !o.transc && (o.transc = !0, save("reunioes"));
            }, $("#r-sair", o).addEventListener("click", () => {
                if (n) {
                    n.parar(), a.upd({
                        transcAtiva: !1
                    });
                    const o = (S.data.reunioes || []).find(a => a.id === e.rid);
                    o && setTimeout(() => confirmar("Gerar a ata desta reunião agora?", () => ata37Modal(o), "Gerar ata"), 300);
                }
            }, !0);
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

{
    const a = vReunioes;
    vReunioes = function(e) {
        const o = a.apply(this, arguments);
        try {
            const a = (S.data.reunioes || []).slice().sort((a, e) => e.inicio.localeCompare(a.inicio));
            $$("section.panel ul.list > li", e).forEach((e, o) => {
                const t = a[o];
                t && !e.querySelector("[data-at37]") && (t.ata || t.transc || "encerrada" === t.status) && e.insertAdjacentHTML("beforeend", `<button class="btn ${t.ata ? "sec" : "ghost"} sm" data-at37="${t.id}">${t.ata ? "Ata" : "Gerar ata"}</button>`);
            }), $$("[data-at37]", e).forEach(a => a.onclick = () => ata37Modal(S.data.reunioes.find(e => e.id === a.dataset.at37)));
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

async function cv37TextoPdf(a) {
    _pdfjs || (await new Promise((a, e) => {
        const o = document.createElement("script");
        o.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", o.onload = a, 
        o.onerror = e, document.head.appendChild(o);
    }), _pdfjs = window.pdfjsLib, _pdfjs.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js");
    const e = await _pdfjs.getDocument({
        data: new Uint8Array(await a.arrayBuffer())
    }).promise;
    let o = "";
    for (let a = 1; a <= Math.min(e.numPages, 80); a++) {
        o += (await (await e.getPage(a)).getTextContent()).items.map(a => a.str).join(" ") + "\n";
    }
    return o;
}

function cv37Trechos(a) {
    const e = /(piso|sal[áa]rio normativo|salario normativo|reajust|data[- ]base|vig[êe]ncia|quebra de caixa|domingo|feriado|hora[s]? extra|adicional|\bR\$|%|cl[áa]usula)/i;
    let o = a.replace(/\s+/g, " ").split(/(?=CL[ÁA]USULA|Cl[áa]usula|PAR[ÁA]GRAFO)/).filter(a => e.test(a)).join("\n");
    return o.length < 2e3 && (o = a.replace(/\s+/g, " ")), o.slice(0, 15e3);
}

function cv37Json(a) {
    const e = String(a).match(/\{[\s\S]*\}/);
    if (!e) throw new Error("A IA não devolveu os dados. Tente de novo.");
    return JSON.parse(e[0]);
}

{
    const a = vConv;
    vConv = function(e) {
        const o = a.apply(this, arguments);
        try {
            if (!podeEditar() || !can("admin", "rh") || $("#cv37-b", e)) return o;
            const a = $("section.panel h2", e);
            if (!a) return o;
            a.insertAdjacentHTML("afterend", '<div class="c37-box" id="cv37-b"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:220px"><b>Tem o PDF da convenção?</b><div class="hint">A IA lê o arquivo e preenche vigência, data-base, reajuste, pisos e percentuais. Você confere antes de salvar.</div></div><label class="btn sec sm" style="cursor:pointer">Ler o PDF com IA<input type="file" id="cv37-f" accept="application/pdf" hidden></label></div><div id="cv37-r" class="hint" style="margin-top:6px" aria-live="polite"></div></div>'), 
            $("#cv37-f", e).onchange = async a => {
                const o = a.target.files[0];
                if (a.target.value = "", !o) return;
                const t = $("#cv37-r", e);
                if (!iaChave()) return toast("Conecte a IA em Configurações > Integrações.", !0);
                try {
                    t.textContent = "Lendo o PDF…";
                    const a = await cv37TextoPdf(o);
                    if (a.replace(/\s/g, "").length < 300) throw new Error("O PDF parece ser uma imagem escaneada, sem texto para ler. Peça ao sindicato a versão do Mediador (texto).");
                    t.textContent = "A IA está lendo as cláusulas…";
                    const n = cv37Json(await perguntarIA([ {
                        role: "user",
                        content: "Trechos da convenção coletiva:\n" + cv37Trechos(a)
                    } ], 'Você extrai dados de convenções coletivas de trabalho do Brasil. Responda SOMENTE um JSON, sem texto fora dele, com as chaves: {"sindicato": "nome do sindicato laboral e número de registro no Mediador, se houver", "inicio": "AAAA-MM-DD", "fim": "AAAA-MM-DD", "dataBase": número do mês 1-12, "reajuste": percentual numérico, "pisoGeral": valor numérico do menor piso geral, "pisos": [{"cargo": "nome curto do cargo ou função", "valor": número}], "quebraCaixa": percentual numérico, "domingo": percentual do adicional de domingos/feriados trabalhados se diferente de 100, "outras": ["até 6 cláusulas importantes em uma frase cada"]}. Use null quando o texto não informar. Não invente valores.')), i = conv(), s = {
                        ...i
                    }, r = [], c = (a, e, o, t) => {
                        null == e || "" === e || "number" == typeof e && !isFinite(e) || (s[a] = e, r.push(`${o}: ${t ? t(e) : e}`));
                    };
                    c("sindicato", n.sindicato && String(n.sindicato).slice(0, 160), "Sindicato"), c("inicio", /^\d{4}-\d{2}-\d{2}$/.test(n.inicio || "") ? n.inicio : null, "Início", fd), 
                    c("fim", /^\d{4}-\d{2}-\d{2}$/.test(n.fim || "") ? n.fim : null, "Fim", fd), c("dataBase", +n.dataBase >= 1 && +n.dataBase <= 12 ? +n.dataBase : null, "Data-base (mês)"), 
                    c("reajuste", num(n.reajuste) || null, "Reajuste", a => a + "%"), c("pisoGeral", num(n.pisoGeral) || null, "Piso geral", brl), 
                    c("quebraCaixa", num(n.quebraCaixa) || null, "Quebra de caixa", a => a + "%"), c("domingo", num(n.domingo) && 100 !== num(n.domingo) ? num(n.domingo) : null, "Domingos/feriados", a => a + "%");
                    const d = (Array.isArray(n.pisos) ? n.pisos : []).map(a => ({
                        cargo: String(a.cargo || "").trim().slice(0, 60),
                        valor: num(a.valor)
                    })).filter(a => a.cargo && a.valor > 0).slice(0, 20);
                    d.length && (s.pisos = d, r.push(`${d.length} piso(s) por cargo`));
                    const l = (Array.isArray(n.outras) ? n.outras : []).map(a => String(a).trim()).filter(Boolean).slice(0, 6);
                    if (l.length && (s.obs = [ i.obs, ...l.map(a => "• " + a) ].filter(Boolean).join("\n").slice(0, 3e3), 
                    r.push("cláusulas importantes nas observações")), !r.length) throw new Error("A IA não encontrou pisos nem percentuais neste PDF.");
                    S.data.config.convencao = {
                        ...s,
                        lidaIA: {
                            arquivo: o.name.slice(0, 80),
                            em: (new Date).toISOString()
                        }
                    }, vConv(e);
                    const u = $("#cv37-r", e);
                    u && (u.innerHTML = `<b style="color:var(--ok)">Preenchido pela IA:</b> ${esc(r.join(" · "))}. <b>Confira com o PDF e clique em Salvar.</b>`), 
                    toast("Formulário preenchido. Confira e salve.");
                } catch (a) {
                    t.innerHTML = `<span style="color:var(--bad)">${esc("SEM_CHAVE" === a.message ? "Conecte a IA em Configurações > Integrações." : a.message || String(a))}</span>`;
                }
            };
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

function pz37Lista() {
    const a = iso(hoje()), e = iso(addD(hoje(), 40)), o = a.slice(0, 7), t = iso(new Date(hoje().getFullYear(), hoje().getMonth() + 1, 1)).slice(0, 7), n = [];
    [ o, t ].forEach(o => obrigacoesMes(o).forEach(o => {
        !o.feito && o.data >= a && o.data <= e && n.push({
            k: o.k,
            data: o.data,
            t: o.t,
            s: o.s
        });
    }));
    try {
        eventosESocial().forEach(o => {
            !o.feito && o.prazo >= a && o.prazo <= e && n.push({
                k: `es:${o.c.id}:${o.k}`,
                data: o.prazo,
                t: `${o.t} · ${o.c.nome}`,
                s: o.info
            });
        });
    } catch (a) {
        self.__eng && __eng(a);
    }
    return n.sort((a, e) => a.data.localeCompare(e.data)).slice(0, 60);
}

let _pz37 = "", _pz37t = null;

function pz37Sync() {
    clearTimeout(_pz37t), _pz37t = setTimeout(() => {
        try {
            if ("undefined" == typeof FB_ON || !FB_ON || !FB.db || !S.tenant || !S.user || S.user.contador || !podeEditar()) return;
            const a = S.data.config.prazosAviso || {}, e = pz37Lista(), o = JSON.stringify([ e, a ]);
            if (o === _pz37) return;
            _pz37 = o, FB.db.doc(`tenants/${S.tenant.id}/meta/prazos`).set({
                itens: e,
                emails: (a.emails || []).slice(0, 4),
                email: !1 !== a.email,
                desligado: !1 === a.ativo,
                em: (new Date).toISOString()
            }, {
                merge: !0
            }).catch(a => {
                _pz37 = "", console.warn("[NEXUM] prazos", a.code || a);
            });
        } catch (a) {
            console.warn(a);
        }
    }, 2500);
}

{
    const a = save;
    save = function(e) {
        const o = a.apply(this, arguments);
        try {
            [ "config", "ferias", "colab", "ocorr", "adiant" ].includes(e) && pz37Sync();
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    };
}

{
    const a = renderApp;
    renderApp = function() {
        const e = a.apply(this, arguments);
        return pz37Sync(), e;
    };
}

{
    const a = vObrig;
    vObrig = function(e, o) {
        const t = a.apply(this, arguments);
        try {
            if ($("#pz37", e)) return t;
            const a = S.data.config.prazosAviso || {}, o = podeEditar();
            e.insertAdjacentHTML("beforeend", `<section class="panel" id="pz37"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Aviso antes do prazo</h2><p class="hint" style="margin:0">Três dias antes de cada prazo ainda não marcado como feito, e de novo no dia, o RH recebe aviso no celular e por e-mail, mesmo sem abrir o sistema.</p></div>\n    <label class="row hint" style="gap:6px"><input type="checkbox" id="pz37-a" ${!1 === a.ativo ? "" : "checked"} ${o ? "" : "disabled"}> Avisar</label><label class="row hint" style="gap:6px"><input type="checkbox" id="pz37-e" ${!1 === a.email ? "" : "checked"} ${o ? "" : "disabled"}> Também por e-mail</label></div>\n    <div class="fld" style="margin-top:10px"><label for="pz37-m">Outros e-mails que recebem (contador, sócio), separados por vírgula</label><input class="inp" id="pz37-m" value="${esc((a.emails || []).join(", "))}" placeholder="O e-mail da conta já recebe" ${o ? "" : "disabled"}></div>${o ? '<div class="row end"><button class="btn sec sm" id="pz37-s">Salvar</button></div>' : ""}</section>`);
            const n = $("#pz37-s", e);
            n && (n.onclick = () => {
                const a = $("#pz37-m", e).value.split(/[,;\s]+/).map(a => a.trim().toLowerCase()).filter(Boolean), o = a.filter(a => !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(a));
                if (o.length) return toast(`E-mail inválido: ${o[0]}`, !0);
                S.data.config.prazosAviso = {
                    ativo: $("#pz37-a", e).checked,
                    email: $("#pz37-e", e).checked,
                    emails: a.slice(0, 4)
                }, save("config"), audit("Configurou o aviso antes dos prazos"), toast("Aviso dos prazos salvo.");
            });
        } catch (a) {
            console.warn(a);
        }
        return t;
    };
}
