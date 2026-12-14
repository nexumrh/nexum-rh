try {
    ICO.dono = '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 18h4M9 7h6M9 11h6"/>';
} catch (a) {
    self.__eng && __eng(a);
}

try {
    NAV.some(a => "dono" === a[0]) || NAV.splice(1, 0, [ "dono", "Painel do dono", [ "admin", "rh" ], "" ]);
} catch (a) {
    self.__eng && __eng(a);
}

try {
    "undefined" != typeof ROTAS_PONTO && ROTAS_PONTO.add && ROTAS_PONTO.add("dono");
} catch (a) {
    self.__eng && __eng(a);
}

function custoMes() {
    const a = iso(hoje()).slice(0, 7), o = S.data.folhas.find(o => !o.tipo && o.comp === a), t = "normal" === (S.data.config.empresa || {}).regime ? .278 : 0;
    if (o && o.itens && o.itens.length) {
        let a = 0, n = 0, e = 0;
        return o.itens.forEach(o => {
            const t = folhaItem(o);
            a += t.bruto, n += t.fgts, e += t.liq;
        }), {
            real: !0,
            fechada: !!o.fechada,
            total: a + n + a * t,
            liq: e,
            fgts: n
        };
    }
    const n = ativos().filter(a => "pj" !== a.tipo).reduce((a, o) => a + num(o.salario), 0);
    return {
        real: !1,
        total: n * (1.08 + t),
        liq: 0,
        fgts: .08 * n
    };
}

