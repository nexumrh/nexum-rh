function pixCRC(a) {
    let e = 65535;
    for (let o = 0; o < a.length; o++) {
        e ^= a.charCodeAt(o) << 8;
        for (let a = 0; a < 8; a++) e = 32768 & e ? e << 1 ^ 4129 : e << 1, e &= 65535;
    }
    return e.toString(16).toUpperCase().padStart(4, "0");
}

function pixCodigo({chave: a, nome: e, cidade: o, valor: t, txid: s, desc: i}) {
    const n = (a, e) => a + String(e.length).padStart(2, "0") + e, r = (a, e) => String(a || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 ]/g, "").toUpperCase().trim().slice(0, e) || "NEXUM", d = n("00", "br.gov.bcb.pix") + n("01", String(a).trim()) + (i ? n("02", r(i, 40)) : ""), l = String(s || "***").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***", c = n("00", "01") + n("26", d) + n("52", "0000") + n("53", "986") + (t ? n("54", (+t).toFixed(2)) : "") + n("58", "BR") + n("59", r(e, 25)) + n("60", r(o, 15)) + n("62", n("05", l)) + "6304";
    return c + pixCRC(c);
}

function pixQR(a, e = 5) {
    const o = qrcode(0, "M");
    return o.addData(a), o.make(), o.createSvgTag({
        cellSize: e,
        margin: 2,
        scalable: !0
    });
}

qrcode.stringToBytesFuncs["UTF-8"] = function(a) {
    return function e(a) {
        for (var e = [], o = 0; o < a.length; o++) {
            var t = a.charCodeAt(o);
            t < 128 ? e.push(t) : t < 2048 ? e.push(192 | t >> 6, 128 | 63 & t) : t < 55296 || t >= 57344 ? e.push(224 | t >> 12, 128 | t >> 6 & 63, 128 | 63 & t) : (o++, 
            t = 65536 + ((1023 & t) << 10 | 1023 & a.charCodeAt(o)), e.push(240 | t >> 18, 128 | t >> 12 & 63, 128 | t >> 6 & 63, 128 | 63 & t));
        }
        return e;
    }(a);
}, function(a) {
    "function" == typeof define && define.amd ? define([], a) : "object" == typeof exports && (module.exports = a());
}(function() {
    return qrcode;
});

const nomeCurto = a => {
    const e = String(a || "").trim().split(/\s+/);
    return e.length > 1 ? `${e[0]} ${e[e.length - 1][0].toUpperCase()}.` : e[0] || "";
};

async function carregarPlataforma() {
    if (FB_ON && FB.db) try {
        const [a, e] = await Promise.all([ FB.db.doc("plataforma/pix").get(), FB.db.doc("plataforma/publico").get() ]);
        a.exists && a.data().chave && (NEXUM.pix = {
            ...NEXUM.pix,
            ...a.data()
        }), e.exists && (e.data().whatsRH || e.data().whatsapp) && (NEXUM.suporte = String(e.data().whatsRH || e.data().whatsapp).replace(/\D/g, "")), 
        "config" === S.view && "plano" === (S.cfgAba || "") && go("config");
    } catch (a) {
        console.warn("[NEXUM] plataforma", a.code || a);
    }
}

function sincDiretorio() {
    if (!S.data || !S.tenant || S.tenant.suspenso) return;
    const a = S.data.colab.filter(a => "desligado" !== a.status && "pj" !== a.tipo).map(a => ({
        id: a.id,
        nome: nomeCurto(a.nome),
        loja: a.loja || ""
    })).sort((a, e) => a.id.localeCompare(e.id)), e = (S.data.diretorio || []).slice().sort((a, e) => a.id.localeCompare(e.id));
    JSON.stringify(a) !== JSON.stringify(e) && (S.data.diretorio = a, save("diretorio"));
}

const conviteDe = a => (S.data.convites || []).find(e => e.solicId === a.id);

function avisosTroca(a, e, o, t) {
    const s = [], i = addD(pd(o < t ? o : t), -8), n = addD(pd(o > t ? o : t), 8), r = (a, e) => turnoDia(a, pd(e), S.data.config);
    return [ [ a, t, o, r(e, t) ], [ e, o, t, r(a, o) ] ].forEach(([a, e, o, t]) => {
        const r = a.excecoes;
        a.excecoes = {
            ...r || {},
            [o]: {
                folga: !0
            },
            [e]: {
                ...t
            }
        };
        let d = 0, l = 0, c = null;
        for (let e = i; e <= n; e = addD(e, 1)) turnoDia(a, e, S.data.config) ? (d++, d > l && (l = d, 
        c = e)) : d = 0;
        l > 6 && s.push(`${a.nome.split(" ")[0]} ficaria ${l} dias seguidos sem folga (até ${c.toLocaleDateString("pt-BR")}). A CLT garante um descanso semanal remunerado (Lei 605/49).`);
        for (let e = i; e < n; e = addD(e, 1)) {
            const o = turnoDia(a, e, S.data.config), t = turnoDia(a, addD(e, 1), S.data.config);
            if (o && t && minutos(o.sai) >= minutos(o.ent) && 1440 - minutos(o.sai) + minutos(t.ent) < 660) {
                s.push(`${a.nome.split(" ")[0]} teria só ${hm(1440 - minutos(o.sai) + minutos(t.ent))} de descanso entre ${e.toLocaleDateString("pt-BR")} e ${addD(e, 1).toLocaleDateString("pt-BR")}. O mínimo é 11 horas entre jornadas (CLT, art. 66).`);
                break;
            }
        }
        a.excecoes = r;
    }), s;
}

function turnoNormal(a, e) {
    const o = a.excecoes;
    a.excecoes = null;
    const t = turnoDia(a, pd(e), S.data.config);
    return a.excecoes = o, t;
}

function aplicarFolgaTroca(a) {
    const e = colabById(a.colabId), o = a.dados;
    if (e.excecoes = {
        ...e.excecoes || {}
    }, "folga" === a.tipo) {
        const a = turnoNormal(e, o.dia);
        return e.excecoes[o.dia] = {
            folga: !0,
            motivo: "Folga aprovada" + (o.motivo ? ": " + o.motivo : "")
        }, registrarHist(e, "escala", "Dia normal", `Folga em ${fd(o.dia)}`, o.motivo || ""), 
        o.descontarBH && a && (S.data.bh.push({
            id: uid(),
            colabId: e.id,
            data: o.dia,
            min: -turnoMin(a),
            desc: `Folga em ${fd(o.dia)} compensada com o banco de horas`
        }), save("bh")), save("colab"), `Folga de ${fd(o.dia)} aprovada${o.descontarBH && a ? ` e ${hm(turnoMin(a))} descontadas do banco de horas` : ""}.`;
    }
    const t = colabById(o.colegaId);
    t.excecoes = {
        ...t.excecoes || {}
    };
    const s = turnoDia(e, pd(o.dia), S.data.config), i = turnoDia(t, pd(o.diaTroca), S.data.config);
    return s && i ? (e.excecoes[o.dia] = {
        folga: !0,
        motivo: `Troca com ${t.nome.split(" ")[0]}`
    }, e.excecoes[o.diaTroca] = {
        ...i,
        motivo: `Troca com ${t.nome.split(" ")[0]}`
    }, t.excecoes[o.diaTroca] = {
        folga: !0,
        motivo: `Troca com ${e.nome.split(" ")[0]}`
    }, t.excecoes[o.dia] = {
        ...s,
        motivo: `Troca com ${e.nome.split(" ")[0]}`
    }, registrarHist(e, "escala", `Trabalha ${fd(o.dia)}`, `Trabalha ${fd(o.diaTroca)} (troca com ${t.nome})`), 
    registrarHist(t, "escala", `Trabalha ${fd(o.diaTroca)}`, `Trabalha ${fd(o.dia)} (troca com ${e.nome})`), 
    save("colab"), `Troca aprovada: ${e.nome.split(" ")[0]} folga em ${fd(o.dia)} e trabalha em ${fd(o.diaTroca)}; ${t.nome.split(" ")[0]} faz o contrário.`) : "Troca não aplicada: um dos dois não tem turno para assumir (a escala mudou depois do pedido).";
}

