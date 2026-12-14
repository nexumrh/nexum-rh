const CB66 = {
    libQr: "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js",
    libBc: "https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/JsBarcode.all.min.js",
    libZx: "https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js"
}, cbCfg66 = () => ({
    impresso: !0,
    foto: !0,
    ...S.data.config.cracha || {}
});

function cbScript66(t, e) {
    return new Promise((o, a) => {
        if (window[e]) return o(window[e]);
        const i = document.createElement("script");
        i.src = t, i.onload = () => o(window[e]), i.onerror = () => a(new Error("Não consegui carregar o leitor. Confira a internet.")), 
        document.head.appendChild(i);
    });
}

const cbAlfa66 = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function cbNovo66() {
    const t = crypto.getRandomValues(new Uint8Array(26));
    return {
        cod: [ ...t.slice(0, 6) ].map(t => cbAlfa66[t % cbAlfa66.length]).join(""),
        seg: [ ...t.slice(6) ].map(t => t.toString(16).padStart(2, "0")).join(""),
        v: 1,
        em: (new Date).toISOString()
    };
}

function cbGarantir66(t) {
    let e = 0;
    const o = new Set(S.data.colab.map(t => t.cracha && t.cracha.cod).filter(Boolean));
    return t.forEach(t => {
        if (t.cracha && t.cracha.cod && t.cracha.seg) return;
        let a = cbNovo66();
        for (;o.has(a.cod); ) a = cbNovo66();
        o.add(a.cod), t.cracha = a, e++;
    }), e && save("colab"), e;
}

async function cbTotp66(t, e) {
    const o = await crypto.subtle.importKey("raw", new Uint8Array(t.match(/../g).map(t => parseInt(t, 16))), {
        name: "HMAC",
        hash: "SHA-256"
    }, !1, [ "sign" ]), a = new Uint8Array(await crypto.subtle.sign("HMAC", o, (new TextEncoder).encode(String(e))));
    return String(((a[0] << 24 >>> 0) + (a[1] << 16) + (a[2] << 8) + a[3]) % 1e6).padStart(6, "0");
}

async function cbValidar66(t) {
    const e = String(t || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, ""), o = cbCfg66(), a = e.match(/^N([A-Z0-9]{6})(\d{6})$/) || e.match(/^C([A-Z0-9]{6})(\d{1,3})$/);
    if (!a) return {
        erro: "Código não reconhecido. Use a carteirinha ou o crachá NEXUM."
    };
    const i = S.data.colab.find(t => t.cracha && t.cracha.cod === a[1]);
    if (!i) return {
        erro: "Carteirinha de outra empresa ou desativada."
    };
    if ("desligado" === i.status) return {
        erro: `${i.nome.split(" ")[0]} está desligado(a).`,
        c: i
    };
    if ("C" === e[0]) return o.impresso ? +a[2] != +(i.cracha.v || 1) ? {
        erro: "Crachá antigo: o código foi trocado. Peça um crachá novo ao RH.",
        c: i
    } : {
        c: i,
        tipo: "impresso"
    } : {
        erro: "Esta loja só aceita a carteirinha do Portal. Abra a carteirinha no celular.",
        c: i
    };
    const c = Math.floor(Date.now() / 3e4);
    for (const t of [ 0, -1, 1, -2, 2 ]) if (await cbTotp66(i.cracha.seg, c + t) === a[2]) return {
        c: i,
        tipo: "digital"
    };
    return {
        erro: "Código vencido. Abra a carteirinha de novo no celular (um print não vale).",
        c: i
    };
}

const cbRecentes66 = {};

function cbBater66(t, e, o = {}) {
    if (cbRecentes66[t.id] && Date.now() - cbRecentes66[t.id] < 12e4) return {
        repetido: !0
    };
    const a = new Date, i = `${String(a.getHours()).padStart(2, "0")}:${String(a.getMinutes()).padStart(2, "0")}`, c = iso(hoje());
    let r = S.data.ponto.find(e => e.colabId === t.id && e.data === c);
    if (r || (r = {
        id: uid(),
        colabId: t.id,
        data: c,
        marc: []
    }, S.data.ponto.push(r)), r.marc.includes(i)) return {
        repetido: !0
    };
    r.marc.push(i), r.marc.sort(), r.ev = r.ev || {}, r.ev[i] = {
        origem: "codigo",
        via: e,
        aparelho: "loja" === e ? "Celular da loja" : "Leitor do RH",
        loja: o.loja || "",
        cracha: o.tipo || "",
        foto: o.foto || "",
        semFoto: !o.foto,
        em: a.toISOString(),
        srv: FB_ON ? "__SRV__" : null,
        por: S.user.nome,
        revisao: "impresso" === o.tipo && !o.foto && cbCfg66().foto ? "Crachá impresso sem foto" : null
    }, save("ponto"), cbRecentes66[t.id] = Date.now();
    return {
        h: i,
        rot: [ "Entrada", "Saída para o intervalo", "Volta do intervalo", "Saída" ][r.marc.indexOf(i)] || "Marcação"
    };
}

