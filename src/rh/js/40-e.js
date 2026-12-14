!function() {
    const e = document.createElement("style");
    e.textContent = "\n#as57{position:fixed;inset:0;z-index:3000;background:rgba(10,23,51,.6);display:flex;align-items:center;justify-content:center;padding:12px}\n#as57 .cx{background:#fff;border-radius:18px;width:min(820px,100%);max-height:calc(100dvh - 24px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(3,12,40,.45)}\n#as57 .hd{padding:14px 18px;border-bottom:1px solid var(--line);display:flex;gap:10px;align-items:center}#as57 .hd b{flex:1;font-size:16px}\n#as57 .bd{overflow:auto;padding:16px 18px}#as57 .doc{border:1px solid var(--line);border-radius:12px;padding:14px 16px;max-height:42vh;overflow:auto;font-size:13.5px;line-height:1.55;background:#FBFCFE}\n#as57 .doc h1{font-size:17px}#as57 .doc h2{font-size:15px}#as57 .g{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}\n#as57 canvas{width:100%;height:150px;border:1.5px dashed #9AA8C7;border-radius:12px;touch-action:none;background:#fff;display:block}\n#as57 .ft{width:100%;height:150px;border-radius:12px;background:#E8EEF8;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative}#as57 .ft video,#as57 .ft img{width:100%;height:100%;object-fit:cover}#as57 .ft video{transform:scaleX(-1)}\n#as57 .pe{padding:12px 18px;border-top:1px solid var(--line);display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;align-items:center}\n#as57 label.ck{display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-size:14px}#as57 label.ck input{width:20px;height:20px;flex:none;margin-top:1px}\n@media (max-width:640px){#as57 .g{grid-template-columns:1fr}}", 
    document.head.appendChild(e);
}();

const AS57 = {
    lig: !1,
    lista: [],
    aberto: !1,
    adiado: {}
};

async function docTexto57rh(e) {
    const t = await fetch(e + "?v=" + Date.now(), {
        cache: "no-store"
    });
    if (!t.ok) throw new Error("Não consegui abrir o documento.");
    const a = (new DOMParser).parseFromString(await t.text(), "text/html");
    let o = {};
    try {
        const e = await (await fetch("https://firestore.googleapis.com/v1/projects/nexum-30044/databases/(default)/documents/plataforma/publico?key=AIzaSyDdcLJdO2qnmiGsR1EsKFu-uJfs4FRNvA4")).json();
        Object.keys(e.fields || {}).forEach(t => {
            o[t] = e.fields[t].stringValue || "";
        });
    } catch (e) {
        self.__eng && __eng(e);
    }
    o.contato = o.email || o.whatsapp || "", o.dpo = o.dpoNome ? o.dpoNome + (o.dpoEmail || o.email ? ", " + (o.dpoEmail || o.email) : "") : "", 
    a.querySelectorAll("[data-p]").forEach(e => {
        const t = o[e.getAttribute("data-p")];
        t && (e.textContent = t);
    }), a.querySelectorAll("[data-s]").forEach(e => {
        o[e.getAttribute("data-s")] || e.remove();
    }), a.querySelectorAll("[data-n]").forEach(e => {
        o[e.getAttribute("data-n")] && e.remove();
    }), a.querySelectorAll("script,style,header,nav,footer,link,noscript,.topo,.rod,button,iframe,form").forEach(e => e.remove()), 
    a.querySelectorAll("*").forEach(e => [ ...e.attributes ].forEach(t => {
        /^on/i.test(t.name) && e.removeAttribute(t.name);
    }));
    const n = a.querySelector("main") || a.body;
    return {
        html: n.innerHTML,
        texto: n.textContent.replace(/\s+/g, " ").trim(),
        versao: (n.textContent.match(/Vers[aã]o\s+([\d.]+)/i) || [])[1] || ""
    };
}

function ligarAssin57() {
    if (!AS57.lig && "undefined" != typeof FB_ON && FB_ON && FB.tid && S.user && "admin" === S.user.role) {
        AS57.lig = !0;
        try {
            FB.db.collection(`tenants/${FB.tid}/nxAssin`).where("status", "==", "pendente").onSnapshot(e => {
                AS57.lista = e.docs.map(e => ({
                    id: e.id,
                    ...e.data()
                })), mostrarAssin57();
            }, () => {
                AS57.lig = !1;
            });
        } catch (e) {
            AS57.lig = !1;
        }
    }
}

