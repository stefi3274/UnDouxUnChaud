'use client';

import { useEffect, useRef, useState } from 'react';

// Braises qui montent derrière le logo (valeurs fixes : rendu identique serveur/navigateur).
const BRAISES = Array.from({ length: 20 }, (_, i) => ({
  x: (i * 37 + 8) % 100,
  d: 3.2 + ((i * 13) % 10) / 4,
  dl: ((i * 7) % 14) / 6,
  sz: 4 + ((i * 5) % 6),
  dx: (i % 2 ? 1 : -1) * (12 + ((i * 9) % 46)),
}));

// Écran d'ouverture : le nom s'écrit à la plume, le trait se déploie, une
// goutte tombe, des braises montent. Touche ou clique pour passer.
export default function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [sortie, setSortie] = useState(false);
  const [disparait, setDisparait] = useState(false);
  const timers = useRef([]);

  function terminer() {
    try { sessionStorage.setItem('udc_splash_vu', '1'); } catch {}
    setVisible(false);
  }

  function lancerSortie() {
    timers.current.forEach(clearTimeout);
    setSortie(true);
    timers.current = [
      setTimeout(() => setDisparait(true), 450),
      setTimeout(terminer, 900),
    ];
  }

  useEffect(() => {
    let ageConfirme = null;
    try {
      ageConfirme = localStorage.getItem('udc_age_confirme');
    } catch {}

    // Si l'âge n'est pas encore confirmé, la bannière d'âge (avec son
    // propre logo) va s'afficher juste après : inutile de montrer les
    // deux écrans de marque à la suite.
    if (ageConfirme !== '1') {
      setVisible(false);
      return;
    }

    let dejaVu = null;
    try { dejaVu = sessionStorage.getItem('udc_splash_vu'); } catch {}
    if (dejaVu === '1') {
      setVisible(false);
      return;
    }

    const reduit = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    timers.current = [setTimeout(lancerSortie, reduit ? 900 : 3100)];
    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`udc-splash${sortie ? ' sortie' : ''}${disparait ? ' disparait' : ''}`}
      onClick={lancerSortie}
      role="presentation"
    >
      <div className="udc-splash-lueur" />
      <div className="udc-splash-braises" aria-hidden="true">
        {BRAISES.map((b, i) => (
          <i key={i} style={{ '--x': `${b.x}%`, '--d': `${b.d}s`, '--dl': `${b.dl}s`, '--sz': `${b.sz}px`, '--dx': `${b.dx}px` }} />
        ))}
      </div>

      <div className="udc-splash-centre">
        <div className="udc-splash-mot" role="img" aria-label="UnDouxUnChaud">
          <span className="udc-splash-ecrit" aria-hidden="true">Un<em>Doux</em>Un<b>Chaud</b></span>
          <span className="udc-splash-etincelle" aria-hidden="true" />
          <svg className="udc-splash-trait" viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="udcTrait" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#FBD9C8" />
                <stop offset="0.55" stopColor="#EE8F7E" />
                <stop offset="1" stopColor="#E0452F" />
              </linearGradient>
            </defs>
            <path d="M2 24 C 70 38, 130 4, 200 20 S 330 34, 396 10" pathLength="1" />
          </svg>
          <span className="udc-splash-goutte" aria-hidden="true" />
          <span className="udc-splash-onde" aria-hidden="true" />
        </div>
        <p className="udc-splash-accroche">Du tendre au brûlant</p>
      </div>

      <div className="udc-splash-aube" />
    </div>
  );
}
