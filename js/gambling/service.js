const GamblingService = (() => {
  const MISE_PRESSE = 10;
  const MISE_ROUE = 20;
  const CLE_BONS = 'ndi-bons';

  const SYMBOLES = [
    { nom: 'ARCHIVE', triple: 90, paire: 25, poids: 24, svg: '<svg viewBox="0 0 48 48" fill="none" stroke="#111111" stroke-width="2.6"><rect x="8" y="10" width="32" height="28"/><line x1="8" y1="19" x2="40" y2="19"/><line x1="18" y1="27" x2="30" y2="27"/></svg>' },
    { nom: 'PRISME', triple: 110, paire: 30, poids: 20, svg: '<svg viewBox="0 0 48 48" fill="none" stroke="#111111" stroke-width="2.6"><polygon points="24,7 41,39 7,39"/><line x1="24" y1="7" x2="24" y2="39"/></svg>' },
    { nom: 'OBÉLISQUE', triple: 135, paire: 35, poids: 18, svg: '<svg viewBox="0 0 48 48" fill="none" stroke="#111111" stroke-width="2.6"><polygon points="24,6 30,15 32,41 16,41 18,15"/><line x1="18" y1="15" x2="30" y2="15"/></svg>' },
    { nom: 'SCEAU', triple: 160, paire: 45, poids: 15, svg: '<svg viewBox="0 0 48 48" fill="none" stroke="#d92b1e" stroke-width="2.6"><circle cx="24" cy="24" r="16"/><polygon points="24,11 37,24 24,37 11,24"/></svg>' },
    { nom: 'ASTRE', triple: 200, paire: 50, poids: 13, svg: '<svg viewBox="0 0 48 48" fill="none" stroke="#111111" stroke-width="2.6"><circle cx="24" cy="24" r="8" fill="#e3b23c"/><line x1="24" y1="4" x2="24" y2="12"/><line x1="24" y1="36" x2="24" y2="44"/><line x1="4" y1="24" x2="12" y2="24"/><line x1="36" y1="24" x2="44" y2="24"/><line x1="10" y1="10" x2="16" y2="16"/><line x1="32" y1="32" x2="38" y2="38"/><line x1="38" y1="10" x2="32" y2="16"/><line x1="16" y1="32" x2="10" y2="38"/></svg>' },
    { nom: 'COURONNE', triple: 250, paire: 60, poids: 10, svg: '<svg viewBox="0 0 48 48" fill="none" stroke="#111111" stroke-width="2.6"><polygon points="7,36 10,15 19,25 24,11 29,25 38,15 41,36" fill="#d92b1e"/><line x1="7" y1="40" x2="41" y2="40"/></svg>' },
  ];

  const SECTEURS_ROUE = [
    { label: '+150', color: '#e3b23c', textColor: '#111111', delta: 150 },
    { label: '+50', color: '#111111', textColor: '#f3efe6', delta: 50 },
    { label: '+20', color: '#e8e2d5', textColor: '#111111', delta: 20 },
    { label: 'RELANCE', color: '#263248', textColor: '#f3efe6', relance: true },
    { label: '-100', color: '#d92b1e', textColor: '#fff8f5', delta: -100 },
    { label: '+50', color: '#1c1c1c', textColor: '#f3efe6', delta: 50 },
    { label: '+20', color: '#dcd5c6', textColor: '#111111', delta: 20 },
    { label: 'RELANCE', color: '#1b2436', textColor: '#f3efe6', relance: true },
    { label: '+50', color: '#111111', textColor: '#f3efe6', delta: 50 },
    { label: '-100', color: '#b82015', textColor: '#fff8f5', delta: -100 },
    { label: '+20', color: '#e8e2d5', textColor: '#111111', delta: 20 },
    { label: 'PERDU', color: '#d8d1c2', textColor: '#111111', delta: 0 },
  ];

  const CYLINDRE = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const ROUGES = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

  let occupe = false;
  const ecouteurs = new Set();

  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const couleurRoulette = (n) => (n === 0 ? 'vert' : ROUGES.has(n) ? 'rouge' : 'noir');

  function solde() {
    if (typeof Magasin !== 'undefined') return Magasin.solde();
    const valeur = Stockage.lire(CLE_BONS, null);
    const nombre = Number(valeur);
    return valeur !== null && Number.isFinite(nombre) && nombre >= 0 ? Math.floor(nombre) : 50;
  }

  function definirSolde(valeur) {
    if (typeof Magasin !== 'undefined') {
      const s = Magasin.definirSolde(valeur);
      notifier();
      return s;
    }
    const propre = Math.max(0, Math.round(Number(valeur) || 0));
    Stockage.ecrire(CLE_BONS, propre);
    notifier();
    return propre;
  }

  function notifier() {
    const etat = { solde: solde(), occupe };
    ecouteurs.forEach((fn) => fn(etat));
  }

  function onChange(fn) {
    ecouteurs.add(fn);
    return () => ecouteurs.delete(fn);
  }

  function definirOccupe(valeur) {
    occupe = Boolean(valeur);
    notifier();
  }

  function urlJeu(action) {
    const cfg = Api.config();
    const route = cfg.routes?.gambling;
    if (!cfg.api || !route) return null;
    if (typeof route === 'object') {
      const chemin = route[action];
      return chemin ? cfg.api + chemin : null;
    }
    if (action === 'slot') return `${cfg.api}${route}/games/slot`;
    if (action === 'wheel') return `${cfg.api}${route}/games/wheel`;
    if (action === 'roulette') return `${cfg.api}${route}/games/roulette`;
    return `${cfg.api}${route}`;
  }

  async function appelerServeur(action, corps) {
    const url = urlJeu(action);
    if (!url) return null;
    const headers = typeof Joueur !== 'undefined' ? { 'x-player-id': Joueur.id() } : {};
    let res;
    try {
      res = await Api.requete(url, { methode: 'POST', corps, headers });
    } catch (_err) {
      throw new Error('Serveur injoignable.');
    }
    if (!res.ok || !res.donnees) {
      const brut = res.donnees?.error;
      const message = (typeof brut === 'string' ? brut : brut?.message)
        || res.donnees?.detail || res.donnees?.message || 'Erreur serveur.';
      throw new Error(message);
    }
    return res.donnees;
  }

  function tirerPondere() {
    const total = SYMBOLES.reduce((s, x) => s + x.poids, 0);
    let r = Math.random() * total;
    const idx = SYMBOLES.findIndex((x) => (r -= x.poids) <= 0);
    return idx === -1 ? 0 : idx;
  }

  async function jouerPresse() {
    if (occupe || solde() < MISE_PRESSE) return { ok: false };
    definirOccupe(true);

    try {
      const distant = await appelerServeur('slot', { joueur: typeof Joueur !== 'undefined' ? Joueur.id() : null });
      if (distant) {
        const soldeFinal = distant.money ?? distant.solde;
        definirSolde(solde() - MISE_PRESSE); // le solde du serveur s'affiche à la fin du tirage
        return {
          ok: true,
          distant: true,
          indices: distant.indices,
          win: Boolean(distant.win),
          statut: distant.statut,
          soldeFinal,
        };
      }
    } catch (err) {
      definirOccupe(false);
      return { ok: false, erreur: err.message };
    }

    definirSolde(solde() - MISE_PRESSE);
    const indices = [tirerPondere(), tirerPondere(), tirerPondere()];
    const [a, b, c] = indices;
    let gain = 0;
    let win = false;
    let statut = `AUCUN ALIGNEMENT (-${MISE_PRESSE})`;

    if (a === b && b === c) {
      const sym = SYMBOLES[a];
      gain = sym.triple;
      win = true;
      statut = `TRIPLÉ ${sym.nom} (+${sym.triple})`;
    } else if (a === b || b === c || a === c) {
      const sym = SYMBOLES[a === b ? a : b === c ? b : a];
      gain = sym.paire;
      win = true;
      statut = `PAIRE ${sym.nom} (+${sym.paire})`;
    }

    return { ok: true, indices, win, gain, statut };
  }

  async function jouerRoue() {
    if (occupe || solde() < MISE_ROUE) return { ok: false };
    definirOccupe(true);

    try {
      const distant = await appelerServeur('wheel', { joueur: typeof Joueur !== 'undefined' ? Joueur.id() : null });
      if (distant) {
        const soldeFinal = distant.money ?? distant.solde;
        definirSolde(solde() - MISE_ROUE);
        return {
          ok: true,
          distant: true,
          etapes: distant.etapes,
          soldeFinal,
        };
      }
    } catch (err) {
      definirOccupe(false);
      return { ok: false, erreur: err.message };
    }

    definirSolde(solde() - MISE_ROUE);
    const etapes = [];
    let deltaFinal = 0;

    for (let depth = 0; depth < 5; depth += 1) {
      const idx = randInt(0, SECTEURS_ROUE.length - 1);
      const sec = SECTEURS_ROUE[idx];
      if (sec.relance) {
        etapes.push({ index: idx, relance: true, statut: 'RELANCE GRATUITE EN COURS...' });
      } else {
        deltaFinal = sec.delta;
        const statut = sec.delta > 0
          ? `CRAN VERROUILLÉ : +${sec.delta} BONS`
          : sec.delta < 0
            ? 'CRAN PÉNALITÉ : -100 (PLANCHER 0)'
            : 'CRAN NEUTRE : PERDU (0)';
        etapes.push({ index: idx, relance: false, delta: sec.delta, statut });
        break;
      }
    }

    if (etapes.length > 0 && etapes[etapes.length - 1].relance) {
      etapes.push({
        index: etapes[etapes.length - 1].index,
        relance: false,
        delta: 0,
        statut: 'LIMITE DE 5 RELANCES ATTEINTE',
      });
    }

    return { ok: true, etapes, deltaFinal };
  }

  function evaluerRouletteLocal(num, mise, pari) {
    const coul = couleurRoulette(num);
    const parite = num === 0 ? 'zero' : num % 2 === 0 ? 'pair' : 'impair';

    if (pari.type === 'numero') {
      if (num === pari.valeur) {
        const mult = num === 0 ? 15 : 12;
        return { gain: mise * mult, texte: `BILLE SUR ${num} (${coul.toUpperCase()}) : +${mise * mult} (x${mult})` };
      }
      return { gain: 0, texte: `BILLE SUR ${num} (${coul.toUpperCase()}) : PERDU (-${mise})` };
    }
    if (pari.type === 'rouge' || pari.type === 'noir') {
      return coul === pari.type
        ? { gain: mise * 2, texte: `BILLE SUR ${num} (${coul.toUpperCase()}) : +${mise * 2} (x2)` }
        : { gain: 0, texte: `BILLE SUR ${num} (${coul.toUpperCase()}) : PERDU (-${mise})` };
    }
    return parite === pari.type
      ? { gain: mise * 2, texte: `BILLE SUR ${num} (${parite.toUpperCase()}) : +${mise * 2} (x2)` }
      : { gain: 0, texte: `BILLE SUR ${num} (${parite.toUpperCase()}) : PERDU (-${mise})` };
  }

  async function jouerCylindre(pari, miseBrute) {
    const mise = Math.max(1, Math.floor(Number(miseBrute) || 0));
    if (occupe || solde() < mise) return { ok: false };
    definirOccupe(true);

    try {
      const distant = await appelerServeur('roulette', {
        joueur: typeof Joueur !== 'undefined' ? Joueur.id() : null,
        mise,
        type: pari.type,
        valeur: pari.valeur,
      });
      if (distant) {
        const soldeFinal = distant.money ?? distant.solde;
        definirSolde(solde() - mise);
        return {
          ok: true,
          distant: true,
          numero: distant.numero,
          gain: distant.gain,
          statut: distant.statut,
          soldeFinal,
        };
      }
    } catch (err) {
      definirOccupe(false);
      return { ok: false, erreur: err.message };
    }

    definirSolde(solde() - mise);
    const num = randInt(0, 36);
    const res = evaluerRouletteLocal(num, mise, pari);
    return { ok: true, numero: num, gain: res.gain, statut: res.texte };
  }

  function terminerTirage({ delta = 0, soldeFinal = null } = {}) {
    if (soldeFinal !== null && soldeFinal !== undefined) {
      definirSolde(soldeFinal);
    } else if (delta !== 0) {
      definirSolde(solde() + delta);
    }
    definirOccupe(false);
  }

  return {
    MISE_PRESSE,
    MISE_ROUE,
    SYMBOLES,
    SECTEURS_ROUE,
    CYLINDRE,
    randInt,
    couleurRoulette,
    solde,
    estOccupe: () => occupe,
    definirOccupe,
    onChange,
    notifier,
    jouerPresse,
    jouerRoue,
    jouerCylindre,
    terminerTirage,
  };
})();