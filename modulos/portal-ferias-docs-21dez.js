/* NEXUM · Portal do Colaborador: aviso e recibo de férias abrem na tela de Férias (21/12/2026)
   Antes, as férias em "Férias programadas e gozadas" não abriam nada.
   - Cada férias da lista vira um botão: abre o Aviso de férias e o Recibo de férias (com os valores que o RH lançou:
     férias, 1/3, abono, 13º, INSS, IRRF e líquido), no mesmo visual dos documentos novos.
   - Baixar PDF de cada um.
   - Se o RH já mandou o aviso e o recibo para assinar, o botão "Assinar em Documentos" leva direto a eles.
     Senão, a tela avisa que é uma cópia para consulta e que a via para assinar chega em Documentos.
   Só leitura: não grava nada, não muda cálculo, ponto nem biometria.
   Para voltar como era: tirar a linha <script src="modulos/portal-ferias-docs-21dez.js..."> do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__nxFerDocs21) return;
  window.__nxFerDocs21 = true;
  if (typeof P === 'undefined' || typeof G !== 'function' || typeof modal !== 'function') return;

  const Q = (s, r) => (r || document).querySelector(s);
  const QQ = (s, r) => [...(r || document).querySelectorAll(s)];
  const E = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const N = (v) => (typeof num === 'function' ? num(v) : +v || 0);
  const R2 = (v) => Math.round(100 * (+v || 0)) / 100;
  const BRL = (v) => (typeof brl === 'function' ? brl(v) : 'R$ ' + R2(v).toFixed(2).replace('.', ','));
  const svg = (p, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    seta: '<path d="m9 6 6 6-6 6"/>',
    baixar: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    caneta: '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="M14 6l3 3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.6 2.6L16.2 9.3"/>',
  };

  const st = document.createElement('style');
  st.id = 'nxfd-css';
  st.textContent = `
.nxfd-li{cursor:pointer;border-radius:12px;transition:background .15s}
.nxfd-li:hover{background:var(--pri-s,#F3F7FF)}
.nxfd-li:focus-visible{outline:2px solid var(--pri,#1A5CFF);outline-offset:2px}
.nxfd-li .nxfd-ic{flex:none;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--pri-s,#EAF1FF);color:var(--pri,#1A5CFF);margin-right:12px}
.nxfd-li .nxfd-ver{display:inline-flex;align-items:center;gap:4px;margin-top:4px;font-size:12.5px;font-weight:650;color:var(--pri,#1A5CFF)}
.nxfd-li .nxfd-chev{flex:none;color:var(--mut,#8A93A8);margin-left:8px;display:grid;place-items:center}
.nxfd-tabs{display:inline-flex;gap:4px;padding:4px;border-radius:12px;background:var(--line2,#EEF1F6);margin:0 auto 16px}
.nxfd-tabs button{display:inline-flex;align-items:center;gap:7px;border:0;background:transparent;border-radius:9px;padding:8px 16px;font:inherit;font-weight:650;font-size:13.5px;color:var(--mut,#5B6680);cursor:pointer;min-height:38px}
.nxfd-tabs button.on{background:var(--card,#fff);color:var(--txt,#0F172A);box-shadow:0 1px 3px rgba(16,24,40,.12)}
.nxfd-top{display:flex;justify-content:center}
.nxfd-nota{display:flex;gap:10px;align-items:flex-start;max-width:760px;margin:0 auto 14px;padding:11px 14px;border-radius:12px;font-size:13px;line-height:1.5;background:var(--pri-s,#EEF4FF);color:#1C2E7A}
.nxfd-nota.ok{background:var(--ok-s,#E6F7EF);color:#0E5A37}
.nxfd-nota svg{flex:none;margin-top:1px}
#modal-root .modal.nxfd-m{max-width:min(880px,calc(100vw - 32px))!important;width:100%}
#modal-root .nxfd-m .modal-b{background:#F3F5FA}
#modal-root .nxfd-m .doc-prev{max-width:760px;margin:0 auto;background:#fff;border:0;border-radius:14px;box-shadow:0 0 0 1px #E3E8F1,0 12px 32px -16px rgba(16,24,40,.18);max-height:none;overflow:visible}
#modal-root .nxfd-m .modal-f .btn{display:inline-flex;align-items:center;gap:8px;min-height:46px;border-radius:12px}
#modal-root .nxfd-m #fe26-pdf{margin-right:auto}
#modal-root .nxfd-m .doc-prev .nxd.nxd .nxk .liq.liq{background:#EEF4FF!important}#modal-root .nxfd-m .doc-prev .nxd.nxd .nxk .liq.liq b{color:#1A5CFF!important}
html.nxdark #modal-root .nxfd-m .modal-b{background:#0B1222}
html.nxdark .nxfd-nota{background:#14213D;color:#C8D6F2}html.nxdark .nxfd-nota.ok{background:#0F2A20;color:#9FE3C2}
@media (max-width:640px){#modal-root .nxfd-m .modal-b{padding:12px 8px}.nxfd-tabs{width:100%}.nxfd-tabs button{flex:1;justify-content:center;padding:8px 10px}#modal-root .nxfd-m #fe26-pdf{margin-right:0}}
`;
  document.head.appendChild(st);

  const dt = (s) => (typeof pd === 'function' ? pd(s) : new Date(s + 'T12:00:00'));
  const mais = (s, n) => iso(addD(dt(s), n));
  const hojeBR = () => new Date().toLocaleDateString('pt-BR');
  const extenso = () => new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  const cel = (r, v, n) => `<td${n > 1 ? ` colspan="${n}"` : ''}><small>${r}</small><b>${v == null || v === '' ? '&nbsp;' : v}</b></td>`;
  const banda = (t, s, itens) => (typeof nxBanda === 'function' ? nxBanda(t, s, itens) : `<div class="nxb"><div class="t"><b>${t}</b><span>${s}</span></div></div><div class="nxf">${itens.map((i) => `<span>${i}</span>`).join('')}</div>`);
  const codigo = (s) => String(s).split('').reduce((a, c) => (31 * a + c.charCodeAt(0)) >>> 0, 7).toString(36).toUpperCase().slice(0, 10);

  function empresa() {
    const e = (P.cfg && P.cfg.empresa) || {};
    const t = P.t || {};
    return { nome: e.nome || t.nome || '', cnpj: e.cnpj || t.cnpj || '', end: [e.endereco, e.cidade].filter(Boolean).join(', '), cidade: e.cidade || '', resp: e.responsavel || '' };
  }
  function partes(c) {
    const e = empresa();
    const loja = c.loja ? (((P.cfg && P.cfg.lojas) || []).find((l) => l.id === c.loja) || {}).nome || '' : c.depto || '';
    return `<div class="nxq">Empregador</div><table class="nxc"><tr>${cel('Razão social', E(e.nome), 2)}${cel('CNPJ', E(e.cnpj))}</tr>${e.end ? `<tr>${cel('Endereço', E(e.end), 3)}</tr>` : ''}</table>
      <div class="nxq">Empregado(a)</div><table class="nxc"><tr>${cel('Nome', E(c.nome), 2)}${cel('CPF', E(c.cpf || ''))}</tr><tr>${cel('Cargo', E(c.cargo || ''))}${cel('Admissão', c.admissao ? fd(c.admissao) : '')}${cel('Loja / setor', E(loja))}</tr></table>`;
  }
  const assinaturas = (c) => `<p style="margin-top:18px!important">${E(empresa().cidade ? empresa().cidade + ', ' : '')}${extenso()}.</p><div class="nxs"><div>${E(empresa().nome || 'Empregador(a)')}<small>Empregador(a)</small></div><div>${E(c.nome)}<small>Empregado(a)</small></div></div>`;

  function dados(rec) {
    const fim = mais(rec.inicio, (+rec.dias || 1) - 1), ret = mais(rec.inicio, +rec.dias || 1);
    const pagar = rec.pagarAte || mais(rec.inicio, -2);
    let aqI = rec.aquis || '', aqF = '';
    if (aqI) { const a = dt(aqI); aqF = iso(addD(new Date(a.getFullYear() + 1, a.getMonth(), a.getDate(), 12), -1)); }
    let t = rec.calc;
    if (!t) { try { t = calcFerias(P.c, +rec.dias || 0, !!rec.abono, !!rec.adiant13); } catch (e) { t = {}; } }
    return { fim, ret, pagar, aqI, aqF, t: t || {} };
  }

  function docAviso(rec) {
    const c = P.c, d = dados(rec);
    return `<div class="nxd">${banda('Aviso de férias', 'Concessão de férias · CLT, arts. 129 a 145', [`Gozo <b>${fd(rec.inicio)} a ${fd(d.fim)}</b>`, `Retorno <b>${fd(d.ret)}</b>`, `Emitido em <b>${hojeBR()}</b>`])}
      ${partes(c)}
      <div class="nxq">Férias concedidas</div><table class="nxc">
      <tr>${cel('Período aquisitivo', d.aqI ? `${fd(d.aqI)} a ${fd(d.aqF)}` : '—', 2)}${cel('Dias de férias', `${rec.dias} dias corridos`)}</tr>
      <tr>${cel('Início', fd(rec.inicio))}${cel('Último dia', fd(d.fim))}${cel('Volta ao trabalho', fd(d.ret))}</tr>
      <tr>${cel('Abono (venda de 10 dias)', rec.abono ? 'Sim, a pedido do empregado (art. 143)' : 'Não')}${cel('1ª parcela do 13º junto', rec.adiant13 ? 'Sim' : 'Não')}${cel('Pagamento até', fd(d.pagar))}</tr></table>
      <div class="nxq">Comunicado</div><div class="nxo"><p>Comunicamos que, nos termos dos arts. 134 e 135 da CLT, as suas férias serão concedidas no período acima, devendo V.Sa. retornar ao trabalho em <b>${fd(d.ret)}</b>, no seu horário normal.</p><p>O pagamento das férias, acrescido de um terço (art. 7º, XVII, da Constituição), será feito até <b>${fd(d.pagar)}</b>, dois dias antes do início do descanso (art. 145 da CLT). Durante as férias, não é permitido prestar serviços a outro empregador, salvo contrato de trabalho regular com ele (art. 138).</p></div>
      ${assinaturas(c)}${typeof nxRodape === 'function' ? nxRodape(codigo('aviso' + rec.id + rec.inicio)) : ''}</div>`;
  }

  function docRecibo(rec) {
    const c = P.c, d = dados(rec), t = d.t;
    const L = [];
    L.push(['Férias', `${rec.dias} dias`, N(t.v), 0]);
    L.push(['1/3 constitucional sobre as férias', '', N(t.terco), 0]);
    if (rec.abono || N(t.ab)) { L.push(['Abono pecuniário (art. 143)', '10 dias', N(t.ab), 0]); L.push(['1/3 sobre o abono', '', N(t.abT), 0]); }
    if (N(t.d13)) L.push(['1ª parcela do 13º salário', '', N(t.d13), 0]);
    L.push(['INSS', '', 0, N(t.inss)]);
    L.push(['Imposto de Renda (IRRF)', '', 0, N(t.irrf)]);
    const prov = R2(L.reduce((a, l) => a + l[2], 0)), desc = R2(L.reduce((a, l) => a + l[3], 0));
    const liq = t.liq != null ? N(t.liq) : R2(prov - desc);
    return `<div class="nxd">${banda('Recibo de férias', 'Pagamento de férias · CLT, art. 145', [`Gozo <b>${fd(rec.inicio)} a ${fd(d.fim)}</b>`, `Pagamento até <b>${fd(d.pagar)}</b>`, `Emitido em <b>${hojeBR()}</b>`])}
      ${partes(c)}
      <div class="nxq">Valores</div><table class="nxt"><thead><tr><th>Descrição</th><th class="c">Referência</th><th class="n">Proventos</th><th class="n">Descontos</th></tr></thead>
      <tbody>${L.map(([a, r, p, x]) => `<tr><td>${a}</td><td class="c">${r}</td><td class="n">${p ? BRL(p) : ''}</td><td class="n">${x || (!p && !/^(Férias|1\/3)/.test(a)) ? BRL(x) : ''}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td colspan="2">Totais</td><td class="n">${BRL(prov)}</td><td class="n">${BRL(desc)}</td></tr></tfoot></table>
      <div class="nxk"><div><span>Total de proventos</span><b>${BRL(prov)}</b></div><div><span>Total de descontos</span><b>${BRL(desc)}</b></div><div class="liq"><span>Valor líquido</span><b>${BRL(liq)}</b></div></div>
      <div class="nxq">Declaração</div><div class="nxo">${t.media ? `<p>Base de cálculo: salário mais a média das parcelas variáveis dos últimos 12 meses (${BRL(t.media)}), conforme o art. 142 da CLT.</p>` : ''}${rec.abono ? '<p>O abono pecuniário e o seu terço não têm desconto de INSS nem de Imposto de Renda.</p>' : ''}<p>Declaro que recebi de ${E(empresa().nome || 'meu empregador')} a importância líquida de <b>${BRL(liq)}</b>, referente às minhas férias de ${fd(rec.inicio)} a ${fd(d.fim)}${d.aqI ? `, do período aquisitivo de ${fd(d.aqI)} a ${fd(d.aqF)}` : ''}, conforme os valores acima.</p></div>
      ${assinaturas(c)}${typeof nxRodape === 'function' ? nxRodape(codigo('recibo' + rec.id + rec.inicio + liq)) : ''}</div>`;
  }

  const docDe = (id) => (id ? (G('docs') || []).find((x) => x.id === id && x.colabId === me()) : null);

  function abrir(rec) {
    const d = dados(rec);
    let aba = 'aviso';
    const htmlDe = (a) => (a === 'aviso' ? docAviso(rec) : docRecibo(rec));
    const docsRH = [docDe(rec.avisoDoc), docDe(rec.reciboDoc)];
    const pend = docsRH.filter((x) => x && x.status === 'pendente');
    const assinados = docsRH.filter((x) => x && x.status === 'assinado').length;
    const nota = pend.length
      ? `<div class="nxfd-nota">${svg(I.caneta)}<span>O RH mandou ${pend.length === 2 ? 'o aviso e o recibo' : 'este documento'} para você assinar. Toque em <b>Assinar em Documentos</b>.</span></div>`
      : assinados
        ? `<div class="nxfd-nota ok">${svg(I.ok)}<span>Você já assinou ${assinados === 2 ? 'o aviso e o recibo' : 'um destes documentos'}. As vias assinadas ficam em Documentos.</span></div>`
        : `<div class="nxfd-nota">${svg(I.info)}<span>Cópia para você consultar, com os valores lançados pelo RH. A via para assinar chega em Documentos quando o RH enviar.</span></div>`;
    modal(`Férias de ${fd(rec.inicio)} a ${fd(d.fim)}`, `${nota}<div class="nxfd-top"><div class="nxfd-tabs" role="tablist"><button type="button" role="tab" data-fe26="aviso" class="on" aria-selected="true">${svg(I.doc, 16)}Aviso de férias</button><button type="button" role="tab" data-fe26="recibo" aria-selected="false">${svg(I.doc, 16)}Recibo de férias</button></div></div><div class="doc-prev" id="fe26-doc">${htmlDe(aba)}</div>`, {
      size: 'lg',
      foot: `<button class="btn sec" id="fe26-pdf">${svg(I.baixar)}Baixar PDF</button>${pend.length ? `<button class="btn" id="fe26-ass">${svg(I.caneta)}Assinar em Documentos</button>` : '<button class="btn" data-close>Fechar</button>'}`,
      onMount: (m) => {
        const md = m.closest ? (m.closest('.modal') || Q('.modal', m) || m) : m;
        md.classList && md.classList.add('nxfd-m');
        QQ('[data-fe26]', m).forEach((b) => b.onclick = () => {
          aba = b.dataset.fe26;
          QQ('[data-fe26]', m).forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
          const dp = Q('#fe26-doc', m);
          dp.innerHTML = htmlDe(aba);
          const bd = Q('.modal-b', md) || dp.parentNode; if (bd) bd.scrollTop = 0;
        });
        Q('#fe26-pdf', m).onclick = () => printDoc(`${aba === 'aviso' ? 'Aviso' : 'Recibo'} de férias ${fd(rec.inicio)} a ${fd(d.fim)}`, window.NXDM ? NXDM.embrulhar(htmlDe(aba), true) : htmlDe(aba));
        const as = Q('#fe26-ass', m);
        if (as) as.onclick = () => {
          const alvo = pend[0];
          closeModal(true);
          go('docs');
          setTimeout(() => { const li = alvo && document.querySelector(`[data-d="${alvo.id}"]`); if (li) li.click(); }, 350);
        };
      },
    });
  }

  function decorar() {
    const v = document.getElementById('view');
    if (!v) return;
    const sec = QQ('section.panel', v).find((s) => /Férias programadas e gozadas|Vacaciones programadas/.test((Q('h2', s) || {}).textContent || ''));
    if (!sec) return;
    const minhas = (G('ferias') || []).filter((f) => f.colabId === me());
    QQ('li', sec).forEach((li) => {
      if (li.dataset.fe26id) return;
      const m = (li.textContent || '').match(/(\d{2}\/\d{2}\/\d{4})/);
      const rec = m && minhas.find((f) => fd(f.inicio) === m[1]);
      if (!rec) return;
      li.dataset.fe26id = rec.id;
      li.classList.add('nxfd-li');
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      li.setAttribute('aria-label', `Abrir aviso e recibo das férias de ${m[1]}`);
      li.insertAdjacentHTML('afterbegin', `<span class="nxfd-ic">${svg(I.sol, 20)}</span>`);
      const t = Q('.t', li);
      if (t) t.insertAdjacentHTML('beforeend', `<span class="nxfd-ver">${svg(I.doc, 14)}Aviso e recibo</span>`);
      li.insertAdjacentHTML('beforeend', `<span class="nxfd-chev">${svg(I.seta)}</span>`);
      const abre = () => abrir(rec);
      li.addEventListener('click', abre);
      li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abre(); } });
    });
  }

  let tm = null;
  const obs = new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(decorar, 40); });
  const ligar = () => { const v = document.getElementById('view') || document.body; obs.observe(v, { childList: true, subtree: true }); decorar(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ligar); else ligar();
  window.NXFER26 = { abrir, docAviso, docRecibo };
})();
