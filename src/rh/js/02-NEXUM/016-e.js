window.addEventListener("storage", a => {
    if ("nexum:tenants" !== a.key || !S.tenant || FB_ON) return;
    const e = Store.tenants().find(a => a.id === S.tenant.id);
    if (!e) return;
    const o = [ "plano", "trial", "suspenso", "bloqueado", "expira" ].some(a => e[a] !== S.tenant[a]);
    Object.assign(S.tenant, e), o && (renderApp(), toast("Sua licença foi atualizada."));
}), window.addEventListener("storage", a => {
    if (!S.tenant || !a.key || !a.key.startsWith(`nexum:${S.tenant.id}:`)) return;
    const e = a.key.split(":")[2];
    if (!COLS.includes(e)) return;
    if (S.data[e] = Store.get(S.tenant.id, e, "config" === e ? {} : []), atualizarBadge(), 
    $("#modal-root").innerHTML) return;
    const o = document.activeElement;
    o && o.matches("input,textarea,select") || (atualizarTopo(), [ "dash", "tempo", "bio", "portal", "ponto", "ferias", "ocorr", "atest", "adv", "susp", "com", "chat", "bh", "colab", "abs", "adiant", "agenda" ].includes(S.view) && go(S.view));
});

const BIO = {
    URL: "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/",
    RIGOR: {
        rigoroso: .4,
        padrao: .45,
        flexivel: .5
    },
    LIM_OK: .45,
    LIM_DUV: .53,
    MARGEM: .06,
    SEMELHANTE: .5,
    TEXTO: {
        rosto: "Olhe para a câmera",
        piscar: "Pisque os olhos devagar",
        esq: "Vire o rosto para a sua ESQUERDA",
        dir: "Vire o rosto para a sua DIREITA",
        boca: "Abra bem a boca"
    },
    pronto: null,
    det: null,
    setRigor(a) {
        BIO.LIM_OK = BIO.RIGOR[a] || BIO.RIGOR.padrao, BIO.LIM_DUV = +(BIO.LIM_OK + .08).toFixed(2);
    },
    carregar: () => (BIO.pronto || (BIO.pronto = new Promise((a, e) => {
        const o = async () => {
            try {
                const e = faceapi.tf;
                let o = !1;
                try {
                    o = await e.setBackend("webgl");
                } catch (a) {}
                o && "webgl" === e.getBackend() || await e.setBackend("cpu"), await e.ready();
                const t = BIO.URL + "model/";
                await faceapi.nets.tinyFaceDetector.loadFromUri(t), await faceapi.nets.faceLandmark68Net.loadFromUri(t), 
                await faceapi.nets.faceRecognitionNet.loadFromUri(t), await BIO.aquecer(!0), a();
            } catch (a) {
                BIO.pronto = null, e(a);
            }
        };
        if (window.faceapi) return o();
        const t = document.createElement("script");
        t.src = BIO.URL + "dist/face-api.js", t.onload = o, t.onerror = () => {
            BIO.pronto = null, e(new Error("download"));
        }, document.head.appendChild(t);
    })), BIO.pronto),
    carregarDetector: () => (BIO.det || (BIO.det = (async () => {
        if (window.faceapi || await new Promise((a, e) => {
            const o = document.createElement("script");
            o.src = BIO.URL + "dist/face-api.js", o.onload = a, o.onerror = () => e(new Error("download")), 
            document.head.appendChild(o);
        }), !faceapi.nets.tinyFaceDetector.isLoaded) {
            const a = faceapi.tf;
            let e = !1;
            try {
                e = await a.setBackend("webgl");
            } catch (a) {}
            e && "webgl" === a.getBackend() || await a.setBackend("cpu"), await a.ready(), await faceapi.nets.tinyFaceDetector.loadFromUri(BIO.URL + "model/"), 
            await BIO.aquecer(!1);
        }
    })().catch(a => {
        throw BIO.det = null, a;
    })), BIO.det),
    previa(a, e) {
        const o = document.createElement("canvas");
        o.className = "cam-cv", o.setAttribute("aria-hidden", "true"), a.parentElement === e ? a.after(o) : e.appendChild(o);
        const t = o.getContext("2d");
        let s = !0, i = 0;
        const n = () => {
            if (!s) return;
            requestAnimationFrame(n);
            const r = a.videoWidth, d = a.videoHeight;
            if (!r || !d || a.readyState < 2) return;
            const l = Math.min(2, devicePixelRatio || 1), c = Math.round(e.clientWidth * l), p = Math.round(e.clientHeight * l);
            if (!c || !p) return;
            o.width === c && o.height === p || (o.width = c, o.height = p);
            let m = r, u = d;
            r / d > c / p ? m = d * c / p : u = r * p / c;
            try {
                t.setTransform(1, 0, 0, 1, 0, 0), a.classList.contains("traseira") || (t.translate(c, 0), 
                t.scale(-1, 1)), t.drawImage(a, (r - m) / 2, (d - u) / 2, m, u, 0, 0, c, p), i = 0;
            } catch (a) {
                ++i > 30 && (s = !1, o.classList.add("hidden"));
            }
        };
        return requestAnimationFrame(n), () => {
            s = !1, o.remove();
        };
    },
    esperarVideo(a, e = 6e3) {
        try {
            const e = a.play();
            e && e.catch && e.catch(() => {});
        } catch (a) {}
        return new Promise(o => {
            const t = Date.now(), s = () => a.videoWidth > 0 && a.readyState >= 2, i = () => {
                if (s() || Date.now() - t > e) return o(s());
                setTimeout(i, 50);
            };
            i();
        });
    },
    async aquecer(a) {
        try {
            const e = document.createElement("canvas");
            e.width = 128, e.height = 128;
            const o = e.getContext("2d");
            if (o.fillStyle = "#888", o.fillRect(0, 0, 128, 128), a ? await faceapi.detectAllFaces(e, BIO.opts(256)).withFaceLandmarks() : await faceapi.detectSingleFace(e, BIO.opts(224)), 
            a) try {
                await faceapi.computeFaceDescriptor(e);
            } catch (a) {}
        } catch (a) {}
    },
    preCarregar() {
        if (BIO._pre) return;
        BIO._pre = !0;
        const a = () => BIO.carregar().catch(() => {
            BIO._pre = !1;
        });
        "requestIdleCallback" in window ? requestIdleCallback(a, {
            timeout: 4e3
        }) : setTimeout(a, 1500);
    },
    detectar: a => faceapi.detectSingleFace(a, BIO.opts(224)),
    posicao(a, e) {
        const o = e.videoWidth || 640, t = e.videoHeight || 480;
        let s = o, i = t;
        o / t > .75 ? s = .75 * t : i = o / .75;
        const n = (o - s) / 2, r = (t - i) / 2, d = (a.x + a.width / 2 - n) / s, l = (a.y + a.height / 2 - r) / i, c = a.width / s;
        return c < .3 ? "longe" : c > .9 ? "perto" : Math.abs(d - .5) > .14 || Math.abs(l - .44) > .16 ? "centro" : "ok";
    },
    opts: (a = 320) => new faceapi.TinyFaceDetectorOptions({
        inputSize: a,
        scoreThreshold: .5
    }),
    ear(a) {
        const e = (a, e) => Math.hypot(a.x - e.x, a.y - e.y);
        return (e(a[1], a[5]) + e(a[2], a[4])) / (2 * e(a[0], a[3]) || 1);
    },
    olhos: a => (BIO.ear(a.getLeftEye()) + BIO.ear(a.getRightEye())) / 2,
    yaw(a) {
        const e = a.getJawOutline(), o = a.getNose(), t = e[16].x - e[0].x;
        return t > 0 ? (o[3].x - e[0].x) / t : .5;
    },
    boca(a) {
        const e = a.getMouth(), o = (a, e) => Math.hypot(a.x - e.x, a.y - e.y), t = o(e[12], e[16]);
        return t > 0 ? o(e[14], e[18]) / t : 0;
    },
    dist(a, e) {
        let o = 0;
        for (let t = 0; t < 128; t++) {
            const s = a[t] - e[t];
            o += s * s;
        }
        return Math.sqrt(o);
    },
    distAmostra(a, e) {
        const o = (e || []).map(e => BIO.dist(a, e)).sort((a, e) => a - e);
        if (!o.length) return 1 / 0;
        const t = Math.min(2, o.length);
        return o.slice(0, t).reduce((a, e) => a + e, 0) / t;
    },
    mediana(a) {
        const e = a.slice().sort((a, e) => a - e), o = e.length >> 1;
        return e.length % 2 ? e[o] : (e[o - 1] + e[o]) / 2;
    },
    avaliar(a, e) {
        if (!a.length || !(e || []).length) return {
            d: 1 / 0,
            max: 1 / 0,
            ok: !1,
            duvidoso: !1
        };
        const o = a.map(a => BIO.distAmostra(a, e)), t = BIO.mediana(o), s = Math.max(...o), i = t < BIO.LIM_OK && s < BIO.LIM_DUV;
        return {
            d: t,
            max: s,
            ok: i,
            duvidoso: !i && t < BIO.LIM_DUV
        };
    },
    consistencia(a) {
        let e = 0;
        for (let o = 0; o < a.length; o++) for (let t = o + 1; t < a.length; t++) e = Math.max(e, BIO.dist(a[o], a[t]));
        return {
            max: e,
            ok: e <= .45
        };
    },
    identificar(a, e) {
        const o = e.map(e => {
            const o = a.map(a => BIO.distAmostra(a, e.descs));
            return {
                f: e,
                d: BIO.mediana(o),
                max: Math.max(...o)
            };
        }).sort((a, e) => a.d - e.d), t = o[0], s = o[1];
        if (!t) return null;
        const i = t.d < BIO.LIM_OK && t.max < BIO.LIM_DUV, n = s ? s.d - t.d : 1 / 0;
        return {
            f: t.f,
            dist: t.d,
            margem: n,
            ok: i && n >= BIO.MARGEM,
            ambiguo: i && n < BIO.MARGEM,
            duvidoso: !i && t.d < BIO.LIM_DUV
        };
    },
    semelhantes: (a, e, o) => e.filter(a => a.colabId !== o && (a => {
        const e = "function" == typeof colabById && colabById(a);
        return !!e && "desligado" !== e.status;
    })(a.colabId) && a.descs && a.descs.length).map(e => ({
        f: e,
        d: BIO.mediana(a.map(a => BIO.distAmostra(a, e.descs)))
    })).filter(a => a.d < BIO.SEMELHANTE).sort((a, e) => a.d - e.d),
    vetor: a => Array.from(a, a => Math.round(1e4 * a) / 1e4),
    foto(a, e = 240) {
        const o = a.videoWidth || 640, t = a.videoHeight || 480, s = 3 / 4, i = !(a.classList && a.classList.contains("traseira"));
        let n = o, r = t;
        o / t > s ? n = t * s : r = o / s;
        const d = document.createElement("canvas");
        d.width = e, d.height = Math.round(e / s);
        const l = d.getContext("2d");
        i && (l.translate(e, 0), l.scale(-1, 1)), l.drawImage(a, (o - n) / 2, (t - r) / 2, n, r, 0, 0, d.width, d.height);
        const c = a.parentElement && a.parentElement.querySelector(".bio-flash");
        return c && (c.classList.remove("on"), c.offsetWidth, c.classList.add("on")), d.toDataURL("image/jpeg", .62);
    },
    ler: a => faceapi.detectAllFaces(a, BIO.opts(256)).withFaceLandmarks(),
    descrever: a => faceapi.detectSingleFace(a, BIO.opts(416)).withFaceLandmarks().withFaceDescriptor(),
    sorteio(a) {
        const e = [ "piscar", "esq", "dir", "boca" ];
        for (let a = e.length - 1; a > 0; a--) {
            const o = Math.floor(Math.random() * (a + 1));
            [e[a], e[o]] = [ e[o], e[a] ];
        }
        return e.slice(0, a);
    },
    async sessao(a, e = {}) {
        const {desafios: o = 2, amostras: t = 3, timeout: s = 5e4, passoMs: i = 15e3, ui: n = {}, parar: r = () => !1} = e, d = a => n.msg && n.msg(a), l = a => n.oval && n.oval(a), c = a => n.prog && n.prog(a), p = a => new Promise(e => setTimeout(e, a)), m = BIO.sorteio(o), u = Date.now(), v = [], b = 1 + m.length + t;
        let f = "inicio", h = 0, g = 0, $ = !1, x = 0, S = null, y = 0, A = 0, E = 0, C = .5, w = .1;
        const D = a => ({
            descs: v,
            foto: S,
            desafios: m,
            ...a
        });
        for (;!r() && Date.now() - u < s; ) {
            let e;
            try {
                e = await BIO.ler(a);
            } catch (a) {
                return D({
                    vivo: !1,
                    erro: "modelo"
                });
            }
            if (r()) return null;
            if (!e.length) {
                A++, l(""), d(A > 8 ? "Não encontrei seu rosto. Centralize e melhore a luz." : BIO.TEXTO.rosto), 
                await p(60);
                continue;
            }
            if (A = 0, e.length > 1) {
                l(""), d("Só uma pessoa pode aparecer na câmera."), await p(150);
                continue;
            }
            const {detection: o, landmarks: s} = e[0], n = BIO.olhos(s), u = BIO.yaw(s), k = BIO.posicao(o.box, a);
            g = Math.max(n, .995 * g);
            const I = !(g > 0) || n > .86 * g, M = u > .4 && u < .6;
            if ("inicio" === f) if (l("ok" === k && M ? "ok" : ""), "ok" !== k) d({
                longe: "Aproxime o rosto",
                perto: "Afaste um pouco a câmera",
                centro: "Centralize o rosto no oval"
            }[k]); else if (M) if (I) {
                if (d("Olhe para a câmera e fique parado"), Date.now() - y > 250) {
                    y = Date.now();
                    const e = await BIO.descrever(a);
                    e && e.detection.score > .6 && (v.push(BIO.vetor(e.descriptor)), S = BIO.foto(a), 
                    C = u, w = BIO.boca(s), f = "desafio", E = Date.now(), g = 0, $ = !1, x = 0);
                }
            } else d("Mantenha os olhos abertos"); else d("Olhe de frente para a câmera"); else if ("desafio" === f) {
                l("ok");
                const a = m[h];
                d(`Desafio ${h + 1} de ${m.length}: ${BIO.TEXTO[a]}`);
                let e = !1;
                if ("piscar" === a ? !$ && g > .2 && n < .74 * g ? $ = !0 : $ && n > .88 * g && (e = !0) : "esq" === a ? (x = u > Math.max(.64, C + .12) ? x + 1 : 0, 
                e = x >= 2) : "dir" === a ? (x = u < Math.min(.36, C - .12) ? x + 1 : 0, e = x >= 2) : "boca" === a && (x = BIO.boca(s) > Math.max(.38, w + .22) ? x + 1 : 0, 
                e = x >= 2), e) h++, x = 0, $ = !1, E = Date.now(), h >= m.length && (f = "amostras", 
                d("Perfeito! Olhe de frente e fique parado")); else if (Date.now() - E > i) return D({
                    vivo: !1,
                    erro: "vivo"
                });
            } else if (l(M && I ? "ok" : ""), M) if (I) {
                if (d("Fique parado…"), Date.now() - y > 250) {
                    y = Date.now();
                    const e = await BIO.descrever(a);
                    e && e.detection.score > .6 && v.push(BIO.vetor(e.descriptor));
                }
                if (v.length >= 1 + t) {
                    const a = BIO.consistencia(v);
                    return c(100), D({
                        vivo: !0,
                        erro: a.ok ? null : "troca",
                        consist: +a.max.toFixed(3)
                    });
                }
            } else d("Mantenha os olhos abertos"); else d("Olhe de frente para a câmera");
            c(Math.round((("inicio" === f ? 0 : 1) + ("desafio" === f ? h : "amostras" === f ? m.length + Math.max(0, v.length - 1) : 0)) / b * 100)), 
            await p(40);
        }
        return D({
            vivo: "amostras" === f,
            erro: "amostras" === f ? "amostras" : "desafio" === f ? "vivo" : "rosto"
        });
    },
    tela({titulo: a = "Tire sua foto", onCancelar: e} = {}) {
        const o = a => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${a}</svg>`, t = document.createElement("div");
        t.className = "cam-tela", t.setAttribute("role", "dialog"), t.setAttribute("aria-modal", "true"), 
        t.setAttribute("aria-label", a), t.innerHTML = `<header class="cam-topo"><button class="cam-voltar" type="button" aria-label="Voltar">${o('<path d="M19 12H5M12 19l-7-7 7-7"/>')}</button><span>${a}</span></header>\n      <div class="cam-aviso" id="bd" role="status" aria-live="polite">Abrindo a câmera…</div>\n      <div class="cam-meio"><div class="cam-oval" id="bo"><video id="bv" autoplay playsinline muted></video><div class="bio-flash"></div></div><div class="cam-prog" aria-hidden="true"><i id="bp"></i></div></div>\n      <div class="cam-base"><button class="btn cam-acao hidden" type="button"></button><span class="sp"></span>\n        <button class="cam-bt" type="button" id="cam-troca">${o('<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/>')}<span>Câmera</span></button>\n        <button class="cam-bt" type="button" id="cam-som" aria-pressed="false">${o('<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>')}<span>Som</span></button></div>`, 
        document.body.appendChild(t);
        const s = t.querySelector("#bv"), i = t.querySelector("#bd"), n = t.querySelector("#bo"), r = t.querySelector("#cam-som"), d = t.querySelector(".cam-acao");
        let l = null, c = !0, p = "1" === localStorage.getItem("nexum:som"), m = "", u = 0, v = !1, b = null;
        const f = () => {
            r.setAttribute("aria-pressed", p), r.classList.toggle("on", p);
        };
        f();
        const h = a => {
            if (p && window.speechSynthesis && a !== m && !(Date.now() - u < 1400)) {
                m = a, u = Date.now();
                try {
                    speechSynthesis.cancel();
                    const e = new SpeechSynthesisUtterance(a.replace(/^Desafio \d+ de \d+: /, ""));
                    e.lang = "pt-BR", e.rate = 1.05, speechSynthesis.speak(e);
                } catch (a) {}
            }
        }, g = {
            el: t,
            v: s,
            msg(a) {
                i.textContent !== a && (i.textContent = a), h(a);
            },
            oval(a) {
                n.className = "cam-oval" + ("ok" === a ? " ok" : "");
            },
            prog(a) {
                const e = t.querySelector("#bp");
                e && (e.style.width = a + "%");
            },
            acao(a, e) {
                d.textContent = a, d.classList.remove("hidden"), d.onclick = e;
            },
            async abrirCamera(a = "user") {
                const e = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: a,
                        width: {
                            ideal: 640
                        },
                        height: {
                            ideal: 480
                        }
                    },
                    audio: !1
                });
                v ? e.getTracks().forEach(a => a.stop()) : (l && l.getTracks().forEach(a => a.stop()), 
                l = e, c = "user" === a, s.classList.toggle("traseira", !c), s.srcObject = l, await BIO.esperarVideo(s), 
                b || (b = BIO.previa(s, n)));
            },
            fechar() {
                if (!v) {
                    v = !0, b && b(), l && l.getTracks().forEach(a => a.stop());
                    try {
                        window.speechSynthesis && speechSynthesis.cancel();
                    } catch (a) {}
                    document.removeEventListener("keydown", $), t.remove();
                }
            }
        }, $ = a => {
            "Escape" === a.key && e && e();
        };
        return document.addEventListener("keydown", $), t.querySelector(".cam-voltar").onclick = () => e && e(), 
        t.querySelector("#cam-troca").onclick = async () => {
            try {
                await g.abrirCamera(c ? "environment" : "user");
            } catch (a) {
                g.msg("Este aparelho não tem outra câmera disponível.");
            }
        }, r.onclick = () => {
            if (p = !p, localStorage.setItem("nexum:som", p ? "1" : "0"), f(), m = "", u = 0, 
            p) h(i.textContent); else try {
                speechSynthesis.cancel();
            } catch (a) {}
        }, setTimeout(() => t.querySelector(".cam-voltar").focus(), 30), g;
    },
    capturar: ({titulo: a = "Tire sua foto", amostras: e = 3, desafios: o = 2, timeout: t = 5e4} = {}) => new Promise(async s => {
        let i = !1;
        const n = BIO.tela({
            titulo: a,
            onCancelar: () => r(null)
        }), r = a => {
            i || (i = !0, n.fechar(), s(a));
        };
        n.msg("Abrindo a câmera…");
        const d = BIO.carregar();
        try {
            await n.abrirCamera("user");
        } catch (a) {
            return r({
                erro: "camera",
                descs: []
            });
        }
        if (i) return;
        window.faceapi && faceapi.nets.faceRecognitionNet.isLoaded || n.msg("Preparando o reconhecimento facial…");
        try {
            await Promise.race([ d, new Promise((a, e) => setTimeout(() => e(new Error("tempo")), 9e4)) ]);
        } catch (a) {
            return r({
                erro: "modelo",
                descs: []
            });
        }
        if (i) return;
        const l = await BIO.sessao(n.v, {
            desafios: o,
            amostras: e,
            timeout: t,
            parar: () => i,
            ui: {
                msg: a => n.msg(a),
                oval: a => n.oval(a),
                prog: a => n.prog(a)
            }
        });
        l && r(l);
    })
}, faceOk = a => !!a && "aprovado" === a.status && !0 === a.vivo, distM = (a, e) => {
    const o = a => a * Math.PI / 180, t = o(e.lat - a.lat), s = o(e.lng - a.lng), i = Math.sin(t / 2) ** 2 + Math.cos(o(a.lat)) * Math.cos(o(e.lat)) * Math.sin(s / 2) ** 2;
    return 12742e3 * Math.asin(Math.sqrt(i));
}, minutos = a => {
    const [e, o] = String(a).split(":").map(Number);
    return 60 * e + o;
}, ESC_DIA = (a, e) => prevMin(e, a, S.data.config), regDia = (a, e) => S.data.ponto.find(o => o.colabId === a && o.data === e), inicioControle = () => S.data.ponto.reduce((a, e) => e.data < a ? e.data : a, iso(hoje())), pontoFechado = a => !!(S.data.config.fechamentos || {})[a.slice(0, 7)], confianca = a => Math.round(100 * Math.max(0, Math.min(1, (.8 - a) / .5))), hhmmss = () => (new Date).toLocaleTimeString("pt-BR"), fotoColab = a => {
    const e = a && S.data.faces.find(e => e.colabId === a.id);
    return e && e.foto || a && a.foto || "";
}, avatar = (a, e = 36) => {
    const o = fotoColab(a);
    return o ? `<img src="${o}" alt="" style="width:${e}px;height:${e}px;border-radius:50%;object-fit:cover;flex:none">` : `<div class="av" style="width:${e}px;height:${e}px">${iniciais(a.nome)}</div>`;
};

function emFolga(a, e) {
    const o = pd(e);
    if (S.data.ferias.some(e => e.colabId === a.id && pd(e.inicio) <= o && addD(pd(e.inicio), e.dias - 1) >= o)) return "Férias";
    const t = S.data.ocorr.find(e => e.colabId === a.id && [ "atestado", "suspensao", "abono", "afast_inss", "lic_maternidade", "lic_paternidade", "lic_casamento", "lic_luto" ].includes(e.tipo) && e.dias && pd(e.inicio || e.data) <= o && addD(pd(e.inicio || e.data), e.dias - 1) >= o);
    return t ? TIPOS_OCORR[t.tipo] : "";
}

function statusAgora(a, e = iso(hoje())) {
    const o = S.data.config, t = regDia(a.id, e), s = t ? t.marc.slice().sort() : [], i = emFolga(a, e), n = turnoDia(a, pd(e), o), r = feriado(e, o, a);
    if (s.length) return {
        st: s.length % 2 ? "presente" : "saiu",
        m: s,
        folga: i,
        tur: n
    };
    if (i) return {
        st: "folga",
        m: s,
        folga: i,
        tur: n
    };
    if (!n) return {
        st: "descanso",
        m: s,
        folga: r ? `Feriado: ${r}` : "",
        tur: n
    };
    if (e === iso(hoje())) {
        const a = new Date;
        if (60 * a.getHours() + a.getMinutes() < hmMin(n.ent) + expediente().tol) return {
            st: "aguardando",
            m: s,
            folga: "",
            tur: n
        };
    }
    return {
        st: "ausente",
        m: s,
        folga: "",
        tur: n
    };
}

function ajustarPonto(a, e, o) {
    const t = colabById(a), s = regDia(a, e);
    if (pontoFechado(e)) return toast(`O ponto de ${mesNome(e.slice(0, 7))} está fechado. Reabra em Ponto Biométrico > Mensal.`, !0);
    modal(`Ajustar ponto — ${t.nome}`, `<p class="hint" style="margin-top:0">${fd(e)}. Preencha só os horários que existem; deixe em branco os que não houve.</p>${camposMarcacao(s ? s.marc : [])}\n    <div class="fld"><label for="aj-j">Justificativa do ajuste</label><input class="inp" id="aj-j" placeholder="Ex.: esqueceu de marcar a saída"></div>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="aj-ok">Salvar ajuste</button>',
        onMount: i => $("#aj-ok", i).onclick = () => {
            const n = [ ...$$("[data-aj]", i).map(a => a.value).filter(Boolean), ...(s ? s.marc.slice().sort() : []).slice(6) ], r = $("#aj-j", i).value.trim();
            if (n.some(a => !/^([01]\d|2[0-3]):[0-5]\d$/.test(a))) return toast("Use o formato HH:MM, por exemplo 08:05.", !0);
            if (!r) return toast("Informe a justificativa do ajuste.", !0);
            let d = regDia(a, e);
            d || (d = {
                id: uid(),
                colabId: a,
                data: e,
                marc: []
            }, S.data.ponto.push(d)), d.marc = [ ...new Set(n) ].sort(), d.ajustes = [ ...d.ajustes || [], {
                em: (new Date).toISOString(),
                por: S.user.nome,
                j: r
            } ], save("ponto"), audit(`Ajustou ponto de ${t.nome} em ${fd(e)}: ${r}`), closeModal(), 
            toast("Ajuste salvo."), o && o();
        }
    });
}

