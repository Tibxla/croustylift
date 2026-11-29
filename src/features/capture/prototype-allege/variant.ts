// PROTOTYPE JETABLE (branche prototype/saisie-allegee, jamais sur main).
// Question : l'instrument de la Salle allégé se lit-il mieux ? Trois pistes sur
// le vrai écran, choisies par `?variant=` :
//   - actuel : l'écran tel qu'en prod ;
//   - A : sans doublons (« Série n sur N » retiré, un bloc de comparaison
//     compact, Logger sans les valeurs, Annuler hors du pied) ;
//   - AC : A sans la frise des exos du haut, la position « 1/4 » près du nom ;
//   - B : A, puis une ligne des valeurs pré-remplies ; règle, Reps et RIR
//     repliés, ouverts au toucher (`&ouvert=1` pour ouvrir d'office).
// Sans paramètre : `null`, aucun chemin de rendu ne change.
//
// Lu UNE fois au chargement du module : une navigation interne qui réécrit
// l'URL ne fait pas perdre la variante.
export type ProtoVariant = 'actuel' | 'A' | 'AC' | 'B';

function read(): { variant: ProtoVariant | null; open: boolean } {
  if (typeof window === 'undefined') return { variant: null, open: false };
  const p = new URLSearchParams(window.location.search);
  const v = p.get('variant');
  const variant = v === 'actuel' || v === 'A' || v === 'AC' || v === 'B' ? v : null;
  return { variant, open: p.get('ouvert') === '1' };
}

const READ = read();

/** La variante du prototype, ou `null` (écran de prod). */
export const PROTO_VARIANT: ProtoVariant | null = READ.variant;
/** Vrai pour A, AC et B : les pistes allégées. */
export const PROTO_LIGHT = PROTO_VARIANT === 'A' || PROTO_VARIANT === 'AC' || PROTO_VARIANT === 'B';
/** B : réglages ouverts d'office (pour la capture dépliée). */
export const PROTO_B_OPEN = READ.open;
