// Saisons du site (hémisphère nord, saisons météorologiques) :
//   hiver : déc. à févr. | printemps : mars à mai | été : juin à août | automne : sept. à nov.
// L'ambiance visuelle (lueurs, particules, couleurs) est gérée en CSS par
// l'attribut data-saison de <html> ; ce fichier fournit les textes et le calcul.
export const FUSEAU = 'America/Port-au-Prince';

export const SAISONS = {
  hiver: {
    nom: 'Hiver', emoji: '❄️',
    eyebrow: 'Saison de la braise',
    phrase: 'Les nuits sont longues, les textes sont chauds.',
  },
  printemps: {
    nom: 'Printemps', emoji: '🌸',
    eyebrow: 'Saison des éveils',
    phrase: 'Tout renaît, les envies aussi.',
  },
  ete: {
    nom: 'Été', emoji: '☀️',
    eyebrow: 'Saison de la chaleur',
    phrase: 'Peaux dorées, nuits moites, mots brûlants.',
  },
  automne: {
    nom: 'Automne', emoji: '🍂',
    eyebrow: 'Saison des abandons',
    phrase: 'Les feuilles tombent, les corps se rapprochent.',
  },
};

export function saisonDuMois(mois) {
  if (mois === 12 || mois <= 2) return 'hiver';
  if (mois <= 5) return 'printemps';
  if (mois <= 8) return 'ete';
  return 'automne';
}

export function saisonDuJour(date = new Date()) {
  let mois;
  try {
    mois = Number(new Intl.DateTimeFormat('en-US', { timeZone: FUSEAU, month: 'numeric' }).format(date));
  } catch {
    mois = date.getMonth() + 1;
  }
  return saisonDuMois(mois);
}

// Script exécuté dans <head>, avant l'affichage, pour poser data-saison sur
// <html> sans flash. Permet aussi de prévisualiser une saison : ajoute
// ?saison=hiver|printemps|ete|automne à n'importe quelle adresse du site
// (ou ?saison=auto pour revenir à la saison réelle).
export const SCRIPT_SAISON = `(function(){var ok={hiver:1,printemps:1,ete:1,automne:1};var s=null;try{var q=new URLSearchParams(location.search).get('saison');if(q==='auto'){sessionStorage.removeItem('udc_saison_test');}else if(q&&ok[q]){sessionStorage.setItem('udc_saison_test',q);}s=sessionStorage.getItem('udc_saison_test');}catch(e){}if(!s||!ok[s]){var m;try{m=+new Intl.DateTimeFormat('en-US',{timeZone:'${FUSEAU}',month:'numeric'}).format(new Date());}catch(e){m=new Date().getMonth()+1;}s=(m===12||m<=2)?'hiver':(m<=5)?'printemps':(m<=8)?'ete':'automne';}document.documentElement.setAttribute('data-saison',s);})();`;
