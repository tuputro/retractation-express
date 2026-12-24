/* exemple.js — dossier fictif feuilletable et bouton à essayer */
(function () {
  'use strict';
  const { $, $$, h } = K, mk = k => ({ ...JSON.parse(JSON.stringify(DATA.vide)), ...JSON.parse(JSON.stringify(DATA.exemples[k])), fictif: true, med: k === 'formation' ? { choisi: true, nom: 'Médiation Exemple Conso', adresse: '1 place de l’Exemple, 75000 Paris', site: 'www.mediation.example' } : DATA.exemples[k].med, hebergeur: { nom: k === 'formation' ? 'Hébergeur Exemple SAS' : 'OVH SAS', adresse: k === 'formation' ? '2 quai de l’Exemple, 59000 Lille' : '2 rue Kellermann, 59100 Roubaix, France' } });
  let cle = 'mode'; const som = $('#ex-som'); RTX.style();
  const pv = K.preview({ el: $('#ex-doc'), make: () => DOSSIER.make(mk(cle), 'EXEMPLE'), onDoc: d => {
    som.replaceChildren(...d.outline.filter(e => e.lvl === 1).map(e => h('li', h('button', { type: 'button', 'data-p': e.page, onclick: () => { pv.goto(e.page); marquer(); if (innerWidth <= 900) $('#ex-doc').scrollIntoView({ block: 'start', behavior: K.calm ? 'auto' : 'smooth' }); } }, h('span', e.s), h('span', { 'aria-label': 'page ' + (e.page + 1) }, String(e.page + 1)))))); } });
  const marquer = () => { const n = +($('.k-pg').textContent.match(/\d+/) || [1])[0] - 1; let cur; $$('button', som).forEach(b => { b.removeAttribute('aria-current'); if (+b.dataset.p <= n) cur = b; }); if (cur) cur.setAttribute('aria-current', 'true'); };
  new MutationObserver(marquer).observe($('.k-pg'), { childList: true, characterData: true, subtree: true });
  $$('.ex-choix button').forEach(b => b.addEventListener('click', () => { cle = b.dataset.e; $$('.ex-choix button').forEach(x => x.setAttribute('aria-pressed', x === b)); pv.goto(0); pv.draw(); widget(); }));
  $('#ex-pdf').addEventListener('click', async e => { const b = e.currentTarget; b.classList.add('charge'); try { if (await K.download(await DOSSIER.make(mk(cle), 'SPÉCIMEN').blob(), 'SPECIMEN-dossier-' + cle + '.pdf')) K.toast('Spécimen téléchargé'); } finally { b.classList.remove('charge'); } });
  function widget() { const c = TEXTES.widget(TEXTES.ctx(mk(cle)), true); RTX.monter($('#ex-w'), c); }
  widget();
})();
