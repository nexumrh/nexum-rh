/* Portal do Colaborador: modo leitura fácil e textos que faltavam em espanhol.
   Não mexe na biometria nem no ponto: só acrescenta traduções e uma classe de estilo. */
(function () {
  'use strict';
  var LF = 'nexum:leituraFacil';
  function lfLigado() { try { return localStorage.getItem(LF) === '1'; } catch (e) { return false; } }
  function lfAplicar() { document.documentElement.classList.toggle('lf', lfLigado()); }

  // ---------- estilo do modo leitura fácil ----------
  var css = [
    'html.lf #view,html.lf .modal-b{font-size:18px;line-height:1.7}',
    'html.lf #view .hint,html.lf .modal-b .hint{font-size:16px;color:var(--txt)}',
    'html.lf #view h2{font-size:22px}html.lf #view h3{font-size:19px}',
    'html.lf #view .btn,html.lf .modal .btn{min-height:52px;font-size:17px;padding:12px 20px}',
    'html.lf #view .btn.sm{min-height:46px;font-size:16px}',
    'html.lf #view .inp,html.lf .modal .inp,html.lf .modal select,html.lf .modal textarea{font-size:18px;min-height:50px}',
    'html.lf #view .pill{font-size:15px;padding:4px 12px}',
    'html.lf #view .list li{padding-top:12px;padding-bottom:12px}',
    'html.lf #view .panel{padding:20px}',
    'html.lf .bnav button,html.lf .side .nav button{font-size:16px}',
    'html.lf #view *,html.lf .modal *{letter-spacing:normal!important;text-transform:none!important}',
    'html.lf *{animation-duration:0s!important;transition-duration:0s!important}',
    'html.lf #view a{text-decoration:underline}',
    'html.lf #view [style*="font-size:1"],html.lf .modal-b [style*="font-size:1"]{font-size:inherit!important}',
    '#lf-p .lf-sw{display:flex;gap:12px;align-items:center;cursor:pointer;font-weight:600}',
    '#lf-p .lf-sw input{width:22px;height:22px;flex:none}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'lf-css'; st.textContent = css; document.head.appendChild(st);
  lfAplicar();

  var ICO_LER = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>';
  function painelLeitura(alvo) {
    if (!alvo || document.getElementById('lf-p')) return;
    var s = document.createElement('section');
    s.className = 'panel'; s.id = 'lf-p';
    s.innerHTML = '<h2 style="margin:0 0 4px;display:flex;gap:8px;align-items:center">' + ICO_LER + 'Leitura fácil</h2>' +
      '<p class="hint" style="margin:0 0 10px">Letras maiores, mais espaço entre as linhas, botões maiores e mais contraste. Vale só neste aparelho.</p>' +
      '<label class="lf-sw"><input type="checkbox" id="lf-ck"' + (lfLigado() ? ' checked' : '') + '> Ligar a leitura fácil</label>';
    alvo.after(s);
    s.querySelector('#lf-ck').onchange = function (e) {
      try { localStorage.setItem(LF, e.target.checked ? '1' : '0'); } catch (x) { if (self.__eng) __eng(x); }
      lfAplicar();
      if (e.target.checked) { lfLetras(document.getElementById('view')); } else { lfDesfazer(); }
      if (typeof toast === 'function') toast(e.target.checked ? 'Leitura fácil ligada.' : 'Leitura fácil desligada.');
    };
  }
  // Letras pequenas (menos de 16px) sobem para 16px no modo leitura fácil.
  // Fica fora de câmera, vídeo, gráficos e dos números pequenos de contagem.
  var PULA_LF = 'video,canvas,svg,.cam-meio,.cam-base,.cam-oval,.vids,.bnav,.pf36-n,[class*="badge"],[data-lf-pula]';
  var visto = new WeakSet();
  function lfLetras(raiz) {
    if (!lfLigado() || !raiz) return;
    var els = raiz.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (visto.has(e)) continue; visto.add(e);
      if (e.closest(PULA_LF)) continue;
      if (e.querySelector && e.querySelector('video,canvas')) continue;
      var temTexto = false;
      for (var j = 0; j < e.childNodes.length; j++) { var n = e.childNodes[j]; if (n.nodeType === 3 && n.nodeValue.trim()) { temTexto = true; break; } }
      if (!temTexto) continue;
      if (parseFloat(getComputedStyle(e).fontSize) < 16) { e.style.setProperty('font-size', '16px', 'important'); e.setAttribute('data-lf', '1'); }
    }
  }
  function lfDesfazer() {
    var els = document.querySelectorAll('[data-lf]');
    for (var i = 0; i < els.length; i++) { els[i].style.removeProperty('font-size'); els[i].removeAttribute('data-lf'); }
    visto = new WeakSet();
  }
  // O painel aparece em Meu perfil, logo depois de Idioma (ou de Aparência).
  var pend = false;
  new MutationObserver(function () {
    if (pend) return; pend = true;
    requestAnimationFrame(function () {
      pend = false;
      if (lfLigado()) { lfLetras(document.getElementById('view')); var mb = document.querySelector('#modal-root .modal-b'); if (mb) lfLetras(mb); }
      if (document.getElementById('lf-p')) return;
      var v = document.getElementById('view'); if (!v) return;
      var alvo = v.querySelector('#pi-p') || v.querySelector('#tm36');
      if (alvo) painelLeitura(alvo);
    });
  }).observe(document.documentElement, { childList: true, subtree: true });

  // ---------- espanhol: textos que ainda apareciam em português ----------
  if (typeof I18N_ES === 'undefined') return;
  var D = {
    'Leitura fácil': 'Lectura fácil',
    'Letras maiores, mais espaço entre as linhas, botões maiores e mais contraste. Vale só neste aparelho.': 'Letras más grandes, más espacio entre líneas, botones más grandes y más contraste. Solo en este dispositivo.',
    'Ligar a leitura fácil': 'Activar la lectura fácil',
    'Leitura fácil ligada.': 'Lectura fácil activada.',
    'Leitura fácil desligada.': 'Lectura fácil desactivada.',
    'Para fazer': 'Pendientes',
    'Assine seu espelho de ponto': 'Firma tu resumen de marcaciones',
    'Vale disponível neste mês': 'Adelanto disponible este mes',
    'O valor pedido é descontado no seu próximo salário.': 'El monto pedido se descuenta de tu próximo sueldo.',
    'Pedir vale': 'Pedir adelanto',
    'Limite usado': 'Límite usado',
    'Selo conquistado: a semana passada foi 100% no horário.': 'Sello conseguido: la semana pasada fue 100 % puntual.',
    'Tudo no horário até agora. Continue assim para ganhar o selo!': 'Todo puntual hasta ahora. ¡Sigue así para ganar el sello!',
    'Chegar até 5 minutos depois do horário ainda conta como no horário.': 'Llegar hasta 5 minutos después del horario todavía cuenta como puntual.',
    'Espelho de ponto para assinar': 'Resumen de marcaciones para firmar',
    'Pagamento do salário (até o 5º dia útil)': 'Pago del sueldo (hasta el 5.º día hábil)',
    'A data pode mudar conforme feriados e a política da empresa.': 'La fecha puede cambiar según los feriados y la política de la empresa.',
    'Prazo para tirar as férias': 'Plazo para tomar las vacaciones',
    'Parabéns pela caminhada com a gente!': '¡Felicitaciones por el camino recorrido con nosotros!',
    'Termo de uso do Portal e dos seus dados': 'Términos de uso del Portal y de tus datos',
    'Este é o Portal do Colaborador de': 'Este es el Portal del Colaborador de',
    ', feito com o sistema NEXUM. Antes de continuar, leia como ele funciona e como seus dados são usados.': ', hecho con el sistema NEXUM. Antes de continuar, lee cómo funciona y cómo se usan tus datos.',
    '1. Para que serve.': '1. Para qué sirve.',
    'Bater o ponto, ver holerites, férias, banco de horas e documentos, assinar documentos e falar com o RH.': 'Marcar la asistencia, ver recibos de sueldo, vacaciones, banco de horas y documentos, firmar documentos y hablar con RR. HH.',
    '2. Seus dados.': '2. Tus datos.',
    'A empresa usa seus dados pessoais (nome, CPF, contato, dados do contrato e do ponto) para cumprir o contrato de trabalho e as obrigações da lei, como pede a LGPD (Lei 13.709/2018, art. 7º, II e V).': 'La empresa usa tus datos personales (nombre, CPF, contacto, datos del contrato y de las marcaciones) para cumplir el contrato de trabajo y las obligaciones legales, como exige la LGPD (Ley 13.709/2018, art. 7, II y V).',
    '3. Foto e localização no ponto.': '3. Foto y ubicación en la marcación.',
    'Se a empresa usa o ponto pelo rosto, a foto na hora da batida serve só para confirmar que é você. A localização serve para conferir que a batida foi feita no local de trabalho, e é registrada só no momento da batida.': 'Si la empresa usa la marcación por rostro, la foto en el momento de marcar sirve solo para confirmar que eres tú. La ubicación sirve para comprobar que marcaste en el lugar de trabajo y se registra solo en el momento de marcar.',
    '4. Assinatura pelo celular.': '4. Firma desde el celular.',
    'Quando você aceita um documento, holerite ou espelho de ponto, ficam registrados a data, a hora e o aparelho. Isso vale como sua assinatura.': 'Cuando aceptas un documento, recibo de sueldo o resumen de marcaciones, quedan registrados la fecha, la hora y el dispositivo. Eso vale como tu firma.',
    '5. Senha.': '5. Contraseña.',
    'A senha é pessoal. Não passe para ninguém; se alguém souber, troque em Meu perfil.': 'La contraseña es personal. No se la des a nadie; si alguien la sabe, cámbiala en Mi perfil.',
    '6. Seus direitos.': '6. Tus derechos.',
    'Você pode ver, baixar e pedir correção dos seus dados a qualquer momento em Meu perfil → Seus dados (LGPD).': 'Puedes ver, descargar y pedir la corrección de tus datos en cualquier momento en Mi perfil → Tus datos (LGPD).',
    'Li e aceito o termo de uso do Portal e o tratamento dos meus dados.': 'Leí y acepto los términos de uso del Portal y el tratamiento de mis datos.',
    'Aceitar e continuar': 'Aceptar y continuar',
    'Deixe o portal aberto alguns segundos com internet. Isso só acontece uma vez.': 'Deja el portal abierto unos segundos con internet. Esto ocurre una sola vez.',
    'Escala na agenda do celular': 'Horario en la agenda del celular',
    'Trabalho, folgas e férias no Google Agenda ou no iPhone.': 'Trabajo, francos y vacaciones en Google Calendar o en el iPhone.',
    'Colocar': 'Agregar',
    'Mural de trocas': 'Mural de cambios',
    'Precisa de um dia? Anuncie aqui e os colegas da loja se oferecem para trocar.': '¿Necesitas un día? Publícalo aquí y los compañeros de la tienda se ofrecen para cambiar.',
    'Nenhum pedido de troca aberto na sua loja.': 'No hay pedidos de cambio abiertos en tu tienda.',
    'folga, feriado ou férias': 'franco, feriado o vacaciones',
    'Meus descontos': 'Mis descuentos',
    'O que é descontado no seu holerite além do INSS e do IRRF. Se algo estiver errado, fale com o RH pelo chat.': 'Lo que se descuenta en tu recibo de sueldo además del INSS y del IRRF. Si algo está mal, habla con RR. HH. por el chat.',
    'Compras na empresa': 'Compras en la empresa',
    'Diferenças de caixa': 'Diferencias de caja',
    'Reembolso de despesas': 'Reembolso de gastos',
    'Pagou algo pela empresa? Mande a foto do recibo.': '¿Pagaste algo por la empresa? Envía la foto del recibo.',
    'Pedir reembolso': 'Pedir reembolso',
    'Nenhum parceiro ainda': 'Todavía no hay socios',
    'Quando a empresa fechar parcerias com descontos, elas aparecem aqui.': 'Cuando la empresa cierre acuerdos con descuentos, aparecerán aquí.',
    'Mostre esta tela para se identificar na loja e nos parceiros do clube de descontos. A data e a hora mudam sempre que você abre, o que dificulta usar um print.': 'Muestra esta pantalla para identificarte en la tienda y con los socios del club de descuentos. La fecha y la hora cambian cada vez que la abres, lo que dificulta usar una captura.',
    'Para bater o ponto pela carteirinha no leitor da loja, peça ao RH para ativar o seu código.': 'Para marcar con la credencial en el lector de la tienda, pide a RR. HH. que active tu código.',
    'Aparência': 'Apariencia',
    'O modo escuro descansa a vista à noite e gasta menos bateria.': 'El modo oscuro descansa la vista de noche y gasta menos batería.',
    'Automático': 'Automático', 'Claro': 'Claro', 'Escuro': 'Oscuro',
    'Contato de emergência': 'Contacto de emergencia',
    'Cadastre quem a empresa deve chamar numa emergência. Só o RH vê.': 'Registra a quién debe llamar la empresa en una emergencia. Solo RR. HH. lo ve.',
    'Quem a empresa deve chamar se acontecer alguma coisa com você no trabalho. Só o RH vê.': 'A quién debe llamar la empresa si te pasa algo en el trabajo. Solo RR. HH. lo ve.',
    'Não cadastrado': 'No registrado',
    'Não cadastrada': 'No registrada',
    'Na primeira batida, este celular será cadastrado como o seu aparelho de ponto.': 'En la primera marcación, este celular quedará registrado como tu dispositivo de marcación.',
    'O cadastro é feito ao vivo: a tela pede movimentos sorteados (virar o rosto, abrir a boca ou piscar) para provar que é você. O reconhecimento roda no seu celular e guardamos só um código numérico do rosto e uma foto pequena, usados apenas para confirmar o ponto.': 'El registro se hace en vivo: la pantalla pide movimientos al azar (girar la cara, abrir la boca o parpadear) para comprobar que eres tú. El reconocimiento funciona en tu celular y guardamos solo un código numérico del rostro y una foto pequeña, usados únicamente para confirmar la marcación.',
    'Uso do seu rosto': 'Uso de tu rostro',
    'Uso do seu rosto no ponto': 'Uso de tu rostro en la marcación',
    'Você ainda não respondeu ao termo do uso do rosto. Ele aparece antes do cadastro do rosto.': 'Todavía no respondiste el término de uso del rostro. Aparece antes del registro del rostro.',
    'Nenhum dependente informado para o IR.': 'Ningún dependiente informado para el impuesto a la renta.',
    'Endereço': 'Dirección', 'Cidade': 'Ciudad', 'Banco/PIX': 'Banco/PIX',
    'Confraternização Universal': 'Año Nuevo', 'Tiradentes': 'Tiradentes', 'Dia do Trabalho': 'Día del Trabajo',
    'Independência do Brasil': 'Independencia de Brasil', 'Nossa Senhora Aparecida': 'Nuestra Señora Aparecida',
    'Finados': 'Día de los Difuntos', 'Proclamação da República': 'Proclamación de la República',
    'Dia da Consciência Negra': 'Día de la Conciencia Negra', 'Natal': 'Navidad', 'Sexta-feira Santa': 'Viernes Santo'
  };
  for (var k in D) if (!(k in I18N_ES.d)) I18N_ES.d[k] = D[k];
  var P = [
    ['^(\\d+) dias disponíveis\\. Combine com o RH\\.$', '$1 días disponibles. Coordínalo con RR. HH.'],
    ['^(\\d+) anos? de empresa$', '$1 años en la empresa'],
    ['^(\\d+) semanas seguidas 100% no horário\\. Que sequência!$', '$1 semanas seguidas 100 % puntual. ¡Qué racha!'],
    ['^(\\d+) dependentes?(?:\\(s\\))? para o IR no cadastro\\.$', '$1 dependiente(s) para el impuesto a la renta en el registro.'],
    ['^Dias para justificar \\((\\d+)\\)$', 'Días para justificar ($1)'],
    ['\\bConfraternização Universal\\b', 'Año Nuevo'],
    ['\\bSeu celular de ponto é: ', 'Tu celular de marcación es: '],
    ['\\. Para usar este aparelho, o RH precisa aprovar\\.', '. Para usar este dispositivo, RR. HH. debe aprobarlo.'],
    ['\\bfaltan: (.*)\\bEndereço\\b', 'faltan: $1Dirección'],
    ['\\bCidade\\b(?=[,.])', 'Ciudad']
  ];
  if (typeof I18N_RX !== 'undefined' && I18N_RX.push) P.forEach(function (p) { I18N_RX.push([new RegExp(p[0]), p[1]]); });
  if (typeof idiomaPortal === 'function' && idiomaPortal() === 'es' && typeof traduzirTela === 'function') {
    try { traduzirTela(document.body); } catch (e) { if (self.__eng) __eng(e); }
  }
})();
