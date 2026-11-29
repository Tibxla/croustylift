// PROTOTYPE (branche feat/saisie-d1g, à retirer quand l'utilisateur aura
// choisi) : deux formes du sélecteur Gauche · Droite de l'instrument, lues
// depuis `?cote=U1|U2` ; sans paramètre, le sélecteur actuel de la branche.
//   - U1 : sélecteur à segments sur toute la largeur du contenu, deux moitiés
//     égales, le style du `Choice` du kit (bloc levé, segment choisi à l'aplat
//     de filet, rayons 12 et 9 px) ;
//   - U2 : deux pastilles compactes, centrées, même hauteur et même largeur
//     (le choisi au fond de groupe, l'autre cerclé d'un filet).
// Dans les deux, le côté déjà fait porte la coche « fait » du kit en vert sauge
// (la teinte de « fait », DESIGN.md) au lieu du mot « faite » : les deux côtés
// ont la même forme. Le nom lu garde « Gauche, faite pour la série n ». Les
// cibles font 44 px de haut et débordent de la ligne visible sans la grandir.
import type { Side } from '../../../domain/types';
import { Icon } from '../../../ui';
import type { CoteVariant } from './cote';

const WORD: Record<Side, string> = { left: 'Gauche', right: 'Droite' };

export function SideSelectorProto({
  variant,
  current,
  doneSides,
  doneRank,
  tight,
  onChoose,
}: {
  variant: CoteVariant;
  current: Side;
  doneSides: readonly Side[];
  doneRank: number;
  /** Écran très bas : la ligne se resserre d'un cran. */
  tight: boolean;
  onChoose: (side: Side) => void;
}) {
  const sides = ['left', 'right'] as const;
  if (variant === 'U1') {
    return (
      <div
        role="radiogroup"
        aria-label="Côté à logger"
        className={`flex w-full rounded-block bg-surface p-[2px] ${tight ? 'h-7' : 'h-8'}`}
      >
        {sides.map((sd) => {
          const sel = sd === current;
          const done = doneSides.includes(sd);
          return (
            <button
              key={sd}
              type="button"
              role="radio"
              aria-checked={sel}
              aria-label={`${WORD[sd]}${done ? `, faite pour la série ${doneRank}` : ''}`}
              onClick={() => onChoose(sd)}
              // Cible de 44 px : elle déborde du bloc en haut et en bas sans le grandir.
              className={`relative flex-1 ${tight ? '-my-[10px]' : '-my-[8px]'} h-11`}
            >
              <span
                data-pastille
                className={`absolute inset-x-0 flex items-center justify-center gap-1.5 rounded-[9px] text-[16px] ${
                  tight ? 'inset-y-[10px]' : 'inset-y-[8px]'
                } ${sel ? 'bg-line font-semibold text-ink' : 'text-muted active:text-ink'}`}
              >
                {done && <Icon name="state-done" size={14} className="flex-none text-status-done" />}
                {WORD[sd]}
              </span>
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <div role="radiogroup" aria-label="Côté à logger" className={`flex w-full justify-center gap-2 ${tight ? 'h-7' : 'h-8'}`}>
      {sides.map((sd) => {
        const sel = sd === current;
        const done = doneSides.includes(sd);
        return (
          <button
            key={sd}
            type="button"
            role="radio"
            aria-checked={sel}
            aria-label={`${WORD[sd]}${done ? `, faite pour la série ${doneRank}` : ''}`}
            onClick={() => onChoose(sd)}
            className={`relative w-28 ${tight ? '-my-[8px]' : '-my-[6px]'} h-11`}
          >
            <span
              data-pastille
              className={`absolute inset-x-0 flex items-center justify-center gap-1.5 rounded-cell border text-[16px] ${
                tight ? 'inset-y-[8px]' : 'inset-y-[6px]'
              } ${sel ? 'border-transparent bg-surface font-semibold text-ink' : 'border-line text-muted active:text-ink'}`}
            >
              {done && <Icon name="state-done" size={14} className="flex-none text-status-done" />}
              {WORD[sd]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
