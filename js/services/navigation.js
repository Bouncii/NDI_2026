/**
 * Mémoire de navigation entre la tour/les étages, les salles d'énigme, la boutique et les jeux.
 * Permet aux pages boutique.html et gambling.html de proposer un retour direct vers le jeu
 * et vers la salle d'énigme en cours (ou la dernière visitée).
 * Chargé après stockage.js, salles.js et progression.js.
 */
const Navigation = (() => {
  const CLE_JEU = 'museum_2046_retour_jeu';
  const CLE_SALLE = 'museum_2046_retour_salle';
  const CLE_ORIGINE = 'museum_2046_origine_nav';

  function memoriserJeu(url = 'index.html#tour') {
    Stockage.ecrireSession(CLE_JEU, url);
    Stockage.ecrireSession(CLE_ORIGINE, 'jeu');
  }

  function memoriserSalle(numero) {
    const propre = String(numero ?? '').padStart(2, '0');
    if (!/^\d{2}$/.test(propre)) return;
    Stockage.ecrireSession(CLE_SALLE, propre);
    Stockage.ecrireSession(CLE_ORIGINE, 'salle');
  }

  function reinitialiser() {
    Stockage.supprimerSession(CLE_JEU);
    Stockage.supprimerSession(CLE_SALLE);
    Stockage.supprimerSession(CLE_ORIGINE);
  }

  function prochaineSalle() {
    const idx = SALLES.findIndex((s, i) => Progression.estOuverte(i) && !Progression.lire(s.id).resolue);
    return idx >= 0 ? SALLES[idx].number : null;
  }

  function lienJeu() {
    const brut = Stockage.lireSession(CLE_JEU, 'index.html#tour');
    const etage = typeof brut === 'string' ? brut.match(/^index\.html#etage-(0[1-5])$/) : null;
    if (etage) {
      const idx = Number(etage[1]) - 1;
      if (Progression.estVisitable(idx)) {
        return {
          href: `index.html#etage-${etage[1]}`,
          etage: etage[1],
          label: `← Retour au jeu (Étage ${etage[1]})`,
          labelCourt: `← Étage ${etage[1]}`,
        };
      }
    }
    return {
      href: 'index.html#tour',
      etage: null,
      label: '← Retour au jeu',
      labelCourt: '← La tour',
    };
  }

  function lienSalle() {
    const origine = Stockage.lireSession(CLE_ORIGINE, null);
    const derniere = Stockage.lireSession(CLE_SALLE, null);
    const valide = (num) => {
      if (!num) return false;
      const idx = SALLES.findIndex((s) => s.number === num);
      return idx >= 0 && Progression.estOuverte(idx);
    };

    let numero = null;
    if (origine === 'salle' && valide(derniere)) {
      numero = derniere;
    } else {
      numero = prochaineSalle() ?? (valide(derniere) ? derniere : SALLES[0]?.number ?? '01');
    }

    return {
      href: `salle.html?salle=${numero}`,
      numero,
      label: `← Salle d'énigme ${numero}`,
    };
  }

  function appliquerLiens({ jeu, enigme } = {}) {
    if (jeu) {
      const infoJeu = lienJeu();
      jeu.href = infoJeu.href;
      jeu.textContent = infoJeu.label;
      jeu.setAttribute('aria-label', infoJeu.etage
        ? `Retourner au jeu à l'étage ${infoJeu.etage}`
        : 'Retourner au jeu sur la tour du temps');
    }
    if (enigme) {
      const infoSalle = lienSalle();
      enigme.href = infoSalle.href;
      enigme.textContent = infoSalle.label;
      enigme.setAttribute('aria-label', `Aller dans la salle d'énigme ${infoSalle.numero}`);
    }
  }

  document.addEventListener('musee:suivi', (e) => {
    if (e.detail?.type === 'partie_reinitialisee') reinitialiser();
  });

  return {
    memoriserJeu,
    memoriserSalle,
    reinitialiser,
    prochaineSalle,
    lienJeu,
    lienSalle,
    appliquerLiens,
  };
})();