function vDono(a) {
    const o = iso(hoje()), t = ativos().filter(a => "pj" !== a.tipo), n = t.map(a => ({
        c: a,
        ...statusAgora(a)
    }));
    n.forEach(a => {
        try {
            a.atraso = atrasoMin(a.c, o, a.m);
        } catch (o) {
            a.atraso = 0;
        }
    });
    const e = a => n.filter(o => o.st === a).length, s = e("presente"), i = n.filter(a => "ausente" === a.st), r = n.filter(a => a.atraso > 0 && "presente" === a.st);
    let d = [];
    try {
        d = "function" == typeof previsoesRH ? previsoesRH() : [];
    } catch (a) {
        self.__eng && __eng(a);
    }
    const l = S.data.solic.filter(a => "pendente" === a.status).length, c = "function" == typeof revisoesPend ? revisoesPend().length : 0, p = custoMes(), m = t.map(a => {
        try {
            return extratoBH(a.id, S.data.ponto, S.data.bh, a, S.data.config).saldo;
        } catch (a) {
            return 0;
        }
    }), u = m.filter(a => a > 0).reduce((a, o) => a + o, 0), f = m.filter(a => a >= 600).length, h = o.slice(5), g = t.filter(a => (a.nascimento || "").slice(5) === h), b = t.filter(a => a.admissao && a.admissao.slice(5) === h && a.admissao.slice(0, 4) < o.slice(0, 4)), v = a => {
        const o = String(a.telefone || "").replace(/\D/g, "");
        return o.length >= 10 ? `<a class="dn-wa" href="https://wa.me/55${o}" target="_blank" rel="noopener" aria-label="Chamar ${esc(a.nome)} no WhatsApp">WhatsApp</a>` : "";
    }, x = (a, o) => `<li><div><b>${esc(a.c.nome.split(" ").slice(0, 2).join(" "))}</b><span>${o}</span></div>${v(a.c)}</li>`, y = (new Date).getHours(), w = y < 12 ? "Bom dia" : y < 18 ? "Boa tarde" : "Boa noite";
    a.innerHTML = `<div class="dn">\n    <div class="dn-top"><div><span class="dn-oi">${w}, ${esc(primeiroNome(S.user.nome))}</span><span class="dn-dt">${(new Date).toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "2-digit",
        month: "long"
    }).toLowerCase()} · ${esc((S.data.config.empresa || {}).nome || S.tenant.nome || "")}</span></div><button class="btn sec sm" id="dn-at" aria-label="Atualizar">Atualizar</button></div>\n    <section class="dn-c dn-agora"><h3>Agora na empresa</h3><div class="dn-n"><div><b>${s}</b><span>trabalhando</span></div><div class="${i.length ? "bad" : ""}"><b>${i.length}</b><span>faltando</span></div><div class="${r.length ? "warn" : ""}"><b>${r.length}</b><span>chegaram atrasados</span></div><div><b>${e("folga") + e("descanso")}</b><span>de folga</span></div></div>\n      ${i.length || r.length ? `<ul class="dn-l">${i.map(a => x(a, `Não bateu o ponto · entrada às ${a.tur ? a.tur.ent : "—"}`)).join("")}${r.map(a => x(a, `Chegou às ${a.m[0]} · ${a.atraso} min de atraso`)).join("")}</ul>` : '<p class="dn-ok">Todo mundo que devia estar aqui já chegou.</p>'}\n      <button class="btn sec sm" data-dn="tempo">Ver o tempo real</button></section>\n    ${d.length ? `<section class="dn-c dn-alerta"><h3>Vai dar problema se nada for feito <span class="dn-bd">${d.length}</span></h3><ul class="dn-l">${d.slice(0, 3).map(a => `<li><div><b>${esc(a.t || "")}</b>${a.d ? `<span>${esc(a.d)}</span>` : ""}</div></li>`).join("")}</ul><button class="btn sec sm" data-dn="dash">Ver todos</button></section>` : ""}\n    <section class="dn-c"><h3>Esperando você</h3><div class="dn-n dn-n2"><button data-dn="atend"><b>${l}</b><span>pedidos dos funcionários</span></button><button data-dn="bio"><b>${c}</b><span>pontos para revisar</span></button></div></section>\n    <section class="dn-c"><h3>Dinheiro do mês</h3><div class="dn-din"><div><span>${p.real ? p.fechada ? "Folha fechada" : "Folha do mês (em aberto)" : "Estimativa da folha"}</span><b>${brl(p.total)}</b><small>${p.real ? `Líquido a pagar ${brl(p.liq)} · FGTS ${brl(p.fgts)}` : "Salários com FGTS. Gere a folha para o valor exato."}</small></div>\n      <div><span>Banco de horas da equipe</span><b>${hmS(Math.round(u))}</b><small>${f ? `${f} pessoa(s) com 10 horas ou mais` : "Ninguém com saldo alto"}</small></div></div>\n      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sec sm" data-dn="folha">Folha</button><button class="btn sec sm" data-dn="bh">Banco de horas</button></div></section>\n    ${g.length || b.length ? `<section class="dn-c"><h3>Hoje</h3><ul class="dn-l">${g.map(a => `<li><div><b>${esc(a.nome.split(" ").slice(0, 2).join(" "))}</b><span>faz aniversário hoje</span></div>${v(a)}</li>`).join("")}${b.map(a => `<li><div><b>${esc(a.nome.split(" ").slice(0, 2).join(" "))}</b><span>completa ${+o.slice(0, 4) - +a.admissao.slice(0, 4)} ano(s) de empresa</span></div>${v(a)}</li>`).join("")}</ul></section>` : ""}\n    <p class="hint dn-dica">Dica: no celular, toque em Compartilhar e “Adicionar à Tela de Início” para abrir este painel como um aplicativo.</p></div>`, 
    $$("[data-dn]", a).forEach(a => a.onclick = () => go(a.dataset.dn)), $("#dn-at", a).onclick = () => go("dono");
}

