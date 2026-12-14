const R35 = {}, r35HM = e => {
    const t = (Math.round(e) % 1440 + 1440) % 1440;
    return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}, r35Norm = e => String(e || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(), r35Loja = e => ((S.data.config || {}).lojas || []).find(t => t.id === e || t.nome === e) || null, r35Marc = (e, t) => ((regDia(e, t) || {}).marc || []).filter(Boolean).slice().sort();

function r35Codigo() {
    const e = new Uint8Array(6);
    return crypto.getRandomValues(e), [ ...e ].map(e => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[e % 32]).join("");
}

async function r35GravarQR(e, t) {
    const a = {
        id: e.id,
        loja: e.nome,
        codigos: t,
        em: (new Date).toISOString()
    };
    try {
        localStorage.setItem(`nexum:${S.tenant.id}:qrTotem:${e.id}`, JSON.stringify(a));
    } catch (e) {
        self.__eng && __eng(e);
    }
    if ("undefined" != typeof FB_ON && FB_ON && FB.db) try {
        await FB.db.collection("tenants").doc(S.tenant.id).collection("qrTotem").doc(String(e.id)).set(a);
    } catch (e) {
        console.warn("qr", e);
    }
}

function r35LojaTotem(e) {
    const t = (S.data.config.lojas || []).filter(e => e.id);
    if (!t.length) return void toast("Cadastre as lojas (com endereço no mapa) em Configurações para usar o QR da loja.", !0);
    const a = `nexum:totemLoja:${S.tenant.id}`, o = localStorage.getItem(a), n = t.find(e => e.id === o);
    return n ? e(n) : 1 === t.length ? (localStorage.setItem(a, t[0].id), e(t[0])) : void modal("Qual loja é esta?", `<p class="hint" style="margin-top:0">O QR deste aparelho vale para a loja escolhida. Fica salvo neste aparelho.</p><div class="fld"><label for="r35-lj">Loja</label><select class="inp" id="r35-lj">${opts(t.map(e => [ e.id, e.nome ]), t[0].id)}</select></div>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="r35-lok">Usar esta loja</button>',
        onMount: o => $("#r35-lok", o).onclick = () => {
            const n = $("#r35-lj", o).value;
            localStorage.setItem(a, n), closeModal(), e(t.find(e => e.id === n));
        }
    });
}

function r35GirarQR(e, t, a = 6) {
    let o = [], n = !0;
    const r = () => {
        if (!n || !e.isConnected) return i();
        const r = r35Codigo();
        o = [ r, ...o ].slice(0, 3), r35GravarQR(t, o);
        const s = e.querySelector(".r35-q");
        s && (s.innerHTML = pixQR(`NXP|${S.tenant.id}|${t.id}|${r}`, a));
        const c = e.querySelector(".r35-bar i");
        c && (c.style.transition = "none", c.style.width = "100%", c.offsetWidth, c.style.transition = "width 20s linear", 
        c.style.width = "0%");
    }, s = setInterval(r, 2e4);
    r();
    const i = () => {
        n = !1, clearInterval(s);
    };
    return i;
}

function r35PainelQR(e, t) {
    return `<div class="r35-qr${t ? " g" : ""}"><div class="r35-q" aria-label="QR do ponto da ${esc(e.nome)}"></div><div class="r35-bar" aria-hidden="true"><i></i></div><b>Ponto pelo celular</b><span>${esc(e.nome)}: abra o NEXUM, toque em "Bater com o QR da loja" e aponte para este código.</span></div>`;
}

function r35TelaQR() {
    r35LojaTotem(e => {
        const t = document.createElement("div");
        t.className = "totem r35-tela", t.innerHTML = `<div class="totem-top"><div class="brand"><img class="marca" src="${LOGO_MARCA}" alt="NEXUM"><span class="brand-sub">Ponto</span></div><span class="sp"></span><div class="totem-h" id="r35-h"></div><button class="btn sec sm" id="r35-sair">Sair</button></div><div class="totem-body">${r35PainelQR(e, !0)}</div>`, 
        document.body.appendChild(t);
        const a = () => {
            const e = $("#r35-h");
            e && (e.textContent = (new Date).toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit"
            }));
        };
        a();
        const o = setInterval(a, 1e4), n = r35GirarQR(t, e, 9);
        $("#r35-sair", t).onclick = () => confirmar("Sair da tela do QR?", () => {
            n(), clearInterval(o), t.remove();
        }, "Sair");
    });
}

function r35Falar(e) {
    if (!1 !== (S.data.config || {}).totemVoz && window.speechSynthesis) try {
        speechSynthesis.cancel();
        const t = new SpeechSynthesisUtterance(e);
        t.lang = "pt-BR", t.rate = 1.02;
        const a = speechSynthesis.getVoices().find(e => /pt[-_]BR/i.test(e.lang));
        a && (t.voice = a), speechSynthesis.speak(t);
    } catch (e) {
        self.__eng && __eng(e);
    }
}

function r35FalaRegistro(e) {
    const t = /^Olá, (.+?)! (.+?) registrada às (\d\d):(\d\d)/.exec(e || "");
    if (!t) return "";
    const a = +t[3], o = a < 12 ? "Bom dia" : a < 18 ? "Boa tarde" : "Boa noite", n = +t[4];
    return `${o}, ${t[1]}. ${t[2]} às ${a} ${1 === a ? "hora" : "horas"}${n ? ` e ${n}` : ""}.`;
}

function r35RostoDificil() {
    const e = iso(addD(hoje(), -14)), t = [];
    return ativos().forEach(a => {
        const o = S.data.faces.find(e => e.colabId === a.id);
        if (!o || "aprovado" !== o.status || o.em && Date.now() - Date.parse(o.em) < 1728e5) return;
        let n = 0;
        S.data.ponto.filter(t => t.colabId === a.id && t.data >= e).forEach(e => Object.values(e.ev || {}).forEach(e => {
            e && e.bio && "ok" !== e.bio.status && n++;
        }));
        const r = S.data.bioFalhas.filter(t => t.colabId === a.id && String(t.em || "") >= e && /não confere|não encontrado/i.test(t.motivo || "")).length;
        n + r >= 3 && t.push({
            c: a,
            ruins: n,
            falhas: r
        });
    }), t.sort((e, t) => t.ruins + t.falhas - (e.ruins + e.falhas));
}

!function() {
    const e = document.createElement("style");
    e.textContent = ".r35-qr{background:#fff;color:#0E1A4A;border-radius:18px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:6px;width:220px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35)}\n.r35-qr .r35-q{width:180px;height:180px}.r35-qr .r35-q svg{width:100%;height:100%}.r35-qr b{font-size:15px}.r35-qr span{font-size:12px;color:#4A5578;line-height:1.35}\n.r35-bar{width:100%;height:5px;border-radius:3px;background:#E6EAF2;overflow:hidden}.r35-bar i{display:block;height:100%;width:100%;background:#1F5FE8}\n.r35-qr.g{width:min(440px,86vw);padding:24px}.r35-qr.g .r35-q{width:min(380px,74vw);height:min(380px,74vw)}.r35-qr.g b{font-size:22px}.r35-qr.g span{font-size:15px}\n.totem .r35-qr.no-totem{position:absolute;right:24px;bottom:24px}@media (max-width:900px){.totem .r35-qr.no-totem{position:static;margin-top:10px}}", 
    document.head.appendChild(e);
}(), new MutationObserver(e => {
    for (const t of e) for (const e of t.addedNodes) {
        if (!(e instanceof HTMLElement) || !e.classList.contains("totem") || e.classList.contains("r35-tela")) continue;
        const t = e.querySelector("#tt-m");
        let a = "";
        t && new MutationObserver(() => {
            const e = t.textContent || "";
            if (e !== a && (a = e, /\bok\b/.test(t.className))) {
                const t = r35FalaRegistro(e);
                t && r35Falar(t);
            }
        }).observe(t, {
            childList: !0,
            characterData: !0,
            subtree: !0,
            attributes: !0,
            attributeFilter: [ "class" ]
        }), (S.data.config || {}).qrPonto && (S.data.config.lojas || []).length && r35LojaTotem(t => {
            if (!e.isConnected) return;
            const a = e.querySelector(".totem-body");
            if (!a) return;
            a.insertAdjacentHTML("beforeend", r35PainelQR(t).replace('class="r35-qr"', 'class="r35-qr no-totem"'));
            const o = r35GirarQR(a.querySelector(".r35-qr"), t, 4);
            new MutationObserver((t, a) => {
                e.isConnected || (o(), a.disconnect());
            }).observe(document.body, {
                childList: !0
            });
        });
    }
}).observe(document.body, {
    childList: !0
});

{
    const e = vBio;
    vBio = function(t, a) {
        const o = e.apply(this, arguments);
        try {
            const e = a || S.bioAba, n = $("#bi", t);
            if (!n) return o;
            if ("faces" === e && !$("#rd35", n)) {
                const e = r35RostoDificil();
                if (e.length) {
                    const t = document.createElement("section");
                    t.className = "panel", t.id = "rd35", t.style.borderLeft = "4px solid #F2A65A", 
                    t.innerHTML = `<h2 style="margin:0 0 4px">Reconhecimento com dificuldade</h2><p class="hint" style="margin:0 0 8px">Nestas pessoas o rosto não está sendo confirmado de primeira nos últimos 14 dias (barba, cabelo, óculos ou luz). Peça para atualizarem a foto do rosto pelo portal; a nova biometria aparece aqui para você aprovar.</p>\n      <ul class="list">${e.map(e => `<li><div class="t"><b>${esc(e.c.nome)}</b><div class="hint">${e.ruins} batida(s) com baixa confiança e ${e.falhas} tentativa(s) recusada(s)</div></div><button class="btn sec sm" data-rd35="${e.c.id}">Pedir para atualizar</button></li>`).join("")}</ul>`, 
                    n.prepend(t), $$("[data-rd35]", t).forEach(e => e.onclick = () => {
                        const t = colabById(e.dataset.rd35);
                        try {
                            pushEnviar({
                                colabs: [ t.id ]
                            }, "Atualize a foto do seu rosto", 'O reconhecimento está com dificuldade para confirmar você. Abra o portal e toque em "Atualizar meu rosto".', PUSH_PORTAL, "rosto");
                        } catch (e) {
                            self.__eng && __eng(e);
                        }
                        audit(`Pediu para ${t.nome} atualizar a biometria facial`), e.disabled = !0, e.textContent = "Pedido enviado", 
                        toast(`${t.nome.split(" ")[0]} recebeu o aviso no celular.`);
                    });
                }
            }
            if ("conf" === e && !$("#p35cfg", n) && podeEditar()) {
                const e = S.data.config, t = document.createElement("section");
                t.className = "panel", t.id = "p35cfg", t.innerHTML = `<h2 style="margin:0 0 4px">QR da loja e totem</h2><p class="hint" style="margin:0 0 10px">O QR da loja muda a cada 20 segundos. O funcionário lê o código com o celular e confirma o rosto: isso prova que ele estava na loja mesmo dentro de shopping, onde o GPS falha. Precisa das lojas com localização em Configurações.</p>\n      <label class="row" style="gap:8px;margin-bottom:6px"><input type="checkbox" id="p35-qr" ${e.qrPonto ? "checked" : ""}> Permitir bater o ponto com o QR da loja</label>\n      <label class="row" style="gap:8px;margin-bottom:12px"><input type="checkbox" id="p35-voz" ${!1 !== e.totemVoz ? "checked" : ""}> Totem fala o nome e o horário ("Bom dia, Adriana. Entrada às 8 horas.")</label>\n      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" id="p35-ok">Salvar</button><button class="btn sec" id="p35-tela">Abrir a tela do QR neste aparelho</button></div>`, 
                n.appendChild(t), $("#p35-ok", t).onclick = () => {
                    e.qrPonto = $("#p35-qr", t).checked, e.totemVoz = $("#p35-voz", t).checked, save("config"), 
                    audit("Alterou o QR da loja e a voz do totem"), toast("Salvo.");
                }, $("#p35-tela", t).onclick = () => {
                    if (!e.qrPonto) return toast('Marque "Permitir bater o ponto com o QR da loja" e salve primeiro.', !0);
                    r35TelaQR();
                };
            }
        } catch (e) {
            console.warn(e);
        }
        return o;
    };
}

