/**
 * Clavier mécanique à 4 chiffres et zone de retour pour salle.html.
 */
const ClavierSalle = (() => {
  const TOUCHES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];

  function creer({ grille, ecran, panneau, retour, estBloque }) {
    let saisie = [];

    function afficher() {
      if (ecran) ecran.textContent = [0, 1, 2, 3].map((i) => saisie[i] ?? '_').join(' ');
    }

    function vider() {
      saisie = [];
      afficher();
    }

    function cacherMessage() {
      if (retour) retour.className = 'hidden';
    }

    function message(texte, reussi) {
      if (!retour) return;
      retour.textContent = texte;
      retour.className = `mt-3 p-3 font-mono text-xs font-bold border-2 border-black ${
        reussi ? 'bg-emerald-200 text-black' : 'bg-stampRed text-white'
      }`;
    }

    function secouer() {
      if (!panneau) return;
      panneau.classList.remove('shake-error');
      void panneau.offsetWidth;
      panneau.classList.add('shake-error');
    }

    function taper(touche) {
      if (estBloque()) return;
      if (touche === 'C') saisie = [];
      else if (touche === '⌫') saisie.pop();
      else if (saisie.length < 4) saisie.push(touche);
      afficher();
    }

    if (grille && !grille.dataset.ready) {
      grille.dataset.ready = '1';
      TOUCHES.forEach((touche) => {
        const bouton = document.createElement('button');
        bouton.type = 'button';
        bouton.textContent = touche;
        if (touche === 'C') bouton.setAttribute('aria-label', 'Effacer tout');
        if (touche === '⌫') bouton.setAttribute('aria-label', 'Effacer le dernier chiffre');
        bouton.className = `py-2.5 font-mono text-base font-bold border-2 border-black shadow-brutalSm active:translate-x-[1px] active:translate-y-[1px] transition cursor-pointer ${
          touche === 'C' || touche === '⌫' ? 'bg-paperDark hover:bg-stampRed hover:text-white' : 'bg-white hover:bg-stampAmber'
        }`;
        bouton.addEventListener('click', () => taper(touche));
        grille.appendChild(bouton);
      });
    }

    return {
      afficher,
      vider,
      cacherMessage,
      message,
      secouer,
      valeur: () => saisie.join(''),
      longueur: () => saisie.length,
    };
  }

  return { creer };
})();
