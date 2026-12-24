// node tools/build.mjs : assemble tools/src/*.html (contenu) et la mise en page commune en pages à la racine
import fs from 'node:fs'; import path from 'node:path'; import { illus } from './illus.mjs';
const ici = path.dirname(new URL(import.meta.url).pathname), src = ici + '/src/', racine = ici + '/../';
const CSS = ['assets/fonts/fonts.css', 'kit/kit.css', 'assets/site.css'];
const NAV = [['exemple.html', 'Voir un exemple'], ['outils.html', 'Outils gratuits'], ['guides.html', 'Guides'], ['aide.html', 'Aide']];
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const icone = s => illus[s] || (() => { throw new Error('illustration inconnue ' + s); })();
const pages = fs.readdirSync(src).filter(f => f.endsWith('.html')).map(f => { const t = fs.readFileSync(src + f, 'utf8'), m = t.match(/^<!--(\{[\s\S]*?\})-->\n/); return { f, ...JSON.parse(m[1]), corps: t.slice(m[0].length) }; });
const guides = pages.filter(p => p.guide).sort((a, b) => a.ordre - b.ordre);
const rayon = (l, sauf) => `<ul class="rayon" data-stagger="60" data-kind="left">${l.filter(p => p.f !== sauf).map(p => `<li><a href="${p.f}"><b>${p.court}</b><span>${p.resume}</span>${icone(p.illus)}</a></li>`).join('')}</ul>`;
const entete = () => `<a class="passe" href="#contenu">Aller au contenu</a>
<header class="haut" data-header><a class="marque" href="index.html">${icone('logo')}<span>Rétractation<br>Express</span></a>
<button class="bascule" type="button" data-menu aria-expanded="false" aria-controls="menu" aria-label="Menu"><span></span></button>
<nav class="menu" id="menu" data-nav aria-label="Navigation principale">${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a class="k-btn" href="creer.html">Créer mon bouton</a></nav></header>`;
const pied = () => `<footer class="bas"><div class="bord" aria-hidden="true"></div><div class="dedans"><div><a class="marque" href="index.html">${icone('logo')}<span>Rétractation<br>Express</span></a><p class="petit">Service privé d’aide à la rédaction pour les boutiques en ligne. Nous ne sommes ni un cabinet d’avocats, ni un service de l’État.</p></div>
<nav aria-label="Le service"><h2>Le service</h2><ul><li><a href="creer.html">Créer mon bouton</a></li><li><a href="exemple.html">Voir un exemple</a></li><li><a href="index.html#prix">Prix</a></li><li><a href="retrouver.html">Retrouver mon achat</a></li></ul></nav>
<nav aria-label="Outils et guides"><h2>Gratuit</h2><ul><li><a href="test.html">Tester mon site</a></li><li><a href="delai.html">Calculer un délai</a></li><li><a href="formulaire.html">Formulaire type</a></li><li><a href="guides.html">Tous les guides</a></li></ul></nav>
<nav aria-label="Informations"><h2>Informations</h2><ul><li><a href="aide.html">Aide et questions</a></li><li><a href="mentions-legales.html">Mentions légales</a></li><li><a href="cgv.html">Conditions de vente</a></li><li><a href="confidentialite.html">Confidentialité</a></li></ul></nav></div>
<p class="mentions">Vos réponses restent dans votre navigateur. Aucun compte, aucun cookie publicitaire. Textes vérifiés en décembre 2026.</p></footer>`;
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
for (const p of pages) {
  let c = p.corps, json = '';
  c = c.replace(/\{\{illus:(\w+)\}\}/g, (_, k) => icone(k)).replace('{{guides}}', () => rayon(guides)).replace('{{outils}}', () => rayon(pages.filter(x => x.outil).sort((a, b) => a.ordre - b.ordre)));
  if (p.guide) {
    const suite = p.voir.map(f => pages.find(x => x.f === f));
    c = `<header class="page-tete"><nav class="fil" aria-label="Fil d’Ariane"><a href="index.html">Accueil</a><a href="guides.html">Guides</a></nav><div class="duo"><div><h1>${p.h1}</h1><p class="petit" style="margin:1rem 0 0">Vérifié le 24 décembre 2026. Lecture : ${p.minutes} minutes.</p></div>${icone(p.illus)}</div></header>
<div class="bande"><div class="guide"><article class="texte">${c}</article><aside aria-label="Pour aller plus loin"><div class="bloc"><h2>Votre bouton, déjà prêt</h2><p>Répondez à quelques questions et essayez-le gratuitement.</p><a class="k-btn" href="creer.html">Créer mon bouton</a></div><div class="bloc"><h2>À lire ensuite</h2><ul>${suite.map(x => `<li><a href="${x.f}">${x.court}</a></li>`).join('')}</ul></div></aside></div></div>`;
    json += ld({ '@context': 'https://schema.org', '@type': 'Article', headline: p.h1, description: p.desc, inLanguage: 'fr', datePublished: '2026-12-24', dateModified: '2026-12-24', author: { '@type': 'Organization', name: 'Rétractation Express' }, publisher: { '@type': 'Organization', name: 'Rétractation Express' }, image: 'og.png' });
  }
  c = c.replace(/<div class="rep">[\s\S]*?<\/div>/g, b => b.replace(/<a href="([^"]+)">([^<]+)<\/a>/g, '<a href="$1" aria-label="$2">$2</a>'));
  const qr = [...c.matchAll(/<details[^>]*><summary>([\s\S]*?)<\/summary><div class="rep">([\s\S]*?)<\/div><\/details>/g)].map(m => ({ '@type': 'Question', name: m[1].replace(/<[^>]+>/g, '').trim(), acceptedAnswer: { '@type': 'Answer', text: m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() } }));
  if (p.faq && qr.length) json += ld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qr });
  if (p.f === 'index.html') json += ld({ '@context': 'https://schema.org', '@type': 'Product', name: 'Pack rétractation et textes légaux', description: p.desc, image: 'og.png', brand: { '@type': 'Brand', name: 'Rétractation Express' }, offers: { '@type': 'Offer', price: '49.00', priceCurrency: 'EUR', availability: 'https://schema.org/PreOrder', url: 'creer.html' } });
  const js = ['config.js', 'kit/pdf.js', 'kit/kit.js', ...(p.js || [])], css = [...CSS, ...(p.css || [])];
  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.titre}</title>
