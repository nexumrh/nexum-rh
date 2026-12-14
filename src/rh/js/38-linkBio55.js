try {
    G49.fora.push("planfer"), G49.grupos.ferias = [ [ "ferias", "Férias" ], [ "planfer", "Planejamento de férias" ] ], 
    G49.host.ferias = "ferias", G49.host.planfer = "ferias", G49.sumiu.planfer = void 0, 
    nav49();
} catch (e) {
    self.__eng && __eng(e);
}

function linkBio55(e, o) {
    e && (enviarLinkBio(e), setTimeout(() => {
        try {
            const t = document.getElementById("modal-root"), a = t && t.querySelector("#lb-cp");
            if (!a || t.querySelector("#lb-em")) return;
            const n = String(e.email || "").trim();
            a.insertAdjacentHTML("afterend", n ? '<button class="btn sec" id="lb-em">Enviar por e-mail</button>' : "");
            const r = t.querySelector("#lb-em");
            if (r && (r.onclick = () => {
                const a = (S.data.config.empresa || {}).nome || S.tenant.nome, r = (t.querySelector("#lb-m") || {}).value || "";
                location.href = `mailto:${encodeURIComponent(n)}?subject=${encodeURIComponent((o ? "Atualize o cadastro do seu rosto" : "Cadastro do seu rosto para o ponto") + " · " + a)}&body=${encodeURIComponent(r)}`, 
                audit(`Enviou link de biometria por e-mail para ${e.nome}`);
            }), !n) {
                const e = t.querySelector(".pill.warn"), o = '<p class="hint" style="margin:6px 0 0">Sem e-mail no cadastro: para mandar por e-mail, preencha o e-mail na ficha do funcionário.</p>';
                (e || a.closest('.modal, [role="dialog"]') && t.querySelector("#lb-m")).insertAdjacentHTML("afterend", o);
            }
        } catch (e) {
            self.__eng && __eng(e);
        }
    }, 60), o && setTimeout(() => {
        try {
            const e = document.getElementById("modal-root");
            if (!e) return;
            const o = e => String(e).replace(/acao=biometria/g, "acao=rebiometria").replace(/acao%3Dbiometria/g, "acao%3Drebiometria").replace("Precisamos do cadastro do seu rosto", "Precisamos atualizar o cadastro do seu rosto (por exemplo, se mudou o cabelo, a barba ou passou a usar óculos)");
            e.querySelectorAll("textarea, input").forEach(e => {
                /biometria/.test(e.value) && (e.value = o(e.value));
            }), e.querySelectorAll("a[href]").forEach(e => {
                /biometria/.test(decodeURIComponent(e.href)) && (e.href = o(e.href));
            });
            const t = e.querySelector("h2, .modal-h, header");
            t && /link de biometria/i.test(t.textContent) && t.childNodes.forEach(e => {
                3 === e.nodeType && (e.textContent = e.textContent.replace("Enviar link de biometria", "Enviar link para recadastrar a biometria"));
            });
        } catch (e) {
            self.__eng && __eng(e);
        }
    }, 80));
}

!function() {
    const e = document.createElement("style");
    e.textContent = "#cb-cam{display:none!important}.bio-opcoes{grid-template-columns:1fr!important}", 
    document.head.appendChild(e);
}();

{
    const e = vBio;
    vBio = function(o, t) {
        const a = e.apply(this, arguments);
        try {
            $$("[data-fl]", o).forEach(e => {
                const o = colabById(e.dataset.fl);
                o && S.data.faces.find(e => e.colabId === o.id && !0 === e.vivo) && (e.textContent = "Link para recadastrar", 
                e.onclick = () => linkBio55(o, !0));
            }), $$("[data-fn]", o).forEach(e => {
                const o = colabById(e.dataset.fn), t = o && S.data.faces.find(e => e.colabId === o.id && !0 === e.vivo);
                e.textContent = t ? "Recadastrar" : "Cadastrar", e.onclick = e => {
                    e.stopPropagation(), linkBio55(o, !!t);
                };
            });
            const e = $("#fc-novo", o);
            e && (e.textContent = "Enviar link de biometria");
        } catch (e) {
            console.warn(e);
        }
        return a;
    };
}

{
    const e = formColab;
    formColab = function(o) {
        const t = e.apply(this, arguments);
        return o || setTimeout(() => {
            const e = document.getElementById("f-salvar");
            e && e.addEventListener("click", () => {
                S.novo55 = S.data.colab.length;
            }, !0);
        }, 60), t;
    };
}

{
    const e = closeModal;
    closeModal = function() {
        const o = e.apply(this, arguments);
        try {
            if (null != S.novo55) {
                const e = S.novo55;
                S.novo55 = null, setTimeout(() => {
                    const o = S.data.colab.length > e ? S.data.colab[S.data.colab.length - 1] : null;
                    o && !document.getElementById("modal-root").innerHTML.trim() && confirmar(`Enviar agora o link para <b>${esc(o.nome.split(" ")[0])}</b> cadastrar a biometria e a foto pelo celular?`, () => linkBio55(o, !1), "Enviar link");
                }, 400);
            }
        } catch (e) {
            self.__eng && __eng(e);
        }
        return o;
    };
}