function extraDecisao(a) {
    const e = colabById(a.colabId), o = a.dados || {};
    if ("folga" === a.tipo) {
        const a = e ? turnoNormal(e, o.dia) : null;
        return a ? `<label class="check-row"><input type="checkbox" id="dc-bh"> <span>Descontar ${hm(turnoMin(a))} do banco de horas (o dia era de trabalho: ${a.ent} às ${a.sai})</span></label>` : '<p class="hint">Esse dia já é de folga na escala.</p>';
    }
    if ("troca" === a.tipo) {
        const e = ativos().filter(e => e.id !== a.colabId && "pj" !== e.tipo).sort((a, e) => a.nome.localeCompare(e.nome)), t = String(o.colega || "").toLowerCase(), s = o.colegaId || (e.find(a => t && a.nome.toLowerCase().includes(t.split(" ")[0])) || {}).id || "", i = conviteDe(a), n = colabById(a.colabId), r = colabById(s), d = i ? "aceita" === i.status ? '<span class="pill ok">O colega aceitou</span>' : "recusada" === i.status ? '<span class="pill bad">O colega recusou</span>' : "cancelada" === i.status ? '<span class="pill mut">Cancelada pelo funcionário</span>' : '<span class="pill warn">Aguardando o colega aceitar</span>' : '<span class="pill mut">Pedido sem convite ao colega</span>', l = n && r ? avisosTroca(n, r, o.dia, o.diaTroca) : [];
        return `<div class="fld"><label for="dc-col">Colega que assume o dia ${fd(o.dia)} (e folga em ${fd(o.diaTroca)})</label><select class="inp" id="dc-col" ${i ? "disabled" : ""}>${opts([ [ "", "Escolha o colega" ], ...e.map(a => [ a.id, a.nome ]) ], s)}</select></div><div style="margin:-6px 0 10px">${d}</div>\n      ${i && "aceita" !== i.status ? '<label class="check-row"><input type="checkbox" id="dc-ext"> <span>Já confirmei com o colega por outro meio (WhatsApp, pessoalmente)</span></label>' : ""}\n      ${l.length ? `<div class="pill warn" style="white-space:normal;display:block;margin:6px 0 10px"><b>Atenção com a CLT:</b><ul style="margin:6px 0 0;padding-left:18px">${l.map(a => `<li>${esc(a)}</li>`).join("")}</ul></div>` : ""}\n      <p class="hint">A troca entra na escala dos dois. Quem trabalha no dia do outro assume o horário dele.</p>`;
    }
    return "";
}

function validarDecisao(a, e) {
    if ("folga" === a.tipo) return a.dados.descontarBH = !(!$("#dc-bh", e) || !$("#dc-bh", e).checked), 
    !0;
    if ("troca" === a.tipo) {
        const o = $("#dc-col", e) && $("#dc-col", e).value;
        if (!o) return toast("Escolha o colega da troca.", !0), !1;
        const t = colabById(o), s = colabById(a.colabId), i = conviteDe(a), n = (a, e) => turnoDia(a, pd(e), S.data.config);
        return n(s, a.dados.dia) ? n(t, a.dados.diaTroca) ? n(t, a.dados.dia) ? (toast(`${t.nome.split(" ")[0]} já trabalha em ${fd(a.dados.dia)} e não pode cobrir o dia de outra pessoa.`, !0), 
        !1) : n(s, a.dados.diaTroca) ? (toast(`${s.nome.split(" ")[0]} já trabalha em ${fd(a.dados.diaTroca)}: não há folga para oferecer na troca.`, !0), 
        !1) : !i || "aceita" === i.status || $("#dc-ext", e) && $("#dc-ext", e).checked ? (a.dados.colegaId = o, 
        !0) : (toast("recusada" === i.status ? "O colega recusou a troca. Recuse o pedido ou confirme com ele por outro meio." : "O colega ainda não aceitou. Aguarde ou confirme com ele por outro meio.", !0), 
        !1) : (toast(`${t.nome.split(" ")[0]} não trabalha em ${fd(a.dados.diaTroca)}: não há turno para trocar.`, !0), 
        !1) : (toast("O dia que o funcionário quer trocar já é de folga na escala dele.", !0), 
        !1);
    }
    return !0;
}

function nomeAparelhoRH() {
    const a = navigator.userAgent;
    return `${/iPhone/.test(a) ? "iPhone" : /iPad/.test(a) ? "iPad" : /Android/.test(a) ? "Android" : /Windows/.test(a) ? "Windows" : /Mac OS X/.test(a) ? "Mac" : /Linux/.test(a) ? "Linux" : "Aparelho"} · ${/Edg\//.test(a) ? "Edge" : /OPR\//.test(a) ? "Opera" : /Firefox\//.test(a) ? "Firefox" : /Chrome\//.test(a) ? "Chrome" : /Safari\//.test(a) ? "Safari" : "navegador"}`;
}

async function registrarLoginRH() {
    const a = `nexum:logreg:${S.tenant.id}:${S.user.id}`;
    if (sessionStorage.getItem(a)) return;
    sessionStorage.setItem(a, "1");
    let e = localStorage.getItem("nexum:aparelho");
    if (!e) {
        const a = new Uint8Array(24);
        crypto.getRandomValues(a), e = [ ...a ].map(a => a.toString(16).padStart(2, "0")).join(""), 
        localStorage.setItem("nexum:aparelho", e);
    }
    const o = (await sha(`${S.tenant.id}:${e}`)).slice(0, 16), t = FB_ON && FB.auth && FB.auth.currentUser ? FB.auth.currentUser.uid : S.user.id;
    S.data.logins = [ ...S.data.logins || [], {
        id: uid(),
        tipo: "rh",
        uid: t,
        userId: S.user.id,
        nome: S.user.nome,
        perfil: S.user.role,
        em: (new Date).toISOString(),
        aparelho: nomeAparelhoRH(),
        dev: o
    } ], save("logins");
}

function suspeitos(a) {
    const e = new Set, o = {};
    return a.slice().sort((a, e) => a.em.localeCompare(e.em)).forEach(a => {
        const t = a.tipo + ":" + (a.colabId || a.userId), s = o[t];
        s && s.dev !== a.dev && new Date(a.em) - new Date(s.em) < 9e5 && (e.add(a.id), e.add(s.id)), 
        o[t] = a;
    }), e;
}

