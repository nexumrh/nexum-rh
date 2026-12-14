const J50 = {
    ord: [ "PRIMEIRA", "SEGUNDA", "TERCEIRA", "QUARTA", "QUINTA", "SEXTA", "SÉTIMA", "OITAVA", "NONA", "DÉCIMA", "DÉCIMA PRIMEIRA", "DÉCIMA SEGUNDA", "DÉCIMA TERCEIRA", "DÉCIMA QUARTA", "DÉCIMA QUINTA", "DÉCIMA SEXTA", "DÉCIMA SÉTIMA", "DÉCIMA OITAVA", "DÉCIMA NONA", "VIGÉSIMA" ],
    base: {
        experiencia: 'Contrato individual de trabalho por prazo determinado · CLT, arts. 443, § 2º, "c", e 445, parágrafo único',
        indeterminado: "Contrato individual de trabalho · CLT, arts. 442 e 443",
        determinado: "Contrato por prazo determinado · CLT, arts. 443 e 445",
        parcial: "Regime de tempo parcial · CLT, art. 58-A",
        intermitente: "Trabalho intermitente · CLT, arts. 443, § 3º, e 452-A",
        aprendiz: "Contrato de aprendizagem · CLT, arts. 428 a 433; Decreto 9.579/2018",
        estagio: "Termo de compromisso de estágio · Lei 11.788/2008",
        prorrogacao: "Prorrogação do contrato de experiência · CLT, arts. 445, parágrafo único, e 451",
        bancohoras: "Banco de horas por acordo individual · CLT, art. 59, § 5º",
        compensacao: "Compensação de jornada no mês · CLT, art. 59, § 6º",
        comissao: "Remuneração por comissões · CLT, arts. 457, § 1º, e 466; Lei 3.207/1957",
        confianca: "Cargo de confiança · CLT, arts. 62, II, e 468, § 1º",
        teletrabalho: "Teletrabalho · CLT, arts. 75-A a 75-F",
        equipamento: "Responsabilidade por equipamento · CLT, art. 462, § 1º",
        epi: "Uniforme e EPI · CLT, arts. 158 e 166; NR-6",
        sigilo: 'Confidencialidade · CLT, art. 482, "g"; Lei 9.279/1996, art. 195',
        imagem: "Uso de imagem e voz · CF, art. 5º, X; Código Civil, art. 20; Lei 13.709/2018",
        desconto: "Desconto em folha · CLT, art. 462",
        vt: "Vale-transporte · Lei 7.418/1985; Decreto 10.854/2021",
        regimento: "Regimento interno · CLT, art. 444",
        pedido_demissao: "Pedido de demissão · CLT, arts. 477 e 487",
        aviso_indenizado: "Aviso prévio indenizado · CLT, arts. 487, § 1º; Lei 12.506/2011",
        aviso_empregado: "Aviso prévio trabalhado · CLT, arts. 487 e 488",
        aviso: "Aviso prévio · CLT, arts. 487 a 491; Lei 12.506/2011",
        declaracao: "Declaração para fins de comprovação de vínculo",
        lgpd: "Proteção de dados pessoais · Lei 13.709/2018, arts. 7º e 9º",
        autonomo: "Prestação de serviços autônomos · Código Civil, arts. 593 a 609; CLT, art. 442-B",
        acordo_12x36: "Jornada 12x36 · CLT, art. 59-A",
        escala50: "Alteração de escala por mútuo consentimento · CLT, arts. 58, 59, 59-A, 67, 71, 73 e 468; Lei 10.101/2000, art. 6º",
        noturno50: "Trabalho noturno · CF, art. 7º, IX; CLT, art. 73",
        adiant50: "Adiantamento salarial · CLT, arts. 459, § 1º, e 462",
        comis50: "Pagamento de comissões · CLT, arts. 457, § 1º, 459 e 466; Lei 3.207/1957, art. 4º; Lei 605/1949, art. 7º",
        entregaresc50: "Documentos rescisórios · CLT, art. 477, § 6º; Lei 7.998/1990; Lei 8.036/1990",
        devolucao50: "Devolução de bens · CLT, art. 462, § 1º"
    },
    soEmpregador: [ "declaracao" ],
    soEmpregado: [ "pedido_demissao", "aviso_empregado" ],
    semTestemunha: [ "declaracao", "lgpd", "imagem", "vt", "regimento", "epi", "equipamento", "desconto", "aviso", "aviso_indenizado", "pedido_demissao", "aviso_empregado", "entregaresc50", "devolucao50" ]
}, CSS_J50 = ".nxj{border:3px double #0B1E4A;padding:14px 16px 10px;border-radius:4px;background:#fff}\n.nxj .pre{font-size:11.5px;text-align:justify;margin:12px 0 4px;line-height:1.55}\n.nxj .corpo{border:1px solid #9FB3D3;border-top:0;padding:10px 12px;font-size:11.5px;line-height:1.6;text-align:justify;color:#111827}\n.nxj .corpo p{margin:0 0 8px}.nxj .corpo h3{font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:#0B1E4A;margin:12px 0 6px;background:none;border:0;padding:0}\n.nxj .corpo b.cl{color:#0B1E4A;letter-spacing:.02em}.nxj .corpo table{width:100%;border-collapse:collapse;margin:6px 0 10px}.nxj .corpo td,.nxj .corpo th{border:1px solid #C9D5EA;padding:4px 7px;font-size:10.5px;text-align:left}.nxj .corpo th{background:#EEF3FB;color:#0B1E4A}.nxj .corpo td.n,.nxj .corpo th.n{text-align:right}\n.nxj .loc{margin:16px 0 0;font-size:11.5px;text-align:right}\n.nxj .nxs{margin-top:46px}.nxj .nxs+.nxs{margin-top:40px}\n.nxj .aut{display:flex;gap:12px;align-items:flex-start;border:1px dashed #0B1E4A;border-radius:6px;padding:8px 11px;margin-top:22px;font-size:9.5px;color:#334155;text-align:justify}.nxj .aut b{color:#0B1E4A}.nxj .aut .cod{font-family:monospace;font-size:12px;font-weight:700;color:#0B1E4A;white-space:nowrap;border:1px solid #9FB3D3;border-radius:4px;padding:3px 7px;background:#EEF3FB}\n@media print{.nxj{border-width:3px}}\n@media (max-width:600px){.nxj{padding:8px;border-width:2px}.nxj .nxb{flex-direction:column;align-items:flex-start;gap:6px;padding:10px 12px}.nxj .nxb img{height:22px}.nxj .nxb .t{text-align:left}.nxj .nxb .t b{font-size:13px}.nxj .nxf{flex-direction:column;gap:2px}.nxj table.nxc,.nxj table.nxc tbody,.nxj table.nxc tr,.nxj table.nxc td{display:block;width:auto}.nxj .nxs{flex-direction:column;gap:34px}.nxj .aut{flex-direction:column}.nxj .corpo{padding:8px}}", estilo50 = () => `<style>${"undefined" != typeof CSS_NXD ? CSS_NXD : ""}${CSS_J50}</style>`, ord50 = a => J50.ord[a] || `${a + 1}ª`, lojaNome50 = a => a && a.loja && ((S.data.config.lojas || []).find(e => e.id === a.loja) || {}).nome || "";