const supUid = () => S.user && (S.user.uid || S.user.id) || "", SUP_ST = {
    bot: "Com o assistente",
    analise: "Em análise",
    concluido: "Concluído",
    cancelado: "Cancelado"
}, SUP = {
    aberto: !1,
    prot: null,
    doc: null,
    lista: [],
    unsub: null,
    unsubL: null,
    dig: !1
}, supN = (a = 20) => `<svg width="${a}" height="${Math.round(.9 * a)}" viewBox="20 20 580 520" aria-hidden="true"><path d="M30 528V196c0-30 18-48 46-50L226 260v136z" fill="#1557E0"/><path d="M404 124 578 30v330H404z" fill="#0E43BF"/><path d="M36 168c8-32 42-56 78-82 26-19 50-44 74-54 22-9 44-4 60 12l316 290c16 15 16 32 2 46l-96 90c-16 15-38 15-54 0L104 166c-18-16-48-20-68 2z" fill="#2F8CFF"/></svg>`, supHora = a => new Date(a).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
}), supProt = () => {
    const a = new Date;
    return String(a.getFullYear()).slice(2) + String(a.getMonth() + 1).padStart(2, "0") + String(a.getDate()).padStart(2, "0") + String(Math.floor(1e3 + 9e3 * Math.random()));
}, supMsg = (a, e) => ({
    id: uid(8),
    de: a,
    t: String(e).slice(0, 4e3),
    em: (new Date).toISOString(),
    por: "rh" === a && S.user && S.user.nome || ""
}), SupDB = {
    local: () => JSON.parse(localStorage.getItem("nexum:suporte") || "{}"),
    salvaLocal: a => localStorage.setItem("nexum:suporte", JSON.stringify(a)),
    async criar(a) {
        if (FB_ON) return FB.db.doc(`suporte/${a.protocolo}`).set(a);
        const e = SupDB.local();
        e[a.protocolo] = a, SupDB.salvaLocal(e), SupDB.avisa();
    },
    async add(a, e, o = {}) {
        if (FB_ON) return FB.db.doc(`suporte/${a}`).update({
            msgs: firebase.firestore.FieldValue.arrayUnion(e),
            atualizadoEm: e.em,
            ...o
        });
        const t = SupDB.local();
        t[a].msgs.push(e), Object.assign(t[a], {
            atualizadoEm: e.em
        }, o), SupDB.salvaLocal(t), SupDB.avisa();
    },
    async set(a, e) {
        if (FB_ON) return FB.db.doc(`suporte/${a}`).update(e);
        const o = SupDB.local();
        Object.assign(o[a], e), SupDB.salvaLocal(o), SupDB.avisa();
    },
    ouvintes: [],
    avisa() {
        SupDB.ouvintes.forEach(a => a());
    },
    ouvirLista(a) {
        if (FB_ON) return FB.db.collection("suporte").where("uid", "==", supUid()).onSnapshot(e => a(e.docs.map(a => a.data())), () => a([]));
        const e = () => a(Object.values(SupDB.local()).filter(a => a.uid === supUid()));
        return SupDB.ouvintes.push(e), e(), () => {
            SupDB.ouvintes = SupDB.ouvintes.filter(a => a !== e);
        };
    }
};

