/* Cadastro feito pela Thaís (assistente do site de vendas).
   O site abre https://rh.nexumdp.com.br/?emp=...&nome=...&email=...&tel=...&cnpj=...&plano=...#criar
   e este módulo preenche a tela "Crie sua conta" com o que a pessoa já disse à Thaís.
   A senha e o aceite dos termos ficam sempre com a própria pessoa.
   Para desligar: tirar a linha deste arquivo no index.html. */
(function () {
  'use strict';
  var q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
  var CAMPOS = { 'c-emp': 'emp', 'c-cnpj': 'cnpj', 'c-tel': 'tel', 'c-nome': 'nome', 'c-email': 'email' };
  var dados = {}, tem = false;
  Object.keys(CAMPOS).forEach(function (id) { var v = (q.get(CAMPOS[id]) || '').trim().slice(0, 160); if (v) { dados[id] = v; tem = true; } });
  var plano = (q.get('plano') || '').trim();
  if (!tem && !plano) return;
  var feito = false;
  function avisar(form) {
    if (form.querySelector('.thais-av')) return;
    var d = document.createElement('div');
    d.className = 'thais-av'; d.setAttribute('role', 'status');
    d.style.cssText = 'display:flex;gap:10px;align-items:flex-start;background:rgba(26,92,255,.12);border:1px solid rgba(120,160,255,.45);border-radius:12px;padding:10px 12px;margin:0 0 14px;font-size:14px;line-height:1.45';
    d.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;margin-top:2px"><path d="M20 6 9 17l-5-5"/></svg><span>A Thaís já preencheu os dados que você passou no site. Confira, crie a sua senha e aceite os termos para começar o teste grátis.</span>';
    form.insertBefore(d, form.firstChild);
  }
  function preencher() {
    if (feito || location.hash !== '#criar') return;
    var emp = document.getElementById('c-emp'); if (!emp) return;
    feito = true;
    Object.keys(dados).forEach(function (id) {
      var el = document.getElementById(id); if (!el || el.value) return;
      el.value = dados[id];
      try { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) { }
    });
    var sel = document.getElementById('c-plano');
    if (sel && plano && [].some.call(sel.options, function (o) { return o.value === plano; })) { sel.value = plano; try { sel.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) { } }
    var form = emp.closest('form') || emp.parentNode.parentNode; if (form) avisar(form);
    var s = document.getElementById('c-senha'); if (s) setTimeout(function () { try { s.focus(); } catch (e) { } }, 80);
  }
  var obs = window.MutationObserver ? new MutationObserver(function () { preencher(); if (feito) obs.disconnect(); }) : null;
  function iniciar() { preencher(); if (!feito && obs) obs.observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  setTimeout(function () { if (obs) obs.disconnect(); }, 60000);
})();
