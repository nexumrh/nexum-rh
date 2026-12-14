function relatorioTreinos() {
    const t = S.data.config.treinamentos || [], o = S.data.config.empresa || {}, e = ativos().filter(t => "pj" !== t.tipo || !0), i = t => new Date(t).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }), n = t => S.data.assin.filter(o => o.colabId === t.id && "termo-portal" === o.tipo).sort((t, o) => (o.em || "").localeCompare(t.em || ""))[0], a = e.map(t => ({
        c: t,
        t: n(t)
    }));
    printDoc(`Relatório de treinamentos ${o.nome || ""}`, `<div style="font-family:Arial;max-width:900px;margin:0 auto"><h1 style="font-size:20px;margin:0">Relatório de treinamentos</h1><p style="margin:2px 0 10px;color:#555">${esc(o.nome || S.tenant.nome || "")}${o.cnpj ? ` · CNPJ ${esc(o.cnpj)}` : ""} · emitido em ${i((new Date).toISOString())}</p>\n    <p style="font-size:12px;color:#333">Registros feitos pelo Portal do Colaborador do sistema NEXUM: cada conclusão guarda data, hora, aparelho e, quando há vídeo, que ele foi assistido até o fim, sem adiantar.</p>\n    ${t.length ? t.map(t => {
        const o = e.filter(o => treinosDe(o).includes(t));
        return `<h2 style="font-size:15px;margin:18px 0 6px">${esc(t.titulo)}${t.obrigatorio ? " (obrigatório)" : ""}</h2><p style="margin:0 0 6px;font-size:12px;color:#555">${t.cargos ? `Cargos: ${esc(t.cargos)}` : "Todos os funcionários"} · ${t.video ? "com vídeo assistido até o fim no portal" : "curso externo"}${(t.perguntas || []).length ? ` · ${t.perguntas.length} pergunta(s)` : ""}${t.ciencia ? " · com ciência assinada" : ""}</p>\n      <table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr>${[ "Funcionário", "CPF", "Cargo", "Concluído em", "Vídeo", "Perguntas", "Ciência" ].map(t => `<th style="text-align:left;border-bottom:1px solid #999;padding:4px">${t}</th>`).join("")}</tr></thead><tbody>\n      ${o.map(o => {
            const e = treinoFeito(o.id, t.id);
            return `<tr>${[ esc(o.nome), esc(o.cpf || ""), esc(o.cargo || ""), e ? i(e.em) : "<b>pendente</b>", e ? e.assistiu ? "até o fim" : "—" : "", e && e.quiz ? `${e.quiz.acertos}/${e.quiz.total}` : "", e && e.ciente ? "assinada" : "" ].map(t => `<td style="border-bottom:1px solid #ddd;padding:4px">${t}</td>`).join("")}</tr>`;
        }).join("")}</tbody></table>`;
    }).join("") : "<p>Nenhum treinamento cadastrado.</p>"}\n    <h2 style="font-size:15px;margin:22px 0 6px">Termo de uso do Portal e LGPD</h2><table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr>${[ "Funcionário", "CPF", "Aceite" ].map(t => `<th style="text-align:left;border-bottom:1px solid #999;padding:4px">${t}</th>`).join("")}</tr></thead><tbody>\n    ${a.map(t => `<tr><td style="border-bottom:1px solid #ddd;padding:4px">${esc(t.c.nome)}</td><td style="border-bottom:1px solid #ddd;padding:4px">${esc(t.c.cpf || "")}</td><td style="border-bottom:1px solid #ddd;padding:4px">${t.t ? `aceito em ${i(t.t.em)} (versão ${esc(t.t.versao || "")})` : "<b>ainda não aceitou</b>"}</td></tr>`).join("")}</tbody></table>\n    <p style="margin-top:40px;font-size:12px">_____________________________________<br>Responsável pelo RH</p></div>`);
}

if ("function" == typeof vTrein) {
    const t = vTrein;
    vTrein = function(o) {
        const e = t.apply(this, arguments);
        try {
            const t = o.querySelector(".row");
            if (t && !$("#tr-rel", o)) {
                const o = document.createElement("button");
                o.className = "btn sec", o.id = "tr-rel", o.type = "button", o.textContent = "Relatório para fiscalização", 
                o.onclick = relatorioTreinos;
                const e = $("#tr-n", t);
                e ? e.before(o) : t.appendChild(o);
            }
        } catch (t) {
            console.warn(t);
        }
        return e;
    };
}
