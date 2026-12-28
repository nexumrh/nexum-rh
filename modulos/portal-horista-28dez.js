/* Portal do Colaborador · Holerite do horista (28/12/2026)
   No holerite do Portal, quem ganha por hora via só "Salário 30 d" com o total. Agora aparece igual ao RH:
   horas normais, repouso semanal remunerado (um sexto das horas da semana, Portaria MTE 2.041/2026, art. 11)
   e feriados, cada um na sua linha. O total não muda (os valores vêm do holerite publicado pelo RH).
   Voltar: tirar a linha <script src="modulos/portal-horista-28dez.js"> do nexum_portal.html. */
(function () {
  'use strict';
  if (typeof linhasHolerite !== 'function') return;
  const n = (v) => (typeof num === 'function' ? num(v) : +v || 0);
  const r = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
  const hh = (m) => { m = Math.max(0, Math.round(m || 0)); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
  const orig = linhasHolerite;
  linhasHolerite = function (a) {
    const l = orig.apply(this, arguments);
    try {
      const p = (a && a.ponto) || {}, h = p.horista;
      if (!h || !(n(p.dsrH) || n(p.ferH))) return l;
      const i = l.findIndex((x) => x[0] === '101'); if (i < 0) return l;
      const extra = [];
      if (n(p.dsrH)) extra.push(['105', 'Repouso semanal remunerado (horista)', hh(h.dsrMin), n(p.dsrH), 0]);
      if (n(p.ferH)) extra.push(['106', 'Feriados remunerados (horista)', hh(h.ferMin), n(p.ferH), 0]);
      l[i] = ['101', 'Horas normais', hh(h.normMin), r(l[i][3] - n(p.dsrH) - n(p.ferH)), 0];
      l.splice(i + 1, 0, ...extra);
    } catch (e) { /* mantém o holerite como estava */ }
    return l;
  };
})();
