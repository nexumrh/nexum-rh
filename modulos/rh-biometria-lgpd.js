/* Item 8 (lado do RH): biometria e LGPD.
   - Aba "Privacidade (LGPD)" em Configurações: quem aceitou ou recusou o termo da biometria, exclusão da
     biometria no desligamento e anonimização depois do prazo de guarda. As duas automações vêm DESLIGADAS.
   - Com a exclusão ligada: ao desligar um funcionário, o cadastro do rosto dele é apagado.
   - Com a anonimização ligada: quem saiu há mais tempo que o prazo tem nome, CPF e contatos trocados por um código.
   - Botão "Excluir biometria" por pessoa (pedido do titular). */
(function () {
  'use strict';
  const VERSAO_TERMO = '1.0';
  try { if (!COLS.includes('consentimentos')) COLS.push('consentimentos'); if (typeof S !== 'undefined' && S.tenant && S.data && !S.data.consentimentos) S.data.consentimentos = Store.get(S.tenant.id, 'consentimentos', []); } catch (e) { }
  const cfg = () => Object.assign({ bioExcluirDesligamento: false, anonimizar: false, anonimizarAnos: 5 }, nxCfg().lgpd || {});
  const consent = (id) => (S.data.consentimentos || []).find((x) => x.colabId === id);
  const pode = () => typeof podeEditar === 'function' && podeEditar() && typeof can === 'function' && can('admin', 'rh');

  function excluirBiometria(c, motivo) {
    const antes = (S.data.faces || []).length;
    S.data.faces = (S.data.faces || []).filter((f) => f.colabId !== c.id);
    if (S.data.faces.length !== antes) { save('faces'); audit(`Excluiu a biometria facial de ${c.nome} (${motivo})`); return true; }
    return false;
  }
  window.nxExcluirBiometria = excluirBiometria;

  const CAMPOS_PESSOAIS = ['cpf', 'rg', 'pis', 'ctps', 'telefone', 'celular', 'email', 'emailPessoal', 'endereco', 'cep', 'bairro', 'cidade', 'uf', 'nascimento', 'mae', 'pai', 'foto', 'banco', 'agencia', 'conta', 'pix', 'pixFolha', 'dep', 'emergencia', 'cnh', 'titulo', 'reservista', 'estadoCivil', 'conjuge'];
  function anonimizar(c) {
    const cod = 'Ex-colaborador ' + String(c.id).slice(-5).toUpperCase();
    CAMPOS_PESSOAIS.forEach((k) => { if (k in c) delete c[k]; });
    c.nome = cod; c.anonimizado = { em: new Date().toISOString(), por: S.user.nome };
  }
  function rodarAnonimizacao(manual) {
    const k = cfg(); if (!k.anonimizar && !manual) return 0;
    const limite = new Date(); limite.setFullYear(limite.getFullYear() - (+k.anonimizarAnos || 5));
    const alvo = S.data.colab.filter((c) => c.status === 'desligado' && !c.anonimizado && (c.desligamento || c.demissao) && new Date(c.desligamento || c.demissao) < limite);
    alvo.forEach((c) => { excluirBiometria(c, 'anonimização'); anonimizar(c); });
    if (alvo.length) { save('colab'); audit(`Anonimizou ${alvo.length} ex-colaborador(es) após ${k.anonimizarAnos} anos do desligamento`); }
    return alvo.length;
  }
  // desligamento: compara a situação antes e depois de salvar
  const sit = new Map();
  const foto = () => (S.data && S.data.colab || []).forEach((c) => sit.set(c.id, c.status));
  const salvar = save;
  save = function (a) {
    if (a === 'colab' && S.data && S.data.colab && !(S.user && S.user.contador)) {
      const k = cfg();
      S.data.colab.forEach((c) => {
        if (c.status === 'desligado' && sit.get(c.id) && sit.get(c.id) !== 'desligado' && k.bioExcluirDesligamento) setTimeout(() => excluirBiometria(c, 'desligamento'), 0);
      });
      setTimeout(foto, 0);
    }
    return salvar.apply(this, arguments);
  };
  const t0 = setInterval(() => { if (typeof S !== 'undefined' && S.data && S.data.colab) { foto(); clearInterval(t0); setTimeout(() => { try { if (pode()) rodarAnonimizacao(false); } catch (e) { } }, 4000); } }, 400);

  NX_ABAS.push({
    id: 'lgpd', nome: 'Privacidade (LGPD)',
    render(o) {
      const k = cfg(), ed = pode();
      const lista = S.data.colab.filter((c) => c.status !== 'desligado').sort((a, b) => a.nome.localeCompare(b.nome));
      const linha = (c) => {
        const x = consent(c.id), f = (S.data.faces || []).find((z) => z.colabId === c.id);
        const st = !x ? '<span class="hint">Ainda não respondeu</span>' : x.biometria === 'aceito' ? `<span style="color:var(--ok,#15803d)">${nxIco('ok', 14)} Aceitou em ${fd(String(x.em).slice(0, 10))}</span>` : `<span style="color:var(--warn,#b45309)">Não autorizou${x.biometria === 'revogado' ? ' (retirou o aceite)' : ''} em ${fd(String(x.em).slice(0, 10))}: ponto sem rosto</span>`;
        return `<tr><td>${nxEsc(c.nome)}</td><td>${st}</td><td>${f ? 'Cadastrado' : '—'}</td><td>${f && ed ? `<button class="btn sec sm" data-nxexb="${c.id}">${nxIco('lixo', 14)} Excluir biometria</button>` : ''}</td></tr>`;
      };
      o.innerHTML = `<section class="panel"><h2>${nxIco('escudo')} Biometria facial e LGPD</h2>
        <p class="hint" style="margin-top:0">O rosto é dado sensível (LGPD, art. 11). Antes do primeiro cadastro, o Portal mostra o termo de consentimento (versão ${VERSAO_TERMO}). Quem não aceitar bate o ponto sem o reconhecimento do rosto e a marcação vai para a revisão do RH.</p>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Colaborador</th><th>Termo da biometria</th><th>Rosto</th><th></th></tr></thead><tbody>${lista.map(linha).join('') || '<tr><td colspan="4" class="hint">Nenhum colaborador ativo.</td></tr>'}</tbody></table></div></section>
        <section class="panel"><h2>${nxIco('lixo')} Exclusão e anonimização automáticas</h2>
        <p class="hint" style="margin-top:0">As duas opções vêm desligadas. Ligue só depois de alinhar com o jurídico ou o contador da empresa.</p>
        <label class="chk"><input type="checkbox" id="nx-lg-exc" ${k.bioExcluirDesligamento ? 'checked' : ''} ${ed ? '' : 'disabled'}> Apagar o cadastro do rosto quando o funcionário for desligado</label>
        <label class="chk" style="margin-top:10px"><input type="checkbox" id="nx-lg-an" ${k.anonimizar ? 'checked' : ''} ${ed ? '' : 'disabled'}> Anonimizar ex-funcionários depois de <input class="inp" type="number" min="2" max="30" id="nx-lg-anos" value="${+k.anonimizarAnos || 5}" style="width:70px;display:inline-block" ${ed ? '' : 'disabled'}> anos do desligamento</label>
        <p class="note">A anonimização troca nome, CPF, contatos, endereço, dados bancários e foto por um código e não pode ser desfeita. Folhas, holerites e o ponto antigo continuam guardados, mas sem o nome. Guarde o backup antes de ligar. Prazo comum de guarda: 5 anos (ponto e folha); FGTS e INSS podem pedir mais.</p>
        ${ed ? '<button class="btn" id="nx-lg-salvar">Salvar</button>' : ''}</section>`;
      o.querySelectorAll('[data-nxexb]').forEach((b) => b.onclick = async () => {
        const c = colabById(b.dataset.nxexb);
        if (!(await nxConfirmar(`Excluir a biometria facial de ${c.nome}? A pessoa vai precisar cadastrar o rosto de novo para usar o reconhecimento.`))) return;
        excluirBiometria(c, 'pedido do titular ou do RH'); toast('Biometria excluída.'); vConfig(o.parentElement, 'lgpd');
      });
      const bs = o.querySelector('#nx-lg-salvar');
      if (bs) bs.onclick = async () => {
        const novo = { bioExcluirDesligamento: o.querySelector('#nx-lg-exc').checked, anonimizar: o.querySelector('#nx-lg-an').checked, anonimizarAnos: Math.max(2, Math.min(30, +o.querySelector('#nx-lg-anos').value || 5)) };
        if (novo.anonimizar && !k.anonimizar && !(await nxConfirmar(`Ligar a anonimização? Quem saiu há mais de ${novo.anonimizarAnos} anos terá os dados pessoais trocados por um código, sem volta.`))) return;
        nxCfgSalvar({ lgpd: novo }); audit(`Privacidade: exclusão no desligamento ${novo.bioExcluirDesligamento ? 'ligada' : 'desligada'}, anonimização ${novo.anonimizar ? 'ligada (' + novo.anonimizarAnos + ' anos)' : 'desligada'}`);
        const n = novo.anonimizar ? rodarAnonimizacao(false) : 0;
        toast('Salvo.' + (n ? ` ${n} ex-colaborador(es) anonimizado(s).` : ''));
      };
    },
  });
  // confirmação: usa a do sistema, se existir
  function nxConfirmar(txt) { return new Promise((r) => { if (typeof confirmar === 'function') confirmar(txt, () => r(true), 'Confirmar', true); else r(window.confirm(txt)); }); }
})();
