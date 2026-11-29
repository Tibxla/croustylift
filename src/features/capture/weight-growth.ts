// Ce que la plaque du poids gagne quand l'écran a de la place (retour de
// l'utilisateur du 29/11 sur la variante D1g : le surplus de hauteur faisait un
// trou entre « Dernière fois / Record » et la plaque du poids).
//
// `room` : la place libre dans l'instrument, en px (les espaces entre les blocs,
// planchers déduits), plaque du poids à sa taille de base. La plaque en prend un
// peu plus de la moitié, plafonnée ; le reste se répartit entre les blocs. Sous
// 24 px de place, rien ne grandit : la taille de prod, celle des écrans bas.
//
// Seul le POIDS grandit, chiffre et règle : les rangées Reps et RIR gardent leur
// hauteur (agrandies dans le prototype, l'utilisateur les a trouvées « trop
// aérées » sur leur fond plus clair).
//
// Pur : aucune dépendance à React ni à l'écran. La mesure est dans
// ExerciseCapture.tsx, avant le premier affichage.

/** Place libre en dessous de laquelle rien ne grandit (px). */
export const GROWTH_FLOOR = 24;
/** Part de la place libre que prend la plaque du poids. */
export const GROWTH_SHARE = 0.55;
/** Croissance maximale de la plaque (px) : 16 au chiffre, 24 à la règle. */
export const GROWTH_MAX = 40;
const DIGITS_MAX = 16;

export interface WeightGrowth {
  /** Px ajoutés à la taille du chiffre du poids (sa boîte grandit d'autant). */
  digits: number;
  /** Px ajoutés à la hauteur de la règle. */
  ruler: number;
}

/** La croissance totale de la plaque pour `room` px de place libre. */
export function weightGrowth(room: number): number {
  if (!Number.isFinite(room) || room < GROWTH_FLOOR) return 0;
  return Math.min(GROWTH_MAX, Math.round(GROWTH_SHARE * room));
}

/** Le partage entre le chiffre (deux cinquièmes, 16 px au plus) et la règle. */
export function splitGrowth(total: number): WeightGrowth {
  const digits = Math.min(DIGITS_MAX, Math.round(total * 0.4));
  return { digits, ruler: Math.max(0, total - digits) };
}
