/* creer.js — questionnaire, aperçus en direct, livraison des fichiers */
(function () {
  'use strict';
  const { $, $$, h, calm } = K, T = TEXTES, net = T.net, OFFRE = 'complet', I = d => `<svg viewBox="0 0 28 28">${d}</svg>`;
  const ico = { standard: 'M9 4 3 8l3 5 2-1v12h12V12l2 1 3-5-6-4c-1 3-9 3-10 0z', perso: 'M14 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm-3-6h6l2 3-5 4-5-4z', perissable: 'M4 20V12C4 8 12 4 24 8v12zM4 14c8-2 14-2 20 0M9 17h.1M16 16h.1', hygiene: 'M8 9h12v15H8zM7 4h14v5H7zM8 14h12M8 19h12', audio: 'M14 3a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', numerique: 'M14 3v13m-6-6 6 6 6-6M4 20v4h20v-4', service: 'M4 5h20v13H13l-6 6v-6H4zM9 10h10M9 14h6', abo: 'M6 12a9 9 0 0 1 16-3m0-5v5h-5M22 16a9 9 0 0 1-16 3m0 5v-5h5', date: 'M4 7h20v17H4zM4 12h20M9 3v6M19 3v6M12 18l2 2 4-4', presse: 'M4 5h16v18H6a2 2 0 0 1-2-2zM20 10h4v11a2 2 0 0 1-4 0M8 9h8M8 13h8M8 17h5', melange: 'M8 4h12v5l2 4v11H6V13l2-4zM6 16c4-3 6 3 10 0s4 0 6 0' };
  const st = K.store('retractation-express', DATA.vide), G = p => st.get(p);
  RTX.style();

  /* réponses proposées selon la plateforme et l'adresse du site */
  const propre = u => net(u).replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  const pagePar = s => { const u = propre((s.site || {}).url); return u ? u + (s.plateforme === 'shopify' ? '/pages/retractation' : '/retractation') : ''; };
  let boucle = false; st.on((s, p) => {
    if (boucle || !p) return; boucle = true;
    if (p === 'plateforme') { s.envoi = DATA.plateforme(s.plateforme).envoi; const heb = DATA.plateforme(s.plateforme).heb, H = s.hebergeur = s.hebergeur || {}; if (!H.nom || H.auto) { H.nom = heb ? heb[0] : ''; H.adresse = heb ? heb[1] : ''; H.auto = !!heb; } if (!s.pageMain) s.page = pagePar(s); ['nom', 'adresse'].forEach(k => { const c = $(`#questionnaire input[id$="-hebergeur-${k}"]`); if (c) c.value = H[k] || ''; }); }
    if (p === 'site.url' && !s.pageMain) s.page = pagePar(s); if (p === 'page') s.pageMain = net(s.page) !== '' && s.page !== pagePar(s);
    if (p === 'ent' && net(s.ent.dirigeant) && !net(s.directeur)) s.directeur = s.ent.dirigeant;
    if (p === 'hebergeur.nom') s.hebergeur.auto = false; if (p === 'forme') s.franchiseTva = s.forme === 'micro'; if (p === 'ret.delai') s.ret.delai = +s.ret.delai || s.ret.delai;
    boucle = false; });

  const pro = s => s.clients === 'b2b', part = s => !pro(s), a = (...k) => s => k.some(x => (s.produits || []).includes(x)), biens = s => a('standard', 'perso', 'perissable', 'hygiene', 'audio', 'abo', 'presse', 'melange')(s) || !(s.produits || []).length, soc = s => ['sasu', 'eurl', 'autre'].includes(s.forme);
  const MODES = [{ v: 'fois', label: 'En une fois', desc: 'Un fichier à télécharger et à garder' }, { v: 'duree', label: 'Pendant une durée', desc: 'Logiciel par abonnement, vidéos accessibles 12 mois…' }];
  const etapes = [
    { id: 'entreprise', title: 'Votre entreprise', short: 'Entreprise', intro: 'Ces informations vont dans vos mentions légales et vos conditions de vente. Le nom et l’e-mail suffisent pour avancer, vous compléterez plus tard.', fields: [
      { k: 'ent', t: 'company', label: 'Retrouver mon entreprise', help: 'Tapez son nom ou son SIRET : l’annuaire public des entreprises remplit le reste.' },
      { k: 'forme', t: 'select', label: 'Forme juridique', opts: DATA.formes.map(f => ({ v: f.v, label: f.label })), half: 1 }, { k: 'ent.nom', label: 'Nom de l’entreprise', req: 1, half: 1, maxlength: 120, ph: 'Ou vos prénom et nom', auto: 'organization' },
      { k: 'ent.siret', t: 'siret', label: 'SIRET', half: 1, maxlength: 20 }, { k: 'rcs', label: 'Ville du RCS', half: 1, when: soc, maxlength: 60, help: 'Elle figure sur votre extrait Kbis.' }, { k: 'capital', label: 'Capital social', half: 1, unit: '€', when: soc, maxlength: 14 },
      { k: 'ent.adresse', label: 'Adresse', maxlength: 160, auto: 'street-address' }, { k: 'ent.cp', label: 'Code postal', half: 1, maxlength: 10, auto: 'postal-code' }, { k: 'ent.ville', label: 'Ville', half: 1, maxlength: 80, auto: 'address-level2' },
      { k: 'email', t: 'email', label: 'E-mail de contact', req: 1, half: 1, maxlength: 120, help: 'Il recevra aussi les demandes de rétractation.' }, { k: 'tel', t: 'tel', label: 'Téléphone', half: 1, maxlength: 30, help: 'Il est obligatoire sur votre site.' },
      { k: 'directeur', label: 'Directeur ou directrice de la publication', help: 'La personne responsable du contenu du site, en général le dirigeant.', maxlength: 100, when: s => s.forme && !['micro', 'ei'].includes(s.forme) }, { k: 'tva', label: 'Numéro de TVA intracommunautaire', help: 'Laissez vide si vous n’en avez pas.', maxlength: 20 }] },
    { id: 'boutique', title: 'Votre boutique en ligne', short: 'Boutique', fields: [
      { k: 'site.nom', label: 'Nom de la boutique', half: 1, maxlength: 60 }, { k: 'site.url', label: 'Adresse du site', ph: 'www.maboutique.fr', half: 1, maxlength: 120, auto: 'url' },
      { k: 'plateforme', t: 'cards', label: 'Avec quoi est-elle faite ?', req: 1, opts: DATA.plateformes }, { k: 'plateformeNom', label: 'Nom de votre plateforme', maxlength: 40, when: s => s.plateforme === 'tunnel' },
      { k: 'clients', t: 'cards', label: 'Qui achète chez vous ?', req: 1, opts: [{ v: 'b2c', label: 'Des particuliers' }, { v: 'mixte', label: 'Des particuliers et des professionnels' }, { v: 'b2b', label: 'Seulement des professionnels' }] },
      { k: 'alerte', t: 'info', when: pro, body: 'Le droit de rétractation protège les particuliers. Si aucun particulier ne peut commander chez vous, le bouton n’est pas obligatoire : votre pack contiendra seulement vos textes légaux. Vérifiez qu’il vous est utile avant de l’acheter.' },
      { k: 'zones', t: 'chips', label: 'Où vendez-vous ?', opts: DATA.zones, def: ['fr'] },
      { k: 'hebergeur.nom', label: 'Hébergeur du site', half: 1, maxlength: 80, help: 'L’entreprise qui stocke votre site : OVH, Shopify, Systeme.io…' }, { k: 'hebergeur.adresse', label: 'Adresse de l’hébergeur', half: 1, maxlength: 160, help: 'Elle figure dans ses propres mentions légales.' }] },
    { id: 'produits', title: 'Ce que vous vendez', short: 'Produits', intro: 'Cochez tout ce qui existe dans votre boutique. Les règles changent d’un produit à l’autre.', fields: [
      { k: 'activite', label: 'En quelques mots', ph: 'Bougies parfumées et accessoires de décoration', maxlength: 200 },
      { k: 'produits', t: 'multi', label: 'Types de produits', req: 1, opts: DATA.produits.filter(p => !p.rare).map(p => ({ v: p.v, label: p.label, desc: p.desc, icon: I(`<path d="${ico[p.v]}"/>`) })), reqMsg: 'Cochez au moins un type de produit.', validate: () => '' },
      { k: 'produits', t: 'chips', label: 'Et ces cas plus rares ?', opts: DATA.produits.filter(p => p.rare).map(p => ({ v: p.v, label: p.court })) },
      { k: 'persoDesc', label: 'Qu’est-ce qui est personnalisé ?', ph: 'Bracelets gravés au prénom', when: a('perso'), maxlength: 200 }, { k: 'recurrent', t: 'yesno', label: 'Vendez-vous un service par abonnement ?', when: a('service') },
      { k: 'numMode', t: 'multi', label: 'Comment fournissez-vous vos contenus numériques ?', req: 1, when: a('numerique'), help: 'L’encadré obligatoire sur la garantie n’est pas le même dans les deux cas.', opts: MODES },
      { k: 'numMode', t: 'multi', label: 'Votre service est-il numérique ?', when: s => a('service')(s) && !a('numerique')(s), help: 'Ne cochez rien pour une prestation humaine, comme un coaching ou une séance.', opts: MODES },
      { k: 'numPeriode', label: 'Pendant combien de temps ?', ph: '12 mois', when: s => a('numerique', 'service')(s) && (s.numMode || []).includes('duree'), maxlength: 80, help: 'Écrivez une durée. Plusieurs formules ? « 1 mois ou 12 mois, selon la formule choisie ».' },
      { k: 'verdict', t: 'info', label: 'Ce que cela donne', when: s => part(s) && (s.produits || []).length, body: s => h('div.verdicts', (s.produits || []).map(DATA.produit).filter(Boolean).map(p => h('div', h('b', p.court, h('em', { class: p.droit === 'oui' ? 'oui' : '' }, { oui: 'Rétractation possible', non: 'Pas de rétractation', cond: 'Sous conditions' }[p.droit])), h('p', T.nb(p.resume))))) }] },
    { id: 'livraison', title: 'Prix, paiement et livraison', short: 'Livraison', fields: [
      { k: 'franchiseTva', t: 'yesno', label: 'Êtes-vous en franchise de TVA ?', help: 'C’est le cas de la plupart des micro-entreprises : vous ne facturez pas la TVA.' }, { k: 'pay', t: 'chips', label: 'Moyens de paiement', opts: DATA.paiements, def: ['Carte bancaire'] },
      { k: 'liv.modes', t: 'chips', label: 'Modes de livraison', opts: DATA.transports, when: biens }, { k: 'liv.prep', t: 'number', label: 'Préparation', unit: 'jours ouvrés', min: 0, max: 60, half: 1, when: biens }, { k: 'liv.delai', t: 'number', label: 'Livraison au plus tard', unit: 'jours ouvrés', min: 1, max: 120, half: 1, when: biens, help: 'Après la commande, en France.' },
      { k: 'liv.frais', label: 'Frais de livraison', ph: '4,90 € en point relais, 6,90 € à domicile', when: biens, maxlength: 200 }, { k: 'liv.franco', t: 'number', label: 'Livraison offerte dès', unit: '€', min: 0, half: 1, when: biens },
      { k: 'liv.info', t: 'info', when: s => !biens(s), body: 'Vous ne livrez pas de colis : les questions sur la livraison ne vous concernent pas.' }] },
    { id: 'retours', title: 'Rétractation et retours', short: 'Retours', when: part, intro: 'La loi fixe un minimum. Vous pouvez être plus généreux, jamais moins.', fields: [
      { k: 'ret.delai', t: 'cards', label: 'Délai pour changer d’avis', req: 1, def: 14, opts: [{ v: 14, label: '14 jours', desc: 'Le minimum légal' }, { v: 30, label: '30 jours', desc: 'Un vrai argument de vente' }, { v: 60, label: '60 jours' }] },
      { k: 'ret.frais', t: 'cards', label: 'Qui paie le retour du colis ?', when: biens, req: 1, def: 'client', opts: [{ v: 'client', label: 'Le client', desc: 'Possible seulement si c’est écrit avant l’achat' }, { v: 'vendeur', label: 'Vous', desc: 'Retour gratuit' }] },
      { k: 'ret.cout', label: 'Coût indicatif d’un retour', ph: '4,90 €', half: 1, maxlength: 30, when: s => biens(s) && s.ret.frais !== 'vendeur' }, { k: 'ret.partiel', t: 'yesno', label: 'Le client peut-il garder une partie de la commande ?', help: 'Le parcours lui proposera alors « Toute la commande » ou « Une partie seulement ».', when: biens, def: true },
      { k: 'ret.memeAdresse', t: 'yesno', label: 'Les retours arrivent-ils à l’adresse de l’entreprise ?', when: biens, def: true }, { k: 'ret.adresse', label: 'Adresse de retour', when: s => biens(s) && s.ret.memeAdresse === false, maxlength: 200, req: 1 }, { k: 'ret.echange', t: 'yesno', label: 'Proposez-vous aussi l’échange ?', when: biens }] },
    { id: 'garanties', title: 'Garanties et médiateur', short: 'Garanties', fields: [
      { k: 'med.choisi', t: 'yesno', label: 'Avez-vous un médiateur de la consommation ?', when: part, help: 'Tout vendeur à des particuliers doit adhérer à un médiateur. L’amende peut atteindre 3 000 € pour un entrepreneur individuel et 15 000 € pour une société.' },
      { k: 'med.nom', label: 'Nom du médiateur', when: s => part(s) && s.med.choisi === true, half: 1, maxlength: 100 }, { k: 'med.site', label: 'Son site', when: s => part(s) && s.med.choisi === true, half: 1, maxlength: 120 }, { k: 'med.adresse', label: 'Son adresse', when: s => part(s) && s.med.choisi === true, maxlength: 160 },
      { k: 'med.info', t: 'info', when: s => part(s) && s.med.choisi === false, body: () => h('p', 'Choisissez-en un dans la ', h('a', { href: 'https://www.economie.gouv.fr/mediation-conso', target: '_blank', rel: 'noopener' }, 'liste officielle des médiateurs'), '. Vos textes garderont un emplacement à remplir.') },
      { k: 'garantie', t: 'yesno', label: 'Offrez-vous une garantie commerciale en plus des garanties légales ?' }, { k: 'garantieTxt', t: 'area', label: 'Décrivez-la', when: s => s.garantie === true, maxlength: 600, ph: 'Garantie 5 ans sur les soudures, pièces et main-d’œuvre, sur présentation de la facture.' },
      { k: 'rep', t: 'yesno', label: 'Avez-vous un identifiant unique REP ?', help: 'Il est donné par l’Ademe aux entreprises qui mettent sur le marché des emballages, des textiles, des meubles, des jouets…', when: biens }, { k: 'idu', label: 'Votre ou vos identifiants', ph: 'FR123456_01ABCD', when: s => biens(s) && s.rep === true, maxlength: 200 },
      { k: 'reglementee', t: 'yesno', label: 'Votre activité est-elle réglementée ?', help: 'Par exemple alcool, santé, optique, sécurité.' }, { k: 'reglementeeTxt', label: 'Titre ou autorisation, numéro et autorité', when: s => s.reglementee === true, maxlength: 300 }] },
    { id: 'donnees', title: 'Vos outils et les données', short: 'Données', intro: 'Cochez ce que vous utilisez vraiment. Votre politique de confidentialité et votre page cookies en dépendent.', fields: [
      { k: 'outils', t: 'chips', label: 'Mesure d’audience', opts: ['ga', 'matomo', 'pshop'].map(v => ({ v, label: DATA.outil(v).label })) }, { k: 'outils', t: 'chips', label: 'Publicité', opts: ['meta', 'tiktok', 'gads', 'pin'].map(v => ({ v, label: DATA.outil(v).label })) }, { k: 'outils', t: 'chips', label: 'Relation avec les clients', opts: ['news', 'chat', 'avis', 'compte'].map(v => ({ v, label: DATA.outil(v).label })) }, { k: 'newsNom', label: 'Service d’envoi de la newsletter', ph: 'Brevo, Mailchimp…', when: s => (s.outils || []).includes('news'), half: 1, maxlength: 60 },
      { k: 'emailRgpd', t: 'email', label: 'E-mail pour les questions sur les données', help: 'Laissez vide pour garder l’e-mail de contact.', maxlength: 120 }, { k: 'consent', t: 'info', when: s => (s.outils || []).map(DATA.outil).some(o => o && o.consent && ['stats', 'pub', 'chat'].includes(o.cat)), body: 'Certains de ces outils demandent l’accord du visiteur avant de déposer un cookie. Il vous faut un bandeau où refuser est aussi simple qu’accepter.' }] },
    { id: 'bouton', title: 'Votre bouton', short: 'Bouton', when: part, intro: 'Regardez l’aperçu changer pendant que vous choisissez.', fields: [
      { k: 'couleur', t: 'custom', label: 'Couleur', render: nuancier, def: '#ff5b47', req: 1 }, { k: 'arrondi', t: 'cards', label: 'Forme', def: 12, req: 1, opts: [{ v: 0, label: 'Carrée' }, { v: 12, label: 'Arrondie' }, { v: 30, label: 'Pilule' }] },
      { k: 'langue', t: 'chips', label: 'Langues', def: ['fr'], req: 1, help: 'Le client choisit la sienne dans la page.', opts: Object.entries(RTX.LANGUES).map(([v, l]) => ({ v, label: l.nom })) },
      { k: 'envoi', t: 'cards', label: 'Comment la demande vous parvient-elle ?', req: 1, opts: s => DATA.envoisPour(s.plateforme) }, { k: 'endpoint', t: 'url', label: 'Adresse de votre formulaire ou webhook', ph: 'https://…', when: s => s.envoi === 'service', help: 'Votre service vous la donne. Vous pourrez aussi la coller plus tard dans le fichier.', maxlength: 300, validate: v => /^https:\/\/\S+\.\S+/.test(v) ? '' : 'L’adresse doit commencer par https://' },
      { k: 'page', label: 'Adresse de la page de rétractation', help: 'Nous proposons l’adresse habituelle pour votre plateforme.', maxlength: 160 }, { k: 'refLabel', label: 'Comment appelez-vous vos commandes ?', ph: 'Numéro de commande', help: 'Par exemple « Numéro de réservation » ou « Référence d’inscription ».', maxlength: 40 }] }
  ];
  function nuancier(el, store, ok) {
    const cour = () => store.get('couleur') || '#ff5b47', bts = DATA.couleurs.map(([c, n]) => h('button', { type: 'button', 'aria-label': n, title: n, style: `background:${c}`, onclick: () => mettre(c) })), libre = h('input', { type: 'color', id: 'c-libre', oninput: e => mettre(e.target.value) });
    const maj = () => { const c = cour(); bts.forEach((b, i) => b.setAttribute('aria-pressed', DATA.couleurs[i][0] === c)); libre.value = c; }, mettre = c => { store.set('couleur', c); ok(); maj(); };
    el.append(h('div.nuancier', bts, h('label', { for: 'c-libre' }, libre, 'Autre couleur'))); maj();
  }

  let vue = 'bouton'; const gr = $('#cr-g'), tabs = $$('.cr-onglets [role=tab]');

  /* ---------- questionnaire ---------- */
  const boite = $('#questionnaire'), fin = $('#fin');
  /* deux champs peuvent partager la même réponse (produits courants et rares) : chacun garde ses propres identifiants et son libellé */
  const uniques = () => { const vus = new Set(), suf = (v, n) => v.split(' ').map(x => x + '-b' + n).join(' '); $$('.k-field', boite).forEach((w, n) => { const ids = $$('[id]', w); if (ids.some(e => vus.has(e.id))) { ids.forEach(e => { e.id += '-b' + n; if (e.name) e.name += '-b' + n; }); ['for', 'aria-labelledby', 'aria-describedby'].forEach(k => $$(`[${k}]`, w).forEach(e => e.setAttribute(k, suf(e.getAttribute(k), n)))); } ids.forEach(e => vus.add(e.id)); }); };
  const wiz = K.wizard({ el: boite, store: st, steps: etapes, finishLabel: 'Voir mon résultat', onFinish: terminer, onStep: (i, e) => { uniques(); if (innerWidth > 960) onglet(e.id === 'bouton' ? 'bouton' : ['entreprise', 'boutique'].includes(e.id) ? vue : vue === 'fichiers' ? 'dossier' : vue); } });

  /* ---------- onglets ---------- */
  function onglet(v, focus) {
    const etroit = innerWidth <= 960; if (v === 'questions' && !etroit) v = vue; if (v !== 'questions') vue = v;
    gr.dataset.vue = v; tabs.forEach(t => { const on = t.dataset.vue === v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    ['bouton', 'dossier', 'fichiers'].forEach(x => { $('#p-' + x).hidden = x !== (v === 'questions' ? vue : v); }); if (v === 'dossier') apercu.draw(); if (v === 'fichiers') fichiers();
  }
  tabs.forEach(t => { t.addEventListener('click', () => { onglet(t.dataset.vue); if (innerWidth <= 960) scrollTo({ top: Math.min(scrollY, $('.cr-onglets').offsetTop - 70), behavior: 'instant' }); }); t.addEventListener('keydown', e => { const l = tabs.filter(x => x.offsetParent), i = l.indexOf(t), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: l.length - 1 }[e.key]; if (n == null) return; e.preventDefault(); onglet(l[(n + l.length) % l.length].dataset.vue, true); }); });

  /* ---------- aperçu du bouton : le widget livré, en mode essai ---------- */
  let sig = '', pas = 1, w; const page = $('#v-page'), acces = $('#v-acces'), ctr = $('#cr-contraste');
  function apercuBouton() {
    const s = st.s, c = T.ctx(s), conf = T.widget(c, true), g = JSON.stringify([conf, c.b2c]); if (g === sig) return; sig = g; $('#v-url').textContent = c.page.startsWith('[') ? 'votre-boutique.fr/retractation' : c.page;
    if (!c.b2c) { page.replaceChildren(h('p', T.nb('Vous vendez seulement à des professionnels : le bouton de rétractation n’est pas obligatoire et ne fait pas partie de votre pack.'))); acces.replaceChildren(); ctr.textContent = ''; w = null; return; }
    if (conf.marque.startsWith('[')) conf.marque = 'Votre boutique'; conf.apres = n => { pas = n; };
    for (const k in conf.suite) conf.suite[k] = conf.suite[k].replace(/\[à compléter : ([^\]]+)\]/g, '($1)');
    w = RTX.monter(page, conf); if (pas > 1) w.aller(pas, { prenom: 'Marie', nom: 'Dupont', reference: '1042', email: 'marie@exemple.fr' });
    const l = conf.textes[conf.langue], b = h('button.rtx-bouton', { type: 'button', style: `--rtx-c:${conf.couleur};--rtx-t:${conf.encre};--rtx-r:${conf.arrondi}px`, onclick: () => { w.aller(1); page.querySelector('input').focus({ preventScroll: true }); if (!calm) page.animate([{ transform: 'translateY(14px)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' }); } }, l.acces); acces.replaceChildren(b);
    const r = RTX.contraste(conf.couleur, conf.encre); ctr.className = 'cr-contraste' + (r < 4.5 ? ' faible' : ''); ctr.textContent = r < 4.5 ? T.nb(`Texte peu lisible sur cette couleur (contraste ${r.toFixed(1).replace('.', ',')} pour 4,5 conseillé). Prenez une teinte plus claire ou plus foncée.`) : T.nb(`Texte lisible sur cette couleur (contraste ${r.toFixed(1).replace('.', ',')} pour 4,5 conseillé).`);
  }
  apercuBouton(); st.on(K.debounce(apercuBouton, 120));

  /* ---------- aperçu du dossier ---------- */
  const make = m => DOSSIER.make(st.s, m), manque = $('#cr-manque');
  const apercu = K.preview({ el: $('#apercu'), make: () => { const c = T.ctx(st.s), l = T.releve(c); manque.textContent = l.length ? `Il reste ${l.length} information${l.length > 1 ? 's' : ''} à compléter. Elles sont entre crochets dans le texte.` : 'Toutes les informations sont remplies.'; return make('APERÇU'); }, store: st });

  /* ---------- fichiers ---------- */
  const nomFichier = () => 'retractation-' + (T.ctx(st.s).site.startsWith('[') ? 'boutique' : T.ctx(st.s).site).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  const livrer = async () => { const pdf = await make(null).bytes(); return K.download(new Blob([CODE.archive(st.s, pdf)], { type: 'application/zip' }), nomFichier() + '.zip'); };
  function fichiers() {
    const ouvert = !!K.access(OFFRE), l = CODE.fichiers(st.s); $('#cr-fich-aide').textContent = ouvert ? 'Tout est débloqué. Chaque téléchargement reprend vos dernières réponses.' : 'Voici ce que vous recevrez. Le contenu complet est débloqué après le paiement.';
    const li = f => { const nom = f.nom === 'bouton/retractation-en-ligne.php' ? 'bouton/retractation-en-ligne.zip' : f.nom, zone = h('div'), code = /\.(php|liquid|html|json)$/.test(f.nom) && f.nom.startsWith('bouton'); return h('li', h('div.f-t', h('div', h('b', nom), h('span', f.role)), ouvert ? h('button', { type: 'button', onclick: async e => { try { await navigator.clipboard.writeText(f.contenu); K.toast('Copié : ' + nom); } catch (x) { K.download(new Blob([f.contenu], { type: 'text/plain;charset=utf-8' }), f.nom.split('/').pop()); } } }, 'Copier') : code || f.nom.endsWith('LIEN.txt') ? h('button', { type: 'button', 'aria-expanded': 'false', onclick: e => { const o = zone.firstChild; e.target.setAttribute('aria-expanded', !o); e.target.textContent = o ? 'Voir un extrait' : 'Fermer'; zone.replaceChildren(...(o ? [] : [h('pre', { tabindex: '0', 'aria-label': 'Extrait de ' + nom }, f.contenu.split('\n').slice(0, 14).join('\n') + '\n…')])); } }, 'Voir un extrait') : null), zone); };
    $('#fichiers').replaceChildren(...(ouvert ? [h('p', h('button.k-btn', { type: 'button', onclick: e => charge(e.currentTarget, livrer) }, 'Tout télécharger (.zip)'))] : []), h('ul.f-liste', [h('li', h('div.f-t', h('div', h('b', 'dossier-retractation.pdf'), h('span', `Le dossier complet, ${make(null).pages.length} pages`)), h('button', { type: 'button', onclick: () => ouvert ? K.buy({ offre: OFFRE, make, filename: nomFichier() }) : onglet('dossier') }, ouvert ? 'Télécharger' : 'Lire l’aperçu'))), ...l.map(li)])); K.motion($('#fichiers'));
  }
  async function charge(b, f) { b.classList.add('charge'); try { const ok = await f(); b.classList.remove('charge'); if (ok !== false) { b.classList.add('fait'); setTimeout(() => b.classList.remove('fait'), 2400); } } catch (e) { b.classList.remove('charge'); K.toast('Le fichier n’a pas pu être préparé. Rechargez la page et réessayez.', 'bad'); console.error(e); } }
  st.on(K.debounce(() => { if (!$('#p-fichiers').hidden) fichiers(); }, 400));

  /* ---------- fin ---------- */
  const colis = '<svg viewBox="0 0 120 100" aria-hidden="true" fill="none" stroke="#2c0a33" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path fill="#fff" d="M6 6h108v86H6z"/><path fill="#f3eefd" d="M6 6h108v26H6z"/><path fill="#a98fdb" d="M51 6h18v26H51z"/><path stroke-width="5" d="M44 74h26a12 12 0 0 0 0-24H44m10-10-10 10 10 10"/></svg>';
  function terminer() {
    const s = st.s, c = T.ctx(s), l = T.releve(c), ouvert = !!K.access(OFFRE), n = CODE.fichiers(s).length + 1, tete = h('h2', { tabindex: '-1' }, ouvert ? 'Vos fichiers sont prêts' : 'Votre pack est prêt');
    const ou = { entreprise: /entreprise|SIRET|adresse postale|e-mail|téléphone|forme|directeur|nom et prénom/, boutique: /boutique|adresse du site|hébergeur/, produits: /durée d’accès/, garanties: /médiateur|garantie|REP|titre/, retours: /retour/, bouton: /page de rétractation/ }, vers = m => { const v = wiz.steps(), id = Object.keys(ou).find(k => ou[k].test(m)); return Math.max(0, v.findIndex(e => e.id === id)); };
    const scene = h('div.f-scene', { 'aria-hidden': 'true', html: colis + '<div class="tapis"><i></i></div>' });
    fin.replaceChildren(...[scene, tete, h('p.chapo', ouvert ? 'Téléchargez tout d’un coup, ou copiez un fichier à la fois. Commencez par « A-LIRE-EN-PREMIER.txt » : il vous guide pas à pas.' : c.b2c ? `${n} fichiers pour ${c.pfNom === 'Site sur mesure' ? 'votre site' : c.pfNom}, accordés à vos réponses. Essayez encore votre bouton, lisez votre dossier, puis décidez.` : `${n} fichiers accordés à vos réponses. Lisez votre dossier, puis décidez.`),
      l.length ? h('div.f-manque', h('h3', `Encore ${l.length} information${l.length > 1 ? 's' : ''} à compléter`), h('ul', l.slice(0, 8).map(m => h('li', m[0].toUpperCase() + m.slice(1))), l.length > 8 ? h('li', `et ${l.length - 8} autres`) : null), h('p', 'Vous pouvez le faire maintenant ou plus tard, pendant 12 mois.'), h('button.k-btn.ghost', { type: 'button', onclick: () => reprendre(vers(l[0])) }, 'Compléter maintenant')) : null,
      ouvert ? h('div.f-prix', h('p', h('b', 'Votre accès est ouvert.'), h('br'), 'Vous pouvez modifier vos réponses et tout retélécharger.'), h('button.k-btn', { type: 'button', onclick: e => charge(e.currentTarget, livrer) }, 'Tout télécharger (.zip)'))
        : h('div.f-prix', h('strong', K.money(K.offer(OFFRE).prix)), h('p', 'Une seule fois. 12 mois de modifications. 30 jours satisfait ou remboursé.'), h('button.k-btn', { type: 'button', onclick: () => K.buy({ offre: OFFRE, make, filename: nomFichier(), extra: livrer }) }, 'Recevoir mon pack')),
      h('div.f-suite', h('button.k-btn.ghost', { type: 'button', onclick: () => reprendre(0) }, 'Revoir mes réponses'), h('button.k-btn.ghost', { type: 'button', onclick: () => onglet('fichiers') }, 'Voir les fichiers'))].filter(Boolean));
    boite.hidden = true; fin.hidden = false; K.motion(fin); tete.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); if (innerWidth > 960) onglet(vue);
    if (!calm) { $('svg', scene).animate([{ transform: 'translateX(420px)' }, { transform: 'translateX(0)', offset: .7 }, { transform: 'translateX(0) scale(1.09,.92)', transformOrigin: '50% 100%', offset: .8 }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.2,.8,.2,1)' }); $('.tapis i', scene).animate([{ transform: 'translateX(52px)' }, { transform: 'translateX(-52px)' }], { duration: 900, easing: 'ease-out' }); $('.fleche, svg path:last-child', scene).animate([{ strokeDasharray: '120 120', strokeDashoffset: 120 }, { strokeDasharray: '120 120', strokeDashoffset: 0 }], { duration: 700, delay: 900, fill: 'backwards' }); }
  }
  function reprendre(i) { fin.hidden = true; boite.hidden = false; wiz.go(i); scrollTo({ top: 0 }); }

  /* ---------- exemple et sauvegarde ---------- */
  const menu = $('#cr-menu'), plus = $('#b-plus'), fermer = () => { menu.hidden = true; plus.setAttribute('aria-expanded', 'false'); };
  plus.addEventListener('click', () => { menu.hidden = !menu.hidden; plus.setAttribute('aria-expanded', !menu.hidden); }); document.addEventListener('click', e => { if (!e.target.closest('.cr-outils')) fermer(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { fermer(); plus.focus(); } });
  const charger = async (k, d) => { if (st.saved() && net(G('ent.nom')) && !(await K.confirm('Remplacer vos réponses ?', 'L’exemple va remplacer ce que vous avez déjà saisi sur cet appareil.', 'Remplacer'))) return false; st.replace({ ...JSON.parse(JSON.stringify(DATA.vide)), ...JSON.parse(JSON.stringify(DATA.exemples[k])), fictif: true }); d && d.close(); fin.hidden = true; boite.hidden = false; wiz.go(0); K.toast('Exemple chargé'); };
  $('#b-exemple').addEventListener('click', () => { const d = K.dialog('Choisir un exemple', [h('p', 'Deux boutiques fictives, pour voir un résultat complet tout de suite.'), h('div.f-suite', h('button.k-btn', { type: 'button', onclick: () => charger('mode', d) }, 'Vêtements pour enfants'), h('button.k-btn.ghost', { type: 'button', onclick: () => charger('formation', d) }, 'Formation en ligne'))]); });
  $('#b-export').addEventListener('click', () => { st.exportFile(nomFichier() + '-sauvegarde.json'); fermer(); K.toast('Sauvegarde enregistrée'); });
  $('#b-import').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { await st.importFile(f); fin.hidden = true; boite.hidden = false; wiz.go(0); K.toast('Sauvegarde ouverte'); } catch (x) { K.toast(x instanceof SyntaxError ? 'Ce fichier n’est pas une sauvegarde lisible.' : x.message, 'bad'); } fermer(); });
  $('#b-vider').addEventListener('click', async () => { fermer(); if (await K.confirm('Tout effacer ?', 'Vos réponses seront supprimées de cet appareil. Enregistrez d’abord une sauvegarde si vous voulez les garder.', 'Tout effacer')) { st.reset(); fin.hidden = true; boite.hidden = false; wiz.go(0); K.toast('Réponses effacées'); } });
  st.on(s => { if (s.fictif && net((s.ent || {}).nom) && !Object.values(DATA.exemples).some(x => x.ent.nom === s.ent.nom)) s.fictif = false; });

  onglet(innerWidth <= 960 ? 'questions' : 'bouton'); addEventListener('resize', K.debounce(() => { if (innerWidth > 960 && gr.dataset.vue === 'questions') onglet(vue); }, 200));
  K.returning().then(j => { if (j) { terminer(); onglet('fichiers'); } });
})();
