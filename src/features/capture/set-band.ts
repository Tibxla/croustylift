// La bande des séries de la Salle, en modèle pur (le rendu : SetBand.tsx).
//
// UNE LIGNE SOUS CHAQUE NUMÉRO (demande de l'utilisateur du 25/11 : « enlève ce
// qu'il y a après la virgule, pour pouvoir quand même mettre le RIR »). Sous le
// numéro, « 171,2×8 R1 » : le poids, puis « ×reps », une espace fine, puis « R »
// et le RIR, en gris. La valeur exacte reste dans le nom lu (« 171,25 kilos, 8
// reps, RIR 1 ») et dans la feuille de correction, qui s'ouvre au toucher de la
// case.
//
// LE POIDS EN QUATRE CHIFFRES AU PLUS (second retour du 25/11 : « ne pas bloquer
// à pas de chiffres après la virgule, mais après un certain nombre de chiffres en
// tout »). Les décimales s'affichent tant que le poids tient en `BAND_DIGITS`
// chiffres ; au-delà elles sont TRONQUÉES, jamais arrondies vers le haut, et un
// zéro final tombe : 82,5 → « 82,5 », 171,25 → « 171,2 », 22,25 → « 22,25 »,
// 7,5 → « 7,5 », 100 → « 100 ».
//   Mesuré le 25/11 dans la case rendue (place utile, cases de la bande) : 86 px
//   à 393 px d'écran, 82 à 375, 78 à 360 (quatre cases), 93 à 320 (trois cases).
//   Depuis la pastille ajustée du 25/11 au soir (SetBand.tsx) : 81,25 à 393,
//   81,75 à 375, 78 à 380 et à 360, 93 à 320.
//   « 171,2×12 R4 » fait 86,5 px à 14 px : la ligne passe à 13 px dès 360 px
//   (75,6 px) et à 14 px sous 360 (86,5 px), au lieu de 14 et 15. À trois
//   chiffres, 14 px tenait (« 82,5×12 R4 » 77,6 px) mais 171,25 restait « 171 ».
//   Un RIR de 10 (83,5 px) se rogne en « … » jusqu'à 393 px depuis la pastille
//   ajustée du 25/11 au soir (il tenait à 393 avant) ; il tient à 414.
//
// LES CASES S'ÉTALENT QUAND ELLES TIENNENT TOUTES (retour de l'utilisateur du
// 29/11 : « 1 G » et « 1 D » calées à gauche laissaient la moitié de la ligne
// vide). La bande montre quatre cases entières, trois sous 360 px. Avec moins de
// cases que de colonnes, elles se partagent toute la largeur (`bandFit`) ;
// trois cases sous 360 px remplissent déjà leurs trois colonnes, quatre dès
// 360 px aussi (deux séries en unilatéral). Au-delà, rien ne change : largeur
// fixe, la bande défile.
//
// LE POIDS EN ENTIER QUAND IL TIENT (même retour, étendu à l'unilatéral) :
// chaque case écrit « 171,25×8 R1 » si cette ligne tient dans SA largeur
// (`bandWholeFits`, mesurée dans la case avant l'affichage, SetBand.tsx), et ne
// garde les quatre chiffres que sinon. Une case étalée (140 px au moins à deux
// cases, 106 à trois dès 360 px) loge toujours le poids entier ; une case de
// 88 px (quatre colonnes à 393) le loge à 8 reps, pas toujours à 12.
//
// LES CASES. Bilatéral : une case par série prévue (borne haute du plan), plus la
// série en cours si on la dépasse. Unilatéral : une case par CÔTÉ (« 2 G »,
// « 2 D »), rangées par série puis gauche, droite (`pairSidesByOrder`), quel que
// soit l'ordre de saisie : trois gauches de suite ne poussent pas « 1 D » après
// « 3 G ». La case en cours est celle que vise le côté choisi
// (`targetSlotForSide`), comme le rang que dit « Logger ».
import type { PerformedSet, Side } from '../../domain/types';
import { pairSidesByOrder, targetSlotForSide } from '../../domain/unilateral';
import { formatWeight } from './format';
import { badgeStatus, type SetBadge } from './set-badges';