function horario50(a) {
    try {
        const e = escalaDe(a, S.data.config) || {}, o = "12x36" === e.tipo ? e : (e.dias || []).find(Boolean);
        return o && o.ent ? `${o.ent} às ${o.sai}${+o.int ? `, intervalo de ${+o.int} min` : ""}` : "";
    } catch (a) {
        return "";
    }
}

function valorHora50(a) {
    const o = divisorColab(a, dataRefContrato(a));
    return {
        div: o,
        vh: num(a.salario) ? num(a.salario) / o : 0
    };
}

function numInstr50(a, e) {
    return `NX-${(new Date).getFullYear()}-${nxCodigo((e && e.id || "") + a + Date.now()).slice(0, 6)}`;
}

function quadro50(a, e) {
    const o = S.data.config.empresa || {}, t = S.data.config, {div: n, vh: s} = valorHora50(a), r = t.vale || {}, i = a.adiant50, d = "undefined" != typeof TIPOS_CONTRATO && TIPOS_CONTRATO[a.tipo] || a.tipo || "";
    return `<div class="nxq">Quadro-resumo das condições contratuais</div><table class="nxc">\n    <tr>${nxCel("Cargo / função", esc(a.cargo || ""), 2)}${nxCel("CBO", esc(a.cbo || ""))}${nxCel("Regime", esc("experiencia" === e ? "Experiência (prazo determinado)" : String(d).split(" (")[0]))}</tr>\n    <tr>${nxCel("Salário-base mensal", num(a.salario) ? brl(a.salario) : "")}${nxCel(`Salário-hora (divisor ${n})`, s ? brl(s) : "")}${nxCel("Jornada semanal", jornadaLegalH(dataRefContrato(a)) + " horas")}${nxCel("Data de início", a.admissao ? fd(a.admissao) : "")}</tr>\n    <tr>${nxCel("Escala", esc((escalaDe(a, t) || {}).nome || ""), 2)}${nxCel("Horário", esc(horario50(a)), 2)}</tr>\n    <tr>${nxCel("Local de trabalho", esc(lojaNome50(a) || [ o.endereco, o.cidade ].filter(Boolean).join(", ")), 2)}${nxCel("Pagamento do salário", "Até o 5º dia útil do mês seguinte")}${nxCel("Adiantamento", i && i.dia ? `Dia ${i.dia} · ${i.perc || r.pct || 40}%` : "Não optante")}</tr>\n    <tr>${nxCel("Vale-transporte", num(a.vtDia) ? `Optante · ${brl(a.vtDia)}/dia` : "Não optante", 2)}${nxCel("Comissões", r.comissoesDia ? `Pagas no dia ${r.comissoesDia}` : "Conforme termo próprio, se houver", 2)}</tr></table>`;
}

function corpo50(a, e, o) {
    const t = document.createElement("div");
    t.innerHTML = a;
    let n = "";
    const s = t.querySelector("h2");
    if (s && (n = s.textContent.trim(), s.remove()), t.querySelectorAll(".ass").forEach(a => a.remove()), 
    [ ...t.querySelectorAll("p") ].forEach(a => {
        const e = a.textContent.trim();
        (/^(EMPREGADOR(\(A\))?|EMPREGADO(\(A\))?|EMPREGADA|CONTRATANTE|CONTRATADO(\(A\))?|CONTRATADA)\s*:/.test(e) || /^E,? por estarem/i.test(e) || e.length < 80 && /\d{1,2}(\/\d{2}\/\d{4}| de [a-zç]+ de \d{4})\.?$/.test(e) && !/cláusula|prorrog/i.test(e)) && a.remove();
    }), o) {
        let a = 0;
        [ ...t.children ].forEach(e => {
            if ("P" !== e.tagName || e.closest("table")) return;
            const o = e.textContent.trim();
            if (o.length < 50 || /^(E, por|E por estarem|Por estarem)/i.test(o)) return;
            const t = e.firstElementChild;
            t && "B" === t.tagName && /^\s*(\d+ª?[.)]?|cl[áa]usula\s+[\wªº]+[.:—-]?)\s*$/i.test(t.textContent.trim()) && e.innerHTML.trim().startsWith("<b") ? t.remove() : e.innerHTML = e.innerHTML.replace(/^\s*(\d+[.)]|cl[áa]usula\s+[\wªº]+\s*[.:—-])\s+/i, ""), 
            e.insertAdjacentHTML("afterbegin", `<b class="cl">CLÁUSULA ${ord50(a++)} —</b> `);
        });
    }
    return {
        titulo: n,
        html: t.innerHTML
    };
}

function assinaturas50(a, e, o, t) {
    const n = `<div>${esc(o.nome || S.tenant.nome || "")}<small>Empregador · CNPJ ${esc(o.cnpj || S.tenant.cnpj || "—")}${o.responsavel ? `<br>p/ ${esc(o.responsavel)}` : ""}</small></div>`, s = `<div>${esc(e.nome || "")}<small>${"pj" === e.tipo || "autonomo" === a ? "Contratado(a)" : "Empregado(a)"} · CPF ${esc(e.cpf || "—")}</small></div>`;
    return `<div class="nxs">${J50.soEmpregador.includes(a) ? n : J50.soEmpregado.includes(a) ? s + `<div>Recebido por ${esc(o.nome || S.tenant.nome || "")}<small>Data: ____/____/______</small></div>` : n + s}</div>${J50.semTestemunha.includes(a) || !t ? "" : '<div class="nxs"><div>Testemunha 1<small>Nome: ______________________ · CPF: ______________</small></div><div>Testemunha 2<small>Nome: ______________________ · CPF: ______________</small></div></div>'}`;
}

