/* formulaire.js — formulaire type gratuit */
(function () {
  'use strict';
  const { $, h } = K, f = $('#ff'), v = k => f.elements[k].value.trim(), nom = f.elements.nom;
  const ctx = () => { const v2 = (x, d) => x || d; return { nom: v2(nom.value.trim(), '[nom de l’entreprise]'), adresse: [v('adresse'), v('ville')].filter(Boolean).join(', ') || '[adresse]', email: v2(v('email'), '[e-mail]'), page: '' }; };
  const make = () => { const d = new Doc({ title: 'Formulaire type de rétractation', author: nom.value.trim(), theme: { ink: '#1a1a1a', muted: '#555555', accent: '#1a1a1a', line: '#777777' }, margin: { t: 56, r: 50, b: 50, l: 50 }, footer: () => {} }); d.text('Formulaire de rétractation', { size: 22, bold: true, after: 14 }); DOSSIER.formulaire(d, ctx()); return d; };
  const voir = () => { $('#f-apercu').innerHTML = make().svg(0); $('#f-apercu svg').setAttribute('viewBox', '0 0 595 600'); $('#f-apercu svg').setAttribute('aria-label', 'Aperçu du formulaire de rétractation'); };
  f.addEventListener('input', K.debounce(voir, 120)); voir();
  f.addEventListener('submit', async e => { e.preventDefault(); const m = v('email'), er = m && !/^\S+@\S+\.\S{2,}$/.test(m) ? 'Vérifiez l’adresse e-mail : il manque un @ ou un domaine.' : ''; $('#f-err').textContent = er; if (er) return f.elements.email.focus(); if (await K.download(await make().blob(), 'formulaire-de-retractation.pdf')) K.toast('Formulaire téléchargé'); });
  $('#f-copie').addEventListener('click', async () => { const t = TEXTES.txt(TEXTES.formulaire(ctx())); try { await navigator.clipboard.writeText(t); K.toast('Texte copié'); } catch (e) { K.dialog('Copier le texte', h('textarea', { readonly: true, rows: 14, 'aria-label': 'Texte du formulaire', style: 'width:100%;font:inherit;padding:10px' }, t)); } });
})();
