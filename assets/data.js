/* data.js — connaissances métier : ce que vous vendez, exceptions de l'article L. 221-28, plateformes, outils, paiements. */
(function (root) {
  'use strict';
  const D = root.DATA = {};

  D.formes = [
    { v: 'micro', label: 'Micro-entreprise', desc: 'Auto-entrepreneur', ei: true },
    { v: 'ei', label: 'Entreprise individuelle', desc: 'Au réel', ei: true },
    { v: 'sasu', label: 'SASU ou SAS', desc: 'Société par actions simplifiée' },
    { v: 'eurl', label: 'EURL ou SARL', desc: 'Société à responsabilité limitée' },
    { v: 'asso', label: 'Association', desc: 'Loi 1901' },
    { v: 'autre', label: 'Autre société', desc: 'SA, SNC, coopérative…' }
  ];
  D.formeTexte = { micro: 'entrepreneur individuel (micro-entreprise)', ei: 'entrepreneur individuel', sasu: 'société par actions simplifiée', eurl: 'société à responsabilité limitée', asso: 'association régie par la loi du 1er juillet 1901', autre: 'société' };

  /* droit : 'oui' = rétractation possible ; 'non' = exception ; 'cond' = exception seulement si des conditions sont remplies */
  D.produits = [
    { v: 'standard', label: 'Produits neufs ou d’occasion, non personnalisés', desc: 'Vêtements, déco, bijoux, high-tech, jouets…', court: 'Produits standards', droit: 'oui', art: 'L. 221-18',
      resume: 'Rétractation possible, même en soldes, même déballés.', cgv: null,
      conseil: 'Un article essayé ou déballé reste retournable. Vous pouvez seulement retenir la perte de valeur due à un usage qui dépasse le simple essai.' },
    { v: 'perso', label: 'Produits personnalisés ou sur mesure', desc: 'Gravure, prénom brodé, dimensions du client…', court: 'Produits personnalisés', droit: 'non', art: 'L. 221-28, 3°',
      resume: 'Pas de rétractation si l’objet est fabriqué selon les indications du client ou nettement personnalisé.',
      cgv: 'les biens confectionnés selon les spécifications du client ou nettement personnalisés',
      conseil: 'Choisir une couleur ou une taille dans votre catalogue n’est pas une personnalisation : ces articles restent retournables.' },
    { v: 'perissable', label: 'Produits frais ou périssables', desc: 'Fromage, fleurs coupées, plats préparés…', court: 'Produits périssables', droit: 'non', art: 'L. 221-28, 4°',
      resume: 'Pas de rétractation si le produit s’abîme ou se périme rapidement.',
      cgv: 'les biens susceptibles de se détériorer ou de se périmer rapidement',
      conseil: 'Une conserve, un thé ou un vin avec une longue date ne sont pas concernés : ils restent retournables.' },
    { v: 'hygiene', label: 'Produits scellés d’hygiène ou de santé', desc: 'Cosmétiques, sous-vêtements scellés, piercings…', court: 'Hygiène et santé (scellés)', droit: 'cond', art: 'L. 221-28, 5°',
      resume: 'Rétractation possible tant que le sceau est intact. Perdue si le client l’ouvre et que l’hygiène empêche la revente.',
      cgv: 'les biens qui ont été descellés par le client après la livraison et qui ne peuvent être renvoyés pour des raisons d’hygiène ou de protection de la santé',
      conseil: 'Il faut un vrai sceau, visible. La Cour de justice de l’UE a jugé en 2019 qu’un matelas déballé restait retournable, comme un vêtement (affaire C-681/17).' },
    { v: 'audio', rare: true, label: 'CD, DVD, jeux ou logiciels en boîte', desc: 'Vendus scellés', court: 'CD, DVD, logiciels en boîte', droit: 'cond', art: 'L. 221-28, 9°',
      resume: 'Rétractation possible tant que l’emballage scellé n’est pas ouvert.',
      cgv: 'les enregistrements audio ou vidéo ou les logiciels informatiques fournis scellés et descellés par le client après la livraison',
      conseil: 'Un livre papier n’entre pas dans cette exception : il reste retournable.' },
    { v: 'numerique', label: 'Contenu numérique à télécharger', desc: 'E-book, modèle, fichier, vidéo en accès immédiat…', court: 'Contenu numérique', droit: 'cond', art: 'L. 221-28, 13°',
      resume: 'Rétractation possible, sauf si le client a demandé l’accès immédiat ET reconnu qu’il perd son droit.',
      cgv: 'la fourniture d’un contenu numérique sans support matériel dont l’exécution a commencé avant la fin du délai de rétractation, lorsque le client a donné son accord préalable exprès, a reconnu perdre son droit de rétractation et a reçu la confirmation de cet accord',
      conseil: 'Sans la case à cocher dédiée et la confirmation par e-mail, le client garde son droit, même s’il a déjà téléchargé le fichier.' },
    { v: 'service', label: 'Services, coaching, formation accompagnée', desc: 'Prestations, rendez-vous, abonnement à un service en ligne…', court: 'Services et formations', droit: 'cond', art: 'L. 221-25 et L. 221-28, 1°',
      resume: 'Rétractation possible 14 jours après la commande. Perdue seulement si le service est entièrement exécuté, à la demande expresse du client.',
      cgv: 'les services pleinement exécutés avant la fin du délai de rétractation, dont l’exécution a commencé avec l’accord préalable et exprès du client et sa reconnaissance de la perte de son droit une fois le service pleinement exécuté',
      conseil: 'Si le service a commencé à la demande du client et qu’il se rétracte en cours de route, il ne vous doit que la part déjà fournie.' },
    { v: 'abo', label: 'Box ou livraisons régulières', desc: 'Abonnement avec un colis chaque mois', court: 'Abonnements et box', droit: 'oui', art: 'L. 221-18',
      resume: 'Rétractation possible 14 jours après la réception du premier colis.', cgv: null,
      conseil: 'Ne confondez pas : la rétractation annule tout au début du contrat, la résiliation arrête l’abonnement plus tard. Il vous faut les deux parcours.' },
    { v: 'date', rare: true, label: 'Réservation à une date précise', desc: 'Hébergement, restaurant, spectacle, loisir…', court: 'Réservations datées', droit: 'non', art: 'L. 221-28, 12°',
      resume: 'Pas de rétractation pour l’hébergement, le transport de biens, la location de voiture, la restauration ou les loisirs fournis à une date ou une période précise.',
      cgv: 'les prestations d’hébergement (autres que résidentiel), de transport de biens, de location de voitures, de restauration ou de loisirs qui doivent être fournies à une date ou à une période déterminée',
      conseil: 'Un bon cadeau sans date fixée ne rentre pas dans cette exception.' },
    { v: 'presse', rare: true, label: 'Journaux et magazines au numéro', desc: 'Hors abonnement', court: 'Presse au numéro', droit: 'non', art: 'L. 221-28, 10°',
      resume: 'Pas de rétractation pour un numéro vendu seul. L’abonnement, lui, reste annulable.',
      cgv: 'les journaux, périodiques ou magazines, sauf pour les contrats d’abonnement à ces publications',
      conseil: 'L’exception ne vaut pas pour un abonnement à une revue.' },
    { v: 'melange', rare: true, label: 'Produits qui se mélangent après livraison', desc: 'Fioul, vrac versé dans une cuve…', court: 'Produits mélangés', droit: 'cond', art: 'L. 221-28, 6°',
      resume: 'Pas de rétractation une fois le produit mélangé de façon indissociable.',
      cgv: 'les biens qui, après avoir été livrés et de par leur nature, sont mélangés de manière indissociable avec d’autres articles',
      conseil: 'Tant que le mélange n’a pas eu lieu, le client peut se rétracter.' }
  ];
  D.produit = v => D.produits.find(p => p.v === v);

  D.plateformes = [
    { v: 'shopify', label: 'Shopify', envoi: 'shopify', heb: ['Shopify Inc.', '151 rue O’Connor, rez-de-chaussée, Ottawa (Ontario) K2P 2L8, Canada'] },
    { v: 'woo', label: 'WooCommerce', desc: 'WordPress', envoi: 'wp' },
    { v: 'presta', label: 'PrestaShop', envoi: 'php' },
    { v: 'wix', label: 'Wix', envoi: 'service' },
    { v: 'tunnel', label: 'Systeme.io, Podia, Kajabi…', desc: 'Tunnel de vente, plateforme de formation', envoi: 'service' },
    { v: 'maison', label: 'Site fait maison ou autre', desc: 'Hébergement avec PHP, ou site statique', envoi: 'php' }
  ];
  D.plateforme = v => D.plateformes.find(p => p.v === v) || D.plateformes[5];

  D.envois = {
    wp: { v: 'wp', label: 'Extension WordPress fournie', desc: 'Accusé automatique par e-mail, demandes rangées dans votre administration.', auto: true },
    php: { v: 'php', label: 'Fichier PHP fourni', desc: 'À déposer sur votre hébergement. Accusé automatique par e-mail et registre.', auto: true },
    shopify: { v: 'shopify', label: 'Formulaire de contact Shopify', desc: 'Rien à payer. Vous recevez la demande par e-mail et vous envoyez l’accusé vous-même.', auto: false },
    service: { v: 'service', label: 'Service de formulaires', desc: 'Formspree, Make, Zapier, n8n… L’accusé est automatique si votre service sait répondre par e-mail.', auto: true },
    mail: { v: 'mail', label: 'E-mail du client', desc: 'Dépannage sans serveur : le message s’ouvre tout prêt, le client doit encore l’envoyer.', auto: false }
  };
  D.envoisPour = p => ({ shopify: ['shopify', 'service', 'mail'], woo: ['wp', 'php', 'service'], presta: ['php', 'service', 'mail'], wix: ['service', 'mail'], tunnel: ['service', 'mail'], maison: ['php', 'service', 'mail'] }[p] || ['php', 'service', 'mail']).map(k => D.envois[k]);

  D.zones = [{ v: 'fr', label: 'France métropolitaine' }, { v: 'dom', label: 'Outre-mer' }, { v: 'ue', label: 'Autres pays de l’UE' }, { v: 'monde', label: 'Reste du monde' }];
  D.paiements = ['Carte bancaire', 'PayPal', 'Apple Pay ou Google Pay', 'Paiement en plusieurs fois', 'Virement', 'Chèque'];
  D.transports = ['Colissimo', 'Mondial Relay', 'Chronopost', 'Lettre suivie', 'Point relais', 'Transporteur pour gros colis', 'Retrait sur place'];

  /* outils : ce qu'ils font, base légale et effet sur les cookies */
  D.outils = [
    { v: 'ga', label: 'Google Analytics', cat: 'stats', qui: 'Google', but: 'mesurer la fréquentation du site', consent: true },
    { v: 'matomo', label: 'Matomo (réglage sans consentement)', cat: 'stats', qui: 'Matomo', but: 'mesurer la fréquentation du site de façon anonyme', consent: false },
    { v: 'pshop', label: 'Statistiques de la plateforme', cat: 'stats', qui: 'la plateforme de la boutique', but: 'mesurer la fréquentation et les ventes', consent: true },
    { v: 'meta', label: 'Pixel Facebook ou Instagram', cat: 'pub', qui: 'Meta', but: 'mesurer et cibler la publicité', consent: true },
    { v: 'tiktok', label: 'Pixel TikTok', cat: 'pub', qui: 'TikTok', but: 'mesurer et cibler la publicité', consent: true },
    { v: 'gads', label: 'Google Ads', cat: 'pub', qui: 'Google', but: 'mesurer et cibler la publicité', consent: true },
    { v: 'pin', label: 'Pinterest', cat: 'pub', qui: 'Pinterest', but: 'mesurer et cibler la publicité', consent: true },
    { v: 'news', label: 'Newsletter', cat: 'mail', qui: 'le service d’envoi de la newsletter', but: 'envoyer des nouvelles et des offres par e-mail', consent: true },
    { v: 'chat', label: 'Chat en ligne', cat: 'chat', qui: 'le service de messagerie du site', but: 'répondre aux questions en direct', consent: true },
    { v: 'avis', label: 'Service d’avis clients', cat: 'avis', qui: 'le service d’avis', but: 'recueillir et publier l’avis des clients', consent: false },
    { v: 'compte', label: 'Comptes clients', cat: 'compte', qui: '', but: 'permettre aux clients de suivre leurs commandes', consent: false }
  ];
  D.outil = v => D.outils.find(o => o.v === v);

  D.couleurs = [['#ff5b47', 'Corail'], ['#2c0a33', 'Prune'], ['#1f6feb', 'Bleu'], ['#0b7a4b', 'Vert'], ['#ffc53d', 'Jaune'], ['#1a1a1a', 'Noir'], ['#d6336c', 'Framboise'], ['#6d5dfc', 'Violet']];

  /* Entreprises fictives pour « Remplir avec un exemple » et la page exemple */
  D.exemples = {
    mode: { ent: { nom: 'Atelier Pomme de Pluie', siret: '', adresse: '14 rue du Lavoir', cp: '35000', ville: 'Rennes' }, forme: 'sasu', capital: '2000', rcs: 'Rennes', immat: '000 000 000', tva: '', email: 'bonjour@pommedepluie.example', tel: '02 00 00 00 00', directeur: 'Camille Exemple',
      site: { nom: 'Pomme de Pluie', url: 'www.pommedepluie.example' }, plateforme: 'woo', clients: 'b2c', zones: ['fr', 'dom', 'ue'], hebergeur: { nom: 'OVH SAS', adresse: '2 rue Kellermann, 59100 Roubaix, France', tel: '' },
      produits: ['standard', 'perso', 'hygiene', 'numerique'], numMode: ['fois'], persoDesc: 'imperméables brodés au prénom de l’enfant', activite: 'vêtements de pluie et accessoires pour enfants', 
      liv: { modes: ['Colissimo', 'Mondial Relay'], prep: 2, delai: 6, frais: '4,90 € en point relais, 6,90 € à domicile', franco: 80, lieu: false }, ret: { delai: 30, frais: 'client', cout: '4,90 €', partiel: true, memeAdresse: true, echange: true },
      pay: ['Carte bancaire', 'PayPal', 'Paiement en plusieurs fois'], med: { choisi: true, nom: 'Médiation Exemple Conso', adresse: '1 place de l’Exemple, 75000 Paris', site: 'www.mediation.example' }, garantie: false, rep: true, idu: 'FR000000_01EXEM (emballages)', outils: ['ga', 'meta', 'news', 'compte'], emailRgpd: '', newsNom: 'Brevo',
      langue: ['fr', 'en'], couleur: '#ff5b47', arrondi: 12, envoi: 'wp', page: 'www.pommedepluie.example/retractation' },
    formation: { ent: { nom: 'Lina Exemple', siret: '', adresse: '3 impasse des Tilleuls', cp: '69007', ville: 'Lyon' }, forme: 'micro', immat: '000 000 000', email: 'lina@photofacile.example', tel: '04 00 00 00 00', directeur: 'Lina Exemple', site: { nom: 'Photo Facile', url: 'photofacile.example' }, plateforme: 'tunnel', clients: 'mixte', zones: ['fr', 'ue'], hebergeur: { nom: '', adresse: '', tel: '' },
      produits: ['numerique', 'service'], numMode: ['duree'], numPeriode: '12 mois', activite: 'cours de photo en ligne', liv: {}, ret: { delai: 14, partiel: false }, pay: ['Carte bancaire'], med: { choisi: false }, garantie: false, rep: false, outils: ['news'], langue: ['fr'], couleur: '#6d5dfc', arrondi: 30, envoi: 'service', page: 'photofacile.example/retractation' }
  };
  D.vide = { ent: {}, site: {}, hebergeur: {}, liv: {}, ret: {}, med: {} };

  D.liens = {
    d2215: ['Code de la consommation, article D. 221-5', 'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000053303365'],
    decret: ['Décret n° 2026-3 du 5 janvier 2026', 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053298978'],
    directive: ['Directive (UE) 2023/2673, article 11 bis ajouté à la directive 2011/83/UE', 'https://eur-lex.europa.eu/legal-content/FR/TXT/HTML/?uri=OJ:L_202302673'],
    sp: ['Service-Public : droit de rétractation du consommateur', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F10485'],
    spPro: ['Service-Public Entreprendre : règles du commerce en ligne', 'https://entreprendre.service-public.gouv.fr/vosdroits/F23455'],
    spMentions: ['Service-Public Entreprendre : mentions obligatoires d’un site', 'https://entreprendre.service-public.gouv.fr/vosdroits/F37351'],
    spMediation: ['Service-Public Entreprendre : médiation de la consommation', 'https://entreprendre.service-public.gouv.fr/vosdroits/F33338'],
    cnil: ['CNIL : questions-réponses sur les cookies', 'https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/faq']
  };
})(typeof window !== 'undefined' ? window : globalThis);