function cbFala66(t) {
    try {
        const e = new SpeechSynthesisUtterance(t);
        e.lang = "pt-BR", speechSynthesis.cancel(), speechSynthesis.speak(e);
    } catch (t) {
        self.__eng && __eng(t);
    }
}

function cbBip66(t) {
    try {
        const e = window.__cb66 = window.__cb66 || new (window.AudioContext || window.webkitAudioContext), o = e.createOscillator(), a = e.createGain();
        o.type = "square", o.frequency.value = t ? 1760 : 220, a.gain.value = .08, o.connect(a), 
        a.connect(e.destination), o.start(), o.stop(e.currentTime + (t ? .12 : .35));
    } catch (t) {
        self.__eng && __eng(t);
    }
}

const falaHora66 = t => {
    const [e, o] = t.split(":").map(Number);
    return `${e} ${1 === e ? "hora" : "horas"}${o ? " e " + o : ""}`;
};

function cbQr66(t) {
    try {
        const e = qrcode(0, "M");
        return e.addData(t), e.make(), e.createSvgTag({
            cellSize: 3,
            margin: 0,
            scalable: !0
        });
    } catch (t) {
        return "";
    }
}

async function cbSvg66(t, e) {
    await cbScript66(CB66.libBc, "JsBarcode");
    const o = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    return JsBarcode(o, t, {
        format: "CODE128",
        displayValue: !0,
        fontSize: 14,
        height: e || 60,
        margin: 6,
        width: 2
    }), o.outerHTML;
}

function cbFoto66(t) {
    const e = (S.data.faces || []).find(e => e.colabId === t.id);
    return t.foto || e && e.foto || "";
}

