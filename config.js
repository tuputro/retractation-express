/* Réglages du site. Remplir editeur avant l'ouverture, puis : node tools/lancer.mjs https://domaine.fr */
window.CONFIG = {
  id: 'retractation-express', marque: 'Rétractation Express', url: '',
  lancement: false,
  editeur: { nom: '', statut: '', siret: '', adresse: '', email: '', telephone: '', directeur: '' },
  hebergeur: { nom: 'GitHub, Inc.', adresse: '88 Colin P Kelly Jr St, San Francisco, CA 94107, États-Unis' },
  offres: [{ id: 'complet', nom: 'Pack rétractation et textes légaux', prix: 49, description: 'Le bouton prêt à coller, le guide pour votre plateforme et tous vos textes, modifiables pendant 12 mois.' }]
};
