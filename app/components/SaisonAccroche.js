'use client';

import { useEffect, useState } from 'react';
import { SAISONS } from '@/lib/saison';

// Texte d'accroche de la saison. Le serveur donne la saison du jour ; une fois
// affiché, on s'aligne sur data-saison (utile pour la prévisualisation ?saison=).
export default function SaisonAccroche({ part, initiale = 'hiver' }) {
  const [cle, setCle] = useState(initiale);

  useEffect(() => {
    const s = document.documentElement.getAttribute('data-saison');
    if (s && SAISONS[s]) setCle(s);
  }, []);

  const saison = SAISONS[cle] || SAISONS.hiver;
  if (part === 'eyebrow') return <>{saison.emoji} {saison.eyebrow}</>;
  return <>{saison.phrase}</>;
}