function r35Interjornada() {
    const e = [], t = hoje(), a = iso(t), o = iso(addD(t, -1));
    return ativos().filter(e => "pj" !== e.tipo).forEach(n => {
        if (r35Marc(n.id, a).length) return;
        const r = r35Marc(n.id, o);
        if (r.length < 2 || r.length % 2) return;
        let s = null;
        try {
            s = emFolga(n, a) ? null : turnoDia(n, t, S.data.config);
        } catch (e) {
            self.__eng && __eng(e);
        }
        if (!s || !s.ent) return;
        const i = minutos(r[r.length - 1]) + 660 - 1440;
        i > minutos(s.ent) && e.push({
            c: n,
            saiu: r[r.length - 1],
            lib: r35HM(i),
            ent: s.ent
        });
    }), e;
}

{
    const e = alertasGerais;
    alertasGerais = function() {
        const t = e.apply(this, arguments);
        try {
            r35Interjornada().forEach(e => t.push({
                p: -2,
                t: `Descanso de 11h: ${e.c.nome} só pode entrar às ${e.lib}`,
                s: `Saiu ontem às ${e.saiu}; a entrada prevista hoje é ${e.ent} (art. 66 da CLT). Ajuste o horário de hoje ou combine a entrada.`,
                cls: "warn",
                v: "ponto"
            }));
        } catch (e) {
            console.warn(e);
        }
        return t.sort((e, t) => e.p - t.p);
    };
}

