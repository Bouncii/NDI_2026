/**
 * La boutique et le portefeuille du joueur : bons, cartes en vente et classeur.
 * Chargé après config.js, salles.js, stockage.js, api.js, joueur.js, compte.js, progression.js,
 * suivi.js (et contenu.js s'il est présent).
 *
 * Avec un compte connecté (js/services/compte.js), la base de données fait foi : le solde, les
 * cartes et les salles terminées en viennent, les énigmes sont créditées par le serveur
 * (POST /room/{id}/finish) et les achats passent par POST /users/{id}/buy. Le navigateur n'en
 * garde qu'une copie pour l'affichage. Sans back end, tout reste géré dans le navigateur.
 */
const Magasin = (() => {
  // Mêmes clés que la page de jeux : les bons gagnés ou perdus là-bas comptent ici.
  const CLE_BONS = 'ndi-bons';
  const CLE_CLASSEUR = 'ndi-carnet';
  const CLE_PRIMES = 'museum_2046_primes'; // énigmes déjà récompensées (hors ligne)
  const CLE_ATTENTE = 'museum_2046_fins_en_attente'; // salles à faire valider par le serveur
  const DEPART = 50; // solde d'un nouveau joueur
  const reglages = { primeEnigme: 300, prixCarte: 250, ...window.MUSEE_CONFIG?.boutique };

  // Le serveur fait foi dès qu'un compte est connecté.
  const enLigne = () => typeof Compte !== 'undefined' && Compte.actif() && Compte.connecte();

  const messageErreur = (res, defaut) => {
    const brut = res?.donnees?.error;
    return (typeof brut === 'string' ? brut : brut?.message) || res?.donnees?.message || defaut;
  };

  function solde() {
    const valeur = Stockage.lire(CLE_BONS, null);
    const nombre = Number(valeur);
    return valeur !== null && Number.isFinite(nombre) && nombre >= 0 ? Math.floor(nombre) : DEPART;
  }

  function definirSolde(valeur) {
    const nombre = Number(valeur);
    const propre = Number.isFinite(nombre) ? Math.max(0, Math.round(nombre)) : DEPART;
    Stockage.ecrire(CLE_BONS, propre);
    return propre;
  }

  function crediter(delta) {
    return definirSolde(solde() + Number(delta || 0));
  }

  function classeur() {
    const contenu = Stockage.lire(CLE_CLASSEUR, null);
    return Array.isArray(contenu?.carnet) ? contenu.carnet : [];
  }

  // Les cartes sont les inventions des salles 01 à 04 (la salle 05 en redemande les dates).
  // Elles ne sont en vente qu'une fois l'énigme de leur salle résolue : elles en donnent les dates.
  function cartes() {
    const possedees = new Set(classeur().map((carte) => String(carte.id)));
    return SALLES.filter((salle) => salle.mecanique !== 'souvenirs').flatMap((salle) => {
      const enVente = Progression.lire(salle.id).resolue;
      return salle.inventions.map((inv) => {
        const id = inv.inventionId ?? inv.ref;
        return {
          id,
          salle: salle.number,
          ref: inv.ref,
          categorie: inv.category,
          titre: inv.title,
          annee: inv.year,
          description: inv.description,
          prix: inv.prix ?? reglages.prixCarte,
          enVente,
          possedee: possedees.has(String(id)),
        };
      });
    });
  }

  function bilan() {
    const toutes = cartes();
    return { solde: solde(), possedees: toutes.filter((c) => c.possedee).length, total: toutes.length };
  }

  /* ---------- Salles terminées : crédit par le serveur ---------- */

  const attente = () => {
    const brut = Stockage.lire(CLE_ATTENTE, {});
    return brut && typeof brut === 'object' && !Array.isArray(brut) ? brut : {};
  };

  function retirerAttente(numero) {
    const reste = { ...attente() };
    delete reste[numero];
    Stockage.ecrire(CLE_ATTENTE, reste);
  }

  // Envoie la fin d'une salle au serveur. preuve : { code } ou, en salle 05, { annees: [...] }.
  async function envoyerFin(numero, preuve) {
    const joueur = Joueur.id();
    const valeurs = { id: Number(numero), numero, joueur };
    if (!Api.adresse('finirSalle', valeurs)) return { ok: false, message: null };
    let res;
    try {
      res = await Api.post('finirSalle', { user_id: Number(joueur), ...preuve }, valeurs);
    } catch (_err) {
      // Serveur injoignable : la fin attend le prochain passage (synchroniser).
      Stockage.ecrire(CLE_ATTENTE, { ...attente(), [numero]: preuve });
      return { ok: false, message: 'Serveur injoignable : vos bons seront crédités plus tard.' };
    }
    if (res?.ok) {
      retirerAttente(numero);
      const nouveau = Number(res.donnees?.new_sold);
      if (Number.isFinite(nouveau)) definirSolde(nouveau);
      return { ok: true, gain: Number(res.donnees?.reward_added) || 0 };
    }
    if (res && res.status >= 500) {
      Stockage.ecrire(CLE_ATTENTE, { ...attente(), [numero]: preuve });
    } else {
      retirerAttente(numero);
    }
    return { ok: false, message: messageErreur(res, 'Le serveur n’a pas validé la salle.') };
  }

  // Appelé par la page de salle quand l'énigme est résolue.
  async function terminerSalle(salle, preuve) {
    if (!enLigne()) return { ok: true, local: true };
    return envoyerFin(salle.number, preuve);
  }

  /* ---------- Synchronisation avec la base ---------- */

  let synchro = null;

  async function synchroniserMaintenant() {
    if (!enLigne()) return false;
    const joueur = Joueur.id();
    let maj = false;

    // D'abord les salles terminées hors connexion.
    for (const [numero, preuve] of Object.entries(attente())) {
      const res = await envoyerFin(numero, preuve);
      if (res.ok) maj = true;
    }

    const [resSolde, resCartes, resSalles] = await Promise.all(
      ['solde', 'cartes', 'sallesTerminees'].map((route) => Api.get(route, { joueur }).catch(() => null)),
    );

    const soldServeur = Number(resSolde?.donnees?.sold ?? resSolde?.donnees?.solde);
    if (resSolde?.ok && Number.isFinite(soldServeur)) {
      definirSolde(soldServeur);
      maj = true;
    }

    const liste = resCartes?.donnees?.cards ?? resCartes?.donnees?.carnet ?? resCartes?.donnees;
    if (resCartes?.ok && Array.isArray(liste)) {
      const carnet = liste.map((c) => ({
        id: c.id ?? c.invention_id,
        titre: c.titre ?? c.name ?? c.title ?? '',
        annee: c.annee ?? c.year ?? '',
        description: c.description ?? '',
        quantite: c.quantite ?? 1,
      }));
      Stockage.ecrire(CLE_CLASSEUR, { carnet });
      maj = true;
    }

    if (resSalles?.ok && Array.isArray(resSalles.donnees)) {
      resSalles.donnees.forEach((ligne) => {
        const numero = String(ligne.id ?? ligne.id_room ?? '').padStart(2, '0');
        const salle = SALLES.find((s) => s.number === numero);
        if (salle && Progression.marquerResolue(salle.id)) maj = true;
      });
    }
    return maj;
  }

  // Solde, cartes et salles terminées depuis le serveur. Renvoie true si quelque chose a été lu.
  function synchroniser() {
    if (!synchro) {
      synchro = synchroniserMaintenant()
        .catch((erreur) => {
          console.warn('Synchronisation avec le serveur impossible', erreur);
          return false;
        })
        .finally(() => { synchro = null; });
    }
    return synchro;
  }

  /* ---------- Achat ---------- */

  async function acheter(id) {
    const carte = cartes().find((c) => String(c.id) === String(id));
    const refus = (message) => ({ ok: false, message });
    if (!carte) return refus('Carte introuvable.');
    if (!carte.enVente) return refus(`Résolvez d'abord l'énigme ${carte.salle}.`);
    if (carte.possedee) return refus('Cette carte est déjà dans votre classeur.');
    if (solde() < carte.prix) return refus(`Il vous manque ${carte.prix - solde()} bons.`);

    if (enLigne()) {
      const inventionId = Number(carte.id);
      if (!Number.isInteger(inventionId) || inventionId <= 0) {
        return refus('Le catalogue du serveur n’est pas chargé : rechargez la page.');
      }
      let res;
      try {
        res = await Api.post('acheter', { invention_id: inventionId }, { joueur: Joueur.id() });
      } catch (_err) {
        return refus('Serveur injoignable pour valider l\'achat.');
      }
      if (!res?.ok) {
        // Le serveur sait mieux : solde ou cartes ont pu changer ailleurs.
        synchroniser();
        return refus(messageErreur(res, 'Achat refusé par le serveur.'));
      }
      const nouveau = Number(res.donnees?.new_sold ?? res.donnees?.sold ?? res.donnees?.solde);
      definirSolde(Number.isFinite(nouveau) ? nouveau : solde() - carte.prix);
    } else {
      definirSolde(solde() - carte.prix);
    }

    const { titre, annee, description } = carte;
    Stockage.ecrire(CLE_CLASSEUR, { carnet: [...classeur(), { id: carte.id, titre, annee, description, quantite: 1 }] });
    Suivi.noter('carte_achetee', `room-${carte.salle}`, { carte: carte.id, prix: carte.prix });
    return { ok: true, carte, message: `« ${titre} » rejoint votre classeur.` };
  }

  // Hors ligne : chaque énigme résolue rapporte des bons, une seule fois.
  // En ligne, c'est le serveur qui crédite (terminerSalle).
  function recompenser() {
    if (enLigne()) return;
    const lues = Stockage.lire(CLE_PRIMES, []);
    const deja = Array.isArray(lues) ? lues : [];
    const nouvelles = SALLES.filter((s) => Progression.lire(s.id).resolue && !deja.includes(s.id)).map((s) => s.id);
    if (!nouvelles.length) return;
    crediter(nouvelles.length * reglages.primeEnigme);
    Stockage.ecrire(CLE_PRIMES, [...deja, ...nouvelles]);
  }

  function reinitialiser() {
    [CLE_BONS, CLE_CLASSEUR, CLE_PRIMES].forEach((cle) => Stockage.supprimer(cle));
  }

  document.addEventListener('musee:suivi', (e) => {
    if (e.detail.type === 'salle_resolue') recompenser();
    if (e.detail.type === 'partie_reinitialisee') reinitialiser();
  });
  recompenser(); // énigmes résolues avant que la boutique existe

  // Les pages attendent « Magasin.pret » : textes de la base (Contenu) puis données du compte.
  // Une page qui part vers compte.html n'affiche rien.
  const pret = (typeof Compte !== 'undefined' && Compte.autorise === false)
    ? new Promise(() => {})
    : Promise.resolve(typeof Contenu !== 'undefined' ? Contenu.pret : 'local')
      .then(async (source) => {
        await synchroniser();
        return source;
      });

  return {
    solde,
    definirSolde,
    crediter,
    cartes,
    bilan,
    acheter,
    synchroniser,
    terminerSalle,
    enLigne,
    pret,
    prime: reglages.primeEnigme,
  };
})();