function mostrarAssin57() {
    if (AS57.aberto) return;
    const e = AS57.lista.find(e => !AS57.adiado[e.id]);
    e && (document.getElementById("modal-root") && document.getElementById("modal-root").innerHTML.trim() ? setTimeout(mostrarAssin57, 15e3) : abrirAssin57(e));
}

async function abrirAssin57(e) {
    AS57.aberto = !0;
    let t = null, a = "", o = null, n = !1;
    const i = () => {
        try {
            t && t.getTracks().forEach(e => e.stop());
        } catch (e) {
            self.__eng && __eng(e);
        }
        const e = document.getElementById("as57");
        e && e.remove(), AS57.aberto = !1;
    };
    document.body.insertAdjacentHTML("beforeend", `<div id="as57" role="dialog" aria-modal="true" aria-label="Documento para assinar"><div class="cx"><div class="hd"><b>✍️ ${esc(e.titulo || "Documento")} · NEXUM RH</b></div>\n    <div class="bd"><p style="margin:0 0 10px">A NEXUM atualizou este documento${e.versao ? ` (versão ${esc(e.versao)})` : ""}. Leia e assine para continuar usando o sistema normalmente.</p>\n    <div class="doc" id="as57-doc">Carregando o documento…</div>\n    <label class="ck"><input type="checkbox" id="as57-li"> <span>Li e aceito o documento acima, em nome da empresa <b>${esc(S.tenant && S.tenant.nome || "")}</b>.</span></label>\n    <div class="g"><div class="fld"><label for="as57-n">Nome completo de quem assina</label><input class="inp" id="as57-n" value="${esc(S.user.nome || "")}" autocomplete="name"></div><div class="fld"><label for="as57-c">CPF de quem assina</label><input class="inp" id="as57-c" inputmode="numeric" placeholder="000.000.000-00"></div></div>\n    <div class="g"><div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b style="font-size:13.5px">Assinatura</b><button type="button" class="btn ghost sm" id="as57-lp">Limpar</button></div><canvas id="as57-cv" aria-label="Desenhe a sua assinatura"></canvas><div class="hint">Desenhe com o dedo ou o mouse.</div></div>\n      <div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b style="font-size:13.5px">Foto de quem assina</b><button type="button" class="btn ghost sm" id="as57-ft">Ligar a câmera</button></div><div class="ft" id="as57-fx"><span class="hint">A foto comprova quem assinou</span></div></div></div></div>\n    <div class="pe"><span class="hint" style="margin-right:auto">Fica registrado: data, hora, IP, foto e um código do documento.</span><button type="button" class="btn sec" id="as57-dp">Assinar depois</button><button type="button" class="btn" id="as57-ok">Assinar documento</button></div></div></div>`);
    const s = e => document.querySelector("#as57 " + e);
    docTexto57rh(e.url).then(e => {
        o = e, s("#as57-doc").innerHTML = e.html;
    }).catch(t => {
        s("#as57-doc").innerHTML = `<p>Não consegui abrir o documento agora. <a href="${esc(e.url)}" target="_blank" rel="noopener">Abrir em outra aba</a> e tente de novo em instantes.</p>`;
    }), s("#as57-c").oninput = e => {
        let t = e.target.value.replace(/\D/g, "").slice(0, 11);
        e.target.value = t.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    };
    const r = s("#as57-cv"), d = r.getContext("2d");
    (() => {
        const e = r.getBoundingClientRect();
        r.width = 2 * e.width, r.height = 2 * e.height, d.scale(2, 2), d.lineWidth = 2.4, 
        d.lineCap = "round", d.strokeStyle = "#0B1B3F";
    })();
    let l = !1;
    const c = e => {
        const t = r.getBoundingClientRect();
        return [ e.clientX - t.left, e.clientY - t.top ];
    };
    r.onpointerdown = e => {
        l = !0, r.setPointerCapture(e.pointerId);
        const [t, a] = c(e);
        d.beginPath(), d.moveTo(t, a);
    }, r.onpointermove = e => {
        if (!l) return;
        const [t, a] = c(e);
        d.lineTo(t, a), d.stroke(), n = !0;
    }, r.onpointerup = r.onpointercancel = () => {
        l = !1;
    }, s("#as57-lp").onclick = () => {
        d.clearRect(0, 0, r.width, r.height), n = !1;
    }, s("#as57-ft").onclick = async e => {
        const o = s("#as57-fx"), n = e.target;
        if (t) {
            const e = o.querySelector("video"), i = document.createElement("canvas"), s = Math.min(e.videoWidth, e.videoHeight) || 320;
            return i.width = i.height = 320, i.getContext("2d").drawImage(e, (e.videoWidth - s) / 2, (e.videoHeight - s) / 2, s, s, 0, 0, 320, 320), 
            a = i.toDataURL("image/jpeg", .8), t.getTracks().forEach(e => e.stop()), t = null, 
            o.innerHTML = `<img src="${a}" alt="Foto de quem assina">`, void (n.textContent = "Tirar de novo");
        }
        try {
            t = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: "user",
                    width: 640
                },
                audio: !1
            }), o.innerHTML = "<video autoplay playsinline muted></video>", o.querySelector("video").srcObject = t, 
            n.textContent = "Tirar a foto", a = "";
        } catch (e) {
            o.innerHTML = '<span class="hint" style="padding:10px;text-align:center">Não consegui abrir a câmera. Libere a câmera no navegador ou assine sem foto.</span>';
        }
    }, s("#as57-dp").onclick = () => {
        AS57.adiado[e.id] = 1, i(), setTimeout(() => {
            delete AS57.adiado[e.id], mostrarAssin57();
        }, 18e5);
    }, s("#as57-ok").onclick = async d => {
        const l = s("#as57-n").value.trim(), c = s("#as57-c").value.replace(/\D/g, "");
        if (!o) return toast("Espere o documento carregar.", !0);
        if (!s("#as57-li").checked) return toast('Marque "Li e aceito" para assinar.', !0);
        if (l.split(" ").filter(Boolean).length < 2) return toast("Escreva o nome completo de quem assina.", !0);
        if (11 !== c.length) return toast("Confira o CPF de quem assina.", !0);
        if (!n) return toast("Desenhe a assinatura no quadro.", !0);
        if (!a && t) return toast('Toque em "Tirar a foto" antes de assinar.', !0);
        const p = d.target;
        p.disabled = !0, p.textContent = "Assinando…";
        try {
            const t = await pushBase();
            if (!t) throw new Error("Assinatura indisponível agora. Tente mais tarde.");
            const n = await fetch(t + "/api/nx/assinar", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + await FB.auth.currentUser.getIdToken()
                },
                body: JSON.stringify({
                    tid: FB.tid,
                    id: e.id,
                    nome: l,
                    cpf: c,
                    assinatura: r.toDataURL("image/png"),
                    foto: a,
                    texto: o.texto,
                    html: o.html,
                    versao: o.versao || e.versao || ""
                })
            }), s = await n.json().catch(() => ({}));
            if (!n.ok) throw new Error(s.erro || "Não foi possível assinar agora.");
            i(), toast("Documento assinado. Obrigado! A NEXUM já recebeu."), AS57.lista = AS57.lista.filter(t => t.id !== e.id), 
            setTimeout(mostrarAssin57, 800);
        } catch (e) {
            toast(e.message || "Não foi possível assinar agora.", !0), p.disabled = !1, p.textContent = "Assinar documento";
        }
    };
}