if ("function" == typeof go) {
    const a = go;
    go = function(o) {
        try {
            if ("dash" === o && !S._donoAuto && S.user && !S.user.contador && [ "admin", "rh" ].includes(S.user.role) && window.innerWidth < 760 && !1 !== S.data.config.donoCelular && (S._donoAuto = 1, 
            o = "dono"), "dono" === o) {
                if (!document.getElementById("view")) return;
                clearInterval(S.timer), clearInterval(S.relogio), S.view = "dono", $$(".side .nav button[data-v]").forEach(a => a.classList.toggle("on", "dono" === a.dataset.v));
                const a = $("#side");
                a && a.classList.remove("open"), $("#t-view").textContent = "Painel do dono";
                const o = $("#view");
                o.innerHTML = "", vDono(o);
                try {
                    atualizarBadge();
                } catch (a) {
                    self.__eng && __eng(a);
                }
                return void ($(".content").scrollTop = 0);
            }
        } catch (a) {
            console.warn(a);
        }
        return a.apply(this, arguments);
    };
}

const contabCfg = () => S.data.config.contabil || {};

function registrarEntrega(a) {
    const o = contabCfg();
    if (!1 === o.auto) return;
    let t = 0, n = 0;
    (a.itens || []).forEach(a => {
        const o = folhaItem(a);
        t += o.liq, n += o.fgts;
    });
    const e = (S.data.config.entregas || []).filter(o => o.comp !== a.comp);
    e.push({
        comp: a.comp,
        em: (new Date).toISOString(),
        por: S.user.nome,
        n: (a.itens || []).length,
        liq: Math.round(100 * t) / 100,
        fgts: Math.round(100 * n) / 100
    }), S.data.config.entregas = e.slice(-24);
    const s = S.data.config.fechMes || null;
    try {
        s && "object" == typeof s && (s[a.comp] = {
            ...s[a.comp] || {},
            contador: (new Date).toISOString()
        });
    } catch (a) {
        self.__eng && __eng(a);
    }
    save("config");
    try {
        audit(`Folha de ${mesNome(a.comp)} entregue ao contador automaticamente`);
    } catch (a) {
        self.__eng && __eng(a);
    }
    const i = String(o.whatsapp || "").replace(/\D/g, "");
    i.length >= 10 && "undefined" != typeof FB_ON && FB_ON && FB.db && FB.tid && FB.db.collection("wa_avisos").doc(`${FB.tid}_${a.comp}`).set({
        tid: FB.tid,
        comp: a.comp,
        numero: i,
        tipo: "contador",
        por: S.user.email || S.user.nome || "",
        em: (new Date).toISOString()
    }).catch(a => console.warn("[NEXUM] aviso ao contador", a.code || a)), toast(i.length >= 10 ? "Folha fechada e entregue ao contador. O escritório recebe um aviso no WhatsApp." : "Folha fechada e entregue no Painel do contador.");
}

let _fechSnap = null;

const snapFech = () => new Map((S.data.folhas || []).filter(a => !a.tipo).map(a => [ a.comp, !!a.fechada ]));

if ("function" == typeof save) {
    const a = save;
    save = function(o) {
        const t = "folhas" === o ? _fechSnap || snapFech() : null, n = a.apply(this, arguments);
        try {
            "folhas" === o && S.user && !S.user.contador && ((S.data.folhas || []).filter(a => !a.tipo && a.fechada && !1 === t.get(a.comp)).forEach(registrarEntrega), 
            _fechSnap = snapFech());
        } catch (a) {
            console.warn(a);
        }
        return n;
    };
}

