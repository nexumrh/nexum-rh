function painelAvaliacao(a) {
    try {
        if (!FB_ON || !S.tenant || S.tenant.trial || !S.user || S.user.contador || "admin" !== S.user.role || $("#av-n", a)) return;
        const e = S.data.config || {}, o = S.tenant.criadoEm || "";
        if ((o ? (Date.now() - Date.parse(o)) / 864e5 : 0) < 21 || e.avaliacaoEm || e.avaliacaoAdiada && e.avaliacaoAdiada > iso(hoje())) return;
        const t = document.createElement("section");
        t.className = "panel", t.id = "av-n", t.style.borderColor = "var(--pri)", t.innerHTML = `<div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">De 0 a 10, quanto você recomendaria o NEXUM para outra empresa?</h2><p class="hint" style="margin:0">Leva 20 segundos e ajuda a gente a melhorar.</p></div><button class="btn ghost sm" id="av-x">Agora não</button></div>\n      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:12px" role="group" aria-label="Nota de 0 a 10">${Array.from({
            length: 11
        }, (a, e) => `<button class="btn sec sm" data-nota="${e}" style="min-width:42px">${e}</button>`).join("")}</div><div id="av-c"></div>`, 
        a.prepend(t), $("#av-x", t).onclick = () => {
            e.avaliacaoAdiada = iso(addD(hoje(), 30)), save("config"), t.remove();
        }, $$("[data-nota]", t).forEach(a => a.onclick = () => {
            const o = +a.dataset.nota;
            $$("[data-nota]", t).forEach(a => a.className = "btn sm " + (+a.dataset.nota === o ? "" : "sec"));
            const n = o >= 8;
            $("#av-c", t).innerHTML = n ? `<div class="grid" style="margin-top:14px"><div class="fld full"><label for="av-t">Conte em uma ou duas frases o que mudou no seu RH com o NEXUM</label><textarea class="inp" id="av-t" maxlength="400" placeholder="Ex.: O ponto pelo rosto acabou com a planilha e os holerites saem no celular."></textarea></div><div class="fld"><label for="av-nm">Seu nome</label><input class="inp" id="av-nm" value="${esc(S.user.nome || "")}"></div><div class="fld"><label for="av-cg">Cargo</label><input class="inp" id="av-cg" placeholder="Ex.: proprietária, gerente de RH"></div></div>\n          <label class="check-row"><input type="checkbox" id="av-ok"> <span>Autorizo a NEXUM a publicar este depoimento no site com meu nome, cargo e o nome da empresa (${esc(S.tenant.nome || "")}).</span></label><div class="row end"><button class="btn" id="av-env">Enviar</button></div>` : '<div class="fld" style="margin-top:14px"><label for="av-m">O que faria você dar uma nota maior?</label><textarea class="inp" id="av-m" maxlength="600"></textarea></div><div class="row end"><button class="btn" id="av-env">Enviar</button></div>', 
            $("#av-env", t).onclick = async () => {
                const a = {
                    tid: S.tenant.id,
                    empresa: String(S.tenant.nome || "").slice(0, 120),
                    nota: o,
                    em: (new Date).toISOString(),
                    status: "novo",
                    nome: "",
                    cargo: "",
                    texto: "",
                    melhorar: "",
                    autoriza: !1
                };
                n ? (a.texto = $("#av-t", t).value.trim().slice(0, 400), a.nome = $("#av-nm", t).value.trim().slice(0, 80), 
                a.cargo = $("#av-cg", t).value.trim().slice(0, 60), a.autoriza = $("#av-ok", t).checked && a.texto.length >= 10 && !!a.nome) : a.melhorar = $("#av-m", t).value.trim().slice(0, 600);
                const s = $("#av-env", t);
                s.disabled = !0;
                try {
                    await FB.db.doc(`depoimentos/${S.tenant.id}`).set(a), e.avaliacaoEm = a.em, save("config"), 
                    t.innerHTML = `<p style="margin:0"><b>Obrigado!</b> ${n ? "Sua opinião faz muita diferença para a gente." : "Vamos usar a sua resposta para melhorar o sistema."}</p>`, 
                    setTimeout(() => t.remove(), 5e3);
                } catch (a) {
                    s.disabled = !1, toast("Não foi possível enviar: " + (a.message || a), !0);
                }
            };
        });
    } catch (a) {
        console.warn(a);
    }
}

if ("function" == typeof vDash) {
    const a = vDash;
    vDash = function(e) {
        const o = a.apply(this, arguments);
        return painelAvaliacao(e), o;
    };
}

if ("function" == typeof go) {
    const a = go;
    go = function(e) {
        const o = a.apply(this, arguments);
        try {
            "config" === e && can("admin") && !S.user.contador && setTimeout(() => {
                const a = [ ...document.querySelectorAll("#view button") ].find(a => "Salvar dados da empresa" === a.textContent.trim());
                if (!a || $("#rd-on")) return;
                const e = S.data.config;
                a.closest("section").insertAdjacentHTML("afterend", `<section class="panel"><h2 style="margin-bottom:4px">Resumo do dia no celular</h2><p class="hint" style="margin-top:0">Todo dia às 9h, quem é administrador e ativou os avisos no celular recebe quem bateu o ponto ontem, as faltas, os atrasos e os pedidos esperando.</p><label class="check-row"><input type="checkbox" id="rd-on" ${!1 === e.resumoDiario ? "" : "checked"}> <span>Receber o resumo do dia</span></label></section>`), 
                $("#rd-on").onchange = a => {
                    e.resumoDiario = a.target.checked, save("config"), toast(a.target.checked ? "Você vai receber o resumo todo dia às 9h." : "Resumo do dia desligado.");
                };
            }, 60);
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    };
}
