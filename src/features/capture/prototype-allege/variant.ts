// PROTOTYPE JETABLE (branche prototype/saisie-allegee, jamais sur main).
// Question : l'instrument de la Salle allégé se lit-il mieux ? Trois pistes sur
// le vrai écran, choisies par `?variant=` :
//   - actuel : l'écran tel qu'en prod ;
//   - A : sans doublons (« Série n sur N » retiré, un bloc de comparaison
//     compact, Logger sans les valeurs, Annuler hors du pied) ;
//   - AC : A sans la frise des exos du haut, la position « 1/4 » près du nom ;
//   - B : A, puis une ligne des valeurs pré-remplies ; règle, Reps et RIR
//     repliés, ouverts au toucher (`&ouvert=1` pour ouvrir d'office).
// Second tour (retour de l'utilisateur sur A, AC et B) : base AC (sans frise,
// « 1/4 » près du nom, sans « Série n sur N »), bloc « Dernière fois » /
// « Record » de prod sur deux colonnes, « Annuler » gardé dans le pied,
// Logger court. Seule change la place de l'e1RM de la série en cours :
//   - D1 : discret dans la plaque du poids, sous le poids ;
//   - D2 : à droite dans le bouton Logger ;
//   - D3 : supprimé, les verdicts des deux colonnes jugent seuls.
// Troisième tour : D1 retenue, mais le surplus de hauteur fait un trou entre
// la comparaison et la plaque du poids. Même contenu que D1 :
//   - D1g : le surplus agrandit les commandes (plafonné), le reste réparti ;
//   - D1r : le surplus réparti à parts égales entre les blocs ;
//   - D1b : la comparaison collée aux plaques, le surplus sous la bande.
// Sans paramètre : `null`, aucun chemin de rendu ne change.
//
// Lu UNE fois au chargement du module : une navigation interne qui réécrit
// l'URL ne fait pas perdre la variante.
export type ProtoVariant = 'actuel' | 'A' | 'AC' | 'B' | 'D1' | 'D2' | 'D3' | 'D1g' | 'D1r' | 'D1b';

function read(): { variant: ProtoVariant | null; open: boolean } {
  if (typeof window === 'undefined') return { variant: null, open: false };
  const p = new URLSearchParams(window.location.search);
  const v = p.get('variant');
  const ALL: ProtoVariant[] = ['actuel', 'A', 'AC', 'B', 'D1', 'D2', 'D3', 'D1g', 'D1r', 'D1b'];
  const variant = ALL.find((x) => x === v) ?? null;
  return { variant, open: p.get('ouvert') === '1' };
}

const READ = read();

/** La variante du prototype, ou `null` (écran de prod). */
export const PROTO_VARIANT: ProtoVariant | null = READ.variant;
/** Vrai pour A, AC et B : la grille de comparaison et le pied sans Annuler. */
export const PROTO_LIGHT = PROTO_VARIANT === 'A' || PROTO_VARIANT === 'AC' || PROTO_VARIANT === 'B';
/** Second tour : D1, D2, D3. */
export const PROTO_D = PROTO_VARIANT !== null && PROTO_VARIANT.startsWith('D');
/** L'e1RM en cours sous le poids : D1 et ses trois déclinaisons. */
export const PROTO_D1 = PROTO_VARIANT !== null && PROTO_VARIANT.startsWith('D1');
/** Sans « Série n sur N » et Logger court : toutes les pistes. */
export const PROTO_SHORT = PROTO_LIGHT || PROTO_D;
/** Sans la frise des exos, « 1/4 » près du nom : AC et les D. */
export const PROTO_NO_INDEX = PROTO_VARIANT === 'AC' || PROTO_D;
/** B : réglages ouverts d'office (pour la capture dépliée). */
export const PROTO_B_OPEN = READ.open;
