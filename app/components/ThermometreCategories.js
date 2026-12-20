import Link from 'next/link';

// "Choisis ta chaleur" : les catégories, du plus tendre au plus brûlant.
// Chaque tuile ouvre le fil de l'accueil filtré sur la catégorie.
const TUILES = [
  { value: 'un_doux', nom: 'Un Doux', tag: 'Caresses, frissons et premiers émois.', couleur: '#E85D8A', niveau: 1 },
  { value: 'un_chaud', nom: 'Un Chaud', tag: 'Le désir qui monte, les corps qui se cherchent.', couleur: '#3F8F5C', niveau: 2 },
  { value: 'piment', nom: 'Piment', tag: 'Audace, jeux et pointe de feu.', couleur: '#E08A1D', niveau: 3 },
  { value: 'piquant', nom: 'Piquant', tag: 'Sans retenue, pour les plus brûlants.', couleur: '#D4321F', niveau: 4 },
  { value: 'poemes', nom: 'Poèmes et Lettres', tag: 'Les mots du désir, en vers et en lettres.', couleur: '#9B5FC0', niveau: 0 },
  { value: 'chat_fiction', nom: 'Chat Fiction', tag: 'Des histoires qui se lisent en messages.', couleur: '#C9A227', niveau: 0 },
];

export default function ThermometreCategories() {
  return (
    <section className="thermo" aria-labelledby="thermo-titre">
      <h2 className="thermo-titre" id="thermo-titre">Choisis ta chaleur</h2>
      <p className="thermo-sous">Du plus tendre au plus brûlant : chaque univers a son rythme.</p>
      <div className="thermo-grille">
        {TUILES.map((t, i) => (
          <Link
            key={t.value}
            href={`/?categorie=${t.value}#fil`}
            className="thermo-tuile"
            style={{ '--c': t.couleur, '--i': i }}
          >
            <div className="thermo-nom">{t.nom}</div>
            <div className="thermo-tag">{t.tag}</div>
            {t.niveau > 0 && (
              <div className="thermo-niveau" aria-label={`Intensité ${t.niveau} sur 4`}>
                {[1, 2, 3, 4].map((n) => <i key={n} className={n <= t.niveau ? 'on' : ''} />)}
              </div>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
