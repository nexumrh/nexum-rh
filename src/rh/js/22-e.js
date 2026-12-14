!function() {
    const e = document.createElement("style");
    e.textContent = ".hs37 svg{width:100%;height:150px;display:block}.hs37 .lg{display:flex;gap:14px;font-size:12px;color:var(--mut);margin:4px 0 6px}.hs37 .lg i{display:inline-block;width:14px;height:3px;margin-right:5px;vertical-align:3px;background:#1F5FE8}.hs37 .lg i.p{background:none;border-top:2px dashed #D97706}\n.b37{display:flex;flex-direction:column;gap:6px}.b37 div{display:grid;grid-template-columns:120px 1fr 90px;gap:8px;align-items:center;font-size:13px}.b37 i{display:block;height:10px;border-radius:5px;background:#1F5FE8;min-width:2px}.b37 i.bad{background:#DC2626}.b37 b{text-align:right}\n.en37{margin-top:8px;display:flex;flex-direction:column;gap:5px}.en37 .op{display:grid;grid-template-columns:1fr 46px;gap:8px;align-items:center;font-size:13px}.en37 .op span{position:relative;display:block;padding:6px 10px;border-radius:8px;background:var(--line);overflow:hidden}.en37 .op span i{position:absolute;inset:0 auto 0 0;background:rgba(31,95,232,.18)}.en37 .op span em{position:relative;font-style:normal}", 
    document.head.appendChild(e);
}();

const r37pct = e => (Math.round(1e3 * e) / 10).toString().replace(".", ",") + "%";

function hs37Serie(e) {
    const a = (e.historico || []).filter(e => "salario" === e.tipo && e.data).sort((e, a) => e.data.localeCompare(a.data)), t = [], o = a.length ? num(a[0].de) : num(e.salario);
    return e.admissao && o && t.push({
        d: e.admissao,
        v: o,
        m: "Admissão"
    }), a.forEach(e => t.push({
        d: e.data,
        v: num(e.para),
        m: e.motivo || "Reajuste",
        de: num(e.de)
    })), !t.length && num(e.salario) && t.push({
        d: iso(hoje()),
        v: num(e.salario),
        m: "Atual"
    }), t.filter(e => e.v > 0);
}

function hs37Svg(e, a) {
    const t = 20, o = iso(hoje()), i = pd(e[0].d).getTime(), n = Math.max(pd(o).getTime(), i + 864e5), s = [ ...e.map(e => e.v), a || 0 ].filter(Boolean), l = .92 * Math.min(...s), r = 1.05 * Math.max(...s), d = e => t + (pd(e).getTime() - i) / (n - i) * 300, c = e => 132 - (e - l) / (r - l || 1) * 116;
    let p = "";
    return e.forEach((e, a) => {
        p += a ? ` H${d(e.d).toFixed(1)} V${c(e.v).toFixed(1)}` : `M${d(e.d).toFixed(1)} ${c(e.v).toFixed(1)}`;
    }), p += ` H${d(o).toFixed(1)}`, `<svg viewBox="0 0 340 150" role="img" aria-label="Evolução do salário"><path d="${p}" fill="none" stroke="#1F5FE8" stroke-width="2.5"/>${a ? `<line x1="20" x2="320" y1="${c(a)}" y2="${c(a)}" stroke="#D97706" stroke-width="1.5" stroke-dasharray="5 4"/>` : ""}\n    ${e.map(e => `<circle cx="${d(e.d)}" cy="${c(e.v)}" r="3.5" fill="#1F5FE8"/><text x="${d(e.d)}" y="${c(e.v) - 7}" font-size="12" font-weight="600" text-anchor="${d(e.d) > 270 ? "end" : "start"}" fill="currentColor">${brl(e.v).replace("R$", "").trim()}</text>`).join("")}\n    <text x="20" y="147" font-size="11" fill="currentColor" opacity=".6">${fd(e[0].d)}</text><text x="320" y="147" font-size="11" fill="currentColor" opacity=".6" text-anchor="end">hoje</text></svg>`;
}

