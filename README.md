# Rétractation Express

Site statique qui aide un petit e-commerçant à créer la fonctionnalité de rétractation en ligne (code de la consommation, articles L. 221-21 et D. 221-5) et ses textes légaux : bouton et parcours prêts à installer, CGV, mentions légales, confidentialité, cookies, formulaire type, e-mails, guide d'installation. Tout se passe dans le navigateur ; aucune réponse n'est envoyée.

## Lancer en local

    python3 -m http.server 8000      # puis http://localhost:8000

La racine se sert telle quelle. Pour modifier une page, changer `tools/src/<page>.html` (ou la mise en page dans `tools/build.mjs`) puis :

    node tools/build.mjs

## Où est quoi

- `assets/data.js` : produits, exceptions de l'article L. 221-28, plateformes, outils, exemples fictifs
- `assets/textes.js` : CGV, mentions, confidentialité, cookies, e-mails, liste de contrôle
- `assets/widget.js` : le parcours de rétractation, le même dans l'aperçu et dans les fichiers livrés, et ses six langues
- `assets/code.js` : fichiers livrés (extension WordPress, section Shopify, PHP, HTML) et archive ZIP
- `assets/doc.js` : dossier PDF, formulaire type et accusé de l'accueil
- `assets/delai-calcul.js` : calcul des délais ; `assets/creer.js`, `test.js`, `delai.js`… : une page chacun
- `kit/`, `functions/` : moteur commun et paiement Stripe (Cloudflare Pages Functions)

## Ouvrir le site

1. Remplir `editeur` dans `config.js` (nom, statut, SIRET, adresse, e-mail, téléphone, directeur).
2. Garder les mêmes offres dans `config.js` et `functions/_lib/offres.js`.
3. Ajouter `STRIPE_SECRET_KEY` dans Cloudflare Pages.
4. `node tools/lancer.mjs https://votre-domaine.fr` : active le paiement, retire le noindex, crée le plan du site. Ne pas relancer `tools/build.mjs` ensuite sans refaire cette étape.
5. Relire les textes réglementaires de `assets/textes.js` sur Légifrance (annexes R. 221-1, R. 221-3, D. 211-2, D. 211-3 et D. 211-4), puis une fois par an.