function supSistema() {
    const a = licenca(), e = S.tenant;
    return `Você é o assistente de suporte do NEXUM RH, um sistema de RH por assinatura para comércio e redes de lojas no Brasil. Responda em português do Brasil, com frases curtas e passos numerados quando for um "como faço". Seja cordial e direto. Nunca invente recursos: se não souber, diga que não tem certeza e sugira o botão "Falar com atendente". Para pagamento, cobrança, bloqueio, cancelamento, erro técnico ou pedido de algo que o sistema não faz, sugira "Falar com atendente". Não dê parecer jurídico definitivo: lembre que cálculos devem ser conferidos com a contabilidade.\nContexto do cliente: empresa ${e.nome}; plano ${a.plano.nome}${a.trial ? " (teste grátis)" : ""}; licença vence em ${fd(e.expira)}; situação: ${a.bloqueada ? "bloqueada" : a.ativa ? a.tolerancia ? "vencida, em tolerância" : "ativa" : "somente leitura (vencida)"}; usuário ${S.user.nome}, papel ${S.user.role}.\nOnde ficam as coisas: menu lateral com Dashboard; EQUIPE (Colaboradores, Ponto, Escalas, Férias, Afastamentos e ocorrências, Saúde e segurança, Contratos e documentos); COMUNICAÇÃO (Portal do colaborador, Solicitações, Chat, Comunicados, Canal de ética); FINANCEIRO (Folha mensal, Holerites, Adiantamentos e vales, 13º, Rescisões, Comissões); CONTRATAÇÃO (Admissão, Recrutamento); FERRAMENTAS (Calculadoras, Relatórios, Auditoria, Backup). Configurações (ícone de engrenagem/menu do usuário): Empresa, Lojas, Jornada e escalas, Feriados, Convenção coletiva, Plano (pagamento por PIX), Integrações, Usuários.\nRegras do plano: Ponto Essencial R$ 99 até 10 funcionários (só cadastro, ponto biométrico, banco de horas, atestados, chat e holerite), Profissional R$ 299 até 50, Empresa R$ 499 ilimitado; Recrutamento e Seleção R$ 289 à parte. Sem pagamento: até o 5º dia após o vencimento funciona com aviso; do 6º ao 15º só leitura e o ponto pelo portal fica suspenso; a partir do 16º o sistema e o portal são bloqueados, restando pagar e baixar o backup.\nRecursos: ponto pelo rosto com prova de vida e localização da loja; banco de horas; folha com INSS, IRRF e FGTS 2026; holerites assinados com foto no portal; documentos e contratos com assinatura; férias com aviso e recibo; rescisão com TRCT e carta de dispensa; portal do colaborador com senha definida pelo RH (Portal do colaborador > liberar acesso); importação de funcionários por planilha do Excel.\nRecursos recentes: limite dos pedidos de adiantamento pelo portal em Financeiro > Adiantamentos e vales, no quadro do topo (percentual do salário por mês; padrão 40%; zero desliga); mural de aniversariantes e tempo de casa no Início do portal, publicado sozinho; Indique e ganhe em Configurações > Plano (código e link; 1 mês grátis por empresa indicada que assinar); chat de suporte no canto da tela com protocolo; régua de bloqueio por falta de pagamento.`;
}