async function imprimirCrachas66() {
    const t = S.data.config.lojas || [];
    modal("Crachás com código de barras", `<p class="hint" style="margin-top:0">Gera o PDF com 8 crachás por folha A4, no tamanho de cartão, para recortar e plastificar. O código do crachá é fixo: o leitor da loja tira foto de quem bate o ponto.</p>\n    <div class="grid"><div class="fld"><label for="cr-l">Quem</label><select class="inp" id="cr-l"><option value="">Todos os ativos</option>${t.map(t => `<option value="${esc(t.id)}">${esc(t.nome)}</option>`).join("")}</select></div></div>\n    <div id="cr-x" style="margin-top:10px"></div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="cr-ok">Gerar crachás</button>',
        onMount: t => {
            const e = () => ativos().filter(e => "pj" !== e.tipo && (!$("#cr-l", t).value || e.loja === $("#cr-l", t).value)).sort((t, e) => t.nome.localeCompare(e.nome)), o = () => {
                const a = e();
                $("#cr-x", t).innerHTML = `<p class="hint" style="margin:0 0 6px">${a.length} funcionário(s). Perdeu o crachá? “Trocar código” invalida o antigo na hora.</p><ul class="list">${a.map(t => `<li><div class="t"><div>${esc(t.nome)}</div><div>${t.cracha ? `código ${esc(t.cracha.cod)} · versão ${t.cracha.v || 1}` : "ainda sem código"}</div></div>${t.cracha ? `<button class="btn ghost sm" data-tc="${esc(t.id)}">Trocar código</button>` : ""}</li>`).join("")}</ul>`, 
                $$("[data-tc]", t).forEach(t => t.onclick = async () => {
                    const e = colabById(t.dataset.tc);
                    await nxConfirm(`Trocar o código do crachá de ${e.nome}? O crachá impresso atual deixa de funcionar.`) && (e.cracha = {
                        ...e.cracha,
                        v: (+e.cracha.v || 1) + 1,
                        trocadoEm: (new Date).toISOString()
                    }, save("colab"), audit(`Trocou o código do crachá de ${e.nome}`), toast("Código trocado. Imprima o crachá novo."), 
                    o());
                });
            };
            $("#cr-l", t).onchange = o, o(), $("#cr-ok", t).onclick = async () => {
                const o = e();
                if (!o.length) return toast("Ninguém neste grupo.", !0);
                const a = $("#cr-ok", t);
                a.disabled = !0, a.textContent = "Gerando…";
                try {
                    cbGarantir66(o);
                    const t = S.data.config.empresa || {}, e = [];
                    for (const a of o) {
                        const o = await cbSvg66(`C${a.cracha.cod}${a.cracha.v || 1}`, 50), i = cbFoto66(a), c = ((S.data.config.lojas || []).find(t => t.id === a.loja) || {}).nome || "";
                        e.push(`<div class="c"><div class="t">${t.logo ? `<img src="${t.logo}" alt="">` : ""}${esc(t.nome || S.tenant.nome)}</div><div class="m"><div class="f">${i ? `<img src="${i}" alt="">` : esc(a.nome.split(" ").map(t => t[0]).slice(0, 2).join(""))}</div><div><b>${esc(a.nome)}</b><span>${esc(a.cargo || "")}${c ? " · " + esc(c) : ""}</span><span>Matrícula ${esc(a.matricula || String(a.id).slice(-6).toUpperCase())}</span></div><div class="q">${cbQr66(`C${a.cracha.cod}${a.cracha.v || 1}`)}</div></div><div class="b">${o}</div></div>`);
                    }
                    audit(`Gerou ${o.length} crachá(s) com código de barras`), printDoc("Crachás com código de barras", `<style>${document.querySelector("style:last-of-type") ? [ ...document.querySelectorAll("style") ].map(t => t.textContent).filter(t => t.includes(".cr66")).join("") : ""}</style><div class="cr66">${e.join("")}</div>`);
                } catch (t) {
                    toast(t.message, !0);
                }
                a.disabled = !1, a.textContent = "Gerar crachás";
            };
        }
    });
}

async function abrirLeitor66(t) {
    const e = S.data.config.lojas || [], o = cbCfg66();
    let a = S.cbLoja66 || (e[0] || {}).id || "";
    cbGarantir66(ativos().filter(t => "pj" !== t.tipo));
    const i = document.createElement("div");
    i.id = "cb66", i.setAttribute("role", "dialog"), i.setAttribute("aria-label", "loja" === t ? "Leitor de ponto da loja" : "Leitor de bipagem"), 
    i.innerHTML = `<div class="tp"><b>${"loja" === t ? "Leitor de ponto" : "Leitor de bipagem"}${e.length ? ` · <select id="cb-l" style="background:transparent;color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:8px;padding:4px 6px;font:inherit">${e.map(t => `<option value="${esc(t.id)}" style="color:#000"${t.id === a ? " selected" : ""}>${esc(t.nome)}</option>`).join("")}</select>` : ""}</b>${"loja" === t ? '<button id="cb-cam">Trocar câmera</button>' : ""}<button id="cb-cfg">Regras</button><button id="cb-x">Fechar</button></div>\n    ${"loja" === t ? '<div class="cv"><video id="cb-v" playsinline muted autoplay></video><div class="mira"></div><canvas id="cb-c" hidden></canvas></div>' : '<div class="bip" id="cb-b" tabindex="0">Pronto para bipar<br><small style="font-weight:500">Aproxime a carteirinha ou o crachá do leitor</small><input id="cb-i" autocomplete="off" aria-label="Código lido" style="position:absolute;opacity:0;width:1px;height:1px"></div>'}\n    <div class="msg" id="cb-m" aria-live="assertive"><div>${"loja" === t ? "Mostre a carteirinha do Portal (ou o crachá) para a câmera." : "Bipe a carteirinha ou o crachá."}</div></div><div class="lst" id="cb-h"></div>`, 
    document.body.appendChild(i);
    let c = !0, r = null, n = !0, s = !1;
    const d = [], l = () => (e.find(t => t.id === a) || {}).nome || "", p = (t, e) => {
        const o = $("#cb-m", i);
        o.className = "msg " + (t || ""), o.innerHTML = e;
    }, b = () => {
        $("#cb-h", i).innerHTML = d.length ? d.slice(0, 40).map(t => `<div><span>${esc(t.nome)} · ${esc(t.rot)}</span><b>${t.h}</b></div>`).join("") : '<div><span style="opacity:.7">As batidas de agora aparecem aqui.</span></div>';
    };
    b();
    const g = async e => {
        if (!s && c) {
            s = !0;
            try {
                const a = await cbValidar66(e);
                if (a.erro) cbBip66(!1), p("bad", `<div><b>Não registrado</b>${esc(a.erro)}</div>`), 
                cbFala66(a.c ? `${a.c.nome.split(" ")[0]}, ${a.erro}` : "Código não reconhecido"), 
                a.c && /vencido|antigo/.test(a.erro) && audit(`Leitura recusada no ${"loja" === t ? "leitor da loja" : "leitor do RH"}: ${a.c.nome} (${a.erro})`); else {
                    const e = "loja" !== t || !o.foto && "impresso" !== a.tipo ? "" : (() => {
                        try {
                            const t = $("#cb-v", i), e = $("#cb-c", i);
                            if (!t || !t.videoWidth) return "";
                            const o = 360 / Math.max(t.videoWidth, t.videoHeight);
                            e.width = Math.round(t.videoWidth * o), e.height = Math.round(t.videoHeight * o);
                            const a = e.getContext("2d");
                            return n && (a.translate(e.width, 0), a.scale(-1, 1)), a.drawImage(t, 0, 0, e.width, e.height), 
                            e.toDataURL("image/jpeg", .7);
                        } catch (t) {
                            return "";
                        }
                    })(), c = cbBater66(a.c, "loja" === t ? "loja" : "rh", {
                        loja: l(),
                        tipo: a.tipo,
                        foto: e
                    }), r = a.c.nome.split(" ")[0], s = cbFoto66(a.c);
                    c.repetido ? (cbBip66(!0), p("ok", `<div><b>${esc(r)}, já registramos</b>A batida de agora há pouco já está no ponto.</div>`), 
                    cbFala66(`${r}, seu ponto já foi registrado.`)) : (cbBip66(!0), d.unshift({
                        nome: a.c.nome,
                        rot: c.rot,
                        h: c.h
                    }), b(), p("ok", `<div class="ft">${s ? `<img src="${s}" alt="">` : esc(a.c.nome.split(" ").map(t => t[0]).slice(0, 2).join(""))}</div><div><b>${esc(a.c.nome)}</b>${esc(c.rot)} · ${c.h} · ${fd(iso(hoje()))}<br><small>pelo código${"impresso" === a.tipo ? " (crachá)" : ""} · comprovante enviado para o Portal</small></div>`), 
                    cbFala66(`${r}, ${c.rot.toLowerCase()} às ${falaHora66(c.h)}.`), cbRecibo69(i, a.c, c, l(), s));
                }
            } catch (t) {
                p("bad", `<div><b>Erro</b>${esc(t.message || t)}</div>`);
            }
            setTimeout(() => {
                s = !1;
            }, 2500);
        }
    };
    let m = () => {
        c = !1;
        try {
            null;
        } catch (t) {
            self.__eng && __eng(t);
        }
        try {
            r && r.getTracks().forEach(t => t.stop());
        } catch (t) {
            self.__eng && __eng(t);
        }
        document.removeEventListener("keydown", f, !0), i.remove();
    }, h = "", u = 0;
    const f = e => {
        if (c && "rh" === t && (!e.target || "cb-l" !== e.target.id)) {
            if ("Escape" === e.key) return m();
            if ("Enter" === e.key) {
                e.preventDefault();
                const t = h;
                return h = "", void (t.length >= 6 && g(t));
            }
            if (1 === e.key.length) {
                const t = Date.now();
                t - u > 600 && (h = ""), u = t, h += e.key, e.preventDefault();
            }
        }
    };
    if ("rh" === t) {
        document.addEventListener("keydown", f, !0);
        $("#cb-b", i).classList.add("on");
    }
    $("#cb-x", i).onclick = () => m();
    const v = $("#cb-l", i);
    if (v && (v.onchange = () => {
        a = S.cbLoja66 = v.value;
    }), $("#cb-cfg", i).onclick = () => {
        const t = cbCfg66();
        modal("Regras do ponto por código de barras", `<label class="row" style="gap:8px;margin:6px 0"><input type="checkbox" id="cbr-i" ${t.impresso ? "checked" : ""}> Aceitar o crachá impresso (código fixo)</label><label class="row" style="gap:8px;margin:6px 0"><input type="checkbox" id="cbr-f" ${t.foto ? "checked" : ""}> Tirar foto também quando for a carteirinha do Portal (no crachá impresso a foto é sempre tirada)</label><p class="hint" style="margin:8px 0 0">Duas leituras da mesma pessoa em menos de 2 minutos contam uma vez só.</p>`, {
            foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cbr-ok">Salvar</button>',
            onMount: t => $("#cbr-ok", t).onclick = () => {
                S.data.config.cracha = {
                    ...cbCfg66(),
                    impresso: $("#cbr-i", t).checked,
                    foto: $("#cbr-f", t).checked
                }, Object.assign(o, S.data.config.cracha), save("config"), audit("Atualizou as regras do ponto por código de barras"), 
                closeModal(), toast("Regras salvas.");
            }
        });
    }, "loja" !== t) return;
    let x = [], w = -1, y = null, k = null, C = null, j = null, M = 0;
    const E = $("#cb-v", i), F = document.createElement("canvas"), B = F.getContext("2d", {
        willReadFrequently: !0
    }), A = t => /^[NC][A-HJ-NP-Z2-9]{6}\d{1,6}$/.test(String(t || "").trim().toUpperCase()), T = async () => {
        c && (s || await (async () => {
            if (!c || !E.videoWidth) return;
            const t = E.videoWidth, e = E.videoHeight, o = Math.min(1, 960 / Math.max(t, e));
            if (F.width = Math.round(t * o), F.height = Math.round(e * o), B.drawImage(E, 0, 0, F.width, F.height), 
            j) try {
                const t = (await j.detect(F)).find(t => A(t.rawValue));
                if (t) return g(t.rawValue);
            } catch (t) {
                self.__eng && __eng(t);
            }
            if (window.jsQR) {
                const t = B.getImageData(0, 0, F.width, F.height), e = jsQR(t.data, t.width, t.height, {
                    inversionAttempts: "attemptBoth"
                });
                if (e && A(e.data)) return g(e.data);
            }
            if (C && ++M % 2 == 0) {
                const t = t => {
                    try {
                        const e = new ZXing.HTMLCanvasElementLuminanceSource(t), o = new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(e));
                        return C.decode(o).getText();
                    } catch (t) {
                        return "";
                    }
                };
                let e = t(F);
                if (!e) {
                    const o = document.createElement("canvas"), a = F.width, i = Math.round(.5 * F.height);
                    o.width = a, o.height = i, o.getContext("2d").drawImage(F, 0, Math.round(.25 * F.height), a, i, 0, 0, a, i), 
                    e = t(o);
                }
                if (e && A(e)) return g(e);
            }
        })().catch(__e => {
            self.__eng && __eng(__e);
        }), k = setTimeout(T, 140));
    }, L = async () => {
        try {
            r && r.getTracks().forEach(t => t.stop());
            const t = x[w] ? {
                deviceId: {
                    exact: x[w].deviceId
                }
            } : {
                facingMode: n ? "user" : "environment"
            };
            r = await navigator.mediaDevices.getUserMedia({
                video: {
                    ...t,
                    width: {
                        ideal: 1920
                    },
                    height: {
                        ideal: 1080
                    }
                },
                audio: !1
            }), E.srcObject = r, await E.play();
            try {
                const t = r.getVideoTracks()[0], e = t.getSettings ? t.getSettings() : {}, o = t.getCapabilities ? t.getCapabilities() : {};
                e.facingMode ? n = "user" === e.facingMode : x[w] && (n = /front|frontal|user|face|integrad|webcam/i.test(x[w].label || "")), 
                o.focusMode && o.focusMode.includes("continuous") && t.applyConstraints({
                    advanced: [ {
                        focusMode: "continuous"
                    } ]
                }).catch(__e => {
                    self.__eng && __eng(__e);
                });
            } catch (t) {
                self.__eng && __eng(t);
            }
            if (!x.length) try {
                x = (await navigator.mediaDevices.enumerateDevices()).filter(t => "videoinput" === t.kind);
                const t = r.getVideoTracks()[0].getSettings().deviceId;
                w = Math.max(0, x.findIndex(e => e.deviceId === t));
            } catch (t) {
                self.__eng && __eng(t);
            }
            E.style.transform = y ?? n ? "scaleX(-1)" : "", $("#cb-cn", i).textContent = (() => {
                const t = x[w];
                return t ? (t.label || `Câmera ${w + 1}`).replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)/i, "") : n ? "Câmera da frente" : "Câmera de trás";
            })() + (x.length > 1 ? ` (${w + 1} de ${x.length})` : ""), p("", "<div>Mostre o QR da carteirinha do Portal (ou o crachá) dentro do quadrado, a um palmo da câmera.</div>");
        } catch (t) {
            p("bad", `<div><b>Câmera indisponível</b>${esc("NotAllowedError" === t.name ? "Libere a câmera para este site nas configurações do navegador." : "NotReadableError" === t.name ? "A câmera está sendo usada por outro programa. Feche o outro programa e toque em Trocar câmera." : t.message || "Não consegui abrir a câmera.")}</div>`);
        }
    };
    $(".cv", i).insertAdjacentHTML("beforeend", '<div class="cb-bar"><span id="cb-cn"></span><button id="cb-esp" type="button">Espelhar</button><button id="cb-tr" type="button">Trocar câmera</button></div>');
    const H = () => {
        x.length > 1 ? w = (w + 1) % x.length : (n = !n, w = -1), y = null, L();
    };
    if ($("#cb-cam", i).onclick = H, $("#cb-tr", i).onclick = H, $("#cb-esp", i).onclick = () => {
        y = !(y ?? n), E.style.transform = y ? "scaleX(-1)" : "";
    }, "BarcodeDetector" in window) try {
        const t = await BarcodeDetector.getSupportedFormats(), e = [ "qr_code", "code_128" ].filter(e => t.includes(e));
        e.length && (j = new BarcodeDetector({
            formats: e
        }));
    } catch (t) {
        self.__eng && __eng(t);
    }
    cbScript66(CB66.libQr, "jsQR").catch(__e => {
        self.__eng && __eng(__e);
    }), cbScript66(CB66.libZx, "ZXing").then(() => {
        const t = new Map;
        t.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ ZXing.BarcodeFormat.CODE_128 ]), 
        t.set(ZXing.DecodeHintType.TRY_HARDER, !0), C = new ZXing.MultiFormatReader, C.setHints(t);
    }).catch(__e => {
        self.__eng && __eng(__e);
    }), await L(), T();
    const z = m;
    m = () => {
        clearTimeout(k), z();
    };
    try {
        navigator.wakeLock && navigator.wakeLock.request("screen").catch(__e => {
            self.__eng && __eng(__e);
        });
    } catch (t) {
        self.__eng && __eng(t);
    }
}

!function() {
    const t = document.createElement("style");
    t.textContent = "\n#cb66{position:fixed;inset:0;z-index:9000;background:#0A1733;color:#fff;display:flex;flex-direction:column;font-family:inherit}#cb66 .tp{display:flex;align-items:center;gap:10px;padding:12px 16px}#cb66 .tp b{flex:1;font-size:17px}#cb66 .tp button{border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;border-radius:99px;padding:8px 14px;font:inherit;font-weight:600;cursor:pointer;min-height:40px}\n#cb66 .cv{position:relative;margin:0 16px;border-radius:18px;overflow:hidden;background:#000;flex:0 0 auto;aspect-ratio:4/3;max-height:52vh}#cb66 video{width:100%;height:100%;object-fit:cover;display:block}#cb66 .mira{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);height:62%;aspect-ratio:1;max-width:80%;border:3px solid #22C55E;border-radius:16px;box-shadow:0 0 0 2000px rgba(0,0,0,.28)}#cb66 .mira:after{content:'';position:absolute;left:4%;right:4%;top:50%;height:2px;background:#F43F5E;box-shadow:0 0 8px #F43F5E;animation:cbl66 1.6s ease-in-out infinite}\n@keyframes cbl66{0%,100%{transform:translateY(-18px)}50%{transform:translateY(18px)}}\n#cb66 .msg{margin:12px 16px 0;border-radius:16px;padding:16px;display:flex;gap:12px;align-items:center;min-height:84px;background:rgba(255,255,255,.08);font-size:15px}#cb66 .msg.ok{background:#0E8A5F}#cb66 .msg.bad{background:#B42318}#cb66 .msg .ft{width:54px;height:54px;border-radius:50%;background:rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;flex:none;overflow:hidden}#cb66 .msg .ft img{width:100%;height:100%;object-fit:cover}#cb66 .msg b{display:block;font-size:18px}\n#cb66 .lst{margin:12px 16px 16px;background:rgba(255,255,255,.06);border-radius:14px;padding:6px 12px;overflow:auto;flex:1}#cb66 .lst div{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:13.5px}#cb66 .lst div:last-child{border:0}\n#cb66 .bip{margin:0 16px;border:2px dashed #7FA6FF;border-radius:16px;padding:22px;text-align:center;font-size:17px;font-weight:700;color:#BFD3FF}#cb66 .bip.on{border-color:#22C55E;color:#BBF7D0}\n.cr66{display:grid;grid-template-columns:repeat(2,85.6mm);gap:6mm 8mm;justify-content:center}.cr66 .c{width:85.6mm;height:54mm;border:1px solid #CBD5E8;border-radius:3mm;overflow:hidden;display:flex;flex-direction:column;font-family:Arial,sans-serif;break-inside:avoid}.cr66 .t{background:#0A1733;color:#fff;font-weight:800;font-size:9pt;padding:2mm 3mm;display:flex;align-items:center;gap:2mm}.cr66 .t img{height:5mm}.cr66 .m{display:flex;gap:3mm;padding:2mm 3mm;align-items:center}.cr66 .f{width:16mm;height:16mm;border-radius:50%;background:#DCE6FB;overflow:hidden;display:flex;align-items:center;justify-content:center;font-weight:800;color:#0A1733;flex:none}.cr66 .f img{width:100%;height:100%;object-fit:cover}.cr66 .m b{display:block;font-size:10pt}.cr66 .m span{display:block;font-size:7.5pt;color:#555}.cr66 .b{text-align:center;padding:0 3mm}.cr66 .b svg{width:100%;height:12mm}.cr66 .m>div:nth-child(2){flex:1;min-width:0}.cr66 .q{width:19mm;height:19mm;flex:none}.cr66 .q svg{width:100%;height:100%}", 
    document.head.appendChild(t);
}();

const IC66 = {
    face: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="9" cy="10" r=".6" fill="currentColor"/><circle cx="15" cy="10" r=".6" fill="currentColor"/><path d="M9 15c1.6 1.3 4.4 1.3 6 0"/></svg>',
    barras: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><path d="M4 6v12M7 6v12M11 6v12M14 6v12M17 6v12M20 6v12" stroke-width="1.6"/><path d="M10 6v12M19 6v12" stroke-width="2.6"/></svg>',
    seta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    bip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 10l5-2v8l-5-2"/></svg>',
    imp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><rect x="6" y="14" width="12" height="7"/></svg>'
};

function totens66() {
    const t = (S.data.ponto || []).filter(t => t.data === iso(hoje())).reduce((t, e) => (Object.values(e.ev || {}).forEach(e => {
        e && "codigo" === e.origem ? t.c++ : e && "totem" === e.origem && t.f++;
    }), t), {
        c: 0,
        f: 0
    }), e = can("admin", "rh");
    modal("Totens de ponto", `<p class="hint" style="margin-top:0">Escolha como o ponto vai ser batido neste celular ou tablet da loja.</p>\n    <div class="tt66g">\n      <div class="tt66c f"><div class="tt66t"><div class="ic">${IC66.face}</div><div><h3>Biometria facial</h3><p class="d">O funcionário olha para a câmera e o sistema reconhece o rosto, com prova de vida.</p></div></div>\n        <div class="hj"><b>${t.f}</b> batida(s) hoje pelo rosto</div>\n        <div class="ac"><button class="btn" id="tt-f">${IC66.seta}Abrir totem facial</button></div></div>\n      <div class="tt66c"><div class="tt66t"><div class="ic">${IC66.barras}</div><div><h3>Código de barras</h3><p class="d">O funcionário mostra a carteirinha do Portal (o código muda a cada 30 s) ou o crachá impresso.</p></div></div>\n        <div class="hj"><b>${t.c}</b> batida(s) hoje pelo código</div>\n        <div class="ac"><button class="btn" id="tt-c">${IC66.cam}Abrir totem com câmera</button><div class="lk"><button class="btn sec" id="tt-b">${IC66.bip}Leitor de bipagem</button>${e ? `<button class="btn sec" id="tt-k">${IC66.imp}Imprimir crachás</button>` : ""}</div></div></div>\n    </div><p class="hint" style="margin:14px 0 0">Deixe o aparelho logado como gestor ou RH e com a tela ligada.</p>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button>',
        onMount: t => {
            $("#tt-f", t).onclick = () => {
                closeModal(), modoTotem();
            }, $("#tt-c", t).onclick = () => {
                closeModal(), abrirLeitor66("loja");
            }, $("#tt-b", t).onclick = () => {
                closeModal(), abrirLeitor66("rh");
            };
            const e = $("#tt-k", t);
            e && (e.onclick = () => {
                closeModal(), imprimirCrachas66();
            });
        }
    });
}

