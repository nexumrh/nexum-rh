try {
    [ "av360", "av360r" ].forEach(a => {
        COLS.includes(a) || COLS.push(a), "undefined" != typeof S && S.tenant && S.data && !S.data[a] && (S.data[a] = Store.get(S.tenant.id, a, []));
    });
} catch (a) {
    self.__eng && __eng(a);
}

try {
    Object.assign(ICO, {
        sucessao: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M6 9v3a3 3 0 0 0 3 3h6"/><path d="m13 12 3 3-3 3"/>',
        pontos: '<circle cx="12" cy="8" r="6"/><path d="M8.2 13.4 7 22l5-3 5 3-1.2-8.6"/>'
    }), [ [ "sucessao", "Plano de sucessão" ], [ "pontos", "Pontos e prêmios" ] ].forEach(([a, o]) => {
        if (!NAV.some(o => o[0] === a)) {
            const e = NAV.findIndex(a => "comport" === a[0]);
            NAV.splice(e >= 0 ? e + 1 : NAV.length, 0, [ a, o, R_RH, "EQUIPE" ]);
        }
    }), TIPOS_SOLIC.premio = "Resgate de prêmio";
} catch (a) {
    self.__eng && __eng(a);
}

setTimeout(() => {
    try {
        S.user && document.querySelector(".side .nav") && !document.querySelector('.side [data-v="pontos"]') && NAV.some(a => "pontos" === a[0] && a[2].includes(S.user.role)) && renderApp();
    } catch (a) {
        self.__eng && __eng(a);
    }
}, 0);

const c36Nm = a => (colabById(a) || {}).nome || "—";

{
    const a = go;
    go = function(o) {
        const e = {
            sucessao: [ "Plano de sucessão", vSucessao ],
            pontos: [ "Pontos e prêmios", vPontos ]
        }[o];
        if (!e) return a.apply(this, arguments);
        {
            S.view = o, $$(".side .nav button[data-v]").forEach(a => a.classList.toggle("on", a.dataset.v === o));
            const a = $("#t-view");
            a && (a.textContent = e[0]);
            const t = $("#view");
            t.innerHTML = "", e[1](t);
            const s = $(".content");
            s && (s.scrollTop = 0);
            try {
                $("#side").classList.remove("open");
            } catch (a) {
                self.__eng && __eng(a);
            }
        }
    };
}

!function() {
    const a = document.createElement("style");
    a.textContent = ".b36{display:grid;grid-template-columns:minmax(150px,1.1fr) 3fr;gap:6px 12px;align-items:center;font-size:13.5px}\n.b36 .bb{display:flex;flex-direction:column;gap:3px}.b36 .bb div{display:flex;align-items:center;gap:6px}.b36 .bb i{display:block;height:8px;border-radius:4px}.b36 .bb em{font-style:normal;font-size:12px;color:var(--mut);width:84px}\n.b36 .bb b{font-size:12px;width:26px;text-align:right}.cor-a{background:#9AA9C7}.cor-g{background:#1A5CFF}.cor-c{background:#0E8A5F}\n.leg36{display:flex;gap:14px;font-size:12.5px;color:var(--mut);margin:0 0 10px}.leg36 i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}\n.su36{border:1px solid var(--line);border-radius:12px;padding:14px;margin-bottom:12px}.su36 h3{margin:0 0 4px;font-size:16px}\n.su36 .sc{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.su36 .sc span{border:1px solid var(--line);border-radius:999px;padding:4px 10px;font-size:13px}\n.pt36-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}", 
    document.head.appendChild(a);
}();

const av360R = a => (S.data.av360r || []).filter(o => o.rodada === a);

function av360Med(a, o) {
    const e = a.map(a => +(a.notas || {})[o] || 0).filter(Boolean);
    return e.length ? e.reduce((a, o) => a + o, 0) / e.length : null;
}