function vAcessos(a) {
    let e = (S.data.logins || []).slice().sort((a, e) => e.em.localeCompare(a.em));
    e.length > 600 && (S.data.logins = e.slice(0, 600), save("logins"), e = S.data.logins);
    const o = suspeitos(e), t = S.acFiltro || "todos", s = (S.acQ || "").toLowerCase(), i = e.filter(a => ("todos" === t || ("suspeitos" === t ? o.has(a.id) : a.tipo === t)) && (!s || (a.nome || "").toLowerCase().includes(s)));
    a.innerHTML = `<div class="row" style="margin-bottom:14px"><input class="inp" id="ac-q" placeholder="Buscar pessoa" value="${esc(S.acQ || "")}" style="max-width:240px" aria-label="Buscar pessoa">\n      ${[ [ "todos", `Todos (${e.length})` ], [ "rh", "Sistema do RH" ], [ "portal", "Portal" ], [ "suspeitos", `Suspeitos (${o.size})` ] ].map(([a, e]) => `<button class="chip${a === t ? " on" : ""}" data-af="${a}">${e}</button>`).join("")}<span class="sp"></span><span class="hint">Guardamos os 600 acessos mais recentes</span></div>\n    ${o.size ? '<div class="banner" style="border-radius:10px;margin-bottom:14px;background:var(--bad-s);color:var(--bad)"><b>Acesso suspeito:</b> a mesma conta entrou de aparelhos diferentes em menos de 15 minutos. Pode ser senha compartilhada.</div>' : ""}\n    ${i.length ? `<div class="tbl-wrap"><table><thead><tr><th>Quando</th><th>Quem</th><th>Onde</th><th>Aparelho</th><th></th></tr></thead><tbody>${i.slice(0, 300).map(a => `<tr><td style="white-space:nowrap">${new Date(a.em).toLocaleString("pt-BR")}</td><td><b>${esc(a.nome || "—")}</b><div class="hint">${"rh" === a.tipo ? ROLES[a.perfil] || "Usuário do RH" : "Funcionário"}</div></td><td>${"rh" === a.tipo ? "Sistema do RH" : "Portal"}</td><td>${esc(a.aparelho || "—")}</td><td>${o.has(a.id) ? '<span class="pill bad">Suspeito</span>' : ""}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty">Nenhum acesso registrado ainda.</div>'}`, 
    $$("[data-af]", a).forEach(e => e.onclick = () => {
        S.acFiltro = e.dataset.af, vAcessos(a);
    });
    const n = $("#ac-q", a);
    n.oninput = () => {
        S.acQ = n.value;
        const e = n.selectionStart;
        vAcessos(a);
        const o = $("#ac-q", a);
        o.focus(), o.setSelectionRange(e, e);
    };
}

const INTEGRACAO_PADRAO = {
    boasVindas: "Seja muito bem-vindo(a) à nossa equipe! Aqui no portal você bate o ponto, vê seus holerites, pede férias e conversa com o RH. Qualquer dúvida, fale com a gente pelo chat.",
    regras: "1. Bata o ponto na entrada, no intervalo e na saída, sempre pelo seu celular cadastrado.\n2. Use o uniforme e o crachá durante o expediente.\n3. Avise o RH com antecedência sobre faltas; atestados devem ser enviados pelo portal em até 48 horas.\n4. Trate clientes e colegas com respeito.\n5. Informações de clientes e da empresa são confidenciais."
};

function etapasIntegracaoRH(a) {
    const e = S.data.config, o = S.data.assin.filter(e => e.colabId === a.id && "integracao" === e.tipo), t = S.data.faces.find(e => e.colabId === a.id), s = S.data.dispositivos.find(e => e.colabId === a.id), i = [ [ "Boas-vindas lidas", o.some(a => "boasvindas" === a.ref) ], [ "Regras assinadas", o.some(a => "regras" === a.ref) ], [ "Aviso de privacidade aceito", o.some(a => "privacidade" === a.ref) ], [ "Dados do cadastro completos", !faltando(a).length ], [ "Documentos assinados", !S.data.docs.some(e => e.colabId === a.id && "pendente" === e.status) ] ];
    return "foto" !== (e.bio || {}).modo && i.push([ "Rosto cadastrado", !(!t || !0 !== t.vivo) ]), 
    !1 !== (e.dispositivo || {}).exigir && i.push([ "Celular de ponto definido", !(!s || !Object.keys(s.aparelhos || {}).length) ]), 
    i;
}

function blocoIntegracao(a) {
    if (!a.portal || !a.portal.ativo) return "";
    const e = etapasIntegracaoRH(a), o = e.filter(a => a[1]).length;
    return `<div style="margin-bottom:14px;padding:12px;border:1px solid var(--line);border-radius:10px"><b>Integração: ${o} de ${e.length} etapas</b><div class="bar" style="margin:8px 0 6px"><i style="width:${o / e.length * 100}%"></i></div><div class="hint">${e.map(([a, e]) => `${e ? "✓" : "○"} ${a}`).join(" · ")}</div></div>`;
}

const ACAO_INTEG = {
    "Boas-vindas lidas": "ler as boas-vindas",
    "Regras assinadas": "assinar as regras",
    "Aviso de privacidade aceito": "aceitar o aviso de privacidade",
    "Dados do cadastro completos": "completar os dados do cadastro",
    "Documentos assinados": "assinar os documentos enviados",
    "Rosto cadastrado": "cadastrar o rosto",
    "Celular de ponto definido": "definir o celular de ponto"
};

function acompanhamentoIntegracao(a, e) {
    const o = ativos().filter(a => a.portal && a.portal.ativo && "pj" !== a.tipo).map(a => {
        const e = etapasIntegracaoRH(a);
        return {
            c: a,
            e: e,
            ok: e.filter(a => a[1]).length
        };
    }).sort((a, e) => a.ok / a.e.length - e.ok / e.e.length || a.c.nome.localeCompare(e.c.nome)), t = o.filter(a => a.ok < a.e.length), s = document.createElement("section");
    s.className = "panel", a.appendChild(s), s.innerHTML = `<div class="row" style="margin-bottom:8px"><h2 style="margin:0">Acompanhamento</h2><span class="sp"></span>${o.length ? `<span class="pill ${t.length ? "warn" : "ok"}">${o.length - t.length} de ${o.length} concluíram</span>` : ""}${e && t.length ? `<button class="btn sec sm" id="ig-lt">Lembrar ${t.length} pelo chat</button>` : ""}</div>\n    ${o.length ? `<div class="tbl-wrap"><table><thead><tr><th>Funcionário</th><th>Progresso</th><th>O que falta</th></tr></thead><tbody>${o.map(a => `<tr><td><b>${esc(a.c.nome)}</b></td><td style="min-width:130px"><div class="bar"><i style="width:${a.ok / a.e.length * 100}%"></i></div><div class="hint">${a.ok} de ${a.e.length}</div></td><td class="hint">${a.ok === a.e.length ? '<span class="pill ok">Tudo pronto</span>' : esc(a.e.filter(a => !a[1]).map(a => ACAO_INTEG[a[0]] || a[0]).join(", "))}</td></tr>`).join("")}</tbody></table></div>` : '<div class="empty">Ninguém tem acesso ao portal ainda. Libere o acesso em Portal do colaborador > Acessos.</div>'}`;
    const i = $("#ig-lt", s);
    i && (i.onclick = () => {
        t.forEach(a => S.data.chat.push({
            id: uid(),
            colabId: a.c.id,
            de: "rh",
            texto: `Olá, ${a.c.nome.split(" ")[0]}! Faltam estas etapas da sua integração no portal: ${a.e.filter(a => !a[1]).map(a => ACAO_INTEG[a[0]] || a[0]).join(", ")}. Abra o portal e conclua em "Sua integração", na tela inicial. Obrigado!`,
            em: (new Date).toISOString(),
            por: S.user.nome,
            lido: !1
        })), save("chat"), audit(`Lembrou ${t.length} funcionário(s) de concluir a integração`), 
        toast(`Lembrete enviado para ${t.length} funcionário(s).`);
    });
}

function painelIntegracao(a, e) {
    const o = {
        ...INTEGRACAO_PADRAO,
        ...S.data.config.integracao || {}
    };
    a.innerHTML = `<section class="panel"><h2>Integração do funcionário novo</h2><p class="hint" style="margin-top:0">No primeiro acesso ao portal, o funcionário passa por um roteiro: lê as boas-vindas, assina as regras da empresa com selfie, aceita o aviso de privacidade, completa os dados, cadastra o rosto e o celular. Você acompanha o andamento na ficha de cada um.</p>\n    <div class="fld"><label for="ig-b">Mensagem de boas-vindas</label><textarea class="inp" id="ig-b" style="min-height:110px" ${e ? "" : "disabled"}>${esc(o.boasVindas)}</textarea></div>\n    <div class="fld"><label for="ig-r">Regras da empresa (o funcionário assina)</label><textarea class="inp" id="ig-r" style="min-height:200px" ${e ? "" : "disabled"}>${esc(o.regras)}</textarea></div>\n    ${e ? '<div class="row end"><button class="btn" id="ig-ok">Salvar</button></div>' : ""}</section>`;
    const t = $("#ig-ok", a);
    t && (t.onclick = () => {
        S.data.config.integracao = {
            boasVindas: $("#ig-b", a).value.trim(),
            regras: $("#ig-r", a).value.trim()
        }, save("config"), audit("Alterou o roteiro de integração"), toast("Integração salva.");
    }), acompanhamentoIntegracao(a, e);
}

function secaoPix(a) {
    const e = NEXUM.pix || {}, o = document.createElement("section");
    if (o.className = "panel", a.appendChild(o), !e.chave) return void (o.innerHTML = '<h2>Pagar por PIX</h2><p class="hint" style="margin:0">O pagamento por PIX ainda não foi configurado pelo fornecedor do sistema. Fale com o suporte para renovar.</p>');
    const t = (a = S.pixPlano || (NEXUM.planos[S.tenant.plano] ? S.tenant.plano : "profissional"), s = S.pixMeses || 1) => {
        const i = S.pixRs ?? !!S.tenant.recrutamento;
        S.pixPlano = a, S.pixMeses = s;
        const n = NEXUM.planos[a], r = (n.preco + (i ? NEXUM.recrutamento.preco : 0)) * s, d = pixCodigo({
            chave: e.chave,
            nome: e.nome,
            cidade: e.cidade,
            valor: r,
            txid: S.tenant.id,
            desc: `${n.nome}${i ? "+RS" : ""} ${s}m`
        });
        o.innerHTML = `<h2>Pagar por PIX</h2><div class="grid"><div class="fld"><label for="px-p">Plano</label><select class="inp" id="px-p">${opts(Object.entries(NEXUM.planos).map(([a, e]) => [ a, `${e.nome} — ${brl(e.preco)}/mês` ]), a)}</select></div>\n      <div class="fld"><label for="px-m">Período</label><select class="inp" id="px-m">${opts([ [ 1, "1 mês" ], [ 3, "3 meses" ], [ 6, "6 meses" ], [ 12, "12 meses" ] ], s)}</select></div>\n      <label class="row full" style="gap:8px;align-items:center"><input type="checkbox" id="px-rs" ${i ? "checked" : ""}> <span><b>Adicionar ${NEXUM.recrutamento.nome}</b> (+${brl(NEXUM.recrutamento.preco)}/mês)</span></label></div>\n      <div class="pix-box"><div class="pix-qr" aria-label="QR Code PIX">${pixQR(d)}</div><div style="flex:1;min-width:220px"><div class="hint">Valor</div><div style="font-size:28px;font-weight:700">${brl(r)}</div>\n        <p class="hint">Abra o app do seu banco, escolha PIX e leia o QR Code, ou use o "copia e cola". A identificação da sua empresa (${esc(S.tenant.id)}) já vai no pagamento.</p>\n        <div class="row"><button class="btn sec" id="px-cp">Copiar código PIX</button><button class="btn" id="px-ja">Já paguei</button></div></div></div>\n      <p class="note">Depois do pagamento, clique em "Já paguei": o fornecedor confere e libera o período. Recebedor: ${esc(e.nome)}.</p>`, 
        $("#px-p", o).onchange = a => t(a.target.value, s), $("#px-m", o).onchange = e => t(a, +e.target.value), 
        $("#px-rs", o).onchange = e => {
            S.pixRs = e.target.checked, t(a, s);
        }, $("#px-cp", o).onclick = () => navigator.clipboard.writeText(d).then(() => toast("Código PIX copiado."), () => toast("Não foi possível copiar.", !0)), 
        $("#px-ja", o).onclick = async () => {
            const e = {
                plano: a,
                meses: s,
                valor: r,
                recrutamento: i,
                em: (new Date).toISOString(),
                por: S.user.nome,
                status: "informado"
            };
            try {
                FB_ON ? await FB.db.doc(`tenants/${S.tenant.id}/meta/pix`).set(e) : (S.data.config.pixInformado = e, 
                save("config")), audit(`Informou pagamento PIX de ${brl(r)} (${n.nome}${i ? " + Recrutamento" : ""}, ${s} ${s > 1 ? "meses" : "mês"})`), 
                toast("Obrigado! Assim que o pagamento for confirmado, o período é liberado.");
            } catch (a) {
                toast("Não foi possível avisar agora. Tente de novo.", !0);
            }
        };
    };
    t();
}

function vConfig(a, e = S.cfgAba || "empresa") {
    S.cfgAba = null;
    a.innerHTML = `<div class="tabs">${[ [ "empresa", "Empresa" ], [ "jornada", "Escalas e feriados" ], [ "integracao", "Integração" ], [ "usuarios", "Usuários" ], [ "contab", "Contabilidade" ], [ "tabelas", "Tabelas legais" ], [ "plano", "Plano" ], [ "integ", "Integrações" ], [ "dados", "Dados e backup" ], [ "audit", "Auditoria" ] ].map(([a, o]) => `<button class="${a === e ? "on" : ""}" data-a="${a}">${o}</button>`).join("")}</div><div id="cf"></div>`, 
    $$(".tabs button", a).forEach(e => e.onclick = () => vConfig(a, e.dataset.a));
    const o = $("#cf", a), t = S.data.config, s = podeEditar();
    if ("contab" === e) return cfgContab(o);
    if ("empresa" === e) {
        const e = t.empresa || {};
        o.innerHTML = `<section class="panel"><form id="ce" class="grid">\n      <div class="fld full"><label for="ce-n">Razão social</label><input class="inp" id="ce-n" name="nome" value="${esc(e.nome)}"></div>\n      <div class="fld"><label for="ce-c">CNPJ</label><input class="inp" id="ce-c" name="cnpj" data-mask="cnpj" value="${esc(e.cnpj)}"></div>\n      <div class="fld"><label for="ce-r">Responsável legal</label><input class="inp" id="ce-r" name="responsavel" value="${esc(e.responsavel)}"></div>\n      <div class="fld full"><label for="ce-e">Endereço</label><input class="inp" id="ce-e" name="endereco" value="${esc(e.endereco)}"></div>\n      <div class="fld"><label for="ce-ci">Cidade/UF</label><input class="inp" id="ce-ci" name="cidade" value="${esc(e.cidade)}"></div>\n      <div class="fld"><label for="ce-j">Jornada semanal (horas)</label><input class="inp" id="ce-j" type="number" min="1" max="${limiteSemanalMin() / 60}" value="${Math.min(+t.jornada || 44, limiteSemanalMin() / 60)}"></div>\n    </form>\n    <div class="logo-box"><div class="logo-prev" id="ce-lp">${e.logo ? `<img src="${e.logo}" alt="Logo da empresa">` : '<span class="hint">Sem logo</span>'}</div><div><b>Logo da empresa</b><div class="hint">Aparece no topo dos relatórios, holerites e documentos. PNG ou JPG; fundo transparente fica melhor.</div>\n      ${s ? `<div class="row" style="margin-top:8px"><label class="btn sec sm" style="cursor:pointer">Escolher imagem<input type="file" id="ce-lf" accept="image/png,image/jpeg,image/webp" hidden></label>${e.logo ? '<button class="btn ghost sm" id="ce-lx" style="color:var(--bad)">Remover</button>' : ""}</div>` : ""}</div></div><div class="row end">${s ? '<button class="btn" id="ce-ok">Salvar dados da empresa</button>' : ""}</div></section>`, 
        masks(o);
        const i = $("#ce-lf", o);
        i && (i.onchange = async () => {
            const e = i.files[0];
            if (e) try {
                const o = await lerLogo(e);
                t.empresa = {
                    ...t.empresa || {},
                    logo: o
                }, save("config"), audit("Alterou a logo da empresa"), toast("Logo salva."), vConfig(a, "empresa");
            } catch (a) {
                toast("Use uma imagem PNG, JPG ou WEBP.", !0);
            }
        });
        const n = $("#ce-lx", o);
        n && (n.onclick = () => {
            const e = {
                ...t.empresa || {}
            };
            delete e.logo, t.empresa = e, save("config"), vConfig(a, "empresa");
        });
        const r = $("#ce-ok", o);
        r && (r.onclick = () => {
            t.empresa = {
                ...formData($("#ce", o)),
                ...(t.empresa || {}).logo ? {
                    logo: t.empresa.logo
                } : {}
            }, t.jornada = Math.min(parseInt($("#ce-j", o).value) || 44, limiteSemanalMin() / 60), S.tenant.nome = t.empresa.nome || S.tenant.nome, 
            FB_ON ? FB.db.doc(`tenants/${S.tenant.id}`).update({
                nome: S.tenant.nome,
                cnpj: t.empresa.cnpj || ""
            }).catch(FB.falhou) : Store.saveTenants(Store.tenants().map(a => a.id === S.tenant.id ? S.tenant : a)), 
            save("config"), audit("Atualizou dados da empresa"), toast("Dados da empresa salvos.");
        });
    }
    if ("usuarios" === e) {
        o.innerHTML = `<section class="panel"><div class="panel-head"><h2>Quem acessa o sistema</h2><span class="sp"></span>${s ? '<button class="btn" id="u-novo">Convidar usuário</button>' : ""}</div>\n      <div class="tbl-wrap"><table><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Situação</th><th></th></tr></thead><tbody>\n      ${S.data.users.map(a => `<tr><td><b>${esc(a.nome)}</b>${a.id === S.user.id ? ' <span class="pill">Você</span>' : ""}</td><td>${esc(a.email)}</td><td>${ROLES[a.role]}</td><td>${!1 !== a.ativo ? '<span class="pill ok">Ativo</span>' : '<span class="pill mut">Bloqueado</span>'}</td>\n        <td class="n">${s && a.id !== S.user.id ? `<button class="btn ghost sm" data-tog="${a.id}">${!1 !== a.ativo ? "Bloquear" : "Reativar"}</button><button class="btn ghost sm" data-pw="${a.id}">Nova senha</button>${"gestor" === a.role && (S.data.config.lojas || []).length ? `<button class="btn ghost sm" data-lj="${a.id}">Lojas${(a.lojas || []).length ? " (" + a.lojas.length + ")" : ""}</button>` : ""}` : ""}</td></tr>`).join("")}\n      </tbody></table></div>\n      <p class="note">Administrador: acesso total. RH: todos os módulos exceto configurações. Gestor: painel, colaboradores (sem salários), ponto e ocorrências. Somente leitura: consulta.</p></section>`;
        const e = $("#u-novo", o);
        e && (e.onclick = () => modal("Convidar usuário", `\n      <div class="fld"><label for="u-n">Nome</label><input class="inp" id="u-n"></div><div class="fld"><label for="u-e">E-mail</label><input class="inp" type="email" id="u-e"></div>\n      <div class="fld"><label for="u-r">Perfil</label><select class="inp" id="u-r">${opts(Object.entries(ROLES), "rh")}</select></div>\n      <div class="fld"><label for="u-s">Senha inicial</label><input class="inp" id="u-s" value="${Math.random().toString(36).slice(2, 10)}"><span class="hint">${FB_ON ? 'O usuário entra com o e-mail e esta senha e pode trocá-la em "Esqueci minha senha".' : `Envie ao usuário junto com o código da empresa: <b>${esc(S.tenant.id)}</b>`}</span></div>`, {
            size: "sm",
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="u-ok">Criar acesso</button>',
            onMount: e => $("#u-ok", e).onclick = async () => {
                const o = $("#u-n", e).value.trim(), t = $("#u-e", e).value.trim(), s = $("#u-s", e).value;
                if (!o || !/^\S+@\S+\.\S+$/.test(t) || s.length < 6) return toast("Informe nome, e-mail válido e senha com 6+ caracteres.", !0);
                if (S.data.users.some(a => a.email.toLowerCase() === t.toLowerCase())) return toast("Já existe um usuário com este e-mail.", !0);
                if (FB_ON) {
                    const a = $("#u-ok", e);
                    a.disabled = !0;
                    try {
                        const a = await FB.criarLogin(t, s);
                        await FB.db.doc(`users/${a}`).set({
                            tenantId: S.tenant.id,
                            tipo: "rh",
                            role: $("#u-r", e).value,
                            nome: o,
                            email: t,
                            ativo: !0
                        }), S.data.users.push({
                            id: a,
                            nome: o,
                            email: t,
                            role: $("#u-r", e).value,
                            ativo: !0
                        });
                    } catch (e) {
                        return a.disabled = !1, FB.falhou(e);
                    }
                } else S.data.users.push({
                    id: uid(),
                    nome: o,
                    email: t,
                    role: $("#u-r", e).value,
                    hash: await sha(S.tenant.id + ":" + s),
                    ativo: !0
                });
                save("users"), audit(`Criou acesso para ${o}`), closeModal(), toast("Acesso criado."), 
                vConfig(a, "usuarios");
            }
        })), $$("[data-tog]", o).forEach(e => e.onclick = () => {
            const o = S.data.users.find(a => a.id === e.dataset.tog);
            o.ativo = !1 === o.ativo, save("users"), FB_ON && FB.db.doc(`users/${o.id}`).update({
                ativo: o.ativo
            }).catch(FB.falhou), audit(`${o.ativo ? "Reativou" : "Bloqueou"} o acesso de ${o.nome}`), 
            vConfig(a, "usuarios");
        }), $$("[data-lj]", o).forEach(e => e.onclick = () => escolherLojasUsuario(e.dataset.lj, () => vConfig(a, "usuarios"))), 
        $$("[data-pw]", o).forEach(a => a.onclick = async () => {
            const e = S.data.users.find(e => e.id === a.dataset.pw);
            if (FB_ON) {
                try {
                    await FB.auth.sendPasswordResetEmail(e.email), toast(`Link de nova senha enviado para ${e.email}.`), 
                    audit(`Enviou redefinição de senha para ${e.nome}`);
                } catch (a) {
                    FB.falhou(a);
                }
                return;
            }
            const o = Math.random().toString(36).slice(2, 10);
            e.hash = await sha(S.tenant.id + ":" + o), save("users"), audit(`Redefiniu a senha de ${e.nome}`), 
            modal("Nova senha gerada", `<p style="margin-top:0">Envie para ${esc(e.nome)}:</p><div class="res"><div><span class="hint">Código da empresa</span><b>${esc(S.tenant.id)}</b></div><div><span class="hint">E-mail</span><b>${esc(e.email)}</b></div><div><span class="hint">Senha</span><b>${o}</b></div></div>`, {
                size: "sm"
            });
        });
    }
    if ("tabelas" === e) {
        const e = t.tabelas || TAB_PADRAO;
        o.innerHTML = `<section class="panel"><h2>INSS — faixas progressivas</h2>\n      <div class="tbl-wrap"><table><thead><tr><th>Até (R$)</th><th class="n">Alíquota</th></tr></thead><tbody>${e.inss.map(([a, e], o) => `<tr><td><input class="inp" style="width:140px;text-align:left" data-inss="${o}" value="${String(a).replace(".", ",")}"></td><td class="n"><input class="inp" data-inssa="${o}" value="${String(r2(100 * e)).replace(".", ",")}"> %</td></tr>`).join("")}</tbody></table></div>\n      <h2 style="margin-top:22px">IRRF — tabela mensal</h2>\n      <div class="tbl-wrap"><table><thead><tr><th>Base até (R$)</th><th class="n">Alíquota</th><th class="n">Parcela a deduzir</th></tr></thead><tbody>${e.irrf.map(([a, e, o], t) => `<tr><td>${a >= 1e11 ? "Acima" : `<input class="inp" style="width:140px;text-align:left" data-irl="${t}" value="${String(a).replace(".", ",")}">`}</td><td class="n"><input class="inp" data-ira="${t}" value="${String(r2(100 * e)).replace(".", ",")}"> %</td><td class="n"><input class="inp" data-ird="${t}" value="${String(o).replace(".", ",")}"></td></tr>`).join("")}</tbody></table></div>\n      <div class="grid" style="margin-top:18px">\n        ${[ [ "ano", "Ano de referência" ], [ "salMin", "Salário mínimo" ], [ "dep", "Dedução por dependente" ], [ "simplificado", "Desconto simplificado" ], [ "redutorIsencaoAte", "Isenção total até" ], [ "redutorLimite", "Redutor parcial até" ], [ "redutorA", "Redutor: valor fixo" ], [ "redutorB", "Redutor: fator" ] ].map(([a, o]) => `<div class="fld"><label for="tb-${a}">${o}</label><input class="inp" id="tb-${a}" data-tb="${a}" value="${String(e[a]).replace(".", ",")}"></div>`).join("")}\n      </div>\n      <div class="row">${s ? '<button class="btn sec" id="tb-reset">Restaurar padrão ' + TAB_PADRAO.ano + '</button><span class="sp"></span><button class="btn" id="tb-ok">Salvar tabelas</button>' : ""}</div>\n      <p class="note">Confira os valores sempre que houver nova portaria do INSS ou alteração na legislação do IRRF. Folhas já fechadas não são recalculadas.</p></section>`;
        const i = $("#tb-ok", o);
        i && (i.onclick = () => {
            const a = JSON.parse(JSON.stringify(e));
            $$("[data-inss]", o).forEach(e => a.inss[e.dataset.inss][0] = num(e.value)), $$("[data-inssa]", o).forEach(e => a.inss[e.dataset.inssa][1] = num(e.value) / 100), 
            $$("[data-irl]", o).forEach(e => a.irrf[e.dataset.irl][0] = num(e.value)), $$("[data-ira]", o).forEach(e => a.irrf[e.dataset.ira][1] = num(e.value) / 100), 
            $$("[data-ird]", o).forEach(e => a.irrf[e.dataset.ird][2] = num(e.value)), $$("[data-tb]", o).forEach(e => a[e.dataset.tb] = num(e.value)), 
            t.tabelas = a, save("config"), audit("Atualizou tabelas INSS/IRRF"), toast("Tabelas salvas.");
        });
        const n = $("#tb-reset", o);
        n && (n.onclick = () => confirmar(`Restaurar as tabelas padrão de ${TAB_PADRAO.ano}?`, () => {
            t.tabelas = JSON.parse(JSON.stringify(TAB_PADRAO)), save("config"), audit("Restaurou tabelas padrão"), 
            vConfig(a, "tabelas");
        }));
    }
    if ("plano" === e) {
        setTimeout(() => painelIndique(o), 0), setTimeout(() => {
            const a = $("#pl-rs", o);
            a && (a.onclick = () => {
                S.pixRs = !0;
                const a = $("#px-rs", o);
                a ? (a.checked || (a.checked = !0, a.dispatchEvent(new Event("change"))), setTimeout(() => {
                    const a = $("#px-rs", o);
                    a && a.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    }), toast("Recrutamento e Seleção incluído no valor do PIX abaixo.");
                }, 50)) : window.open(`https://wa.me/55${String(NEXUM.suporte || "").replace(/\D/g, "")}?text=${encodeURIComponent("Olá! Quero adicionar o Recrutamento e Seleção à empresa " + S.tenant.nome + " (código " + S.tenant.id + ").")}`, "_blank", "noopener");
            });
        }, 0);
        const a = licenca();
        o.innerHTML = `<section class="panel"><div class="res" style="margin-bottom:20px">\n      <div><span class="hint">Plano atual</span><b>${a.plano.nome}${a.trial ? " (teste grátis)" : ""}</b></div>\n      <div><span class="hint">Válido até</span><span>${fd(S.tenant.expira)} ${a.ativa ? `<span class="pill ${a.dias <= 5 ? "warn" : "ok"}">${a.dias} dias</span>` : '<span class="pill bad">Expirado</span>'}</span></div>\n      <div><span class="hint">Colaboradores ativos</span><span>${ativos().length} de ${a.plano.limite > 9999 ? "ilimitados" : a.plano.limite}</span></div>\n      <div><span class="hint">Código da empresa</span><b>${esc(S.tenant.id)}</b></div></div>\n      <h2>Planos disponíveis</h2>\n      <div class="tbl-wrap"><table><thead><tr><th>Plano</th><th>Colaboradores</th><th class="n">Mensal</th><th></th></tr></thead><tbody>\n      ${Object.entries(NEXUM.planos).map(([a, e]) => `<tr><td><b>${e.nome}</b></td><td>${e.limite > 9999 ? "Ilimitados" : "Até " + e.limite}</td><td class="n">${brl(e.preco)}</td><td class="n">${S.tenant.plano === a ? '<span class="pill">Atual</span>' : ""}</td></tr>`).join("")}\n      <tr style="border-top:2px solid var(--line)"><td><b>${NEXUM.recrutamento.nome}</b><div class="hint">Módulo à parte: vagas, candidatos, testes e entrevista por vídeo. Sem teste grátis.</div></td><td>Vagas ilimitadas</td><td class="n">${brl(NEXUM.recrutamento.preco)}</td><td class="n">${S.tenant.recrutamento ? '<span class="pill ok">Contratado</span>' : '<button class="btn sec sm" id="pl-rs">Adicionar</button>'}</td></tr>\n      </tbody></table></div>\n      ${FB_ON ? `<p class="note" style="margin-top:18px">Para assinar ou renovar, faça o pagamento${NEXUM.linkAssinatura ? " pelo botão abaixo" : ""} e envie o comprovante${NEXUM.suporte ? " pelo WhatsApp do suporte" : " ao suporte"}. A liberação aparece aqui automaticamente, sem precisar sair do sistema.</p><div class="row">${NEXUM.linkAssinatura ? `<a class="btn" href="${esc(NEXUM.linkAssinatura)}" target="_blank" rel="noopener">Pagar assinatura</a>` : ""}${NEXUM.suporte ? `<a class="btn sec" href="https://wa.me/55${NEXUM.suporte.replace(/\D/g, "")}?text=${encodeURIComponent("Olá! Quero assinar/renovar o NEXUM RH. Empresa: " + S.tenant.nome + " (código " + S.tenant.id + ")")}" target="_blank" rel="noopener">Falar com o suporte</a>` : ""}</div></section>` : `\n      <div class="fld" style="margin-top:20px;max-width:420px"><label for="pl-key">Chave de ativação</label><input class="inp" id="pl-key" placeholder="NXM-XXXX-XXXX-XXXX"><span class="hint">Recebida após a confirmação do pagamento.</span></div>\n      <div class="row">${NEXUM.linkAssinatura ? `<a class="btn sec" href="${esc(NEXUM.linkAssinatura)}" target="_blank" rel="noopener">Assinar ou renovar</a>` : ""}<button class="btn" id="pl-at">Ativar chave</button></div></section>`}`;
        const e = $("#pl-at", o);
        e && (e.onclick = () => {
            if (FB_ON) return toast("Com a assinatura online, a renovação é liberada pela NEXUM assim que o pagamento é confirmado. Envie o comprovante ao suporte.");
            (async () => {
                const a = await nxValidarChaveServidor($("#pl-key", o).value, S.tenant.id);
                if (void 0 === a) return;
                if (!a) return toast("Chave inválida para esta empresa. Confira os caracteres.", !0);
                Object.assign(S.tenant, {
                    plano: a.plano,
                    trial: !1,
                    expira: iso(addD(pd(S.tenant.expira) > hoje() ? pd(S.tenant.expira) : hoje(), a.dias))
                }), Store.saveTenants(Store.tenants().map(a => a.id === S.tenant.id ? S.tenant : a)), 
                audit(`Ativou chave: ${NEXUM.planos[a.plano].nome} por ${a.dias} dias`), toast("Licença ativada."), 
                S.view = "config", renderApp();
            })();
        }), secaoPix(o);
    }
    if ("dados" === e) {
        o.innerHTML = `<section class="panel"><h2>Backup</h2><p class="hint" style="margin-top:0">Baixe uma cópia completa dos dados desta empresa em JSON. Recomendado ao menos uma vez por semana.</p>\n      <div class="row"><label class="row hint" style="gap:6px;margin-right:10px"><input type="checkbox" id="bk-auto" ${!1 !== S.data.config.backupAuto ? "checked" : ""}> Baixar automaticamente toda semana</label><button class="btn" id="bk-exp">Baixar backup</button>${s ? '<label class="btn sec" style="cursor:pointer">Restaurar backup<input type="file" id="bk-imp" accept=".json,application/json" hidden></label>' : ""}</div></section>\n      <section class="panel"><h2>Encerrar conta</h2><p class="hint" style="margin-top:0">Apaga definitivamente todos os dados desta empresa neste dispositivo. Baixe um backup antes.</p>\n      ${s ? '<button class="btn danger" id="bk-del">Apagar todos os dados</button>' : ""}</section>`, 
        $("#bk-exp", o).onclick = () => {
            fazerBackup(), toast("Backup baixado.");
        };
        const a = $("#bk-auto", o);
        a && (a.onchange = () => {
            S.data.config.backupAuto = a.checked, save("config"), toast(a.checked ? "Backup automático ligado." : "Backup automático desligado.");
        });
        const e = $("#bk-imp", o);
        e && (e.onchange = async a => {
            const e = a.target.files[0];
            if (e) try {
                const a = JSON.parse(await e.text());
                if ("NEXUM RH" !== a.produto || !a.dados) throw new Error;
                confirmar(`Restaurar o backup de ${new Date(a.exportadoEm).toLocaleString("pt-BR")}? Os dados atuais serão substituídos.`, () => {
                    COLS.forEach(e => {
                        void 0 !== a.dados[e] && (S.data[e] = a.dados[e], save(e));
                    }), S.data.users.some(a => a.id === S.user.id) || (S.data.users.push(S.user), save("users")), 
                    audit("Restaurou backup"), toast("Backup restaurado."), go("dash");
                }, "Restaurar");
            } catch (a) {
                toast("Arquivo inválido. Selecione um backup gerado pelo NEXUM RH.", !0);
            }
        });
        const t = $("#bk-del", o);
        t && (t.onclick = () => confirmar(`Apagar todos os dados de <b>${esc(S.tenant.nome)}</b>? Esta ação não pode ser desfeita.`, () => {
            if (FB_ON) return COLS.filter(a => ![ "config", "users" ].includes(a)).forEach(a => Store.set(S.tenant.id, a, [])), 
            audit("Apagou todos os dados"), toast("Dados apagados. Para encerrar a conta, fale com o suporte.");
            Store.wipe(S.tenant.id), Store.saveTenants(Store.tenants().filter(a => a.id !== S.tenant.id)), 
            sair(), toast("Dados apagados.");
        }, "Apagar tudo", !0));
    }
    if ("jornada" === e && (!t.jornadaConferida && podeEditar() && (t.jornadaConferida = !0, 
    save("config")), painelJornada(o, () => vConfig(a, "jornada"))), "integracao" === e && painelIntegracao(o, podeEditar() && can("admin", "rh")), 
    "integ" === e && (o.innerHTML = `<section class="panel"><h2>Inteligência artificial (Groq)</h2><p class="hint" style="margin-top:0">A IA do NEXUM RH já vem ligada pelo servidor, sem precisar de chave. Só preencha a chave se quiser usar uma conta própria da Groq (crie em <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a>); ela fica salva só neste computador e nunca vai para o banco de dados.</p>\n      <div class="grid"><div class="fld"><label for="ia-k">Chave da API</label><input class="inp" id="ia-k" type="password" value="${esc(localStorage.getItem("nexum:iaKey") || "")}" placeholder="Opcional: gsk_..." autocomplete="off"></div>\n      <div class="fld"><label for="ia-mo">Modelo</label><select class="inp" id="ia-mo">${opts([ [ "openai/gpt-oss-120b", "GPT-OSS 120B (recomendado)" ], [ "llama-3.3-70b-versatile", "Llama 3.3 70B" ], [ "openai/gpt-oss-20b", "GPT-OSS 20B (mais rápido)" ] ], iaModelo())}</select></div></div>\n      <div class="row"><button class="btn sec" id="ia-t">Testar</button><span class="sp"></span><button class="btn" id="ia-s">Salvar</button></div><div id="ia-r" style="margin-top:10px"></div></section>`, 
    $("#ia-s", o).onclick = () => {
        localStorage.setItem("nexum:iaKey", $("#ia-k", o).value.trim()), localStorage.setItem("nexum:iaModelo", $("#ia-mo", o).value), 
        toast("Integração salva neste computador.");
    }, $("#ia-t", o).onclick = async () => {
        localStorage.setItem("nexum:iaKey", $("#ia-k", o).value.trim()), localStorage.setItem("nexum:iaModelo", $("#ia-mo", o).value), 
        $("#ia-r", o).innerHTML = '<span class="hint">Testando…</span>';
        try {
            const a = await perguntarIA([ {
                role: "user",
                content: "Responda só: OK"
            } ], "Responda em português.");
            $("#ia-r", o).innerHTML = `<span class="pill ok">Conectado: ${esc(a.slice(0, 40))}</span>`;
        } catch (a) {
            $("#ia-r", o).innerHTML = `<span class="pill bad">${esc("SEM_CHAVE" === a.message ? "Informe a chave." : a.message)}</span>`;
        }
    }), "audit" === e) {
        const a = S.data.audit.slice(0, 200);
        o.innerHTML = a.length ? `<div class="tbl-wrap"><table><thead><tr><th>Quando</th><th>Quem</th><th>Ação</th></tr></thead><tbody>${a.map(a => `<tr><td style="white-space:nowrap">${new Date(a.em).toLocaleString("pt-BR")}</td><td>${esc(a.por)}</td><td>${esc(a.acao)}</td></tr>`).join("")}</tbody></table></div>` : '<div class="panel empty">Nenhuma ação registrada ainda.</div>';
    }
}

