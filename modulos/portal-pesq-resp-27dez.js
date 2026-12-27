/* NEXUM Portal: respostas das pesquisas (clima, eNPS, termômetro) fora da pesquisa — 27/12/2026
   Antes a resposta ficava dentro do documento da pesquisa (pesq), que todo funcionário lê.
   Com as regras COLAR-TUDO-27-dez-v18 (regrasVersao 2026-12-27b), o botão "Enviar respostas" grava a resposta
   em pesqResp (sem nome, só o RH lê) e só marca o funcionário em "responderam", num envio só.
   Sem as regras v18, o botão continua como antes. A NR-1 não muda (já usava psiResp).
   Voltar: tirar a linha <script> deste arquivo do nexum_portal.html. */
(function () {
  'use strict';
  if (window.__pesqResp27 || typeof vPesq !== 'function') return; window.__pesqResp27 = 1;
  let regrasP = null;
  const regrasOk = () => regrasP || (regrasP = (typeof FB_ON !== 'undefined' && FB_ON && window.FB && FB.db)
    ? FB.db.doc('regrasVersao/2026-12-27b').get().then(() => true, () => { regrasP = null; return false; })
    : Promise.resolve(false));
  setTimeout(() => { try { regrasOk(); } catch (e) { } }, 3000);

  const oP = vPesq;
  vPesq = function (v) {
    const r = oP.apply(this, arguments);
    try { religar(v); } catch (e) { console.warn('[pesqResp]', e); }
    return r;
  };

  function religar(v) {
    if (!v) return;
    v.querySelectorAll('[data-env]').forEach(bt => {
      if (bt.dataset.pr27) return;
      bt.dataset.pr27 = '1';
      const antigo = bt.onclick;
      bt.onclick = async ev => {
        if (!(await regrasOk())) return antigo && antigo.call(bt, ev);
        const id = bt.dataset.env, sec = v.querySelector(`[data-p="${id}"]`);
        const pq = (G('pesq') || []).find(x => x.id === id);
        if (!sec || !pq) return antigo && antigo.call(bt, ev);
        const notas = (pq.perguntas || []).map((_, i) => { const o = sec.querySelector(`input[name="q${i}"]:checked`); return o ? +o.value : null; });
        if (notas.includes(null)) return toast('Responda todas as perguntas.', !0);
        const cEl = sec.querySelector(`#pq-c-${id}`), comentario = ((cEl && cEl.value) || '').trim().slice(0, 1500);
        const rid = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2, 8);
        const doc = { id: rid, pesq: id, notas, comentario };
        if (pq.tipo === 'enps' && P.c && typeof P.c.loja === 'string' && P.c.loja) doc.loja = P.c.loja.slice(0, 80);
        bt.disabled = !0; const txt = bt.textContent; bt.textContent = 'Enviando…';
        try {
          const b = FB.db.batch();
          b.set(FB.col('pesqResp').doc(rid), doc);
          b.update(FB.col('pesq').doc(id), { responderam: firebase.firestore.FieldValue.arrayUnion(me()) });
          await Promise.race([b.commit(), new Promise((_, r) => setTimeout(() => r(new Error('tempo')), 20000))]);
          try { const it = (FB.cache.pesq || []).find(x => x.id === id); if (it) it.responderam = [...(it.responderam || []).filter(x => x !== me()), me()]; } catch (e) { }
          toast('Obrigado! Respostas enviadas sem o seu nome.');
          vPesq(v);
          try { badges(); } catch (e) { }
        } catch (e) {
          bt.disabled = !1; bt.textContent = txt;
          toast(e && e.message === 'tempo' ? 'Sem internet no momento. Tente de novo quando a conexão voltar.'
            : e && e.code === 'permission-denied' ? 'Não foi possível enviar: a pesquisa pode ter sido encerrada ou você já respondeu.'
              : 'Não foi possível enviar. Verifique a internet e tente de novo.', !0);
        }
      };
    });
  }
})();
