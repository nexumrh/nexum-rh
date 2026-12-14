!function() {
    const t = document.createElement("style");
    function e() {
        const t = document.getElementById("fz44");
        t && t.remove();
    }
    t.textContent = "img.mini-foto,.rev-fotos img,#bi .list li>img{cursor:zoom-in}\n  #fz44{position:fixed;inset:0;z-index:99999;background:rgba(10,14,24,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;cursor:zoom-out}\n  #fz44 img{max-width:94vw;max-height:80vh;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.5);background:#000;object-fit:contain}\n  #fz44 .fz-c{color:#fff;margin-top:12px;font-size:15px;text-align:center;max-width:94vw;line-height:1.4}\n  #fz44 .fz-c small{display:block;opacity:.75;font-size:13px}\n  #fz44 button{position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:24px;cursor:pointer}", 
    document.head.appendChild(t), document.addEventListener("click", t => {
        const o = t.target.closest && t.target.closest('img.mini-foto, .rev-fotos img, #bi .list li > img, .list li > img[alt^="Foto da marcação"]');
        o && o.src && (t.preventDefault(), t.stopPropagation(), function i(t) {
            e();
            const o = t.closest("li, .rev, figure");
            let i = "", n = "";
            if (o && o.matches("li")) {
                const t = o.querySelector(".t");
                if (t) {
                    const e = t.querySelectorAll(":scope > div");
                    i = e[0] ? e[0].textContent.trim() : "", n = e[1] ? e[1].textContent.trim() : "";
                }
            } else if (o) {
                const e = t.closest(".rev");
                if (e) {
                    const o = e.querySelector(":scope > b"), r = e.querySelector(":scope > .hint");
                    i = (t.alt || "") + (o ? " · " + o.textContent : ""), n = r ? r.textContent : "";
                }
            }
            i || (i = t.alt || "Foto");
            const r = document.createElement("div");
            r.id = "fz44", r.setAttribute("role", "dialog"), r.setAttribute("aria-label", "Foto ampliada"), 
            r.innerHTML = '<button type="button" aria-label="Fechar">×</button><img alt=""><div class="fz-c"><b></b><small></small></div>', 
            r.querySelector("img").src = t.src, r.querySelector("img").alt = t.alt || "", r.querySelector("b").textContent = i, 
            r.querySelector("small").textContent = n, r.onclick = e, document.body.appendChild(r);
        }(o));
    }, !0), document.addEventListener("keydown", t => {
        "Escape" === t.key && document.getElementById("fz44") && (t.stopPropagation(), e());
    }, !0), new MutationObserver(() => {
        document.querySelectorAll("img.mini-foto:not([title])").forEach(t => t.title = "Clique para ampliar");
    }).observe(document.body, {
        childList: !0,
        subtree: !0
    });
}();
