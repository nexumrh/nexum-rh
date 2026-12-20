/* =====================================================================
   Admissão digital vinda do Recrutamento (20/12/2026)
   - Aprovados no Recrutamento: mostra se a ficha veio pronta e quantos
     documentos o candidato mandou pelo celular.
   - Na admissão: os documentos do Recrutamento aparecem com a foto e
     marcam sozinhos os itens do checklist.
   - Ao concluir a admissão (mesmo sem a admissão digital do Portal), a
     ficha preenchida pelo candidato entra no cadastro: RG, PIS, nascimento,
     mãe, endereço, banco, contato de emergência e uniforme.
   Os documentos ficam em tenants/{empresa}/admRecDocs, só para o RH.
   Para voltar: tirar a linha deste arquivo no index.html e no src/rh/index.modelo.html.
   ===================================================================== */
(function () {
  if (typeof novaAdmissao !== 'function' || typeof blocoAdmDigital !== 'function' || typeof CHECK_ADM === 'undefined') return;
  const online = () => typeof FB_ON !== 'undefined' && FB_ON && FB.db && FB.tid;
  const cache = {};
  async function docsDe(recId, forcar) {
    if (!recId || !online()) return [];
    if (cache[recId] && !forcar) return cache[recId];
    try { const q = await FB.col('admRecDocs').where('admRecId', '==', recId).get(); cache[recId] = q.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.item - b.item); }
    catch (e) { self.__eng && __eng(e); cache[recId] = []; }
    return cache[recId];
  }
  const MAPA = [[/foto|\bRG\b|CNH|identidade/i, 'Documento com foto (RG ou CNH) e CPF'], [/carteira de trabalho|CTPS/i, 'Carteira de Trabalho Digital'], [/resid[eê]ncia/i, 'Comprovante de residência'], [/\bPIS\b|NIT/i, 'PIS/NIT'], [/t[ií]tulo/i, 'Título de eleitor'], [/nascimento ou casamento|certid[aã]o de (nascimento|casamento)/i, 'Certidão de nascimento ou casamento'], [/filhos/i, 'Certidão e vacinação dos filhos menores de 14 anos'], [/ASO|exame/i, 'Exame admissional (ASO)']];
  const itemCheck = t => { const m = MAPA.find(([r]) => r.test(t || '')); return m ? m[1] : null; };

  /* 1) guarda de qual aprovado do Recrutamento veio a admissão */
  let pend = null;
  { const _na = novaAdmissao; novaAdmissao = function (o = {}) { try { const e = o.admRecId && (S.data.admRec || []).find(x => x.id === o.admRecId); pend = e ? { id: e.id, nome: o.nome, pix: e.pix || '' } : null; } catch (e) { pend = null; } return _na.apply(this, arguments); }; }
  { const _sv = save; save = function (c) { if (c === 'admis' && pend) { const x = S.data.admis.slice().reverse().find(e => e.nome === pend.nome && !e.recId); if (x) { x.recId = pend.id; if (pend.pix) x.recPix = pend.pix; pend = null; } } return _sv.apply(this, arguments); }; }

  /* 2) lista "Aprovados no Recrutamento": ficha pronta e documentos */
  if (typeof painelAdmRec === 'function') { const _pa = painelAdmRec; painelAdmRec = function (el) {
    const r = _pa.apply(this, arguments);
    try { (S.data.admRec || []).filter(e => !e.teste).forEach(async e => {
      const b = el.querySelector(`[data-ra="${e.id}"]`), li = b && b.closest('li'), linha = li && li.querySelector('.t > div:last-child'); if (!linha || linha.querySelector('.rda')) return;
      const ds = await docsDe(e.id), n = e.ficha ? Object.keys(e.ficha).length : 0; if (linha.querySelector('.rda')) return;
      if (ds.length) linha.innerHTML = linha.innerHTML.replace(/ · \d+ documento\(s\) no recrutamento/, '');
      linha.insertAdjacentHTML('beforeend', ` <span class="rda">${n ? '<span class="pill ok">Ficha pronta</span>' : ''}${ds.length ? ` <span class="pill pri">${ds.length} documento${ds.length > 1 ? 's' : ''} pelo celular</span>` : ''}</span>`);
    }); } catch (e) { console.warn(e); }
    return r; }; }

  /* 3) na admissão: documentos do Recrutamento e checklist marcado */
  const _bad = blocoAdmDigital; blocoAdmDigital = function (m, adm) {
    const r = _bad.apply(this, arguments);
    try { if (adm && adm.recId) { mostrarDocs(m, adm); /* a proposta já foi feita e aceita no Recrutamento: tira o "Criar proposta e link" do RH */ const pe = !adm.propostaId && m.querySelector('#pd-env'), sec = pe && pe.closest('section'); if (sec) sec.remove(); } } catch (e) { console.warn(e); }
    return r;
  };
  async function mostrarDocs(m, adm) {
    const ds = await docsDe(adm.recId, true), alvo = m.querySelector('.modal-b') || m; if (!alvo || m.querySelector('#rda-box')) return;
    let mudou = false;
    ds.forEach(d => { const it = itemCheck(d.titulo); if (it && !adm.check[it]) { adm.check[it] = `${new Date(d.em).toLocaleDateString('pt-BR')} · enviado pelo candidato no Recrutamento`; mudou = true; const i = CHECK_ADM.indexOf(it), cb = m.querySelector(`[data-i="${i}"]`); if (cb) { cb.checked = true; const sp = cb.nextElementSibling; if (sp && !sp.querySelector('.hint')) sp.insertAdjacentHTML('beforeend', `<br><span class="hint">${esc(adm.check[it])}</span>`); } } });
    if (adm.recPix && !adm.check['Dados bancários ou chave PIX']) { adm.check['Dados bancários ou chave PIX'] = 'informado pelo candidato no Recrutamento'; mudou = true; const cb = m.querySelector(`[data-i="${CHECK_ADM.indexOf('Dados bancários ou chave PIX')}"]`); if (cb) cb.checked = true; }
    if (mudou) save('admis');
    const f = adm.ficha || {}, rot = { rg: 'RG', pis: 'PIS', nascimento: 'Nascimento', mae: 'Mãe', estadoCivil: 'Estado civil', escolaridade: 'Escolaridade', endereco: 'Endereço', cidade: 'Cidade', banco: 'Banco', emergNome: 'Emergência', emergTel: 'Telefone de emergência', uniforme: 'Uniforme' };
    const fichaH = Object.keys(f).length ? `<div class="rda-f">${Object.entries(rot).filter(([k]) => f[k]).map(([k, t]) => `<div><span class="hint">${t}</span><span>${esc(k === 'nascimento' ? fd(f[k]) : f[k])}</span></div>`).join('')}</div><p class="hint" style="margin:6px 0 0">${adm.fichaAplicada ? 'Já está no cadastro do funcionário.' : 'Entra sozinha no cadastro quando você concluir a admissão.'}</p>` : '<p class="hint" style="margin:0">O candidato não preencheu a ficha no Recrutamento.</p>';
    alvo.insertAdjacentHTML('afterbegin', `<section class="panel" id="rda-box" style="margin-bottom:14px;border-color:var(--ok)"><div class="row"><b style="flex:1">Do Recrutamento: ficha e documentos</b><span class="pill ${ds.length ? 'ok' : ''}">${ds.length} documento${ds.length === 1 ? '' : 's'}</span></div>
      ${fichaH}${ds.length ? `<div class="rda-l">${ds.map(d => `<a class="rda-d" href="${d.data}" download="${esc(d.nome || 'documento')}" title="Baixar ${esc(d.titulo)}">${/^data:image\//.test(d.data || '') ? `<img src="${d.data}" alt="">` : '<span class="rda-pdf">PDF</span>'}<span>${esc(String(d.titulo || 'Documento').split(' (')[0])}</span></a>`).join('')}</div>` : '<p class="hint" style="margin:8px 0 0">Nenhum documento chegou do Recrutamento ainda.</p>'}</section>`);
  }

  /* 4) ficha do Recrutamento no cadastro ao concluir a admissão */
  if (typeof formColab === 'function' && typeof aplicarFichaPre === 'function') { const _fc = formColab; formColab = function (id) {
    try { const c = id && colabById(id), adm = c && (S.data.admis || []).find(e => e.colabId === id && e.recId && !e.fichaAplicada);
      if (c && adm && (adm.ficha || adm.recPix)) { if (adm.ficha) aplicarFichaPre(c, adm.ficha); if (adm.recPix && !c.banco) c.banco = adm.recPix; adm.fichaAplicada = true; save('colab'); save('admis'); audit(`Usou a ficha preenchida no Recrutamento por ${c.nome}`); setTimeout(() => toast('A ficha que o candidato preencheu no Recrutamento já entrou no cadastro. Confira e complete o resto.'), 400); }
    } catch (e) { console.warn(e); }
    return _fc.apply(this, arguments); }; }
  if (typeof iniciarAdmissaoDigital === 'function') { const _iad = iniciarAdmissaoDigital; iniciarAdmissaoDigital = async function (o) { const r = await _iad.apply(this, arguments); try { if (o && o.recId && o.colabId) { const c = colabById(o.colabId); if (c && o.recPix && !c.banco) { c.banco = o.recPix; save('colab'); } o.fichaAplicada = true; save('admis'); } } catch (e) { console.warn(e); } return r; }; }

  const st = document.createElement('style');
  st.textContent = `.rda-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px 14px;margin-top:8px}.rda-f div{display:flex;flex-direction:column;font-size:13.5px}
  .rda-l{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}.rda-d{display:flex;flex-direction:column;align-items:center;gap:4px;width:96px;text-decoration:none;color:inherit;font-size:12px;text-align:center}.rda-d img,.rda-pdf{width:96px;height:72px;object-fit:cover;border-radius:8px;border:1px solid var(--line)}.rda-pdf{display:grid;place-items:center;background:#F8FAFC;font-weight:700;color:var(--mut)}`;
  document.head.appendChild(st);
})();
