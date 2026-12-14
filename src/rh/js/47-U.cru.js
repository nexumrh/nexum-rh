/* Manutenção ligada pelo dono no Nexum Pay (plataforma/publico.manutencao): cobre a tela até desligar */
(function () {
  var U = 'https://firestore.googleapis.com/v1/projects/nexum-30044/databases/(default)/documents/plataforma/publico?key=AIzaSyDdcLJdO2qnmiGsR1EsKFu-uJfs4FRNvA4';
  function t(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ver() {
    fetch(U, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var f = j && j.fields && j.fields.manutencao && j.fields.manutencao.mapValue && j.fields.manutencao.mapValue.fields, el = document.getElementById('nxManut');
      var ativo = f && f.ativo && f.ativo.booleanValue === true;
      if (!ativo) { if (el) el.remove(); return; }
      var msg = (f.mensagem && f.mensagem.stringValue) || 'Estamos melhorando o sistema. Volte em instantes.', prev = f.previsao && f.previsao.stringValue;
      if (!el) { el = document.createElement('div'); el.id = 'nxManut'; el.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(5,14,38,.96);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Inter,system-ui,sans-serif'; document.body.appendChild(el); }
      el.innerHTML = '<div style="background:#fff;color:#0F172A;border-radius:20px;max-width:440px;width:100%;padding:32px;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.5)"><div style="width:64px;height:64px;border-radius:18px;background:#FEF3C7;color:#B45309;display:flex;align-items:center;justify-content:center;margin:0 auto 14px"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/></svg></div>'
        + '<h2 style="margin:0 0 8px;font-size:22px">NEXUM RH em manutenção</h2><p style="color:#64748B;margin:0 0 12px">' + t(msg) + '</p>' + (prev ? '<p style="margin:0 0 14px"><b>Previsão de volta: ' + t(prev) + '</b></p>' : '') + '<p style="color:#64748B;font-size:13px;margin:0">A tela libera sozinha quando a manutenção terminar.</p></div>';
    }).catch(__e=>{self.__eng&&__eng(__e)});
  }
  ver(); setInterval(ver, 60000);
})();
