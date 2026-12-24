/* widget.js — la fonctionnalité de rétractation elle-même.
   Le même code sert à l'aperçu du site et aux fichiers livrés : ce que le client essaie est ce qu'il installe. */
(function (root) {
  'use strict';
  const RTX = root.RTX = {};

  /* Libellés. « acces » et « confirmer » reprennent la formule du texte dans chaque langue (dir. 2011/83/UE, art. 11 bis ; D. 221-5). */
  RTX.LANGUES = {
    fr: { nom: 'Français', acces: 'Renoncer au contrat ici', titre: 'Renoncer à mon contrat', intro: 'Vous pouvez changer d’avis sans donner de raison. Remplissez ces quelques champs, relisez, puis confirmez.', prenom: 'Prénom', nomf: 'Nom', ref: 'Numéro de commande', refAide: 'Il figure dans votre e-mail de confirmation.', email: 'E-mail pour recevoir l’accusé de réception', tout: 'Toute la commande', partie: 'Une partie seulement', portee: 'Je renonce à', articles: 'Quels articles ?', suite: 'Relire ma déclaration', relire: 'Relisez avant de confirmer', phrase: 'Je vous notifie ma rétractation du contrat suivant :', confirmer: 'Confirmer la rétractation', modifier: 'Modifier', envoi: 'Envoi en cours…', ok: 'Votre rétractation est enregistrée', okMail: 'L’accusé de réception part à l’adresse', okManuel: 'Nous vous envoyons l’accusé de réception à l’adresse', okLocal: 'Votre logiciel d’e-mail s’est ouvert avec la déclaration : envoyez le message pour qu’elle nous parvienne.', envoye: 'Envoyée le', a: 'à', copie: 'Enregistrer une copie', retour: 'Et maintenant ?', oblig: 'Ce champ est nécessaire.', mailko: 'Vérifiez l’adresse e-mail.', erreur: 'L’envoi n’a pas abouti. Votre déclaration n’est pas perdue : réessayez, ou envoyez-la par e-mail avec le lien ci-dessous.', parMail: 'Envoyer par e-mail', de: 'De la part de', dest: 'À l’attention de', etape: 'Étape', langue: 'Langue' },
    en: { nom: 'English', acces: 'Withdraw from contract here', titre: 'Withdraw from my contract', intro: 'You can change your mind without giving a reason. Fill in these few fields, check them, then confirm.', prenom: 'First name', nomf: 'Last name', ref: 'Order number', refAide: 'You will find it in your confirmation email.', email: 'Email address for the acknowledgement of receipt', tout: 'The whole order', partie: 'Part of it only', portee: 'I withdraw from', articles: 'Which items?', suite: 'Check my statement', relire: 'Check before you confirm', phrase: 'I hereby give notice that I withdraw from the following contract:', confirmer: 'Confirm withdrawal', modifier: 'Edit', envoi: 'Sending…', ok: 'Your withdrawal has been recorded', okMail: 'The acknowledgement of receipt is on its way to', okManuel: 'We will send the acknowledgement of receipt to', okLocal: 'Your email app has opened with your statement: send the message so that it reaches us.', envoye: 'Sent on', a: 'at', copie: 'Save a copy', retour: 'What happens next?', oblig: 'This field is required.', mailko: 'Check the email address.', erreur: 'Sending failed. Your statement is not lost: try again, or send it by email with the link below.', parMail: 'Send by email', de: 'From', dest: 'To', etape: 'Step', langue: 'Language' },
    de: { nom: 'Deutsch', acces: 'Vertrag widerrufen', titre: 'Meinen Vertrag widerrufen', intro: 'Sie können Ihre Meinung ohne Angabe von Gründen ändern. Füllen Sie die Felder aus, prüfen Sie Ihre Angaben und bestätigen Sie.', prenom: 'Vorname', nomf: 'Nachname', ref: 'Bestellnummer', refAide: 'Sie steht in Ihrer Bestellbestätigung.', email: 'E-Mail-Adresse für die Eingangsbestätigung', tout: 'Die ganze Bestellung', partie: 'Nur einen Teil', portee: 'Ich widerrufe', articles: 'Welche Artikel?', suite: 'Erklärung prüfen', relire: 'Bitte vor dem Bestätigen prüfen', phrase: 'Hiermit widerrufe ich den folgenden Vertrag:', confirmer: 'Widerruf bestätigen', modifier: 'Ändern', envoi: 'Wird gesendet…', ok: 'Ihr Widerruf ist eingegangen', okMail: 'Die Eingangsbestätigung geht an', okManuel: 'Wir senden die Eingangsbestätigung an', okLocal: 'Ihr E-Mail-Programm wurde mit Ihrer Erklärung geöffnet: Bitte senden Sie die Nachricht ab, damit sie uns erreicht.', envoye: 'Gesendet am', a: 'um', copie: 'Kopie speichern', retour: 'Wie geht es weiter?', oblig: 'Dieses Feld ist erforderlich.', mailko: 'Bitte prüfen Sie die E-Mail-Adresse.', erreur: 'Das Senden ist fehlgeschlagen. Ihre Erklärung ist nicht verloren: Versuchen Sie es erneut oder senden Sie sie per E-Mail über den Link unten.', parMail: 'Per E-Mail senden', de: 'Von', dest: 'An', etape: 'Schritt', langue: 'Sprache' },
    es: { nom: 'Español', acces: 'Desistir del contrato aquí', titre: 'Desistir de mi contrato', intro: 'Puede cambiar de opinión sin dar ningún motivo. Rellene estos campos, revíselos y confirme.', prenom: 'Nombre', nomf: 'Apellidos', ref: 'Número de pedido', refAide: 'Figura en su correo de confirmación.', email: 'Correo electrónico para recibir el acuse de recibo', tout: 'Todo el pedido', partie: 'Solo una parte', portee: 'Desisto de', articles: '¿Qué artículos?', suite: 'Revisar mi declaración', relire: 'Revise antes de confirmar', phrase: 'Por la presente le comunico que desisto del siguiente contrato:', confirmer: 'Confirmar desistimiento', modifier: 'Modificar', envoi: 'Enviando…', ok: 'Su desistimiento ha quedado registrado', okMail: 'El acuse de recibo se envía a', okManuel: 'Le enviaremos el acuse de recibo a', okLocal: 'Su programa de correo se ha abierto con la declaración: envíe el mensaje para que nos llegue.', envoye: 'Enviada el', a: 'a las', copie: 'Guardar una copia', retour: '¿Y ahora qué?', oblig: 'Este campo es necesario.', mailko: 'Compruebe el correo electrónico.', erreur: 'No se ha podido enviar. Su declaración no se ha perdido: inténtelo de nuevo o envíela por correo con el enlace siguiente.', parMail: 'Enviar por correo', de: 'De parte de', dest: 'A la atención de', etape: 'Paso', langue: 'Idioma' },
    it: { nom: 'Italiano', acces: 'Recedere dal contratto qui', titre: 'Recedere dal mio contratto', intro: 'Può cambiare idea senza dare spiegazioni. Compili questi campi, li controlli e confermi.', prenom: 'Nome', nomf: 'Cognome', ref: 'Numero d’ordine', refAide: 'Si trova nell’e-mail di conferma.', email: 'E-mail per ricevere l’avviso di ricevimento', tout: 'Tutto l’ordine', partie: 'Solo una parte', portee: 'Recedo da', articles: 'Quali articoli?', suite: 'Controlla la dichiarazione', relire: 'Controlli prima di confermare', phrase: 'Con la presente notifico il recesso dal seguente contratto:', confirmer: 'Conferma recesso', modifier: 'Modifica', envoi: 'Invio in corso…', ok: 'Il suo recesso è stato registrato', okMail: 'L’avviso di ricevimento viene inviato a', okManuel: 'Invieremo l’avviso di ricevimento a', okLocal: 'Il suo programma di posta si è aperto con la dichiarazione: invii il messaggio perché ci arrivi.', envoye: 'Inviata il', a: 'alle', copie: 'Salva una copia', retour: 'E adesso?', oblig: 'Questo campo è necessario.', mailko: 'Controlli l’indirizzo e-mail.', erreur: 'Invio non riuscito. La dichiarazione non è persa: riprovi oppure la invii per e-mail con il link qui sotto.', parMail: 'Invia per e-mail', de: 'Da parte di', dest: 'All’attenzione di', etape: 'Passo', langue: 'Lingua' },
    nl: { nom: 'Nederlands', acces: 'Hier de overeenkomst herroepen', titre: 'Mijn overeenkomst herroepen', intro: 'U mag van gedachten veranderen zonder reden op te geven. Vul deze velden in, controleer ze en bevestig.', prenom: 'Voornaam', nomf: 'Achternaam', ref: 'Bestelnummer', refAide: 'U vindt het in uw bevestigingsmail.', email: 'E-mailadres voor de ontvangstbevestiging', tout: 'De hele bestelling', partie: 'Slechts een deel', portee: 'Ik herroep', articles: 'Welke artikelen?', suite: 'Mijn verklaring controleren', relire: 'Controleer voordat u bevestigt', phrase: 'Hierbij deel ik u mee dat ik de volgende overeenkomst herroep:', confirmer: 'Herroeping bevestigen', modifier: 'Wijzigen', envoi: 'Bezig met verzenden…', ok: 'Uw herroeping is geregistreerd', okMail: 'De ontvangstbevestiging wordt verstuurd naar', okManuel: 'Wij sturen de ontvangstbevestiging naar', okLocal: 'Uw e-mailprogramma is geopend met de verklaring: verstuur het bericht zodat het ons bereikt.', envoye: 'Verzonden op', a: 'om', copie: 'Een kopie bewaren', retour: 'En nu?', oblig: 'Dit veld is verplicht.', mailko: 'Controleer het e-mailadres.', erreur: 'Verzenden is mislukt. Uw verklaring is niet verloren: probeer het opnieuw of stuur ze per e-mail via de link hieronder.', parMail: 'Per e-mail versturen', de: 'Van', dest: 'Ter attentie van', etape: 'Stap', langue: 'Taal' }
  };

  RTX.css = `.rtx{--rtx-c:#ff5b47;--rtx-t:#2c0a33;--rtx-r:12px;max-width:560px;margin:0 auto;color:#222;font:400 16px/1.5 inherit;font-family:inherit;text-align:left}
.rtx *{box-sizing:border-box}
.rtx h2{margin:0 0 .5em;font-size:1.5em;line-height:1.2}
.rtx h2:focus{outline:0}
.rtx p{margin:0 0 1em}
.rtx .rtx-ligne{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0 14px}
.rtx .rtx-champ{margin:0 0 16px;border:0;padding:0;min-width:0}
.rtx label,.rtx legend{display:block;margin:0 0 5px;padding:0;font-weight:600}
.rtx small{display:block;margin:4px 0 0;font-size:.875em;color:#595959}
.rtx input[type=text],.rtx input[type=email],.rtx textarea,.rtx select{display:block;width:100%;min-height:48px;margin:0;padding:10px 12px;border:1.5px solid #767676;border-radius:min(var(--rtx-r),10px);background:#fff;color:#222;font:inherit;font-size:16px}
.rtx input:focus-visible,.rtx textarea:focus-visible,.rtx select:focus-visible,.rtx button:focus-visible,.rtx a:focus-visible{outline:3px solid #1a1a1a;outline-offset:2px}
.rtx [aria-invalid=true]{border-color:#b3261e!important}
.rtx .rtx-err{margin:4px 0 0;color:#b3261e;font-weight:600;font-size:.9375em}
.rtx .rtx-err:empty{display:none}
.rtx .rtx-choix label{display:flex;gap:10px;align-items:center;min-height:44px;margin:0;font-weight:400;cursor:pointer}
.rtx .rtx-choix input{width:24px;height:24px;margin:0;accent-color:#222}
.rtx-bouton{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:12px 24px;border:0;border-radius:var(--rtx-r,12px);background:var(--rtx-c,#ff5b47);color:var(--rtx-t,#2c0a33);font:inherit;font-weight:700;font-size:1.0625em;line-height:1.25;text-align:center;text-decoration:none;cursor:pointer}
.rtx-bouton:hover{text-decoration:underline}
.rtx-bouton[disabled]{opacity:.65;cursor:progress}
.rtx .rtx-sobre{background:transparent;color:#222;border:1.5px solid #767676;font-weight:600}
.rtx .rtx-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:20px}
.rtx .rtx-recap{margin:0 0 16px;padding:16px 18px;border:1.5px solid #767676;border-radius:min(var(--rtx-r),14px);background:#fff;color:#222}
.rtx .rtx-recap dl{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:6px 14px;margin:0}
.rtx .rtx-recap dt{margin:0;color:#595959}
.rtx .rtx-recap dd{margin:0;font-weight:600;overflow-wrap:anywhere}
.rtx .rtx-alerte{padding:14px 16px;border-left:5px solid #b3261e;background:#fdecea;color:#5c120d}
.rtx .rtx-piege{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.rtx .rtx-langue{display:flex;justify-content:flex-end;align-items:center;gap:8px;margin:0 0 12px;font-size:.9375em}
.rtx .rtx-langue label{margin:0;font-weight:400}
.rtx .rtx-langue select{width:auto;min-height:44px;padding:6px 10px}
@media(max-width:480px){.rtx .rtx-actions .rtx-bouton{width:100%}.rtx .rtx-recap dl{grid-template-columns:minmax(0,1fr);gap:0}.rtx .rtx-recap dd{margin:0 0 8px}}
@media print{.rtx .rtx-actions,.rtx .rtx-langue{display:none}}`;

  /* C : { marque, langue, textes:{fr:{…}}, partiel, suite:{fr:'…'}, envoi:{type:'json'|'formulaire'|'mail', url}, email, demo, apres(etape,donnees) } */
  RTX.monter = function (zone, C) {
    var codes = Object.keys(C.textes), langue = C.langue && C.textes[C.langue] ? C.langue : codes[0];
    if (!C.demo && codes.indexOf((navigator.language || '').slice(0, 2)) > -1 && codes.length > 1) langue = navigator.language.slice(0, 2);
    var T = C.textes[langue], D = { prenom: '', nom: '', reference: '', email: '', portee: 'tout', articles: '' }, etape = 1, accuse = null;
    try { var u = new URLSearchParams(location.search).get('commande'); if (u && !C.demo) D.reference = u.slice(0, 60); } catch (e) {}
    if (C.donnees) for (var k0 in C.donnees) D[k0] = C.donnees[k0];
    var uid = 'rtx' + Math.random().toString(36).slice(2, 7);
    function el(balise, attrs) {
      var e = document.createElement(balise), i;
      for (var k in attrs || {}) { if (k === 'texte') e.textContent = attrs[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k]); }
      for (i = 2; i < arguments.length; i++) if (arguments[i]) e.appendChild(arguments[i]);
      return e;
    }
    function champ(cle, libelle, type, aide, auto) {
      var id = uid + cle, saisie = el(type === 'textarea' ? 'textarea' : 'input', { id: id, name: cle, type: type === 'textarea' ? null : type, rows: type === 'textarea' ? 3 : null, autocomplete: auto || 'off', maxlength: type === 'textarea' ? 600 : 120, 'aria-describedby': id + 'e' + (aide ? ' ' + id + 'a' : ''), oninput: function () { D[cle] = this.value; } });
      saisie.value = D[cle];
      return el('div', { class: 'rtx-champ' }, el('label', { for: id, texte: libelle }), saisie, aide && el('small', { id: id + 'a', texte: aide }), el('p', { class: 'rtx-err', id: id + 'e', role: 'alert' }));
    }
    function erreur(cle, message) { var s = zone.querySelector('#' + uid + cle), p = zone.querySelector('#' + uid + cle + 'e'); if (!s) return; p.textContent = message || ''; if (message) s.setAttribute('aria-invalid', 'true'); else s.removeAttribute('aria-invalid'); return message ? s : null; }
    function verifier() {
      var premier = null; ['prenom', 'nom', 'reference', 'email'].forEach(function (c) { var v = D[c] = D[c].trim(), m = !v ? T.oblig : c === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? T.mailko : '', s = erreur(c, m); if (s && !premier) premier = s; });
      if (C.partiel && D.portee === 'partie') { var s = erreur('articles', D.articles.trim() ? '' : T.oblig); if (s && !premier) premier = s; }
      if (premier) premier.focus(); return !premier;
    }
    function lignes() { var l = [[T.dest, C.marque], [T.de, D.prenom + ' ' + D.nom], [T.ref, D.reference]]; if (C.partiel) l.push([T.portee, D.portee === 'tout' ? T.tout : D.articles]); l.push(['E-mail', D.email]); return l; }
    function recap() { var dl = el('dl'); lignes().forEach(function (l) { dl.appendChild(el('dt', { texte: l[0] })); dl.appendChild(el('dd', { texte: l[1] })); }); return el('div', { class: 'rtx-recap' }, el('p', { texte: T.phrase }), dl, accuse && el('p', { class: 'rtx-date', texte: T.envoye + ' ' + accuse.date + (accuse.numero ? ' (' + accuse.numero + ')' : '') })); }
    function dateFr(d) { return d.toLocaleDateString(langue, { day: 'numeric', month: 'long', year: 'numeric' }) + ' ' + T.a + ' ' + d.toLocaleTimeString(langue, { hour: '2-digit', minute: '2-digit' }); }
    function texteBrut() { return T.phrase + '\n\n' + lignes().map(function (l) { return l[0] + ' : ' + l[1]; }).join('\n') + (accuse ? '\n\n' + T.envoye + ' ' + accuse.date + (accuse.numero ? '\n' + accuse.numero : '') : ''); }
    function lienMail() { return 'mailto:' + C.email + '?cc=' + encodeURIComponent(D.email) + '&subject=' + encodeURIComponent(T.titre + ' ' + D.reference) + '&body=' + encodeURIComponent(texteBrut()); }
    function copie() { var a = el('a', { href: URL.createObjectURL(new Blob([T.ok + '\n' + C.marque + '\n\n' + texteBrut()], { type: 'text/plain;charset=utf-8' })), download: 'retractation-' + D.reference.replace(/[^\w-]+/g, '_') + '.txt' }); document.body.appendChild(a); a.click(); a.remove(); }
    function fini(r) { if (r && r.accuse === false) C.envoi.manuel = true; accuse = { date: r && r.date ? dateFr(new Date(r.date)) : dateFr(new Date()), numero: r && r.numero }; etape = 3; afficher(true); }
    function envoyer(bouton) {
      bouton.disabled = true; bouton.textContent = T.envoi;
      var charge = { prenom: D.prenom, nom: D.nom, reference: D.reference, email: D.email, portee: D.portee === 'tout' || !C.partiel ? T.tout : D.articles, langue: langue, declaration: texteBrut(), date_envoi: new Date().toISOString(), site: (zone.querySelector('[name=site_web]') || {}).value || '' };
      if (C.demo) return setTimeout(function () { fini({ numero: 'RTX-0001' }); }, 700);
      if (C.envoi.type === 'mail') { location.href = lienMail(); return setTimeout(fini, 500); }
      if (C.envoi.type === 'formulaire') { // formulaire natif de la boutique (Shopify) : la page se recharge, l'accusé s'affiche au retour
        try { sessionStorage.setItem('rtx-attente', JSON.stringify({ D: D, langue: langue, t: Date.now() })); } catch (e) {}
        var f = document.querySelector(C.envoi.selecteur); for (var c in charge) { var h = f.querySelector('[data-rtx="' + c + '"]'); if (h) h.value = charge[c]; } return f.requestSubmit ? f.requestSubmit() : f.submit();
      }
      fetch(C.envoi.url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(charge) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json().catch(function () { return {}; }); }).then(fini).catch(function () { afficher(true, true); });
    }
    function afficher(focus, echec) {
      T = C.textes[langue]; var b = el('div', { class: 'rtx', lang: langue }), titre;
      b.style.setProperty('--rtx-c', C.couleur || '#ff5b47'); b.style.setProperty('--rtx-t', C.encre || '#2c0a33'); b.style.setProperty('--rtx-r', (C.arrondi == null ? 12 : C.arrondi) + 'px');
      if (codes.length > 1 && etape < 3) { var sel = el('select', { id: uid + 'l', onchange: function () { langue = this.value; afficher(); zone.querySelector('#' + uid + 'l').focus(); } }); codes.forEach(function (c) { var o = el('option', { value: c, texte: C.textes[c].nom, lang: c }); o.selected = c === langue; sel.appendChild(o); }); b.appendChild(el('div', { class: 'rtx-langue' }, el('label', { for: uid + 'l', texte: T.langue }), sel)); }
      titre = el('h2', { tabindex: '-1', texte: etape === 1 ? T.titre : etape === 2 ? T.relire : T.ok }); b.appendChild(titre);
      if (etape === 1) {
        var f = el('form', { novalidate: 'novalidate', onsubmit: function (e) { e.preventDefault(); if (verifier()) { etape = 2; afficher(true); } } }, el('p', { texte: T.intro }),
          el('div', { class: 'rtx-ligne' }, champ('prenom', T.prenom, 'text', '', 'given-name'), champ('nom', T.nomf, 'text', '', 'family-name')), champ('reference', T.ref, 'text', T.refAide), champ('email', T.email, 'email', '', 'email'));
        if (C.partiel) {
          var zoneArticles = champ('articles', T.articles, 'textarea'); zoneArticles.hidden = D.portee === 'tout';
          var g = el('fieldset', { class: 'rtx-champ rtx-choix' }, el('legend', { texte: T.portee })); ['tout', 'partie'].forEach(function (v) { var r = el('input', { type: 'radio', name: uid + 'portee', value: v, onchange: function () { D.portee = v; zoneArticles.hidden = v === 'tout'; } }); r.checked = D.portee === v; var l = el('label', {}, r); l.appendChild(document.createTextNode(T[v])); g.appendChild(l); }); f.appendChild(g); f.appendChild(zoneArticles);
        }
        f.appendChild(el('div', { class: 'rtx-piege', 'aria-hidden': 'true' }, el('input', { type: 'text', name: 'site_web', tabindex: '-1', autocomplete: 'off', 'aria-label': 'Ne pas remplir' })));
        f.appendChild(el('div', { class: 'rtx-actions' }, el('button', { type: 'submit', class: 'rtx-bouton', texte: T.suite }))); b.appendChild(f);
      } else if (etape === 2) {
        b.appendChild(recap());
        if (echec) b.appendChild(el('p', { class: 'rtx-alerte', role: 'alert', texte: T.erreur }));
        b.appendChild(el('div', { class: 'rtx-actions' }, el('button', { type: 'button', class: 'rtx-bouton', texte: T.confirmer, onclick: function () { envoyer(this); } }), el('button', { type: 'button', class: 'rtx-bouton rtx-sobre', texte: T.modifier, onclick: function () { etape = 1; afficher(true); } }), echec && C.email && el('a', { class: 'rtx-bouton rtx-sobre', href: lienMail(), texte: T.parMail })));
      } else {
        b.appendChild(el('p', { role: 'status', texte: C.envoi && C.envoi.type === 'mail' ? T.okLocal : (C.envoi && C.envoi.manuel ? T.okManuel : T.okMail) + ' ' + D.email + '.' })); b.appendChild(recap());
        if (C.suite && C.suite[langue]) { b.appendChild(el('p', {}, el('strong', { texte: T.retour }))); b.appendChild(el('p', { texte: C.suite[langue] })); }
        b.appendChild(el('div', { class: 'rtx-actions' }, el('button', { type: 'button', class: 'rtx-bouton rtx-sobre', texte: T.copie, onclick: copie })));
      }
      zone.replaceChildren(b); if (focus) titre.focus({ preventScroll: !!C.demo }); if (C.apres) C.apres(etape, D);
    }
    if (C.envoi && C.envoi.type === 'formulaire' && !C.demo) { // retour de la boutique après l'envoi
      try { var m = JSON.parse(sessionStorage.getItem('rtx-attente')); if (m && Date.now() - m.t < 9e5) { sessionStorage.removeItem('rtx-attente'); D = m.D; langue = m.langue; T = C.textes[langue]; if (C.envoi.retour) fini({ date: m.t }); else { etape = 2; afficher(false, true); } return; } } catch (e) {}
    }
    afficher();
    return { aller: function (n, d) { for (var k in d || {}) D[k] = d[k]; etape = n; if (n === 3 && !accuse) accuse = { date: dateFr(new Date()), numero: 'RTX-0001' }; if (n < 3) accuse = null; afficher(); } };
  };

  /* pose les styles du parcours une seule fois dans la page (aperçus du site) */
  RTX.style = () => { if (!document.getElementById('rtx-css')) { const e = document.createElement('style'); e.id = 'rtx-css'; e.textContent = RTX.css; document.head.appendChild(e); } };

  /* Encre lisible sur une couleur : renvoie la teinte (sombre ou blanche) au meilleur contraste */
  const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  RTX.contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  RTX.encre = c => { c = /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#ff5b47'; return RTX.contraste(c, '#1a1a1a') >= RTX.contraste(c, '#ffffff') ? '#1a1a1a' : '#ffffff'; };
  if (typeof module !== 'undefined') module.exports = RTX;
})(typeof window !== 'undefined' ? window : globalThis);
