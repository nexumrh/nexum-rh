function reduzirFoto54(t, e = 360) {
    return new Promise((o, i) => {
        const a = new Image;
        a.onload = () => {
            const t = Math.min(a.width, a.height), i = document.createElement("canvas");
            i.width = i.height = e, i.getContext("2d").drawImage(a, (a.width - t) / 2, (a.height - t) / 2, t, t, 0, 0, e, e), 
            o(i.toDataURL("image/jpeg", .82));
        }, a.onerror = () => i(new Error("Não consegui ler esta imagem.")), a.src = t;
    });
}

!function() {
    const t = document.createElement("style");
    t.textContent = "\n.ft54{display:flex!important;flex-direction:row!important;gap:14px;align-items:center;flex-wrap:wrap;text-align:left;padding:12px;border:1px dashed var(--line);border-radius:14px;margin-bottom:4px}\n.ft54 .pv{width:76px;height:76px;border-radius:50%;background:#E8F0FF;color:var(--pri);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:24px;overflow:hidden;flex:none}\n.ft54 .pv img{width:100%;height:100%;object-fit:cover}.ft54 .bt{display:flex;gap:6px;flex-wrap:wrap}.ft54 video{width:220px;max-width:100%;border-radius:12px;background:#000;transform:scaleX(-1)}", 
    document.head.appendChild(t);
}();

{
    const t = formColab;
    formColab = function(e) {
        const o = t.apply(this, arguments);
        return setTimeout(() => {
            try {
                const t = document.getElementById("f-colab");
                if (!t || t.querySelector(".ft54")) return;
                const o = e ? colabById(e) : null, i = o && fotoColab(o) || "", a = o && S.data.faces.some(t => t.colabId === o.id && !0 === t.vivo), n = podeEditar();
                t.insertAdjacentHTML("afterbegin", `<div class="ft54 full" style="grid-column:1/-1"><div class="pv" id="ft54-pv">${i ? `<img src="${i}" alt="Foto do funcionário">` : esc(iniciais(o && o.nome || "?"))}</div>\n      <div style="flex:1;min-width:200px"><b>Foto e biometria</b><div class="hint">A foto vem do cadastro da biometria, feito pelo próprio funcionário no celular, por link: rosto ao vivo e em vários ângulos. Ela aparece no lugar das iniciais em todo o sistema.</div>\n      <div class="bt" style="margin-top:8px">${o && n ? `<button type="button" class="btn sm" id="ft54-link">${a ? "Enviar link para recadastrar" : "Enviar link de cadastro"}</button>` : ""}</div>\n      ${o ? "" : '<div class="hint" style="margin-top:6px">Depois de salvar, o sistema oferece mandar o link para o funcionário cadastrar a biometria e a foto pelo celular.</div>'}</div>\n      </div>`);
                const r = $("#ft54-link", t);
                r && (r.onclick = () => {
                    closeModal(), linkBio55(o, a);
                });
            } catch (t) {
                console.warn("foto54", t);
            }
        }, 40), o;
    };
}