{
    const e = verColab;
    verColab = function(a) {
        const t = e.apply(this, arguments);
        try {
            if (can("gestor")) return t;
            const e = colabById(a), o = document.querySelector(".modal .res");
            if (!e || !o || document.getElementById("hs37")) return t;
            const i = hs37Serie(e);
            if (!i.length) return t;
            const n = (() => {
                try {
                    return pisoDe(e) || 0;
                } catch (e) {
                    return 0;
                }
            })(), s = i.filter(e => "Admissão" !== e.m).pop(), l = s ? Math.floor(diffD(pd(s.d), hoje()) / 30) : null, r = i.length > 1 ? i[i.length - 1].v / i[0].v - 1 : 0;
            o.insertAdjacentHTML("afterend", `<section class="hs37" id="hs37" style="margin-top:14px"><h3 style="font-size:15px;margin:0 0 4px">Histórico salarial</h3><div class="lg"><span><i></i>Salário</span>${n ? `<span><i class="p"></i>Piso da convenção (${brl(n)})</span>` : ""}</div>${hs37Svg(i, n)}\n    <p class="hint" style="margin:4px 0 0">${i.length > 1 ? `Cresceu ${r37pct(r)} desde a admissão · ` : ""}${s ? "último reajuste há " + (l < 1 ? "menos de 1 mês" : l + (1 === l ? " mês" : " meses")) : "sem reajuste registrado"}${n && num(e.salario) < n ? ' · <b style="color:var(--bad)">abaixo do piso</b>' : ""}${null != l && l >= 12 ? ' · <b style="color:#D97706">mais de 1 ano sem reajuste</b>' : ""}</p>\n    ${i.length > 1 ? `<ul class="list" style="margin-top:6px">${i.slice(1).reverse().map(e => `<li><div class="t"><div>${brl(e.de)} → <b>${brl(e.v)}</b> <span class="hint">(${e.de ? (e.v >= e.de ? "+" : "") + r37pct(e.v / e.de - 1) : ""})</span></div><div>${fd(e.d)} · ${esc(e.m)}</div></div></li>`).join("")}</ul>` : ""}</section>`);
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

function bq37() {
    const e = iso(addD(hoje(), -14)), a = e => ((S.data.config.lojas || []).find(a => a.id === e) || {}).nome || "Sem loja", t = {
        loja: {},
        ap: {},
        hr: {}
    }, o = (e, a, o) => {
        const i = t[e][a] = t[e][a] || {
            n: 0,
            ok: 0
        };
        i.n++, o && i.ok++;
    };
    return S.data.ponto.filter(a => a.data >= e).forEach(e => {
        const t = colabById(e.colabId) || {};
        Object.entries(e.ev || {}).forEach(([e, i]) => {
            if (!i || !i.bio) return;
            const n = "ok" === i.bio.status, s = String(i.aparelho || "Aparelho sem nome").slice(0, 40), l = i.cerca && i.cerca.loja || a(t.loja), r = +e.slice(0, 2), d = r < 12 ? "Manhã (até 12h)" : r < 18 ? "Tarde (12h às 18h)" : "Noite (depois das 18h)";
            o("loja", l, n), o("ap", s, n), o("hr", d, n);
        });
    }), (S.data.bioFalhas || []).filter(a => (a.em || "").slice(0, 10) >= e).forEach(e => {
        const t = colabById(e.colabId) || {}, i = +((e.em || "T12").split("T")[1] || "12").slice(0, 2) - 3;
        o("loja", e.loja ? a(e.loja) : a(t.loja), !1), e.aparelho && o("ap", String(e.aparelho).slice(0, 40), !1), 
        o("hr", (i + 24) % 24 < 12 ? "Manhã (até 12h)" : (i + 24) % 24 < 18 ? "Tarde (12h às 18h)" : "Noite (depois das 18h)", !1);
    }), t;
}

function bq37Tab(e, a) {
    const t = Object.entries(e).filter(([, e]) => e.n >= 3).map(([e, a]) => ({
        k: e,
        ...a,
        t: a.ok / a.n
    })).sort((e, a) => e.t - a.t);
    return t.length ? `<h3 style="font-size:14px;margin:12px 0 6px">${a}</h3><div class="b37">${t.slice(0, 6).map(e => `<div><span>${esc(e.k)}</span><i class="${e.t < .75 ? "bad" : ""}" style="width:${Math.round(100 * e.t)}%"></i><b>${r37pct(e.t)}</b></div>`).join("")}</div>` : "";
}

{
    const e = vBio;
    vBio = function(a) {
        const t = e.apply(this, arguments);
        try {
            if (a.querySelector("#bq37")) return t;
            const e = bq37(), o = Object.values(e.loja).reduce((e, a) => ({
                n: e.n + a.n,
                ok: e.ok + a.ok
            }), {
                n: 0,
                ok: 0
            });
            if (o.n < 5) return t;
            const i = [ ...Object.entries(e.ap).filter(([, e]) => e.n >= 3 && e.ok / e.n < .75).map(([e]) => `O celular "${e}" confirma pouco: peça para limpar a câmera, bater o ponto de frente para a luz ou trocar de aparelho.`), ...Object.entries(e.loja).filter(([, e]) => e.n >= 5 && e.ok / e.n < .75).map(([e]) => `Na ${e} o reconhecimento falha mais: confira a luz do local e a posição do totem (rosto de frente, sem janela atrás).`), ...Object.entries(e.hr).filter(([, e]) => e.n >= 5 && e.ok / e.n < .7).map(([e]) => `${e}: mais falhas nesse horário, normalmente por pouca luz.`) ], n = document.createElement("section");
            n.className = "panel", n.id = "bq37", n.innerHTML = `<h2 style="margin:0 0 4px">Qualidade do reconhecimento</h2><p class="hint" style="margin:0">Últimos 14 dias · ${r37pct(o.ok / o.n)} das ${o.n} tentativas com rosto confirmadas de primeira. A barra mostra o quanto confirma em cada lugar.</p>${bq37Tab(e.loja, "Por loja")}${bq37Tab(e.ap, "Por aparelho (piores primeiro)")}${bq37Tab(e.hr, "Por horário")}\n    ${i.length ? `<div class="note" style="margin-top:12px"><b>O que fazer:</b><ul style="margin:6px 0 0;padding-left:18px">${i.slice(0, 5).map(e => `<li>${esc(e)}</li>`).join("")}</ul></div>` : '<p class="hint" style="margin:10px 0 0">Nenhum lugar com problema: o reconhecimento está confirmando bem.</p>'}`, 
            a.appendChild(n);
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

function at37Padrao() {
    const e = iso(addD(hoje(), -90)), a = [];
    return ativos().forEach(t => {
        const o = S.data.ocorr.filter(a => a.colabId === t.id && "atestado" === a.tipo && a.data >= e);
        if (o.length < 2) return;
        const i = o.reduce((e, a) => e + (num(a.dias) || 1), 0), n = o.filter(e => [ 1, 5 ].includes(pd(e.data).getDay())).length, s = o.filter(e => {
            const a = pd(e.data), o = addD(a, -1), i = addD(a, num(e.dias) || 1);
            return !turnoDia(t, o, S.data.config) || !turnoDia(t, i, S.data.config);
        }).length, l = [];
        o.length >= 3 && l.push(`${o.length} atestados em 90 dias`), o.length >= 2 && n / o.length >= .6 && l.push(`${n} de ${o.length} numa segunda ou sexta`), 
        o.length >= 2 && s / o.length >= .6 && l.push(`${s} de ${o.length} colados em folga ou feriado`), 
        i >= 10 && l.push(`${i} dias afastado no período`), l.length && a.push({
            c: t,
            l: o,
            dias: i,
            sinais: l
        });
    }), a.sort((e, a) => a.sinais.length - e.sinais.length || a.l.length - e.l.length);
}

{
    const e = vOcorr;
    vOcorr = function(a, t, o) {
        const i = e.apply(this, arguments);
        try {
            if (!o || "atestado" !== o.tipo || a.querySelector("#ap37")) return i;
            const e = at37Padrao();
            if (!e.length) return i;
            a.insertAdjacentHTML("afterbegin", `<section class="panel" id="ap37" style="border-left:4px solid #D97706"><h2 style="margin:0 0 4px">Vale uma conversa</h2><p class="hint" style="margin:0 0 8px">Padrões nos últimos 90 dias. Não é acusação: a conversa serve para entender se há um problema de saúde, de escala ou de clima, e oferecer ajuda.</p>\n    <ul class="list">${e.slice(0, 8).map(e => `<li><div class="t"><div><b>${esc(e.c.nome)}</b> · ${esc(e.c.cargo || "")}</div><div>${esc(e.sinais.join(" · "))}</div></div></li>`).join("")}</ul></section>`);
        } catch (e) {
            console.warn(e);
        }
        return i;
    };
}

const bh37Lim = e => num(e.bhLimiteH) || num((S.data.config.bancoHoras || {}).limiteH) || 0;

function bh37Lista() {
    return ativos().filter(e => "pj" !== e.tipo).map(e => {
        const a = bh37Lim(e);
        if (!a) return null;
        let t = 0;
        try {
            t = extratoBH(e.id, S.data.ponto, S.data.bh, e, S.data.config).saldo / 60;
        } catch (e) {
            return null;
        }
        return {
            c: e,
            L: a,
            s: t,
            p: t / a
        };
    }).filter(e => e && e.p >= .8).sort((e, a) => a.p - e.p);
}

{
    const e = painelAcoesBH;
    painelAcoesBH = function(a) {
        const t = e.apply(this, arguments);
        try {
            if (a.querySelector("#bh37")) return t;
            const e = S.data.config.bancoHoras || {}, o = num(e.limiteH), i = bh37Lista(), n = podeEditar(), s = document.createElement("section");
            s.className = "panel", s.id = "bh37", s.style.borderLeft = i.some(e => e.p >= 1) ? "4px solid var(--bad)" : "", 
            s.innerHTML = `<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Limite do banco de horas</h2><p class="hint" style="margin:0">${o ? `Ninguém deve passar de <b>${o} horas</b> positivas. O RH e os gerentes são avisados no celular quando alguém chega a 80% do limite.` : "Defina o máximo de horas que alguém pode acumular. O RH e os gerentes são avisados antes de estourar."}</p></div>\n    ${n ? `<label class="row hint" style="gap:6px">Limite <input class="inp" type="number" min="0" max="200" id="bh37-l" value="${o || ""}" placeholder="horas" style="width:90px"></label><button class="btn sec sm" id="bh37-s">Salvar</button>` : ""}</div>\n    ${i.length ? `<ul class="list" style="margin-top:10px">${i.map(e => `<li><div class="t"><div><b>${esc(e.c.nome)}</b> ${e.p >= 1 ? '<span class="pill bad">Acima do limite</span>' : '<span class="pill warn">Perto do limite</span>'}</div><div>${hmS(Math.round(60 * e.s))} de ${e.L} h (${r37pct(e.p)})${num(e.c.bhLimiteH) ? " · limite próprio" : ""} · dê folga ou pague as horas</div></div>${n ? `<button class="btn ghost sm" data-bh37="${e.c.id}">Limite próprio</button>` : ""}</li>`).join("")}</ul>` : o ? '<p class="hint" style="margin:10px 0 0">Ninguém perto do limite.</p>' : ""}`, 
            a.insertBefore(s, a.firstChild);
            const l = $("#bh37-s", s);
            l && (l.onclick = () => {
                S.data.config.bancoHoras = {
                    ...S.data.config.bancoHoras || {},
                    limiteH: Math.max(0, num($("#bh37-l", s).value))
                }, save("config"), audit(`Definiu limite do banco de horas: ${num($("#bh37-l", s).value)} h`), 
                toast("Limite salvo."), go(S.view);
            }), $$("[data-bh37]", s).forEach(e => e.onclick = () => {
                const a = colabById(e.dataset.bh37);
                modal(`Limite próprio · ${esc(a.nome)}`, `<div class="fld"><label for="bh37-p">Limite de horas (vazio = usar o geral)</label><input class="inp" type="number" min="0" id="bh37-p" value="${num(a.bhLimiteH) || ""}"></div>`, {
                    size: "sm",
                    foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="bh37-ok">Salvar</button>',
                    onMount: e => $("#bh37-ok", e).onclick = () => {
                        a.bhLimiteH = num($("#bh37-p", e).value) || null, save("colab"), closeModal(), go(S.view);
                    }
                });
            });
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

function ab37Custo(e) {
    const [a, t] = e.split("-").map(Number), o = new Date(a, t, 0).getDate(), i = inicioControle(), n = e => ((S.data.config.lojas || []).find(a => a.id === e) || {}).nome || "Sem loja", s = [ 0, 0, 0, 0, 0, 0, 0 ], l = {};
    let r = 0, d = 0, c = 0, p = 0;
    return ativos().filter(e => "pj" !== e.tipo).forEach(e => {
        const m = num(e.salario) / 30, u = num(e.salario) / divisorColab(e, iso(new Date(a, t, 0)));
        let f = 0;
        for (let h = 1; h <= o; h++) {
            const o = new Date(a, t - 1, h), b = iso(o);
            if (o >= hoje() || pd(e.admissao) > o || b < i || !ESC_DIA(o, e)) continue;
            const g = emFolga(e, b), v = regDia(e.id, b);
            let $ = 0;
            if ("Férias" !== g) {
                if (g) f++, f <= 15 && /atest/i.test(String(g)) && ($ = m, c += $); else if (v && v.marc.length) {
                    const a = atrasoMin(e, b, v.marc.slice().sort());
                    a > 0 && ($ = a / 60 * u, p += $);
                } else $ = m, d += $;
                if ($) {
                    r += $, s[o.getDay()] += $;
                    const a = n(e.loja);
                    l[a] = (l[a] || 0) + $;
                }
            }
        }
    }), {
        total: r,
        tf: d,
        ta: c,
        tr: p,
        dSem: s,
        loja: l
    };
}

setTimeout(function e() {
    try {
        if (!(S.tenant && S.user && R_RH.includes(S.user.role) && FB_ON)) return;
        const e = `nexum:${S.tenant.id}:bh37`, a = iso(hoje());
        if (localStorage.getItem(e) === a) return;
        const t = bh37Lista();
        if (localStorage.setItem(e, a), !t.length) return;
        pushEnviar({
            rh: !0,
            papeis: [ "admin", "rh", "gestor" ]
        }, "Banco de horas perto do limite", `${t.slice(0, 3).map(e => `${e.c.nome.split(" ")[0]} (${Math.round(e.s)} de ${e.L} h)`).join(", ")}${t.length > 3 ? " e mais " + (t.length - 3) : ""}. Dê folga ou pague as horas.`, "", "bh37");
    } catch (e) {
        self.__eng && __eng(e);
    }
}, 9e3);

{
    const e = vAbs;
    vAbs = function(a, t) {
        const o = e.apply(this, arguments);
        try {
            if (a.querySelector("#ab37")) return o;
            const e = ab37Custo(S.absComp || iso(hoje()).slice(0, 7));
            if (!e.total) return o;
            const t = Math.max(...e.dSem, 1), i = Math.max(...Object.values(e.loja), 1), n = [ "Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado" ];
            a.insertAdjacentHTML("afterbegin", `<section class="panel" id="ab37"><div class="row" style="gap:16px;flex-wrap:wrap;align-items:flex-end"><div style="flex:1;min-width:200px"><span class="hint">Quanto as ausências custaram neste mês</span><div style="font-size:30px;font-weight:800">${brl(e.total)}</div><span class="hint">Faltas ${brl(e.tf)} · atestados (até o 15º dia, pago pela empresa) ${brl(e.ta)} · atrasos ${brl(e.tr)}</span></div></div>\n    <div class="cols" style="margin-top:12px"><div><h3 style="font-size:14px;margin:0 0 6px">Por dia da semana</h3><div class="b37">${n.map((a, o) => e.dSem[o] ? `<div><span>${a}</span><i class="${e.dSem[o] === t ? "bad" : ""}" style="width:${Math.round(e.dSem[o] / t * 100)}%"></i><b>${brl(e.dSem[o])}</b></div>` : "").join("")}</div></div>\n      <div><h3 style="font-size:14px;margin:0 0 6px">Por loja</h3><div class="b37">${Object.entries(e.loja).sort((e, a) => a[1] - e[1]).map(([e, a]) => `<div><span>${esc(e)}</span><i style="width:${Math.round(a / i * 100)}%"></i><b>${brl(a)}</b></div>`).join("")}</div></div></div>\n    <p class="hint" style="margin:10px 0 0">Conta: salário ÷ 30 por dia de falta ou atestado e salário ÷ divisor da escala por hora de atraso (220 com 44 horas, 210 com 42 e 200 com 40). É o valor pago sem trabalho, sem contar encargos nem quem cobriu.</p></section>`);
        } catch (e) {
            console.warn(e);
        }
        return o;
    };
}

function fe37Conflitos(e = 180, a) {
    const t = [];
    return (S.data.config.lojas || []).filter(e => num(e.minimo) > 0).forEach(o => {
        let i = null;
        for (let n = 0; n < e; n++) {
            const e = addD(hoje(), n), s = iso(e);
            if (!diasLoja(o).includes(e.getDay())) continue;
            let l = escaladosDia(o.id, e);
            a && a.loja === (o.id || "") && s >= a.ini && s <= a.fim && (l = l.filter(e => e.id !== a.colabId));
            const r = S.data.ferias.filter(e => e.inicio <= s && iso(addD(pd(e.inicio), e.dias - 1)) >= s).map(e => colabById(e.colabId)).filter(e => e && (e.loja || "") === (o.id || "")), d = a && a.loja === (o.id || "") && s >= a.ini && s <= a.fim;
            l.length < num(o.minimo) && (r.length || d) && (i && diffD(pd(i.fim), e) <= 2 ? (i.fim = s, 
            i.n = Math.min(i.n, l.length)) : (i = {
                l: o,
                ini: s,
                fim: s,
                n: l.length,
                quem: [ ...new Set([ ...r.map(e => e.nome.split(" ")[0]), ...d ? [ (colabById(a.colabId) || {}).nome || "" ].map(e => e.split(" ")[0]) : [] ]) ]
            }, t.push(i)));
        }
    }), t;
}

{
    const e = vPlanFer;
    vPlanFer = function(a) {
        const t = e.apply(this, arguments);
        try {
            if (a.querySelector("#fe37")) return t;
            const e = fe37Conflitos();
            if (!(S.data.config.lojas || []).some(e => num(e.minimo) > 0)) return a.insertAdjacentHTML("afterbegin", '<div class="note" id="fe37" style="margin-bottom:12px">Cadastre o mínimo de pessoas por dia em <b>Minha loja</b> para o sistema avisar quando as férias deixarem a loja descoberta.</div>'), 
            t;
            a.insertAdjacentHTML("afterbegin", `<section class="panel" id="fe37" style="${e.length ? "border-left:4px solid var(--bad)" : ""}"><h2 style="margin:0 0 4px">Férias x mínimo da loja (próximos 6 meses)</h2>${e.length ? `<ul class="list">${e.map(e => `<li><div class="t"><div><b>${esc(e.l.nome)}</b> · ${fd(e.ini)}${e.fim !== e.ini ? " a " + fd(e.fim) : ""}</div><div>Chega a ficar com ${e.n} pessoa(s), o mínimo é ${num(e.l.minimo)} · de férias: ${esc(e.quem.join(", "))}</div></div></li>`).join("")}</ul>` : '<p class="hint" style="margin:0">Nenhuma férias programada deixa uma loja abaixo do mínimo.</p>'}</section>`);
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

{
    const e = formFerias;
    formFerias = function(a) {
        const t = e.apply(this, arguments);
        try {
            const e = document.getElementById("fe-d"), a = e && e.closest(".modal");
            if (!e || !a) return t;
            const o = e.closest(".grid") || e.closest(".fld") || e, i = () => {
                const e = ($("#fe-c", a) || {}).value, t = ($("#fe-i", a) || {}).value, i = num(($("#fe-d", a) || {}).value), n = colabById(e);
                let s = $("#fe37w", a);
                if (s || (o.insertAdjacentHTML("afterend", '<div id="fe37w"></div>'), s = $("#fe37w", a)), 
                !n || !t || !i) return void (s.innerHTML = "");
                const l = fe37Conflitos(400, {
                    colabId: n.id,
                    loja: n.loja || "",
                    ini: t,
                    fim: iso(addD(pd(t), i - 1))
                }).filter(e => e.quem.includes(n.nome.split(" ")[0]) && e.ini <= iso(addD(pd(t), i - 1)) && e.fim >= t);
                s.innerHTML = l.length ? `<div class="note" style="border-color:var(--bad);margin-top:8px"><b>Atenção:</b> com estas férias, ${l.map(e => `a ${esc(e.l.nome)} chega a ficar com ${e.n} pessoa(s) (mínimo ${num(e.l.minimo)}) de ${fd(e.ini)}${e.fim !== e.ini ? " a " + fd(e.fim) : ""}`).join("; ")}. Dá para programar mesmo assim, mas combine a cobertura.</div>` : "";
            };
            [ "#fe-c", "#fe-i", "#fe-d" ].forEach(e => {
                const t = $(e, a);
                t && (t.addEventListener("change", i), t.addEventListener("input", i));
            }), i();
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

function de37Pend(e) {
    const a = S.data.desempenho || [];
    return ativos().filter(t => "pj" !== t.tipo && !a.some(a => a.colabId === t.id && a.ciclo === e));
}

function de37Lembrar(e, a) {
    const t = de37Pend(e), o = (S.data.config.desPrazo || {})[e] || "";
    return t.length ? (pushEnviar({
        rh: !0,
        papeis: [ "admin", "rh", "gestor" ]
    }, "Avaliações de desempenho pendentes", `Faltam ${t.length} avaliação(ões) de ${desRot(e)}${o ? `. Prazo: ${fd(o)}` : ""}. ${[ ...new Set(t.map(e => ((S.data.config.lojas || []).find(a => a.id === e.loja) || {}).nome).filter(Boolean)) ].slice(0, 3).join(", ")}`.trim(), "", "des37"), 
    S.data.config.desLembrado = {
        ...S.data.config.desLembrado || {},
        [e]: (new Date).toISOString()
    }, save("config"), a || toast(`Lembrete enviado aos gerentes e ao RH: faltam ${t.length}.`), 
    t.length) : a ? 0 : toast("Todas as avaliações deste ciclo já foram feitas.");
}

{
    const e = vDesempenho;
    vDesempenho = function(a) {
        const t = e.apply(this, arguments);
        try {
            if (a.querySelector("#de37")) return t;
            const e = S.desCiclo || desCiclo(), o = (S.data.config.desPrazo || {})[e] || "", i = de37Pend(e), n = podeEditar(), s = (S.data.config.desLembrado || {})[e], l = {};
            i.forEach(e => {
                const a = ((S.data.config.lojas || []).find(a => a.id === e.loja) || {}).nome || "Sem loja";
                (l[a] = l[a] || []).push(e.nome.split(" ")[0]);
            });
            const r = o ? diffD(hoje(), pd(o)) : null, d = document.createElement("section");
            d.className = "panel", d.id = "de37", i.length && null != r && r <= 7 && (d.style.borderLeft = "4px solid " + (r < 0 ? "var(--bad)" : "#D97706")), 
            d.innerHTML = `<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Prazo e lembretes</h2><p class="hint" style="margin:0">${o ? `Prazo de ${desRot(e)}: <b>${fd(o)}</b>${null != r ? r < 0 ? ` · <b style="color:var(--bad)">atrasado há ${-r} dia(s)</b>` : ` · faltam ${r} dia(s)` : ""}.` : "Defina o prazo deste ciclo."} Nos últimos 7 dias antes do prazo, os gerentes recebem um lembrete por dia no celular.${s ? ` Último lembrete: ${new Date(s).toLocaleDateString("pt-BR")}.` : ""}</p></div>\n    ${n ? `<input class="inp" type="date" id="de37-p" value="${o}" style="width:auto" aria-label="Prazo do ciclo"><button class="btn sec sm" id="de37-s">Salvar prazo</button><button class="btn sm" id="de37-l" ${i.length ? "" : "disabled"}>Lembrar avaliadores agora</button>` : ""}</div>\n    ${i.length ? `<div class="hint" style="margin-top:10px">${Object.entries(l).map(([e, a]) => `<b>${esc(e)}</b>: ${esc(a.join(", "))}`).join(" · ")}</div>` : ""}`, 
            a.insertBefore(d, a.firstChild);
            const c = $("#de37-s", d);
            c && (c.onclick = () => {
                S.data.config.desPrazo = {
                    ...S.data.config.desPrazo || {},
                    [e]: $("#de37-p", d).value
                }, save("config"), toast("Prazo salvo."), vDesempenho(a);
            });
            const p = $("#de37-l", d);
            p && (p.onclick = () => {
                de37Lembrar(e), vDesempenho(a);
            });
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

function en37Html(e, a) {
    const t = e.enquete;
    if (!t) return "";
    const o = Object.values(t.votos || {}), i = o.length;
    return `<div class="en37"><b style="font-size:13.5px">📊 ${esc(t.pergunta)}</b>${t.opcoes.map((e, a) => {
        const t = o.filter(e => e === a).length, n = i ? t / i : 0;
        return `<div class="op"><span><i style="width:${Math.round(100 * n)}%"></i><em>${esc(e)}</em></span><b style="text-align:right">${t}</b></div>`;
    }).join("")}<span class="hint">${i} de ${a} responderam</span></div>`;
}

setTimeout(() => {
    try {
        if (!(S.tenant && S.user && R_RH.includes(S.user.role) && FB_ON)) return;
        const e = desCiclo(), a = (S.data.config.desPrazo || {})[e];
        if (!a) return;
        const t = diffD(hoje(), pd(a)), o = ((S.data.config.desLembrado || {})[e] || "").slice(0, 10);
        t >= 0 && t <= 7 && o !== iso(hoje()) && de37Lembrar(e, !0);
    } catch (e) {
        self.__eng && __eng(e);
    }
}, 11e3);

{
    const e = vPortal;
    vPortal = function(a, t, o) {
        const i = e.apply(this, arguments);
        try {
            if ("avisos" !== (t || S.portalAba)) return i;
            const e = ativos().filter(e => e.portal && e.portal.ativo).length;
            $$("[data-xa]", a).forEach(a => {
                const t = S.data.avisos.find(e => e.id === a.dataset.xa), o = a.closest("li");
                if (t && t.enquete && o && !o.querySelector(".en37")) {
                    (o.querySelector(".t") || o).insertAdjacentHTML("beforeend", en37Html(t, e));
                }
            });
            const o = $("#av-ok", a);
            if (o && !$("#en37-on", a)) {
                o.closest(".row").insertAdjacentHTML("beforebegin", '<label class="row hint" style="gap:6px;margin:6px 0"><input type="checkbox" id="en37-on"> Adicionar enquete (pergunta com opções)</label><div id="en37-f" hidden><div class="fld"><label for="en37-p">Pergunta</label><input class="inp" id="en37-p" maxlength="140" placeholder="Ex.: Qual dia prefere a confraternização?"></div><div class="fld"><label for="en37-o">Opções (uma por linha, de 2 a 6)</label><textarea class="inp" id="en37-o" style="min-height:90px" placeholder="Sexta à noite&#10;Sábado no almoço"></textarea></div></div>');
                const e = $("#en37-on", a), t = $("#en37-f", a), i = $("#av-t", a), n = $("#en37-p", a), s = $("#en37-o", a);
                e.onchange = () => {
                    t.hidden = !e.checked;
                }, o.addEventListener("click", () => {
                    if (!e.checked) return;
                    const a = i.value.trim(), t = s.value.split("\n").map(e => e.trim()).filter(Boolean).slice(0, 6), o = n.value.trim();
                    if (!a || !o || t.length < 2) return;
                    const l = S.data.avisos.filter(e => e.titulo === a).sort((e, a) => a.em.localeCompare(e.em))[0];
                    l && !l.enquete && (l.enquete = {
                        pergunta: o.slice(0, 140),
                        opcoes: t.map(e => e.slice(0, 60)),
                        votos: {}
                    }, save("avisos"), setTimeout(() => go(S.view), 50));
                }, !1);
            }
        } catch (e) {
            console.warn(e);
        }
        return i;
    };
}

const et37Prazo = () => num((S.data.config.etica || {}).prazoDias) || 30;

{
    const e = vEtica;
    vEtica = function(a) {
        const t = e.apply(this, arguments);
        try {
            if (!can("admin", "rh") || a.querySelector("#et37")) return t;
            const e = S.data.denuncias || [], o = et37Prazo(), i = e.filter(e => "concluida" !== e.status), n = i.filter(e => diffD(pd(String(e.em).slice(0, 10)), hoje()) > o);
            $$("[data-dn]", a).forEach(a => {
                const t = e.find(e => e.id === a.dataset.dn);
                if (!t || "concluida" === t.status) return;
                const i = diffD(pd(String(t.em).slice(0, 10)), hoje()), n = a.querySelector(".t > div");
                n && !n.querySelector(".et37p") && n.insertAdjacentHTML("beforeend", ` <span class="pill et37p ${i > o ? "bad" : i > o - 7 ? "warn" : ""}">${i > o ? `prazo vencido há ${i - o} dia(s)` : o - i + " dia(s) para responder"}</span>`);
            }), a.insertAdjacentHTML("afterbegin", `<section class="panel" id="et37"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><b>Prazo para concluir cada relato: ${o} dias</b><div class="hint">${i.length} em aberto${n.length ? ` · <b style="color:var(--bad)">${n.length} com prazo vencido</b>` : ""}</div></div>\n    ${podeEditar() ? `<label class="row hint" style="gap:6px">Prazo <input class="inp" type="number" min="5" max="120" id="et37-p" value="${o}" style="width:80px"> dias</label><button class="btn sec sm" id="et37-s">Salvar</button>` : ""}<button class="btn sm" id="et37-r">Relatório do ano</button></div></section>`);
            const s = $("#et37-s", a);
            s && (s.onclick = () => {
                S.data.config.etica = {
                    ...S.data.config.etica || {},
                    prazoDias: Math.max(5, num($("#et37-p", a).value) || 30)
                }, save("config"), toast("Prazo salvo."), vEtica(a);
            }), $("#et37-r", a).onclick = () => {
                const a = hoje().getFullYear(), t = e.filter(e => String(e.em).startsWith(String(a))), i = {}, n = {
                    recebida: 0,
                    "em análise": 0,
                    concluida: 0
                };
                t.forEach(e => {
                    i[CAT_DEN[e.categoria] || "Outros"] = (i[CAT_DEN[e.categoria] || "Outros"] || 0) + 1, 
                    n[e.status] = (n[e.status] || 0) + 1;
                });
                const s = t.filter(e => "concluida" === e.status && e.concluidaEm), l = s.length ? Math.round(s.reduce((e, a) => e + diffD(pd(String(a.em).slice(0, 10)), pd(String(a.concluidaEm).slice(0, 10))), 0) / s.length) : null, r = S.data.config.empresa || {};
                printDoc(`Canal de ética · relatório ${a}`, `<h2>Canal de ética · relatório de ${a}</h2><p>${esc(r.nome || S.tenant.nome || "")}${r.cnpj ? " · CNPJ " + esc(r.cnpj) : ""}</p><p>Relatos recebidos no ano: <b>${t.length}</b> · concluídos: <b>${n.concluida || 0}</b> · em análise: <b>${n["em análise"] || 0}</b> · novos: <b>${n.recebida || 0}</b>${null != l ? ` · tempo médio para concluir: <b>${l} dia(s)</b>` : ""} · prazo definido: <b>${o} dias</b>.</p>\n      <table style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:left;border-bottom:1px solid #999;padding:4px">Tipo de relato</th><th style="text-align:right;border-bottom:1px solid #999;padding:4px">Quantidade</th></tr></thead><tbody>${Object.entries(i).sort((e, a) => a[1] - e[1]).map(([e, a]) => `<tr><td style="padding:4px;border-bottom:1px solid #eee">${esc(e)}</td><td style="padding:4px;text-align:right;border-bottom:1px solid #eee">${a}</td></tr>`).join("") || '<tr><td colspan="2" style="padding:4px">Nenhum relato no ano.</td></tr>'}</tbody></table>\n      <p style="margin-top:16px;font-size:12px">O canal é anônimo: o sistema não guarda quem escreveu. Este relatório não contém o texto dos relatos nem dados que identifiquem pessoas. Emitido em ${(new Date).toLocaleDateString("pt-BR")}.</p>`);
            };
        } catch (e) {
            console.warn(e);
        }
        return t;
    };
}

const cf37 = () => {
    const e = S.data.config.comissaoFaixas || {};
    return {
        ativo: !!e.ativo,
        meta: num(e.meta),
        faixas: Array.isArray(e.faixas) && e.faixas.length ? e.faixas : [ {
            de: 0,
            perc: 1
        }, {
            de: 100,
            perc: 2
        } ],
        progressiva: !1 !== e.progressiva
    };
};

function cf37Valor(e, a) {
    const t = cf37();
    if (!a) return null;
    const o = t.faixas.slice().sort((e, a) => e.de - a.de);
    let i = 0;
    if (t.progressiva) o.forEach((t, n) => {
        const s = t.de / 100 * a, l = n + 1 < o.length ? o[n + 1].de / 100 * a : 1 / 0, r = Math.max(0, Math.min(e, l) - s);
        i += r * t.perc / 100;
    }); else {
        const t = e / a * 100, n = o.filter(e => t >= e.de).pop() || o[0];
        i = e * n.perc / 100;
    }
    return i;
}

const cf37Meta = e => num(e.metaVendas) || cf37().meta;

{
    const e = vComis;
    vComis = function(a, t) {
        const o = e.apply(this, arguments);
        try {
            if (a.querySelector("#cf37")) return o;
            const e = cf37(), t = podeEditar(), i = S.comisComp || iso(hoje()).slice(0, 7);
            S.data.folhas.find(e => !e.tipo && e.comp === i);
            e.ativo && $$("[data-cv]", a).forEach(t => {
                const o = colabById(t.dataset.cv), n = S.data.comissoes.find(e => e.colabId === o.id && e.comp === i), s = cf37Meta(o), l = a.querySelector(`[data-cp="${o.id}"]`);
                if (!s || !l) return;
                l.disabled = !0, l.title = "Calculado pela faixa de meta";
                const r = n ? num(n.vendas) : 0;
                l.insertAdjacentHTML("afterend", `<div class="hint" style="font-size:11.5px">meta ${brl(s)}${r ? ` · ${r37pct(r / s)}` : ""}</div>`), 
                t.addEventListener("change", () => setTimeout(() => {
                    const t = S.data.comissoes.find(e => e.colabId === o.id && e.comp === i);
                    if (!t || t.lancado) return;
                    const n = num(t.vendas), l = cf37Valor(n, s);
                    null != l && (t.perc = n ? Math.round(l / n * 100 * 1e4) / 1e4 : e.faixas[0].perc, 
                    Object.assign(t, calcComissao(t.vendas, t.perc, i)), save("comissoes"), vComis(a, i));
                }, 60));
            });
            const n = document.createElement("section");
            n.className = "panel", n.id = "cf37", n.innerHTML = `<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><b>Comissão por faixa de meta</b> ${e.ativo ? '<span class="pill ok">ligada</span>' : '<span class="pill">desligada</span>'}<div class="hint">${e.ativo ? `${e.faixas.slice().sort((e, a) => e.de - a.de).map((e, a, t) => `${e.perc}% ${a + 1 < t.length ? `de ${e.de}% a ${t[a + 1].de}% da meta` : `acima de ${e.de}% da meta`}`).join(" · ")} · ${e.progressiva ? "cada parte da venda na sua faixa" : "a venda toda na faixa atingida"}${e.meta ? ` · meta padrão ${brl(e.meta)}` : ""}` : "Ex.: 1% até a meta e 2% no que passar dela. O percentual de cada vendedor é calculado sozinho."}</div></div>${t ? '<button class="btn sec sm" id="cf37-e">Configurar</button>' : ""}</div>`, 
            a.insertBefore(n, a.firstChild);
            const s = $("#cf37-e", n);
            s && (s.onclick = () => modal("Comissão por faixa de meta", `<label class="row" style="gap:8px;margin-bottom:10px"><input type="checkbox" id="cf37-a" ${e.ativo ? "checked" : ""}> <b>Ligar a comissão por faixa</b></label>\n    <div class="grid"><div class="fld"><label for="cf37-m">Meta padrão de vendas no mês (R$)</label><input class="inp" type="number" min="0" id="cf37-m" value="${e.meta || ""}"><span class="hint">Quem tiver meta própria na ficha usa a dele.</span></div><div class="fld"><label for="cf37-t">Como calcular</label><select class="inp" id="cf37-t">${opts([ [ "1", "Cada parte da venda na sua faixa (progressiva)" ], [ "0", "A venda toda na faixa atingida" ] ], e.progressiva ? "1" : "0")}</select></div></div>\n    <div class="fld"><label for="cf37-f">Faixas: a partir de quantos % da meta, qual comissão (uma por linha)</label><textarea class="inp" id="cf37-f" style="min-height:90px">${e.faixas.slice().sort((e, a) => e.de - a.de).map(e => `${e.de}% = ${e.perc}%`).join("\n")}</textarea><span class="hint">Ex.: "0% = 1%" e "100% = 2%" (1% até a meta, 2% acima dela).</span></div>\n    <div class="fld"><span class="lbl">Meta própria por vendedor (opcional)</span><div style="display:grid;grid-template-columns:1fr 140px;gap:6px;max-height:200px;overflow:auto">${ativos().filter(e => /vend|consult|atend/i.test(e.cargo || "") || num(e.comissaoPerc) > 0).map(e => `<span>${esc(e.nome)}</span><input class="inp" type="number" min="0" data-cf37m="${e.id}" value="${num(e.metaVendas) || ""}" placeholder="padrão">`).join("")}</div></div>`, {
                size: "lg",
                foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cf37-ok">Salvar</button>',
                onMount: e => $("#cf37-ok", e).onclick = () => {
                    const t = $("#cf37-f", e).value.split("\n").map(e => e.match(/([\d.,]+)\s*%?\s*=\s*([\d.,]+)/)).filter(Boolean).map(e => ({
                        de: num(e[1].replace(",", ".")),
                        perc: num(e[2].replace(",", "."))
                    }));
                    if ($("#cf37-a", e).checked && (!t.length || !t.some(e => 0 === e.de))) return toast("Inclua uma faixa começando em 0%.", !0);
                    S.data.config.comissaoFaixas = {
                        ativo: $("#cf37-a", e).checked,
                        meta: num($("#cf37-m", e).value),
                        faixas: t,
                        progressiva: "1" === $("#cf37-t", e).value
                    }, $$("[data-cf37m]", e).forEach(e => {
                        const a = colabById(e.dataset.cf37m);
                        a && (a.metaVendas = num(e.value) || null);
                    }), S.data.config.comissaoFaixas.ativo && S.data.comissoes.filter(e => e.comp === i && !e.lancado).forEach(e => {
                        const a = colabById(e.colabId), t = a && cf37Meta(a), o = t ? cf37Valor(num(e.vendas), t) : null;
                        null != o && num(e.vendas) && (e.perc = Math.round(o / num(e.vendas) * 100 * 1e4) / 1e4, 
                        Object.assign(e, calcComissao(e.vendas, e.perc, i)));
                    }), save("config"), save("colab"), save("comissoes"), audit("Configurou comissão por faixa de meta"), 
                    closeModal(), vComis(a, i);
                }
            }));
        } catch (e) {
            console.warn(e);
        }
        return o;
    };
}
