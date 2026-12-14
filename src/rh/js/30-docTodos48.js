function docTodos48(t, o, a, e) {
    const n = ativos().slice().sort((t, o) => t.nome.localeCompare(o.nome));
    if (!n.length) return toast("Nenhum funcionário ativo.", !0);
    modal("Enviar para todos", `<p style="margin-top:0"><b>${esc(t)}</b></p><p class="hint" style="margin-top:-6px">Cada funcionário recebe o documento com os próprios dados no portal${a ? ", para assinar" : ""}.</p>\n    <div class="row" style="gap:8px;margin:6px 0"><button class="btn ghost sm" id="t48-a">Marcar todos</button><button class="btn ghost sm" id="t48-n">Desmarcar todos</button><span class="sp"></span><span class="hint" id="t48-q"></span></div>\n    <div style="max-height:52vh;overflow:auto">${n.map(o => {
        const a = (t => !t.portal || !t.portal.ativo)(o), e = !a && (o => S.data.docs.some(a => a.colabId === o.id && a.titulo === t && "pendente" === a.status))(o);
        return `<label class="row" style="gap:10px;padding:8px 2px;border-bottom:1px solid var(--line);${a ? "opacity:.55" : ""}"><input type="checkbox" data-t48="${esc(o.id)}" ${a ? "disabled" : e ? "" : "checked"}><span style="flex:1"><b>${esc(o.nome)}</b><br><span class="hint">${esc(o.cargo || "—")}${a ? " · sem acesso ao portal" : e ? " · já tem este documento esperando assinatura" : ""}</span></span></label>`;
    }).join("")}</div>`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="t48-ok">Enviar</button>',
        onMount: n => {
            const s = () => $$("[data-t48]", n).filter(t => !t.disabled), c = () => {
                const t = s().filter(t => t.checked).length;
                $("#t48-q", n).textContent = `${t} selecionado${1 === t ? "" : "s"}`, $("#t48-ok", n).textContent = t ? `Enviar para ${t}` : "Enviar", 
                $("#t48-ok", n).disabled = !t;
            };
            $$("[data-t48]", n).forEach(t => t.onchange = c), $("#t48-a", n).onclick = () => {
                s().forEach(t => t.checked = !0), c();
            }, $("#t48-n", n).onclick = () => {
                s().forEach(t => t.checked = !1), c();
            }, c(), $("#t48-ok", n).onclick = () => {
                const n = s().filter(t => t.checked).map(t => colabById(t.dataset.t48)).filter(Boolean);
                if (!n.length) return;
                const c = (new Date).toISOString();
                let d = 0;
                if (n.forEach(n => {
                    try {
                        S.data.docs.push({
                            id: uid(),
                            colabId: n.id,
                            titulo: t,
                            categoria: o,
                            html: e(n),
                            requer: a,
                            status: a ? "pendente" : "disponivel",
                            enviadoEm: c,
                            por: S.user.nome
                        }), d++;
                    } catch (t) {
                        console.warn(t);
                    }
                }), !d) return toast("Não consegui gerar o documento.", !0);
                save("docs"), audit(`Enviou "${t}" para ${d} funcionário(s) no portal`), closeModal(), 
                toast(`Documento enviado para ${d} funcionário${1 === d ? "" : "s"} no portal.`);
            };
        }
    });
}

{
    const t = vDocs;
    vDocs = function(o, a, e) {
        const n = t.apply(this, arguments);
        try {
            if ("func" !== S.docAba || !podeEditar()) return n;
            const t = e ? o : $("#dc-b", o), a = t && $("#d-ver", t);
            if (!a || $("#d-all", t)) return n;
            a.insertAdjacentHTML("afterend", `<button class="btn sec" id="d-all" ${S.data.colab.length ? "" : "disabled"}>Enviar para todos</button>`), 
            $("#d-all", t).onclick = () => {
                const o = $("#d-m", t).value, a = MODELOS[o], e = S.data.config.empresa || {}, n = lerCampos(t);
                a && docTodos48(a.t, a.cat || "documento", "declaracao" !== o, t => a.f(t, e, n));
            };
        } catch (t) {
            console.warn(t);
        }
        return n;
    };
}

document.addEventListener("click", t => {
    const o = t.target.closest && t.target.closest("#tp [data-g]");
    if (!o || !podeEditar()) return;
    const a = o.dataset.g;
    setTimeout(() => {
        const t = document.getElementById("tg-env");
        if (!t || document.getElementById("tg-all")) return;
        const o = S.data.templates.find(t => t.id === a);
        o && (t.insertAdjacentHTML("beforebegin", '<button class="btn sec" id="tg-all">Enviar para todos</button>'), 
        document.getElementById("tg-all").onclick = () => docTodos48(o.titulo, o.categoria, !0, t => `<h2>${esc(o.titulo)}</h2>${esc(preencherTpl(o.corpo, t)).split(/\n{2,}/).map(t => `<p>${t.replace(/\n/g, "<br>")}</p>`).join("")}`));
    }, 60);
});
