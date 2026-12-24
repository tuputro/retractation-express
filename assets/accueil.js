/* accueil.js — démonstration du bouton, tapis roulant, séquence au défilement, contenu du colis, calcul rapide */
(function () {
  'use strict';
  const { $, $$, h, calm } = K, mk = x => Object.assign(JSON.parse(JSON.stringify(DATA.vide)), JSON.parse(JSON.stringify(x))), exemple = mk({ ...DATA.exemples.mode, fictif: true });

  /* ---------- tapis roulant : tourne vers la droite, repart vers la gauche quand le client renonce ---------- */
  const conv = $('#convoyeur'), wagons = $$('.wagon', conv), anims = [], bouton = $('#pause'); let vitesse = 1;
  function lancer() {
    const w = innerWidth, tour = w + 480, duree = Math.max(17000, tour * 17);
    anims.splice(0).forEach(a => a.cancel());
    wagons.forEach((x, i) => { const a = x.animate([{ transform: 'translateX(-240px)' }, { transform: `translateX(${tour - 240}px)` }], { duration: duree, iterations: Infinity }); a.currentTime = duree * 400 + duree * i / wagons.length; anims.push(a); });
    const r = $('.tapis i', conv).animate([{ transform: 'translateX(0)' }, { transform: 'translateX(52px)' }], { duration: duree * 52 / tour, iterations: Infinity }); r.currentTime = duree * 400; anims.push(r);
    anims.forEach(a => { a.playbackRate = vitesse; });
    if (bouton.getAttribute('aria-pressed') === 'true') anims.forEach(a => a.pause());
  }
  const allure = v => { vitesse = v; conv.classList.toggle('revient', v < 0); anims.forEach(a => a.updatePlaybackRate(v)); };
  if (calm) { wagons.forEach((x, i) => { x.style.transform = 'none'; if (innerWidth < 700 && i > 2) x.hidden = true; x.style.left = (innerWidth < 700 ? [3, 33, 62] : [2, 24, 46, 70, 88])[i] + '%'; }); bouton.hidden = true; }
  else {
    lancer(); let lw = innerWidth; addEventListener('resize', K.debounce(() => { if (innerWidth !== lw) { lw = innerWidth; lancer(); } }, 250));
    const io = new IntersectionObserver(es => { const v = es[0].isIntersecting && bouton.getAttribute('aria-pressed') !== 'true'; anims.forEach(a => v ? a.play() : a.pause()); }); io.observe(conv);
    bouton.addEventListener('click', () => { const p = bouton.getAttribute('aria-pressed') !== 'true'; bouton.setAttribute('aria-pressed', p); bouton.setAttribute('aria-label', p ? 'Relancer l’animation du tapis' : 'Arrêter l’animation du tapis'); anims.forEach(a => p ? a.pause() : a.play()); });
  }

  /* ---------- démonstration ---------- */
  RTX.style(); const corps = $('#c-corps'), legende = $('#c-legende'), depart = corps.firstElementChild, demo = $('#c-bouton');
  if (!calm) demo.classList.add('appel');
  const glisse = (n, x = 40) => calm || n.animate([{ opacity: 0, transform: `translateX(${x}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  function ouvrir() {
    const zone = h('div.c-demo'), conf = TEXTES.widget(TEXTES.ctx(exemple), true); conf.textes = { fr: conf.textes.fr }; conf.langue = 'fr'; conf.partiel = false; conf.encre = '#2c0a33'; conf.arrondi = 14;
    conf.donnees = { prenom: 'Marie', nom: 'Dupont', reference: '1042', email: 'marie@exemple.fr' };
    let avant = 0; conf.apres = (n) => { if (n === 3) return imprimer(); legende.textContent = n === 1 ? 'Quatre champs, déjà remplis pour l’essai.' : 'Le deuxième clic demandé par le texte.'; if (n !== avant) { avant = n; queueMicrotask(() => zone.firstChild && glisse(zone.firstChild)); } };
    corps.replaceChildren(zone); RTX.monter(zone, conf); const t = $('h2', zone); if (t) t.focus({ preventScroll: true });
  }
  function imprimer() {
    allure(-2.2); const now = new Date(), iso = K.today(), dt = K.date(now), hr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const doc = DOSSIER.ticket({ vendeur: 'Pomme de Pluie', client: 'Marie Dupont', commande: '1042', date: `${now.toLocaleDateString('fr-FR')} à ${hr}`, email: 'marie@exemple.fr', limite: K.date(DELAI.ajoute(iso, 14)) });
    const papier = h('div.papier', { html: doc.svg(0) }); papier.firstChild.setAttribute('aria-label', `Accusé de réception de Marie Dupont, commande 1042, envoyé le ${dt} à ${hr}`);
    queueMicrotask(() => { corps.replaceChildren(h('div.c-ticket', h('div.fente', { 'aria-hidden': 'true' }), papier, h('button', { type: 'button', onclick: recommencer }, 'Recommencer l’essai'))); legende.textContent = 'L’accusé est parti, le colis fait demi-tour.'; legende.setAttribute('role', 'status'); });
  }
  function recommencer() { allure(1); corps.replaceChildren(depart); legende.textContent = 'Cliquez : c’est le vrai parcours, avec une cliente d’exemple.'; glisse(depart, -40); demo.classList.remove('appel'); demo.focus({ preventScroll: true }); }
  demo.addEventListener('click', ouvrir);

  /* ---------- séquence au défilement ---------- */
  const vues = $$('.v-vue'), etapes = $$('.v-etapes li'), scene = $('.v-scene');
  const poserPages = () => { const d = DOSSIER.make(exemple, null), choix = [d.outline.find(e => e.s.startsWith('Formulaire')).page, d.outline.find(e => e.s.startsWith('Votre situation')).page, d.outline.find(e => e.s.startsWith('Conditions g')).page]; $('#v-docs').replaceChildren(h('div.feuilles', choix.map(i => h('div', { html: d.svg(i) })))); };
  { const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); poserPages(); } }, { rootMargin: '900px' }); o.observe(scene); }
  let tic = 0; const suivre = () => { tic = 0; const m = innerWidth <= 860 ? innerHeight * .68 : innerHeight * .5; let n = 0; etapes.forEach((e, i) => { if (e.getBoundingClientRect().top < m) n = i; }); vues.forEach((v, i) => { v.classList.toggle('vu', i === n); v.classList.toggle('avant', i < n); }); const a = etapes[0].getBoundingClientRect(), b = etapes[etapes.length - 1].getBoundingClientRect(); scene.style.setProperty('--p', Math.max(0, Math.min(1, (m - a.top - a.height / 2) / (b.top + b.height / 2 - a.top - a.height / 2))).toFixed(4)); };
  addEventListener('scroll', () => { if (!tic) tic = requestAnimationFrame(suivre); }, { passive: true }); addEventListener('resize', suivre); suivre();

  /* ---------- contenu du colis selon la plateforme ---------- */
  const liste = $('#ct-liste'), choix = $('#ct-choix'), icone = '<svg viewBox="0 0 40 44" aria-hidden="true" fill="#fff" stroke="#2c0a33" stroke-width="2.6" stroke-linejoin="round"><path d="M5 3h20l10 10v28H5z"/><path fill="#d9cbf7" d="M25 3v10h10z"/></svg>';
  let deja = false;
  function montrer(p) {
    $$('button', choix).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p)); const s = mk({ ...exemple, plateforme: p, envoi: DATA.plateforme(p).envoi }), f = CODE.fichiers(s), b = f.filter(x => x.nom.startsWith('bouton/')), nT = f.filter(x => x.nom.startsWith('textes/html')).length;
    const l = [...b.map(x => [x.nom.replace('bouton/', '').replace('retractation-en-ligne.php', 'retractation-en-ligne.zip'), x.role]), ['dossier-retractation.pdf', 'Tout le dossier à lire, imprimer et signer'], [`${nT} textes légaux`, 'En HTML à coller et en texte simple'], ['emails.txt', 'Six modèles d’e-mails, dont l’accusé de réception'], ['A-LIRE-EN-PREMIER.txt', `Installation sur ${DATA.plateforme(p).label}, étape par étape`]];
    const ul = h('ul.ct-fichiers', l.map(([n, r]) => h('li', { html: icone }, h('b', n), h('span', r)))); liste.replaceChildren(ul); if (!calm && deja) [...ul.children].forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateX(26px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); deja = true;
  }
  DATA.plateformes.forEach(p => choix.append(h('button', { type: 'button', 'data-p': p.v, onclick: () => montrer(p.v) }, p.v === 'tunnel' ? 'Systeme.io et autres' : p.v === 'maison' ? 'Site sur mesure' : p.label))); montrer('shopify');

  /* ---------- calcul rapide ---------- */
  const date = $('#cl-d'), res = $('#cl-r'); date.value = K.today();
  const calcul = () => { if (!/^20\d\d-\d\d-\d\d$/.test(date.value)) { res.textContent = 'Choisissez une date.'; return; } const r = DELAI.fin(date.value); res.replaceChildren('Votre client a jusqu’au', h('b', DELAI.long(r.fin)), r.raisons.length ? `Le 14e jour tombe un jour non ouvrable (${r.raisons[0]}), le délai est reporté.` : 'inclus, jusqu’à minuit.'); };
  date.addEventListener('input', calcul); $('#cl-f').addEventListener('submit', e => e.preventDefault()); calcul();
})();