function supRender() {
    const a = $("#sup-p");
    if (!a) return;
    const e = $(".sp-c", a), o = SUP.doc;
    if ("lista" === SUP.tela) return $(".sp-h small", a).textContent = "Meus atendimentos", 
    e.innerHTML = `<div class="sp-lst">${SUP.lista.length ? SUP.lista.slice().sort((a, e) => (e.atualizadoEm || "").localeCompare(a.atualizadoEm || "")).map(a => `<button data-sp-abre="${a.protocolo}"><span style="flex:1"><b>Protocolo ${a.protocolo}</b><span>${new Date(a.criadoEm).toLocaleString("pt-BR").slice(0, 17)} · ${esc(((a.msgs || []).filter(a => "rh" === a.de).pop() || {}).t || "sem mensagens").slice(0, 40)}</span></span><span class="sp-st ${a.status}">${SUP_ST[a.status]}</span></button>`).join("") : '<p style="color:#7A8199;text-align:center;margin-top:30px">Você ainda não abriu nenhum atendimento.</p>'}</div><button class="sp-ini" data-sp="novo">Iniciar novo chat</button>`, 
    void supEntrada(!1);
    if (!o) return $(".sp-h small", a).textContent = "Estamos aqui para ajudar", e.innerHTML = `<div class="sp-m bot"><span class="mini">${supN(18)}</span><div class="bb">Olá${S.user ? ", " + esc(String(S.user.nome).split(" ")[0]) : ""}! Este é o suporte do NEXUM RH. Toque em <b>Iniciar chat</b> para tirar dúvidas com o assistente ou falar com um atendente.</div></div><button class="sp-ini" data-sp="novo">Iniciar chat</button>${SUP.lista.length ? '<button class="sp-ini" data-sp="lista" style="border-color:#C9CFDB;font-weight:500">Meus atendimentos</button>' : ""}`, 
    void supEntrada(!1);
    $(".sp-h small", a).textContent = `Protocolo ${o.protocolo} · ${SUP_ST[o.status]}`;
    let t = "", s = "";
    (o.msgs || []).forEach(a => {
        const e = new Date(a.em).toLocaleDateString("pt-BR");
        e !== t && (t = e, s += `<div class="sp-dia">${e}</div>`), s += `<div class="sp-m ${a.de}">${"rh" !== a.de ? `<span class="mini">${supN(18)}</span>` : ""}<div class="bb">${"dono" === a.de ? `<b style="display:block;font-size:12px;color:#1F5FE8">Atendente NEXUM${a.por && ![ "NEXUM", "Proprietária" ].includes(a.por) ? " · " + esc(String(a.por).split(" ")[0]) : ""}</b>` : ""}${esc(a.t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}${a.anexo ? supAnexoChip(o.protocolo, a.anexo) : ""}${a.pagamento && a.pagamento.fatura ? supPagCard(a.pagamento) : ""}</div></div><div class="sp-hr">${supHora(a.em)}</div>`;
    });
    const i = [ "concluido", "cancelado" ].includes(o.status);
    if (SUP.dig ? s += `<div class="sp-m bot"><span class="mini">${supN(18)}</span><div class="bb sp-dig"><i></i><i></i><i></i></div></div>` : s += i ? `<div class="sp-dia">Atendimento ${SUP_ST[o.status].toLowerCase()}. </div>${"concluido" === o.status ? o.avaliacao ? `<div class="sp-av-ok">Você avaliou este atendimento: <b>${"★★★★★".slice(0, o.avaliacao.nota)}${"☆☆☆☆☆".slice(0, 5 - o.avaliacao.nota)}</b>. Obrigado!</div>` : `<div class="sp-aval"><b>Como foi o atendimento?</b><div class="sp-est" role="group" aria-label="Nota de 1 a 5">${[ 1, 2, 3, 4, 5 ].map(a => `<button type="button" data-spnota="${a}" aria-label="${a} estrela${a > 1 ? "s" : ""}">★</button>`).join("")}</div><textarea id="sp-com" rows="2" maxlength="300" placeholder="Quer deixar um comentário? (opcional)"></textarea><button type="button" class="sp-ini" id="sp-avok" disabled>Enviar avaliação</button></div>` : ""}<button class="sp-ini" data-sp="novo">Iniciar novo chat</button>` : `<div class="sp-ops">${"bot" === o.status && NEXUM.ia.claude && (o.msgs || []).length > 2 && "bot" === (o.msgs || []).slice(-1)[0].de ? '<button data-sp="completa">Quero uma resposta mais completa</button>' : ""}${"bot" === o.status ? '<button data-sp="atendente">Falar com atendente</button>' : ""}<button data-sp="lista">Meus atendimentos</button></div>`, 
    e.innerHTML = s, e.scrollTop = e.scrollHeight, supEntrada(!i && !SUP.dig), supThumbs(e, o.protocolo), 
    $(".sp-aval", e)) {
        const a = SUP.av = SUP.av && SUP.av.prot === o.protocolo ? SUP.av : {
            prot: o.protocolo,
            nota: 0,
            com: ""
        }, t = () => {
            $$("[data-spnota]", e).forEach(e => e.classList.toggle("on", +e.dataset.spnota <= a.nota)), 
            $("#sp-avok", e).disabled = !a.nota;
        };
        $("#sp-com", e).value = a.com, $("#sp-com", e).oninput = e => {
            a.com = e.target.value;
        }, t(), $$("[data-spnota]", e).forEach(e => {
            e.onclick = () => {
                a.nota = +e.dataset.spnota, t();
            };
        }), $("#sp-avok", e).onclick = async () => {
            if (!a.nota) return toast("Toque nas estrelas para dar a nota.", !0);
            const t = $("#sp-avok", e);
            t.disabled = !0, t.textContent = "Enviando…";
            const s = {
                nota: Math.round(a.nota),
                comentario: String(a.com || "").trim().slice(0, 300),
                em: (new Date).toISOString()
            };
            try {
                await SupDB.set(o.protocolo, {
                    avaliacao: s
                }), o.avaliacao = s, SUP.av = null, supRender(), toast("Obrigado pela avaliação!");
            } catch (a) {
                document.body.contains(t) && (t.disabled = !1, t.textContent = "Enviar avaliação"), 
                toast("permission-denied" === a.code ? "Não foi possível salvar a avaliação agora (permissão). Avise a NEXUM: as regras do sistema precisam ser atualizadas." : "Não foi possível enviar a avaliação: " + (a.code || a.message), !0);
            }
        };
    }
}