function docOficial50(a, e, o, t, n) {
    if (!o || /class="nxd/.test(o)) return o;
    const s = "contrato" === e.cat || [ "escala50", "adiant50", "comis50", "noturno50" ].includes(a), r = "pj" === t.tipo || "autonomo" === a, i = corpo50(o, a, s), d = e.t || i.titulo, c = numInstr50(a, t), l = nxCodigo(c + (t.id || "") + d), p = s ? `<p class="pre">Pelo presente instrumento particular, de um lado <b>${esc(n.nome || S.tenant.nome || "")}</b>, pessoa jurídica de direito privado inscrita no CNPJ sob o nº ${esc(n.cnpj || S.tenant.cnpj || "—")}, com sede em ${esc([ n.endereco, n.cidade ].filter(Boolean).join(", ") || "—")}, neste ato representada por ${esc(n.responsavel || "seu representante legal")}, doravante denominada <b>${r ? "CONTRATANTE" : "EMPREGADOR"}</b>, e de outro <b>${esc(t.nome || "")}</b>, inscrito(a) no CPF sob o nº ${esc(t.cpf || "—")}${t.rg ? `, RG ${esc(t.rg)}` : ""}${t.pis ? `, PIS ${esc(t.pis)}` : ""}, residente e domiciliado(a) em ${esc([ t.endereco, t.cidade ].filter(Boolean).join(", ") || "—")}, doravante denominado(a) <b>${r ? "CONTRATADO(A)" : "EMPREGADO(A)"}</b>, têm entre si, justo e acordado, o presente instrumento, que se regerá pelas cláusulas e condições seguintes, que mutuamente aceitam e outorgam.</p>` : "", m = s ? "<p>E, por estarem assim justas e acordadas, as partes assinam o presente instrumento em 2 (duas) vias de igual teor e forma, ou eletronicamente, na presença das testemunhas abaixo, para que produza seus jurídicos e legais efeitos.</p>" : "";
    return `${estilo50()}<div class="nxd nxj">${nxBanda(esc(d), J50.base[a] || e.g || "", [ `Instrumento nº <b>${c}</b>`, `Emitido em <b>${(new Date).toLocaleDateString("pt-BR")}</b>`, "" + (s ? "Contrato / aditivo" : "Termo / declaração") ])}\n    ${nxEmpregador()}${nxTrabalhador(t)}${s && !r && t.salario ? quadro50(t, a) : ""}${p}\n    <div class="nxq">${s ? "Cláusulas e condições" : "Teor do documento"}</div><div class="corpo">${i.html}${m}</div>\n    <p class="loc">${esc(n.cidade || "____________________")}, ${(new Date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    })}.</p>\n    ${assinaturas50(a, t, n, s)}\n    <div class="aut"><span class="cod">${l}</span><span><b>Autenticidade.</b> Instrumento nº ${c}, gerado pelo NEXUM RH. Pode ser assinado de próprio punho ou eletronicamente pelo Portal do Colaborador, com login individual, registro de data, hora, aparelho e localização e código de integridade SHA-256, nos termos do art. 10, § 2º, da MP nº 2.200-2/2001 e da Lei nº 14.063/2020. O certificado de assinatura eletrônica é anexado ao final do documento.</span></div>\n    ${nxRodape(l)}</div>`;
}

const ESC50 = {
    "5x2": "cinco dias de trabalho por dois de descanso",
    "6x1": "seis dias de trabalho por um de descanso semanal remunerado",
    "4x3": "quatro dias de trabalho por três de descanso",
    "12x36": "doze horas de trabalho seguidas de trinta e seis horas ininterruptas de descanso"
}, DIAS50 = {
    "5x2": 22,
    "6x1": 26,
    "4x3": 17.3,
    "12x36": 15.2
};

function minNoturnos50(a, e) {
    const o = hmMin(a), t = hmMin(e);
    if (isNaN(o) || isNaN(t)) return 0;
    const n = t <= o ? t + 1440 : t;
    let s = 0;
    for (let a = o; a < n; a++) {
        const e = a % 1440;
        (e >= 1320 || e < 300) && s++;
    }
    return s;
}

function demoNoturno50(a, e, o, t, n) {
    const s = minNoturnos50(e, o), {div: r, vh: i} = valorHora50(a);
    if (!s) return {
        tem: !1,
        html: "<p>O horário ajustado não abrange o período noturno (22h às 5h), razão pela qual não há incidência de adicional noturno.</p>"
    };
    const d = s / 52.5, c = .2 * i, l = d * c, p = DIAS50[n] || 22, m = l * p;
    return {
        tem: !0,
        mn: s,
        hr: d,
        dia: l,
        mes: m,
        html: `<table><tr><th>Item</th><th class="n">Valor</th></tr>\n    <tr><td>Minutos trabalhados entre 22h e 5h, por jornada</td><td class="n">${s} min</td></tr>\n    <tr><td>Horas noturnas reduzidas (hora de 52 min 30 s · CLT, art. 73, § 1º)</td><td class="n">${d.toFixed(2).replace(".", ",")} h</td></tr>\n    <tr><td>Salário-hora (salário-base ÷ ${r})</td><td class="n">${brl(i)}</td></tr>\n    <tr><td>Adicional noturno por hora (20% · CLT, art. 73)</td><td class="n">${brl(c)}</td></tr>\n    <tr><td>Adicional noturno por jornada</td><td class="n">${brl(l)}</td></tr>\n    <tr><td>Estimativa mensal (${String(p).replace(".", ",")} jornadas no mês)</td><td class="n"><b>${brl(m)}</b></td></tr></table>\n    <p>Os valores acima são estimativa para fins de transparência; o adicional será apurado mês a mês com base nas marcações do ponto e integrará a remuneração para todos os efeitos legais (férias, 13º salário, FGTS e INSS), inclusive sobre as horas prorrogadas após as 5h, quando cumprida integralmente a jornada noturna (Súmula 60, II, do TST).</p>`
    };
}

Object.assign(MODELOS, {
    escala50: {
        g: "Aditivos e acordos",
        t: "Termo aditivo de alteração de escala (convocação)",
        cat: "contrato",
        campos: [ [ "escala", "Nova escala", "6x1", "select", [ [ "5x2", "5x2" ], [ "6x1", "6x1" ], [ "4x3", "4x3" ], [ "12x36", "12x36" ] ] ], [ "ent", "Entrada", "08:00", "text" ], [ "sai", "Saída", "16:20", "text" ], [ "int", "Intervalo (minutos)", "60", "number" ], [ "inicio", "A partir de (dd/mm/aaaa)", "", "text" ], [ "folga", "Folga / descanso", "Em rodízio, conforme escala mensal", "text" ] ],
        f: (a, e, o = {}) => {
            const t = o.escala || "6x1", n = o.ent || "08:00", s = o.sai || "16:20", r = +o.int || 0, i = o.inicio || (new Date).toLocaleDateString("pt-BR"), d = (() => {
                let a = hmMin(s) - hmMin(n);
                return a <= 0 && (a += 1440), Math.max(0, a - r);
            })(), c = "12x36" === t ? 3.5 * d / 60 : d * {
                "5x2": 5,
                "6x1": 6,
                "4x3": 4
            }[t] / 60, l = demoNoturno50(a, n, s, r, t), p = {
                "5x2": "A jornada observará o limite de 8 (oito) horas diárias e 44 (quarenta e quatro) horas semanais (CF, art. 7º, XIII; CLT, art. 58), sendo a eventual supressão do trabalho aos sábados compensada nos demais dias da semana, conforme acordo de compensação (CLT, art. 59, § 6º).",
                "6x1": "O(A) EMPREGADO(A) gozará de 1 (um) descanso semanal remunerado de 24 (vinte e quatro) horas consecutivas a cada 6 (seis) dias de trabalho (CF, art. 7º, XV; CLT, art. 67; Lei 605/1949), devendo o repouso coincidir com o domingo ao menos uma vez a cada 3 (três) semanas, nas atividades do comércio (Lei 10.101/2000, art. 6º, parágrafo único).",
                "4x3": "A jornada diária poderá ser acrescida até o limite de 10 (dez) horas, para compensação nos dias de descanso, observado o limite semanal contratado, nos termos do acordo de compensação ora firmado (CLT, art. 59, §§ 2º e 6º).",
                "12x36": "Fica ajustada, por acordo individual escrito, a jornada de 12 (doze) horas seguidas por 36 (trinta e seis) horas ininterruptas de descanso, observados ou indenizados os intervalos para repouso e alimentação. A remuneração mensal abrange os pagamentos devidos pelo descanso semanal remunerado e pelo descanso em feriados, e serão considerados compensados os feriados e as prorrogações de trabalho noturno (CLT, art. 59-A e parágrafo único)."
            }[t];
            return `<h2>Termo aditivo de alteração de escala</h2>\n      <p>O EMPREGADOR convoca o(a) EMPREGADO(A), que com isso expressamente concorda, para cumprir, a partir de <b>${esc(i)}</b>, a escala <b>${t}</b> — ${ESC50[t]} —, no horário das <b>${esc(n)} às ${esc(s)}</b>${r ? `, com intervalo de ${r} (${60 === r ? "sessenta" : r}) minutos para repouso e alimentação (CLT, art. 71)` : ""}, no estabelecimento ${esc(lojaNome50(a) || e.nome || "")}.</p>\n      <p>${p}</p>\n      <p>A carga horária resultante é de aproximadamente ${(d / 60).toFixed(2).replace(".", ",")} horas por jornada e ${c.toFixed(1).replace(".", ",")} horas semanais em média. O descanso ocorrerá da seguinte forma: ${esc(o.folga || "em rodízio, conforme escala mensal publicada pelo EMPREGADOR")}, com antecedência mínima de publicação da escala mensal no Portal do Colaborador.</p>\n      <p>${l.tem ? "Por abranger o período compreendido entre as 22h e as 5h, a jornada é parcialmente noturna, sendo devido o adicional de 20% (vinte por cento) sobre a hora diurna e computada a hora noturna reduzida de 52 (cinquenta e dois) minutos e 30 (trinta) segundos (CF, art. 7º, IX; CLT, art. 73), conforme demonstrativo a seguir:" : "A jornada ajustada é integralmente diurna."}</p>${l.tem ? l.html : ""}\n      <p>A alteração decorre de mútuo consentimento e não acarreta prejuízo direto ou indireto ao(à) EMPREGADO(A), mantidos o salário-base de ${brl(a.salario)} e as demais vantagens contratuais (CLT, art. 468). As horas que excederem a jornada ajustada serão pagas como extraordinárias, com o adicional mínimo de 50% (cinquenta por cento), ou compensadas na forma do banco de horas, se houver.</p>\n      <p>Permanecem inalteradas e ratificadas as demais cláusulas do contrato de trabalho que não conflitem com o presente termo aditivo, que passa a integrá-lo para todos os fins.</p>`;
        }
    },
    noturno50: {
        g: "Aditivos e acordos",
        t: "Termo de jornada noturna e adicional noturno",
        cat: "contrato",
        campos: [ [ "ent", "Entrada", "22:00", "text" ], [ "sai", "Saída", "06:00", "text" ], [ "escala", "Escala", "6x1", "select", [ [ "5x2", "5x2" ], [ "6x1", "6x1" ], [ "4x3", "4x3" ], [ "12x36", "12x36" ] ] ] ],
        f: (a, e, o = {}) => {
            const t = demoNoturno50(a, o.ent || "22:00", o.sai || "06:00", 0, o.escala || "6x1");
            return `<h2>Termo de jornada noturna</h2><p>O(A) EMPREGADO(A) cumprirá jornada das <b>${esc(o.ent || "22:00")} às ${esc(o.sai || "06:00")}</b>, na escala ${esc(o.escala || "6x1")}, abrangendo trabalho noturno, assim considerado o executado entre as 22 (vinte e duas) horas de um dia e as 5 (cinco) horas do dia seguinte (CLT, art. 73, § 2º).</p>\n      <p>A hora do trabalho noturno será computada como de 52 (cinquenta e dois) minutos e 30 (trinta) segundos e terá remuneração superior à diurna, com acréscimo de 20% (vinte por cento) sobre a hora diurna (CF, art. 7º, IX; CLT, art. 73, caput e § 1º).</p>\n      <p>Demonstrativo do adicional noturno, calculado sobre o salário-base de ${brl(a.salario)}:</p>${t.html}\n      <p>O(A) EMPREGADO(A) declara ter sido informado(a) das condições do trabalho noturno, inclusive quanto à necessidade de realização do exame médico ocupacional a cada 6 (seis) meses, quando exigido pelo PCMSO da empresa (NR-7).</p>`;
        }
    },
    adiant50: {
        g: "Aditivos e acordos",
        t: "Termo de opção por adiantamento salarial quinzenal",
        cat: "contrato",
        campos: [ [ "dia", "Dia do pagamento", "15", "select", [ [ "15", "Dia 15" ], [ "20", "Dia 20" ] ] ], [ "perc", "Percentual do salário (%)", "40", "number" ] ],
        f: (a, e, o = {}) => {
            const t = o.dia || (S.data.config.vale || {}).dia || 15, n = +o.perc || (S.data.config.vale || {}).pct || 40;
            return `<h2>Termo de opção por adiantamento salarial</h2><p>O(A) EMPREGADO(A) manifesta, por livre opção, o interesse em receber adiantamento salarial mensal correspondente a <b>${n}% (${n} por cento)</b> do salário-base, equivalente hoje a <b>${brl(num(a.salario) * n / 100)}</b>, a ser pago todo dia <b>${t}</b> de cada mês, ou no dia útil imediatamente anterior, quando o dia ${t} não for dia útil.</p>\n      <p>O valor adiantado será integralmente descontado do salário do mesmo mês, por ocasião do pagamento até o 5º (quinto) dia útil do mês subsequente, constituindo mera antecipação salarial, sem natureza de salário adicional, nos termos do art. 462, caput, da CLT, e constará discriminado no recibo de pagamento (holerite).</p>\n      <p>Nos meses em que houver faltas, afastamentos, férias ou outros descontos que reduzam o salário a receber, o adiantamento poderá ser proporcionalmente reduzido, de forma que o desconto não ultrapasse o valor líquido devido.</p>\n      <p>A presente opção poderá ser cancelada por qualquer das partes mediante comunicação escrita, inclusive pelo Portal do Colaborador, com efeitos a partir do mês seguinte ao da comunicação.</p>`;
        }
    },
    comis50: {
        g: "Aditivos e acordos",
        t: "Termo de pagamento de comissões em data intermediária",
        cat: "contrato",
        campos: [ [ "dia", "Dia do pagamento das comissões", "15", "select", [ [ "15", "Dia 15" ], [ "20", "Dia 20" ] ] ], [ "perc", "Percentual de comissão (%)", "", "text" ] ],
        f: (a, e, o = {}) => {
            const t = o.dia || (S.data.config.vale || {}).comissoesDia || 15;
            return `<h2>Termo de pagamento de comissões</h2><p>As comissões devidas ao(à) EMPREGADO(A)${o.perc ? `, à razão de ${esc(o.perc)}% sobre as vendas por ele(a) efetuadas e efetivamente concluídas` : ""}, apuradas no mês anterior, serão pagas todo dia <b>${t}</b> de cada mês, em substituição ao adiantamento salarial, ou no dia útil imediatamente anterior, quando o dia ${t} não for dia útil (CLT, arts. 459 e 466; Lei 3.207/1957, art. 4º).</p>\n      <p>As comissões integram a remuneração para todos os efeitos legais (CLT, art. 457, § 1º), refletindo em férias acrescidas de 1/3, 13º salário, FGTS, aviso prévio e descanso semanal remunerado, este pago juntamente com o salário mensal (Lei 605/1949, art. 7º, "c"; Súmula 27 do TST).</p>\n      <p>O pagamento constará de recibo próprio ou do holerite, com a discriminação das vendas, da base de cálculo e do percentual aplicado, sendo vedados estornos de comissões sobre vendas já concluídas, salvo na hipótese de insolvência do comprador (Lei 3.207/1957, art. 7º).</p>\n      <p>Fica assegurado ao(à) EMPREGADO(A) o recebimento de remuneração nunca inferior ao salário mínimo ou ao piso da categoria, quando a soma das comissões do mês não o atingir (CF, art. 7º, VII).</p>`;
        }
    },
    entregaresc50: {
        g: "Desligamento e declarações",
        t: "Termo de entrega de documentos rescisórios",
        cat: "documento",
        campos: [ [ "seguro", "Guias do seguro-desemprego", "sim", "select", [ [ "sim", "Entregues" ], [ "nao", "Não se aplica" ] ] ] ],
        f: (a, e, o = {}) => `<h2>Termo de entrega de documentos rescisórios</h2><p>Declaro que recebi de ${empNome(e)}, nesta data e dentro do prazo de 10 (dez) dias contados do término do contrato (CLT, art. 477, § 6º), os seguintes documentos e comprovantes relativos à extinção do meu contrato de trabalho iniciado em ${fd(a.admissao)}:</p>\n      <table><tr><th>Documento</th><th>Situação</th></tr><tr><td>Termo de Rescisão do Contrato de Trabalho (TRCT)</td><td>Entregue</td></tr><tr><td>Comprovante de pagamento das verbas rescisórias</td><td>Entregue</td></tr><tr><td>Comunicação da extinção ao eSocial e anotação na CTPS Digital</td><td>Realizada</td></tr><tr><td>Chave de movimentação / extrato do FGTS</td><td>Entregue</td></tr><tr><td>Guias do seguro-desemprego</td><td>${"nao" === o.seguro ? "Não se aplica" : "Entregues"}</td></tr><tr><td>Atestado de saúde ocupacional demissional (ASO)</td><td>Entregue</td></tr></table>\n      <p>Declaro, ainda, ter conferido os documentos acima, ressalvado o direito de questionar valores e verbas na forma da lei.</p>`
    },
    devolucao50: {
        g: "Desligamento e declarações",
        t: "Termo de devolução de uniforme, equipamentos e bens",
        cat: "documento",
        campos: [ [ "itens", "Itens devolvidos", "Uniformes, crachá, chaves e aparelho celular", "text" ], [ "estado", "Estado de conservação", "Bom estado, sem avarias", "text" ] ],
        f: (a, e, o = {}) => `<h2>Termo de devolução de bens</h2><p>Eu, <b>${esc(a.nome)}</b>, CPF ${esc(a.cpf || "—")}, declaro que nesta data devolvi a ${empNome(e)} os seguintes bens recebidos para o exercício das minhas funções: <b>${esc(o.itens || "—")}</b>.</p>\n      <p>Os bens foram conferidos no ato da devolução e encontram-se em ${esc(o.estado || "bom estado")}. Eventual dano causado por dolo ou culpa, previamente ajustado, poderá ser descontado na forma do art. 462, § 1º, da CLT, mediante comprovação e ciência do(a) empregado(a).</p>`
    }
}), [ "escala50", "noturno50", "adiant50", "comis50", "entregaresc50", "devolucao50" ].forEach(a => {
    MODELOS[a].cat = MODELOS[a].cat || "contrato";
}), Object.entries(MODELOS).forEach(([a, e]) => {
    if (e.f50) return;
    const o = e.f;
    e.f50 = o, e.f = function(t, n, s) {
        const r = o.apply(this, arguments);
        try {
            return docOficial50(a, e, r, t || {}, n || S.data.config.empresa || {});
        } catch (a) {
            return console.warn("doc50", a), r;
        }
    };
});

const VT50 = {
    snap: {}
};

function vt50Snap() {
    (S.data.colab || []).forEach(a => VT50.snap[a.id] = num(a.vtDia)), VT50.ok = !0;
}

{
    const a = save;
    save = function(e) {
        const o = a.apply(this, arguments);
        try {
            "colab" === e && VT50.ok && podeEditar() && (S.data.colab || []).forEach(a => {
                const e = VT50.snap[a.id] || 0, o = num(a.vtDia);
                if (VT50.snap[a.id] = o, o > 0 && !e && "desligado" !== a.status && !S.data.docs.some(e => e.colabId === a.id && /vale-transporte/i.test(e.titulo) && "recusado" !== e.status)) {
                    const e = S.data.config.empresa || {};
                    enviarDoc(a, "Opção pelo vale-transporte", MODELOS.vt.f(a, e, {
                        opcao: "sim",
                        trajeto: ""
                    }), "documento", !0), toast(`Termo de opção pelo vale-transporte enviado para ${a.nome.split(" ")[0]} assinar no portal.`);
                }
            }), "solic" === e && aplicarSolic50();
        } catch (a) {
            console.warn("vt50", a);
        }
        return o;
    };
}

function aplicarSolic50() {
    (S.data.solic || []).forEach(a => {
        const e = a.dados || {};
        if (!e.opcao50 || "aprovada" !== a.status || a.aplicado50) return;
        const o = colabById(a.colabId);
        if (!o) return;
        a.aplicado50 = (new Date).toISOString();
        const t = S.data.config.empresa || {}, n = S.data.config.vale || {};
        "adiant" === e.opcao50 && (o.adiant50 = "nao" === e.querer ? null : {
            dia: +e.dia || n.dia || 15,
            perc: +e.perc || n.pct || 40,
            em: a.aplicado50
        }, save("colab"), "nao" !== e.querer && enviarDoc(o, "Termo de opção por adiantamento salarial quinzenal", MODELOS.adiant50.f(o, t, {
            dia: o.adiant50.dia,
            perc: o.adiant50.perc
        }), "contrato", !0));
    });
}

setTimeout(vt50Snap, 2500), setInterval(() => {
    !VT50.ok && S.data && S.data.colab && vt50Snap();
}, 4e3);

{
    const a = painelLimiteVale;
    painelLimiteVale = function(e) {
        const o = a.apply(this, arguments);
        try {
            const a = $("#lv-p", e);
            if (!a || $("#lv50", a) || !podeEditar()) return o;
            const t = S.data.config.vale || {};
            a.insertAdjacentHTML("beforeend", `<div id="lv50" class="row" style="gap:10px;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)">\n    <label class="hint" for="lv50-d">Adiantamento quinzenal pago no dia</label><select class="inp" id="lv50-d" style="width:auto">${opts([ [ "0", "Não pagamos adiantamento fixo" ], [ "15", "Dia 15" ], [ "20", "Dia 20" ] ], String(t.dia || 0))}</select>\n    <label class="hint" for="lv50-c">Sem adiantamento, pagar as comissões no dia</label><select class="inp" id="lv50-c" style="width:auto">${opts([ [ "0", "Não" ], [ "15", "Dia 15" ], [ "20", "Dia 20" ] ], String(t.comissoesDia || 0))}</select>\n    <button class="btn sec sm" id="lv50-ok">Salvar datas</button><span class="hint" style="flex-basis:100%">O funcionário escolhe no Portal se quer o adiantamento; ao aprovar, o termo vai sozinho para ele assinar. As datas aparecem no quadro-resumo dos contratos.</span></div>`), 
            $("#lv50-ok", a).onclick = () => {
                const e = +$("#lv50-d", a).value, o = +$("#lv50-c", a).value;
                S.data.config.vale = Object.assign({}, S.data.config.vale || {}, {
                    dia: e || 0,
                    comissoesDia: e ? 0 : o
                }), save("config"), audit(`Definiu adiantamento ${e ? "no dia " + e : "sem data fixa"}${!e && o ? " e comissões no dia " + o : ""}`), 
                toast("Datas salvas."), e && o && toast("Com adiantamento no dia " + e + ", as comissões seguem no pagamento do salário.");
            };
        } catch (a) {
            console.warn(a);
        }
        return o;
    };
}

function cert50(a) {
    const e = a.assinatura;
    if (!e) return "";
    const o = (a, e) => `<tr><th style="text-align:left;width:32%">${a}</th><td>${e}</td></tr>`;
    return `<div style="page-break-before:always;font-family:Arial,sans-serif;font-size:11px;margin-top:24px"><div class="nxq">Certificado de assinatura eletrônica</div><table class="nxt">${o("Documento", esc(a.titulo))}${o("Identificador", esc(a.id || ""))}${o("Enviado", `${a.enviadoEm ? new Date(a.enviadoEm).toLocaleString("pt-BR") : "—"}${a.por ? " por " + esc(a.por) : ""}`)}${o("Assinado por", `${esc(e.nome || "")} · CPF ${esc(e.cpf || "—")}`)}${o("Data e hora", new Date(e.em).toLocaleString("pt-BR"))}${o("Localização", e.geo ? `${(+e.geo.lat).toFixed(5)}, ${(+e.geo.lng).toFixed(5)}` : "não autorizada")}${o("Aparelho", esc([ e.aparelho, (e.ua || "").slice(0, 110) ].filter(Boolean).join(" · ") || "—"))}${o("Código de integridade (SHA-256)", `<span style="font-family:monospace;word-break:break-all">${esc(e.hash || "—")}</span>`)}</table>${e.img ? `<div style="margin-top:10px">Assinatura:<br><img src="${e.img}" alt="Assinatura" style="max-height:80px;border-bottom:1px solid #111"></div>` : ""}</div>`;
}

function verDoc50(a) {
    const e = `<div class="doc-prev">${a.html}${cert50(a)}</div>`;
    modal(a.titulo, e, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="vd50-p">Imprimir / baixar PDF</button>',
        onMount: e => {
            $("#vd50-p", e).onclick = () => printDoc(a.titulo, a.html + cert50(a));
        }
    });
}

