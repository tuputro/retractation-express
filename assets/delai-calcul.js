/* delai-calcul.js — calcul des délais de rétractation (articles L. 221-18 à L. 221-24 du code de la consommation) */
(function (root) {
  'use strict';
  const J = root.DELAI = {}, jour = 864e5;
  const d = s => { const [a, m, j] = String(s).split('-').map(Number); return new Date(Date.UTC(a, m - 1, j)); };
  const iso = x => x.toISOString().slice(0, 10), plus = (x, n) => new Date(+x + n * jour);
  const paques = a => { const g = a % 19, c = a / 100 | 0, h = (c - (c / 4 | 0) - ((8 * c + 13) / 25 | 0) + 19 * g + 15) % 30, i = h - (h / 28 | 0) * (1 - (29 / (h + 1) | 0) * ((21 - g) / 11 | 0)), j = (a + (a / 4 | 0) + i + 2 - c + (c / 4 | 0)) % 7, l = i - j, m = 3 + ((l + 40) / 44 | 0); return new Date(Date.UTC(a, m - 1, l + 28 - 31 * (m / 4 | 0))); };
  J.feries = a => { const p = paques(a), f = (m, j, n) => [iso(new Date(Date.UTC(a, m - 1, j))), n], g = (n, t) => [iso(plus(p, n)), t]; return Object.fromEntries([f(1, 1, 'jour de l’An'), g(1, 'lundi de Pâques'), f(5, 1, 'fête du Travail'), f(5, 8, 'victoire de 1945'), g(39, 'Ascension'), g(50, 'lundi de Pentecôte'), f(7, 14, 'fête nationale'), f(8, 15, 'Assomption'), f(11, 1, 'Toussaint'), f(11, 11, 'armistice de 1918'), f(12, 25, 'Noël')]); };
  const chome = x => { const w = x.getUTCDay(); return w === 6 ? 'samedi' : w === 0 ? 'dimanche' : J.feries(x.getUTCFullYear())[iso(x)] || ''; };
  /* fin du délai : le jour de départ ne compte pas ; report au premier jour ouvrable si samedi, dimanche ou férié */
  J.fin = (depart, n = 14) => { let x = plus(d(depart), n); const theorique = iso(x), raisons = []; let r; while ((r = chome(x))) { raisons.push(r); x = plus(x, 1); } return { theorique, fin: iso(x), raisons }; };
  /* sans information du client : douze mois de plus à partir de la fin du délai initial, avec le même report */
  J.prolonge = fin => { let x = d(fin); const j = x.getUTCDate(); x.setUTCFullYear(x.getUTCFullYear() + 1); if (x.getUTCDate() !== j) x.setUTCDate(0); while (chome(x)) x = plus(x, 1); return iso(x); };
  J.ajoute = (s, n) => iso(plus(d(s), n)); J.ecart = (a, b) => Math.round((d(b) - d(a)) / jour);
  J.long = s => d(s).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/\b1 (?=[a-zéû])/, '1er ');
  /* majoration de l'article L. 242-4 selon les jours de retard */
  J.majoration = r => r <= 0 ? null : r <= 10 ? 'l’intérêt au taux légal' : r <= 20 ? '5 %' : r <= 30 ? '10 %' : r <= 60 ? '20 %' : r <= 90 ? '50 %' : `${50 + 5 * Math.ceil((r - 90) / 30)} %`;
  J.taux = r => r <= 10 ? 0 : r <= 20 ? 5 : r <= 30 ? 10 : r <= 60 ? 20 : r <= 90 ? 50 : Math.min(100, 50 + 5 * Math.ceil((r - 90) / 30));
  if (typeof module !== 'undefined') module.exports = J;
})(typeof window !== 'undefined' ? window : globalThis);