function r35Semana(e) {
    const t = addD(hoje(), -(hoje().getDay() + 6) % 7), a = t => {
        let a = 0, o = 0;
        for (let n = 0; n < 7; n++) {
            const r = addD(t, n), s = iso(r);
            if (r > hoje() || e.admissao && s < e.admissao) continue;
            let i = null;
            try {
                i = emFolga(e, s) ? null : turnoDia(e, r, S.data.config);
            } catch (e) {
                self.__eng && __eng(e);
            }
            if (!i || !i.ent) continue;
            const c = r35Marc(e.id, s);
            (s !== iso(hoje()) || c.length) && (a++, c.length && minutos(c[0]) - minutos(i.ent) <= 5 && o++);
        }
        return {
            dias: a,
            ok: o
        };
    }, o = a(t);
    let n = 0;
    for (let e = 1; e <= 12; e++) {
        const o = a(addD(t, -7 * e));
        if (!o.dias || o.ok !== o.dias) break;
        n++;
    }
    return {
        ...o,
        seq: n
    };
}

{
    const e = vPonto;
    vPonto = function(t) {
        const a = e.apply(this, arguments);
        try {
            const e = (t.querySelector("input[type=date]") || {}).value || iso(hoje());
            if ($$("[data-agora]", t).forEach(t => {
                const a = colabById(t.dataset.agora), o = t.closest("tr");
                if (!a || !o || o.querySelector(".r35-lj")) return;
                const n = regDia(a.id, e);
                if (!n) return;
                const r = r35Loja(a.loja), s = Object.values(n.ev || {}).map(e => e && (e.geo && e.geo.loja || e.cerca && e.cerca.dentro && e.cerca.loja) || "").find(e => e && r && r35Norm(e) !== r35Norm(r.nome));
                if (s) {
                    const e = o.querySelector("td");
                    e && e.insertAdjacentHTML("beforeend", `<span class="pill pri r35-lj" style="margin-left:6px" title="Bateu o ponto em outra loja">cobrindo ${esc(s)}</span>`);
                }
            }), !$("#ps35", t)) {
                const e = ativos().filter(e => "pj" !== e.tipo).map(e => ({
                    c: e,
                    ...r35Semana(e)
                })).filter(e => e.dias || e.seq).sort((e, t) => t.ok / (t.dias || 1) - e.ok / (e.dias || 1) || t.seq - e.seq);
                if (e.length) {
                    const a = document.createElement("section");
                    a.className = "panel", a.id = "ps35", a.innerHTML = `<h2 style="margin:0 0 4px">Pontualidade da semana</h2><p class="hint" style="margin:0 0 8px">Dias com a entrada até 5 minutos depois do horário. Quem fecha a semana 100% ganha o selo 🏅 no portal.</p><div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th class="n">No horário</th><th>Selo</th></tr></thead><tbody>${e.map(e => `<tr><td><b>${esc(e.c.nome)}</b></td><td class="n">${e.ok} de ${e.dias}</td><td>${e.seq >= 2 ? `🏅 ${e.seq} semanas seguidas` : 1 === e.seq ? "🏅 semana passada 100%" : e.dias && e.ok === e.dias ? "⭐ tudo no horário até agora" : "—"}</td></tr>`).join("")}</tbody></table></div>`, 
                    t.appendChild(a);
                }
            }
        } catch (e) {
            console.warn(e);
        }
        return a;
    };
}