function painelAssin50(a) {
    if (!a || $("#as50", a)) return;
    const e = (S.data.docs || []).filter(a => !1 !== a.requer && [ "contrato", "documento" ].includes(a.categoria || "documento")), o = {};
    e.forEach(a => {
        const e = (a.titulo || "").replace(/\s*\(\d{2}\/\d{2}\/\d{4}\)\s*$/, "");
        (o[e] = o[e] || []).push(a);
    });
    const t = Object.entries(o).map(([a, e]) => ({
        t: a,
        ds: e,
        ok: e.filter(a => "assinado" === a.status).length,
        pe: e.filter(a => "pendente" === a.status).length,
        rc: e.filter(a => "recusado" === a.status).length,
        ult: e.map(a => a.enviadoEm || "").sort().pop()
    })).sort((a, e) => (e.ult || "").localeCompare(a.ult || ""));
    a.insertAdjacentHTML("beforeend", `<section class="panel" id="as50"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Contratos e termos enviados</h2><p class="hint" style="margin:0">Quem já assinou e quem ainda falta, por documento. Clique para ver os nomes, abrir e baixar os assinados.</p></div></div>\n    ${t.length ? `<table class="tbl" style="margin-top:12px;width:100%"><thead><tr><th>Documento</th><th class="n">Enviados</th><th class="n">Assinaram</th><th class="n">Faltam</th><th class="n">Recusaram</th><th></th></tr></thead><tbody>${t.map((a, e) => `<tr><td><b>${esc(a.t)}</b><div class="hint">último envio ${a.ult ? fd(a.ult.slice(0, 10)) : "—"}</div></td><td class="n">${a.ds.length}</td><td class="n" style="color:var(--ok,#16A34A);font-weight:700">${a.ok}</td><td class="n" style="color:${a.pe ? "var(--warn,#D97706)" : "inherit"};font-weight:700">${a.pe}</td><td class="n" style="color:${a.rc ? "var(--bad)" : "inherit"}">${a.rc}</td><td class="n"><button class="btn ghost sm" data-as50="${e}">Ver quem</button></td></tr>`).join("")}</tbody></table>` : '<div class="empty" style="margin-top:10px"><b>Nenhum documento enviado ainda</b>Gere um contrato ou termo acima e envie para assinatura no portal.</div>'}</section>`), 
    $$("[data-as50]", a).forEach(a => a.onclick = () => {
        const e = t[+a.dataset.as50], o = {
            assinado: [ "ok", "Assinou" ],
            pendente: [ "warn", "Falta assinar" ],
            recusado: [ "bad", "Recusou" ],
            disponivel: [ "mut", "Disponível" ]
        }, n = e.ds.slice().sort((a, e) => (({
            pendente: 0,
            recusado: 1,
            assinado: 2
        }[a.status] ?? 3) - ({
            pendente: 0,
            recusado: 1,
            assinado: 2
        }[e.status] ?? 3)));
        modal(e.t, `<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap"><span class="pill ok">${e.ok} assinaram</span><span class="pill warn">${e.pe} faltam</span>${e.rc ? `<span class="pill bad">${e.rc} recusaram</span>` : ""}</div>\n      <ul class="list">${n.map(a => {
            const e = colabById(a.colabId) || {
                nome: "—"
            }, t = o[a.status] || o.disponivel;
            return `<li><div class="t"><div>${esc(e.nome)}</div><div>${"assinado" === a.status && a.assinatura ? "assinado em " + new Date(a.assinatura.em).toLocaleString("pt-BR") : "recusado" === a.status ? "motivo: " + esc((a.recusa || {}).motivo || "—") : "enviado em " + (a.enviadoEm ? new Date(a.enviadoEm).toLocaleDateString("pt-BR") : "—")}${e.portal && e.portal.ativo ? "" : " · sem acesso ao portal"}</div></div><span class="pill ${t[0]}">${t[1]}</span><button class="btn ghost sm" data-vd50="${esc(a.id)}">Abrir</button></li>`;
        }).join("")}</ul>`, {
            size: "lg",
            foot: '<button class="btn sec" data-close>Fechar</button>',
            onMount: a => $$("[data-vd50]", a).forEach(a => a.onclick = () => {
                const e = S.data.docs.find(e => e.id === a.dataset.vd50);
                e && verDoc50(e);
            })
        });
    });
}