const SEGREDO = "", PL_COD = {
    essencial: "ES",
    profissional: "PR",
    empresa: "EM"
};

function h4(a) {
    let e = 2166136261;
    for (const o of a) e ^= o.charCodeAt(0), e = Math.imul(e, 16777619) >>> 0;
    return (e % 1679616).toString(36).toUpperCase().padStart(4, "0");
}

function validarChave(a, e) {
    if (!SEGREDO) return null;
    const o = String(a).trim().toUpperCase().match(/^NXM-([A-Z]{2})([0-9A-Z]{2})-([0-9A-Z]{4})-([0-9A-Z]{4})$/);
    if (!o) return null;
    const t = Object.keys(PL_COD).find(a => PL_COD[a] === o[1]);
    return t ? o[3] !== h4(e) || o[4] !== h4(o[1] + o[2] + o[3] + SEGREDO) ? null : {
        plano: t,
        dias: 30 * parseInt(o[2], 36)
    } : null;
}

document.documentElement.dataset.theme = localStorage.getItem("nexum:tema") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"), 
function a() {
    let e = "";
    if (FIREBASE_CONFIG.apiKey && "file:" === location.protocol ? e = "Você abriu o arquivo direto do computador. O Firebase só funciona com o sistema hospedado (ex.: GitHub Pages). Aqui ele roda em modo local, com dados só neste navegador." : !DEMO && FIREBASE_CONFIG.apiKey && "undefined" == typeof firebase && (e = "Não foi possível carregar o Firebase. Verifique a internet e recarregue a página."), 
    !e) return;
    const o = document.createElement("div");
    o.setAttribute("role", "alert"), o.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:90;background:#B42318;color:#fff;font:600 14px/1.4 system-ui,sans-serif;padding:10px 44px 10px 16px;text-align:center", 
    o.innerHTML = e + '<button aria-label="Fechar aviso" style="position:absolute;right:10px;top:6px;background:none;border:0;color:#fff;font-size:22px;cursor:pointer">×</button>', 
    o.querySelector("button").onclick = () => o.remove(), document.body.appendChild(o);
}(), function a() {
    try {
        Store.tenants().some(a => "demo" === a.id) && (Store.wipe("demo"), Store.saveTenants(Store.tenants().filter(a => "demo" !== a.id)));
    } catch (a) {}
}(), function a() {
    if (FB_ON) return renderAuth(), void FB.auth.onAuthStateChanged(a => {
        FB.criando || (a && !S.user ? fbEntrarRH(a) : !a && S.user ? (S.tenant = S.user = null, 
        FB.fechar(), renderAuth()) : a && S.user && (S.user.uid || S.user.id) && a.uid !== (S.user.uid || S.user.id) && (toast("Outra conta entrou no NEXUM RH em outra aba. Recarregando para continuar com a conta certa…", !0), 
        setTimeout(() => location.reload(), 1800)));
    });
    try {
        const a = JSON.parse(sessionStorage.getItem("nexum:sess") || "null");
        if (a) {
            const e = Store.tenants().find(e => e.id === a.t), o = e && Store.get(e.id, "users", []).find(e => e.id === a.u && !1 !== e.ativo);
            if (o) return entrar(e, o);
        }
    } catch (a) {}
    if (DEMO) return iniciarDemo();
    renderAuth();
}();