function av360Abrir(a) {
    const o = ativos().filter(a => "pj" !== a.tipo).sort((a, o) => a.nome.localeCompare(o.nome));
    modal("Abrir avaliação 360°", `<p class="hint" style="margin-top:0">A pessoa é avaliada por ela mesma, pelo gestor (você, aqui no RH) e por colegas. Os colegas respondem pelo portal e o avaliado vê só a média deles, sem saber quem deu cada nota.</p>\n    <div class="grid"><div class="fld full"><label for="a3-c">Quem será avaliado</label><select class="inp" id="a3-c">${opts([ [ "", "Escolha" ], ...o.map(a => [ a.id, a.nome ]) ], "")}</select></div>\n    <div class="fld"><label for="a3-p">Responder até</label><input class="inp" type="date" id="a3-p" value="${iso(addD(hoje(), 7))}"></div><label class="row hint" style="gap:8px;align-self:end"><input type="checkbox" id="a3-a" checked> Incluir autoavaliação</label></div>\n    <div class="fld"><span class="lbl">Colegas que vão avaliar (de 2 a 5)</span><div id="a3-l" class="hint">Escolha primeiro quem será avaliado.</div></div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="a3-ok">Abrir e avisar no celular</button>',
        onMount: e => {
            $("#a3-c", e).onchange = () => {
                const a = colabById($("#a3-c", e).value);
                if (!a) return;
                const t = o.filter(o => o.id !== a.id).sort((o, e) => ((e.loja || "") === (a.loja || "")) - ((o.loja || "") === (a.loja || "")) || o.nome.localeCompare(e.nome));
                $("#a3-l", e).innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px">${t.map((o, e) => `<label class="row" style="gap:8px"><input type="checkbox" data-a3="${o.id}" ${e < 3 && (o.loja || "") === (a.loja || "") ? "checked" : ""}> ${esc(o.nome)}<span class="hint">${esc(o.cargo || "")}</span></label>`).join("")}</div>`;
            }, $("#a3-ok", e).onclick = () => {
                const o = colabById($("#a3-c", e).value);
                if (!o) return toast("Escolha quem será avaliado.", !0);
                const t = $$("[data-a3]:checked", e).map(a => a.dataset.a3);
                if (t.length < 2 || t.length > 5) return toast("Escolha de 2 a 5 colegas.", !0);
                const s = $("#a3-a", e).checked, n = {
                    id: uid(),
                    colabId: o.id,
                    nome: o.nome,
                    comps: DES_COMP.map(a => [ a[0], a[1] ]),
                    colegas: t,
                    auto: s,
                    partes: s ? [ ...t, o.id ] : t,
                    prazo: $("#a3-p", e).value,
                    ativa: !0,
                    criadoEm: (new Date).toISOString(),
                    por: S.user.nome
                };
                S.data.av360 = [ ...S.data.av360 || [], n ], save("av360"), audit(`Abriu avaliação 360° de ${o.nome}`);
                try {
                    pushEnviar({
                        colabs: n.partes
                    }, "Avaliação 360°", `Você foi convidado(a) para ${s ? "avaliar " + o.nome.split(" ")[0] + " (ou a si mesmo)" : "avaliar " + o.nome.split(" ")[0]}. Leva 2 minutos, pelo portal.`, PUSH_PORTAL, "av360-" + n.id);
                } catch (a) {
                    self.__eng && __eng(a);
                }
                closeModal(), toast("Avaliação 360° aberta. As pessoas já receberam o aviso."), 
                a && a();
            };
        }
    });
}