function supEntrada(a) {
    const e = $("#sp-t");
    e && (e.disabled = !a, e.placeholder = a ? "Enviar uma mensagem..." : "Inicie um chat para escrever");
}

function supAbrir(a) {
    SUP.unsub && (SUP.unsub(), SUP.unsub = null), SUP.tela = "chat", SUP.prot = a, SUP.doc = SUP.lista.find(e => e.protocolo === a) || null, 
    a && FB_ON && (SUP.unsub = FB.db.doc(`suporte/${a}`).onSnapshot(e => {
        SUP.doc = e.data() || null, SUP.doc && SUP.doc.naoLidoRh && SUP.aberto && SupDB.set(a, {
            naoLidoRh: !1
        }).catch(() => {}), supRender();
    }, () => {})), SUP.doc && SUP.doc.naoLidoRh && SupDB.set(a, {
        naoLidoRh: !1
    }).catch(() => {}), supRender();
}

async function supNovo() {
    const a = supProt(), e = {
        protocolo: a,
        tid: S.tenant.id,
        empresa: S.tenant.nome,
        uid: supUid(),
        nome: S.user.nome || "",
        email: S.user.email || "",
        status: "bot",
        criadoEm: (new Date).toISOString(),
        atualizadoEm: (new Date).toISOString(),
        naoLidoDono: !1,
        naoLidoRh: !1,
        msgs: [ supMsg("bot", `Olá, ${String(S.user.nome || "").split(" ")[0] || "tudo bem"}! Seja bem-vindo(a) ao suporte do NEXUM RH. 😊\nSeu protocolo é ${a}.\n\nSou o assistente virtual: pode perguntar qualquer dúvida sobre o sistema. Se preferir falar com uma pessoa, toque em "Falar com atendente".`) ]
    };
    try {
        await SupDB.criar(e), SUP.lista = [ ...SUP.lista.filter(e => e.protocolo !== a), e ], 
        supAbrir(a), setTimeout(() => $("#sp-t") && $("#sp-t").focus(), 50);
    } catch (a) {
        toast("Não foi possível abrir o atendimento: " + (a.code || a.message), !0);
    }
}