const PAY = {
    url: null,
    prom: null,
    preco: {
        essencial: 99,
        profissional: 299,
        empresa: 499,
        recrutamento: 289
    }
};

function payURL() {
    return FB_ON ? null !== PAY.url ? Promise.resolve(PAY.url) : PAY.prom = PAY.prom || Promise.all([ FB.db.doc("plataforma/publico").get().catch(() => null), FB.db.doc("plataforma/asaas").get().catch(() => null) ]).then(([a, e]) => {
        const o = e && e.exists ? e.data() : {};
        return o.precos && Object.assign(PAY.preco, o.precos), PAY.url = String(a && a.exists && a.data().asaasUrl || o.ativo && o.conector || "").replace(/\/+$/, ""), 
        PAY.url;
    }) : Promise.resolve("");
}

async function payCall(a) {
    const e = await payURL();
    if (!e) throw new Error("O pagamento on-line ainda não está disponível. Fale com a NEXUM.");
    const o = FB.auth.currentUser ? await FB.auth.currentUser.getIdToken() : "";
    let t;
    try {
        t = await fetch(e + "/api/cobrar", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...o ? {
                    Authorization: "Bearer " + o
                } : {}
            },
            body: JSON.stringify(a)
        });
    } catch (a) {
        throw new Error("Sem conexão com o pagamento agora. Tente de novo em instantes.");
    }
    const s = await t.json().catch(() => ({}));
    if (!t.ok) {
        const a = new Error(s.erro || "Não foi possível gerar o pagamento.");
        throw a.codigo = s.codigo, a;
    }
    return s;
}

