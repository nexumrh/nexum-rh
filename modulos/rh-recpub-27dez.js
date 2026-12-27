/* NEXUM RH · Faixas salariais e custos para o Recrutamento (27/12/2026)
   Pedido dela: o Recrutamento compara a pretensão do candidato com a faixa de Cargos e salários
   e mostra o custo da contratação ao abrir a vaga, com as mesmas regras do NEXUM RH.
   Quando alguém do RH (administrador ou RH) está no sistema e a empresa já conectou o Recrutamento
   (Admissão > Conectar ao Recrutamento), este módulo grava um resumo em
   tenants/{empresa}/recPub/{chave de integração}: as faixas (cargo, mínimo, médio e máximo),
   o regime tributário, o desconto do vale-transporte e os benefícios com valor.
   Não grava salário de ninguém nem dado de funcionário. Só grava quando algo mudou (ou uma vez por dia).
   O Recrutamento só consegue abrir esse documento depois das regras do pacote COLAR-TUDO v18 (item 2).
   Se a chave for trocada, o documento da chave antiga é apagado.
   Para voltar: tirar a linha <script src="modulos/rh-recpub-27dez.js"> do index.html
   (e do src/rh/index.modelo.html). */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof FB === 'undefined') return;
  const LS = 'nexum:recpub:';
  let ocupado = false, chave = null, chaveEm = 0;
  const pode = () => { try { return FB_ON && FB.tid && S.tenant && S.tenant.id === FB.tid && S.user && !S.user.contador && can('admin', 'rh') && licenca().ativa && S.data && S.data.config; } catch (e) { return false; } };
  function resumo() {
    const c = S.data.config || {}, tb = (typeof T === 'function' ? T() : null) || {};
    const regime = c.regime || c.regimeTrib || (c.empresa || {}).regime || 'simples';
    const cargos = (c.cargosSal || []).filter(x => x && x.cargo && num(x.min) > 0).slice(0, 200).map(x => ({ cargo: String(x.cargo).trim().slice(0, 80), min: r2(num(x.min)), med: r2(num(x.med) || num(x.min)), max: r2(num(x.max)) }));
    const bens = (c.beneficios || []).filter(b => b && b.nome && num(b.valor) > 0).slice(0, 30).map(b => ({ nome: String(b.nome).slice(0, 60), valor: r2(num(b.valor)), porDia: !!b.porDia, valorDep: r2(num(b.valorDep)), descTipo: b.descTipo === 'perc' ? 'perc' : 'valor', desc: r2(num(b.desc)) }));
    const vt = Math.max(0, Math.min(6, num(c.vtPct ?? 6)));
    return { tipo: 'recrutamento-salarios', versao: 1, empresa: String(S.tenant.nome || '').slice(0, 120), cargos, regime: regime === 'normal' ? 'normal' : 'simples', vtPct: vt, fgts: num(tb.fgts) || 0.08, salMin: num(tb.salMin) || 0, beneficios: bens };
  }
  async function lerChave() {
    if (chave && Date.now() - chaveEm < 30 * 60000) return chave;
    const s = await FB.db.doc(`tenants/${FB.tid}/integ/rh`).get(); chaveEm = Date.now(); chave = s.exists && s.data().token ? String(s.data().token) : ''; return chave;
  }
  async function publicar(forcar) {
    if (ocupado || !pode()) return; ocupado = true;
    try {
      const tk = await lerChave(); if (!tk) return;
      const r = resumo(), assin = JSON.stringify(r), k = LS + FB.tid, ant = (() => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } })();
      const dia = 24 * 3600e3;
      if (!forcar && ant && ant.tk === tk && ant.h === assin && Date.now() - ant.em < dia) return;
      await FB.db.doc(`tenants/${FB.tid}/recPub/${tk}`).set({ ...r, atualizadoEm: new Date().toISOString(), por: S.user.nome || '' });
      if (ant && ant.tk && ant.tk !== tk) FB.db.doc(`tenants/${FB.tid}/recPub/${ant.tk}`).delete().catch(() => {});
      try { localStorage.setItem(k, JSON.stringify({ tk, h: assin, em: Date.now() })); } catch (e) { }
    } catch (e) { console.warn('[recPub]', e && (e.code || e.message)); }
    finally { ocupado = false; }
  }
  window.publicarFaixasRecrutamento = () => publicar(true);
  setTimeout(() => publicar(false), 9000);
  setInterval(() => publicar(false), 5 * 60000);
  let t = null;
  window.addEventListener('storage', e => { if (!e.key || !/:config$/.test(e.key)) return; clearTimeout(t); t = setTimeout(() => publicar(false), 2500); });
  /* chave nova gerada em Conectar ao Recrutamento: lê de novo na próxima vez */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && /chave|Recrutamento/i.test(b.textContent || '')) { chaveEm = 0; setTimeout(() => publicar(false), 4000); } }, true);
})();
