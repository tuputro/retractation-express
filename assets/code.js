/* code.js — fabrique les fichiers à installer (page, PHP, extension WordPress, section Shopify, textes) et l'archive ZIP. */
(function (root) {
  'use strict';
  const D = root.DATA || require('./data.js'), W = root.RTX || require('./widget.js'), T = root.TEXTES || require('./textes.js'), X = root.CODE = {};
  const js = o => JSON.stringify(o, null, 2).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
  const phpS = s => "'" + String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
  const phpA = o => '[' + Object.entries(o).map(([k, v]) => `${phpS(k)} => ${phpS(v)}`).join(', ') + ']';
  const source = () => W.monter.toString().replace(/^ {2}/gm, '');
  const entete = c => `Rétractation en ligne de ${c.site}. Fabriqué le ${c.dateTxt} avec Rétractation Express. Base : code de la consommation, articles L. 221-21 et D. 221-5.`;
  const noscript = c => `<noscript><p>Votre navigateur bloque le JavaScript. Pour vous rétracter, écrivez à <a href="mailto:${T.esc(c.email)}">${T.esc(c.email)}</a> avec votre prénom, votre nom et votre numéro de commande.</p></noscript>`;

  X.fragment = (c, conf) => `<!-- ${entete(c)} -->
<div id="retractation"></div>
${noscript(c)}
<style>
${W.css}
</style>
<script>
(function () {
/* Réglages : vous pouvez changer les textes, les couleurs et l'adresse d'envoi ici. */
var REGLAGES = ${js(conf)};
/* Le parcours en deux étapes. Rien à modifier en dessous. */
var monter = ${source()};
monter(document.getElementById('retractation'), REGLAGES);
})();
</script>
`;
  X.page = (c, conf) => `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Renoncer à mon contrat | ${T.esc(c.site)}</title>
<meta name="description" content="Renoncez en ligne à une commande passée sur ${T.esc(c.site)}, sans frais et sans donner de raison.">
<style>body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#fafafa}main{padding:32px 18px 60px}header{padding:18px;border-bottom:1px solid #ddd;background:#fff}header a{color:#222;font-weight:700;text-decoration:none}</style>
</head>
<body>
<header><a href="/">${T.esc(c.site)}</a></header>
<main>
${X.fragment(c, conf)}</main>
</body>
</html>
`;
  X.lien = c => {
    const ici = c.pf.v === 'shopify' ? '/pages/retractation' : c.pf.v === 'woo' && c.envoi.v === 'wp' ? '/retractation/' : 'https://' + c.page, l = T.widget(c), st = `display:inline-block;padding:12px 20px;border-radius:${l.arrondi}px;background:${l.couleur};color:${l.encre};font-weight:700;text-decoration:none`;
    return `<!-- 1. À coller dans le pied de page, visible sur toutes les pages -->
<p><a href="${T.esc(ici)}">${T.esc(l.textes[l.langue].acces)}</a></p>

<!-- 2. Le même lien en forme de bouton, pour la page « Retours », l'espace client et l'e-mail de confirmation -->
<p><a href="${T.esc(ici)}" style="${st}">${T.esc(l.textes[l.langue].acces)}</a></p>
`; };

  /* e-mail d'accusé : le même texte dans les trois versions */
  const accuses = (c, conf) => { const o = {}, su = T.suite(c); for (const k in conf.textes) { const l = conf.textes[k], fr = T.emails(c).find(m => m.id === 'accuse'); o[k] = k === 'fr' ? [fr.objet, fr.corps] : [`${l.ok} ({reference})`, `{prenom} {nom},\n\n${l.ok}.\n\n${l.envoye} {date_heure}\n${l.ref}: {reference}\n${l.portee}: {portee}\n\n${l.phrase} {reference}\n\n${l.retour}\n${su[k]}\n\n${c.site}\n${c.email}`]; } return '[\n' + Object.entries(o).map(([k, v]) => `  ${phpS(k)} => [${phpS(v[0])}, ${phpS(v[1])}]`).join(',\n') + '\n]'; };
  X.accuses = accuses;
  X.php = (c, conf) => `<?php
/* ${entete(c)}
   À déposer à côté de retractation.html. Reçoit la déclaration, la note dans un registre et envoie deux e-mails :
   un pour vous, un accusé de réception pour le client. Fonctionne avec PHP 7.4 ou plus récent. */

$MARQUE       = ${phpS(c.site)};
$DESTINATAIRE = ${phpS(T.net(c.s.email) || 'vous@votre-domaine.fr')};  // reçoit les demandes
$EXPEDITEUR   = ${phpS(T.net(c.s.email) || 'vous@votre-domaine.fr')};  // une adresse de VOTRE nom de domaine, sinon l'accusé risque de finir en indésirable
$DOSSIER      = __DIR__ . '/registre-retractations';

/* Accusé de réception, dans la langue choisie par le client : objet, puis texte */
$ACCUSES = ${accuses(c, conf)};

date_default_timezone_set('Europe/Paris');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function reponse($code, $donnees) { http_response_code($code); echo json_encode($donnees, JSON_UNESCAPED_UNICODE); exit; }
function propre($v, $max) { $v = is_string($v) ? $v : ''; $v = preg_replace('/[\\x00-\\x08\\x0B-\\x1F\\x7F]+/u', ' ', $v); if ($v === null) $v = ''; return function_exists('mb_substr') ? trim(mb_substr($v, 0, $max, 'UTF-8')) : trim(substr($v, 0, $max)); }
function ligne($v) { return str_replace(["\\r", "\\n"], ' ', $v); }
function courrier($a, $objet, $texte, $de, $marque, $repondre) {
  $entetes = ['MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', 'From: =?UTF-8?B?' . base64_encode($marque) . '?= <' . $de . '>', 'Reply-To: ' . $repondre];
  return @mail($a, '=?UTF-8?B?' . base64_encode($objet) . '?=', chunk_split(base64_encode($texte)), implode("\\r\\n", $entetes));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') reponse(405, ['ok' => false, 'message' => 'Envoi attendu en POST.']);
if (!empty($_SERVER['HTTP_ORIGIN'])) { $hote = parse_url($_SERVER['HTTP_ORIGIN'], PHP_URL_HOST); if ($hote !== explode(':', $_SERVER['HTTP_HOST'])[0]) reponse(403, ['ok' => false, 'message' => 'Origine refusée.']); }
$recu = json_decode(file_get_contents('php://input', false, null, 0, 20000), true);
if (!is_array($recu)) $recu = $_POST;

$d = [];
foreach (['prenom' => 80, 'nom' => 80, 'reference' => 80, 'email' => 160, 'portee' => 600, 'langue' => 2] as $cle => $max) $d[$cle] = $cle === 'portee' ? propre($recu[$cle] ?? '', $max) : ligne(propre($recu[$cle] ?? '', $max));
if ($d['prenom'] === '' || $d['nom'] === '' || $d['reference'] === '' || !filter_var($d['email'], FILTER_VALIDATE_EMAIL)) reponse(422, ['ok' => false, 'message' => 'Il manque une information.']);

/* registre : un fichier illisible depuis le navigateur, un appel par ligne */
if (!is_dir($DOSSIER)) { @mkdir($DOSSIER, 0750); @file_put_contents($DOSSIER . '/.htaccess', "Require all denied\\n"); @file_put_contents($DOSSIER . '/index.html', ''); }
$fichier = $DOSSIER . '/registre.csv.php'; $essais = $DOSSIER . '/essais.php'; $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . __FILE__);
$liste = is_file($essais) ? json_decode((string) substr((string) file_get_contents($essais), 14), true) : []; if (!is_array($liste)) $liste = [];
$liste = array_values(array_filter($liste, function ($e) { return $e[0] > time() - 3600; }));
if (count(array_filter($liste, function ($e) use ($ip) { return $e[1] === $ip; })) >= 10) reponse(429, ['ok' => false, 'message' => 'Trop de demandes depuis cette connexion. Écrivez-nous par e-mail.']);
$liste[] = [time(), $ip]; @file_put_contents($essais, '<?php exit; ?>' . json_encode($liste), LOCK_EX);

$maintenant = new DateTime(); $numero = 'RTX-' . $maintenant->format('Ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));
$dateHeure = $maintenant->format('d/m/Y à H:i:s'); $piege = !empty($recu['site']);
$nouveau = !is_file($fichier); $f = @fopen($fichier, 'a'); $ecrit = false;
if ($f && flock($f, LOCK_EX)) {
  if ($nouveau) { fwrite($f, "<?php exit; ?>\\n"); fputcsv($f, ['Numéro', 'Date et heure', 'Prénom', 'Nom', 'Commande', 'E-mail', 'Portée', 'Langue'], ';', '"', '\\\\'); }
  $cellules = array_map(function ($v) { return preg_match('/^[=+\\-@]/', $v) ? "'" . $v : $v; }, [$numero, $dateHeure, $d['prenom'], $d['nom'], $d['reference'], $d['email'], $d['portee'], $d['langue']]);
  $ecrit = fputcsv($f, $cellules, ';', '"', '\\\\') !== false; flock($f, LOCK_UN); fclose($f);
}

$modele = $ACCUSES[$d['langue']] ?? reset($ACCUSES);
$mots = ['{prenom}' => $d['prenom'], '{nom}' => $d['nom'], '{reference}' => $d['reference'], '{portee}' => $d['portee'] ?: 'Toute la commande', '{date_heure}' => (in_array($d['langue'], ['', 'fr'], true) ? $dateHeure . ' (heure de Paris), numéro ' : $maintenant->format('Y-m-d H:i:s') . ' (Europe/Paris), ') . $numero];
$pourVous = courrier($DESTINATAIRE, ($piege ? '[À vérifier] ' : '') . 'Rétractation reçue, commande ' . $d['reference'], "Une rétractation vient d'être confirmée sur votre site.\\n\\nNuméro : $numero\\nDate et heure : $dateHeure\\nClient : {$d['prenom']} {$d['nom']}\\nE-mail : {$d['email']}\\nCommande : {$d['reference']}\\nPortée : {$d['portee']}\\n\\nRemboursement au plus tard 14 jours après cette date.", $EXPEDITEUR, $MARQUE, $d['email']);
$pourLui = courrier($d['email'], strtr($modele[0], $mots), strtr($modele[1], $mots), $EXPEDITEUR, $MARQUE, $DESTINATAIRE);
if (!$ecrit && !$pourVous) reponse(500, ['ok' => false, 'message' => 'Enregistrement impossible.']);
reponse(200, ['ok' => true, 'numero' => $numero, 'date' => $maintenant->format(DATE_ATOM), 'accuse' => (bool) $pourLui]);
`;

  X.wp = (c, conf) => { const cf = JSON.parse(JSON.stringify(conf)); cf.envoi.url = ''; const l = cf.textes[cf.langue]; return `<?php
/*
Plugin Name: Rétractation en ligne
Description: Ajoute la page « Renoncer au contrat », le lien en pied de page, l'accusé de réception par e-mail et la liste des demandes.
Version: 1.0
Requires at least: 6.0
Requires PHP: 7.4
License: GPL-2.0-or-later
*/
/* ${entete(c)} */
if (!defined('ABSPATH')) exit;

define('RTX_MARQUE', ${phpS(c.site)});
define('RTX_DESTINATAIRE', ${phpS(T.net(c.s.email))}); // vide : l'adresse d'administration de WordPress
define('RTX_LIEN', ${phpS(l.acces)});
function rtx_droit() { return class_exists('WooCommerce') ? 'manage_woocommerce' : 'manage_options'; }
function rtx_page() { $p = get_page_by_path('retractation'); return $p ? get_permalink($p) : home_url('/retractation/'); }

/* À l'activation : la page est créée si elle n'existe pas */
register_activation_hook(__FILE__, function () {
  if (!get_page_by_path('retractation')) wp_insert_post(['post_type' => 'page', 'post_status' => 'publish', 'post_name' => 'retractation', 'post_title' => 'Renoncer à mon contrat', 'post_content' => '<!-- wp:shortcode -->[retractation]<!-- /wp:shortcode -->']);
});

/* Demandes rangées dans l'administration, visibles seulement par les gérants */
add_action('init', function () {
  $d = rtx_droit();
  register_post_type('rtx_demande', ['labels' => ['name' => 'Rétractations', 'singular_name' => 'Rétractation', 'menu_name' => 'Rétractations'], 'public' => false, 'show_ui' => true, 'menu_icon' => 'dashicons-undo', 'supports' => ['title', 'editor'], 'map_meta_cap' => false,
    'capabilities' => ['edit_post' => $d, 'read_post' => $d, 'delete_post' => $d, 'edit_posts' => $d, 'edit_others_posts' => $d, 'publish_posts' => $d, 'read_private_posts' => $d, 'delete_posts' => $d, 'create_posts' => 'do_not_allow']]);
});

/* Lien visible sur toutes les pages et dans les e-mails de commande WooCommerce */
add_action('wp_footer', function () { echo '<p class="rtx-pied" style="text-align:center;padding:14px 10px;margin:0"><a href="' . esc_url(rtx_page()) . '">' . esc_html(RTX_LIEN) . '</a></p>'; }, 5);
add_action('woocommerce_email_after_order_table', function ($commande, $admin, $texte = false) {
  if ($admin || !is_object($commande)) return; $u = add_query_arg('commande', rawurlencode($commande->get_order_number()), rtx_page());
  if ($texte) echo "\\n" . RTX_LIEN . ' : ' . esc_url_raw($u) . "\\n"; else echo '<p><a href="' . esc_url($u) . '">' . esc_html(RTX_LIEN) . '</a></p>';
}, 20, 3);

/* Le parcours : à placer avec le code court [retractation] */
add_shortcode('retractation', function () {
  $reglages = json_decode(rtx_reglages(), true); $reglages['envoi']['url'] = rest_url('retractation/v1/envoi'); $reglages['email'] = rtx_destinataire();
  return '<div id="retractation"></div><noscript><p>Votre navigateur bloque le JavaScript. Écrivez-nous à ' . esc_html(rtx_destinataire()) . '.</p></noscript><style>' . rtx_style() . '</style><script>(function(){var monter=' . rtx_script() . ';monter(document.getElementById("retractation"),' . wp_json_encode($reglages, JSON_HEX_TAG | JSON_HEX_AMP) . ');})();</script>';
});
function rtx_destinataire() { return RTX_DESTINATAIRE !== '' ? RTX_DESTINATAIRE : get_option('admin_email'); }

/* Réception */
add_action('rest_api_init', function () { register_rest_route('retractation/v1', '/envoi', ['methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'rtx_recevoir']); });
function rtx_recevoir($requete) {
  $r = $requete->get_json_params(); if (!is_array($r)) $r = $requete->get_params(); $d = [];
  foreach (['prenom' => 80, 'nom' => 80, 'reference' => 80, 'email' => 160, 'portee' => 600, 'langue' => 2] as $cle => $max) { $v = isset($r[$cle]) && is_string($r[$cle]) ? $r[$cle] : ''; $v = $cle === 'portee' ? sanitize_textarea_field($v) : sanitize_text_field($v); $d[$cle] = function_exists('mb_substr') ? mb_substr($v, 0, $max) : substr($v, 0, $max); }
  if ($d['prenom'] === '' || $d['nom'] === '' || $d['reference'] === '' || !is_email($d['email'])) return new WP_REST_Response(['ok' => false, 'message' => 'Il manque une information.'], 422);
  $cle = 'rtx_' . md5(isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : ''); $n = (int) get_transient($cle);
  if ($n >= 10) return new WP_REST_Response(['ok' => false, 'message' => 'Trop de demandes depuis cette connexion.'], 429); set_transient($cle, $n + 1, HOUR_IN_SECONDS);
  $t = new DateTime('now', new DateTimeZone('Europe/Paris')); $numero = 'RTX-' . $t->format('Ymd') . '-' . strtoupper(wp_generate_password(4, false)); $dateHeure = $t->format('d/m/Y à H:i:s');
  $detail = "Numéro : $numero\\nDate et heure : $dateHeure\\nClient : {$d['prenom']} {$d['nom']}\\nE-mail : {$d['email']}\\nCommande : {$d['reference']}\\nPortée : {$d['portee']}";
  $note = '';
  if (function_exists('wc_get_order')) { // rapprochement avec la commande WooCommerce, seulement si l'e-mail correspond
    $o = wc_get_order((int) preg_replace('/\\D/', '', $d['reference']));
    if ($o && method_exists($o, 'get_billing_email') && strtolower($o->get_billing_email()) === strtolower($d['email'])) { $o->add_order_note('Rétractation confirmée en ligne. ' . $detail); $note = "\\n\\nLa commande a été retrouvée et annotée."; } else $note = "\\n\\nCommande non retrouvée automatiquement : vérifiez le numéro.";
  }
  $id = wp_insert_post(['post_type' => 'rtx_demande', 'post_status' => 'private', 'post_title' => wp_slash($numero . ' : ' . $d['prenom'] . ' ' . $d['nom'] . ', commande ' . $d['reference']), 'post_content' => wp_slash($detail)]);
  $vous = wp_mail(rtx_destinataire(), 'Rétractation reçue, commande ' . $d['reference'], "Une rétractation vient d'être confirmée sur votre site.\\n\\n" . $detail . $note . "\\n\\nRemboursement au plus tard 14 jours après cette date.", ['Reply-To: ' . $d['email']]);
  $tous = rtx_accuses(); $modele = isset($tous[$d['langue']]) ? $tous[$d['langue']] : reset($tous);
  $mots = ['{prenom}' => $d['prenom'], '{nom}' => $d['nom'], '{reference}' => $d['reference'], '{portee}' => $d['portee'] !== '' ? $d['portee'] : 'Toute la commande', '{date_heure}' => (in_array($d['langue'], ['', 'fr'], true) ? $dateHeure . ' (heure de Paris), numéro ' : $t->format('Y-m-d H:i:s') . ' (Europe/Paris), ') . $numero];
  $lui = wp_mail($d['email'], strtr($modele[0], $mots), strtr($modele[1], $mots), ['Reply-To: ' . rtx_destinataire()]);
  if (!$id && !$vous) return new WP_REST_Response(['ok' => false, 'message' => 'Enregistrement impossible.'], 500);
  return new WP_REST_Response(['ok' => true, 'numero' => $numero, 'date' => $t->format(DATE_ATOM), 'accuse' => (bool) $lui], 200);
}

/* Accusé de réception, dans la langue choisie par le client : objet, puis texte */
function rtx_accuses() { return ${accuses(c, conf)}; }
function rtx_reglages() { return <<<'JSON'
${js(cf)}
JSON;
}
function rtx_style() { return <<<'CSS'
${W.css}
CSS;
}
function rtx_script() { return <<<'JS'
${source()}
JS;
}
`; };

  X.liquid = (c, conf) => { const cf = JSON.parse(JSON.stringify(conf)); cf.envoi = { type: 'formulaire', selecteur: '#rtx-formulaire', manuel: true }; return `{%- comment -%}
  ${entete(c)}
  Fichier à créer dans le thème : sections/retractation.liquid
{%- endcomment -%}
<div class="page-width" style="padding:40px 20px">
  <div id="retractation"></div>
  ${noscript(c)}
  {%- form 'contact', id: 'rtx-formulaire' -%}
    {%- if form.posted_successfully? -%}<script>window.RTX_RETOUR = true;</script>{%- endif -%}
    {%- if form.errors -%}<div role="alert">{{ form.errors | default_errors }}</div>{%- endif -%}
    <input type="hidden" name="contact[Demande]" value="Rétractation confirmée en ligne">
    <input type="hidden" name="contact[Prenom]" data-rtx="prenom">
    <input type="hidden" name="contact[Nom]" data-rtx="nom">
    <input type="hidden" name="contact[Commande]" data-rtx="reference">
    <input type="hidden" name="contact[email]" data-rtx="email">
    <input type="hidden" name="contact[Portee]" data-rtx="portee">
    <input type="hidden" name="contact[Envoyee_le]" data-rtx="date_envoi">
    <textarea name="contact[body]" data-rtx="declaration" hidden></textarea>
  {%- endform -%}
</div>
{% raw %}
<style>
${W.css}
</style>
<script>
(function () {
/* Réglages : textes, couleurs, langues. */
var REGLAGES = ${js(cf)};
REGLAGES.envoi.retour = !!window.RTX_RETOUR;
/* Le parcours en deux étapes. Rien à modifier en dessous. */
var monter = ${source()};
monter(document.getElementById('retractation'), REGLAGES);
})();
</script>
{% endraw %}
{% schema %}
{
  "name": "Rétractation en ligne",
  "settings": [],
  "presets": [{ "name": "Rétractation en ligne" }]
}
{% endschema %}
`; };

  /* ---------- guide d'installation (repris dans le PDF et dans l'archive) ---------- */
  X.guide = c => {
    const e = c.envoi.v, p = c.pf.v, et = [], page = c.page;
    if (p === 'woo' && e === 'wp') et.push(['Installez l’extension', 'Dans WordPress : Extensions, puis Ajouter, puis Téléverser une extension. Choisissez « retractation-en-ligne.zip », installez, puis activez. La page « Renoncer à mon contrat » se crée toute seule à l’adresse /retractation/, et le lien apparaît en bas de toutes les pages.'], ['Vérifiez l’envoi des e-mails', 'Une boutique WordPress doit envoyer ses e-mails par un vrai service (réglage SMTP). Si vos e-mails de commande arrivent bien, l’accusé arrivera aussi.'], ['Retrouvez les demandes', 'Un menu « Rétractations » apparaît dans l’administration. Si le numéro et l’e-mail correspondent à une commande WooCommerce, une note y est ajoutée.'], ['Vous avez WooCommerce 11.1 ou plus récent ?', 'WooCommerce propose désormais sa propre page, désactivée au départ : WooCommerce, Réglages, Avancé, Fonctionnalités, « Order Withdrawal ». Elle envoie aussi un accusé. Gardez une seule des deux solutions, et n’oubliez pas d’ajouter un lien visible : WooCommerce ne le fait pas pour vous.']);
    else if (p === 'shopify') {
      if (e === 'shopify') et.push(['Ajoutez la section au thème', 'Boutique en ligne, Thèmes, menu « … », Modifier le code. Dans « sections », créez « retractation.liquid » et collez le contenu du fichier fourni. Dans « templates », créez « page.retractation.json » et collez l’autre fichier. Faites-le d’abord sur une copie du thème.'], ['Créez la page', 'Boutique en ligne, Pages, Ajouter une page. Titre : « Renoncer au contrat ». Adresse : /pages/retractation. Dans « Modèle de thème », choisissez « retractation ».'], ['Envoyez l’accusé', 'Shopify vous transmet la demande par e-mail, comme un message de contact. Il ne répond pas au client à votre place : envoyez l’accusé fourni le jour même. Pour un envoi automatique, choisissez plutôt un service de formulaires.']);
      else et.push(['Créez la page', 'Boutique en ligne, Pages, Ajouter une page « Renoncer au contrat ». Dans l’éditeur, cliquez sur « < > » et collez le contenu de « a-coller.html ». Si Shopify retire le script, passez par une section « Liquid personnalisé » dans l’éditeur de thème.']);
      et.push(['Placez le lien', 'Navigation, menu de pied de page, Ajouter un élément : nom « Renoncer au contrat ici », lien vers la page. Ajoutez aussi ce lien dans Paramètres, Notifications, Confirmation de commande : {{ shop.url }}/pages/retractation?commande={{ name | url_encode }}'], ['La solution intégrée de Shopify', 'Shopify propose les annulations et retours en libre-service : Paramètres, Comptes clients. Elle envoie un e-mail de confirmation, mais le client doit se connecter avec un code reçu par e-mail et votre boutique doit utiliser les nouveaux comptes clients. Vous pouvez la garder en complément.']);
    } else {
      if (e === 'php') et.push(['Déposez les fichiers', `Avec le gestionnaire de fichiers de votre hébergeur ou un logiciel FTP, créez un dossier « retractation » à la racine du site et déposez-y « index.html » et « retractation-envoi.php ». La page s’ouvre à l’adresse ${page}.`], ['Vérifiez l’adresse d’envoi', 'Ouvrez « retractation-envoi.php » et vérifiez les deux adresses en haut du fichier. L’expéditeur doit être une adresse de votre nom de domaine, sinon l’accusé peut finir dans les indésirables.'], ['Le registre', 'Chaque demande est notée dans « registre-retractations/registre.csv.php ». Ce fichier est illisible depuis un navigateur : téléchargez-le par FTP et ouvrez-le avec un tableur.']);
      else et.push(['Créez la page', p === 'wix' ? 'Dans l’éditeur Wix, ajoutez une page « Renoncer au contrat », puis Ajouter, Intégrer du code, Intégrer du HTML, et collez « a-coller.html ». Donnez au bloc une hauteur d’au moins 900 pixels.' : p === 'tunnel' ? 'Créez une page « Renoncer au contrat » et ajoutez un bloc « Code HTML » (ou « HTML personnalisé »). Collez-y le contenu de « a-coller.html ».' : 'Déposez « index.html » dans un dossier « retractation », ou collez « a-coller.html » dans une page existante.']);
      et.push(['Placez le lien', { presta: 'Modules, « Liste de liens », pied de page : ajoutez « Renoncer au contrat ici » avec l’adresse de la page. Ajoutez aussi le lien dans le modèle d’e-mail « order_conf » (International, Traductions).', wix: 'Dans le pied de page du site, ajoutez un texte « Renoncer au contrat ici » avec un lien vers la page. Ajoutez aussi le lien dans l’e-mail de confirmation de commande.', tunnel: 'Ajoutez « Renoncer au contrat ici » dans le pied de page de chaque tunnel et dans l’e-mail envoyé après l’achat.' }[p] || 'Collez le lien fourni dans « lien.html » dans le pied de page, présent sur toutes les pages, et dans l’e-mail de confirmation de commande.']);
    }
    if (e === 'service') et.push(['Branchez votre service de formulaires', 'Créez un formulaire ou un webhook, copiez son adresse et remplacez-la dans les réglages en haut du fichier. Il reçoit : prenom, nom, reference, email, portee, langue, declaration, date_envoi. Réglez une réponse automatique vers le champ « email » avec le modèle d’accusé fourni : sans elle, c’est à vous d’envoyer l’accusé.']);
    if (e === 'mail') et.push(['Ce que ce mode ne fait pas', 'Le clic final ouvre le logiciel d’e-mail du client avec le message prêt. S’il ne l’envoie pas, vous ne recevez rien, et l’accusé dépend de vous. C’est un dépannage : passez à un envoi automatique dès que possible.']);
    if (p === 'presta') et.push(['Des modules existent', 'PrestaShop ne propose pas cette fonction d’origine. Des modules gratuits ou payants le font. Si vous en installez un, gardez les textes et le guide de ce dossier, et n’affichez qu’un seul lien.']);
    if (p === 'wix') et.push(['Des applications existent', 'Le Wix App Market propose des applications de rétractation. Si vous en choisissez une, vérifiez les dix points de la fiche de test : ils valent pour toutes les solutions.']);
    return et.map(x => x.map(T.nb));
  };
  X.recette = c => [`Le lien « Renoncer au contrat ici » se voit en bas de l’accueil, sur téléphone.`, 'Il s’ouvre en navigation privée, sans se connecter.', 'La page demande seulement : prénom, nom, numéro de commande, e-mail.', 'Un champ vide affiche un message clair, sans effacer le reste.', 'La deuxième étape résume la déclaration.', 'Le bouton final porte « Confirmer la rétractation ».', c.envoi.auto ? 'L’accusé arrive en quelques minutes, avec le contenu, la date et l’heure.' : 'La demande vous parvient, et vous savez qui envoie l’accusé.', 'Votre boîte reçoit la demande au même moment.', 'Le lien de l’e-mail de confirmation remplit déjà le numéro de commande.', 'Tout se fait au clavier, avec la touche Tabulation et Entrée.'].map(T.nb);

  /* ---------- liste des fichiers livrés ---------- */
  X.fichiers = s => {
    const c = T.ctx(s), conf = T.widget(c); T.releve(c); const f = [], add = (nom, contenu, role) => f.push({ nom, contenu, role }), e = c.b2c ? c.envoi.v : '';
    if (e === 'wp') add('bouton/retractation-en-ligne.php', X.wp(c, conf), 'Extension WordPress');
    if (e === 'shopify') { add('bouton/sections/retractation.liquid', X.liquid(c, conf), 'Section du thème Shopify'); add('bouton/templates/page.retractation.json', '{\n  "sections": { "main": { "type": "retractation", "settings": {} } },\n  "order": ["main"]\n}\n', 'Modèle de page Shopify'); }
    if (e === 'php') { add('bouton/retractation/index.html', X.page(c, conf), 'Page de rétractation complète'); add('bouton/retractation/retractation-envoi.php', X.php(c, conf), 'Réception et accusé automatique'); }
    if (e === 'service' || e === 'mail') { add('bouton/a-coller.html', X.fragment(c, conf), 'Code à coller dans une page'); add('bouton/retractation/index.html', X.page(c, conf), 'La même chose en page complète'); }
    if (c.b2c) add('bouton/lien.html', X.lien(c), 'Lien « Renoncer au contrat ici »');
    const docs = [c.b2c && ['conditions-generales-de-vente', T.cgv(c), 'Conditions générales de vente'], c.b2b && ['conditions-clients-professionnels', T.cgvPro(c), 'Conditions pour les professionnels'], c.b2c && ['informations-retractation', T.infos(c), 'Informations sur la rétractation'], c.b2c && ['formulaire-de-retractation', T.formulaire(c), 'Formulaire type'], ['mentions-legales', T.mentions(c), 'Mentions légales'], ['politique-de-confidentialite', T.confidentialite(c), 'Confidentialité'], ['cookies', T.cookies(c), 'Cookies'], c.b2c && ['cases-et-mentions', T.courts(c), 'Cases à cocher et mentions courtes']].filter(Boolean);
    docs.forEach(([n, b, r]) => { add(`textes/html/${n}.html`, `<h1>${T.esc(r)}</h1>\n` + T.html(b), r + ', à coller dans votre site'); add(`textes/texte/${n}.txt`, r.toUpperCase() + '\n\n' + T.txt(b), r + ', en texte simple'); });
    if (c.b2c) add('textes/emails.txt', T.emails(c).map(m => `=== ${m.titre} ===\nQuand : ${m.quand}\n${m.objet ? 'Objet : ' + m.objet + '\n' : ''}\n${m.corps}`).join('\n\n\n') + '\n', 'Modèles d’e-mails');
    add('A-LIRE-EN-PREMIER.txt', `RÉTRACTATION EXPRESS : ${c.site}\nFabriqué le ${c.dateTxt}${c.b2c ? `\n\nINSTALLER LE BOUTON (${c.pfNom})\n\n${X.guide(c).map((x, i) => `${i + 1}. ${x[0]}\n${x[1]}`).join('\n\n')}\n\nTESTER AVANT D’OUVRIR\n\n${X.recette(c).map(x => '[ ] ' + x).join('\n')}` : ''}\n\nLES TEXTES\n\nLe dossier « textes » contient chaque page en HTML (à coller dans l’éditeur de votre site, en mode code) et en texte simple. Relisez-les : vous restez responsable de ce que vous publiez.${c.manque.size ? `\n\nIL MANQUE ENCORE\n\n${[...c.manque.keys()].map(x => '- ' + x).join('\n')}` : ''}\n`, 'Mode d’emploi');
    return f.sort((a, b) => a.nom.localeCompare(b.nom));
  };

  /* ---------- ZIP sans compression, fait dans le navigateur ---------- */
  const TAB = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = u => { let c = 0xffffffff; for (const b of u) c = TAB[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  X.zip = fichiers => {
    const enc = new TextEncoder(), parts = [], centre = []; let pos = 0; const d = new Date(), dt = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dj = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    for (const f of fichiers) {
      const n = enc.encode(f.nom), u = typeof f.contenu === 'string' ? enc.encode(f.contenu) : f.contenu, k = crc(u);
      const tete = (sig, extra) => { const b = new Uint8Array(extra ? 46 : 30), v = new DataView(b.buffer); v.setUint32(0, sig, true); let o = 4; if (extra) { v.setUint16(o, 20, true); o += 2; } v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 4, 0, true); v.setUint16(o + 6, dt, true); v.setUint16(o + 8, dj, true); v.setUint32(o + 10, k, true); v.setUint32(o + 14, u.length, true); v.setUint32(o + 18, u.length, true); v.setUint16(o + 22, n.length, true); if (extra) v.setUint32(42, pos, true); return b; };
      centre.push(tete(0x02014b50, true), n); const h = tete(0x04034b50, false); parts.push(h, n, u); pos += h.length + n.length + u.length;
    }
    const taille = centre.reduce((a, b) => a + b.length, 0), fin = new Uint8Array(22), v = new DataView(fin.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, fichiers.length, true); v.setUint16(10, fichiers.length, true); v.setUint32(12, taille, true); v.setUint32(16, pos, true);
    const out = new Uint8Array(pos + taille + 22); let o = 0; for (const p of [...parts, ...centre, fin]) { out.set(p, o); o += p.length; } return out;
  };
  /* archive complète : l'extension WordPress est elle-même zippée pour s'installer en un envoi */
  X.archive = (s, pdf) => { const f = X.fichiers(s).map(x => x.nom === 'bouton/retractation-en-ligne.php' ? { nom: 'bouton/retractation-en-ligne.zip', contenu: X.zip([{ nom: 'retractation-en-ligne/retractation-en-ligne.php', contenu: x.contenu }]) } : x); if (pdf) f.push({ nom: 'dossier-retractation.pdf', contenu: pdf }); return X.zip(f); };
  if (typeof module !== 'undefined') module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