export interface BandCell {
  key: string;
  /** Rang de la série dans la bande (1, 2, …). */
  rank: number;
  side: Side | null;
  /** Ce qui s'écrit au-dessus de la valeur : « 2 », « 2 G ». */
  label: string;
  state: 'logged' | 'current' | 'todo';
  /** La série loggée de la case, `null` sinon. */
  set: PerformedSet | null;
  /** Son index dans `sets` (pour son badge), -1 sans série. */
  index: number;
  /** Son id de ligne, `null` sans série ou pour un cache d'ancien format. */
  id: string | null;
}

type Values = Pick<PerformedSet, 'weightKg' | 'reps' | 'rir'>;

/** Fin du texte d'une case : 7 px avant son bord droit, le jeu de la pastille
 *  (4 px) et l'écart minimal avec elle (3 px). */
export const BAND_TEXT_END = 7;

/** La ligne au poids entier, large de `wholeWidth` px, tient-elle dans une case
 *  de `cellWidth` px (7 px gardés à la fin) ? Une case pas encore mesurée (0)
 *  garde les quatre chiffres. */
export function bandWholeFits(wholeWidth: number, cellWidth: number): boolean {
  return cellWidth > 0 && wholeWidth <= cellWidth - BAND_TEXT_END;
}

/** Chiffres du poids dans la bande, partie entière et décimales comprises. */
export const BAND_DIGITS = 4;

/** Le poids de la bande : `BAND_DIGITS` chiffres au plus, décimales tronquées
 *  au-delà (jamais arrondies vers le haut), sans zéro final. Calcul en
 *  centièmes entiers : `Math.trunc(0.29 * 100)` donnerait 28. */
export function bandWeight(kg: number): string {
  const hundredths = Math.round(kg * 100);
  const whole = Math.trunc(Math.abs(hundredths) / 100);
  const decimals = Math.max(0, Math.min(2, BAND_DIGITS - String(whole).length));
  const unit = 10 ** (2 - decimals);
  return formatWeight(Math.trunc(hundredths / unit) * unit / 100);
}

/** Les deux parts de la ligne : la charge (« 171,2×8 », poids en quatre
 *  chiffres au plus ; en entier, « 171,25×8 », dans une case étalée) et le RIR
 *  (« R1 »), que la case écrit en gris. */
export function bandParts({ weightKg, reps, rir }: Values, { fullWeight = false }: { fullWeight?: boolean } = {}): { load: string; rir: string } {
  return { load: `${fullWeight ? formatWeight(weightKg) : bandWeight(weightKg)}×${reps}`, rir: `R${rir}` };
}

/**
 * Comment la bande pose ses `count` cases :
 *   - `spread` : une ou deux cases, étalées sur toute la largeur, poids entier ;
 *   - `spread-wide` : trois cases, étalées dès 360 px (quatre colonnes), poids
 *     entier ; sous 360 px, elles remplissent déjà les trois colonnes et gardent
 *     la largeur fixe et le poids en quatre chiffres ;
 *   - `scroll` : quatre cases et plus, largeur fixe, la bande défile.
 */
export type BandFit = 'spread' | 'spread-wide' | 'scroll';

export function bandFit(count: number): BandFit {
  if (count <= 2) return 'spread';
  return count === 3 ? 'spread-wide' : 'scroll';
}

/**
 * Quand la pastille de la série en cours prend toute sa colonne, comme le trait
 * des autres cases (retour du 29/11 : « 1 D » paraissait plus étroite que
 * « 1 G ») : quand la bande montre TOUTES ses cases, sans défiler. Quatre
 * colonnes dès 360 px, trois en dessous :
 *   - `always` : trois cases ou moins, toutes visibles à toute largeur ;
 *   - `wide` : quatre cases (deux séries unilatérales, quatre bilatérales),
 *     toutes visibles dès 360 px ; en dessous la bande défile ;
 *   - `never` : cinq cases et plus, la bande défile, la pastille épouse son
 *     contenu.
 */
export function bandPillFill(count: number): 'always' | 'wide' | 'never' {
  if (count <= 3) return 'always';
  return count === 4 ? 'wide' : 'never';
}

