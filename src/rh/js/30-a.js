painelLimiteVale = function(e) {
    if (!podeEditar() || $("#lv-p", e)) return;
    const a = S.data.config.vale || {}, o = a.pct ?? 40, l = !1 !== a.portal;
    e.insertAdjacentHTML("afterbegin", `<section class="panel" id="lv-p" style="padding:14px 18px"><div class="row" style="gap:10px;flex-wrap:wrap"><span style="flex:1;min-width:220px"><b>Pedidos de vale pelo portal</b><br><span class="hint" id="lv-h">${l ? "Cada funcionário pode pedir, por mês, até este percentual do salário. Os pedidos chegam em Solicitações para você aprovar." : "Bloqueado: o cartão de vale não aparece no Portal e o funcionário não consegue pedir."}</span></span>\n    <label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" id="lv-l" ${l ? "checked" : ""}> <b>Liberado</b></label>\n    <span id="lv-q" class="row" style="gap:8px;${l ? "" : "opacity:.45"}"><label class="hint" for="lv-v">Até</label><input class="inp" id="lv-v" type="number" min="1" max="100" value="${o || 40}" style="width:90px" ${l ? "" : "disabled"}><span>% do salário</span></span><button class="btn sm" id="lv-ok">Salvar</button></div></section>`);
    const t = $("#lv-l", e);
    t.onchange = () => {
        const a = t.checked;
        $("#lv-v", e).disabled = !a, $("#lv-q", e).style.opacity = a ? "" : ".45", t.nextSibling.nextSibling.textContent = a ? "Liberado" : "Bloqueado";
    }, l || (t.nextSibling.nextSibling.textContent = "Bloqueado"), $("#lv-ok", e).onclick = () => {
        const a = t.checked, o = Math.max(1, Math.min(100, parseInt($("#lv-v", e).value) || 40));
        S.data.config.vale = Object.assign({}, S.data.config.vale || {}, {
            pct: o,
            portal: a
        }), save("config"), audit(a ? `Liberou o pedido de vale pelo portal (até ${o}% do salário)` : "Bloqueou o pedido de vale pelo portal"), 
        $("#lv-h", e).textContent = a ? "Cada funcionário pode pedir, por mês, até este percentual do salário. Os pedidos chegam em Solicitações para você aprovar." : "Bloqueado: o cartão de vale não aparece no Portal e o funcionário não consegue pedir.", 
        toast(a ? `Vale liberado no Portal: até ${o}% do salário por mês.` : "Vale bloqueado: o Portal não mostra mais o pedido de vale.");
    };
};