const R35_PREV = {
    recomendado: "efetivar",
    destaque: "efetivar",
    adequado: "efetivar",
    avaliar: "acompanhar",
    desenvolver: "acompanhar",
    nao_recomendado: "encerrar"
}, R35_AV = {
    efetivar: "efetivar",
    "efetivar com acompanhamento": "acompanhar",
    prorrogar: "acompanhar",
    encerrar: "encerrar"
}, R35_TXT = {
    efetivar: "Contratar / efetivar",
    acompanhar: "Acompanhar de perto",
    encerrar: "Não contratar / encerrar"
};

function r35Previsao(e) {
    try {
        const t = "function" == typeof cpIA && cpIA(e.id);
        if (t && t.ia) return {
            rec: t.ia.recomendacao,
            nota: t.ia.nota,
            resumo: t.ia.resumo,
            fonte: "Questionário enviado pelo RH"
        };
    } catch (e) {
        self.__eng && __eng(e);
    }
    const t = String(e.cpf || "").replace(/\D/g, "");
    if (11 !== t.length) return null;
    const a = (S.data.admRec || []).find(e => e.comport && String(e.cpf || "").replace(/\D/g, "") === t);
    return a ? {
        rec: a.comport.rec,
        nota: a.comport.nota,
        resumo: a.comport.resumo,
        fonte: "Questionário do Recrutamento"
    } : null;
}