async function supEnviar() {
    const a = $("#sp-t"), e = a.value.trim(), o = SUP.doc;
    if (!e || !o || [ "concluido", "cancelado" ].includes(o.status)) return;
    a.value = "", a.style.height = "";
    const t = supMsg("rh", e);
    o.msgs = [ ...o.msgs || [], t ], supRender();
    try {
        await SupDB.add(o.protocolo, t, "analise" === o.status ? {
            naoLidoDono: !0
        } : {});
    } catch (s) {
        return o.msgs = o.msgs.filter(a => a !== t), supRender(), a.value = e, toast("permission-denied" === s.code ? "Mensagem não enviada: a sua sessão mudou (outra conta entrou em outra aba?). Recarregue a página e envie de novo." : "Mensagem não enviada: " + (s.code || s.message), !0);
    }
    if ("bot" !== o.status) return;
    let s;
    SUP.dig = !0, supRender();
    try {
        const a = o.msgs.slice(-12).map(a => ({
            role: "rh" === a.de ? "user" : "assistant",
            content: a.t
        }));
        s = await perguntarIA(a, supSistema());
    } catch (a) {
        s = "SEM_CHAVE" === a.message ? 'O assistente automático ainda não está disponível. Toque em "Falar com atendente" que uma pessoa responde você.' : 'Não consegui responder agora. Tente de novo em instantes ou toque em "Falar com atendente".';
    }
    SUP.dig = !1;
    const i = supMsg("bot", String(s || "").trim() || "Pode reformular a pergunta?");
    o.msgs = [ ...o.msgs, i ], supRender(), SupDB.add(o.protocolo, i).catch(() => {});
}

async function supAcao(a) {
    const e = SUP.doc;
    if ("novo" === a) return supNovo();
    if ("completa" === a && e) {
        let a;
        SUP.dig = !0, supRender();
        try {
            const o = e.msgs.slice(-12).map(a => ({
                role: "rh" === a.de ? "user" : "assistant",
                content: a.t
            }));
            o.push({
                role: "user",
                content: "Explique de novo, de forma mais completa e detalhada, com o passo a passo no sistema."
            }), a = await perguntarClaude(o, supSistema());
        } catch (e) {
            a = 'Não consegui uma resposta mais completa agora. Toque em "Falar com atendente".';
        }
        SUP.dig = !1;
        const o = supMsg("bot", String(a || "").trim());
        return e.msgs = [ ...e.msgs, o ], supRender(), void SupDB.add(e.protocolo, o).catch(() => {});
    }
    if ("lista" === a) return SUP.unsub && (SUP.unsub(), SUP.unsub = null), SUP.tela = "lista", 
    supRender();
    if ("atendente" === a && e) {
        const a = supMsg("bot", `Pronto! Chamei um atendente do NEXUM. Seu protocolo ${e.protocolo} está em análise.\nPode escrever aqui os detalhes: a resposta aparece neste chat, mesmo se você fechar e abrir de novo (atendimento em dias úteis, das 9h às 18h).`);
        e.status = "analise", e.msgs = [ ...e.msgs || [], a ], supRender();
        try {
            await SupDB.add(e.protocolo, a, {
                status: "analise",
                naoLidoDono: !0
            });
        } catch (a) {
            toast("Não foi possível chamar o atendente: " + (a.code || a.message), !0);
        }
    } else "sair" === a && (SUP.tela = "chat", SUP.doc = null, SUP.prot = null, SUP.unsub && (SUP.unsub(), 
    SUP.unsub = null), supRender());
}

async function supAnexoLer(a) {
    if (/^image\//.test(a.type)) {
        const e = URL.createObjectURL(a), o = await new Promise((a, o) => {
            const t = new Image;
            t.onload = () => a(t), t.onerror = () => o(new Error("Não foi possível ler a imagem.")), 
            t.src = e;
        }), t = Math.min(1, 1600 / Math.max(o.width, o.height)), s = document.createElement("canvas");
        s.width = Math.round(o.width * t), s.height = Math.round(o.height * t), s.getContext("2d").drawImage(o, 0, 0, s.width, s.height), 
        URL.revokeObjectURL(e);
        let i = .82, n = s.toDataURL("image/jpeg", i);
        for (;n.length > 85e4 && i > .3; ) i -= .12, n = s.toDataURL("image/jpeg", i);
        return {
            nome: String(a.name || "foto").replace(/\.\w+$/, "") + ".jpg",
            tipo: "image/jpeg",
            data: n
        };
    }
    if (a.size > 655360) throw new Error("Arquivo grande demais (máximo 640 KB). Envie uma foto ou um PDF menor.");
    const e = await new Promise((e, o) => {
        const t = new FileReader;
        t.onload = () => e(t.result), t.onerror = () => o(new Error("Não foi possível ler o arquivo.")), 
        t.readAsDataURL(a);
    });
    return {
        nome: a.name || "arquivo",
        tipo: a.type || "application/octet-stream",
        data: e
    };
}

async function supAnexar(a) {
    const e = SUP.doc;
    if (!e) return;
    const o = $("#sp-anx");
    o && (o.disabled = !0), toast("Enviando o anexo…");
    try {
        const o = await supAnexoLer(a), t = uid(), s = (new Date).toISOString();
        FB_ON && await FB.db.doc(`suporte/${e.protocolo}/anexos/${t}`).set({
            ...o,
            em: s,
            de: "rh"
        }), SUP.anx = SUP.anx || {}, SUP.anx[t] = o;
        const i = {
            ...supMsg("rh", `📎 ${o.nome}`),
            anexo: FB_ON ? {
                id: t,
                nome: o.nome,
                tipo: o.tipo
            } : {
                id: t,
                nome: o.nome,
                tipo: o.tipo,
                data: o.data
            }
        };
        if (e.msgs = [ ...e.msgs || [], i ], supRender(), await SupDB.add(e.protocolo, i, "bot" === e.status ? {
            status: "analise",
            naoLidoDono: !0
        } : {
            naoLidoDono: !0
        }), "bot" === e.status) {
            e.status = "analise";
            const a = supMsg("bot", "Recebi o seu arquivo e já passei para um atendente do NEXUM, que vai responder por aqui.");
            e.msgs = [ ...e.msgs, a ], supRender(), SupDB.add(e.protocolo, a).catch(() => {});
        }
        toast("Anexo enviado.");
    } catch (a) {
        toast("permission-denied" === a.code ? "Não foi possível enviar: o sistema precisa das regras novas do Firebase." : a.message || "Não foi possível enviar o anexo.", !0);
    }
    o && (o.disabled = !1);
}

function supAnexoChip(a, e) {
    const o = /^image\//.test(e.tipo);
    return `<button type="button" class="sp-anxc" data-spanx="${esc(a)}|${esc(e.id)}" title="Abrir ${esc(e.nome)}">${o ? `<span data-spthumb="${esc(e.id)}">🖼️ Ver foto</span>` : `📎 ${esc(e.nome)}`}</button>`;
}

async function supAnexoBuscar(a, e) {
    if (SUP.anx = SUP.anx || {}, SUP.anx[e]) return SUP.anx[e];
    const o = (SUP.doc && SUP.doc.msgs || []).find(a => a.anexo && a.anexo.id === e);
    if (o && o.anexo.data) return o.anexo;
    const t = await FB.db.doc(`suporte/${a}/anexos/${e}`).get();
    if (!t.exists) throw new Error("Anexo não encontrado.");
    return SUP.anx[e] = t.data();
}

function supThumbs(a, e) {
    $$("[data-spthumb]", a).forEach(async a => {
        try {
            const o = await supAnexoBuscar(e, a.dataset.spthumb);
            a.outerHTML = `<img src="${o.data}" alt="${esc(o.nome)}">`;
        } catch (a) {}
    });
}

function supAnexoAbrir(a, e) {
    const [o, t] = String(a).split(","), s = (o.match(/data:([^;]+)/) || [])[1] || "application/octet-stream", i = atob(t), n = new Uint8Array(i.length);
    for (let a = 0; a < i.length; a++) n[a] = i.charCodeAt(a);
    const r = URL.createObjectURL(new Blob([ n ], {
        type: s
    })), d = document.createElement("a");
    d.href = r, d.target = "_blank", d.rel = "noopener", /^image\/|pdf/.test(s) || (d.download = e || "anexo"), 
    document.body.appendChild(d), d.click(), d.remove(), setTimeout(() => URL.revokeObjectURL(r), 18e4);
}