function av360Nota(a, o) {
    const e = av360R(a.id).find(a => "gestor" === a.tipo) || {
        notas: {}
    };
    modal(`Nota do gestor · ${esc(a.nome)}`, `<div class="tbl-wrap"><table><thead><tr><th>Competência</th>${[ 1, 2, 3, 4, 5 ].map(a => `<th style="text-align:center">${a}</th>`).join("")}</tr></thead><tbody>${DES_COMP.map(([a, o]) => `<tr><td>${o}</td>${[ 1, 2, 3, 4, 5 ].map(t => `<td style="text-align:center"><input type="radio" name="g3-${a}" value="${t}" ${+e.notas[a] === t ? "checked" : ""} aria-label="${o}: ${t}"></td>`).join("")}</tr>`).join("")}</tbody></table></div>\n    <p class="hint">1 Insatisfatório · 3 Atende · 5 Excelente</p><div class="fld"><label for="g3-o">Comentário (opcional)</label><textarea class="inp" id="g3-o">${esc(e.comentario || "")}</textarea></div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="g3-ok">Salvar</button>',
        onMount: e => $("#g3-ok", e).onclick = () => {
            const t = {};
            if (DES_COMP.forEach(([a]) => {
                const o = $(`[name="g3-${a}"]:checked`, e);
                o && (t[a] = +o.value);
            }), Object.keys(t).length < DES_COMP.length) return toast("Dê uma nota em todas as competências.", !0);
            S.data.av360r = [ ...(S.data.av360r || []).filter(o => o.id !== a.id + "_gestor"), {
                id: a.id + "_gestor",
                rodada: a.id,
                avaliadoId: a.colabId,
                tipo: "gestor",
                notas: t,
                comentario: $("#g3-o", e).value.trim().slice(0, 600),
                em: (new Date).toISOString()
            } ], save("av360r"), closeModal(), toast("Nota do gestor salva."), o && o();
        }
    });
}

function av360Resultado(a) {
    const o = av360R(a.id), e = o.filter(a => "auto" === a.tipo), t = o.filter(a => "gestor" === a.tipo), s = o.filter(a => "colega" === a.tipo), n = DES_COMP.map(([a, o]) => ({
        k: a,
        t: o,
        a: av360Med(e, a),
        g: av360Med(t, a),
        c: av360Med(s, a)
    })), i = (a, o, e) => `<div><em>${e}</em><i class="${o}" style="width:${a ? a / 5 * 100 : 0}%;min-width:${a ? 4 : 0}px"></i><b>${a ? a.toFixed(1).replace(".", ",") : "—"}</b></div>`, l = n.filter(a => a.a && a.c && Math.abs(a.a - a.c) >= 1), c = n.filter(a => a.c || a.g).map(a => ({
        ...a,
        m: ((a.c || 0) + (a.g || 0)) / ((a.c ? 1 : 0) + (a.g ? 1 : 0))
    })).sort((a, o) => o.m - a.m);
    modal(`Avaliação 360° · ${esc(a.nome)}`, `<p class="hint" style="margin-top:0">${s.length} de ${a.colegas.length} colegas responderam${a.auto ? " · autoavaliação " + (e.length ? "feita" : "pendente") : ""} · gestor ${t.length ? "avaliou" : "pendente"}.</p>\n    <div class="leg36">${a.auto ? '<span><i class="cor-a"></i>Ele(a) mesmo(a)</span>' : ""}<span><i class="cor-g"></i>Gestor</span><span><i class="cor-c"></i>Colegas (média)</span></div>\n    <div class="b36">${n.map(o => `<span>${o.t}</span><div class="bb">${a.auto ? i(o.a, "cor-a", "Ele(a)") : ""}${i(o.g, "cor-g", "Gestor")}${i(o.c, "cor-c", "Colegas")}</div>`).join("")}</div>\n    ${c.length >= 2 && c[0].m - c[c.length - 1].m >= .3 ? `<div class="note" style="margin-top:14px"><b>Ponto mais forte:</b> ${c[0].t}. <b>Para desenvolver:</b> ${c[c.length - 1].t}.</div>` : ""}\n    ${l.length ? `<div class="note" style="margin-top:8px"><b>Onde as visões não batem:</b> ${l.map(a => `${a.t} (${a.a > a.c ? "ele(a) se vê melhor do que os colegas" : "os colegas o(a) veem melhor do que ele(a) mesmo(a)"})`).join("; ")}. Bom assunto para a conversa de feedback.</div>` : ""}\n    ${s.filter(a => a.comentario).length ? `<h3 style="font-size:15px;margin:14px 0 6px">Comentários dos colegas (anônimos)</h3><ul class="list">${s.filter(a => a.comentario).sort(() => Math.random() - .5).map(a => `<li><div class="t" style="white-space:pre-wrap">${esc(a.comentario)}</div></li>`).join("")}</ul>` : ""}`, {
        size: "lg",
        foot: `<button class="btn sec" id="r3-g">${t.length ? "Editar nota do gestor" : "Dar a nota do gestor"}</button><span class="sp"></span>${a.ativa ? '<button class="btn sec" id="r3-f">Encerrar</button>' : ""}<button class="btn" data-close>Fechar</button>`,
        onMount: o => {
            $("#r3-g", o).onclick = () => av360Nota(a, () => av360Resultado(a));
            const e = $("#r3-f", o);
            e && (e.onclick = () => {
                a.ativa = !1, save("av360"), audit(`Encerrou a avaliação 360° de ${a.nome}`), closeModal(), 
                toast("Avaliação encerrada."), go("desemp");
            });
        }
    });
}

function painel360(a) {
    if ($("#av36", a)) return;
    const o = (S.data.av360 || []).slice().sort((a, o) => o.criadoEm.localeCompare(a.criadoEm)), e = podeEditar(), t = document.createElement("section");
    t.className = "panel", t.id = "av36", t.innerHTML = `<div class="row" style="gap:10px;align-items:center;margin-bottom:6px"><h2 style="flex:1;margin:0">Avaliação 360°</h2>${e ? '<button class="btn" id="av36-n">Abrir avaliação 360°</button>' : ""}</div><p class="hint" style="margin:0 0 10px">A pessoa se avalia, o gestor avalia e os colegas avaliam pelo portal, sem se identificar. Mostra onde as visões não batem.</p>\n    ${o.length ? `<div class="tbl-wrap"><table><thead><tr><th>Avaliado</th><th>Respostas</th><th>Prazo</th><th>Situação</th><th></th></tr></thead><tbody>${o.map(a => {
        const o = av360R(a.id), e = a.partes.length + 1, t = o.length;
        return `<tr><td><b>${esc(a.nome)}</b></td><td>${t} de ${e}</td><td>${fd(a.prazo)}</td><td><span class="pill ${a.ativa ? t >= e ? "ok" : "warn" : ""}">${a.ativa ? t >= e ? "Todos responderam" : "Em andamento" : "Encerrada"}</span></td><td class="n"><button class="btn sec sm" data-r3="${a.id}">Ver resultado</button></td></tr>`;
    }).join("")}</tbody></table></div>` : '<p class="hint" style="margin:0">Nenhuma avaliação 360° aberta ainda.</p>'}`, 
    a.appendChild(t);
    const s = $("#av36-n", t);
    s && (s.onclick = () => av360Abrir(() => go("desemp"))), $$("[data-r3]", t).forEach(a => a.onclick = () => av360Resultado((S.data.av360 || []).find(o => o.id === a.dataset.r3)));
}

{
    const a = vDesempenho;
    vDesempenho = function(o) {
        const e = a.apply(this, arguments);
        try {
            painel360(o);
        } catch (a) {
            console.warn(a);
        }
        return e;
    };
}

const SUC_PRONT = {
    agora: [ "ok", "Pronto agora" ],
    m6: [ "warn", "Em 6 a 12 meses" ],
    a1: [ "", "Em 1 a 2 anos" ]
};

function sucCfg() {
    const a = S.data.config;
    return a.sucessao = a.sucessao || {
        cargos: []
    }, a.sucessao;
}

function sucSugestoes(a, o) {
    const e = (() => {
        try {
            return new Map(calcRisco().map(a => [ a.c.id, a.s ]));
        } catch (a) {
            return new Map;
        }
    })();
    return ativos().filter(e => "pj" !== e.tipo && !o.includes(e.id) && String(e.cargo || "").toLowerCase() !== String(a).toLowerCase()).map(a => {
        const o = (S.data.desempenho || []).filter(o => o.colabId === a.id && o.media).sort((a, o) => String(o.ciclo).localeCompare(String(a.ciclo)))[0], t = "function" == typeof cpIA ? cpIA(a.id) : null, s = a.admissao ? diffD(pd(a.admissao), hoje()) / 365 : 0;
        let n = 0, i = [];
        o && (n += 12 * o.media, i.push(`desempenho ${String(o.media).replace(".", ",")}`)), 
        t && t.ia && [ "destaque", "recomendado" ].includes(t.ia.recomendacao) && (n += 15, 
        i.push("perfil comportamental forte")), s >= 1 && (n += Math.min(15, 5 * s), i.push(`${Math.floor(s)} ano(s) de casa`));
        return (e.get(a.id) || 0) >= 55 && (n -= 20, i.push("risco de saída alto")), {
            c: a,
            n: n,
            mot: i
        };
    }).sort((a, o) => o.n - a.n).slice(0, 5);
}

function vSucessao(a) {
    const o = sucCfg(), e = podeEditar(), t = [ ...new Set(ativos().map(a => String(a.cargo || "").trim()).filter(Boolean)) ].sort(), s = o.cargos, n = s.filter(a => !(a.sucessores || []).length).length, i = s.filter(a => (a.sucessores || []).some(a => "agora" === a.prontidao)).length;
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Plano de sucessão</h2><p class="hint" style="margin:0">Para cada cargo-chave, quem pode assumir se a pessoa sair, e o que ainda falta aprender. Evita a loja parar quando o gerente pede as contas.</p></div>${e ? '<button class="btn" id="su-n">Adicionar cargo-chave</button>' : ""}</div>\n    ${s.length ? `<div class="kpis" style="margin:14px 0 0"><div class="kpi"><b>${s.length}</b><span>cargos-chave</span></div><div class="kpi"><b style="color:${n ? "var(--bad)" : "inherit"}">${n}</b><span>sem nenhum sucessor</span></div><div class="kpi"><b>${i}</b><span>com alguém pronto agora</span></div></div>` : ""}</section>\n    ${s.map((a, o) => {
        const t = ativos().filter(o => String(o.cargo || "").toLowerCase() === a.cargo.toLowerCase());
        return `<section class="panel su36" style="${(a.sucessores || []).length ? "" : "border-left:4px solid var(--bad)"}"><div class="row" style="gap:10px;align-items:flex-start"><div style="flex:1"><h3>${esc(a.cargo)}</h3><p class="hint" style="margin:0">Hoje: ${t.length ? t.map(a => esc(a.nome)).join(", ") : "ninguém neste cargo"}</p></div>${e ? `<button class="btn sec sm" data-su="${o}">Escolher sucessores</button><button class="btn ghost sm" data-sx="${o}" style="color:var(--bad)">Remover</button>` : ""}</div>\n      ${(a.sucessores || []).length ? `<ul class="list" style="margin-top:8px">${a.sucessores.map(a => `<li><div class="t"><div><b>${esc(c36Nm(a.colabId))}</b> <span class="pill ${(SUC_PRONT[a.prontidao] || SUC_PRONT.a1)[0]}">${(SUC_PRONT[a.prontidao] || SUC_PRONT.a1)[1]}</span></div><div>${a.falta ? "Falta aprender: " + esc(a.falta) : "Nada anotado sobre o que falta aprender."}</div></div></li>`).join("")}</ul>` : '<p class="hint" style="margin:8px 0 0;color:var(--bad)">Sem sucessor: se esta pessoa sair, não há quem assuma.</p>'}</section>`;
    }).join("") || '<div class="panel empty"><b>Nenhum cargo-chave ainda</b>Comece pelos cargos que fazem a loja parar se a pessoa faltar: gerente, caixa, técnico.</div>'}`;
    const l = $("#su-n", a);
    l && (l.onclick = () => modal("Adicionar cargo-chave", `<div class="fld"><label for="su-c">Cargo</label><input class="inp" id="su-c" list="su-cl" placeholder="Ex.: Gerente de loja"><datalist id="su-cl">${t.map(a => `<option value="${esc(a)}">`).join("")}</datalist></div>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="su-ok">Adicionar</button>',
        onMount: e => $("#su-ok", e).onclick = () => {
            const t = $("#su-c", e).value.trim();
            if (t) {
                if (o.cargos.some(a => a.cargo.toLowerCase() === t.toLowerCase())) return toast("Este cargo já está no plano.", !0);
                o.cargos.push({
                    cargo: t,
                    sucessores: []
                }), save("config"), audit(`Adicionou ${t} ao plano de sucessão`), closeModal(), 
                vSucessao(a);
            }
        }
    })), $$("[data-sx]", a).forEach(e => e.onclick = () => confirmar("Remover este cargo do plano de sucessão?", () => {
        o.cargos.splice(+e.dataset.sx, 1), save("config"), vSucessao(a);
    }, "Remover", !0)), $$("[data-su]", a).forEach(e => e.onclick = () => {
        const t = o.cargos[+e.dataset.su], s = ativos().filter(a => String(a.cargo || "").toLowerCase() === t.cargo.toLowerCase()).map(a => a.id), n = sucSugestoes(t.cargo, s), i = t.sucessores || [], l = [ ...new Set([ ...i.map(a => a.colabId), ...n.map(a => a.c.id) ]) ];
        modal(`Sucessores · ${esc(t.cargo)}`, `<p class="hint" style="margin-top:0">Os primeiros são sugestões do sistema (desempenho, perfil comportamental, tempo de casa e risco de saída). Marque até 3.</p>${l.map(a => {
            const o = i.find(o => o.colabId === a) || {}, e = n.find(o => o.c.id === a);
            return `<div class="su36" data-sp="${a}"><label class="row" style="gap:8px"><input type="checkbox" data-sk ${o.colabId ? "checked" : ""}> <b>${esc(c36Nm(a))}</b> <span class="hint">${esc((colabById(a) || {}).cargo || "")}</span></label>${e && e.mot.length ? `<div class="hint" style="margin:4px 0 0 26px">${esc(e.mot.join(" · "))}</div>` : ""}\n      <div class="grid" style="margin:8px 0 0 26px"><div class="fld"><label>Prontidão</label><select class="inp" data-pr>${opts(Object.entries(SUC_PRONT).map(([a, o]) => [ a, o[1] ]), o.prontidao || "m6")}</select></div><div class="fld"><label>O que falta aprender</label><input class="inp" data-fa value="${esc(o.falta || "")}" placeholder="Ex.: abrir e fechar o caixa, escala da equipe"></div></div></div>`;
        }).join("") || '<p class="hint">Nenhum funcionário ativo para sugerir.</p>'}`, {
            size: "lg",
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="sp-ok">Salvar</button>',
            onMount: o => $("#sp-ok", o).onclick = () => {
                const e = $$("[data-sp]", o).filter(a => $("[data-sk]", a).checked).map(a => ({
                    colabId: a.dataset.sp,
                    prontidao: $("[data-pr]", a).value,
                    falta: $("[data-fa]", a).value.trim().slice(0, 200)
                }));
                if (e.length > 3) return toast("Escolha até 3 sucessores.", !0);
                t.sucessores = e, save("config"), audit(`Atualizou os sucessores de ${t.cargo}`), 
                closeModal(), vSucessao(a);
            }
        });
    });
}

function ptsDe(a) {
    return ptsExtrato(a, {
        ponto: S.data.ponto,
        elogios: S.data.elogios || [],
        ferias: S.data.ferias,
        ocorr: S.data.ocorr,
        solic: S.data.solic
    }, S.data.config);
}

function vPontos(a) {
    const o = S.data.config, e = ptsCfg(o), t = podeEditar(), s = e.regras, n = ativos().filter(a => "pj" !== a.tipo).map(a => ({
        c: a,
        ...ptsDe(a)
    })).sort((a, o) => o.saldo - a.saldo), i = S.data.solic.filter(a => "premio" === a.tipo && "pendente" === a.status);
    a.innerHTML = `<section class="panel"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Pontos e prêmios</h2><p class="hint" style="margin:0">A equipe ganha pontos sozinha por pontualidade, por mês sem falta e por elogios dos colegas, e troca por prêmios que você define. Tudo aparece no portal.</p></div>\n      <label class="row" style="gap:8px"><input type="checkbox" id="pt36-on" ${e.ativo ? "checked" : ""} ${t ? "" : "disabled"}> <b>Ligado</b></label></div></section>\n    ${i.length ? `<section class="panel" style="border-left:4px solid #F2A65A"><h2 style="margin:0 0 6px">Resgates esperando você</h2><ul class="list">${i.map(a => `<li><div class="t"><div><b>${esc(c36Nm(a.colabId))}</b> · ${esc((a.dados || {}).nome || "")}</div><div>${(a.dados || {}).pontos || 0} pontos · pedido em ${fd(String(a.criadoEm).slice(0, 10))}</div></div><button class="btn sm" data-pz="${a.id}">Decidir</button></li>`).join("")}</ul></section>` : ""}\n    <div class="cols"><section class="panel"><h2 style="margin:0 0 8px">Como se ganha</h2><div class="pt36-k">${[ [ "semana", "Semana 100% no horário" ], [ "mes", "Mês sem nenhuma falta" ], [ "elogio", "Elogio recebido no mural" ] ].map(([a, o]) => `<div class="fld"><label for="pt36-${a}">${o}</label><input class="inp" type="number" min="0" max="1000" id="pt36-${a}" value="${s[a]}" ${t ? "" : "disabled"}></div>`).join("")}</div>${t ? '<div class="row" style="gap:8px;margin-top:8px"><button class="btn sec sm" id="pt36-s">Salvar regras</button><button class="btn ghost sm" id="pt36-b">Dar pontos extras</button></div>' : ""}</section>\n    <section class="panel"><div class="row" style="align-items:center;margin-bottom:8px"><h2 style="flex:1;margin:0">Prêmios</h2>${t ? '<button class="btn sec sm" id="pt36-np">Novo prêmio</button>' : ""}</div>${e.premios.length ? `<ul class="list">${e.premios.map((a, o) => `<li><div class="t"><div><b>${esc(a.nome)}</b></div><div>${a.pontos} pontos${null != a.estoque && "" !== a.estoque ? ` · ${a.estoque} disponível(is)` : ""}</div></div>${t ? `<button class="btn ghost sm" data-px="${o}" style="color:var(--bad)">Remover</button>` : ""}</li>`).join("")}</ul>` : '<p class="hint" style="margin:0 0 8px">Nenhum prêmio ainda.</p>' + (t ? '<button class="btn sec sm" id="pt36-ex">Usar 3 prêmios de exemplo</button>' : "")}</section></div>\n    <section class="panel"><h2 style="margin:0 0 8px">Ranking</h2>${n.length ? `<div class="tbl-wrap"><table><thead><tr><th>#</th><th>Funcionário</th><th class="n">Ganhos</th><th class="n">Saldo</th><th></th></tr></thead><tbody>${n.map((a, o) => `<tr><td>${o < 3 ? [ "🥇", "🥈", "🥉" ][o] : o + 1}</td><td><b>${esc(a.c.nome)}</b></td><td class="n">${a.ganhos}</td><td class="n"><b>${a.saldo}</b></td><td class="n"><button class="btn ghost sm" data-pe="${a.c.id}">Extrato</button></td></tr>`).join("")}</tbody></table></div>` : '<p class="hint">Nenhum funcionário.</p>'}</section>`;
    const l = $("#pt36-on", a);
    l && (l.onchange = () => {
        o.pontos = {
            ...o.pontos || {},
            ativo: l.checked
        }, save("config"), audit((l.checked ? "Ligou" : "Desligou") + " os pontos e prêmios"), 
        toast(l.checked ? "Pontos e prêmios ligados: a equipe já vê no portal." : "Pontos e prêmios desligados.");
    });
    const c = $("#pt36-s", a);
    c && (c.onclick = () => {
        o.pontos = {
            ...o.pontos || {},
            regras: {
                semana: +$("#pt36-semana", a).value || 0,
                mes: +$("#pt36-mes", a).value || 0,
                elogio: +$("#pt36-elogio", a).value || 0
            }
        }, save("config"), toast("Regras salvas."), vPontos(a);
    });
    const r = $("#pt36-ex", a);
    r && (r.onclick = () => {
        o.pontos = {
            ...o.pontos || {},
            premios: PTS_PREMIOS_EX.map(a => ({
                ...a,
                id: uid()
            }))
        }, save("config"), vPontos(a);
    }), $$("[data-px]", a).forEach(e => e.onclick = () => {
        const t = ptsCfg(o).premios.slice();
        t.splice(+e.dataset.px, 1), o.pontos = {
            ...o.pontos || {},
            premios: t
        }, save("config"), vPontos(a);
    });
    const d = $("#pt36-np", a);
    d && (d.onclick = () => modal("Novo prêmio", '<div class="grid"><div class="fld full"><label for="np-n">Prêmio</label><input class="inp" id="np-n" placeholder="Ex.: Folga no dia do aniversário"></div><div class="fld"><label for="np-p">Pontos</label><input class="inp" type="number" id="np-p" min="1" value="200"></div><div class="fld"><label for="np-e">Quantidade (opcional)</label><input class="inp" type="number" id="np-e" min="0"></div></div>', {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="np-ok">Salvar</button>',
        onMount: e => $("#np-ok", e).onclick = () => {
            const t = $("#np-n", e).value.trim(), s = +$("#np-p", e).value;
            if (!(t && s > 0)) return toast("Informe o prêmio e os pontos.", !0);
            o.pontos = {
                ...o.pontos || {},
                premios: [ ...ptsCfg(o).premios, {
                    id: uid(),
                    nome: t.slice(0, 80),
                    pontos: s,
                    estoque: "" === $("#np-e", e).value ? null : +$("#np-e", e).value
                } ]
            }, save("config"), closeModal(), vPontos(a);
        }
    }));
    const p = $("#pt36-b", a);
    p && (p.onclick = () => modal("Dar pontos extras", `<div class="grid"><div class="fld full"><label for="bx-c">Funcionário</label><select class="inp" id="bx-c">${colabOpts()}</select></div><div class="fld"><label for="bx-p">Pontos</label><input class="inp" type="number" id="bx-p" value="50"></div><div class="fld"><label for="bx-m">Motivo</label><input class="inp" id="bx-m" placeholder="Ex.: bateu a meta da loja"></div></div>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="bx-ok">Dar pontos</button>',
        onMount: e => $("#bx-ok", e).onclick = () => {
            const t = +$("#bx-p", e).value, s = $("#bx-c", e).value;
            if (s && t) {
                o.pontos = {
                    ...o.pontos || {},
                    bonus: [ ...ptsCfg(o).bonus, {
                        colabId: s,
                        pts: t,
                        motivo: $("#bx-m", e).value.trim().slice(0, 120) || "Bônus do RH",
                        em: (new Date).toISOString(),
                        por: S.user.nome
                    } ].slice(-500)
                }, save("config"), audit(`Deu ${t} pontos para ${c36Nm(s)}`);
                try {
                    pushEnviar({
                        colabs: [ s ]
                    }, `Você ganhou ${t} pontos!`, $("#bx-m", e).value.trim() || "Bônus do RH. Veja em Meus pontos.", PUSH_PORTAL, "pontos");
                } catch (a) {
                    self.__eng && __eng(a);
                }
                closeModal(), vPontos(a);
            }
        }
    })), $$("[data-pe]", a).forEach(a => a.onclick = () => {
        const o = colabById(a.dataset.pe), e = ptsDe(o);
        modal(`Extrato de pontos · ${esc(o.nome)}`, `<p style="margin-top:0">Saldo: <b>${e.saldo}</b> pontos</p><ul class="list">${e.itens.map(a => `<li><div class="t"><div>${esc(a.desc)}</div><div>${fd(a.data)}</div></div><b style="color:${a.pts > 0 ? "var(--ok)" : "var(--bad)"}">${a.pts > 0 ? "+" : ""}${a.pts}</b></li>`).join("") || '<li class="hint">Nenhum ponto ainda.</li>'}</ul>`);
    }), $$("[data-pz]", a).forEach(o => o.onclick = () => decidirSolic(S.data.solic.find(a => a.id === o.dataset.pz), () => vPontos(a)));
}