async function paySituacao(a) {
    try {
        const e = await payURL(), o = await fetch(e + "/api/cobranca?id=" + encodeURIComponent(a));
        return o.ok ? o.json() : null;
    } catch (a) {
        return null;
    }
}

function payCopiar(a, e) {
    (navigator.clipboard ? navigator.clipboard.writeText(a) : Promise.reject()).then(() => toast(e)).catch(() => nxPrompt("Copie:", a));
}

function payTela(a, e) {
    modal(e || "Pagamento", `<div class="pay-box"><div class="pay-v"><span>Valor</span><b>${brl(+a.valor || 0)}</b><small>vence em ${fd(a.vencimento)}</small></div>\n    ${a.pix && a.pix.img ? `<div class="pay-qr"><img src="data:image/png;base64,${a.pix.img}" alt="QR Code do PIX" width="220" height="220"><p class="hint" style="margin:6px 0 0">Abra o app do banco, escolha <b>PIX &gt; Ler QR Code</b>.</p></div>` : ""}\n    ${a.pix && a.pix.copia ? `<div class="fld" style="margin-top:10px"><label for="py-c">PIX copia e cola</label><div class="row" style="gap:6px"><input class="inp" id="py-c" readonly value="${esc(a.pix.copia)}"><button class="btn" id="py-cc">Copiar</button></div></div>` : ""}\n    <div class="row" style="gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px"><a class="btn sec" href="${esc(a.fatura)}" target="_blank" rel="noopener">Pagar com cartão ou boleto</a></div>\n    <p class="pay-st" id="py-st" role="status"><span class="pay-dot"></span> Aguardando o pagamento. A liberação é automática: no PIX, leva poucos segundos.</p></div>`, {
        foot: '<button class="btn sec" data-close>Fechar</button>',
        onMount: e => {
            const o = $("#py-cc", e);
            o && (o.onclick = () => payCopiar(a.pix.copia, "PIX copia e cola copiado. Cole no app do banco."));
            let t = 0;
            const s = async () => {
                if (!document.body.contains(e) || t++ > 360) return;
                const o = await paySituacao(a.id);
                if (o && o.pago) {
                    const o = $("#py-st", e);
                    o && (o.className = "pay-st ok", o.innerHTML = "✅ Pagamento confirmado! Obrigado. O plano já foi renovado."), 
                    toast("Pagamento confirmado. Obrigado!");
                    try {
                        audit(`Pagamento confirmado pelo Asaas: ${brl(+a.valor || 0)}`);
                    } catch (a) {}
                } else setTimeout(s, 5e3);
            };
            setTimeout(s, 4e3);
        }
    });
}

