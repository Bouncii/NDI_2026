/**
 * Validation des énigmes et des souvenirs : interroge le back end si configuré,
 * sinon vérifie localement sur les données de js/salles.js.
 * Chargé après config.js, api.js et joueur.js.
 */
const EnigmeService = (() => {
  function resultat(unlocked, code, message = null) {
    return {
      unlocked,
      message: message || (unlocked
        ? `Code ${code} accepté.`
        : `Code ${code} refusé. Consultez les fiches ou l'indice d'énigme.`),
    };
  }

  async function verifierCode(salle, code) {
    const cfg = Api.config();
    const joueur = Joueur.id();
    const enigme = salle.enigmeId;
    const url = enigme && Api.adresse('deverrouiller', {
      salle: salle.id,
      numero: salle.number,
      joueur,
      code,
      enigme,
    });

    if (url) {
      const estPost = cfg.methodeVerification === 'POST';
      try {
        const res = await Api.requete(url, {
          methode: estPost ? 'POST' : 'GET',
          corps: estPost ? { code, joueur, id_enigma: enigme } : null,
        });
        const recu = res.ok ? res.donnees : null;
        const bon = recu?.unlocked ?? recu?.valid;
        if (typeof bon === 'boolean') return resultat(bon, code, recu.message);
      } catch (_err) {
        // Serveur injoignable : repli local ci-dessous.
      }
    }

    // Énigme venue de la base sans son code : seul le serveur peut trancher.
    if (!salle.secretCode) {
      return {
        unlocked: false,
        injoignable: true,
        message: 'Le serveur ne répond pas : code non vérifié. Réessayez.',
      };
    }

    return resultat(code === salle.secretCode, code);
  }

  function verifierSouvenir(souvenir, annee) {
    const ok = String(annee) === String(souvenir.annee);
    return {
      ok,
      message: ok
        ? `Souvenir sauvé : ${souvenir.title}, ${souvenir.annee}.`
        : `${annee} n'est pas l'année de ce souvenir. Retournez voir la salle ${souvenir.salleSource}.`,
    };
  }

  return { verifierCode, verifierSouvenir };
})();