!function() {
    const t = document.createElement("style");
    t.textContent = ".tt66g{display:grid;grid-template-columns:1fr 1fr;gap:16px}.tt66c{border:1px solid var(--line,#E2E1EC);border-radius:18px;padding:20px;display:flex;flex-direction:column;gap:14px;transition:.15s}.tt66c:hover{border-color:#B9CCFF;box-shadow:0 10px 28px rgba(26,92,255,.12)}.tt66c .tt66t{display:flex;gap:14px;align-items:flex-start}.tt66c .ic{width:52px;height:52px;border-radius:14px;display:grid;place-items:center;flex:none;background:#E8EFFF;color:#1A5CFF}.tt66c.f .ic{background:#E8F7EF;color:#0E9F5B}.tt66c .ic svg{width:28px;height:28px}.tt66c h3{margin:2px 0 4px;font-size:16px;font-weight:700}.tt66c .d{margin:0;color:var(--muted,#5B6B8C);font-size:13px;line-height:1.45}.tt66c .hj{display:flex;align-items:center;gap:8px;background:var(--bg2,#F4F5FA);border-radius:12px;padding:10px 12px;font-size:13px;color:var(--muted,#5B6B8C)}.tt66c .hj b{font-size:20px;color:var(--ink,#0A1733);font-weight:800}.tt66c .ac{margin-top:auto;display:flex;flex-direction:column;gap:8px}.tt66c .ac .btn{display:flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;padding:12px 14px;border-radius:12px;font-size:14px}.tt66c .ac .btn svg{width:18px;height:18px;flex:none}.tt66c.f .ac .btn:not(.sec){background:#0E9F5B;border-color:#0E9F5B}.tt66c .lk{display:flex;gap:8px}.tt66c .lk .btn{flex:1}.btn .i66{width:16px;height:16px;vertical-align:-3px;margin-right:6px}@media(max-width:700px){.tt66g{grid-template-columns:1fr}.tt66c .lk{flex-direction:column}}", 
    document.head.appendChild(t);
}();