function r35Acertos() {
    return ativos().concat(S.data.colab.filter(e => "desligado" === e.status)).map(e => {
        const t = r35Previsao(e);
        if (!t) return null;
        const a = (S.data.avaliacoes || []).filter(t => t.colabId === e.id).sort((e, t) => String(t.fase).localeCompare(String(e.fase)))[0];
        if (!a) return null;
        const o = R35_PREV[t.rec] || "acompanhar", n = R35_AV[a.recomendacao] || "acompanhar";
        return {
            c: e,
            p: t,
            av: a,
            pv: o,
            rv: n,
            ok: o === n ? "sim" : "acompanhar" === o || "acompanhar" === n ? "perto" : "nao"
        };
    }).filter(Boolean);
}

{
    const e = avaliarExperiencia;
    avaliarExperiencia = function(t, a, o) {
        const n = e.apply(this, arguments);
        try {
            const e = r35Previsao(t);
            e && setTimeout(() => {
                const t = document.querySelector("#modal-root .modal-b") || document.querySelector("#modal-root .modal");
                if (!t || t.querySelector("#ex35")) return;
                const a = CP_REC[e.rec] || [ "", e.rec ];
                t.insertAdjacentHTML("afterbegin", `<div id="ex35" class="note" style="margin:0 0 12px;border-left:4px solid #1F5FE8"><b>O que o questionário comportamental previu:</b> <span class="pill ${a[0]}">${esc(a[1])}</span> · nota ${e.nota} de 100<div class="hint" style="margin-top:4px">${esc(e.resumo || "")} (${esc(e.fonte)}). Avalie pelo que você viu no dia a dia; depois o sistema mostra se a previsão acertou.</div></div>`);
            }, 60);
        } catch (e) {
            self.__eng && __eng(e);
        }
        return n;
    };
}