{
    const a = vDocs;
    vDocs = function(e, o, t) {
        const n = a.apply(this, arguments);
        try {
            if ("func" === S.docAba) {
                const a = t ? e : $("#dc-b", e);
                painelAssin50(a), botaoPacote50(a);
            }
        } catch (a) {
            console.warn(a);
        }
        return n;
    };
}

function botaoPacote50(a) {
    const e = a && $("#d-all", a);
    e && !$("#d-pac50", a) && podeEditar() && (e.insertAdjacentHTML("afterend", '<button class="btn sec" id="d-pac50">Pacote admissional</button>'), 
    $("#d-pac50", a).onclick = () => {
        const e = colabById($("#d-c", a).value);
        e && pacote50(e);
    });
}

function pacote50(a) {
    const e = S.data.config.empresa || {}, o = S.data.config.vale || {}, t = (() => {
        try {
            return !!String(textoRegimento() || "").trim();
        } catch (a) {
            return !1;
        }
    })();
    let n = 0;
    try {
        const e = escalaDe(a, S.data.config) || {}, o = "12x36" === e.tipo ? e : (e.dias || []).find(Boolean);
        n = o && o.ent ? minNoturnos50(o.ent, o.sai) : 0;
    } catch (a) {
        self.__eng && __eng(a);
    }
    const s = (a, e, o, t) => `<label class="row" style="gap:10px;padding:7px 0;border-bottom:1px solid var(--line)"><input type="checkbox" id="${a}" ${o ? "checked" : ""}><span style="flex:1">${e}${t ? `<br><span class="hint">${t}</span>` : ""}</span></label>`, r = {
        clt: "experiencia",
        pj: "autonomo",
        estagio: "estagio",
        aprendiz: "aprendiz",
        intermitente: "intermitente",
        parcial: "parcial"
    }[a.tipo] || "experiencia";
    modal(`Pacote admissional · ${a.nome.split(" ")[0]}`, `<p class="hint" style="margin-top:0">Gera os contratos e termos da admissão no padrão jurídico e envia todos de uma vez para assinatura no Portal. Você também pode imprimir para assinatura de próprio punho.</p>\n    <div class="fld"><label for="pc-ct">Contrato principal</label><select class="inp" id="pc-ct">${opts(Object.entries(MODELOS).filter(([, a]) => "Contratos de trabalho" === a.g).map(([a, e]) => [ a, e.t ]), r)}</select></div>\n    ${s("pc-lgpd", "Termo de ciência LGPD", !0)}${t ? s("pc-reg", "Regimento interno — termo de ciência", !0) : ""}${s("pc-img", "Autorização de uso de imagem e voz", !1)}${s("pc-sig", "Termo de confidencialidade e sigilo", !1)}${s("pc-epi", "Termo de entrega de uniforme e EPI", !1)}\n    <div style="padding:9px 0;border-bottom:1px solid var(--line)"><b>Vale-transporte</b><div class="row" style="gap:10px;margin-top:6px;flex-wrap:wrap"><select class="inp" id="pc-vt" style="width:auto">${opts([ [ "sim", "Vai usar vale-transporte" ], [ "nao", "Não vai usar" ] ], num(a.vtDia) ? "sim" : "nao")}</select><input class="inp" id="pc-vtd" inputmode="decimal" placeholder="Valor por dia (R$)" style="width:170px" value="${num(a.vtDia) ? String(a.vtDia).replace(".", ",") : ""}"></div><span class="hint">O termo de opção sai nos dois casos (quem não usa também declara).</span></div>\n    ${o.dia ? `<div style="padding:9px 0;border-bottom:1px solid var(--line)"><b>Adiantamento quinzenal (dia ${o.dia})</b><div class="row" style="gap:10px;margin-top:6px"><select class="inp" id="pc-ad" style="width:auto">${opts([ [ "sim", "Optou por receber" ], [ "nao", "Não optou" ] ], a.adiant50 ? "sim" : "nao")}</select></div></div>` : o.comissoesDia ? s("pc-com", `Termo de pagamento de comissões no dia ${o.comissoesDia}`, !1) : ""}\n    ${n ? s("pc-not", "Termo de jornada noturna e adicional noturno", !0, `A escala dele tem ${n} min entre 22h e 5h.`) : ""}`, {
        foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn sec" id="pc-pr">Imprimir todos</button><button class="btn" id="pc-ok">Enviar para assinatura</button>',
        onMount: t => {
            const n = () => {
                const n = [], s = a => {
                    const e = $("#" + a, t);
                    return e && e.checked;
                }, r = (o, t) => ({
                    t: MODELOS[o].t,
                    cat: MODELOS[o].cat || "documento",
                    html: MODELOS[o].f(a, e, t || {})
                }), i = num($("#pc-vtd", t).value), d = i > 0 ? "sim" : $("#pc-vt", t).value;
                if ("sim" === d && !i) return toast("Informe o valor do vale-transporte por dia.", !0), 
                null;
                a.vtDia = "sim" === d ? i : 0, VT50.snap[a.id] = a.vtDia;
                const c = $("#pc-ad", t);
                if (c && (a.adiant50 = "sim" === c.value ? {
                    dia: o.dia,
                    perc: o.pct || 40,
                    em: (new Date).toISOString()
                } : null), n.push(r($("#pc-ct", t).value)), s("pc-lgpd") && n.push(r("lgpd")), s("pc-reg") && n.push(r("regimento")), 
                s("pc-img") && n.push(r("imagem")), s("pc-sig") && n.push(r("sigilo")), s("pc-epi") && n.push(r("epi")), 
                n.push(r("vt", {
                    opcao: d,
                    trajeto: ""
                })), a.adiant50 && n.push(r("adiant50", {
                    dia: a.adiant50.dia,
                    perc: a.adiant50.perc
                })), s("pc-com") && n.push(r("comis50", {
                    dia: o.comissoesDia
                })), s("pc-not")) try {
                    const e = escalaDe(a, S.data.config) || {}, o = "12x36" === e.tipo ? e : (e.dias || []).find(Boolean);
                    n.push(r("noturno50", {
                        ent: o.ent,
                        sai: o.sai,
                        escala: "12x36" === e.tipo ? "12x36" : "6x1"
                    }));
                } catch (a) {
                    self.__eng && __eng(a);
                }
                return n;
            };
            $("#pc-pr", t).onclick = () => {
                const e = n();
                e && (save("colab"), printDoc(`Pacote admissional · ${a.nome}`, e.map(a => a.html).join('<div class="pb" style="page-break-after:always"></div>')));
            }, $("#pc-ok", t).onclick = () => {
                const e = n();
                if (!e) return;
                save("colab");
                const o = (new Date).toISOString();
                e.forEach(e => S.data.docs.push({
                    id: uid(),
                    colabId: a.id,
                    titulo: e.t,
                    categoria: e.cat,
                    html: e.html,
                    requer: !0,
                    status: "pendente",
                    enviadoEm: o,
                    por: S.user.nome
                })), save("docs"), audit(`Enviou o pacote admissional (${e.length} documentos) para ${a.nome}`), 
                closeModal(), toast(`${e.length} documentos enviados para ${a.nome.split(" ")[0]} assinar${a.portal && a.portal.ativo ? "" : ". Libere o portal para ele ver"}.`);
            };
        }
    });
}

