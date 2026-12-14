function nxConfete(t) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const o = document.createElement("canvas"), e = o.getContext("2d"), a = o.width = innerWidth, n = o.height = innerHeight;
    o.style.cssText = "position:fixed;inset:0;z-index:2147483600;pointer-events:none", 
    document.body.appendChild(o);
    const i = [ "#1F6BFF", "#22C55E", "#FBBF24", "#F43F5E", "#A855F7", "#06B6D4" ], s = Array.from({
        length: 160
    }, () => ({
        x: a / 2 + (Math.random() - .5) * a * .3,
        y: .35 * n,
        vx: 13 * (Math.random() - .5),
        vy: 13 * -Math.random() - 4,
        r: 6 * Math.random() + 4,
        c: i[Math.random() * i.length | 0],
        a: 6 * Math.random(),
        va: .3 * (Math.random() - .5)
    })), r = performance.now(), l = t || 3200;
    !function t(i) {
        e.clearRect(0, 0, a, n), s.forEach(t => {
            t.vy += .32, t.vx *= .99, t.x += t.vx, t.y += t.vy, t.a += t.va, e.save(), e.translate(t.x, t.y), 
            e.rotate(t.a), e.fillStyle = t.c, e.globalAlpha = Math.max(0, 1 - (i - r) / l), 
            e.fillRect(-t.r / 2, -t.r / 4, t.r, t.r / 2), e.restore();
        }), i - r < l ? requestAnimationFrame(t) : o.remove();
    }(r);
}

function festa61(t, o) {
    nxConfete();
    const e = document.createElement("div");
    e.className = "festa61", e.setAttribute("role", "status"), e.innerHTML = `<b>${esc(t)}</b><span>${esc(o)}</span><button aria-label="Fechar">×</button>`, 
    document.body.appendChild(e), e.querySelector("button").onclick = () => e.remove(), 
    setTimeout(() => e.remove(), 9e3);
}

if (function() {
    const t = document.createElement("style");
    t.textContent = ".festa61{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483601;background:#0B1B3F;color:#fff;border-radius:16px;padding:14px 44px 14px 18px;box-shadow:0 18px 50px rgba(10,23,51,.35);max-width:min(460px,calc(100% - 24px));animation:pop .2s ease-out}.festa61 b{display:block;font-size:16px}.festa61 span{font-size:13.5px;opacity:.9}.festa61 button{position:absolute;right:8px;top:8px;border:0;background:rgba(255,255,255,.12);color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:18px}\n.mf61{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}.mf61 article{background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden}.mf61 .fs{display:grid;grid-template-columns:repeat(2,1fr);gap:2px;background:#000}.mf61 .fs img{width:100%;height:150px;object-fit:cover;display:block;cursor:zoom-in}.mf61 .fs img:only-child{grid-column:1/-1;height:220px}.mf61 .tx{padding:12px 14px}.mf61 .tx b{display:block}.mf61 .tx p{margin:4px 0 0;font-size:13.5px;color:var(--mut)}", 
    document.head.appendChild(t);
    const o = t => {
        try {
            return !!localStorage.getItem(t);
        } catch (t) {
            return !0;
        }
    }, e = t => {
        try {
            localStorage.setItem(t, "1");
        } catch (t) {
            self.__eng && __eng(t);
        }
    };
    let a = null;
    setInterval(() => {
        try {
            if (!S || !S.tenant || !S.data || !S.user || ![ "admin", "rh" ].includes(S.user.role) || "undefined" != typeof DEMO && DEMO) return;
            const t = S.tenant.id, n = (S.data.folhas || []).filter(t => !t.tipo && t.fechada), i = new Set(n.map(t => t.comp));
            if (a) for (const n of i) a.has(n) || o(`nx:festa:f:${t}:${n}`) || (e(`nx:festa:f:${t}:${n}`), 
            festa61(`Folha de ${mesNome(n)} fechada! 🎉`, "Ótimo trabalho. Os holerites já podem ser publicados no Portal."));
            a = i;
            const s = [ ...new Set((S.data.holerites || []).map(t => t.comp)) ].sort(), r = s[s.length - 1];
            if (!r || r < iso(addD(hoje(), -75)).slice(0, 7)) return;
            const l = new Set((S.data.holerites || []).filter(t => t.comp === r).map(t => t.colabId)), c = new Set((S.data.assin || []).filter(t => "holerite" === t.tipo && t.ref === r && !1 !== t.aceito).map(t => t.colabId));
            l.size >= 2 && [ ...l ].every(t => c.has(t)) && !o(`nx:festa:h:${t}:${r}`) && (e(`nx:festa:h:${t}:${r}`), 
            festa61(`Todos os ${l.size} holerites de ${mesNome(r)} foram assinados 🎉`, "Ninguém ficou pendente. Tudo certo para o mês."));
        } catch (t) {
            self.__eng && __eng(t);
        }
    }, 4e3);
}(), [ "muralFotos" ].forEach(t => {
    COLS.includes(t) || COLS.push(t);
}), ICO.fotos = '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>', 
!NAV.some(t => "fotos" === t[0])) {
    const t = NAV.findIndex(t => "com" === t[0]);
    NAV.splice(t >= 0 ? t + 1 : NAV.length, 0, [ "fotos", "Mural de fotos", R_RH, "COMUNICAÇÃO" ]);
}