/** La ligne entière, « 171,2×8 R1 » (espace fine). */
export function bandValue(values: Values): string {
  const { load, rir } = bandParts(values);
  return `${load}\u2009${rir}`;
}

/** La valeur exacte, pour le nom lu : « 171,25 kilos, 8 reps, RIR 1 ». */
export function bandName({ weightKg, reps, rir }: Values): string {
  return `${formatWeight(weightKg)} kilos, ${reps} reps, RIR ${rir}`;
}

const LETTER: Record<Side, string> = { left: 'G', right: 'D' };

export function bandCells({
  sets,
  setIds,
  plannedMax,
  unilateral,
  side,
}: {
  sets: PerformedSet[];
  /** Ids des lignes, alignés sur `sets` (`null` : cache d'ancien format). */
  setIds: (string | null)[];
  plannedMax: number;
  unilateral: boolean;
  /** Le côté choisi au sélecteur (unilatéral), `null` en bilatéral. */
  side: Side | null;
}): BandCell[] {
  const logged = (set: PerformedSet, rank: number, sd: Side | null): BandCell => {
    const index = sets.indexOf(set);
    return { key: `${rank}${sd ?? ''}:${index}`, rank, side: sd, label: sd ? `${rank} ${LETTER[sd]}` : `${rank}`, state: 'logged', set, index, id: setIds[index] ?? null };
  };
  const empty = (rank: number, sd: Side | null, state: 'current' | 'todo'): BandCell => ({
    key: `${rank}${sd ?? ''}`,
    rank,
    side: sd,
    label: sd ? `${rank} ${LETTER[sd]}` : `${rank}`,
    state,
    set: null,
    index: -1,
    id: null,
  });

  if (!unilateral || !side) {
    const slots = Math.max(plannedMax, sets.length + 1);
    return Array.from({ length: slots }, (_, i) => {
      const set = sets[i];
      if (set) return logged(set, i + 1, null);
      return empty(i + 1, null, i === sets.length ? 'current' : 'todo');
    });
  }

  const pairs = pairSidesByOrder(sets);
  const current = targetSlotForSide(sets, side);
  const slots = Math.max(plannedMax, pairs.length, current + 1);
  const cells: BandCell[] = [];
  for (let i = 0; i < slots; i++) {
    for (const sd of ['left', 'right'] as const) {
      const set = pairs[i]?.[sd] ?? null;
      cells.push(set ? logged(set, i + 1, sd) : empty(i + 1, sd, i === current && sd === side ? 'current' : 'todo'));
    }
  }
  return cells;
}

const sideWord = (c: BandCell) => (c.side === 'left' ? ', gauche' : c.side === 'right' ? ', droite' : '');

/** Le nom lu d'une case : rang, côté, valeurs EXACTES, statut ; ou « à faire ». */
export function bandCellName(c: BandCell, badges: readonly SetBadge[], draft: Values): string {
  if (c.state === 'logged' && c.set) {
    const st = badgeStatus(badges[c.index] ?? null);
    return `Série ${c.rank}${sideWord(c)}, ${bandName(c.set)}${st ? `, ${st.word}` : ''}`;
  }
  if (c.state === 'current') return `Série ${c.rank} en cours${sideWord(c)}, ${bandName(draft)}`;
  return `Série ${c.rank}${sideWord(c)}, à faire`;
}

/**
 * L'index de la case sur laquelle la bande se cale, la case en cours étant à
 * `current` : deux cases avant elle en bilatéral ; en unilatéral, le début de la
 * série d'avant, pour que « 2 G » et « 2 D » restent ensemble (jamais une vue
 * qui s'ouvre sur un « D »). Relecture du 25/11.
 *
 * `columns` : les cases entières à l'écran (quatre, trois sous 360 px). À trois,
 * la série d'avant entière poussait « 2 D » en quatrième case, hors de l'écran :
 * la vue part alors du début de sa paire, la case en cours toujours en vue.
 */
export function bandFirstShown(current: number, unilateral: boolean, columns = 4): number {
  if (current < 0) return 0;
  const first = unilateral ? Math.max(0, current - (current % 2) - 2) : Math.max(0, current - 2);
  if (current < first + columns) return first;
  return unilateral ? current - (current % 2) : current - columns + 1;
}