if ("function" == typeof load) {
    const a = load;
    load = function() {
        const o = a.apply(this, arguments);
        try {
            _fechSnap = snapFech();
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    };
}

if ("function" == typeof modalContador) {
    const a = modalContador;
    modalContador = function(o) {
        const t = a.apply(this, arguments);
        try {
            const a = [ ...document.querySelectorAll(".modal") ].pop();
            if (!a) return t;
            if (S.user.contador) return [ "#ct-ok", "#ct-sv" ].forEach(o => {
                const t = $(o, a);
                t && t.remove();
            }), t;
            const o = contabCfg();
            ($(".modal-b", a) || a).insertAdjacentHTML("afterbegin", `<div class="ct-auto"><b>Entrega automática</b><p class="hint" style="margin:2px 0 8px">Quando você fecha a folha, o mês fica disponível no Painel do contador. Se informar o WhatsApp do escritório, ele recebe um aviso na hora.</p>\n        <div class="grid"><div class="fld"><label for="ct-wa">WhatsApp do contador</label><input class="inp" id="ct-wa" inputmode="tel" placeholder="(45) 99999-9999" value="${esc(o.whatsapp || "")}"></div><div class="fld"><label class="chk" style="margin-top:26px"><input type="checkbox" id="ct-au" ${!1 === o.auto ? "" : "checked"}> Entregar sozinho ao fechar a folha</label></div></div>\n        <div class="row end"><button class="btn sec sm" id="ct-asv">Salvar</button></div></div>`), 
            $("#ct-asv", a).onclick = () => {
                const o = $("#ct-wa", a).value.replace(/\D/g, "");
                if (o && (o.length < 10 || o.length > 11)) return toast("Informe o WhatsApp com DDD.", !0);
                S.data.config.contabil = {
                    ...S.data.config.contabil || {},
                    whatsapp: o,
                    auto: $("#ct-au", a).checked
                }, save("config"), toast("Entrega automática salva.");
            };
        } catch (a) {
            console.warn(a);
        }
        return t;
    };
}

function painelEntregas(a) {
    if (!S.user || !S.user.contador || $("#en-p", a)) return;
    const o = (S.data.config.entregas || []).slice().sort((a, o) => o.comp.localeCompare(a.comp)), t = document.createElement("section");
    t.className = "panel", t.id = "en-p", t.innerHTML = '<h2 style="margin:0 0 4px">Entregas da folha</h2><p class="hint" style="margin:0 0 10px">Cada mês aparece aqui assim que a empresa fecha a folha.</p>' + (o.length ? `<ul class="list">${o.map(a => `<li><div class="t"><div><b>${esc(mesNome(a.comp).replace(/^./, a => a.toUpperCase()))}</b> · ${a.n} funcionário(s)</div><div>Fechada em ${new Date(a.em).toLocaleString("pt-BR").slice(0, 17)} · líquido ${brl(a.liq)} · FGTS ${brl(a.fgts)}</div></div><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-en-a="${a.comp}">Arquivos</button><button class="btn sec sm" data-en-e="${a.comp}">Espelhos de ponto</button></div></li>`).join("")}</ul>` : '<p class="hint">Nenhuma folha entregue ainda.</p>'), 
    a.prepend(t), $$("[data-en-a]", t).forEach(a => a.onclick = () => modalContador(a.dataset.enA)), 
    $$("[data-en-e]", t).forEach(a => a.onclick = () => {
        const o = a.dataset.enE, t = S.data.colab.filter(a => "admissao" !== a.status && S.data.ponto.some(t => t.colabId === a.id && t.data.startsWith(o)));
        if (!t.length) return toast("Sem marcações de ponto neste mês.", !0);
        printDoc(`Espelhos de ponto ${o}`, t.map(a => `<div style="page-break-after:always">${espelhoProf(a, o)}</div>`).join(""));
    });
}

if ("function" == typeof vDash) {
    const a = vDash;
    vDash = function(o) {
        const t = a.apply(this, arguments);
        try {
            painelEntregas(o);
        } catch (a) {
            console.warn(a);
        }
        return t;
    };
}

function sugestoesFolga(a = 240) {
    const o = S.data.config, t = [];
    return ativos().filter(a => "pj" !== a.tipo).forEach(n => {
        let e = 0;
        try {
            e = extratoBH(n.id, S.data.ponto, S.data.bh, n, o).saldo;
        } catch (a) {
            return;
        }
        if (e < a) return;
        const s = ("function" == typeof bhVencendo ? bhVencendo(n) : []).length > 0, i = [];
        let r = e;
        for (let a = 2; a <= 30 && r > 0 && i.length < 4; a++) {
            const t = addD(hoje(), a), e = iso(t);
            if (!turnoDia(n, t, o) || 0 === t.getDay() || feriado(e, o, n)) continue;
            if (S.data.ocorr.some(a => a.colabId === n.id && a.inicio && e >= a.inicio && e <= iso(addD(pd(a.inicio), Math.max(0, (+a.dias || 1) - 1))))) continue;
            if (S.data.bh.some(a => a.colabId === n.id && a.data === e && a.min < 0)) continue;
            const s = prevMin(n, t, o);
            if (!s || s > r + 60) continue;
            const d = ativos().filter(a => a.id !== n.id && (!n.loja || a.loja === n.loja) && turnoDia(a, t, o)).length;
            i.push({
                ds: e,
                min: s,
                colegas: d
            }), r -= s;
        }
        i.sort((a, o) => o.colegas - a.colegas || a.ds.localeCompare(o.ds)), i.length && t.push({
            c: n,
            saldo: e,
            venc: s,
            dias: i
        });
    }), t.sort((a, o) => o.venc - a.venc || o.saldo - a.saldo);
}

function darFolgaBH(a, o, t) {
    S.data.bh.push({
        id: uid(),
        colabId: a.id,
        data: o,
        min: -t,
        desc: "Compensação (folga paga com o banco de horas)",
        por: S.user.nome
    }), save("bh"), S.data.ocorr.push({
        id: uid(),
        colabId: a.id,
        tipo: "abono",
        data: o,
        inicio: o,
        dias: 1,
        desc: "Folga compensatória (banco de horas)"
    }), save("ocorr");
    try {
        audit(`Deu folga compensatória a ${a.nome} em ${fd(o)}`);
    } catch (a) {
        self.__eng && __eng(a);
    }
    try {
        pushEnviar({
            colabs: [ a.id ]
        }, "Folga marcada", `Você vai folgar em ${fd(o)}, compensando o banco de horas.`, "nexum_portal.html", "bh-" + a.id + o);
    } catch (a) {
        self.__eng && __eng(a);
    }
}

function painelSugFolga(a) {
    if (!podeEditar() || $("#sf-p", a)) return;
    const o = sugestoesFolga();
    if (!o.length) return;
    const t = document.createElement("section");
    t.className = "panel", t.id = "sf-p", t.innerHTML = `<h2 style="margin:0 0 4px">Sugestões para zerar o banco de horas</h2><p class="hint" style="margin:0 0 10px">Quem tem 4 horas ou mais de saldo, com os dias em que a loja fica com mais gente para cobrir a folga. Um toque marca a folga, desconta do banco e avisa o funcionário no portal.</p>\n    <ul class="list">${o.slice(0, 12).map(a => `<li style="align-items:flex-start"><div class="t"><div><b>${esc(a.c.nome)}</b> · saldo ${hmS(a.saldo)}${a.venc ? ' <span class="pill bad">horas vencendo</span>' : ""}</div><div class="sf-d">${a.dias.slice(0, 3).map(o => `<button class="btn sec sm" data-sf="${a.c.id}|${o.ds}|${o.min}">Folga ${pd(o.ds).toLocaleDateString("pt-BR", {
        weekday: "short",
        day: "2-digit",
        month: "2-digit"
    })} (${hmS(o.min)})</button>`).join("")}</div></div></li>`).join("")}</ul>`;
    const n = $("#bh-acts", a);
    n ? n.insertAdjacentElement("afterend", t) : a.prepend(t), $$("[data-sf]", t).forEach(a => a.onclick = () => {
        const [o, t, n] = a.dataset.sf.split("|"), e = colabById(o);
        e && confirmar(`Dar folga a ${e.nome} em ${fd(t)}? Saem ${hmS(+n)} do banco de horas.`, () => {
            darFolgaBH(e, t, +n), toast(`Folga marcada para ${e.nome.split(" ")[0]} em ${fd(t)}.`), 
            go("bh");
        });
    });
}

if ("function" == typeof painelAcoesBH) {
    const a = painelAcoesBH;
    painelAcoesBH = function(o) {
        const t = a.apply(this, arguments);
        try {
            painelSugFolga(o);
        } catch (a) {
            console.warn(a);
        }
        return t;
    };
}

let _relCache = null;

async function painelRelatorio(a) {
    if (S.user && !S.user.contador && [ "admin", "rh" ].includes(S.user.role) && !$("#rl-p", a) && "undefined" != typeof FB_ON && FB_ON && FB.db && S.tenant) {
        if (!_relCache || _relCache.tid !== S.tenant.id) try {
            const a = await FB.db.doc(`tenants/${S.tenant.id}/meta/relatorio`).get();
            _relCache = {
                tid: S.tenant.id,
                r: a.exists ? a.data() : null
            };
        } catch (a) {
            _relCache = {
                tid: S.tenant.id,
                r: null
            };
        }
        mostrarRelatorio(a, _relCache.r);
    }
}

function mostrarRelatorio(a, o) {
    if (!o || !o.comp || $("#rl-p", a) || S.data.config.relVisto === o.comp) return;
    const t = hoje(), n = iso(new Date(t.getFullYear(), t.getMonth() - 1, 1)).slice(0, 7);
    if (o.comp !== n) return;
    const e = mesNome(o.comp), s = [ [ o.batidas.toLocaleString("pt-BR"), "batidas de ponto registradas" ], [ o.holAssinados, "holerites assinados pelo celular" ], [ o.docsAssinados, "documentos assinados sem papel" ], [ o.resolvidos, "pedidos dos funcionários resolvidos" ] ], i = document.createElement("section");
    i.className = "panel rl-p", i.id = "rl-p", i.innerHTML = `<div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-start"><div style="flex:1;min-width:220px"><span class="rl-o">Seu mês com o NEXUM</span><h2 style="margin:2px 0 0">${esc(e.charAt(0).toUpperCase() + e.slice(1))}</h2></div><div class="rl-h"><b>~${o.horas}h</b><span>de RH economizadas*</span></div></div>\n    <div class="rl-g">${s.map(([a, o]) => `<div><b>${a}</b><span>${o}</span></div>`).join("")}</div>\n    <p class="hint" style="margin:8px 0 0">* Estimativa pelo tempo de lançar ponto, montar e entregar holerites, colher assinaturas e responder pedidos sem o sistema. ${o.funcionarios} funcionário(s) ativos.</p>\n    <div class="row end" style="gap:8px;margin-top:10px"><button class="btn sec sm" id="rl-pr">Baixar em PDF</button><button class="btn sm" id="rl-ok">Entendi</button></div>`, 
    a.prepend(i), $("#rl-ok", i).onclick = () => {
        S.data.config.relVisto = o.comp, save("config"), i.remove();
    }, $("#rl-pr", i).onclick = () => {
        const a = S.data.config.empresa || {};
        printDoc(`Relatório NEXUM ${o.comp}`, `<div style="font-family:Arial;max-width:680px;margin:0 auto"><h1 style="font-size:22px;margin:0 0 4px">Relatório do mês: ${esc(e)}</h1><p style="color:#555;margin:0 0 18px">${esc(a.nome || S.tenant.nome || "")}</p>\n    <table style="width:100%;border-collapse:collapse;font-size:15px">${[ ...s, [ o.funcionarios, "funcionários ativos" ], [ o.dias, "dias com ponto registrado" ], [ o.holerites, "holerites publicados no portal" ], [ "~" + o.horas + " h", "de RH economizadas (estimativa)" ] ].map(([a, o]) => `<tr><td style="padding:8px;border-bottom:1px solid #ddd">${o}</td><td style="padding:8px;border-bottom:1px solid #ddd;text-align:right;font-weight:700">${a}</td></tr>`).join("")}</table>\n    <p style="color:#777;font-size:12px;margin-top:18px">Gerado pelo NEXUM RH em ${(new Date).toLocaleDateString("pt-BR")}.</p></div>`);
    };
}

if ("function" == typeof vDash) {
    const a = vDash;
    vDash = function(o) {
        const t = a.apply(this, arguments);
        try {
            painelRelatorio(o);
        } catch (a) {
            console.warn(a);
        }
        return t;
    };
}

setTimeout(() => {
    try {
        S.tenant && document.getElementById("nav") && !document.querySelector('.side .nav button[data-v="dono"]') && "function" == typeof renderApp && renderApp();
    } catch (a) {
        self.__eng && __eng(a);
    }
}, 0), function() {
    const a = document.createElement("style");
    a.textContent = ".dn{max-width:640px;margin:0 auto;display:grid;gap:14px}.dn-top{display:flex;align-items:center;gap:10px}.dn-top>div{flex:1;display:grid;gap:2px}.dn-oi{font-size:22px;font-weight:800;letter-spacing:-.01em}.dn-dt{font-size:13.5px;color:var(--mut)}\n  .dn-c{background:var(--surface,#fff);border:1px solid var(--line);border-radius:16px;padding:16px}.dn-c h3{margin:0 0 10px;font-size:15px;display:flex;align-items:center;gap:8px}.dn-bd{background:#B42318;color:#fff;border-radius:999px;font-size:12px;padding:1px 8px}\n  .dn-n{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:10px}.dn-n>div,.dn-n>button{all:unset;display:grid;gap:2px;text-align:center;background:var(--bg,#F4F6FB);border-radius:12px;padding:10px 4px;cursor:default}.dn-n>button{cursor:pointer}.dn-n b{font-size:24px;font-variant-numeric:tabular-nums}.dn-n span{font-size:12px;color:var(--mut);line-height:1.25}\n  .dn-n .bad b{color:#B42318}.dn-n .warn b{color:#B54708}.dn-n2{grid-template-columns:repeat(2,minmax(0,1fr))}.dn-n>button:focus-visible{outline:3px solid var(--pri,#1F5FE8)}\n  .dn-l{list-style:none;margin:0 0 10px;padding:0;display:grid}.dn-l li{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}.dn-l li:last-child{border-bottom:0}.dn-l li>div{flex:1;display:grid;gap:1px}.dn-l b{font-size:14.5px}.dn-l span{font-size:13px;color:var(--mut)}\n  .dn-wa{font-size:13px;font-weight:700;color:#0B7A4B;text-decoration:none;border:1px solid #BFE6CF;background:#E8F7EF;border-radius:999px;padding:5px 10px;white-space:nowrap}.dn-ok{margin:0 0 10px;color:#0B5D3B;font-size:14px}\n  .dn-din{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.dn-din>div{display:grid;gap:2px;background:var(--bg,#F4F6FB);border-radius:12px;padding:12px}.dn-din span{font-size:12.5px;color:var(--mut)}.dn-din b{font-size:20px;font-variant-numeric:tabular-nums}.dn-din small{font-size:12px;color:var(--mut);line-height:1.3}\n  .dn-alerta{border-color:#F3C1BC;background:#FFF8F7}.dn-dica{text-align:center;margin:0}\n  @media (min-width:1100px){.dn{max-width:1120px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}.dn-top,.dn-dica{grid-column:1/-1}}\n  @media (max-width:520px){.dn-n{grid-template-columns:repeat(2,minmax(0,1fr))}.dn-din{grid-template-columns:minmax(0,1fr)}}\n  .ct-auto{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:14px;background:var(--bg,#F7F8FB)}\n  .sf-d{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}\n  .rl-p{border-color:#C9D6F2;background:linear-gradient(180deg,#F3F7FF,#fff)}.rl-o{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#1F5FE8}.rl-h{display:grid;text-align:right}.rl-h b{font-size:28px;color:#0B7A4B}.rl-h span{font-size:12.5px;color:var(--mut)}\n  .rl-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:12px}.rl-g>div{display:grid;gap:2px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px}.rl-g b{font-size:22px;font-variant-numeric:tabular-nums}.rl-g span{font-size:12.5px;color:var(--mut)}", 
    document.head.appendChild(a);
}();