{
    const e = vComport;
    vComport = function(t) {
        const a = e.apply(this, arguments);
        try {
            if ($("#ac35", t)) return a;
            const e = r35Acertos(), o = document.createElement("section");
            o.className = "panel", o.id = "ac35";
            const n = e.filter(e => "sim" === e.ok).length, r = e.filter(e => "perto" === e.ok).length;
            o.innerHTML = '<h2 style="margin:0 0 4px">A IA acertou? Questionário x avaliação da experiência</h2><p class="hint" style="margin:0 0 10px">Compara o que o questionário previu na contratação com a avaliação de 45 ou 90 dias feita pelo gestor. Serve para você saber o quanto pode confiar no questionário nas próximas contratações.</p>\n    ' + (e.length ? `<p style="margin:0 0 10px"><b style="font-size:22px">${Math.round((n + .5 * r) / e.length * 100)}%</b> de acerto em ${e.length} contratação(ões): ${n} acerto(s), ${r} parecido(s), ${e.length - n - r} erro(s).</p>\n    <div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Questionário previu</th><th>Avaliação da experiência</th><th>Resultado</th></tr></thead><tbody>${e.map(e => `<tr><td><b>${esc(e.c.nome)}</b></td><td>${R35_TXT[e.pv]} <span class="hint">(${e.p.nota})</span></td><td>${R35_TXT[e.rv]} <span class="hint">(${e.av.fase} dias · média ${String(e.av.media).replace(".", ",")})</span></td><td><span class="pill ${"sim" === e.ok ? "ok" : "perto" === e.ok ? "warn" : "bad"}">${"sim" === e.ok ? "Acertou" : "perto" === e.ok ? "Parecido" : "Errou"}</span></td></tr>`).join("")}</tbody></table></div>` : '<p class="hint" style="margin:0">Ainda não há contratados com questionário e avaliação da experiência. Assim que o gestor avaliar alguém que respondeu o questionário, o resultado aparece aqui.</p>'), 
            t.appendChild(o);
        } catch (e) {
            console.warn(e);
        }
        return a;
    };
}

const R35_TERMO_Q = "De 1 a 5, como foi o seu mês no trabalho?";

function r35Termometro() {
    try {
        if (!(S.tenant && S.data && S.data.pesq && podeEditar() && can("admin", "rh") && !1 !== (S.data.config || {}).termometro)) return;
        const e = iso(hoje()).slice(0, 7);
        let t = !1;
        if (S.data.pesq.filter(t => "termo" === t.tipo && t.ativa && t.mes < e).forEach(e => {
            e.ativa = !1, t = !0;
        }), hoje().getDate() >= 20 && !S.data.pesq.some(t => "termo" === t.tipo && t.mes === e)) {
            S.data.pesq.push({
                id: uid(),
                tipo: "termo",
                mes: e,
                titulo: `Termômetro de ${mesNome(e)}`,
                perguntas: [ R35_TERMO_Q ],
                ativa: !0,
                criadaEm: (new Date).toISOString(),
                respostas: [],
                responderam: []
            }), t = !0;
            try {
                pushEnviar({
                    todos: !0
                }, "Como foi o seu mês?", "Uma pergunta só, sem se identificar. Responda no portal em 10 segundos.", PUSH_PORTAL, "termo-" + e);
            } catch (e) {
                self.__eng && __eng(e);
            }
            audit(`Termômetro de ${mesNome(e)} aberto automaticamente`);
        }
        t && save("pesq");
    } catch (e) {
        console.warn("termometro", e);
    }
}

function r35PainelTermo() {
    const e = (S.data.pesq || []).filter(e => "termo" === e.tipo).sort((e, t) => e.mes.localeCompare(t.mes)).slice(-6), t = S.data.config || {}, a = e => {
        const t = e.respostas || [];
        return t.length ? t.reduce((e, t) => e + (+t.notas[0] || 0), 0) / t.length : null;
    }, o = e[e.length - 1], n = e[e.length - 2], r = o && a(o), s = n && a(n);
    return `<section class="panel" id="tm35"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><h2 style="flex:1;margin:0">Termômetro do mês</h2><label class="row hint" style="gap:6px"><input type="checkbox" id="tm35-on" ${!1 !== t.termometro ? "checked" : ""}> Abrir sozinho todo dia 20</label></div>\n    <p class="hint" style="margin:4px 0 12px">Uma pergunta só ("${R35_TERMO_Q}"), anônima, respondida pelo portal. Fica aberta até o fim do mês.</p>\n    ${e.length ? `<div style="display:flex;gap:14px;align-items:flex-end;height:150px;padding:0 4px">${e.map(e => {
        const t = a(e), o = (e.respostas || []).length;
        return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end"><b style="font-size:13px">${null == t ? "—" : t.toFixed(1).replace(".", ",")}</b><div style="width:100%;max-width:56px;border-radius:8px 8px 0 0;background:${null == t ? "var(--line,#E2E7F1)" : t >= 4 ? "#0F9D58" : t >= 3 ? "#F2A65A" : "#D93025"};height:${null == t ? 4 : Math.max(6, t / 5 * 100)}%"></div><span class="hint" style="font-size:12px">${mesNome(e.mes).split(" ")[0].slice(0, 3)} · ${o}</span></div>`;
    }).join("")}</div>\n      ${null != r && null != s ? `<p style="margin:12px 0 0">${r >= s ? "📈" : "📉"} ${mesNome(o.mes).split(" ")[0]}: <b>${r.toFixed(1).replace(".", ",")}</b> (antes ${s.toFixed(1).replace(".", ",")}). ${r < s - .4 ? "O clima caiu: vale uma conversa com a equipe." : r > s + .4 ? "O clima melhorou!" : "O clima está estável."}</p>` : ""}` : '<p class="hint" style="margin:0">O primeiro termômetro abre no dia 20. Se quiser, abra agora:</p><button class="btn sec sm" id="tm35-ag" style="margin-top:8px">Abrir o termômetro agora</button>'}</section>`;
}