<meta name="description" content="${esc(p.desc)}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#d9cbf7">
<meta property="og:type" content="${p.guide ? 'article' : 'website'}"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="Rétractation Express">
<meta property="og:title" content="${esc(p.titre)}"><meta property="og:description" content="${esc(p.desc)}">
<meta property="og:image" content="og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Un bouton « Renoncer au contrat ici » et un colis qui fait demi-tour sur un tapis roulant">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<style>@view-transition{navigation:auto}</style>
<link rel="preload" href="assets/fonts/dela-gothic-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
${css.map(x => `<link rel="stylesheet" href="${x}">`).join('\n')}${json ? '\n' + json : ''}
</head>
<body${p.classe ? ` class="${p.classe}"` : ''}${p.prive ? ' data-prive' : ''}>
${entete()}
<main id="contenu">
${c.trim()}
</main>
${pied()}
${js.map(x => `<script src="${x}"></script>`).join('\n')}
</body>
</html>
`.replace(/(<(?:p|li|b|h1|h2|h3|summary|span|td|th|small|figcaption|div)[^>]*>|[^<>]) ([:;!?»€%])/g, '$1\u00a0$2').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3} ?(?:\u00a0|€|euros|clients))/g, '$1\u00a0').replace(/([>\s(])([LDR])\. (?=\d{3})/g, '$1$2.\u00a0');
  fs.writeFileSync(racine + p.f, html);
}
console.log(pages.length + ' pages assemblées');