function suporteIniciar() {
    if (DEMO || !S.user || !S.tenant || document.getElementById("sup-b")) return;
    document.body.insertAdjacentHTML("beforeend", `<div id="sup-p" role="dialog" aria-label="Suporte NEXUM RH"><div class="sp-h"><span class="sp-av">${supN(22)}</span><b>Suporte NEXUM RH<small>IA 24h · humano seg–sex 9h–18h, sáb 9h–13h</small></b><button data-sp="lista" title="Meus atendimentos" aria-label="Meus atendimentos">☰</button><button id="sp-x" aria-label="Minimizar">×</button></div><div class="sp-c"></div>\n    <div class="sp-in"><button id="sp-anx" type="button" aria-label="Anexar foto ou arquivo" title="Anexar foto ou arquivo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.4 11.6-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/></svg></button><input type="file" id="sp-file" accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt" hidden><textarea id="sp-t" rows="1" placeholder="Enviar uma mensagem..." aria-label="Mensagem"></textarea><button id="sp-env" aria-label="Enviar"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 20.5 21.5 12 3 3.5 3.1 10 15 12 3.1 14z"/></svg></button></div>\n    <div class="sp-pw">Powered by ${supN(16)} <b>NEXUM RH</b></div></div>\n    <button id="sup-b" aria-label="Abrir o chat de suporte" title="Suporte NEXUM RH"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H10.5L7 20.5v-3H5A1.5 1.5 0 0 1 3.5 16V8A1.5 1.5 0 0 1 5 6.5z"/><path d="M20.5 11.5H27a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 27 22.5h-2v3l-3.5-3H14a1.5 1.5 0 0 1-1.5-1.5v-3.5"/></svg><span class="dot"></span></button>`);
    const a = $("#sup-p"), e = $("#sup-b");
    e.onclick = () => {
        SUP.aberto = !a.classList.contains("on"), a.classList.toggle("on", SUP.aberto), 
        e.classList.remove("novo"), SUP.aberto && (SUP.doc && SUP.doc.naoLidoRh && SupDB.set(SUP.doc.protocolo, {
            naoLidoRh: !1
        }).catch(() => {}), supRender());
    }, $("#sp-x").onclick = () => {
        SUP.aberto = !1, a.classList.remove("on");
    }, a.addEventListener("click", a => {
        const e = a.target.closest("[data-sp]"), o = a.target.closest("[data-sp-abre]");
        e && supAcao(e.dataset.sp), o && supAbrir(o.dataset.spAbre);
    }), $("#sp-env").onclick = supEnviar, $("#sp-anx").onclick = () => {
        const a = SUP.doc;
        if (!a || [ "concluido", "cancelado" ].includes(a.status)) return toast("Inicie um chat para enviar arquivos.", !0);
        $("#sp-file").click();
    }, $("#sp-file").onchange = a => {
        const e = a.target.files[0];
        a.target.value = "", e && supAnexar(e);
    };
    const o = $("#sp-t");
    o.onkeydown = a => {
        "Enter" !== a.key || a.shiftKey || (a.preventDefault(), supEnviar());
    }, o.oninput = () => {
        o.style.height = "", o.style.height = Math.min(110, o.scrollHeight) + "px";
    }, SUP.unsubL = SupDB.ouvirLista(a => {
        SUP.lista = a;
        if (a.some(a => a.naoLidoRh) && !SUP.aberto && e.classList.add("novo"), !SUP.doc) {
            const e = a.find(a => [ "bot", "analise" ].includes(a.status) && a.naoLidoRh);
            e && !SUP.aberto && (SUP.prot = e.protocolo);
        }
        !FB_ON && SUP.prot && (SUP.doc = a.find(a => a.protocolo === SUP.prot) || SUP.doc), 
        SUP.aberto && supRender();
    }), FB_ON && !S.iaPlat && FB.db.doc("plataforma/ia").get().then(a => {
        const e = a.data() || {};
        S.iaPlat = e.groqKey || "", S.iaPlatC = {
            claude: e.claudeKey || "",
            workspace: e.workspace || ""
        };
    }).catch(() => {}), supRender();
}

document.addEventListener("click", async a => {
    const e = a.target.closest && a.target.closest("[data-spanx]");
    if (!e) return;
    const [o, t] = e.dataset.spanx.split("|");
    try {
        const a = await supAnexoBuscar(o, t);
        supAnexoAbrir(a.data, a.nome);
    } catch (a) {
        toast(a.message || "Não foi possível abrir o anexo.", !0);
    }
}), document.head.insertAdjacentHTML("beforeend", "<style>.sp-aval{background:#fff;border:1px solid #E1E6F0;border-radius:12px;padding:12px;margin:8px 0;text-align:center}.sp-aval textarea{width:100%;border:1px solid #D5DBEA;border-radius:8px;padding:8px;font:inherit;font-size:14px;margin:8px 0 0;resize:none}.sp-est{display:flex;justify-content:center;gap:4px;margin-top:6px}.sp-est button{border:0;background:none;font-size:30px;line-height:1;color:#CBD2E1;cursor:pointer;padding:2px}.sp-est button.on{color:#F59E0B}.sp-av-ok{text-align:center;font-size:13.5px;color:#4A5578;margin:8px 0}.sp-av-ok b{color:#F59E0B}.sp-anxc{display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:6px 10px;border-radius:8px;border:1px solid rgba(0,0,0,.12);background:rgba(255,255,255,.8);color:#14203D;font:inherit;font-size:13px;font-weight:600;cursor:pointer;max-width:100%}.sp-anxc img{width:150px;max-height:150px;object-fit:cover;border-radius:6px;display:block}#sp-anx{flex:none}</style>");

const AV_TIPO = {
    manutencao: [ "Manutenção programada", "#B45309" ],
    bloqueio: [ "Aviso de bloqueio", "#C62D46" ],
    geral: [ "Comunicado", "#1F5FE8" ]
}, AvisosDB = {
    ls: a => JSON.parse(localStorage.getItem(a) || "[]"),
    async lista() {
        if (FB_ON) {
            return (await FB.db.collection("avisosPlataforma").where("ativo", "==", !0).get()).docs.map(a => ({
                id: a.id,
                ...a.data()
            }));
        }
        return AvisosDB.ls("nexum:avisosPlat").filter(a => a.ativo);
    },
    async aceitos() {
        const a = supUid();
        if (FB_ON) {
            return (await FB.db.collection("avisosAceites").where("uid", "==", a).get()).docs.map(a => a.data().avisoId);
        }
        return AvisosDB.ls("nexum:avisosAceites").filter(e => e.uid === a).map(a => a.avisoId);
    },
    async aceitar(a) {
        const e = {
            avisoId: a.id,
            uid: supUid(),
            tid: S.tenant.id,
            empresa: S.tenant.nome,
            nome: S.user && S.user.nome || "",
            email: S.user && S.user.email || "",
            em: (new Date).toISOString()
        };
        if (FB_ON) return FB.db.doc(`avisosAceites/${a.id}_${e.uid}`).set(e);
        const o = AvisosDB.ls("nexum:avisosAceites");
        o.push(e), localStorage.setItem("nexum:avisosAceites", JSON.stringify(o));
    }
}, avPeriodo = a => a.inicio ? (a.fim && a.fim !== a.inicio ? `De ${fd(a.inicio)} a ${fd(a.fim)}` : `Em ${fd(a.inicio)}`) + (a.hora ? `, ${esc(a.hora)}` : "") : "";

async function avisosChecar() {
    if (DEMO || !S.user || !S.tenant || document.getElementById("av-mod")) return;
    let a = [], e = [];
    try {
        a = await AvisosDB.lista(), e = await AvisosDB.aceitos();
    } catch (a) {
        return;
    }
    const o = iso(hoje()), t = a.filter(a => ("todas" === a.alvo || (a.empresas || []).includes(S.tenant.id)) && (!a.fim || a.fim >= o));
    S.avisosAtivos = t, avisoLembrete();
    const s = t.filter(a => !1 !== a.exigeAceite && !e.includes(a.id)).sort((a, e) => (a.criadoEm || "").localeCompare(e.criadoEm || ""));
    if (s.length) return avisoJanela(s[0], !0);
    const i = AvisosDB.ls("nexum:avisosVistos"), n = t.find(a => !1 === a.exigeAceite && !i.includes(a.id));
    n && (localStorage.setItem("nexum:avisosVistos", JSON.stringify([ ...i, n.id ].slice(-200))), 
    avisoJanela(n, !1));
}