{
    const a = aplicarSolic;
    aplicarSolic = function(o) {
        if (o && "premio" === o.tipo) {
            try {
                const a = S.data.config, e = ptsCfg(a).premios.map(a => a.id === (o.dados || {}).premioId && null != a.estoque && "" !== a.estoque ? {
                    ...a,
                    estoque: Math.max(0, +a.estoque - 1)
                } : a);
                a.pontos = {
                    ...a.pontos || {},
                    premios: e
                }, save("config");
            } catch (a) {
                self.__eng && __eng(a);
            }
            return "Resgate aprovado. Combine a entrega do prêmio com a pessoa.";
        }
        return a.apply(this, arguments);
    };
}

{
    const a = resumoSolic;
    resumoSolic = function(o) {
        return o && "premio" === o.tipo ? `${(o.dados || {}).nome || "Prêmio"} · ${(o.dados || {}).pontos || 0} pontos` : a.apply(this, arguments);
    };
}

if ("function" == typeof resumoConsulta) {
    const a = resumoConsulta;
    resumoConsulta = function(o) {
        const e = a.apply(this, arguments);
        try {
            const a = S.data.holerites.filter(a => a.colabId === o.id).sort((a, o) => o.comp.localeCompare(a.comp))[0];
            if (!a) return e;
            const t = S.data.folhas.find(o => !o.tipo && o.comp === a.comp), s = t && t.itens.find(a => a.colabId === o.id);
            if (!s) return e;
            const n = folhaItem(s), i = linhasHolerite(s, n), l = S.data.config.empresa || {};
            e.holPdf = JSON.stringify({
                comp: a.comp,
                mes: mesNome(a.comp),
                empresa: l.nome || S.tenant.nome || "",
                cnpj: l.cnpj || "",
                nome: o.nome,
                cargo: o.cargo || "",
                admissao: o.admissao || "",
                linhas: i.slice(0, 30).map(a => [ a[0], a[1], a[2], a[3], a[4] ]),
                prov: r2(i.reduce((a, o) => a + o[3], 0)),
                desc: r2(i.reduce((a, o) => a + o[4], 0)),
                liq: n.liq,
                base: n.base,
                fgts: n.fgts,
                pagoEm: a.pagoEm || ""
            });
        } catch (a) {
            console.warn(a);
        }
        return e;
    };
}

