/* NEXUM RH · Políticas da empresa com aceite (27/12/2026)
   Pedido dela (item 9): uma biblioteca com as regras internas (uso do celular na loja, uniforme, horários,
   conduta); cada versão nova vai para todos aceitarem no Portal; quem entra na empresa recebe todas
   automaticamente; o RH vê quem aceitou e cobra quem falta. Ajuda numa defesa trabalhista ("ele conhecia a regra").
   Onde fica: menu COMUNICAÇÃO > Políticas da empresa (só admin e RH).
   Como funciona:
   - As políticas ficam em config.politicas: [{id, titulo, ativa, criadaEm, versoes:[{v, texto, em, por}], rascunho}].
   - "Publicar" cria a versão seguinte e manda a todos com acesso ao Portal um documento para assinar
     (coleção docs de sempre, id pol_<política>_v<versão>_<funcionário>, campo pol {id, v, titulo}).
     O aceite é a assinatura com foto de sempre do Portal (status assinado ou recusado no documento).
     Documentos ainda pendentes de versões antigas da mesma política saem da lista do funcionário.
   - Quem ganha acesso ao Portal depois (admissão, primeiro acesso) recebe sozinho a versão em vigor de
     todas as políticas ativas: a conferência roda quando alguém do RH está com o sistema aberto
     (ao abrir, a cada 10 minutos e logo depois de liberar um acesso).
   - Quem aceitou, quem falta e quem recusou, por política, com "Cobrar quem falta" (mensagem no chat do Portal)
     e lista para imprimir.
   Sem regra nova no Firebase (usa docs, chat e config, que o RH já grava). Não mexe em ponto nem em biometria.
   Para voltar como era: tirar a linha <script src="modulos/rh-politicas-27dez.js"> do index.html e do
   src/rh/index.modelo.html. Os documentos já enviados continuam no Portal. */