{
    const t = go;
    go = function(e) {
        const o = t.apply(this, arguments);
        return setTimeout(() => {
            const t = $("#view");
            if (!t) return;
            const e = $("#tr-totem", t);
            e && !e.dataset.tt66 && (e.dataset.tt66 = 1, e.textContent = "Totens de ponto", 
            e.onclick = totens66);
        }, 80), "ponto" === e && (podeEditar() || can("gestor")) && setTimeout(() => {
            const t = $("#view");
            if (!t || $("#tt66b", t)) return;
            const e = $("#afd65", t), o = `<button class="btn sm" id="tt66b">${IC66.barras.replace("<svg", '<svg class="i66"')}Totens de ponto</button>`;
            e ? (e.insertAdjacentHTML("afterbegin", o), e.style.gap = "8px") : t.insertAdjacentHTML("afterbegin", `<div class="row" style="justify-content:flex-end;margin-bottom:8px">${o}</div>`), 
            $("#tt66b", t).onclick = totens66;
        }, 80), "colab" === e && podeEditar() && can("admin", "rh") && setTimeout(() => {
            const t = $("#view");
            t && !$("#cr66b", t) && (t.insertAdjacentHTML("afterbegin", `<div class="row" style="justify-content:flex-end;margin-bottom:8px"><button class="btn sec sm" id="cr66b">${IC66.imp.replace("<svg", '<svg class="i66"')}Imprimir crachás com código de barras</button></div>`), 
            $("#cr66b", t).onclick = imprimirCrachas66);
        }, 80), o;
    };
}

