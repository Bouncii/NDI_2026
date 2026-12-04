/**
 * Page compte.html : connexion et inscription (js/services/compte.js), puis retour à la page
 * du musée qui l'a demandée (?retour=salle.html%3Fsalle%3D02).
 */
(() => {
  const $ = (id) => document.getElementById(id);
  const PAGES = /^(index|salle|boutique|classeur|gambling)\.html(?:[?#][\w\-=&%#.]*)?$/;

  const brut = new URLSearchParams(location.search).get('retour') ?? '';
  const retour = PAGES.test(brut) ? brut : 'index.html';

  function annoncer(texte, reussi = false) {
    const zone = $('message');
    zone.textContent = texte;
    zone.className = texte ? `bandeau-message ${reussi ? 'ok' : 'erreur'}` : 'bandeau-message est-cache';
  }

  function afficher() {
    const actif = Compte.actif();
    const connecte = actif && Compte.connecte();
    $('hors-ligne').hidden = actif;
    $('deja-connecte').hidden = !connecte;
    $('formulaires').hidden = !actif || connecte;
    $('lien-entrer').href = retour;
    Compte.habiller();
  }

  async function soumettre(formulaire, action) {
    const bouton = formulaire.querySelector('button[type="submit"]');
    bouton.disabled = true;
    annoncer('');
    try {
      const res = await action();
      if (!res.ok) {
        annoncer(res.message);
        return;
      }
      annoncer(`Bienvenue, ${res.user.pseudo} ! Ouverture du musée…`, true);
      location.replace(retour);
    } finally {
      bouton.disabled = false;
    }
  }

  $('form-connexion').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('connexion-email').value.trim();
    const motDePasse = $('connexion-mdp').value;
    if (!email || !motDePasse) {
      annoncer('Renseignez votre e-mail et votre mot de passe.');
      return;
    }
    soumettre(e.currentTarget, () => Compte.connecter({ email, motDePasse }));
  });

  $('form-inscription').addEventListener('submit', (e) => {
    e.preventDefault();
    const pseudo = $('inscription-pseudo').value.trim();
    const email = $('inscription-email').value.trim();
    const motDePasse = $('inscription-mdp').value;
    if (pseudo.length < 2) return annoncer('Choisissez un pseudo d’au moins 2 caractères.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return annoncer('Adresse e-mail invalide.');
    if (motDePasse.length < 6) return annoncer('Le mot de passe doit faire au moins 6 caractères.');
    if (motDePasse !== $('inscription-mdp2').value) return annoncer('Les deux mots de passe ne correspondent pas.');
    soumettre(e.currentTarget, () => Compte.inscrire({ pseudo, email, motDePasse }));
    return undefined;
  });

  // Une session gardée mais refusée par le serveur (expirée) : on l'oublie et on redemande.
  if (Compte.actif() && Compte.connecte()) {
    Compte.verifier().then((valide) => {
      if (!valide) {
        Stockage.supprimer('museum_2046_session');
        annoncer('Votre session a expiré : reconnectez-vous.');
      }
      afficher();
    });
  }

  afficher();
})();