setTimeout(r35Termometro, 8e3);

{
    const e = vPortal;
    vPortal = function(t, a) {
        const o = e.apply(this, arguments);
        try {
            if ("pesq" !== (a || S.portalAba) || $("#tm35", t)) return o;
            const e = t.querySelector(".tabs");
            if (!e) return o;
            e.insertAdjacentHTML("afterend", r35PainelTermo());
            const n = $("#tm35", t);
            $("#tm35-on", n).onchange = e => {
                S.data.config.termometro = e.target.checked, save("config"), toast(e.target.checked ? "O termômetro vai abrir sozinho todo dia 20." : "Termômetro automático desligado.");
            };
            const r = $("#tm35-ag", n);
            r && (r.onclick = () => {
                const e = iso(hoje()).slice(0, 7);
                S.data.pesq.push({
                    id: uid(),
                    tipo: "termo",
                    mes: e,
                    titulo: `Termômetro de ${mesNome(e)}`,
                    perguntas: [ R35_TERMO_Q ],
                    ativa: !0,
                    criadaEm: (new Date).toISOString(),
                    respostas: [],
                    responderam: []
                }), save("pesq");
                try {
                    pushEnviar({
                        todos: !0
                    }, "Como foi o seu mês?", "Uma pergunta só, sem se identificar. Responda no portal em 10 segundos.", PUSH_PORTAL, "termo-" + e);
                } catch (e) {
                    self.__eng && __eng(e);
                }
                audit("Abriu o termômetro do mês"), toast("Termômetro aberto no portal."), vPortal(t, "pesq");
            });
        } catch (e) {
            console.warn(e);
        }
        return o;
    };
}

{
    const e = calcRisco;
    calcRisco = function() {
        const t = e.apply(this, arguments);
        try {
            const e = hoje(), a = iso(addD(e, -30)), o = iso(addD(e, -60)), n = (() => {
                try {
                    return anomalias(30);
                } catch (e) {
                    return [];
                }
            })();
            t.forEach(t => {
                const r = t.c, s = (e, a) => {
                    t.f.push([ e, a ]), t.s += e;
                };
                try {
                    const e = "function" == typeof cpIA && cpIA(r.id);
                    e && e.ia && "desenvolver" === e.ia.recomendacao ? s(8, "Perfil comportamental: precisa desenvolver") : e && e.ia && "nao_recomendado" === e.ia.recomendacao && s(10, "Questionário comportamental: não recomendado");
                } catch (e) {
                    self.__eng && __eng(e);
                }
                let i = 0, c = 0;
                S.data.ponto.filter(t => t.colabId === r.id && t.data >= o && t.data < iso(e)).forEach(e => {
                    const t = (e.marc || []).filter(Boolean).sort();
                    if (!t.length) return;
                    let o = null;
                    try {
                        o = turnoDia(r, pd(e.data), S.data.config);
                    } catch (e) {
                        self.__eng && __eng(e);
                    }
                    !o || !o.ent || minutos(t[0]) - minutos(o.ent) <= 5 || (e.data >= a ? i++ : c++);
                }), i >= 3 && i >= 2 * c && s(10, `Atrasos aumentaram: ${i} nos últimos 30 dias (antes: ${c})`);
                const l = n.filter(e => e.c && e.c.id === r.id && "Jornada acima de 10h" === e.t).length;
                l >= 3 && s(8, `${l} dias com mais de 10 horas de trabalho no mês (sobrecarga)`);
                try {
                    const e = extratoBH(r.id, S.data.ponto, S.data.bh, r, S.data.config).saldo;
                    e >= 1200 && s(6, `Banco de horas alto (${hm(e)}): pode ser excesso de trabalho`);
                } catch (e) {
                    self.__eng && __eng(e);
                }
                t.s = Math.min(100, t.s), t.f.sort((e, t) => t[0] - e[0]), t.nivel = t.s >= 55 ? [ "bad", "Alto" ] : t.s >= 30 ? [ "warn", "Médio" ] : [ "ok", "Baixo" ];
            });
        } catch (e) {
            console.warn(e);
        }
        return t.sort((e, t) => t.s - e.s);
    };
}