async function novidadesAuto57(e) {
    try {
        const [t, a] = await Promise.all([ fetch("novidades.json?v=" + Date.now(), {
            cache: "no-store"
        }).then(e => e.ok ? e.json() : {
            itens: []
        }), FB.db.doc("plataforma/novidadesOcultas").get().then(e => e.exists && e.data().ids || []).catch(__e => (self.__eng && __eng(__e), 
        [])) ]), o = S.tenant || {}, n = new Set(a);
        return (t.itens || []).filter(t => (t.sistemas || [ "rh" ]).includes(e) && !n.has(t.id) && (!t.planos || t.planos.includes(o.plano)) && ("recrutamento" !== t.modulo || o.recrutamento)).map(e => ({
            ...e,
            auto: !0
        }));
    } catch (e) {
        return [];
    }
}

setInterval(ligarAssin57, 4e3);

{
    const e = lerNovidadesPlat;
    lerNovidadesPlat = async function(t) {
        const [a, o] = await Promise.all([ e.apply(this, arguments), novidadesAuto57(t) ]);
        return [ ...a, ...o ].sort((e, t) => String(t.em || "").localeCompare(String(e.em || "")));
    };
}

!function() {
    let e = !1;
    setInterval(async () => {
        if (e || "undefined" == typeof FB_ON || !FB_ON || !FB.tid || !S.user || "admin" !== S.user.role || document.getElementById("upg57")) return;
        let t = null;
        try {
            const e = await FB.db.doc(`tenants/${FB.tid}`).get();
            t = e.exists ? e.data().ofertaUpgrade : null;
        } catch (e) {
            return;
        }
        if (e = !0, !t || !t.tok || t.aceitaEm || t.recusadaEm) return;
        const a = "nx:upg57:" + t.tok;
        try {
            if (sessionStorage.getItem(a)) return;
        } catch (e) {
            self.__eng && __eng(e);
        }
        const o = {
            profissional: "Profissional",
            empresa: "Empresa"
        }[t.para] || t.para;
        document.body.insertAdjacentHTML("beforeend", `<div id="upg57" role="status" style="position:fixed;right:16px;bottom:86px;z-index:2500;width:min(360px,calc(100% - 32px));background:#fff;border:1px solid var(--line);border-left:4px solid var(--pri);border-radius:14px;box-shadow:0 18px 44px rgba(11,27,63,.22);padding:14px 16px">\n      <div style="display:flex;gap:8px;align-items:flex-start"><b style="flex:1;font-size:15px">🚀 Sua equipe cresceu</b><button type="button" id="upg57-x" aria-label="Fechar" style="border:0;background:none;font-size:20px;line-height:1;cursor:pointer;color:var(--mut);min-width:32px;min-height:32px">×</button></div>\n      <p style="margin:6px 0 12px;font-size:14px;color:var(--mut)">${t.colab ? `${t.colab} de ${t.limite} funcionários no seu plano. ` : ""}Preparamos uma proposta do plano <b>${esc(o)}</b> para você continuar crescendo.</p>\n      <a class="btn" style="width:100%" href="proposta.html?p=${encodeURIComponent(t.tok)}" target="_blank" rel="noopener">Ver a proposta</a></div>`), 
        document.getElementById("upg57-x").onclick = () => {
            try {
                sessionStorage.setItem(a, "1");
            } catch (e) {
                self.__eng && __eng(e);
            }
            document.getElementById("upg57").remove();
        };
    }, 6e3);
}(), function() {
    let e = !1;
    setInterval(async () => {
        if (e || "undefined" == typeof FB_ON || !FB_ON || !FB.tid || !S.user || ![ "admin", "rh" ].includes(S.user.role)) return;
        e = !0;
        let t = null;
        try {
            const e = await FB.db.doc(`tenants/${FB.tid}`).get();
            t = e.exists ? e.data().ultimoPagamento : null;
        } catch (e) {
            return;
        }
        if (!t || !t.em || Date.now() - Date.parse(t.em) > 1296e6) return;
        const a = "nx:pago57:" + FB.tid;
        let o = "";
        try {
            o = localStorage.getItem(a) || "";
        } catch (e) {
            self.__eng && __eng(e);
        }
        if (o !== t.em) {
            try {
                localStorage.setItem(a, t.em);
            } catch (e) {
                self.__eng && __eng(e);
            }
            !o && Date.now() - Date.parse(t.em) > 2592e5 || (document.body.insertAdjacentHTML("beforeend", `<div id="pg57" role="status" style="position:fixed;right:16px;bottom:86px;z-index:2500;width:min(360px,calc(100% - 32px));background:#fff;border:1px solid var(--line);border-left:4px solid #16A34A;border-radius:14px;box-shadow:0 18px 44px rgba(11,27,63,.22);padding:14px 16px">\n      <div style="display:flex;gap:8px;align-items:flex-start"><b style="flex:1;font-size:15px">🎉 Pagamento confirmado</b><button type="button" id="pg57-x" aria-label="Fechar" style="border:0;background:none;font-size:20px;line-height:1;cursor:pointer;color:var(--mut);min-width:32px;min-height:32px">×</button></div>\n      <p style="margin:6px 0 12px;font-size:14px;color:var(--mut)">Recebemos ${t.valor ? "R$ " + (+t.valor).toFixed(2).replace(".", ",") : "o seu pagamento"}${t.forma ? " (" + esc(t.forma) + ")" : ""}. Seu plano foi renovado${t.ate ? " até <b>" + esc(String(t.ate).split("-").reverse().join("/")) + "</b>" : ""}. Obrigado!</p>\n      <a class="btn sec" style="width:100%" href="pay.html" target="_blank" rel="noopener">Ver comprovante e nota no NEXUM PAY</a></div>`), 
            document.getElementById("pg57-x").onclick = () => document.getElementById("pg57").remove(), 
            setTimeout(() => {
                const e = document.getElementById("pg57");
                e && e.remove();
            }, 3e4));
        }
    }, 7e3);
}();