function avisoJanela(a, e) {
    const [o, t] = AV_TIPO[a.tipo] || AV_TIPO.geral;
    document.getElementById("av-mod") || (document.body.insertAdjacentHTML("beforeend", `<div id="av-mod" role="dialog" aria-modal="true" aria-labelledby="av-t" style="position:fixed;inset:0;z-index:2000;background:rgba(6,16,46,.62);display:flex;align-items:center;justify-content:center;padding:18px"><div style="background:#fff;color:#14203D;border-radius:16px;max-width:540px;width:100%;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.4)"><div style="height:5px;background:${t}"></div><div style="padding:24px 26px">\n    <span style="display:inline-block;font-size:12.5px;font-weight:700;color:${t};background:${t}1A;border-radius:999px;padding:4px 10px">${o}</span><h2 id="av-t" style="margin:12px 0 6px;font-size:21px">${esc(a.titulo)}</h2>${avPeriodo(a) ? `<p style="margin:0 0 12px;font-weight:600;color:#4A5578">${avPeriodo(a)}</p>` : ""}\n    <div style="white-space:pre-wrap;line-height:1.55">${esc(a.texto)}</div>${e ? '<p style="margin:16px 0 0;font-size:12.5px;color:#6B7392">Enviado pela administração da plataforma NEXUM. Ao confirmar, registramos seu nome, e-mail, data e hora.</p>' : ""}\n    <div style="display:flex;justify-content:flex-end;margin-top:18px"><button class="btn" id="av-ok">${e ? "Li e estou ciente" : "Fechar"}</button></div></div></div></div>`), 
    $("#av-ok").onclick = async () => {
        if (!e) return document.getElementById("av-mod").remove();
        const o = $("#av-ok");
        o.disabled = !0;
        try {
            await AvisosDB.aceitar(a), document.getElementById("av-mod").remove(), toast("Ciência registrada."), 
            avisosChecar();
        } catch (a) {
            o.disabled = !1, toast("Não foi possível registrar: " + (a.code || a.message), !0);
        }
    });
}

function avisoLembrete() {
    const a = document.getElementById("av-fx");
    a && a.remove();
    const e = (S.avisosAtivos || []).find(a => "geral" !== a.tipo);
    if (!e) return;
    const [o, t] = AV_TIPO[e.tipo];
    document.body.insertAdjacentHTML("beforeend", `<button id="av-fx" style="position:fixed;left:20px;bottom:20px;z-index:850;display:flex;align-items:center;gap:8px;background:#fff;color:#14203D;border:1px solid ${t}55;border-left:4px solid ${t};border-radius:10px;padding:10px 14px;font:inherit;font-size:13.5px;box-shadow:0 8px 24px rgba(11,30,74,.18);cursor:pointer;max-width:340px;text-align:left"><b style="color:${t}">${o}</b><span>${avPeriodo(e) || esc(e.titulo)}</span></button>`), 
    document.getElementById("av-fx").onclick = () => avisoJanela(e, !1);
}

setInterval(() => {
    try {
        avisosChecar();
    } catch (a) {}
}, 3e5);

const NOTIF = {
    tid: null,
    un: [],
    ten: null,
    sup: {}
};

document.getElementById("nt-css") || document.head.insertAdjacentHTML("beforeend", '<style id="nt-css">#nt-pilha{position:fixed;top:72px;right:18px;z-index:1900;display:flex;flex-direction:column;gap:10px;width:min(360px,calc(100vw - 32px))}.nt-card{background:#fff;color:#14203D;border:1px solid #DDE3F0;border-left:5px solid #1F5FE8;border-radius:12px;padding:12px 14px;box-shadow:0 14px 36px rgba(11,30,74,.22);animation:ntIn .28s ease;transition:opacity .25s,transform .25s}.nt-card.sai{opacity:0;transform:translateX(30px)}.nt-h{display:flex;align-items:center;justify-content:space-between;font-size:11.5px;text-transform:uppercase;letter-spacing:.05em}.nt-x{border:0;background:none;font-size:20px;line-height:1;cursor:pointer;color:#8A93AB}.nt-t{font-weight:700;margin:4px 0 2px;font-size:14.5px}.nt-tx{font-size:13px;color:#4A5578;white-space:pre-wrap}.nt-b{margin-top:8px}@keyframes ntIn{from{opacity:0;transform:translateY(-10px)}}#b-notif.nt-on{color:#1F5FE8;border-color:#1F5FE8}@media(max-width:600px){#nt-pilha{top:auto;bottom:84px;right:16px}}</style>');

const NOTIF_COR = {
    nexum: "#1F5FE8",
    rec: "#0F8A5F",
    nf: "#7C3AED",
    alerta: "#C62D46",
    sug: "#B45309",
    sup: "#0E7490"
}, notifKey = () => `nexum:notif:${S.tenant && S.tenant.id}`;

function notifLista() {
    try {
        return JSON.parse(localStorage.getItem(notifKey()) || "[]");
    } catch (a) {
        return [];
    }
}

function notifGrava(a) {
    try {
        localStorage.setItem(notifKey(), JSON.stringify(a.slice(0, 60)));
    } catch (a) {}
}

function notificar({id: a, tipo: e = "nexum", titulo: o, texto: t = "", rota: s = "", botao: i = ""}) {
    if (!S.tenant) return;
    const n = notifLista();
    if (a && n.some(e => e.id === a)) return;
    const r = {
        id: a || uid(),
        tipo: e,
        titulo: o,
        texto: String(t || "").slice(0, 300),
        rota: s,
        botao: i,
        em: (new Date).toISOString(),
        lida: !1
    };
    notifGrava([ r, ...n ]), notifSino(), notifCard(r);
    try {
        document.hidden && "Notification" in window && "granted" === Notification.permission && new Notification("NEXUM RH · " + o, {
            body: r.texto,
            tag: r.id
        });
    } catch (a) {}
}

function notifAcao(a) {
    if (a && a.rota) if ("sup" !== a.rota) {
        if ("novid" === a.rota) {
            const a = () => modalNovidades(S.novid || []);
            return S.novid ? a() : lerNovidadesPlat("rh").then(e => {
                S.novid = e, a();
            });
        }
        if ("aviso" === a.rota) {
            const e = (S.avisosAtivos || []).find(e => "av_" + e.id === a.id);
            return e ? avisoJanela(e, !1) : void 0;
        }
        S.view = a.rota;
        try {
            go(a.rota);
        } catch (a) {}
    } else {
        const a = document.getElementById("sup-b");
        a && !(document.getElementById("sup-p") || {}).classList?.contains("on") && a.click();
    }
}

function notifCard(a) {
    let e = document.getElementById("nt-pilha");
    e || (document.body.insertAdjacentHTML("beforeend", '<div id="nt-pilha" aria-live="polite"></div>'), 
    e = document.getElementById("nt-pilha"));
    const o = NOTIF_COR[a.tipo] || NOTIF_COR.nexum, t = document.createElement("div");
    for (t.className = "nt-card", t.style.borderLeftColor = o, t.innerHTML = `<div class="nt-h"><b style="color:${o}">${"rec" === a.tipo ? "Recrutamento" : "nf" === a.tipo ? "Nota fiscal" : "sug" === a.tipo ? "Sugestões" : "sup" === a.tipo ? "Suporte NEXUM" : "alerta" === a.tipo ? "Atenção" : "NEXUM"}</b><button class="nt-x" aria-label="Fechar aviso">×</button></div><div class="nt-t">${esc(a.titulo)}</div>${a.texto ? `<div class="nt-tx">${esc(a.texto)}</div>` : ""}${a.botao ? `<button class="btn sm nt-b">${esc(a.botao)}</button>` : ""}`, 
    e.prepend(t); e.children.length > 4; ) e.lastChild.remove();
    const s = () => {
        t.classList.add("sai"), setTimeout(() => t.remove(), 250);
    };
    t.querySelector(".nt-x").onclick = () => {
        s();
    };
    const i = t.querySelector(".nt-b");
    i && (i.onclick = () => {
        notifGrava(notifLista().map(e => e.id === a.id ? {
            ...e,
            lida: !0
        } : e)), notifSino(), s(), notifAcao(a);
    });
    let n = setTimeout(s, 25e3);
    t.onmouseenter = () => clearTimeout(n), t.onmouseleave = () => {
        n = setTimeout(s, 12e3);
    };
}