function foto61(t, o, e) {
    return new Promise((a, n) => {
        const i = URL.createObjectURL(t), s = new Image;
        s.onload = () => {
            const t = Math.min(1, o / Math.max(s.width, s.height)), n = document.createElement("canvas");
            n.width = Math.round(s.width * t), n.height = Math.round(s.height * t), n.getContext("2d").drawImage(s, 0, 0, n.width, n.height), 
            URL.revokeObjectURL(i);
            let r = .82, l = n.toDataURL("image/jpeg", r);
            for (;l.length > 1370 * e && r > .4; ) r -= .08, l = n.toDataURL("image/jpeg", r);
            a(l);
        }, s.onerror = () => n(new Error("Não consegui ler a foto.")), s.src = i;
    });
}

async function imgCheia61(t, o) {
    if ("undefined" == typeof FB_ON || !FB_ON) return null;
    try {
        const e = await FB.db.collection("tenants").doc(S.tenant.id).collection("muralImg").doc(`${t}_${o}`).get();
        return e.exists ? e.data().img : null;
    } catch (t) {
        return null;
    }
}

function vFotos61(t) {
    const o = (S.data.muralFotos || []).slice().sort((t, o) => String(o.em || "").localeCompare(String(t.em || ""))), e = podeEditar() && can("admin", "rh");
    t.innerHTML = `<div class="row" style="margin-bottom:14px;gap:10px;flex-wrap:wrap"><span class="hint" style="flex:1;min-width:220px">Fotos da equipe: confraternização, inauguração de loja, funcionário do mês. Aparecem no Portal de todos os funcionários.</span>${e ? '<button class="btn" id="mf-n">Nova publicação</button>' : ""}</div>\n    ${o.length ? `<div class="mf61">${o.map(t => `<article><div class="fs">${(t.fotos || []).map((o, e) => `<img src="${o}" alt="${esc(t.titulo || "Foto")}" data-mfv="${esc(t.id)}" data-i="${e}">`).join("")}</div><div class="tx"><b>${esc(t.titulo || "")}</b>${t.texto ? `<p>${esc(t.texto)}</p>` : ""}<p style="font-size:12px">${fd(String(t.em || "").slice(0, 10))}${t.loja ? " · " + esc(((S.data.config.lojas || []).find(o => o.id === t.loja) || {}).nome || "") : ""}</p>${e ? `<button class="btn ghost sm" data-mfx="${esc(t.id)}" style="color:var(--bad);margin-top:6px">Excluir</button>` : ""}</div></article>`).join("")}</div>` : '<div class="panel empty"><b>Nenhuma foto ainda</b>Publique a primeira: a equipe vê no Portal do Colaborador.</div>'}`;
    const a = $("#mf-n", t);
    a && (a.onclick = () => novaFoto61(t)), $$("[data-mfv]", t).forEach(t => t.onclick = async () => {
        const e = o.find(o => o.id === t.dataset.mfv), a = +t.dataset.i, n = await imgCheia61(e.id, a) || (e.cheias || [])[a] || t.src;
        modal(e.titulo || "Foto", `<img src="${n}" alt="${esc(e.titulo || "Foto")}" style="width:100%;border-radius:10px;display:block">`, {
            size: "lg"
        });
    }), $$("[data-mfx]", t).forEach(e => e.onclick = async () => {
        if (!await nxConfirm("Excluir esta publicação do mural? Ela some do Portal de todos.")) return;
        const a = o.find(t => t.id === e.dataset.mfx);
        if (S.data.muralFotos = (S.data.muralFotos || []).filter(t => t.id !== a.id), save("muralFotos"), 
        audit(`Excluiu a publicação "${a.titulo || ""}" do mural de fotos`), "undefined" != typeof FB_ON && FB_ON) for (let t = 0; t < (a.fotos || []).length; t++) FB.db.collection("tenants").doc(S.tenant.id).collection("muralImg").doc(`${a.id}_${t}`).delete().catch(__e => {
            self.__eng && __eng(__e);
        });
        toast("Publicação excluída."), vFotos61(t);
    });
}

