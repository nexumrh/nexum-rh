/* Sem internet (30/12): RH, Portal do Colaborador e app de ponto abrem e funcionam sem conexão.
   - O Firebase agora vem do próprio site (vendor/firebase), guardado no celular pelo sw.js. Antes ele vinha do gstatic
     num formato que o service worker não conseguia guardar, e sem internet aparecia "Não foi possível carregar o Firebase".
   - Os dados lidos ficam guardados no aparelho (cache do Firestore). Sem internet o sistema abre com eles, e o que for
     gravado (inclusive o ponto) fica na fila do próprio Firebase e sobe sozinho quando a conexão volta.
   - Quem já entrou no aparelho continua conectado sem internet. Para entrar pela primeira vez é preciso internet.
   Carregar logo depois dos scripts do Firebase e antes do código principal. */
(function () {
  'use strict';
  var PFX = 'nexum:off:';
  var N = { semRede: false, db: null, persistencia: null };

  /* Sem internet de verdade: o aparelho diz que está desconectado, ou a última tentativa de falar com o servidor falhou. */
  N.offline = function () { return navigator.onLine === false || N.semRede; };

  /* O erro é de falta de conexão (e não de senha, permissão ou dado errado)? */
  N.rede = function (e) {
    if (!e) return false;
    var c = String(e.code || ''), m = String(e.message || e);
    if (c === 'unavailable' || c === 'deadline-exceeded' || c === 'auth/network-request-failed') return true;
    if (c === 'failed-precondition' && /offline|cache/i.test(m)) return true;
    return /client is offline|offline|network|failed to fetch|load failed|internet/i.test(m);
  };

  /* Liga o cache do Firestore no aparelho. Precisa ser chamado logo depois de firestore(), antes de qualquer leitura.
     Uma aba só (synchronizeTabs: false): o modo de várias abas falha mais no iPhone. Uma segunda aba aberta funciona só com a memória. */
  N.ativarCache = function (db) {
    if (!db) return;
    N.db = db;
    try {
      if (typeof db.enablePersistence === 'function') {
        N.persistencia = db.enablePersistence({ synchronizeTabs: false }).then(function () { return true; }).catch(function (e) {
          /* failed-precondition: o sistema já está aberto em outra aba (esta usa só a memória); unimplemented: navegador sem suporte */
          console.warn('[NEXUM] cache sem internet:', e && e.code);
          return false;
        });
      }
    } catch (e) { console.warn('[NEXUM] cache sem internet:', e); }
    /* Sem internet ao abrir: usa o que está guardado na hora, sem esperar os 10 segundos que o Firebase leva para desistir. */
    if (navigator.onLine === false) N.desligar();
  };
  N.desligar = function () { try { N.db && N.db.disableNetwork().catch(function () { }); } catch (e) { /* segue */ } };
  N.ligar = function () { try { N.db && N.db.enableNetwork().catch(function () { }); } catch (e) { /* segue */ } };
  window.addEventListener('offline', function () { N.desligar(); });
  window.addEventListener('online', function () { N.semRede = false; N.ligar(); });

  /* Último acesso bom guardado no aparelho, para entrar sem internet mesmo se o cache do Firestore não tiver tudo. */
  N.guardar = function (k, v) {
    try { localStorage.setItem(PFX + k, JSON.stringify(Object.assign({ em: new Date().toISOString() }, v))); } catch (e) { /* sem espaço: segue sem */ }
  };
  N.ler = function (k) { try { return JSON.parse(localStorage.getItem(PFX + k) || 'null'); } catch (e) { return null; } };
  N.apagar = function (k) { try { localStorage.removeItem(PFX + k); } catch (e) { /* segue */ } };
  N.apagarTudo = function (p) {
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(PFX + (p || '')) === 0) localStorage.removeItem(k); }); } catch (e) { /* segue */ }
  };

  /* O banco do aparelho quebrou? Acontece no iPhone quando o sistema fecha o armazenamento do navegador com a página
     em segundo plano: o Firebase passa a responder "client has already been terminated" em toda leitura e gravação.
     Nesse caso recarrega a página uma vez (no máximo a cada 30 s), que reabre o banco; nada guardado se perde. */
  N.quebrado = function (e) {
    var m = String((e && (e.message || e.reason)) || e || '');
    return /client has already been terminated|Indexed ?Database server lost|IndexedDB.*(closed|failed)|INTERNAL ASSERTION FAILED/i.test(m);
  };
  N.recuperar = function () {
    try {
      var k = 'nexum:off:recarregou', t = Number(sessionStorage.getItem(k)) || 0;
      if (Date.now() - t < 30000) return false;
      sessionStorage.setItem(k, String(Date.now()));
    } catch (e) { /* segue */ }
    setTimeout(function () { location.reload(); }, 1500);
    return true;
  };
  window.addEventListener('unhandledrejection', function (ev) { if (N.quebrado(ev && ev.reason)) N.recuperar(); });
  window.addEventListener('error', function (ev) { if (N.quebrado(ev && (ev.error || ev.message))) N.recuperar(); });
  /* Confere de tempos em tempos e ao voltar para a tela se o banco foi encerrado (o Firebase encerra sozinho, por
     exemplo, quando o armazenamento do aparelho é apagado ou trocado por outra aba). Se foi, recarrega. */
  function conferir() { try { var d = N.db && N.db._delegate; if (d && d._terminated === true) N.recuperar(); } catch (e) { /* segue */ } }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) conferir(); });
  setInterval(conferir, 30000);
  N.MSG_QUEBRADO = 'O sistema perdeu a ligação com o banco deste aparelho e vai recarregar sozinho. Depois é só tentar de novo.';

  /* Mensagem para quem tenta entrar pela primeira vez sem internet. */
  N.MSG_PRIMEIRA = 'Sem internet. Para entrar pela primeira vez neste aparelho é preciso estar conectado. Depois disso, quem já entrou continua com acesso sem internet.';

  window.NXOFF = N;
})();
