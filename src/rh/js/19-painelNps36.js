function painelNps36(a) {
    try {
        if (!FB_ON || !S.tenant || S.tenant.trial || !S.user || S.user.contador || "admin" !== S.user.role || $("#av-n", a) || $("#nps36", a)) return;
        const e = S.data.config || {}, n = [ e.avaliacaoEm, e.npsEm ].filter(Boolean).sort().pop();
        if (!e.avaliacaoEm || !n) return;
        if ((Date.now() - Date.parse(n)) / 864e5 < 90 || e.npsAdiado && e.npsAdiado > iso(hoje())) return;
        const t = new Date, s = `${t.getFullYear()}T${Math.floor(t.getMonth() / 3) + 1}`, o = document.createElement("section");
        o.className = "panel", o.id = "nps36", o.style.borderColor = "var(--pri)", o.innerHTML = `<div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Como está o NEXUM para você hoje?</h2><p class="hint" style="margin:0">De 0 a 10, quanto você recomendaria o NEXUM para outra empresa? Perguntamos a cada 3 meses para saber se estamos melhorando.</p></div><button class="btn ghost sm" id="nps36-x">Agora não</button></div>\n      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:12px" role="group" aria-label="Nota de 0 a 10">${Array.from({
            length: 11
        }, (a, e) => `<button class="btn sec sm" data-n36="${e}" style="min-width:42px">${e}</button>`).join("")}</div><div id="nps36-c"></div>`, 
        a.prepend(o), $("#nps36-x", o).onclick = () => {
            e.npsAdiado = iso(addD(hoje(), 21)), save("config"), o.remove();
        }, $$("[data-n36]", o).forEach(a => a.onclick = () => {
            const n = +a.dataset.n36;
            $$("[data-n36]", o).forEach(a => a.className = "btn sm " + (+a.dataset.n36 === n ? "" : "sec")), 
            $("#nps36-c", o).innerHTML = `<div class="fld" style="margin-top:14px"><label for="nps36-t">${n >= 9 ? "O que você mais gosta? (opcional)" : n >= 7 ? "O que falta para ser nota 10? (opcional)" : "O que está atrapalhando? A equipe vai te procurar para resolver. (opcional)"}</label><textarea class="inp" id="nps36-t" maxlength="600"></textarea></div><div class="row end"><button class="btn" id="nps36-e">Enviar</button></div>`, 
            $("#nps36-e", o).onclick = async () => {
                const a = $("#nps36-e", o), t = (new Date).toISOString();
                a.disabled = !0;
                const r = {
                    tid: S.tenant.id,
                    empresa: String(S.tenant.nome || "").slice(0, 120),
                    nota: n,
                    comentario: $("#nps36-t", o).value.trim().slice(0, 600),
                    em: t,
                    trimestre: s,
                    nome: String(S.user.nome || "").slice(0, 80),
                    plano: String(S.tenant.plano || "")
                };
                try {
                    await FB.db.doc(`nps/${S.tenant.id}_${s}`).set(r), e.npsEm = t, save("config"), 
                    o.innerHTML = `<p style="margin:0"><b>Obrigado!</b> ${n >= 9 ? "Ficamos muito felizes com a sua nota." : "Vamos usar a sua resposta para melhorar."}</p>`, 
                    setTimeout(() => o.remove(), 5e3);
                } catch (e) {
                    a.disabled = !1, toast("Não foi possível enviar: " + (e.message || e), !0);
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
        const n = a.apply(this, arguments);
        return painelNps36(e), n;
    };
}