async function cbAut69(t, e, o) {
    const a = await crypto.subtle.digest("SHA-256", (new TextEncoder).encode(`${S.tenant.id}|${t.cpf || ""}|${e}T${o}`));
    return [ ...new Uint8Array(a) ].map(t => t.toString(16).padStart(2, "0")).join("").slice(0, 32).toUpperCase().match(/.{4}/g).join("-");
}

async function cbRecibo69(t, e, o, a, i) {
    const c = iso(hoje()), r = await cbAut69(e, c, o.h).catch(__e => (self.__eng && __eng(__e), 
    "")), n = S.data.config.empresa || {}, s = document.createElement("div");
    s.className = "cb-rc", s.setAttribute("role", "status"), s.innerHTML = `<div class="cb-rc-in"><div class="cb-rc-ok">✓</div><div class="cb-rc-f">${i ? `<img src="${i}" alt="">` : esc(e.nome.split(" ").map(t => t[0]).slice(0, 2).join(""))}</div><h3>${esc(e.nome)}</h3><div class="cb-rc-h">${o.h}</div><div class="cb-rc-t">${esc(o.rot)} · ${fd(c)}</div>\n    <dl><div><dt>Empresa</dt><dd>${esc(n.nome || S.tenant.nome || "")}</dd></div><div><dt>Local</dt><dd>${esc(a || "—")}</dd></div><div><dt>Cargo</dt><dd>${esc(e.cargo || "—")}</dd></div><div><dt>Autenticação</dt><dd style="font-family:monospace;font-size:12px">${esc(r)}</dd></div></dl>\n    <p>Comprovante de registro de ponto enviado para o Portal do Colaborador de ${esc(e.nome.split(" ")[0])} (Ponto &gt; Meus comprovantes).</p></div>`, 
    t.appendChild(s), setTimeout(() => s.classList.add("sai"), 6500), setTimeout(() => s.remove(), 7e3), 
    s.onclick = () => s.remove();
    try {
        "function" == typeof pushEnviar && pushEnviar({
            colabs: [ e.id ]
        }, "Ponto registrado", `${o.rot} às ${o.h} de ${fd(c)}${a ? " · " + a : ""}. Toque para ver o comprovante.`, PUSH_PORTAL, "ponto-codigo");
    } catch (t) {
        self.__eng && __eng(t);
    }
}

