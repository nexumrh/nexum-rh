/* [15/12 noite] Ficha de ponto (pontoCad): cópia do cadastro só com o que o celular de ponto precisa
   (nome, situação, tipo, CPF para o código do comprovante e crachá). O login Só ponto lê só esta cópia,
   então não vê salário nem o resto do cadastro. O RH mantém a cópia em dia quando o cadastro muda e ao entrar,
   nas empresas que têm um login Só ponto; também gera o crachá de quem ainda não tem, como o celular fazia.
   Só copia: o cadastro completo (colab) continua como está. */
const PC70 = {
    t: null
};

function pc70Ficha(a) {
    const e = {
        id: String(a.id),
        nome: a.nome || "",
        status: a.status || "",
        tipo: a.tipo || "",
        cpf: a.cpf || ""
    };
    a.loja && (e.loja = String(a.loja)); // [30/12] loja: o código de emergência lista primeiro quem é da loja
    const n = String(a.nascimento || "");
    /^\d{4}-\d{2}-\d{2}/.test(n) ? e.niver = n.slice(5, 10) : /^\d{2}\/\d{2}\/\d{4}/.test(n) && (e.niver = n.slice(3, 5) + "-" + n.slice(0, 2)); // [30/12] só dia e mês, para o parabéns no comprovante
    if ("function" == typeof turnoDia && "function" == typeof addD && "function" == typeof hoje && "function" == typeof iso) {
        // [30/12] escala dos próximos 14 dias ([entrada, saída, intervalo] ou 0 = folga): o celular de ponto usa para o atraso, a hora extra e o próximo horário
        const t = {};
        for (let o = 0; o < 14; o++) {
            const d = addD(hoje(), o);
            let r = null;
            try { r = turnoDia(a, d, S.data.config); } catch (x) { r = null; }
            t[iso(d)] = r && r.ent && r.sai ? [ r.ent, r.sai, +r.int || 0 ] : 0;
        }
        e.esc = t;
    }
    return a.cracha && a.cracha.cod && (e.cracha = a.cracha), e;
}

function pc70Igual(a, e) {
    const t = a => JSON.stringify(a, (a, e) => e && "object" == typeof e && !Array.isArray(e) ? Object.keys(e).sort().reduce((a, t) => (a[t] = e[t], a), {}) : e), o = a => a.slice().sort((a, e) => String(a.id).localeCompare(String(e.id)));
    return t(o(a)) === t(o(e));
}

function pc70TemSoPonto() {
    return (S.data.users || []).some(a => a && "ponto" === a.role && !1 !== a.ativo);
}

function sincPontoCad() {
    if (!S.data || !S.tenant || !S.user || S.tenant.suspenso || S.user.contador) return;
    if (!Array.isArray(S.data.colab) || !Array.isArray(S.data.pontoCad)) return;
    if (!can("admin", "rh", "gestor") || !podeEditar()) return;
    const e = pc70TemSoPonto();
    if (!e && !S.data.pontoCad.length) return; // só mantém a cópia em empresas que usam o login Só ponto
    if (e && "function" == typeof cbGarantir66) {
        const a = S.data.colab.filter(a => a && "desligado" !== a.status && "admissao" !== a.status && "pj" !== a.tipo && !(a.cracha && a.cracha.cod && a.cracha.seg));
        if (a.length && cbGarantir66(a)) return;
    }
    const a = S.data.colab.filter(a => a && a.id && "desligado" !== a.status).map(pc70Ficha);
    pc70Igual(a, S.data.pontoCad) || (S.data.pontoCad = a, save("pontoCad"));
}

function pc70Agendar(a) {
    clearTimeout(PC70.t), PC70.t = setTimeout(() => {
        try {
            sincPontoCad();
        } catch (a) {
            self.__eng && __eng(a);
        }
    }, a || 1500);
}

{
    const a = save;
    save = function(e) {
        const t = a.apply(this, arguments);
        return "colab" !== e && "users" !== e || pc70Agendar(), t;
    };
}

setInterval(() => pc70Agendar(10), 3e4), setTimeout(() => pc70Agendar(10), 6e3);
