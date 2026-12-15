/* NEXUM RH: desligamento (15/12).
   - RH > Demissão: botão "Enviar TRCT e carta" ao lado de "Carta de desligamento". Usa exatamente o TRCT e a carta
     que aparecem na tela (os mesmos de "Imprimir TRCT" e "Carta de desligamento") e manda:
       por e-mail, em PDF (servidor, rota /api/doc/email, tipo "rescisao", um e-mail com os dois anexos);
       e ao Portal do Colaborador para dar ciência (o mesmo envio que o "Registrar desligamento" já faz).
   - Portal depois do desligamento: o prazo de 72 horas já era gravado na ficha (portal.fimEm) e o Portal já mostrava
     o aviso e fechava sozinho. Agora, passado o prazo, o acesso do desligado também é desligado de verdade
     (users/{uid}.ativo = false, o mesmo "bloquearPortal" do RH). Só mexe em quem está DESLIGADO e com o prazo vencido:
     quem está ativo, a biometria e o ponto não são tocados. O servidor faz o mesmo de hora em hora.
   Nada aqui mexe na biometria nem no ponto. */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof modal !== 'function') return;
  const ESC = (s) => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const EMAIL_OK = (v) => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(v) && v.length <= 120;
  const primeiro = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const demo = () => !window.__nxEnvioTeste && ((typeof DEMO !== 'undefined' && DEMO) || (typeof FB_ON !== 'undefined' && !FB_ON));
  const nomeArq = (t) => String(t).replace(/[\\/:*?"<>|]+/g, '-').slice(0, 90) + '.pdf';
  const ICO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>';
  const liberaBotao = (b) => { if (!b) return; b.__nxAte = 0; clearTimeout(b.__nxTm); setTimeout(() => b.classList.remove('nx-busy'), 300); };
  const msgErro = (e) => {
    const s = e && e.status;
    if (s === 404 && /Rota/i.test(e.message || '')) return 'O servidor ainda não tem esta função. Cole o servidor novo no Cloudflare e tente de novo.';
    if (!s) return 'Sem conexão com o servidor. Tente de novo.';
    return (e && e.message) || 'O e-mail não saiu. Tente de novo.';
  };
  const TIT_TRCT = /^Termo de rescisão \(TRCT\)/, TIT_CARTA = /^Carta de desligamento/;
  const HORAS72 = 2592e5;

  /* ---------- pega o TRCT e a carta que estão na tela, sem abrir a impressão ---------- */
  function capturar(area) {
    const bPr = area.querySelector('#r-pr'), bCa = area.querySelector('#r-carta');
    if (!bPr || !bCa || typeof bPr.onclick !== 'function' || typeof bCa.onclick !== 'function') return null;
    const pd0 = window.printDoc, tp0 = window.trctProf, pegos = []; let args = null;
    try {
      window.printDoc = (titulo, html) => { pegos.push({ titulo, html }); };
      window.trctProf = function () { args = [...arguments]; return tp0.apply(this, arguments); };
      bPr.onclick(); bCa.onclick();
    } finally { window.printDoc = pd0; window.trctProf = tp0; }
    const trct = pegos.find((p) => p.titulo === 'TRCT'), carta = pegos.find((p) => p.titulo === 'Carta de desligamento');
    if (!trct || !carta || !args) return null;
    const r = args[2] || {}, l = args[3] || {};
    return { trct: trct.html, carta: carta.html, dem: String(r.dem || ''), liq: l.liq };
  }

  /* a carta usa o estilo da impressão: aqui vai o mesmo estilo, só dentro do PDF */
  function cartaPdfHtml(html) {
    const emp = S.data.config.empresa || {};
    const css = `<style>.nxct{font-family:Arial,Helvetica,sans-serif;color:#1B2436;font-size:12.5px;line-height:1.55;padding:6px 4px}
.nxct header.nxh{display:flex;align-items:center;gap:14px;background:#0B1E4A;color:#fff;border-radius:8px;padding:12px 16px;margin-bottom:20px}
.nxct header.nxh img{max-height:42px;max-width:140px;background:#fff;border-radius:6px;padding:3px}.nxct header.nxh b{font-size:14.5px;display:block}.nxct header.nxh span{font-size:10.5px;opacity:.85;display:block}
.nxct h2{text-align:center;font-size:16px;text-transform:uppercase;letter-spacing:.05em;color:#0B1E4A;margin:0 0 16px}
.nxct h3{font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;color:#0B1E4A;background:#EEF3FB;border-left:4px solid #2E6BE6;padding:5px 9px;margin:16px 0 8px}
.nxct p{text-align:justify;margin:0 0 9px}.nxct table{width:100%;border-collapse:collapse;font-size:11.5px;margin:8px 0 12px}.nxct th,.nxct td{border:1px solid #C9D5EA;padding:5px 8px;text-align:left;vertical-align:top}
.nxct .ass{margin-top:56px;display:flex;gap:40px}.nxct .ass div{flex:1;border-top:1px solid #1B2436;text-align:center;padding-top:5px;font-size:11.5px}.nxct .ass small{color:#5A6680;font-size:10px}
.nxct footer{margin-top:26px;padding-top:7px;border-top:2px solid #0B1E4A;display:flex;justify-content:space-between;font-size:9.5px;color:#5A6680}</style>`;
    const cab = `<header class="nxh">${emp.logo ? `<img src="${emp.logo}" alt="">` : ''}<div><b>${ESC(emp.nome || S.tenant.nome)}</b><span>CNPJ ${ESC(emp.cnpj || S.tenant.cnpj || '—')}${emp.cidade ? ' · ' + ESC(emp.cidade) : ''}</span></div></header>`;
    return `${css}<div class="nxct">${cab}${html}<footer><span>Documento gerado pelo NEXUM RH · nexumdp.com.br</span><span>${new Date().toLocaleString('pt-BR')}</span></footer></div>`;
  }

  const docsNoPortal = (c) => {
    const ds = (S.data.docs || []).filter((d) => d.colabId === c.id && d.status !== 'recusado');
    return { trct: ds.filter((d) => TIT_TRCT.test(d.titulo || '')).pop(), carta: ds.filter((d) => TIT_CARTA.test(d.titulo || '')).pop() };
  };
  const portalAberto = (c) => !!(c.portal && c.portal.ativo && (c.status !== 'desligado' || Date.now() < fimAcesso(c)));

  function modalEnviarResc(area) {
    const c = colabById(($('#r-c') || {}).value || '');
    if (!c) return toast('Escolha o funcionário no campo Colaborador para enviar.', true);
    const cap = capturar(area);
    if (!cap) return toast('Preencha o cálculo para gerar o TRCT e a carta.', true);
    const atual = String(c.email || '').trim(), noP = docsNoPortal(c), pode = portalAberto(c), nome = primeiro(c.nome);
    const jaP = (d) => d ? `<span class="hint"> · já está no Portal${d.status === 'assinado' ? ', com ciência' : ', esperando a ciência'}</span>` : '';
    const prazo = c.status === 'desligado' && c.portal && c.portal.fimEm ? new Date(c.portal.fimEm).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
    const portalTxt = !c.portal || !c.portal.ativo ? `${ESC(nome)} não tem acesso ao Portal do Colaborador: os documentos vão só por e-mail.`
      : !pode ? 'O prazo do Portal depois do desligamento já terminou: os documentos vão só por e-mail.'
        : `Mandar ao Portal do Colaborador para ${ESC(nome)} dar ciência${prazo ? ` (o Portal fica aberto até ${prazo})` : ''}.`;
    modal('Enviar TRCT e carta de desligamento', `
      <p style="margin-top:0">Vão os mesmos documentos que aparecem nesta tela, já calculados.</p>
      <label class="row" style="gap:8px;margin:0 0 6px"><input type="checkbox" id="rd-t" checked> Termo de rescisão (TRCT)${jaP(noP.trct)}</label>
      <label class="row" style="gap:8px;margin:0 0 12px"><input type="checkbox" id="rd-c" checked> Carta de desligamento${jaP(noP.carta)}</label>
      <label class="row" style="gap:8px;margin:0 0 6px"><input type="checkbox" id="rd-m" ${atual ? 'checked' : ''}> Enviar por e-mail, em PDF</label>
      <div class="fld"><label for="rd-e">E-mail de ${ESC(nome)}</label><input class="inp" id="rd-e" type="email" autocomplete="off" value="${ESC(atual)}" placeholder="nome@exemplo.com"></div>
      ${atual ? '' : '<p class="hint" style="margin:4px 0 0">A ficha não tem e-mail. O e-mail digitado aqui também fica guardado na ficha.</p>'}
      ${c.rescEmail ? `<p class="hint" style="margin:6px 0 0">Já foi por e-mail para ${ESC(c.rescEmail.para)} em ${new Date(c.rescEmail.em).toLocaleString('pt-BR')}.</p>` : ''}
      <label class="row" style="gap:8px;margin:12px 0 0"><input type="checkbox" id="rd-p" ${pode && !(noP.trct && noP.carta) ? 'checked' : ''} ${pode ? '' : 'disabled'}> <span>${portalTxt}</span></label>
      <p class="pill bad" id="rd-err" style="white-space:normal;display:none;margin-top:10px"></p>`, {
      size: 'sm',
      foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="rd-ok">${ICO}Enviar</button>`,
      onMount: (m) => {
        const inp = $('#rd-e', m), err = $('#rd-err', m), ok = $('#rd-ok', m), ckM = $('#rd-m', m);
        inp.addEventListener('input', () => { if (inp.value.trim()) ckM.checked = true; });
        const erro = (t) => { err.textContent = t; err.style.display = t ? '' : 'none'; if (t) liberaBotao(ok); };
        ok.onclick = async () => {
          const qT = $('#rd-t', m).checked, qC = $('#rd-c', m).checked, qM = ckM.checked, qP = $('#rd-p', m).checked && pode;
          if (!qT && !qC) return erro('Marque o TRCT, a carta ou os dois.');
          if (!qM && !qP) return erro('Marque o e-mail, o Portal ou os dois.');
          const v = inp.value.trim().toLowerCase();
          if (qM && !EMAIL_OK(v)) { erro('Digite um e-mail válido.'); inp.focus(); return; }
          erro('');
          const feito = [];
          const dataT = cap.dem ? fd(cap.dem) : fd(iso(hoje()));
          if (qP) {
            let n = 0;
            if (qC && !noP.carta) { enviarDoc(c, `Carta de desligamento (${dataT})`, cap.carta, 'documento', true); n++; }
            if (qT && !noP.trct) {
              const id = enviarDoc(c, `Termo de rescisão (TRCT) — ${dataT}`, cap.trct, 'documento', true), d = (S.data.docs || []).find((x) => x.id === id);
              if (d) { d.aceite = true; if (cap.liq != null) d.liquido = cap.liq; save('docs'); }
              n++;
            }
            feito.push(n ? 'no Portal para dar ciência' : 'o Portal já tinha os documentos');
          }
          if (qM) {
            if (!atual) { const x = colabById(c.id); if (x && !String(x.email || '').trim()) { x.email = v; save('colab'); audit(`Guardou o e-mail de ${x.nome} ao enviar o TRCT`); } }
            if (demo()) { closeModal(); toast(feito.length ? `Enviado ${feito.join('. ')}. Na demonstração o e-mail não é enviado.` : 'Na demonstração o e-mail não é enviado.'); return; }
            ok.disabled = true; ok.textContent = 'Enviando...';
            try {
              const anexos = [];
              if (qT) anexos.push({ doc: 'trct', arquivo: nomeArq(`TRCT ${dataT.replace(/\//g, '-')} - ${c.nome}`), pdf: await window.nxPdfDe(cap.trct) });
              if (qC) anexos.push({ doc: 'carta', arquivo: nomeArq(`Carta de desligamento ${dataT.replace(/\//g, '-')} - ${c.nome}`), pdf: await window.nxPdfDe(cartaPdfHtml(cap.carta)) });
              const portalLink = qP || !!(noP.trct || noP.carta) && pode;
              await nxApi('/api/doc/email', { tid: S.tenant.id, colabId: c.id, tipo: 'rescisao', ref: cap.dem || iso(hoje()), para: v, portal: portalLink, anexos }, { tempo: 90000 });
              const x = colabById(c.id); if (x) { x.rescEmail = { em: new Date().toISOString(), para: v }; save('colab'); }
              feito.unshift('por e-mail para ' + v);
            } catch (e) {
              ok.disabled = false; ok.innerHTML = ICO + 'Tentar de novo';
              if (qP) { $('#rd-p', m).checked = false; erro(msgErro(e) + ' Os documentos já foram ao Portal: tente de novo só o e-mail.'); } else erro(msgErro(e));
              return;
            }
          }
          audit(`Enviou ${[qT && 'TRCT', qC && 'carta de desligamento'].filter(Boolean).join(' e ')} de ${c.nome} ${feito.join(' e ')}`);
          closeModal(); toast(`Enviado ${feito.join(' e ')}.`);
        };
      },
    });
  }
  window.nxModalEnviarResc = modalEnviarResc;

  /* ---------- 72 horas: fecha de verdade o acesso do desligado quando o prazo acaba ---------- */
  function fimAcesso(c) {
    const p = c.portal || {};
    if (p.fimEm) { const t = Date.parse(p.fimEm); if (!isNaN(t)) return t; }
    if (/^\d{4}-\d{2}-\d{2}$/.test(c.desligamento || '')) { const d = pd(c.desligamento); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59).getTime() + HORAS72; }
    return 0;
  }
  window.nxFimAcessoDeslig = fimAcesso;
  function fecharVencidos() {
    if (!S.tenant || !S.user || !S.data || !Array.isArray(S.data.colab)) return 0;
    if (typeof podeEditar !== 'function' || !podeEditar() || !can('admin', 'rh')) return 0;
    const agora = Date.now();
    const venc = S.data.colab.filter((c) => c.status === 'desligado' && c.portal && c.portal.ativo && agora >= fimAcesso(c));
    if (!venc.length) return 0;
    venc.forEach((c) => { bloquearPortal(c); c.portal.encerradoEm = new Date(agora).toISOString(); });
    save('colab');
    audit(`Encerrou o acesso ao Portal de ${venc.length === 1 ? venc[0].nome : venc.length + ' desligados'}: terminou o prazo de 72 horas depois do desligamento`);
    return venc.length;
  }
  window.nxFecharPortalDesligados = fecharVencidos;
  setTimeout(() => { try { fecharVencidos(); } catch (e) { console.warn(e); } }, 20000);
  setInterval(() => { try { fecharVencidos(); } catch (e) { console.warn(e); } }, 300000);

  /* ---------- botão na tela de Demissão ---------- */
  function enfeitar() {
    const v = document.getElementById('view'); if (!v) return;
    const ca = v.querySelector('#r-carta');
    if (!ca || v.querySelector('#r-env') || !(typeof podeEditar === 'function' && podeEditar())) return;
    ca.insertAdjacentHTML('afterend', `<button class="btn" id="r-env" style="margin-left:8px">${ICO}Enviar TRCT e carta</button>`);
    const area = ca.closest('#r-res') || v;
    v.querySelector('#r-env').onclick = () => modalEnviarResc(area);
  }
  let agendado = 0;
  new MutationObserver(() => { if (agendado) return; agendado = requestAnimationFrame(() => { agendado = 0; try { enfeitar(); } catch (e) { console.warn(e); } }); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();
