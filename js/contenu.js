/**
 * Les énigmes et les inventions créées en base, lues à l'ouverture de chaque page (une requête par
 * salle). js/salles.js reste le contenu de secours : le serveur ne remplace que ce qu'il fournit.
 * Chargé après config.js, salles.js, api.js et suivi.js ; les pages attendent « Contenu.pret ».
 */
const Contenu = (() => {
  const ATTENTE = 3000;
  const SALLE = ['era', 'title', 'shortLabel', 'curatorialNote', 'riddlePrompt', 'hintText'];
  const FICHE = ['year', 'ref', 'category', 'title', 'description', 'clueTag', 'clueDetail', 'annee', 'enigme'];

  // Un texte venu du serveur n'est jamais interprété comme du HTML.
  function propre(valeur) {
    if (typeof valeur !== 'string' && typeof valeur !== 'number') return null;
    return String(valeur).replace(/</g, '‹').replace(/>/g, '›').trim() || null;
  }

  function recopier(cible, source, champs) {
    champs.forEach((champ) => {
      const texte = propre(source[champ]);
      if (texte !== null) cible[champ] = texte;
    });
  }

  // « 2007 », ou une date de la base (le décalage de fuseau ne doit pas changer l'année).
  function annee(valeur) {
    if (valeur === null || valeur === undefined) return null;
    if (/^\d{4}$/.test(String(valeur))) return String(valeur);
    const instant = new Date(valeur).getTime();
    return Number.isNaN(instant) ? null : String(new Date(instant + 12 * 3600 * 1000).getUTCFullYear());
  }

  const numeroDe = (valeur) => String(valeur ?? '').replace(/^room-/, '').padStart(2, '0');

  // Réponses de GET /room/{id} ({ id, enigma, inventions }) vers le format de js/salles.js.
  function adapter({ salles }) {
    return salles.map((recue) => {
      const numero = numeroDe(recue.numero ?? recue.id);
      const enigme = recue.enigma ?? {};
      return {
        ...recue,
        numero,
        id: undefined,
        riddlePrompt: recue.riddlePrompt ?? enigme.description,
        secretCode: recue.secretCode ?? enigme.code,
        enigmeId: recue.enigmeId ?? enigme.id,
        // Les inventions prennent la place des fiches dans leur ordre de création.
        inventions: [...(recue.inventions ?? [])]
          .sort((a, b) => (a.id ?? 0) - (b.id ?? 0))
          .map((invention) => ({
            ...invention,
            title: invention.title ?? invention.name,
            year: invention.year ?? annee(invention.annee),
            annee: annee(invention.annee),
            // En salle 05, la description d'une invention est la question du souvenir : elle ne
            // remplace pas le texte de la fiche.
            enigme: invention.enigme ?? (numero === '05' ? invention.description : undefined),
            description: numero === '05' ? undefined : invention.description,
          })),
      };
    });
  }

  function appliquer(fiches) {
    // La salle 05 passe en dernier : ses années renvoient aux fiches des quatre autres.
    const rangees = [...fiches].sort((a, b) => numeroDe(a.numero).localeCompare(numeroDe(b.numero)));
    rangees.forEach((fiche) => {
      const salle = SALLES.find((s) => s.number === numeroDe(fiche.numero) || s.id === fiche.id);
      if (!salle) return;
      const souvenirs = salle.mecanique === 'souvenirs';

      const enigme = propre(fiche.riddlePrompt);
      const brut = fiche.secretCode;
      const code = propre(typeof brut === 'number' ? String(brut).padStart(4, '0') : brut);
      // Nouvelle énigme ou nouveau code : l'ancien code et l'ancien indice ne valent plus.
      if (!souvenirs && ((enigme && enigme !== salle.riddlePrompt) || (code && code !== salle.secretCode))) {
        salle.secretCode = null;
        salle.hintText = null;
      }
      recopier(salle, fiche, SALLE);
      if (code) salle.secretCode = code;
      if (!souvenirs && Number(fiche.enigmeId) > 0) salle.enigmeId = Number(fiche.enigmeId);

      (fiche.inventions ?? []).slice(0, salle.inventions.length).forEach((recue, k) => {
        if (!recue) return;
        const cible = salle.inventions[k];
        let origine = null;
        if (souvenirs) {
          // Un souvenir demande une question, et une année exposée dans l'une des salles 01 à 04.
          const an = propre(recue.annee) ?? cible.annee;
          origine = /^0[1-4]$/.test(recue.salleSource) ? recue.salleSource
            : SALLES.slice(0, 4).find((s) => s.inventions.some((inv) => inv.year === an))?.number;
          if (!propre(recue.enigme) || !origine) return;
        }
        const titre = propre(recue.title);
        if (titre && titre !== cible.title) {
          // Une autre invention : les mentions de l'ancienne disparaissent.
          cible.category = '';
          cible.description = '';
          if (!souvenirs) Object.assign(cible, { clueTag: '', clueDetail: '' });
        }
        // Pour la boutique : ce que la base appelle cette invention, et ce qu'elle coûte.
        if (!souvenirs && Number(recue.id) > 0) cible.inventionId = Number(recue.id);
        if (!souvenirs && Number(recue.price) > 0) cible.prix = Math.round(Number(recue.price));
        // En salle 05, la date affichée reste effacée.
        recopier(cible, recue, souvenirs ? FICHE.filter((champ) => champ !== 'year') : FICHE);
        if (souvenirs) {
          cible.salleSource = origine;
          cible.clueDetail = `Retrouvez son année en salle ${origine}`;
        }
      });
    });
  }

  // Une salle absente de la base (404) ou un serveur en panne : les textes locaux et leurs codes
  // restent, on peut jouer. Rien n'est mis en cache : une énigme de la base sans serveur pour la
  // vérifier bloquerait le joueur.
  async function lire(url) {
    const res = await Api.requete(url, { delai: ATTENTE });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`${res.status} sur ${url}`);
    return res.donnees;
  }

  // Renvoie d'où viennent les textes : 'serveur' ou 'local'.
  async function charger() {
    const adresses = SALLES
      .map((s) => Api.adresse('salle', { id: Number(s.number), numero: s.number }))
      .filter(Boolean);
    const recues = await Promise.all(adresses.map((url) => lire(url).catch((erreur) => {
      console.warn('Textes du serveur indisponibles', erreur);
      return null;
    })));
    const salles = recues.filter(Boolean);
    if (!salles.length) return 'local';
    const adaptateur = Api.config().adapterContenu ?? adapter;
    appliquer(await adaptateur({ salles }));
    return 'serveur';
  }

  const pret = charger().catch((erreur) => {
    console.warn('Textes du serveur ignorés', erreur);
    return 'local';
  });

  return { pret };
})();