(function () {
  'use strict';
  if (window.__nxPol27) return;
  if (typeof S === 'undefined' || typeof VIEWS65 === 'undefined' || typeof modal !== 'function') return;
  window.__nxPol27 = 1;

  const ID = 'polit', TITULO = 'Políticas da empresa';
  const D = document, E = (v) => esc(v);
  const svg = (p, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    livro: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5"/><path d="M8 7h8M8 11h6"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    lapis: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    gente: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2.2.6 3.5 2.4 3.5 5.4"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    caixa: '<path d="M3 7h18v13H3zM2 3h20v4H2z"/><path d="M10 12h4"/>',
    sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    impr: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    relo: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    nao: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
    env: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    copia: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'
  };

  /* ---------- modelos prontos (o RH ajusta antes de publicar) ---------- */
  const MODELOS = [
    { k: 'celular', titulo: 'Uso do celular na loja', texto: `# Objetivo
Garantir um atendimento atento ao cliente e a segurança das informações da loja.

# Regras
- Durante o atendimento ao cliente, o celular pessoal fica no bolso, na bolsa ou no armário, no modo silencioso.
- O uso do celular pessoal para fins particulares é liberado nos intervalos e fora do salão de vendas.
- Ligações e mensagens urgentes de família podem ser atendidas: avise o gerente e atenda longe do cliente.
- O celular da loja (quando houver) é usado só para o trabalho: atendimento, vendas e comunicação com a equipe.
- É proibido fotografar ou filmar clientes, documentos de clientes, telas do sistema e o caixa, salvo pedido da gerência para o trabalho.
- Fones de ouvido não podem ser usados durante o atendimento.

# Descumprimento
O descumprimento desta política pode levar a orientação, advertência ou outra medida disciplinar, de acordo com a gravidade e com a legislação trabalhista.` },
    { k: 'uniforme', titulo: 'Uniforme e apresentação', texto: `# Objetivo
Manter a identidade da loja e a segurança da equipe.

# Regras
- A empresa fornece o uniforme sem custo para o funcionário. O uso é obrigatório durante todo o expediente.
- O uniforme deve estar limpo e em bom estado. Se rasgar, estragar ou não servir mais, peça a troca ao RH.
- O crachá fica visível durante o expediente.
- Os equipamentos de proteção (EPI), quando exigidos para a função, são usados durante toda a atividade e conservados.
- Ao sair da empresa, o uniforme e o crachá são devolvidos ao RH.

# Descumprimento
Trabalhar sem uniforme ou sem o EPI exigido pode levar a orientação, advertência ou outra medida disciplinar, de acordo com a gravidade.` },
    { k: 'horarios', titulo: 'Horários, ponto e faltas', texto: `# Objetivo
Organizar a escala da loja e registrar corretamente a jornada de cada pessoa.

# Regras
- O ponto é registrado pelo próprio funcionário, na entrada, na saída e nos intervalos. Ninguém registra o ponto de outra pessoa.
- Variações de até 5 minutos na marcação, até 10 minutos no dia, não são descontadas nem contadas como hora extra (CLT, art. 58, § 1º).
- Atrasos e saídas antes do horário devem ser avisados ao gerente o quanto antes.
- Faltas devem ser avisadas antes do início do turno, sempre que possível.
- Atestados médicos são entregues ao RH pelo Portal do Colaborador em até 48 horas.
- Hora extra só é feita com autorização do gerente.
- Trocas de folga e de turno são combinadas com o gerente e registradas no sistema.

# Descumprimento
Atrasos, faltas sem justificativa e marcações de ponto irregulares podem levar a desconto, advertência ou outra medida disciplinar, de acordo com a legislação trabalhista.` },
    { k: 'conduta', titulo: 'Conduta e atendimento', texto: `# Objetivo
Garantir respeito entre as pessoas e um atendimento de qualidade.

# Regras
- Trate clientes, colegas e gestores com respeito e educação.
- Assédio moral, assédio sexual, discriminação e qualquer forma de violência são proibidos.
- Situações de assédio ou de desrespeito podem ser relatadas ao RH ou pelo canal de ética, inclusive sem se identificar.
- Os dados de clientes (nome, CPF, telefone, documentos) são usados só para a venda e o atendimento, conforme a Lei Geral de Proteção de Dados.
- Informações internas da empresa (preços de custo, metas, senhas) não são repassadas a pessoas de fora.
- Brindes ou vantagens oferecidos por fornecedores ou clientes são informados ao gerente.

# Descumprimento
Condutas contrárias a esta política podem levar a orientação, advertência, suspensão ou outra medida disciplinar, de acordo com a gravidade e com a legislação trabalhista.` }
  ];

  /* ---------- dados ---------- */
  const lista = () => (Array.isArray(S.data.config.politicas) ? S.data.config.politicas : (S.data.config.politicas = []));
  const ult = (p) => (p.versoes || [])[(p.versoes || []).length - 1] || null;
  const empresa = () => S.data.config.empresa || {};
  const nomeEmp = () => empresa().nome || (S.tenant && S.tenant.nome) || 'Empresa';
  const recebem = () => (S.data.colab || []).filter((c) => c.status !== 'desligado' && c.portal && c.portal.ativo);
  const semPortal = () => (S.data.colab || []).filter((c) => c.status !== 'desligado' && c.status !== 'admissao' && !(c.portal && c.portal.ativo));
  const docId = (p, v, c) => `pol_${p.id}_v${v}_${c.id}`;
  const docsDe = (p, v) => (S.data.docs || []).filter((d) => d.pol && d.pol.id === p.id && (v == null || d.pol.v === v));
  const pode = () => typeof can === 'function' && can('admin', 'rh') && typeof podeEditar === 'function' && podeEditar() && !(S.user && S.user.contador);
  const dtx = (s) => (s ? new Date(s).toLocaleDateString('pt-BR') : '—');

  // texto simples -> html (# título, - item, linhas em branco = parágrafo)
  function corpo(texto) {
    const out = []; let ul = null, par = [];
    const fechaPar = () => { if (par.length) { out.push(`<p style="margin:0 0 9px;text-align:justify">${par.map(E).join('<br>')}</p>`); par = []; } };
    const fechaUl = () => { if (ul) { out.push(`<ul style="margin:0 0 10px;padding-left:20px">${ul.map((l) => `<li style="margin:0 0 5px">${E(l)}</li>`).join('')}</ul>`); ul = null; } };
    String(texto || '').split(/\r?\n/).forEach((l) => {
      const t = l.trim();
      if (!t) { fechaPar(); fechaUl(); return; }
      const h = t.match(/^#{1,3}\s+(.+)/);
      if (h) { fechaPar(); fechaUl(); out.push(`<h3 style="font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#0B1E4A;margin:18px 0 8px;padding-bottom:5px;border-bottom:1px solid #E2E8F0">${E(h[1])}</h3>`); return; }
      const li = t.match(/^[-•*]\s+(.+)/);
      if (li) { fechaPar(); (ul = ul || []).push(li[1]); return; }
      fechaUl(); par.push(t);
    });
    fechaPar(); fechaUl();
    return out.join('');
  }
  function htmlDoc(p, v, c) {
    const e = empresa();
    return `<div style="font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#0F172A;font-size:13px;line-height:1.6;max-width:760px;margin:0 auto">
<div style="background:linear-gradient(135deg,#081633 0%,#0E2A63 58%,#173F92 100%);color:#fff;border-radius:14px 14px 0 0;padding:18px 22px;-webkit-print-color-adjust:exact;print-color-adjust:exact">
<div style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.8">Política da empresa</div>
<div style="font-size:19px;font-weight:800;margin-top:3px;line-height:1.3">${E(p.titulo)}</div>
<div style="font-size:12px;opacity:.85;margin-top:4px">${E(nomeEmp())}${e.cnpj ? ' · CNPJ ' + E(e.cnpj) : ''}</div></div>
<div style="display:flex;flex-wrap:wrap;border:1px solid #E2E8F0;border-top:0;border-radius:0 0 14px 14px;background:#F8FAFC;margin-bottom:14px;-webkit-print-color-adjust:exact;print-color-adjust:exact">
<span style="flex:1;min-width:140px;padding:9px 16px;font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;color:#64748B;border-right:1px solid #E2E8F0">Versão<b style="display:block;font-size:14px;color:#0F172A;text-transform:none;letter-spacing:0">${v.v}</b></span>
<span style="flex:1;min-width:140px;padding:9px 16px;font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;color:#64748B;border-right:1px solid #E2E8F0">Em vigor desde<b style="display:block;font-size:14px;color:#0F172A;text-transform:none;letter-spacing:0">${dtx(v.em)}</b></span>
<span style="flex:1;min-width:140px;padding:9px 16px;font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;color:#64748B">Funcionário(a)<b style="display:block;font-size:14px;color:#0F172A;text-transform:none;letter-spacing:0">${E(c.nome || '')}</b></span></div>
${corpo(v.texto)}
<h3 style="font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#0B1E4A;margin:20px 0 8px;padding-bottom:5px;border-bottom:1px solid #E2E8F0">Ciência</h3>
<p style="margin:0 0 9px;text-align:justify">Declaro que recebi e li a política "${E(p.titulo)}", versão ${v.v}, da ${E(nomeEmp())}, e que conheço as regras dela. Esta ciência não retira nenhum direito garantido pela lei ou pela convenção coletiva.</p>
<div style="display:flex;gap:30px;margin-top:46px;page-break-inside:avoid"><div style="flex:1;text-align:center;border-top:1.5px solid #0F172A;padding-top:8px;font-size:12px;font-weight:600">${E(c.nome || '')}<small style="display:block;color:#64748B;font-weight:400">${c.cpf ? 'CPF ' + E(c.cpf) : 'Funcionário(a)'}</small></div></div></div>`;
  }

  /* ---------- envio ---------- */
  // manda a versão em vigor a quem ainda não tem; com limpa=true tira os pendentes de versões antigas
  function sincronizar(opts) {
    const o = opts || {};
    if (!S.tenant || !S.data || !S.data.docs || !S.data.config) return 0;
    if (!o.forcar && !pode()) return 0;
    const pols = lista().filter((p) => p.ativa !== false && ult(p) && (!o.so || p.id === o.so));
    if (!pols.length) return 0;
    const pessoas = recebem();
    let n = 0, mudou = false;
    pols.forEach((p) => {
      const v = ult(p);
      if (o.limpa) {
        const antes = S.data.docs.length;
        S.data.docs = S.data.docs.filter((d) => !(d.pol && d.pol.id === p.id && d.pol.v < v.v && d.status === 'pendente'));
        if (S.data.docs.length !== antes) mudou = true;
      }
      pessoas.forEach((c) => {
        if (S.data.docs.some((d) => d.colabId === c.id && d.pol && d.pol.id === p.id && d.pol.v === v.v)) return;
        // só manda a quem já está na empresa quando a versão foi publicada ou entrou depois (a versão em vigor vale para todos)
        S.data.docs.push({ id: docId(p, v.v, c), colabId: c.id, titulo: `Política: ${p.titulo} (versão ${v.v})`, categoria: 'documento', html: htmlDoc(p, v, c), requer: true, status: 'pendente', enviadoEm: new Date().toISOString(), por: (S.user && S.user.nome) || 'RH', pol: { id: p.id, v: v.v, titulo: p.titulo } });
        n++; mudou = true;
      });
    });
    if (mudou) { save('docs'); if (n && !o.silencio) audit(`Políticas da empresa: ${n} documento(s) enviado(s) para aceite no Portal`); }
    return n;
  }

  function situacao(p) {
    const v = ult(p); if (!v) return { v: null, ok: [], pend: [], rec: [], sem: [] };
    const ds = docsDe(p, v.v);
    const r = { v, ok: [], pend: [], rec: [], sem: [] };
    const vivos = (S.data.colab || []).filter((c) => c.status !== 'desligado' && c.status !== 'admissao');
    vivos.forEach((c) => {
      const d = ds.filter((x) => x.colabId === c.id).sort((a, b) => String(b.enviadoEm).localeCompare(String(a.enviadoEm)))[0];
      if (!d) return r.sem.push({ c });
      (d.status === 'assinado' ? r.ok : d.status === 'recusado' ? r.rec : r.pend).push({ c, d });
    });
    return r;
  }

  /* ---------- tela ---------- */
  function render(el) {
    const ps = lista();
    const ativas = ps.filter((p) => p.ativa !== false && ult(p)), arq = ps.filter((p) => p.ativa === false), rasc = ps.filter((p) => p.ativa !== false && !ult(p));
    const tot = ativas.reduce((a, p) => { const s = situacao(p); a.ok += s.ok.length; a.pend += s.pend.length; a.rec += s.rec.length; return a; }, { ok: 0, pend: 0, rec: 0 });
    const ed = pode();
    el.innerHTML = `<section class="pl27-top"><div class="pl27-ti"><span class="pl27-ic">${svg(I.livro, 22)}</span><div><h2>Regras internas com aceite no Portal</h2><p>Cada versão publicada vai para todos com acesso ao Portal assinarem com foto. Quem entra na empresa recebe todas sozinho. O aceite fica guardado com data, foto e código de verificação.</p></div></div>
      ${ed ? `<div class="pl27-bt"><button class="btn sec" id="pl27-mod">${svg(I.copia, 16)}<span>Usar um modelo</span></button><button class="btn" id="pl27-nova">${svg(I.mais, 16)}<span>Nova política</span></button></div>` : ''}</section>
    ${ativas.length ? `<div class="pl27-num"><div><b>${ativas.length}</b><span>política${ativas.length > 1 ? 's' : ''} em vigor</span></div><div class="ok"><b>${tot.ok}</b><span>aceites</span></div><div class="warn"><b>${tot.pend}</b><span>faltam aceitar</span></div><div class="bad"><b>${tot.rec}</b><span>recusas</span></div></div>` : ''}
    ${ps.length ? '' : `<div class="panel empty pl27-vz"><b>Nenhuma política cadastrada</b>Comece por um modelo pronto (uso do celular, uniforme, horários e ponto, conduta) e ajuste à realidade da sua empresa antes de publicar.${ed ? `<div class="pl27-mods">${MODELOS.map((m) => `<button class="btn sec sm" data-pl-mod="${m.k}">${svg(I.mais, 14)}<span>${E(m.titulo)}</span></button>`).join('')}</div>` : ''}</div>`}
    <div class="pl27-lista">${[...ativas, ...rasc].map(cartao).join('')}</div>
    ${arq.length ? `<details class="pl27-arq"><summary>Arquivadas (${arq.length})</summary><div class="pl27-lista">${arq.map(cartao).join('')}</div></details>` : ''}
    ${semPortal().length && ativas.length ? `<p class="hint pl27-dica">${semPortal().length} funcionário${semPortal().length > 1 ? 's' : ''} sem acesso ao Portal não recebe${semPortal().length > 1 ? 'm' : ''} as políticas. Ao liberar o acesso, as políticas em vigor vão sozinhas.</p>` : ''}`;
    const b1 = $('#pl27-nova', el); if (b1) b1.onclick = () => editar(null);
    const b2 = $('#pl27-mod', el); if (b2) b2.onclick = () => escolherModelo();
    $$('[data-pl-mod]', el).forEach((b) => (b.onclick = () => editar(null, MODELOS.find((m) => m.k === b.dataset.plMod))));
    $$('[data-pl-ed]', el).forEach((b) => (b.onclick = () => editar(lista().find((p) => p.id === b.dataset.plEd))));
    $$('[data-pl-ac]', el).forEach((b) => (b.onclick = () => aceites(lista().find((p) => p.id === b.dataset.plAc))));
    $$('[data-pl-ver]', el).forEach((b) => (b.onclick = () => verDoc(lista().find((p) => p.id === b.dataset.plVer))));
    $$('[data-pl-arq]', el).forEach((b) => (b.onclick = () => arquivar(lista().find((p) => p.id === b.dataset.plArq))));
  }
  function cartao(p) {
    const v = ult(p), s = situacao(p), ed = pode();
    const total = s.ok.length + s.pend.length + s.rec.length;
    const pct = total ? Math.round((s.ok.length / total) * 100) : 0;
    return `<article class="pl27-c${p.ativa === false ? ' arq' : ''}"><div class="pl27-ch"><span class="pl27-ci">${svg(I.livro, 18)}</span><div class="pl27-ct"><b>${E(p.titulo)}</b><span>${v ? `Versão ${v.v} · em vigor desde ${dtx(v.em)}` : 'Rascunho, ainda não publicada'}${p.rascunho && v ? ' · <em>rascunho da próxima versão guardado</em>' : ''}${p.ativa === false ? ' · arquivada' : ''}</span></div></div>
      ${v && p.ativa !== false ? `<div class="pl27-pr" role="img" aria-label="${s.ok.length} de ${total} aceitaram"><i style="width:${pct}%"></i></div>
      <div class="pl27-st"><span class="ok">${svg(I.ok, 15)} ${s.ok.length} aceitaram</span><span class="warn">${svg(I.relo, 15)} ${s.pend.length} faltam</span>${s.rec.length ? `<span class="bad">${svg(I.nao, 15)} ${s.rec.length} recusaram</span>` : ''}${s.sem.length ? `<span class="mut">${s.sem.length} sem Portal</span>` : ''}</div>` : ''}
      <div class="pl27-ac">${v ? `<button class="btn sec sm" data-pl-ac="${E(p.id)}">${svg(I.gente, 15)}<span>Quem aceitou</span></button><button class="btn ghost sm" data-pl-ver="${E(p.id)}">${svg(I.olho, 15)}<span>Ver documento</span></button>` : ''}
      ${ed ? `<button class="btn ${v ? 'ghost' : ''} sm" data-pl-ed="${E(p.id)}">${svg(I.lapis, 15)}<span>${v ? 'Editar e publicar nova versão' : 'Continuar e publicar'}</span></button><span class="sp"></span><button class="btn ghost sm" data-pl-arq="${E(p.id)}">${svg(I.caixa, 15)}<span>${p.ativa === false ? 'Reativar' : 'Arquivar'}</span></button>` : ''}</div></article>`;
  }

  function escolherModelo() {
    modal('Usar um modelo pronto', `<p class="hint" style="margin-top:0">Os modelos são um ponto de partida. Ajuste o texto à realidade da sua empresa e à convenção coletiva antes de publicar.</p><div class="pl27-ml">${MODELOS.map((m) => `<button class="pl27-mi" data-m="${m.k}">${svg(I.livro, 18)}<span><b>${E(m.titulo)}</b><small>${E(m.texto.split('\n')[1] || '')}</small></span></button>`).join('')}</div>`, {
      onMount: (m) => $$('[data-m]', m).forEach((b) => (b.onclick = () => editar(null, MODELOS.find((x) => x.k === b.dataset.m))))
    });
  }

  function editar(p, modelo) {
    if (!pode()) return toast('Só o RH pode editar as políticas.', !0);
    const v = p && ult(p);
    const texto = p ? (p.rascunho && p.rascunho.texto) || (v && v.texto) || '' : (modelo && modelo.texto) || '';
    const tit = p ? (p.rascunho && p.rascunho.titulo) || p.titulo : (modelo && modelo.titulo) || '';
    const n = recebem().length;
    modal(p ? (v ? `${p.titulo}: nova versão` : p.titulo) : 'Nova política', `<div class="grid"><div class="fld full"><label for="pl27-t">Nome da política</label><input class="inp" id="pl27-t" maxlength="90" value="${E(tit)}" placeholder="Ex.: Uso do celular na loja"></div>
      <div class="fld full"><label for="pl27-x">Texto</label><textarea class="inp" id="pl27-x" style="min-height:340px;font-family:inherit;line-height:1.5">${E(texto)}</textarea>
      <p class="hint" style="margin:6px 0 0">Comece a linha com # para um título e com - para um item da lista. Linha em branco separa parágrafos.</p></div></div>
      <div class="pl27-av">${svg(I.env, 16)}<span>${v ? `Ao publicar, a versão ${v.v + 1} vai para ${n} pessoa${n === 1 ? '' : 's'} com acesso ao Portal aceitar${n === 1 ? '' : 'em'}. A versão ${v.v} e os aceites dela continuam guardados.` : `Ao publicar, a política vai para ${n} pessoa${n === 1 ? '' : 's'} com acesso ao Portal aceitar${n === 1 ? '' : 'em'}.`} Quem entrar depois recebe sozinho.</span></div>
      <div id="pl27-pv" hidden></div>`, {
      size: 'lg',
      foot: `<button class="btn ghost" id="pl27-ver">Ver como fica</button><span class="sp"></span><button class="btn sec" id="pl27-rasc">Salvar rascunho</button><button class="btn" id="pl27-pub">Publicar e enviar</button>`,
      onMount: (m) => {
        const val = () => ({ titulo: $('#pl27-t', m).value.replace(/\s+/g, ' ').trim(), texto: $('#pl27-x', m).value.replace(/\r/g, '').trim().slice(0, 30000) });
        const valida = (x) => (x.titulo.length < 3 ? 'Dê um nome à política.' : x.texto.length < 30 ? 'Escreva o texto da política.' : '');
        $('#pl27-ver', m).onclick = () => {
          const x = val(), box = $('#pl27-pv', m);
          box.innerHTML = `<div class="doc-prev">${htmlDoc({ titulo: x.titulo || 'Sem nome' }, { v: v ? v.v + 1 : 1, texto: x.texto, em: new Date().toISOString() }, { nome: 'Nome do funcionário', cpf: '' })}</div>`;
          box.hidden = !1; box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        };
        $('#pl27-rasc', m).onclick = () => {
          const x = val(), er = valida(x); if (er) return toast(er, !0);
          const q = p || novo(x.titulo);
          if (ult(q)) q.rascunho = { titulo: x.titulo, texto: x.texto, em: new Date().toISOString() };
          else { q.titulo = x.titulo; q.rascunho = { titulo: x.titulo, texto: x.texto, em: new Date().toISOString() }; }
          save('config'); audit(`Políticas da empresa: rascunho de "${x.titulo}" salvo`);
          closeModal(); toast('Rascunho salvo. Nada foi enviado.'); go(ID);
        };
        $('#pl27-pub', m).onclick = () => {
          const x = val(), er = valida(x); if (er) return toast(er, !0);
          if (v && x.texto === v.texto && x.titulo === p.titulo) return toast('O texto é igual ao da versão em vigor. Mude o que precisa antes de publicar.', !0);
          const nv = v ? v.v + 1 : 1, b = $('#pl27-pub', m);
          // confirmação na própria janela (o texto digitado não se perde)
          if (b.dataset.conf !== '1') {
            b.dataset.conf = '1'; b.textContent = n ? `Confirmar: enviar a ${n} pessoa${n === 1 ? '' : 's'}` : 'Confirmar publicação';
            const av = $('.pl27-av span', m); if (av) av.innerHTML = `<b>Confira antes de enviar.</b> A versão ${nv} de "${E(x.titulo)}" vai para ${n} pessoa${n === 1 ? '' : 's'} aceitar${n === 1 ? '' : 'em'} no Portal.${v ? ' Quem ainda não aceitou a versão anterior passa a ver só a nova.' : ''} Clique de novo para confirmar.`;
            $('.pl27-av', m).classList.add('conf');
            return;
          }
          publicar(p, x); closeModal(!0); go(ID);
        };
      }
    });
  }
  function novo(titulo) {
    const p = { id: uid(), titulo, ativa: true, criadaEm: new Date().toISOString(), versoes: [] };
    lista().push(p);
    return p;
  }
  function publicar(p, x) {
    const q = p || novo(x.titulo);
    q.titulo = x.titulo;
    q.versoes = q.versoes || [];
    const v = { v: (ult(q) ? ult(q).v : 0) + 1, texto: x.texto, em: new Date().toISOString(), por: (S.user && S.user.nome) || 'RH' };
    q.versoes.push(v);
    // guarda o texto completo só das 8 versões mais novas (os documentos assinados guardam o texto de cada uma)
    q.versoes.forEach((z, i) => { if (i < q.versoes.length - 8 && z.texto) { z.texto = ''; z.resumida = true; } });
    delete q.rascunho; q.ativa = true;
    save('config');
    const n = sincronizar({ so: q.id, limpa: true, forcar: true, silencio: true });
    audit(`Políticas da empresa: publicou "${q.titulo}", versão ${v.v}, e enviou para ${n} pessoa(s) aceitar(em) no Portal`);
    toast(n ? `Versão ${v.v} publicada e enviada para ${n} pessoa${n === 1 ? '' : 's'} aceitar${n === 1 ? '' : 'em'}.` : `Versão ${v.v} publicada. Ninguém com acesso ao Portal ainda.`);
  }
  function arquivar(p) {
    if (!p || !pode()) return;
    if (p.ativa === false) { p.ativa = true; save('config'); audit(`Políticas da empresa: reativou "${p.titulo}"`); sincronizar({ so: p.id }); go(ID); return toast('Política reativada.'); }
    confirmar(`Arquivar <b>${E(p.titulo)}</b>? Ela deixa de ir para quem entrar na empresa. Os aceites já feitos continuam guardados e quem ainda não aceitou continua com o documento no Portal.`, () => { p.ativa = false; save('config'); audit(`Políticas da empresa: arquivou "${p.titulo}"`); go(ID); toast('Política arquivada.'); }, 'Arquivar');
  }
  function verDoc(p) {
    const v = p && ult(p); if (!v) return;
    const html = htmlDoc(p, v, { nome: '(nome do funcionário)', cpf: '' });
    modal(`${p.titulo} · versão ${v.v}`, `<div class="doc-prev">${html}</div>${p.versoes.length > 1 ? `<p class="hint" style="margin:12px 0 0">Versões anteriores: ${p.versoes.slice(0, -1).map((z) => `${z.v} (${dtx(z.em)})`).join(', ')}. O texto de cada versão aceita fica no documento assinado de cada pessoa.</p>` : ''}`, {
      size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button><button class="btn" id="pl27-pr">${svg(I.impr, 15)} Imprimir / PDF</button>`,
      onMount: (m) => ($('#pl27-pr', m).onclick = () => printDoc(`${p.titulo} (versão ${v.v})`, html))
    });
  }

  function aceites(p) {
    if (!p) return;
    const s = situacao(p), v = s.v;
    if (!v) return;
    const lj = (c) => { try { const l = (S.data.config.lojas || []).find((x) => x.id === c.loja); return l ? l.nome : ''; } catch (e) { return ''; } };
    const linha = (x, st) => `<tr data-st="${st}"><td><b>${E(x.c.nome)}</b>${lj(x.c) ? `<div class="hint">${E(lj(x.c))}</div>` : ''}</td><td>${st === 'ok' ? `<span class="pill ok">Aceitou</span> <span class="hint">${x.d.assinatura ? new Date(x.d.assinatura.em).toLocaleString('pt-BR').slice(0, 17) : ''}</span>` : st === 'pend' ? `<span class="pill warn">Falta aceitar</span> <span class="hint">enviada em ${dtx(x.d.enviadoEm)}${x.d.lembretes ? ` · ${x.d.lembretes} lembrete${x.d.lembretes > 1 ? 's' : ''}` : ''}</span>` : st === 'rec' ? `<span class="pill bad">Recusou</span> <span class="hint">${E(((x.d.recusa || {}).motivo) || '')}</span>` : '<span class="pill mut">Sem acesso ao Portal</span>'}</td><td class="n">${st === 'rec' && pode() ? `<button class="btn ghost sm" data-pl-re="${E(x.c.id)}">Enviar de novo</button>` : ''}</td></tr>`;
    const linhas = [...s.pend.map((x) => linha(x, 'pend')), ...s.rec.map((x) => linha(x, 'rec')), ...s.ok.map((x) => linha(x, 'ok')), ...s.sem.map((x) => linha(x, 'sem'))].join('');
    modal(`${p.titulo} · versão ${v.v}`, `<div class="pl27-num sm"><div class="ok"><b>${s.ok.length}</b><span>aceitaram</span></div><div class="warn"><b>${s.pend.length}</b><span>faltam</span></div><div class="bad"><b>${s.rec.length}</b><span>recusaram</span></div><div><b>${s.sem.length}</b><span>sem Portal</span></div></div>
      <div class="pl27-fl" role="group" aria-label="Filtrar"><button class="on" data-f="">Todos</button><button data-f="pend">Faltam</button><button data-f="ok">Aceitaram</button><button data-f="rec">Recusaram</button><button data-f="sem">Sem Portal</button></div>
      <div class="tbl-wrap"><table class="pl27-tb"><thead><tr><th>Funcionário</th><th>Situação</th><th></th></tr></thead><tbody>${linhas || '<tr><td colspan="3" class="hint">Ninguém na empresa ainda.</td></tr>'}</tbody></table></div>
      ${s.rec.length ? '<p class="hint" style="margin:10px 0 0">A recusa fica registrada com o motivo. Converse com a pessoa e, se for o caso, envie de novo.</p>' : ''}`, {
      size: 'lg',
      foot: `<button class="btn sec" id="pl27-imp">${svg(I.impr, 15)} Imprimir lista</button><span class="sp"></span>${pode() && s.pend.length ? `<button class="btn" id="pl27-cob">${svg(I.sino, 15)} Cobrar quem falta (${s.pend.length})</button>` : '<button class="btn sec" data-close>Fechar</button>'}`,
      onMount: (m) => {
        $$('.pl27-fl button', m).forEach((b) => (b.onclick = () => { $$('.pl27-fl button', m).forEach((x) => x.classList.toggle('on', x === b)); $$('tbody tr[data-st]', m).forEach((tr) => (tr.hidden = !!b.dataset.f && tr.dataset.st !== b.dataset.f)); }));
        const cb = $('#pl27-cob', m); if (cb) cb.onclick = () => cobrar(p);
        $$('[data-pl-re]', m).forEach((b) => (b.onclick = () => reenviar(p, b.dataset.plRe)));
        $('#pl27-imp', m).onclick = () => printDoc(`Aceites: ${p.titulo} (versão ${v.v})`, `<h2>${E(p.titulo)} · versão ${v.v}</h2><p>${E(nomeEmp())} · em vigor desde ${dtx(v.em)} · lista gerada em ${new Date().toLocaleString('pt-BR').slice(0, 17)}</p>
          <table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th style="text-align:left;border-bottom:1px solid #999;padding:5px">Funcionário</th><th style="text-align:left;border-bottom:1px solid #999;padding:5px">Situação</th><th style="text-align:left;border-bottom:1px solid #999;padding:5px">Data</th><th style="text-align:left;border-bottom:1px solid #999;padding:5px">Código de verificação</th></tr></thead><tbody>
          ${[...s.ok.map((x) => [x.c.nome, 'Aceitou no Portal', x.d.assinatura ? new Date(x.d.assinatura.em).toLocaleString('pt-BR').slice(0, 17) : '', x.d.assinatura ? String(x.d.assinatura.hash || '').slice(0, 24) : '']), ...s.rec.map((x) => [x.c.nome, 'Recusou: ' + (((x.d.recusa || {}).motivo) || ''), x.d.recusa && x.d.recusa.em ? new Date(x.d.recusa.em).toLocaleString('pt-BR').slice(0, 17) : '', '']), ...s.pend.map((x) => [x.c.nome, 'Falta aceitar', 'enviada em ' + dtx(x.d.enviadoEm), '']), ...s.sem.map((x) => [x.c.nome, 'Sem acesso ao Portal', '', ''])].map((r) => `<tr>${r.map((c) => `<td style="border-bottom:1px solid #ddd;padding:5px">${E(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      }
    });
  }
  function cobrar(p) {
    const s = situacao(p), v = s.v;
    if (!s.pend.length) return toast('Ninguém está faltando.');
    const agora = new Date().toISOString();
    s.pend.forEach((x) => {
      S.data.chat.push({ id: uid(), colabId: x.c.id, de: 'rh', texto: `Olá, ${String(x.c.nome || '').split(' ')[0]}! Falta você aceitar a política "${p.titulo}" (versão ${v.v}). Ela está em Documentos, no Portal: leia e toque em Assinar. Se não concordar com algo, use Recuso e explique.`, em: agora, por: (S.user && S.user.nome) || 'RH', lido: false });
      x.d.lembreteEm = agora; x.d.lembretes = (x.d.lembretes || 0) + 1;
    });
    save('chat'); save('docs');
    audit(`Políticas da empresa: cobrou ${s.pend.length} pessoa(s) que faltam aceitar "${p.titulo}" (versão ${v.v})`);
    closeModal(); toast(`Lembrete enviado no chat do Portal para ${s.pend.length} pessoa${s.pend.length > 1 ? 's' : ''}.`); go(ID);
  }
  function reenviar(p, colabId) {
    const v = ult(p), c = colabById(colabId);
    if (!v || !c) return;
    if (!(c.portal && c.portal.ativo)) return toast(`${c.nome.split(' ')[0]} não tem acesso ao Portal.`, !0);
    const k = docsDe(p, v.v).filter((d) => d.colabId === c.id).length + 1;
    S.data.docs.push({ id: `${docId(p, v.v, c)}_${k}`, colabId: c.id, titulo: `Política: ${p.titulo} (versão ${v.v})`, categoria: 'documento', html: htmlDoc(p, v, c), requer: true, status: 'pendente', enviadoEm: new Date().toISOString(), por: (S.user && S.user.nome) || 'RH', pol: { id: p.id, v: v.v, titulo: p.titulo } });
    save('docs'); audit(`Políticas da empresa: enviou de novo "${p.titulo}" para ${c.nome}`);
    toast('Enviado de novo para aceite.'); aceites(p);
  }

  /* ---------- quem entra recebe sozinho ---------- */
  const roda = () => { try { sincronizar(); } catch (e) { self.__eng && __eng(e); } };
  setTimeout(roda, 12000);
  setInterval(roda, 600000);
  if (typeof gerarAcesso === 'function') {
    const g0 = gerarAcesso;
    gerarAcesso = function () {
      const r = g0.apply(this, arguments);
      Promise.resolve(r).then(() => setTimeout(roda, 2500), () => {});
      return r;
    };
  }

  /* ---------- menu ---------- */
  VIEWS65[ID] = [TITULO, render];
  try {
    if (typeof ICO !== 'undefined') ICO[ID] = I.livro;
    if (typeof NAV !== 'undefined' && !NAV.some((x) => x[0] === ID)) {
      const j = NAV.findIndex((x) => x[0] === 'com');
      NAV.splice(j >= 0 ? j + 1 : NAV.length, 0, [ID, TITULO, typeof R_RH !== 'undefined' ? R_RH : ['admin', 'rh'], 'COMUNICAÇÃO']);
    }
  } catch (e) { self.__eng && __eng(e); }

  const css = D.createElement('style'); css.id = 'pl27-css';
  css.textContent = `
.pl27-top{display:flex;gap:16px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 20px;margin-bottom:14px}
.pl27-ti{display:flex;gap:14px;align-items:flex-start;flex:1;min-width:260px}.pl27-ti h2{margin:0;font-size:18px}.pl27-ti p{margin:4px 0 0;color:var(--mut);font-size:13.5px;line-height:1.5;max-width:640px}
.pl27-ic{flex:none;width:46px;height:46px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:var(--pri,#2E6BE6);color:#fff}
.pl27-bt{display:flex;gap:8px;flex-wrap:wrap}.pl27-bt .btn,.pl27-c .btn,.pl27-mods .btn{display:inline-flex;align-items:center;gap:6px}
.pl27-num{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}@media(max-width:700px){.pl27-num{grid-template-columns:1fr 1fr}}
.pl27-num>div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}.pl27-num b{display:block;font-size:24px;line-height:1.1;color:var(--txt)}.pl27-num span{font-size:12.5px;color:var(--mut)}
.pl27-num .ok b{color:var(--ok,#1E9E62)}.pl27-num .warn b{color:var(--warn,#B54708)}.pl27-num .bad b{color:var(--bad,#C62D46)}
.pl27-num.sm b{font-size:20px}
.pl27-vz .pl27-mods{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:14px}
.pl27-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px}@media(max-width:500px){.pl27-lista{grid-template-columns:1fr}}
.pl27-c{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:10px;box-shadow:0 1px 2px rgba(16,24,40,.04)}.pl27-c.arq{opacity:.75}
.pl27-ch{display:flex;gap:12px;align-items:flex-start}.pl27-ci{flex:none;width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:var(--pri-s,#EEF3FF);color:var(--pri,#2E6BE6)}
.pl27-ct b{display:block;font-size:15.5px;color:var(--txt)}.pl27-ct span{display:block;font-size:12.5px;color:var(--mut);margin-top:2px}.pl27-ct em{font-style:normal;color:var(--warn,#B54708)}
.pl27-pr{height:7px;border-radius:99px;background:var(--line2,#EEF2F7);overflow:hidden}.pl27-pr i{display:block;height:100%;background:var(--ok,#1E9E62);border-radius:99px}
.pl27-st{display:flex;gap:12px;flex-wrap:wrap;font-size:12.5px;font-weight:600}.pl27-st span{display:inline-flex;gap:5px;align-items:center}.pl27-st .ok{color:var(--ok,#1E9E62)}.pl27-st .warn{color:var(--warn,#B54708)}.pl27-st .bad{color:var(--bad,#C62D46)}.pl27-st .mut{color:var(--mut)}
.pl27-ac{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:auto;padding-top:4px;border-top:1px solid var(--line2,#EEF2F7)}.pl27-ac .sp{flex:1}
.pl27-arq{margin-top:16px}.pl27-arq summary{cursor:pointer;font-weight:600;color:var(--mut);margin-bottom:10px}
.pl27-dica{margin-top:12px}
.pl27-ml{display:flex;flex-direction:column;gap:8px}.pl27-mi{all:unset;cursor:pointer;display:flex;gap:12px;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--card)}.pl27-mi:hover,.pl27-mi:focus-visible{border-color:var(--pri,#2E6BE6);box-shadow:0 0 0 3px var(--pri-s,#EEF3FF)}
.pl27-mi svg{flex:none;color:var(--pri,#2E6BE6);margin-top:2px}.pl27-mi b{display:block;font-size:14.5px;color:var(--txt)}.pl27-mi small{display:block;font-size:12.5px;color:var(--mut);margin-top:2px}
.pl27-av{display:flex;gap:8px;align-items:flex-start;margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--pri-s,#EEF3FF);font-size:13px;line-height:1.45;color:var(--txt)}.pl27-av svg{flex:none;color:var(--pri,#2E6BE6);margin-top:1px}.pl27-av.conf{background:var(--warn-s,#FFF4E5)}.pl27-av.conf svg{color:var(--warn,#B54708)}
#pl27-pv{margin-top:12px;border:1px solid var(--line);border-radius:12px;max-height:55vh;overflow:auto;background:#fff}
.pl27-fl{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.pl27-fl button{font:inherit;font-size:13px;font-weight:600;border:1px solid var(--line);background:var(--card);color:var(--mut);border-radius:99px;padding:4px 12px;cursor:pointer}.pl27-fl button.on{background:var(--pri,#2E6BE6);border-color:var(--pri,#2E6BE6);color:#fff}
.pl27-tb td{vertical-align:middle}.pl27-tb tr[hidden]{display:none}`;
  D.head.appendChild(css);

  window.nxPoliticas27 = { lista, sincronizar, situacao, htmlDoc, corpo, MODELOS };
})();
