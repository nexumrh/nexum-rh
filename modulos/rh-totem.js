/* Celular de ponto (15/12): o totem saiu de dentro do RH, porque abria o sistema inteiro e travava o computador.
   O ponto da loja agora é o app separado NEXUM Ponto (ponto.html), instalado pelo link no celular ou tablet da
   empresa: rosto com prova de vida ou carteirinha digital, só dentro da loja.
   Aqui ficam o link para instalar (com QR para abrir direto no celular) e a senha de saída do app.
   O endereço antigo totem.html (e index.html?totem=1) passa a abrir o app novo. */
(function () {
  'use strict';
  const APP = 'https://rh.nexumdp.com.br/ponto.html';
  const cfg = () => (typeof nxCfg === 'function' ? nxCfg() : {});

  // Aparelho que era "tablet de ponto" no RH ou link antigo: vai para o app novo.
  try {
    const antigo = localStorage.getItem('nx_totem_tablet') === '1';
    if (antigo) localStorage.removeItem('nx_totem_tablet');
    if (antigo || /[?&]totem=1\b/.test(location.search)) { location.replace('ponto.html'); return; }
  } catch (x) { /* segue */ }

  async function hash(pin) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nx-totem:' + pin));
    return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  const qr = () => { try { return typeof pixQR === 'function' ? pixQR(APP, 4) : ''; } catch (x) { return ''; } };

  function appPonto() {
    if (typeof modal !== 'function') { window.open(APP, '_blank', 'noopener'); return; }
    const tem = !!cfg().totemPin;
    const podeSenha = typeof can === 'function' && can('admin', 'rh', 'gestor') && typeof podeEditar === 'function' && podeEditar();
    const lojas = ((typeof S !== 'undefined' && S.data && S.data.config && S.data.config.lojas) || []);
    const semMapa = lojas.filter((l) => !(+l.lat && +l.lng)).map((l) => l.nome);
    modal('Celular de ponto', `<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start">
<div style="flex:1;min-width:240px">
<p style="margin-top:0">O ponto da loja é batido no app <b>NEXUM Ponto</b>, separado do RH. No celular ou tablet da empresa:</p>
<ol style="margin:0 0 10px;padding-left:20px;line-height:1.6">
<li>Abra o link abaixo (ou aponte a câmera para o QR).</li>
<li>Toque em <b>Instalar</b> (no iPhone: Compartilhar &gt; Adicionar à Tela de Início).</li>
<li>Entre uma vez com um login do perfil <b>Só ponto</b> e escolha a loja. Crie esse login em Configurações &gt; Usuários, perfil "Só ponto (celular da loja)": ele só bate o ponto e não abre o RH nem vê folha e holerites.</li>
<li>Permita a câmera e a localização.</li>
</ol>
<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input class="inp" id="ap-url" value="${APP}" readonly aria-label="Link do app de ponto" style="flex:1;min-width:200px"><button class="btn sm" id="ap-cp">Copiar link</button><a class="btn sec sm" href="${APP}" target="_blank" rel="noopener">Abrir</a><a class="btn sec sm" href="https://wa.me/?text=${encodeURIComponent('App de ponto da loja (NEXUM Ponto): ' + APP)}" target="_blank" rel="noopener">WhatsApp</a></div>
<p class="hint" style="margin:10px 0 0">O funcionário bate pelo rosto ou mostrando a carteirinha digital do Portal. Fora do raio da loja, o ponto não é aceito.${semMapa.length ? ` <b>Sem localização marcada:</b> ${semMapa.map((n) => String(n).replace(/[<>&"]/g, '')).join(', ')}. Marque em Configurações &gt; Lojas.` : ''}</p>
</div>
${qr() ? `<div style="width:170px;flex:none;text-align:center"><div style="border:1px solid var(--line,#E2E1EC);border-radius:14px;padding:8px;background:#fff">${qr()}</div><div class="hint" style="font-size:12px;margin-top:6px">Aponte a câmera do celular da loja</div></div>` : ''}
</div>
${podeSenha ? `<hr style="border:0;border-top:1px solid var(--line,#E2E1EC);margin:16px 0">
<label class="hint" for="tb-pin">${tem ? 'Trocar a senha de saída do app' : 'Senha de saída do app (4 a 8 números)'}</label>
<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input class="inp" id="tb-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" style="font-size:20px;letter-spacing:6px;max-width:200px"><button class="btn sm" id="tb-ok">Salvar a senha</button>${tem ? '<button class="btn ghost sm" id="tb-tira">Tirar a senha</button>' : ''}</div>
<p class="hint" style="margin:6px 0 0">${tem ? 'Já existe uma senha de saída.' : 'Sem senha, qualquer pessoa pode trocar a loja ou sair do app no aparelho.'}</p>` : ''}`, {
      size: 'lg',
      foot: `${typeof abrirLeitor66 === 'function' ? '<button class="btn ghost" id="ap-bip">Leitor USB de bipagem</button>' : ''}${typeof imprimirCrachas66 === 'function' && typeof can === 'function' && can('admin', 'rh') ? '<button class="btn ghost" id="ap-cr">Imprimir crachás</button>' : ''}<button class="btn sec" data-close>Fechar</button>`,
      onMount: (m) => {
        const bip = document.getElementById('ap-bip'); if (bip) bip.onclick = () => { closeModal(); abrirLeitor66('rh'); };
        const cr = document.getElementById('ap-cr'); if (cr) cr.onclick = () => { closeModal(); imprimirCrachas66(); };
        m.querySelector('#ap-cp').onclick = async () => {
          try { await navigator.clipboard.writeText(APP); toast('Link copiado.'); } catch (x) { const i = m.querySelector('#ap-url'); i.select(); toast(APP); }
        };
        const ok = m.querySelector('#tb-ok');
        if (ok) ok.onclick = async () => {
          const v = m.querySelector('#tb-pin').value.replace(/\D/g, '');
          if (v.length < 4 || v.length > 8) return toast('A senha precisa ter de 4 a 8 números.', true);
          nxCfgSalvar({ totemPin: await hash(v) });
          if (typeof audit === 'function') audit('Senha de saída do app de ponto salva');
          closeModal(); toast('Senha de saída salva.');
        };
        const tira = m.querySelector('#tb-tira');
        if (tira) tira.onclick = () => { nxCfgSalvar({ totemPin: '' }); if (typeof audit === 'function') audit('Senha de saída do app de ponto retirada'); closeModal(); toast('Senha de saída retirada.'); };
      },
    });
  }

  window.nxAppPonto = appPonto;
  window.nxTotemTablet = { ligado: () => false, ligar: () => {}, hash };
})();
