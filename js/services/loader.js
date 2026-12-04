/**
 * Orchestrateur des transitions entre scènes :
 * - Loader 2D (LithaLoader2D) pour les pages et transitions 2D (boutique, classeur, tirages, compte).
 * - Loader 3D (LithaLoader3D) pour les scènes 3D (tour, étages, énigmes 3D) et leur navigation.
 */
const MuseeLoader = (() => {
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const noop = { setProgress() {}, finish() {}, close() {}, closed: Promise.resolve(true) };
  let courant = null;

  const PAGES_3D = new Set(['', 'index.html', 'salle.html']);

  function estDestination3D(url) {
    try {
      const cible = new URL(url, window.location.href);
      const fichier = cible.pathname.split('/').pop() ?? '';
      return PAGES_3D.has(fichier);
    } catch {
      return false;
    }
  }

  function titrePour(url) {
    try {
      const cible = new URL(url, window.location.href);
      const fichier = cible.pathname.split('/').pop() ?? '';
      if (fichier === 'salle.html') {
        const num = (cible.searchParams.get('salle') ?? '').padStart(2, '0');
        return num ? `SALLE ${num} · ARCHIVE 3D` : 'SALLE D’ÉNIGME 3D';
      }
      if (fichier === '' || fichier === 'index.html') {
        const etage = cible.hash.match(/^#etage-0([1-5])$/)?.[1];
        return etage ? `ÉTAGE ${etage} · MUSÉE 2046` : 'LA TOUR DU TEMPS';
      }
      if (fichier === 'boutique.html') return 'BOUTIQUE DU MUSÉE';
      if (fichier === 'classeur.html') return 'MON CLASSEUR';
      if (fichier === 'gambling.html') return 'SALLE DES TIRAGES';
      if (fichier === 'compte.html') return 'REGISTRE VISITEURS';
    } catch {}
    return 'CHARGEMENT…';
  }

  function ouvrir(api, options = {}) {
    if (!api?.open) return noop;
    courant?.close();
    const instance = api.open({
      humour: true,
      fermable: false,
      delaiFermeture: calme ? 120 : 550,
      ...options,
    });
    courant = instance;
    instance.closed.then(() => {
      if (courant === instance) courant = null;
    });
    return instance;
  }

  const ouvrir2D = (options = {}) => ouvrir(window.LithaLoader2D, { boisson: 'cappuccino', ...options });
  const ouvrir3D = (options = {}) => ouvrir(window.LithaLoader3D, { boisson: 'espresso', ...options });

  function fermerTout() {
    courant?.close();
    courant = null;
  }

  function naviguer(url, options = {}) {
    const mode3D = options.mode3D ?? estDestination3D(url);
    const cafe = (mode3D ? ouvrir3D : ouvrir2D)({
      titre: options.titre ?? titrePour(url),
      delaiFermeture: calme ? 80 : 400,
      ...options,
    });
    cafe.setProgress(45);
    setTimeout(() => cafe.finish(), calme ? 20 : 180);
    setTimeout(() => {
      window.location.href = url;
    }, calme ? 60 : 480);
  }

  const naviguer2D = (url, options = {}) => naviguer(url, { ...options, mode3D: false });
  const naviguer3D = (url, options = {}) => naviguer(url, { ...options, mode3D: true });

  // Interception des liens internes entre pages (2D <-> 2D, 2D <-> 3D, 3D <-> 3D)
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const lien = e.target.closest('a[href]');
    if (!lien || lien.target === '_blank' || lien.hasAttribute('download')) return;

    const brut = lien.getAttribute('href');
    if (!brut || brut.startsWith('#') || brut.startsWith('mailto:') || brut.startsWith('tel:')) return;

    const cible = new URL(lien.href, window.location.href);
    if (cible.origin !== window.location.origin) return;
    if (cible.pathname === window.location.pathname && cible.search === window.location.search) return;

    e.preventDefault();
    naviguer(lien.href);
  });

  // Sur les pages 2D (boutique, classeur, tirages), affiche le loader 2D pendant la synchro initiale
  const pageCourante = window.location.pathname.split('/').pop() ?? '';
  if (['boutique.html', 'classeur.html', 'gambling.html'].includes(pageCourante) && window.Magasin?.pret) {
    const cafeInit = ouvrir2D({ titre: titrePour(window.location.href), delaiFermeture: calme ? 100 : 450 });
    cafeInit.setProgress(40);
    window.Magasin.pret.finally(() => cafeInit.finish());
  }

  // Nettoie tout loader si la page est restaurée via le bouton Précédent (bfcache)
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) fermerTout();
  });

  return { ouvrir2D, ouvrir3D, naviguer, naviguer2D, naviguer3D, fermerTout };
})();