function novaFoto61(t) {
    const o = S.data.config.lojas || [];
    let e = [];
    modal("Nova publicação no mural", `<div class="grid"><div class="fld full"><label for="mf-t">Título</label><input class="inp" id="mf-t" maxlength="80" placeholder="Ex.: Confraternização de fim de ano"></div>\n    <div class="fld full"><label for="mf-x">Texto (opcional)</label><textarea class="inp" id="mf-x" rows="2" maxlength="400"></textarea></div>\n    ${o.length > 1 ? `<div class="fld"><label for="mf-l">Para quem</label><select class="inp" id="mf-l"><option value="">Todas as lojas</option>${o.map(t => `<option value="${esc(t.id)}">${esc(t.nome)}</option>`).join("")}</select></div>` : ""}\n    <div class="fld full"><label for="mf-f">Fotos (até 4)</label><input class="inp" id="mf-f" type="file" accept="image/*" multiple><div id="mf-p" class="mf61" style="grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px"></div></div></div>\n    <p class="hint" style="margin:6px 0 0">Antes de postar, confira se as pessoas nas fotos concordam em aparecer no mural.</p>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="mf-ok">Publicar</button>',
        onMount: o => {
            $("#mf-f", o).onchange = t => {
                e = [ ...t.target.files ].slice(0, 4), $("#mf-p", o).innerHTML = e.map(t => `<img src="${URL.createObjectURL(t)}" alt="" style="width:100%;height:70px;object-fit:cover;border-radius:8px">`).join("");
            }, $("#mf-ok", o).onclick = async () => {
                const a = $("#mf-t", o).value.trim();
                if (!a) return toast("Escreva o título da publicação.", !0);
                if (!e.length) return toast("Escolha pelo menos uma foto.", !0);
                const n = $("#mf-ok", o);
                n.disabled = !0, n.textContent = "Publicando…";
                try {
                    const n = "mf" + Date.now().toString(36), i = [], s = [];
                    for (const t of e) i.push(await foto61(t, 520, 40)), s.push(await foto61(t, 1600, 230));
                    const r = {
                        id: n,
                        titulo: a,
                        texto: $("#mf-x", o).value.trim(),
                        loja: $("#mf-l", o) ? $("#mf-l", o).value : "",
                        fotos: i,
                        em: (new Date).toISOString(),
                        por: S.user.nome || ""
                    };
                    if ("undefined" != typeof FB_ON && FB_ON) for (let t = 0; t < s.length; t++) await FB.db.collection("tenants").doc(S.tenant.id).collection("muralImg").doc(`${n}_${t}`).set({
                        post: n,
                        i: t,
                        img: s[t],
                        em: r.em
                    }); else r.cheias = s;
                    S.data.muralFotos = [ ...S.data.muralFotos || [], r ].sort((t, o) => String(o.em).localeCompare(String(t.em)));
                    const l = S.data.muralFotos.slice(30);
                    S.data.muralFotos = S.data.muralFotos.slice(0, 30), save("muralFotos"), audit(`Publicou "${a}" no mural de fotos`), 
                    "undefined" != typeof FB_ON && FB_ON && l.forEach(t => (t.fotos || []).forEach((o, e) => FB.db.collection("tenants").doc(S.tenant.id).collection("muralImg").doc(`${t.id}_${e}`).delete().catch(__e => {
                        self.__eng && __eng(__e);
                    }))), closeModal(), toast("Publicado! A equipe já vê no Portal."), nxConfete(1800), 
                    vFotos61(t);
                } catch (t) {
                    toast("Não foi possível publicar: " + (t.code || t.message), !0), n.disabled = !1, 
                    n.textContent = "Publicar";
                }
            };
        }
    });
}

{
    const t = go;
    go = function(o) {
        if ("fotos" !== o) return t.apply(this, arguments);
        if (!document.getElementById("view")) return;
        clearInterval(S.timer), clearInterval(S.relogio), S.view = o, $$(".side .nav button[data-v]").forEach(t => t.classList.toggle("on", t.dataset.v === o));
        try {
            grupoDe(o) && !$(`.nav-sec[data-g="${grupoDe(o)}"].aberto`) && abrirGrupo(grupoDe(o), !0);
        } catch (t) {
            self.__eng && __eng(t);
        }
        $("#side").classList.remove("open"), $("#t-view").textContent = "Mural de fotos";
        const e = $("#view");
        e.innerHTML = "", vFotos61(e), $(".content").scrollTop = 0;
    };
}

function aniv61(t) {
    try {
        const o = t || $("#view"), e = o && $("#av-p", o);
        if (!e || $("#an61", o)) return;
        const a = !1 !== S.data.config.aniversarioWhats, n = document.createElement("fieldset");
        n.id = "an61", n.style.cssText = "border:1px solid var(--line,#E2E7F1);border-radius:12px;padding:10px 14px;margin:0 0 12px", 
        n.innerHTML = `<legend style="font-weight:600;padding:0 6px">Cartão de aniversário</legend><p class="hint" style="margin:0 0 8px">No dia do aniversário, o funcionário vê no Portal do Colaborador um cartão com a foto dele e o nome da empresa.</p>\n      <label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="an61-w" style="flex:none;margin-top:3px" ${a ? "checked" : ""} ${podeEditar() ? "" : "disabled"}><span>Mandar também uma mensagem de parabéns no WhatsApp do funcionário (pelo número cadastrado)</span></label>`;
        const i = e.querySelector(".row.end");
        i ? i.before(n) : e.appendChild(n);
        const s = $("#an61-w", o);
        s && (s.onchange = () => {
            S.data.config.aniversarioWhats = s.checked, save("config"), audit((s.checked ? "Ligou" : "Desligou") + " os parabéns de aniversário no WhatsApp"), 
            toast(s.checked ? "Parabéns no WhatsApp ligados." : "Parabéns no WhatsApp desligados.");
        });
    } catch (t) {
        self.__eng && __eng(t);
    }
}

if ("function" == typeof vConfig) {
    const t = vConfig;
    vConfig = function(o, e) {
        const a = t.apply(this, arguments);
        return can("admin", "rh") && (aniv61(o), setTimeout(() => aniv61(o), 150)), a;
    };
}

{
    const t = go;
    go = function(o) {
        const e = t.apply(this, arguments);
        return "config" === o && can("admin", "rh") && setTimeout(() => aniv61(), 200), 
        e;
    };
}