async function r35SalvarDono(e, t) {
    const a = S.tenant.id, o = (S.data.config.donoWhats || {}).nums || [], n = (S.data.config.empresa || {}).nome || S.tenant.nome || "";
    if ("undefined" != typeof FB_ON && FB_ON && FB.db) {
        const r = FB.db.batch();
        o.filter(t => !e.includes(t)).forEach(e => r.delete(FB.db.doc(`waDono/${e}_${a}`))), 
        e.forEach(e => r.set(FB.db.doc(`waDono/${e}_${a}`), {
            tel: e,
            tid: a,
            empresa: n,
            nome: S.user.nome || "",
            ...t ? {
                pin: String(t)
            } : {},
            em: (new Date).toISOString()
        }, {
            merge: !0
        })), await r.commit();
    }
    S.data.config.donoWhats = {
        nums: e,
        ativo: e.length > 0,
        em: (new Date).toISOString()
    }, save("config"), audit(`Configurou a consulta do dono pelo WhatsApp (${e.length} número(s))`);
}

{
    const e = vConfig;
    vConfig = function(t, a) {
        e.apply(this, arguments);
        try {
            const e = $("#av-p", t);
            if (!e || $("#dw35", e) || !can("admin")) return;
            const a = S.data.config.donoWhats || {}, o = document.createElement("fieldset");
            o.id = "dw35", o.style.cssText = "border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:10px 14px;margin:0 0 12px", 
            o.innerHTML = `<legend style="font-weight:600;padding:0 6px">O dono pergunta pelo WhatsApp</legend><p class="hint" style="margin:0 0 8px">Mande para o WhatsApp da NEXUM "quem faltou hoje?", "quem está trabalhando?", "pedidos" ou "folha" e receba a resposta na hora. Só os números abaixo, com a senha de 4 números.</p>\n    <div class="row" style="gap:8px;flex-wrap:wrap"><div class="fld" style="flex:2;min-width:220px"><label for="dw35-n">WhatsApp (até 3, separados por vírgula)</label><input class="inp" id="dw35-n" placeholder="(45) 99999-0000" value="${esc((a.nums || []).map(e => e.replace(/^55/, "")).join(", "))}"></div>\n    <div class="fld" style="flex:1;min-width:140px"><label for="dw35-p">Senha de 4 números</label><input class="inp" id="dw35-p" inputmode="numeric" maxlength="4" placeholder="${a.ativo ? "manter a atual" : "0000"}"></div></div><button type="button" class="btn sec sm" id="dw35-ok">Salvar a consulta do dono</button>`, 
            e.querySelector(".row.end").before(o), $("#dw35-ok", o).onclick = async () => {
                const e = [ ...new Set($("#dw35-n", o).value.split(/[,;]/).map(e => e.replace(/\D/g, "")).filter(e => e.length >= 10).map(e => "function" == typeof waNumRH ? waNumRH(e) : e.length <= 11 ? "55" + e : e)) ].slice(0, 3), t = $("#dw35-p", o).value.replace(/\D/g, "");
                if ((e.filter(e => !(a.nums || []).includes(e)).length || !a.ativo) && e.length && !/^\d{4}$/.test(t)) return toast("Crie uma senha de 4 números (ela é pedida no WhatsApp).", !0);
                if (t && !/^\d{4}$/.test(t)) return toast("A senha tem 4 números.", !0);
                try {
                    await r35SalvarDono(e, t), $("#dw35-p", o).value = "", toast(e.length ? `Pronto! ${e.length} número(s) já podem consultar pelo WhatsApp.` : "Consulta do dono desligada.");
                } catch (e) {
                    toast("Não foi possível salvar agora. Tente de novo.", !0);
                }
            };
        } catch (e) {
            console.warn(e);
        }
    };
}