{
    const a = save;
    save = function(e) {
        const o = a.apply(this, arguments);
        try {
            "admis" === e && (S.data.admis || []).forEach(a => {
                "concluida" === a.status && a.colabId && !a.pacote50 && (a.pacote50 = (new Date).toISOString(), 
                S.pac50 = a.colabId);
            });
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    };
}

{
    const a = closeModal;
    closeModal = function() {
        const e = a.apply(this, arguments);
        try {
            S.pac50 && setTimeout(() => {
                if (!S.pac50 || $("#modal-root").innerHTML.trim()) return;
                const a = colabById(S.pac50);
                S.pac50 = null, a && pacote50(a);
            }, 350);
        } catch (a) {
            self.__eng && __eng(a);
        }
        return e;
    };
}

{
    const a = verColab;
    verColab = function(e) {
        const o = a.apply(this, arguments);
        return setTimeout(() => {
            try {
                const a = colabById(e), o = $("#v-edit");
                if (!a || !o || $("#v-pac50") || !podeEditar() || "desligado" === a.status) return;
                o.insertAdjacentHTML("beforebegin", '<button class="btn sec" id="v-pac50">Documentos de admissão</button>'), 
                $("#v-pac50").onclick = () => {
                    closeModal(), pacote50(a);
                };
            } catch (a) {
                self.__eng && __eng(a);
            }
        }, 40), o;
    };
}