const PTS_PADRAO = {
    semana: 20,
    mes: 30,
    elogio: 10
};

function ptsCfg(a) {
    const o = a && a.pontos || {};
    return {
        ativo: !0 === o.ativo,
        regras: {
            ...PTS_PADRAO,
            ...o.regras || {}
        },
        premios: Array.isArray(o.premios) ? o.premios : [],
        bonus: Array.isArray(o.bonus) ? o.bonus : []
    };
}

function ptsExtrato(a, o, e) {
    const t = ptsCfg(e), s = t.regras, n = [], i = a.id, l = new Date;
    l.setHours(12, 0, 0, 0);
    const c = a => {
        const o = new Date(a);
        return `${o.getFullYear()}-${String(o.getMonth() + 1).padStart(2, "0")}-${String(o.getDate()).padStart(2, "0")}`;
    }, r = (a, o) => {
        const e = new Date(a);
        return e.setDate(e.getDate() + o), e;
    }, d = a => {
        const [o, e] = String(a || "0:0").split(":").map(Number);
        return 60 * o + (e || 0);
    }, p = (o.ponto || []).filter(a => a.colabId === i), m = new Map(p.map(a => [ a.data, (a.marc || []).filter(Boolean).slice().sort() ])), u = p.reduce((a, o) => !a || o.data < a ? o.data : a, ""), g = a.admissao || "", v = a => (o.ferias || []).some(o => o.colabId === i && o.inicio <= a && c(r(new Date(o.inicio + "T12:00:00"), (+o.dias || 1) - 1)) >= a) || (o.ocorr || []).some(o => o.colabId === i && (o.inicio || o.data) <= a && c(r(new Date((o.inicio || o.data) + "T12:00:00"), Math.max(1, +o.dias || 1) - 1)) >= a), b = o => {
        try {
            return turnoDia(a, o, e);
        } catch (a) {
            return null;
        }
    };
    if (u) {
        const a = r(l, -(l.getDay() + 6) % 7);
        for (let o = 1; o <= 12; o++) {
            const e = r(a, -7 * o), t = c(e);
            if (t < u || g && t < g) continue;
            let i = 0, l = 0;
            for (let a = 0; a < 7; a++) {
                const o = r(e, a), t = c(o), s = b(o);
                if (!s || !s.ent || v(t)) continue;
                i++;
                const n = m.get(t) || [];
                n.length && d(n[0]) - d(s.ent) <= 5 && l++;
            }
            i && l === i && n.push({
                data: c(r(e, 6)),
                desc: `Semana de ${c(e).split("-").reverse().slice(0, 2).join("/")} 100% no horário`,
                pts: +s.semana || 0
            });
        }
        for (let a = 1; a <= 6; a++) {
            const o = new Date(l.getFullYear(), l.getMonth() - a, 1, 12), e = new Date(l.getFullYear(), l.getMonth() - a + 1, 0, 12), t = c(o);
            if (t < u.slice(0, 8) + "01" || g && t < g) continue;
            let i = !1, d = 0;
            for (let a = new Date(o); a <= e; a = r(a, 1)) {
                const o = c(a), e = b(a);
                if (e && e.ent && !v(o) && (d++, !(m.get(o) || []).length)) {
                    i = !0;
                    break;
                }
            }
            d && !i && n.push({
                data: c(e),
                desc: `${o.toLocaleDateString("pt-BR", {
                    month: "long",
                    year: "numeric"
                })} sem nenhuma falta`,
                pts: +s.mes || 0
            });
        }
    }
    (o.elogios || []).filter(a => a.para === i && !a.oculto).forEach(a => n.push({
        data: String(a.em || "").slice(0, 10),
        desc: `Elogio de ${a.deNome || "um colega"}`,
        pts: +s.elogio || 0
    })), t.bonus.filter(a => a.colabId === i).forEach(a => n.push({
        data: String(a.em || "").slice(0, 10),
        desc: a.motivo || "Bônus do RH",
        pts: +a.pts || 0
    })), (o.solic || []).filter(a => a.colabId === i && "premio" === a.tipo && ![ "recusada", "recusado", "cancelada" ].includes(a.status)).forEach(a => n.push({
        data: String(a.criadoEm || "").slice(0, 10),
        desc: `Resgate: ${a.dados && a.dados.nome || "prêmio"}${"pendente" === a.status ? " (aguardando o RH)" : ""}`,
        pts: -(+(a.dados && a.dados.pontos) || 0)
    })), n.sort((a, o) => o.data.localeCompare(a.data));
    const h = n.reduce((a, o) => a + o.pts, 0), f = n.filter(a => a.pts > 0).reduce((a, o) => a + o.pts, 0);
    return {
        itens: n.filter(a => a.pts),
        saldo: h,
        ganhos: f
    };
}

const PTS_PREMIOS_EX = [ {
    id: "p1",
    nome: "Meio período de folga",
    pontos: 300
}, {
    id: "p2",
    nome: "Vale-presente de R$ 50",
    pontos: 200
}, {
    id: "p3",
    nome: "Almoço por conta da empresa",
    pontos: 120
} ];
