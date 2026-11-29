// Sélecteur Gauche · Droite de l'instrument, en unilatéral (choix du 29/11,
// forme « U1 » du prototype) : un sélecteur à segments sur toute la largeur du
// contenu, deux moitiés égales, dans le style du `Choice` du kit (bloc levé,
// segment choisi à l'aplat de filet, rayons 12 et 9 px). Calé à gauche, l'ancien
// « Gauche faite · Droite » se lisait mal.
//
// Le côté déjà fait porte la coche « fait » du kit en vert sauge (la teinte de
// « fait », DESIGN.md) au lieu du mot « faite » : les deux moitiés ont la même
// forme. Le nom lu garde « Gauche, faite pour la série n ». Les cibles font
// 44 px de haut et débordent du bloc sans le grandir (28 px sur écran très bas,
// 32 sinon).
import type { Side } from '../../domain/types';
import { Icon } from '../../ui';

const WORD: Record<Side, string> = { left: 'Gauche', right: 'Droite' };

export function SideSelector({
  current,
  doneSides,
  doneRank,
  tight,
  onChoose,
}: {
  current: Side;
  doneSides: readonly Side[];
  doneRank: number;
  /** Écran très bas : la ligne se resserre d'un cran. */
  tight: boolean;
  onChoose: (side: Side) => void;
}) {
  const sides = ['left', 'right'] as const;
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