function pagarPlano(a = {}) {
    if (!FB_ON || !S.tenant) return;
    const e = PAY.preco, o = [ "essencial", "profissional", "empresa" ].includes(S.tenant.plano) ? S.tenant.plano : "essencial", t = String(S.tenant.cnpj || "").replace(/\D/g, "").length < 11;
    modal("Pagar o NEXUM RH", `<p class="hint" style="margin-top:0">Escolha o plano e o período. Você paga com <b>PIX, boleto ou cartão</b>, e a liberação é automática assim que o pagamento é confirmado.</p>\n    <div class="grid"><div class="fld"><label for="pp-p">Plano</label><select class="inp" id="pp-p">${opts([ "essencial", "profissional", "empresa" ].map(a => [ a, `${NEXUM.planos[a].nome} · ${brl(e[a])}/mês` ]), a.plano || o)}</select></div>\n    <div class="fld"><label for="pp-m">Período</label><select class="inp" id="pp-m">${opts([ [ 1, "1 mês" ], [ 3, "3 meses" ], [ 6, "6 meses" ], [ 12, "12 meses" ] ], a.meses || 1)}</select></div></div>\n    <label class="row" style="gap:8px"><input type="checkbox" id="pp-rs" ${S.tenant.recrutamento ? "checked" : ""}> + Recrutamento e Seleção (${brl(e.recrutamento)}/mês)</label>\n    <div class="fld" id="pp-dw" ${t ? "" : "hidden"} style="margin-top:10px"><label for="pp-d">CNPJ (ou CPF) da empresa</label><input class="inp" id="pp-d" inputmode="numeric" placeholder="Obrigatório para emitir a cobrança"></div>\n    <div class="pay-tot"><span>Total</span><b id="pp-t"></b></div><p class="hint" id="pp-x" style="margin:0"></p>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pp-ok">Gerar pagamento</button>',
        onMount: a => {
            const o = () => {
                const o = +$("#pp-m", a).value, t = (e[$("#pp-p", a).value] + ($("#pp-rs", a).checked ? e.recrutamento : 0)) * o;
                $("#pp-t", a).textContent = brl(t);
                const s = S.tenant.trial ? "" : pd(S.tenant.expira) >= hoje() ? `O novo período começa em ${addD(pd(S.tenant.expira), 1).toLocaleDateString("pt-BR")}, depois do vencimento atual.` : "O novo período começa no dia do pagamento.";
                $("#pp-x", a).textContent = s;
            };
            [ "#pp-p", "#pp-m", "#pp-rs" ].forEach(e => $(e, a).onchange = o), o(), $("#pp-ok", a).onclick = async () => {
                const e = $("#pp-ok", a), o = ($("#pp-d", a).value || "").replace(/\D/g, "");
                if (!$("#pp-dw", a).hidden && ![ 11, 14 ].includes(o.length)) return toast("Informe o CNPJ ou CPF da empresa.", !0);
                e.disabled = !0, e.textContent = "Gerando…";
                try {
                    const e = {
                        tipo: "rh",
                        tid: S.tenant.id,
                        plano: $("#pp-p", a).value,
                        meses: +$("#pp-m", a).value,
                        rs: $("#pp-rs", a).checked,
                        ...o ? {
                            doc: o
                        } : {}
                    }, t = await payCall(e);
                    o && (S.tenant.cnpj = o), audit(`Gerou o pagamento do plano (${NEXUM.planos[e.plano].nome}, ${e.meses} mês(es)) · ${brl(t.valor)}`), 
                    closeModal(), payTela(t, "Pagar o NEXUM RH");
                } catch (o) {
                    e.disabled = !1, e.textContent = "Gerar pagamento", "sem_doc" === o.codigo && ($("#pp-dw", a).hidden = !1, 
                    $("#pp-d", a).focus()), toast(o.message, !0);
                }
            };
        }
    });
}

{
    const a = painelMP;
    painelMP = async function(e) {
        if (!FB_ON || !S.tenant || S.user.contador || "admin" !== S.user.role || $("#mp-p", e)) return;
        if (!await payURL()) return a(e);
        if ($("#mp-p", e)) return;
        const o = $("#cf", e) || e;
        let t = [];
        try {
            t = (await FB.db.collection("cobrancas").where("tid", "==", S.tenant.id).get()).docs.map(a => ({
                id: a.id,
                ...a.data()
            })).filter(a => [ "PENDING", "OVERDUE" ].includes(a.status)).sort((a, e) => (e.criadaEm || "").localeCompare(a.criadaEm || ""));
        } catch (a) {}
        $("#mp-p", e) || (o.insertAdjacentHTML("afterbegin", `<section class="panel" id="mp-p" style="border-color:var(--pri)"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><b>Pague com PIX, boleto ou cartão</b><div class="hint">A liberação é automática assim que o pagamento é confirmado (no PIX, em segundos). Sem precisar mandar comprovante.</div></div><button class="btn" id="mp-go">Pagar agora</button></div>\n    ${t.length ? `<div style="margin-top:10px">${t.map(a => `<div class="row" style="gap:8px;padding:8px 0;border-top:1px solid var(--line);flex-wrap:wrap"><span style="flex:1;min-width:200px">${esc(a.descricao || "Cobrança")}<div class="hint">${brl(+a.valor || 0)} · vence em ${fd(a.vencimento)}${"OVERDUE" === a.status ? ' · <b style="color:var(--bad)">vencida</b>' : ""}</div></span><a class="btn sec sm" href="${esc(a.fatura)}" target="_blank" rel="noopener">Pagar esta</a></div>`).join("")}</div>` : ""}</section>`), 
        $("#mp-go", o).onclick = () => pagarPlano());
    };
}

{
    const a = telaBloqueio;
    telaBloqueio = function(e) {
        a(e), !e.manual && can("admin") && FB_ON && payURL().then(a => {
            if (!a) return;
            const e = $$("#root a.btn").find(a => /Pagar agora/.test(a.textContent)), o = '<button class="btn" id="bq-pay">Pagar agora (PIX, boleto ou cartão)</button>';
            if (e) e.outerHTML = o; else {
                const a = $("#root .row");
                a && a.insertAdjacentHTML("afterbegin", o);
            }
            const t = $("#bq-pay");
            t && (t.onclick = () => pagarPlano());
        });
    };
}

function supPagCard(a) {
    return `<div class="sp-pg"><b>💳 ${brl(+a.valor || 0)}</b><span>vence em ${fd(a.vencimento)}</span><div class="sp-pg-b"><a href="${esc(a.fatura)}" target="_blank" rel="noopener">Pagar agora</a>${a.pix ? `<button type="button" data-sppix="${esc(a.pix)}">Copiar PIX</button>` : ""}</div></div>`;
}

function rhTercPagar(a, e) {
    payURL().then(o => {
        o && can("admin", "rh") && (e.forEach(e => {
            const o = e.candidatos || [], t = o.filter(a => "contratado" !== a.status).length, s = o.filter(a => "contratado" === a.status).length, i = t * TERC.porCandidato + s * TERC.porContratado - (e.pagamentos || []).reduce((a, e) => a + (+e.valor || 0), 0), n = $$("div", a).find(o => o.parentElement === a && o.textContent.includes(e.numero || "§§"));
            !n || i < 5 || n.querySelector("[data-tpg]") || n.insertAdjacentHTML("beforeend", `<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap;align-items:center"><span class="hint" style="flex:1">Valor em aberto desta seleção: <b>${brl(i)}</b></span><button class="btn sm" data-tpg="${e.id}">Pagar ${brl(i)}</button></div>`);
        }), $$("[data-tpg]", a).forEach(a => a.onclick = async () => {
            a.disabled = !0;
            try {
                payTela(await payCall({
                    tipo: "rst",
                    id: a.dataset.tpg
                }), "Pagar a seleção terceirizada");
            } catch (e) {
                if ("sem_doc" === e.codigo) {
                    const e = await nxPrompt("Informe o CNPJ ou CPF da empresa (obrigatório para a cobrança):");
                    if (e) try {
                        payTela(await payCall({
                            tipo: "rst",
                            id: a.dataset.tpg,
                            doc: e
                        }), "Pagar a seleção terceirizada");
                    } catch (a) {
                        toast(a.message, !0);
                    }
                } else toast(e.message, !0);
            }
            a.disabled = !1;
        }));
    });
}
