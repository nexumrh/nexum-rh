{
    const t = save;
    save = function(e) {
        if ("vagas" === e) try {
            const t = S.data.config.lojas || [];
            (S.data.vagas || []).forEach(e => {
                const o = t.find(t => t.id === e.lojaId);
                if (o && +o.lat && +o.lng && isFinite(+o.lat) && isFinite(+o.lng)) {
                    const t = {
                        lat: Math.round(100 * +o.lat) / 100,
                        lng: Math.round(100 * +o.lng) / 100
                    };
                    e.geo && e.geo.lat === t.lat && e.geo.lng === t.lng || (e.geo = t);
                } else e.geo && delete e.geo;
            });
        } catch (t) {
            console.warn(t);
        }
        return t.apply(this, arguments);
    };
}

const RET37_K = [ "preco", "tempo", "recurso", "dificil", "fechou", "outro_sistema", "outro" ];

async function ret37Cfg() {
    try {
        const t = await FB.db.doc("plataforma/retencao").get();
        return t.exists ? t.data() : {};
    } catch (t) {
        return {};
    }
}

function ret37Oferta(t, e) {
    const o = t[e] || {}, a = num(o.desconto), n = Math.max(1, parseInt(o.meses) || 3);
    return !1 === o.ativo ? null : ("preco" === e || "outro_sistema" === e) && a > 0 ? {
        tipo: e,
        desconto: a,
        meses: n,
        titulo: `${a}% de desconto nos próximos ${n} meses`,
        texto: o.texto || ("preco" === e ? "Para você continuar com o NEXUM, aplicamos o desconto nas próximas mensalidades. Nada muda no sistema." : "Antes de trocar de sistema, fique com o NEXUM com desconto. Se faltar algo, a equipe ajuda a configurar."),
        botao: "Quero o desconto"
    } : "tempo" === e ? {
        tipo: e,
        titulo: "Que tal a gente implantar com você?",
        texto: o.texto || "Nossa equipe faz a implantação junto com você numa chamada de 1 hora, sem custo: cadastro da equipe, escalas e portal funcionando.",
        botao: "Quero a implantação assistida"
    } : "dificil" === e ? {
        tipo: e,
        titulo: "Treinamento ao vivo, sem custo",
        texto: o.texto || "Marcamos um treinamento pelo Google Meet para você e para quem usa o sistema, no horário que preferir.",
        botao: "Quero o treinamento"
    } : "recurso" === e ? {
        tipo: e,
        titulo: "Conta pra gente o que faltou",
        texto: o.texto || "Muitos recursos já existem e só estão em outro lugar do menu. O que não existe entra na fila de desenvolvimento. Um consultor fala com você hoje.",
        botao: "Quero falar com um consultor"
    } : null;
}

{
    const t = cancelarAssinatura;
    cancelarAssinatura = async function() {
        const e = await t.apply(this, arguments);
        try {
            const t = [ ...document.querySelectorAll(".modal") ].pop(), o = t && $("#cc-ok", t);
            if (!o || o.dataset.r37) return e;
            o.dataset.r37 = 1;
            const a = o.onclick, n = ret37Cfg();
            o.onclick = async function(e) {
                const s = $('input[name="cc-m"]:checked', t);
                if (!s || S._ret37) return a.call(this, e);
                const r = RET37_K[+s.value], i = ret37Oferta(await n, r);
                if (!i) return a.call(this, e);
                S._ret37 = 1;
                const c = $(".modal-b", t) || t, l = o.parentElement;
                [ ...c.children ].forEach(t => {
                    t.dataset.r37h = t.style.display || "-", t.style.display = "none";
                }), c.insertAdjacentHTML("afterbegin", `<div id="r37-of" style="text-align:center;padding:8px 4px"><div style="font-size:40px;line-height:1">🤝</div><h3 style="margin:8px 0 6px;font-size:20px">${esc(i.titulo)}</h3><p style="margin:0 auto 6px;max-width:46ch">${esc(i.texto)}</p><p class="hint" style="margin:0">Se aceitar, a assinatura continua normalmente e a equipe NEXUM fala com você pelo WhatsApp.</p></div>`), 
                o.style.display = "none", l.insertAdjacentHTML("beforeend", `<button class="btn ghost" id="r37-n">Cancelar mesmo assim</button><button class="btn" id="r37-s">${esc(i.botao)}</button>`), 
                $("#r37-n", t).onclick = () => {
                    $("#r37-of", t).remove(), [ ...c.children ].forEach(t => {
                        t.dataset.r37h && (t.style.display = "-" === t.dataset.r37h ? "" : t.dataset.r37h, 
                        delete t.dataset.r37h);
                    }), $("#r37-n", t).remove(), $("#r37-s", t).remove(), o.style.display = "", a.call(o, e);
                }, $("#r37-s", t).onclick = async () => {
                    const e = $("#r37-s", t);
                    e.disabled = !0;
                    const o = ($("#cc-d", t) || {}).value || "";
                    try {
                        await FB.db.doc(`cancelamentos/${S.tenant.id}`).set({
                            tid: S.tenant.id,
                            empresa: String(S.tenant.nome || "").slice(0, 120),
                            motivo: MOTIVOS_CANC[+s.value],
                            detalhe: o.trim().slice(0, 600),
                            em: (new Date).toISOString(),
                            por: String(S.user.nome || "").slice(0, 80),
                            expira: S.tenant.expira || "",
                            status: "oferta",
                            oferta: {
                                tipo: i.tipo,
                                titulo: i.titulo,
                                ...i.desconto ? {
                                    desconto: i.desconto,
                                    meses: i.meses
                                } : {}
                            },
                            ofertaEm: (new Date).toISOString()
                        }), audit(`Aceitou a oferta para continuar: ${i.titulo}`), closeModal(), modal("Que bom que você fica!", `<p style="margin-top:0">Registramos: <b>${esc(i.titulo)}</b>.</p><p>A equipe NEXUM fala com você pelo WhatsApp${i.desconto ? " para confirmar o desconto nas próximas cobranças" : " para marcar o horário"}. A assinatura continua normalmente.</p>`, {
                            size: "sm",
                            foot: '<button class="btn" data-close>Ok</button>'
                        });
                    } catch (t) {
                        e.disabled = !1, toast("Não foi possível registrar: " + (t.message || t), !0);
                    }
                };
            };
        } catch (t) {
            console.warn(t);
        }
        return e;
    };
}
