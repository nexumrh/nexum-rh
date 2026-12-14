setInterval(() => {
    try {
        const n = S.tenant && S.tenant.preco;
        if (!n || n.cancelado || !n.plano || !(+n.valor > 0) || !NEXUM.planos[n.plano]) return;
        const o = iso(hoje()) >= String(n.desde || "") ? +n.valor : +n.anterior;
        o > 0 && NEXUM.planos[n.plano].preco !== o && (NEXUM.planos[n.plano].preco = o);
    } catch (n) {
        self.__eng && __eng(n);
    }
}, 3e3);
