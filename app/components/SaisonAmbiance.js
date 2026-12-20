// Ambiance de saison : deux lueurs qui respirent derrière le contenu et de
// rares particules (flocons, pétales, poussière dorée, feuilles) qui passent
// devant, sans jamais gêner la lecture ni les clics. Tout le rendu dépend de
// l'attribut data-saison de <html> (voir globals.css) : aucun JavaScript au
// runtime, et rien à l'écran pour qui préfère les animations réduites.

// Valeurs fixes (pas de hasard) : le rendu serveur et navigateur sont identiques.
const PARTICULES = Array.from({ length: 18 }, (_, i) => ({
  x: (i * 37 + 9) % 100,
  y: (i * 53 + 7) % 90,
  duree: 14 + ((i * 7) % 11),
  delai: -((i * 5) % 17),
  taille: 7 + ((i * 3) % 8),
  derive: (i % 2 ? 1 : -1) * (30 + ((i * 11) % 70)),
  rotation: (i % 2 ? 1 : -1) * (180 + ((i * 29) % 360)),
}));

export default function SaisonAmbiance() {
  return (
    <>
      <div className="saison-lueur" aria-hidden="true" />
      <div className="saison-particules" aria-hidden="true">
        {PARTICULES.map((p, i) => (
          <i
            key={i}
            style={{
              '--x': `${p.x}vw`,
              '--y': `${p.y}vh`,
              '--d': `${p.duree}s`,
              '--dl': `${p.delai}s`,
              '--sz': `${p.taille}px`,
              '--dx': `${p.derive}px`,
              '--rot': `${p.rotation}deg`,
            }}
          />
        ))}
      </div>
    </>
  );
}
