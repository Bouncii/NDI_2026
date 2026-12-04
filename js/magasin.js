/**
 * La boutique et le portefeuille du joueur : bons, cartes en vente et classeur.
 * C'est le seul fichier à modifier pour brancher la boutique et le solde côté back end (BACKEND.md).
 * Chargé après config.js, salles.js, stockage.js, api.js, joueur.js, progression.js et suivi.js.
 */
const Magasin = (() => {
  // Mêmes clés que la page de jeux : les bons gagnés ou perdus là-bas comptent ici.
  const CLE_BONS = 'ndi-bons';
  const CLE_CLASSEUR = 'ndi-carnet';
  const CLE_PRIMES = 'museum_2046_primes'; // énigmes déjà récompensées
  const DEPART = 50; // solde d'un nouveau joueur
  const reglages = { primeEnigme: 300, prixCarte: 250, ...window.MUSEE_CONFIG?.boutique };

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

  // Synchronise le solde et les cartes depuis le serveur lorsque ces routes sont configurées.
  async function synchroniser() {
    const joueur = Joueur.id();
    let maj = false;
    try {
      const resSolde = await Api.get('solde', { joueur });
      const soldServeur = resSolde?.donnees?.sold ?? resSolde?.donnees?.solde ?? resSolde?.donnees?.user?.sold;
      if (resSolde?.ok && Number.isFinite(Number(soldServeur))) {
        definirSolde(Number(soldServeur));
        maj = true;
      }
    } catch (_err) {
      // Repli sur le solde local.
    }

    try {
      const resCartes = await Api.get('cartes', { joueur });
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
    } catch (_err) {
      // Repli sur le classeur local.
    }
    return maj;
  }

  async function acheter(id) {
    const carte = cartes().find((c) => String(c.id) === String(id));
    const refus = (message) => ({ ok: false, message });
    if (!carte) return refus('Carte introuvable.');
    if (!carte.enVente) return refus(`Résolvez d'abord l'énigme ${carte.salle}.`);
    if (carte.possedee) return refus('Cette carte est déjà dans votre classeur.');
    if (solde() < carte.prix) return refus(`Il vous manque ${carte.prix - solde()} bons.`);

    if (Api.adresse('acheter', { joueur: Joueur.id() })) {
      try {
        const res = await Api.post('acheter', { invention_id: Number(carte.id) || carte.id }, { joueur: Joueur.id() });
        if (!res?.ok) return refus(res?.donnees?.message || 'Achat refusé par le serveur.');
        const soldeServeur = res.donnees?.sold ?? res.donnees?.solde;
        if (Number.isFinite(Number(soldeServeur))) definirSolde(Number(soldeServeur));
        else definirSolde(solde() - carte.prix);
      } catch (_err) {
        return refus('Serveur injoignable pour valider l\'achat.');
      }
    } else {
      definirSolde(solde() - carte.prix);
    }

    const { titre, annee, description } = carte;
    Stockage.ecrire(CLE_CLASSEUR, { carnet: [...classeur(), { id: carte.id, titre, annee, description, quantite: 1 }] });
    Suivi.noter('carte_achetee', `room-${carte.salle}`, { carte: carte.id, prix: carte.prix });
    return { ok: true, carte, message: `« ${titre} » rejoint votre classeur.` };
  }

  // Chaque énigme résolue rapporte des bons, une seule fois.
  function recompenser() {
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

  return {
    solde,
    definirSolde,
    crediter,
    cartes,
    bilan,
    acheter,
    synchroniser,
    prime: reglages.primeEnigme,
  };
})();