!function() {
    const t = document.createElement("style");
    t.textContent = "#cb66 .cv{position:relative}#cb66 .cb-bar{position:absolute;left:10px;right:10px;bottom:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}#cb66 .cb-bar span{flex:1;min-width:0;font-size:12.5px;color:#fff;background:rgba(0,0,0,.45);padding:6px 10px;border-radius:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#cb66 .cb-bar button{border:0;border-radius:10px;padding:10px 14px;font-weight:700;background:#fff;color:#0A1733;cursor:pointer}#cb66 .cb-bar #cb-tr{background:#1A5CFF;color:#fff}\n.cb-rc{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:rgba(5,12,30,.72);padding:16px;animation:cbrc .25s ease-out}.cb-rc.sai{opacity:0;transition:opacity .4s}@keyframes cbrc{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}\n.cb-rc-in{background:#fff;color:#0A1733;border-radius:22px;width:min(420px,100%);padding:22px 20px 18px;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.45);border-top:6px solid #0E9F5B;position:relative}\n.cb-rc-ok{position:absolute;top:-22px;left:50%;transform:translateX(-50%);width:44px;height:44px;border-radius:50%;background:#0E9F5B;color:#fff;font-size:24px;font-weight:800;display:grid;place-items:center;box-shadow:0 6px 16px rgba(14,159,91,.4)}\n.cb-rc-f{width:76px;height:76px;border-radius:50%;margin:10px auto 8px;background:#E8EFFF;color:#1A5CFF;font-weight:800;font-size:26px;display:grid;place-items:center;overflow:hidden}.cb-rc-f img{width:100%;height:100%;object-fit:cover}\n.cb-rc h3{margin:0;font-size:20px}.cb-rc-h{font-size:46px;font-weight:800;letter-spacing:-.02em;line-height:1.05;margin-top:4px}.cb-rc-t{font-weight:700;color:#0E9F5B;margin-bottom:12px}\n.cb-rc dl{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:left}.cb-rc dl div{background:#F4F6FB;border-radius:10px;padding:8px 10px}.cb-rc dt{font-size:11px;color:#5B6B8C;text-transform:uppercase;letter-spacing:.03em}.cb-rc dd{margin:2px 0 0;font-weight:700;font-size:13.5px;word-break:break-word}\n.cb-rc p{margin:12px 0 0;font-size:12.5px;color:#5B6B8C}", 
    document.head.appendChild(t);
}();
