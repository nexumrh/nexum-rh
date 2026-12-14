const R58 = {
    suave: 5,
    total: 30,
    travadas: [ "folha", "relat", "docs", "fin", "adiant", "comis", "benef", "resc", "obrig", "venc" ],
    pay: "https://pay.nexumdp.com.br/"
};

function regua58(a) {
    const e = Math.max(0, Math.min(29, parseInt(a && a.suave) || 5)), t = Math.max(e + 1, Math.min(30, parseInt(a && a.total) || 30));
    R58.suave = e, R58.total = t, REGUA.tolerancia = t - 1, REGUA.leitura = t - 1;
}

REGUA.tolerancia = R58.total - 1, REGUA.leitura = R58.total - 1;

{
    const a = licenca;
    licenca = function() {
        const e = a.apply(this, arguments);
        return e.suave = !!(e.ativa && !e.trial && e.dias <= -R58.suave), e.diasAtraso = e.dias < 0 ? -e.dias : 0, 
        e;
    };
}

function banner58(a) {
    const e = can("admin"), t = a.diasAtraso, n = addD(pd(S.tenant.expira), R58.total).toLocaleDateString("pt-BR"), o = e ? `<a href="${R58.pay}" target="_blank" rel="noopener" style="color:inherit;font-weight:700">Pagar no NEXUM PAY</a>` : "Avise o administrador.";
    if (a.suave) return `<div class="banner bad" id="bn58"><b>Mensalidade em atraso há ${t} dia${1 === t ? "" : "s"}.</b> Pague para continuar usando a folha, os relatórios e os documentos. O ponto e o portal dos funcionários seguem funcionando. Em ${n}, o acesso é bloqueado. ${o}</div>`;
    const i = addD(pd(S.tenant.expira), R58.suave - 1).toLocaleDateString("pt-BR");
    return `<div class="banner" id="bn58">Pagamento pendente: a licença venceu em ${fd(S.tenant.expira)}. Tudo funciona normalmente até ${i}; depois, a folha, os relatórios e os documentos ficam travados até o pagamento. ${o}</div>`;
}

function trava58(a, e) {
    const t = (NAV.find(a => a[0] === e) || [])[1] || "Esta tela", n = can("admin");
    a.innerHTML = `<section class="panel" style="max-width:560px;margin:30px auto;text-align:center;padding:30px 26px">\n    <div style="width:58px;height:58px;border-radius:50%;background:#FDECEF;color:#C62D46;display:flex;align-items:center;justify-content:center;margin:0 auto 14px"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>\n    <h2 style="margin:0 0 8px">${esc(t)}: libera ao pagar</h2>\n    <p class="hint" style="margin:0 0 16px">A mensalidade está em atraso há ${licenca().diasAtraso} dias. Assim que o pagamento for confirmado, esta tela volta na hora.</p>\n    <div style="text-align:left;display:inline-block;margin:0 0 18px;line-height:1.9">\n      <div style="color:#127A4B">✓ Ponto pelo rosto · funcionando</div><div style="color:#127A4B">✓ Portal do colaborador · funcionando</div>\n      <div style="color:#9A2A3B">🔒 Folha e holerites · libera ao pagar</div><div style="color:#9A2A3B">🔒 Relatórios · libera ao pagar</div><div style="color:#9A2A3B">🔒 Contratos e documentos · libera ao pagar</div></div>\n    <div>${n ? `<a class="btn" href="${R58.pay}" target="_blank" rel="noopener">Pagar no NEXUM PAY</a>` : '<span class="hint">Avise o administrador da empresa para regularizar.</span>'}</div></section>`;
}

{
    const a = renderApp;
    renderApp = function() {
        const e = a.apply(this, arguments), t = licenca();
        if (!DEMO && !t.bloqueada && !t.suspenso && t.ativa && !t.trial && t.dias < 0) {
            const a = document.querySelector(".main .banner"), e = banner58(t);
            if (a && !a.id) a.outerHTML = e; else if (!a) {
                const a = document.querySelector(".main");
                a && a.insertAdjacentHTML("afterbegin", e);
            }
        }
        return e;
    };
}

{
    const a = go;
    go = function(e) {
        const t = a.apply(this, arguments);
        try {
            const a = licenca(), t = document.getElementById("view");
            t && a.suave && R58.travadas.includes(e) && (clearInterval(S.timer), trava58(t, e));
        } catch (a) {
            self.__eng && __eng(a);
        }
        return t;
    };
}

!function() {
    let a = !1;
    async function e() {
        if (!a && "undefined" != typeof FB_ON && FB_ON && S.user) {
            a = !0;
            try {
                const a = await FB.db.doc("plataforma/regua").get();
                if (a.exists) {
                    const e = R58.suave, t = R58.total;
                    regua58(a.data()), (e !== R58.suave || t !== R58.total) && S.tenant && document.getElementById("view") && renderApp();
                }
            } catch (a) {
                self.__eng && __eng(a);
            }
        }
    }
    setInterval(e, 3e3), setTimeout(e, 1500);
}();
