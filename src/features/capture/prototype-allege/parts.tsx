// PROTOTYPE JETABLE (branche prototype/saisie-allegee, cf. variant.ts) : les
// deux pièces nouvelles des pistes allégées.
//
// `CompareLine` remplace le bloc « Cette série » + « Dernière fois » / « Record »
// (deux colonnes, trois lignes chacune) par UNE grille de deux lignes courtes :
// les libellés, puis les valeurs. Mêmes valeurs et mêmes signes que le bloc de
// prod (draft-score.ts) ; les mots de position (« au-dessus », « à égalité »)
// tombent, le signe et l'écart restent, le mot est dans le nom lu.
//
// `ValuesRow` (piste B) : la ligne des valeurs pré-remplies, « 171,25 kg × 8 ·
// RIR 1 », qui ouvre ou replie la règle et les rangées.
import { Icon, Sign, TONE } from '../../../ui';
import type { DraftScore, Standing } from '../draft-score';
import { formatWeight } from '../format';
import { bandParts } from '../set-band';

function Pos({ standing }: { standing: Standing | null }) {
  if (!standing) return null;
  return (
    <span className={`ml-1.5 inline-flex flex-none items-center gap-0.5 text-[14px] ${TONE[standing.v]}`}>
      <Sign v={standing.v} size={10} />
      {standing.gap && <span className="tnum font-medium [@media(max-width:359px)]:hidden">{standing.gap}</span>}
      {/* Seul, le ▬ se lit comme un tiret : « égal » le nomme. */}
      {standing.v === 'eq' && <span className="ml-0.5 [@media(max-width:359px)]:hidden">égal</span>}
    </span>
  );
}

function standingWords(s: Standing | null): string {
  if (!s) return '';
  return `, brouillon ${s.word}${s.gap ? ` (${s.gap})` : ''}`;
}

export function CompareLine({ score, onWord }: { score: DraftScore; onWord: () => void }) {
  const { last, record, live } = score;
  const lastText = last.kind === 'set' ? bandParts(last.set) : null;
  const lastAria =
    last.kind === 'set'
      ? `Dernière fois : ${formatWeight(last.set.weightKg)} kilos, ${last.set.reps} reps, RIR ${last.set.rir}${standingWords(last.standing)}`
      : `Dernière fois : ${last.word}`;
  const recAria =
    record.kind === 'record' ? `Record : ${record.label} ${record.value}${standingWords(record.standing)}` : `Record : ${record.word}`;
  const label = 'text-[13px] leading-[18px] text-muted';
  const value = 'tnum mt-0.5 flex h-7 min-w-0 items-center whitespace-nowrap text-[16px] font-medium text-ink [@media(max-width:359px)]:text-[15px]';
  return (
    // Trois colonnes souples (libellé sur valeur) : la première se rogne en
    // dernier recours, les deux autres gardent leur largeur.
    <section aria-label="Repères de cette série" className="mx-5 flex items-start gap-x-4 border-t border-line pt-2 [@media(max-width:359px)]:gap-x-3">
      <div className="min-w-0">
        <div className={label}>Dernière fois</div>
        <p aria-label={lastAria} className={value}>
          {lastText ? (
            <>
              <span className="truncate">
                {lastText.load}
                <span className="font-normal text-muted">{'\u2009'}{lastText.rir}</span>
              </span>
              {last.kind === 'set' && <Pos standing={last.standing} />}
            </>
          ) : (
            <span className="font-normal text-muted">—</span>
          )}
        </p>
      </div>
      <div className="flex-none">
        <div className={label}>Record</div>
        <p aria-label={recAria} className={value}>
          {record.kind === 'record' ? (
            <>
              <span>
                {record.value}
                {record.label === 'reps eff.' && <span className="font-normal text-muted"> r. eff.</span>}
              </span>
              <Pos standing={record.standing} />
            </>
          ) : (
            <span className="font-normal text-muted">—</span>
          )}
        </p>
      </div>
      <div className="ml-auto flex-none text-right">
        <div className={label}>Cette série</div>
        <p aria-live="polite" className="mt-0.5 flex h-7 items-center justify-end gap-1 whitespace-nowrap">
          {live?.label === 'reps eff.' ? (
            <span className="text-[13px] text-muted">r. eff.</span>
          ) : (
            <button
              type="button"
              onClick={onWord}
              aria-label="e1RM, ce que ça veut dire"
              className="-my-3 min-h-11 text-[13px] text-muted underline decoration-dim decoration-1 underline-offset-[3px] active:opacity-70"
            >
              e1RM
            </button>
          )}
          <span className="tnum text-[22px] font-medium leading-none tracking-[-0.01em] text-ink">{live ? live.value : '·'}</span>
        </p>
      </div>
    </section>
  );
}

/** Piste B : la ligne des valeurs pré-remplies ; son toucher ouvre ou replie la
 *  règle et les rangées. Une seule cible (la ligne entière, ✎ compris). */
export function ValuesRow({
  draft,
  open,
  onToggle,
}: {
  draft: { weightKg: number; reps: number; rir: number };
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={`${formatWeight(draft.weightKg)} kilos, ${draft.reps} reps, RIR ${draft.rir} : ${open ? 'replier les réglages' : 'régler'}`}
      className="mx-(--plate-inset) flex min-h-14 items-center justify-between gap-2 rounded-plate bg-surface pl-4 pr-1 text-left active:bg-line"
    >
      <span className="tnum min-w-0 truncate text-[22px] font-medium tracking-[-0.01em] text-ink">
        {formatWeight(draft.weightKg)}
        <span className="text-[16px] font-normal text-muted"> kg</span>
        <span className="text-muted"> × </span>
        {draft.reps}
        <span className="text-muted"> · </span>
        <span className="text-[16px] font-normal text-muted">RIR </span>
        {draft.rir}
      </span>
      <span aria-hidden className="flex h-11 w-11 flex-none items-center justify-center text-muted">
        <Icon name={open ? 'chevron-up' : 'edit'} size={22} />
      </span>
    </button>
  );
}
