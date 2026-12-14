const ROTAS_PONTO = new Set([ "dash", "tempo", "colab", "ponto", "bio", "atest", "bh", "chat", "atend", "portal", "folha", "config", "audit", "sug" ]), planoLimitado = () => !(!S.tenant || "essencial" !== S.tenant.plano || S.tenant.completo), rotaBloqueada = o => planoLimitado() && !!NAV.find(a => a[0] === o) && !ROTAS_PONTO.has(o), CADEADO = '<svg class="cad" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

try {
    NEXUM.planos.essencial.nome = "Ponto Essencial";
} catch (o) {
    self.__eng && __eng(o);
}

if ("function" == typeof menuHTML) {
    const o = menuHTML;
    menuHTML = function(a) {
        if (!planoLimitado()) return o.apply(this, arguments);
        const t = a.filter(o => ROTAS_PONTO.has(o[0])), n = a.filter(o => !ROTAS_PONTO.has(o[0])).map(o => [ o[0], o[1], o[2], "MAIS NO PROFISSIONAL" ]);
        return o.call(this, [ ...t, ...n ]).replace(/<button data-v="([a-z0-9]+)" class="([^"]*)">([\s\S]*?)<span class="bdg" id="bdg-\1"><\/span><\/button>/g, (o, a, t, n) => ROTAS_PONTO.has(a) ? o : `<button data-v="${a}" class="${t} nav-cad" title="Disponível no plano Profissional">${n}${CADEADO}<span class="bdg" id="bdg-${a}"></span></button>`);
    };
}

function convitePlano(o) {
    const a = (NAV.find(a => a[0] === o) || [])[1] || "Este recurso", t = NEXUM.planos;
    modal("Recurso do plano Profissional", `<div style="text-align:center;padding:6px 4px 2px"><div style="width:54px;height:54px;border-radius:16px;margin:0 auto 10px;display:grid;place-items:center;background:rgba(18,80,212,.1);color:var(--pri,#1250d4)">${CADEADO.replace('width="14" height="14"', 'width="26" height="26"')}</div>\n      <h3 style="margin:0 0 6px">${esc(a)}</h3><p class="hint" style="margin:0 0 14px">Seu plano é o <b>Ponto Essencial</b>: cadastro de funcionários, ponto pelo rosto, banco de horas, chat e holerite. Para usar ${esc(a.toLowerCase())} e todo o resto do NEXUM, mude para o Profissional.</p></div>\n    <ul class="list" style="margin:0 0 6px">${[ "Férias, advertências, admissão e demissão com documentos prontos", "Contratos com assinatura no celular", "Comunicados, escala de domingos, comissões e vales", "Consultor CLT com IA e relatórios completos", `Até ${t.profissional.limite} funcionários` ].map(o => `<li><span class="pill ok">✓</span><div class="t"><div>${esc(o)}</div></div></li>`).join("")}</ul>\n    <p class="hint" style="text-align:center;margin:8px 0 0">Profissional: <b>${brl(t.profissional.preco)}/mês</b>. Seus funcionários, pontos e holerites continuam onde estão.</p>`, {
        size: "sm",
        foot: '<button class="btn sec" data-close>Agora não</button>' + ("admin" !== S.user.role || S.user.contador ? "" : '<button class="btn" id="cp-ok">Mudar para o Profissional</button>'),
        onMount: o => {
            const a = $("#cp-ok", o);
            a && (a.onclick = () => {
                closeModal(), "function" == typeof pagarPlano && FB_ON ? pagarPlano({
                    plano: "profissional"
                }) : toast("Fale com a NEXUM para mudar de plano.");
            });
        }
    });
}

if ("function" == typeof go) {
    const o = go;
    go = function(a) {
        if (!rotaBloqueada(a)) return o.apply(this, arguments);
        convitePlano(a);
    };
}

document.head.insertAdjacentHTML("beforeend", "<style>.side .nav button.nav-cad{opacity:.62}.side .nav button.nav-cad .cad{margin-left:auto;flex:0 0 auto;opacity:.9}.side .nav button.nav-cad:hover{opacity:.9}</style>"), 
function() {
    let o = 0;
    const a = setInterval(() => {
        if (++o > 60) return clearInterval(a);
        S.tenant && $("#view") && (clearInterval(a), rotaBloqueada(S.view) && go("dash"));
    }, 500);
}();
