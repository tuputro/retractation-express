/* doc.js — le dossier PDF complet, tracé avec kit/pdf.js. DOSSIER.make(reponses, filigrane) -> Doc */
(function (root) {
  'use strict';
  const D = root.DATA, T = root.TEXTES, X = root.CODE, W = root.RTX, O = root.DOSSIER = {};
  const C = { encre: '#2c0a33', doux: '#6b5673', lilas: '#d9cbf7', pale: '#f3eefd', trait: '#cfc0ea', corail: '#ff5b47', blanc: '#ffffff', ombre: '#a98fdb' };
  const Doc = root.Doc;

  /* ---------- dessins ---------- */
  O.colis = (d, x, y, s, o = {}) => { // colis de face avec demi-tour ; x,y = coin haut-gauche, s = côté
    d.rect(x, y, s, s * .82, { fill: C.blanc, stroke: C.encre, lw: s * .025, radius: s * .04 });
    d.path([['M', x, y + s * .24], ['L', x + s, y + s * .24]], { stroke: C.encre, lw: s * .02 });
    d.rect(x + s * .42, y, s * .16, s * .24, { fill: C.ombre, stroke: C.encre, lw: s * .018 });
    const cx = x + s * .5, cy = y + s * .53, r = s * .13; // flèche demi-tour
    d.path([['M', cx - r * 1.3, cy + r], ['L', cx + r * .6, cy + r], ['C', cx + r * 1.7, cy + r, cx + r * 1.7, cy - r, cx + r * .6, cy - r], ['L', cx - r * 1.1, cy - r]], { stroke: o.fleche || C.encre, lw: s * .035 });
    d.path([['M', cx - r * .5, cy - r * 1.65], ['L', cx - r * 1.2, cy - r], ['L', cx - r * .5, cy - r * .35]], { stroke: o.fleche || C.encre, lw: s * .035 });
    return d;
  };
  O.tapis = (d, x, y, w, h = 18) => { d.rect(x, y, w, h, { fill: C.encre, radius: h / 2 }); for (let k = x + h / 2; k <= x + w - h / 2 + .1; k += (w - h) / Math.round((w - h) / (h * 1.55))) d.circle(k, y + h / 2, h * .27, { fill: C.lilas }); return d; };
  O.pilule = (d, txt, x, y, w, h, fond, encre, r) => { d.rect(x, y, w, h, { fill: fond, radius: Math.min(r == null ? h / 2 : r * h / 48, h / 2) }); const z = d.fit(txt, w - h * .5, h * .4, true, 4); return d.str(txt, x + w / 2, y + h / 2 + z * .35, { size: z, bold: true, align: 'center', color: encre }); };

  /* un des trois écrans du parcours, dessiné avec les vraies couleurs et les vrais libellés */
  function ecran(d, n, x, y, w, h, conf, c) {
    const l = conf.textes[conf.langue], p = 11, iw = w - p * 2, z = 6.4; let k = y + 27;
    d.rect(x, y, w, h, { fill: C.blanc, stroke: C.encre, lw: 1.2, radius: 9 }); d.rect(x, y, w, 16, { fill: C.pale, radius: 9 }); d.rect(x, y + 8, w, 8, { fill: C.pale }); d.line(x, y + 16, x + w, y + 16, { color: C.trait }); [0, 1, 2].forEach(i => d.circle(x + 10 + i * 7, y + 8, 1.9, { fill: C.ombre }));
    const champ = (t, v) => { d.str(t, x + p, k + 6, { size: d.fit(t, iw, z, true, 4.6), bold: true }); d.rect(x + p, k + 9.5, iw, 15, { fill: C.blanc, stroke: '#767676', lw: .7, radius: 3 }); d.str(v, x + p + 5, k + 19.6, { size: z + .4 }); k += 31; };
    const bouton = (t, sobre) => { d.rect(x + p, k, iw, 21, sobre ? { stroke: '#767676', lw: .8, radius: Math.min(10.5, conf.arrondi * .42) } : { fill: conf.couleur, radius: Math.min(10.5, conf.arrondi * .42) }); const s = d.fit(t, iw - 10, 8.2, true, 4.5); d.str(t, x + w / 2, k + 10.5 + s * .35, { size: s, bold: true, align: 'center', color: sobre ? '#222222' : conf.encre }); k += 27; };
    const titre = t => { k += d.block(t, x + p, k, iw, { size: 10.5, bold: true, lh: 1.15 }) + 7; };
    if (n === 1) { titre(l.titre); champ(l.prenom, 'Marie'); champ(l.nomf, 'Dupont'); champ(l.ref, '1042'); champ(l.email, 'marie@exemple.fr'); k += 3; bouton(l.suite); }
    else {
      titre(n === 2 ? l.relire : l.ok);
      if (n === 3) k += d.block((conf.envoi.type === 'mail' ? l.okLocal : (conf.envoi.manuel ? l.okManuel : l.okMail) + ' marie@exemple.fr.'), x + p, k, iw, { size: z + .3, lh: 1.35 }) + 6;
      const y0 = k, rows = [[l.dest, c.site.length > 30 ? c.site.slice(0, 28) + '…' : c.site], [l.de, 'Marie Dupont'], [l.ref, '1042'], ['E-mail', 'marie@exemple.fr']]; let q = k + 7; const corps = []; const add = f => corps.push(f);
      const ph = d.measure(l.phrase, iw - 14, { size: z + .3, lh: 1.35 }); add(() => d.block(l.phrase, x + p + 7, y0 + 7, iw - 14, { size: z + .3, lh: 1.35 })); q += ph + 4;
      rows.forEach(r => { const yy = q; const v = d.measure(r[1], iw * .5, { size: z, bold: true, lh: 1.3 }), hh = Math.max(9, v, d.measure(r[0], iw * .36, { size: z, lh: 1.3 })); add(() => { d.block(r[0], x + p + 7, yy, iw * .36, { size: z, color: C.doux, lh: 1.3 }); d.block(r[1], x + p + 9 + iw * .38, yy, iw * .5, { size: z, bold: true, lh: 1.3 }); }); q += hh + 2; });
      if (n === 3) { const yy = q + 2; add(() => d.block(l.envoye + ' 24/12/2026 ' + l.a + ' 09:14', x + p + 7, yy, iw - 14, { size: z, bold: true })); q += 13; }
      d.rect(x + p, y0, iw, q - y0 + 4, { fill: C.blanc, stroke: '#767676', lw: .7, radius: 4 }); corps.forEach(f => f()); k = q + 13;
      if (n === 2) { bouton(l.confirmer); bouton(l.modifier, true); } else bouton(l.copie, true);
    }
  }

  function blocs(d, b, o = {}) {
    const sz = o.size || 9.8;
    for (let i = 0; i < b.length; i++) { const x = b[i], suit = b[i + 1];
      if (/^h/.test(x[0]) && suit && suit[0] === 'p' && !d.space(34 + Math.min(75, d.measure(suit[1], d.W, { size: sz, lh: 1.46 })))) d.addPage(); // un titre ne reste jamais seul en bas de page
      if (x[0] === 'h') d.h2(x[1]); else if (x[0] === 'h3') d.h3(x[1]);
      else if (x[0] === 'p') { const hh = d.measure(x[1], d.W, { size: sz, lh: 1.46 }); if (!d.space(hh) && (hh < 75 || !d.space(hh * .5))) d.addPage(); d.text(x[1], { size: sz, lh: 1.46, after: 6 }); }
      else if (x[0] === 'ul') d.list(x[1], { size: sz }); else if (x[0] === 'ol') d.list(x[1], { size: sz, ordered: true });
      else if (x[0] === 'table') d.table({ cols: x[1].map((l, i) => ({ w: x[3][i], label: l, bold: i === 0 })), rows: x[2], size: 8.4, zebra: true });
      else if (x[0] === 'box') encadre(d, x[1], x[2]);
    }
  }
  /* hauteur estimée d'une suite de blocs : un texte court n'est pas coupé pour deux lignes */
  const haut = (d, b, sz = 9.8) => b.reduce((h, x) => h + (x[0] === 'h' ? 34 : x[0] === 'p' ? d.measure(x[1], d.W, { size: sz, lh: 1.46 }) + 6 : x[0] === 'table' ? 30 + x[2].reduce((t, l) => t + 10 + Math.max(...l.map((v, i) => d.measure(v, d.W * x[3][i] - 12, { size: 8.4, lh: 1.32, bold: i === 0 }))), 0) : 60), 0);
  function encadre(d, titre, paras) { // encadré réglementaire, coupé proprement d'une page à l'autre
    const pad = 11, w = d.W, x = d.m.l, sz = 8.3, o = { size: sz, lh: 1.36 }; d.gap(2); d.ensure(90);
    let debut = d.y, page = d.p; d.y += pad; d.y += d.block(titre, x + pad, d.y, w - pad * 2, { size: 9.4, bold: true }) + 4;
    const ferme = () => { page.ops.push(['r', x, debut, w, d.y - debut + 2, undefined, C.encre, .9, 4]); };
    for (const t of paras) { const h = d.measure(t, w - pad * 2, o) + 3.2; if (d.y + h > d.bottom - 6) { ferme(); d.addPage(); debut = d.y; page = d.p; d.y += pad; } d.y += d.block(t, x + pad, d.y, w - pad * 2, o) + 3.2; }
    d.y += pad - 6; ferme(); d.y += 14;
  }
  /* chapitre : pleine page par défaut ; « place » = hauteur nécessaire pour qu'il suive le précédent sur la même page */
  const partie = (d, titre, sous, o = {}) => {
    if (o.place && d.space(o.place)) { d.gap(14); const y = d.y, hh = sous ? 62 : 46; d.rect(0, y, d.p.w, hh, { fill: C.lilas }); d.str(titre, 50, y + 28, { size: d.fit(titre, d.W - 60, 18, true, 13), bold: true }); if (sous) d.str(sous, 50, y + 47, { size: 9.4 }); O.colis(d, d.p.w - 50 - 34, y + hh / 2 - 14, 34); d.mark(titre, 1); d.y = y + hh + 14; return; }
    d.addPage(o); const w = d.p.w, h = sous ? 104 : 84; d.rect(0, 0, w, h, { fill: C.lilas }); O.colis(d, w - 50 - 46, h - 60, 46); d.y = 36; const z = d.fit(titre, w - 190, 23, true, 15); d.str(titre, 50, sous ? 54 : 58, { size: z, bold: true }); if (sous) d.block(sous, 50, 66, w - 190, { size: 9.6, lh: 1.35 }); d.mark(titre, 1); d.outline[d.outline.length - 1].y = 20; d.y = h + 22; };

  O.make = (s, filigrane) => {
    const c = T.ctx(s), conf = T.widget(c), l = conf.textes[conf.langue]; T.releve(c);
    const d = new Doc({ title: `Dossier rétractation et textes légaux, ${c.site}`, author: c.nom, subject: 'Fonctionnalité de rétractation en ligne et textes légaux', watermark: filigrane, margin: { t: 54, r: 50, b: 56, l: 50 },
      theme: { ink: C.encre, muted: C.doux, accent: C.encre, soft: C.pale, line: C.trait, onAccent: C.blanc },
      footer: (d, p, n, t) => { d.str(c.site.slice(0, 60), 50, p.h - 28, { size: 8, color: C.doux }); d.str(`Page ${n} sur ${t}`, p.w - 50, p.h - 28, { size: 8, align: 'right', color: C.doux }); d.line(50, p.h - 40, p.w - 50, p.h - 40, { lw: .6 }); } });

    /* couverture */
    d.p.bare = true; const w = d.p.w, h = d.p.h; d.rect(0, 0, w, h, { fill: C.lilas });
    d.block(c.b2c ? 'Dossier rétractation et textes légaux' : 'Dossier textes légaux', 50, 62, 420, { size: 37, bold: true, lh: 1.06 });
    const zn = d.fit(c.site, 440, 17, true, 10); d.str(c.site, 50, 214, { size: zn, bold: true }); d.str(c.url || '', 50, 233, { size: 11 }); d.str(`Établi le ${c.dateTxt}`, 50, 250, { size: 11 });
    O.colis(d, 74, 334, 112); O.colis(d, 246, 361, 80); O.colis(d, 382, 348, 96); O.tapis(d, 34, 428, w - 68, 30); [96, 296, 496].forEach(x => d.rect(x, 458, 9, 40, { fill: C.encre }));
    d.path([['M', 520, 318], ['C', 546, 262, 470, 262, 420, 296]], { stroke: C.encre, lw: 3 }); d.path([['M', 432, 279], ['L', 418, 297], ['L', 441, 302]], { stroke: C.encre, lw: 3 });
    d.rect(50, 540, w - 100, 206, { fill: C.blanc, radius: 10 }); d.line(50, 592, w - 50, 592, { color: C.encre, lw: 1.2 }); d.line(w / 2 + 20, 592, w / 2 + 20, 746, { color: C.encre, lw: 1.2 });
    d.str((c.b2c ? 'Le lien que vos clients verront' : 'Textes pour clients professionnels'), 68, 571, { size: 11, bold: true }); if (c.b2c) O.pilule(d, l.acces, w - 50 - 210, 552, 196, 29, conf.couleur, conf.encre, conf.arrondi);
    d.str('Vendeur', 68, 614, { size: 9, color: C.doux }); d.block([c.nom, c.adresse, c.email, c.tel].join('\n'), 68, 620, w / 2 - 66, { size: 10, lh: 1.45, bold: false });
    const cx = w / 2 + 38; [['Plateforme', c.pfNom.slice(0, 34)], ['Clients', { b2b: 'Professionnels', mixte: 'Particuliers et professionnels' }[s.clients] || 'Particuliers'], c.b2c && ['Délai pour changer d’avis', `${c.jours} jours`], c.b2c && ['Accusé de réception', c.envoi.auto ? 'Automatique, par e-mail' : 'Envoyé par vos soins']].filter(Boolean).forEach((r, i) => { d.str(r[0], cx, 614 + i * 33, { size: 9, color: C.doux }); d.str(r[1], cx, 627 + i * 33, { size: 10.5, bold: true }); });
    d.block('Document préparé avec Rétractation Express, service privé d’aide à la rédaction. À relire et à valider par le vendeur avant publication.', 50, 770, w - 100, { size: 8.6 });

    /* sommaire et mode d'emploi */
    d.addPage(); d.toc('Sommaire'); const yToc = d.y;
    const nb = 6 + (c.b2c ? 9 : 0) + (c.b2b ? 1 : 0); d.y = yToc + nb * 21 + 8;
    d.h2('Comment utiliser ce dossier'); d.list([c.b2c && 'Installez le lien et la page de rétractation avec le guide de votre plateforme.', c.b2c && 'Faites le test en dix points, avec votre propre adresse e-mail.', 'Copiez les textes sur votre site. Ils sont aussi livrés en HTML et en texte simple.', 'Cochez la liste finale, signez la page de validation et gardez le tout.'].filter(Boolean).map(T.nb), { ordered: true });
    if (c.manque.size) d.callout(`${c.manque.size} information${c.manque.size > 1 ? 's' : ''} à compléter`, maj(T.liste([...c.manque.keys()])) + '. Elles apparaissent entre crochets dans les textes.');

    /* 1. situation. Les encarts « à savoir » se glissent sur la première page qui a la place. */
    const encarts = [(c.a('abo') || s.recurrent) && ['Vous vendez des abonnements', 'En plus du lien de rétractation, il vous faut un lien « Résilier votre contrat », gratuit et accessible sans créer de compte. Les deux servent à des choses différentes : l’un annule la commande dans les premiers jours, l’autre arrête l’abonnement plus tard.'], (c.zones.includes('ue') || c.zones.includes('monde')) && ['Vous vendez hors de France', 'Tous les pays de l’Union européenne ont la même obligation, issue de la directive (UE) 2023/2673. Si vous visez activement un autre pays, affichez le parcours dans sa langue et faites relire vos conditions de vente par un professionnel de ce pays : certaines règles locales s’ajoutent.']].filter(c.b2c ? Boolean : () => false).map(x => x.map(T.nb));
    const placer = fin => { while (encarts.length) { const [t, b] = encarts[0], hh = d.measure(b, d.W - 28, { size: 9.5 }) + 45; if (!fin && !d.space(hh)) return; d.callout(t, b); encarts.shift(); } };
    partie(d, 'Votre situation en une page', 'Ce qui s’applique à votre boutique, d’après vos réponses.');
    if (c.b2c) {
      d.text(T.nb(`${c.site} vend en ligne à des particuliers : vos clients ont ${c.jours} jours pour changer d’avis${c.exceptions.length ? ', sauf pour certains articles' : ''}. Depuis le 19 juin 2026, ils doivent pouvoir le faire sur votre site, avec une fonction gratuite, visible et disponible pendant tout le délai.`), { size: 10.5, lh: 1.5, after: 10 });
      d.table({ cols: [{ w: .24, label: 'Ce que vous vendez', bold: true }, { w: .16, label: 'Rétractation ?' }, { w: .42, label: 'Ce que cela change pour vous' }, { w: .18, label: 'Texte' }], size: 8.8, rows: (c.P.length ? c.P : [D.produits[0]]).map(p => [p.court, { text: { oui: 'Oui', non: 'Non', cond: 'Sous conditions' }[p.droit], bold: true, fill: { oui: C.lilas, non: C.blanc, cond: C.pale }[p.droit] }, T.nb(p.resume + ' ' + p.conseil), T.nb(p.art)]) });
      d.h2('Les cinq choses que la loi demande'); d.list([`Un accès clairement libellé « ${l.acces} », ou une formule aussi claire.`, 'Une déclaration en ligne : prénom et nom, identification du contrat, adresse électronique pour l’accusé.', `Une étape de confirmation libellée « ${l.confirmer} », ou une formule aussi claire.`, 'Un accusé de réception sur un support durable (l’e-mail convient), avec le contenu, la date et l’heure.', 'Une information avant l’achat : le délai, les conditions, l’existence et l’emplacement de cette fonction.'].map(T.nb), { ordered: true });
      d.callout('Et si rien n’est fait ?', T.nb('L’amende administrative peut atteindre 15 000 € pour une personne physique et 75 000 € pour une société (code de la consommation, article L. 242-13). C’est un maximum, décidé au cas par cas après un contrôle. Par ailleurs, un client mal informé de son droit peut se rétracter pendant douze mois de plus (article L. 221-20).'));
      placer();
    } else { d.text(T.nb('Vous vendez en ligne à des professionnels seulement. Le droit de rétractation des consommateurs et le bouton obligatoire ne vous concernent pas pour ces ventes. Si un particulier peut quand même commander sur votre site, vous devez lui appliquer les règles des consommateurs : filtrez les commandes ou changez votre réponse dans le questionnaire.'), { size: 10.5, lh: 1.5, after: 10 });
      d.table({ cols: [{ w: .25, label: 'Texte', bold: true }, { w: .4, label: 'Pourquoi' }, { w: .35, label: 'Si le texte manque' }], size: 9, rows: [
        ['Conditions pour les professionnels', 'Vous devez les communiquer à tout professionnel qui les demande (code de commerce, article L. 441-1).', 'Amende administrative jusqu’à 15 000 € pour une personne physique et 75 000 € pour une société.'],
        ['Mentions légales', 'Tout site professionnel doit dire qui l’édite et qui l’héberge (loi du 21 juin 2004).', 'Jusqu’à un an d’emprisonnement et 75 000 € d’amende, 375 000 € pour une société. Ce sont des maximums, prononcés par un juge.'],
        ['Politique de confidentialité', 'Toute collecte de données (commande, contact, newsletter) doit être expliquée (RGPD, article 13).', 'Sanctions de la CNIL ou contravention de 1 500 €, selon le manquement.'],
        ['Page cookies', 'Le visiteur doit savoir quels traceurs sont posés et pouvoir refuser.', 'Sanctions de la CNIL.']].map(r => r.map(T.nb)) });
      d.h2('Vos informations'); d.kv([['Vendeur', c.nom], ['Adresse', c.adresse], ['SIRET', c.siret], ['Site', c.urlTxt], ['Contact', `${c.email}, ${c.tel}`], ['Hébergeur', T.net(c.H.nom)], ['Outils utilisés', T.liste(c.outils.map(o => o.label))]]); }

    if (c.b2c) {
    /* 2. parcours */
    partie(d, 'Le parcours de vos clients', 'Trois écrans, moins d’une minute, aucun compte à créer.');
    const g = 15, ew = (d.W - g * 2) / 3, eh = 226, y0 = d.y + 18; ['Il remplit', 'Il relit et confirme', 'Il reçoit son accusé'].forEach((t, i) => { d.str(`${i + 1}. ${t}`, 50 + i * (ew + g), d.y + 9, { size: 10.5, bold: true }); ecran(d, i + 1, 50 + i * (ew + g), y0, ew, eh, conf, c); }); d.y = y0 + eh + 18;
    d.h2('Libellés livrés'); d.table({ cols: [{ w: .2, label: 'Langue', bold: true }, { w: .4, label: 'Accès' }, { w: .4, label: 'Confirmation' }], rows: Object.values(conf.textes).map(x => [x.nom, x.acces, x.confirmer]), size: 9.2 });
    d.h2('Ce que le parcours fait pour vous'); d.list([T.nb('Il demande seulement ce que le texte prévoit. Le motif n’est pas demandé : le client n’a pas à se justifier.'), conf.partiel && 'Il laisse le client choisir toute la commande ou une partie.', 'Il garde ce qui a été saisi si l’envoi échoue, et propose l’e-mail en secours.', T.nb('Il se remplit tout seul quand le lien contient le numéro de commande : …?commande=1042.'), 'Il fonctionne au clavier et avec un lecteur d’écran.', c.envoi.v === 'service' ? 'L’accusé part automatiquement si votre service de formulaires est réglé pour répondre au client.' : c.envoi.auto ? 'L’accusé part automatiquement, avec la date et l’heure de votre serveur.' : 'La demande vous parvient ; l’accusé est à envoyer par vos soins avec le modèle de ce dossier.'].filter(Boolean));

    placer();

    /* 3. installation */
    partie(d, `Installer sur ${c.pf.v === 'maison' ? 'votre site' : c.pf.v === 'tunnel' ? 'votre plateforme' : c.pf.label}`, `Envoi choisi : ${c.envoi.label.toLowerCase().replace('php', 'PHP').replace('wordpress', 'WordPress').replace('shopify', 'Shopify')}.`);
    X.guide(c).forEach((x, i) => { const hb = d.measure(x[1], d.W - 34, { size: 9.8, lh: 1.46 }) + 18; d.ensure(hb + 12); d.circle(61, d.y + 10, 11, { fill: C.lilas }); d.str(String(i + 1), 61, d.y + 14, { size: 11, bold: true, align: 'center' }); d.str(x[0], 84, d.y + 13, { size: 11, bold: true }); d.block(x[1], 84, d.y + 19, d.W - 34, { size: 9.8, lh: 1.46 }); d.y += hb + 12; });
    d.h2('Le test en dix points'); d.list(X.recette(c), { check: true, size: 9.8 });

    /* 4. textes */ partie(d, 'Conditions générales de vente', 'À publier sur une page dédiée, avec un lien en bas de toutes les pages.'); blocs(d, T.cgv(c));
    }
    if (c.b2b) { partie(d, 'Conditions pour les clients professionnels', 'À publier à la suite, ou à envoyer sur demande.', { place: 330 }); blocs(d, T.cgvPro(c)); }
    if (c.b2c) {
      partie(d, 'Informations sur la rétractation', 'Modèle d’information prévu par le code de la consommation, complété pour vous.', { place: 95 + haut(d, T.infos(c)) }); blocs(d, T.infos(c), { size: d.y + haut(d, T.infos(c)) > d.bottom ? 9.1 : 9.8 });
      partie(d, 'Formulaire type de rétractation', 'À joindre aux conditions de vente et à l’e-mail de confirmation.'); O.formulaire(d, c);
    }
    partie(d, 'Mentions légales', 'À publier sur une page dédiée, avec un lien en bas de toutes les pages.', { place: 330 }); blocs(d, T.mentions(c));
    partie(d, 'Politique de confidentialité', 'À publier sur une page distincte des conditions de vente.', { place: 330 }); blocs(d, T.confidentialite(c));
    partie(d, 'Page cookies', 'À publier sur sa propre page, avec un lien « Gérer mes cookies » si vous avez un bandeau.', { place: 95 + haut(d, T.cookies(c)) }); blocs(d, T.cookies(c));
    if (c.b2c) {
    partie(d, 'Cases à cocher et mentions courtes', 'Les phrases à copier au bon endroit de la boutique.', { place: 260 });
    { const b = T.courts(c); for (let i = 0; i < b.length;) { const t = b[i++]; const ps = []; while (i < b.length && b[i][0] === 'p') ps.push(b[i++][1]); const hh = d.measure(ps[0], d.W - 28, { size: 10, lh: 1.45 }) + 20; d.ensure(hh + 34); d.h3(t[1]); d.rect(50, d.y, d.W, hh, { fill: C.pale, radius: 5 }); d.block(ps[0], 64, d.y + 10, d.W - 28, { size: 10, lh: 1.45 }); d.y += hh + 6; ps.slice(1).forEach(q => d.text(q, { size: 9, color: C.doux })); d.gap(8); } }
    partie(d, 'Modèles d’e-mails', c.envoi.auto ? 'Les mots entre accolades sont à remplacer. L’accusé fourni se remplit tout seul.' : 'Les mots entre accolades sont à remplacer avant l’envoi.', { place: 250 });
    T.emails(c).forEach(m => { const corps = m.corps, hh = d.measure(corps, d.W - 28, { size: 9.3, lh: 1.42 }); d.ensure(Math.min(hh, 420) + 74); d.h2(m.titre); d.text('Quand : ' + min(m.quand) + '.', { size: 9, color: C.doux, after: 3 }); if (m.objet) d.text('Objet : ' + m.objet, { size: 9.5, bold: true, after: 5 }); d.rect(50, d.y, d.W, hh + 20, { stroke: C.trait, lw: 1, radius: 5 }); d.block(corps, 64, d.y + 10, d.W - 28, { size: 9.3, lh: 1.42 }); d.y += hh + 32; });

    /* 5. organisation */
    partie(d, 'Traiter une rétractation, jour par jour', 'Fiche à garder près du poste où arrivent les demandes.');
    { const x1 = 66, x2 = d.p.w - 66, y = d.y + 30; d.line(x1, y, x2, y, { color: C.encre, lw: 2.5 }); [['Jour 0', 'Déclaration confirmée'], ['Jour 0 ou 1', 'Accusé envoyé'], ['Avant jour 14', c.biens ? 'Le client renvoie' : 'Vérification'], ['Jour 14', c.biens ? 'Remboursement*' : 'Remboursement']].forEach((t, i) => { const x = x1 + (x2 - x1) * i / 3, al = i === 0 ? 'left' : i === 3 ? 'right' : 'center', xx = i === 0 ? x - 10 : i === 3 ? x + 10 : x; d.circle(x, y, 9, { fill: C.lilas, stroke: C.encre, lw: 2 }); d.str(t[0], xx, y - 18, { size: 10, bold: true, align: al }); d.str(t[1], xx, y + 26, { size: 9.2, align: al }); }); d.y = y + 40; if (c.biens) d.text(T.nb('* Vous pouvez attendre d’avoir reçu l’article, ou la preuve de son envoi. Le premier des deux compte.'), { size: 8.6, color: C.doux, after: 8 }); }
    d.list([T.nb('Ouvrez la demande et notez-la dans le registre : numéro, date, heure, commande.'), 'Retrouvez la commande. Si le numéro est faux, demandez une précision, sans changer la date de la déclaration.', c.exceptions.length ? 'Vérifiez article par article si une exception s’applique et si elle était annoncée avant l’achat. Dans le doute, acceptez.' : 'Vérifiez que la déclaration est arrivée dans le délai. Dans le doute, acceptez.', 'Envoyez l’accusé si votre site ne l’a pas fait.', c.biens && 'À l’arrivée du colis, contrôlez l’article et prenez des photos s’il est abîmé.', c.biens ? 'Remboursez les articles et la livraison standard, par le même moyen de paiement.' : 'Remboursez par le même moyen de paiement.', 'Envoyez l’e-mail de remboursement et complétez le registre.'].filter(Boolean), { ordered: true });
    d.h2('Si le remboursement tarde'); d.text(T.nb('La somme due augmente automatiquement (article L. 242-4 du code de la consommation) :'), { size: 9.8 });
    d.table({ cols: [{ w: .6, label: 'Retard après la date limite' }, { w: .4, label: 'Majoration', bold: true }], size: 9.2, rows: [['Jusqu’à 10 jours', 'Intérêt au taux légal'], ['De 10 à 20 jours', '5 %'], ['De 20 à 30 jours', '10 %'], ['De 30 à 60 jours', '20 %'], ['De 60 à 90 jours', '50 %'], ['Au-delà', '5 points de plus par mois, jusqu’au prix du produit']].map(r => r.map(T.nb)) });
    partie(d, 'Registre des rétractations', 'À imprimer ou à recopier dans un tableur. La première ligne est un exemple.', { landscape: true });
      d.table({ cols: [{ w: .12, label: 'Reçue le (date, heure)' }, { w: .1, label: 'Commande' }, { w: .16, label: 'Client' }, { w: .18, label: 'Articles' }, { w: .11, label: 'Accusé envoyé' }, { w: .11, label: 'Colis reçu' }, { w: .11, label: 'Remboursé le' }, { w: .11, label: 'Montant' }], grid: true, size: 9, minH: 27, rows: [['24/12/2026 09:14', '1042', 'Marie Dupont', 'Toute la commande', '24/12/2026', '02/01/2027', '04/01/2027', '64,90 €'].map(t => ({ text: t, color: C.doux })), ...Array.from({ length: 10 }, () => Array(8).fill(''))] }); }
    partie(d, 'Liste de contrôle avant mise en ligne', 'Cochez chaque ligne après l’avoir vérifiée vous-même.');
    T.checklist(c).forEach(g => { d.ensure(70); d.h2(g.t); d.list(g.l, { check: true, size: 10, lh: 1.42 }); });
    partie(d, 'Sources, limites et validation', '', { place: 420 }); placer(true);
    d.h2('Textes utilisés'); d.list([c.b2c && 'Code de la consommation, articles L. 221-5 (information), L. 221-18 à L. 221-28 (rétractation), D. 221-5 (fonctionnalité en ligne), R. 221-1 et R. 221-3 (modèles), L. 242-4, L. 242-10 et L. 242-13 (sanctions).', 'Ordonnance n° 2026-2 et décret n° 2026-3 du 5 janvier 2026 ; directive (UE) 2023/2673.', c.b2c && 'Code de la consommation, articles D. 211-2 à D. 211-4 (encadrés sur les garanties), L. 616-1 (médiateur).', 'Loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (mentions légales) ; RGPD, article 13 ; lignes directrices de la CNIL sur les cookies.', c.b2b && 'Code de commerce, articles L. 441-1, L. 441-10 et D. 441-5.'].filter(Boolean).map(T.nb), { size: 9.6 });
    d.text('Textes vérifiés en décembre 2026. Les liens vers chaque source sont sur la page « Aide » du site Rétractation Express.', { size: 9.2, color: C.doux });
    d.h2('Ce que ce dossier ne fait pas'); d.text(T.nb('Rétractation Express est un service privé d’aide à la rédaction. Ce dossier n’est ni un conseil juridique personnalisé, ni une garantie de conformité. Il dépend de l’exactitude de vos réponses et de ce que vous faites vraiment. Faites relire vos textes par un avocat si vous vendez des produits réglementés (alcool, santé, alimentation spécialisée), si vous visez plusieurs pays, si vous êtes une place de marché, ou en cas de litige.'), { size: 9.8, lh: 1.48 });
    d.h2('Validation par le vendeur'); d.text('J’ai relu ce dossier, corrigé ce qui devait l’être et vérifié que les textes correspondent au fonctionnement réel de ma boutique.', { size: 9.8, after: 10 });
    d.signatures([{ title: 'Nom et fonction', sub: c.directeur.startsWith('[') ? '' : c.directeur }, { title: 'Date et signature' }], 84);
    if (d.outline.filter(e => e.lvl === 1).length > nb) console.warn('sommaire trop court');
    return d;
  };
  const min = x => x ? x[0].toLowerCase() + x.slice(1) : '', maj = x => x ? x[0].toUpperCase() + x.slice(1) : '';

  /* formulaire type, mis en page pour être imprimé et rempli */
  O.formulaire = (d, c) => {
    const f = T.formulaire(c)[0][1], w = d.W, y0 = d.y, x = 50; let y = y0 + 16; const b = (t, o) => { y += d.block(t, x + 18, y, w - 36, Object.assign({ size: 10.5, lh: 1.45 }, o)) + 9; };
    b(f[0]); b(f[1], { bold: true }); b(f[2]); const ligne = (n = 1) => { for (let i = 0; i < n; i++) { y += 18; d.line(x + 18, y, x + w - 18, y, { color: C.encre, lw: .6 }); } y += 13; }; y -= 4; ligne(2);
    [[f[4], 1], [f[5], 1], [f[6], 2]].forEach(([t, n]) => { d.str(t, x + 18, y + 8, { size: 10.5 }); if (n === 1) { d.line(x + 24 + d.textWidth(t, 10.5), y + 10, x + w - 18, y + 10, { color: C.encre, lw: .6 }); y += 27; } else { y += 8; ligne(2); } });
    b(f[7]); y += 44; d.str(f[8], x + 18, y + 8, { size: 10.5 }); d.line(x + 54, y + 10, x + 220, y + 10, { color: C.encre, lw: .6 }); y += 30; b(f[9], { size: 9 }); d.rect(x, y0, w, y - y0 + 6, { stroke: C.encre, lw: 1.1, radius: 5 }); d.y = y + 18;
    if (c.page && !c.page.startsWith('[')) d.text(T.nb(`Vous pouvez aussi vous rétracter en ligne, sans imprimer : ${c.page}`), { size: 9.6, color: C.doux }); return d;
  };

  /* accusé de réception au format ticket (héros de l'accueil) : un vrai document rendu par le kit */
  O.ticket = o => {
    const d = new Doc({ margin: { t: 14, r: 14, b: 14, l: 14 }, theme: { ink: C.encre, muted: C.doux, accent: C.encre, soft: C.pale, line: C.trait } }); d.pages = []; d.addPage({ size: [230, 300], bare: true });
    O.colis(d, 95, 16, 40); d.y = 66; d.text('Accusé de réception', { size: 13, bold: true, align: 'center', after: 2 }); d.text('Votre rétractation est enregistrée', { size: 8.5, align: 'center', color: C.doux, after: 8 }); d.line(14, d.y, 216, d.y, { color: C.encre, dash: 2, lw: 1 }); d.y += 8;
    d.table({ cols: [{ w: .42 }, { w: .58, bold: true }], plain: true, size: 8.6, py: 3.4, px: 2, after: 6, rows: [['Vendeur', o.vendeur], ['Client', o.client], ['Commande', o.commande], ['Envoyée le', o.date], ['Accusé pour', o.email]] });
    d.text(T.nb('« Je vous notifie ma rétractation du contrat portant sur cette commande. »'), { size: 8.6, after: 6, lh: 1.35 }); d.line(14, d.y, 216, d.y, { color: C.encre, dash: 2, lw: 1 }); d.y += 7; d.text('Remboursement au plus tard le', { size: 8.4, align: 'center', color: C.doux, after: 0 }); d.text(o.limite, { size: 12, bold: true, align: 'center', after: 0 }); return d;
  };
})(typeof window !== 'undefined' ? window : globalThis);
