/**
 * Progression du joueur, partagée par l'accueil et les salles (localStorage via Stockage).
 * Chargé après salles.js et stockage.js. Chaque étape est signalée par l'évènement « musee:suivi »,
 * que suivi.js transmet au back end : les salles n'ont rien à savoir du serveur.
 */
const Progression = (() => {
  const CLE = 'museum_2046_progression_v1';

  const vide = () => ({
    commencee: false,
    resolue: false, // résolue au moins une fois : ouvre la salle suivante
    essaiResolu: false, // l'essai en cours est terminé
    tempsMs: 0, // durée de l'essai en cours
    meilleurMs: null,
    erreurs: 0,
    indiceVu: false,
    souvenirs: [], // salle 05 : numéros des souvenirs retrouvés
    angles: {}, // salle 05 : orientation réglée par le joueur, par souvenir
    // Cumuls pour le récapitulatif de fin : ils survivent à « Rejouer ».
    essai: 1,
    premierMs: null, // temps de la première résolution : c'est celui qui compte
    tempsTotalMs: 0,
    erreursTotales: 0,
    indicesLus: 0,
    ouverteLe: null,
    resolueLe: null,
  });

  const tout = () => Stockage.lire(CLE, {});
  const lire = (id) => ({ ...vide(), ...tout()[id] });

  function modifier(id, changer) {
    const donnees = { ...tout() };
    const salle = { ...vide(), ...donnees[id] };
    changer(salle);
    donnees[id] = salle;
    Stockage.ecrire(CLE, donnees);
    return salle;
  }

  const signaler = (type, salle, donnees = {}) => {
    document.dispatchEvent(new CustomEvent('musee:suivi', { detail: { type, salle, donnees } }));
  };
  const maintenant = () => new Date().toISOString();

  return {
    lire,
    entrer(id) {
      const s = modifier(id, (salle) => {
        salle.commencee = true;
        salle.ouverteLe ??= maintenant();
      });
      signaler('salle_ouverte', id, { essai: s.essai, tempsMs: Math.round(s.tempsMs) });
    },
    ajouterTemps: (id, ms) => modifier(id, (s) => {
      if (s.essaiResolu) return;
      s.tempsMs += ms;
      s.tempsTotalMs += ms;
    }),
    erreur(id) {
      const s = modifier(id, (salle) => {
        salle.erreurs += 1;
        salle.erreursTotales += 1;
      });
      signaler('code_refuse', id, { essai: s.essai, erreurs: s.erreurs, tempsMs: Math.round(s.tempsMs) });
    },
    indice(id) {
      let premier = false;
      const s = modifier(id, (salle) => {
        if (salle.essaiResolu || salle.indiceVu) return;
        salle.indiceVu = true;
        salle.indicesLus += 1;
        premier = true;
      });
      if (premier) signaler('indice_lu', id, { essai: s.essai, tempsMs: Math.round(s.tempsMs) });
    },
    resoudre(id) {
      let nouvelle = false;
      const s = modifier(id, (salle) => {
        if (salle.essaiResolu) return;
        salle.essaiResolu = true;
        salle.resolue = true;
        salle.meilleurMs = salle.meilleurMs === null ? salle.tempsMs : Math.min(salle.meilleurMs, salle.tempsMs);
        salle.premierMs ??= salle.tempsMs;
        salle.resolueLe ??= maintenant();
        nouvelle = true;
      });
      if (!nouvelle) return;
      signaler('salle_resolue', id, {
        essai: s.essai,
        dureeMs: Math.round(s.tempsMs),
        erreurs: s.erreurs,
        indiceVu: s.indiceVu,
        meilleurMs: Math.round(s.meilleurMs),
      });
    },
    // Salle terminée sur le compte (base de données) mais pas dans ce navigateur : sans évènement,
    // le serveur la connaît déjà. Renvoie true si quelque chose a changé.
    marquerResolue(id) {
      if (lire(id).resolue) return false;
      modifier(id, (salle) => {
        salle.commencee = true;
        salle.resolue = true;
        salle.essaiResolu = true;
      });
      return true;
    },
    retablir(id, numero) {
      let nouveau = false;
      const s = modifier(id, (salle) => {
        if (salle.souvenirs.includes(numero)) return;
        salle.souvenirs = [...salle.souvenirs, numero];
        nouveau = true;
      });
      if (nouveau) signaler('souvenir_retabli', id, { essai: s.essai, numero, tempsMs: Math.round(s.tempsMs) });
    },
    regler: (id, numero, angle) => modifier(id, (s) => {
      s.angles = { ...s.angles, [numero]: angle };
    }),
    rejouer(id) {
      const s = modifier(id, (salle) => {
        Object.assign(salle, { essaiResolu: false, tempsMs: 0, erreurs: 0, indiceVu: false, souvenirs: [], angles: {} });
        salle.essai += 1;
      });
      signaler('salle_rejouee', id, { essai: s.essai });
    },
    reinitialiser() {
      Stockage.supprimer(CLE);
      signaler('partie_reinitialisee', null);
    },
    // L'énigme d'une salle est accessible dès que la précédente est résolue…
    estOuverte: (index) => index === 0 || lire(SALLES[index - 1].id).resolue,
    // … et son étage en 3D seulement une fois sa propre énigme résolue (comme dans la maquette 4).
    estVisitable: (index) => lire(SALLES[index].id).resolue,
    format(ms) {
      const total = Math.floor(ms / 1000);
      const heures = Math.floor(total / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      const secondes = String(total % 60).padStart(2, '0');
      return heures ? `${heures}:${String(minutes).padStart(2, '0')}:${secondes}` : `${minutes}:${secondes}`;
    },
  };
})();
