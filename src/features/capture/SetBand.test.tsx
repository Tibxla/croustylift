// La bande des séries, rendue en HTML statique : ce qui s'écrit sous chaque
// numéro (une ligne, poids tronqué, RIR) et ce que lit le lecteur d'écran (la
// valeur exacte).
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { PerformedSet } from '../../domain/types';
import { bandCells } from './set-band';
import { SetBand } from './SetBand';

const draft = { weightKg: 126.25, reps: 12, rir: 4 };

function render(sets: PerformedSet[], unilateral: boolean, side: 'left' | 'right' | null, plannedMax: number) {
  const setIds = sets.map((_, i) => `id${i}`);
  return renderToStaticMarkup(
    <SetBand
      cells={bandCells({ sets, setIds, plannedMax, unilateral, side })}
      badges={sets.map((_, i) => (i === 0 ? { axis: 'reference', verdict: 'battu' } : null))}
      draft={draft}
      unilateral={unilateral}
      onEdit={() => {}}
    />,
  );
}

/** Les noms lus des cases, dans l'ordre (case à bouton : celui du bouton). */
function names(html: string): string[] {
  return html
    .split('<li')
    .slice(1)
    .map((chunk) => {
      const tag = chunk.slice(0, chunk.indexOf('>'));
      return (/aria-label="([^"]*)"/.exec(tag)?.[1] ?? /<button[^>]*aria-label="([^"]*)"/.exec(chunk)?.[1] ?? '').replace(/&#x27;|&#39;/g, '’');
    });
}

describe('SetBand', () => {
  it('bilatéral : une ligne sous le numéro, poids en quatre chiffres et RIR ; le nom lu garde la valeur exacte', () => {
    const html = render([{ order: 1, weightKg: 171.25, reps: 8, rir: 1 }], false, null, 4);
    // « 171,2×8 », puis le RIR en gris après une espace fine.
    expect(html).toMatch(/171,2×8<span[^>]*>\u2009R1</);
    expect(html).toMatch(/126,2×12<span[^>]*>\u2009R4</);
    expect(names(html)).toEqual([
      'Corriger la série 1, 171,25 kilos, 8 reps, RIR 1, battue',
      'Série 2 en cours, 126,25 kilos, 12 reps, RIR 4',
      'Série 3, à faire',
      'Série 4, à faire',
    ]);
  });

  it('unilatéral : une case par côté, « 1 G » puis « 1 D », le côté dans le nom lu', () => {
    const html = render([{ order: 1, weightKg: 12, reps: 10, rir: 2, side: 'left' }], true, 'right', 2);
    expect(html).toContain('>1 G<');
    expect(names(html)).toEqual([
      'Corriger la série 1, gauche, 12 kilos, 10 reps, RIR 2, battue',
      'Série 1 en cours, droite, 126,25 kilos, 12 reps, RIR 4',
      'Série 2, gauche, à faire',
      'Série 2, droite, à faire',
    ]);
  });

  it('deux séries prévues : les deux cases s’étalent sur toute la largeur, le poids s’écrit en entier', () => {
    const html = render([{ order: 1, weightKg: 171.25, reps: 8, rir: 1 }], false, null, 2);
    expect(html).toMatch(/>171,25×8<span[^>]*>\u2009R1</);
    expect(html).toMatch(/>126,25×12<span[^>]*>\u2009R4</);
    expect(html).not.toContain('171,2×');
    const items = html.split('<li').slice(1).map((li) => li.slice(0, li.indexOf('>')));
    expect(items).toHaveLength(2);
    for (const li of items) expect(li).toContain('flex-1');
  });

  it('unilatéral à une série : « 1 G » et « 1 D » s’étalent, le poids en entier', () => {
    const html = render([{ order: 1, weightKg: 22.5, reps: 10, rir: 2, side: 'left' }], true, 'right', 1);
    expect(html).toContain('>1 G<');
    expect(html).toContain('>1 D<');
    expect(html).toMatch(/>126,25×12</);
    const items = html.split('<li').slice(1).map((li) => li.slice(0, li.indexOf('>')));
    expect(items).toHaveLength(2);
    for (const li of items) expect(li).toContain('flex-1');
  });

  it('trois cases : avant la mesure, le poids en quatre chiffres (la mesure dans la case décide du poids entier)', () => {
    const html = render([{ order: 1, weightKg: 171.25, reps: 8, rir: 1 }], false, null, 3);
    expect(html).toMatch(/>171,2×8<span[^>]*>\u2009R1</);
    expect(html).not.toContain('max-width:359px)]:hidden');
  });

  it('bande étalée : la pastille de la case en cours prend toute sa colonne, comme le trait des autres', () => {
    const pill = (html: string) => (/<div class="([^"]*rounded-cell bg-surface[^"]*)"/.exec(html)?.[1] ?? '').split(' ');
    // Deux séries, la 2ᵉ en cours (à la fin) ; une série, la 1ʳᵉ en cours (au début).
    for (const html of [render([{ order: 1, weightKg: 171.25, reps: 8, rir: 1 }], false, null, 2), render([], false, null, 1)]) {
      expect(pill(html)).toContain('w-full');
      expect(pill(html)).not.toContain('w-fit');
    }
    // Unilatéral à une série, droite en cours après la gauche faite.
    const uni = render([{ order: 1, weightKg: 22.5, reps: 10, rir: 2, side: 'left' }], true, 'right', 1);
    expect(pill(uni)).toContain('w-full');
  });

  it('trois cases : pastille pleine colonne à toute largeur ; quatre : dès 360 px, ajustée à son contenu en dessous (la bande défile)', () => {
    const three = (/<div class="([^"]*rounded-cell bg-surface[^"]*)"/.exec(render([{ order: 1, weightKg: 171.25, reps: 8, rir: 1 }], false, null, 3))?.[1] ?? '').split(' ');
    expect(three).toContain('w-full');
    const four = (/<div class="([^"]*rounded-cell bg-surface[^"]*)"/.exec(render([{ order: 1, weightKg: 171.25, reps: 8, rir: 1 }], false, null, 4))?.[1] ?? '').split(' ');
    expect(four).toEqual(expect.arrayContaining(['w-fit', 'min-[360px]:w-full']));
  });

  it('cinq cases et plus (la bande défile) : la pastille épouse son contenu, comme avant', () => {
    const html = render([{ order: 1, weightKg: 171.25, reps: 8, rir: 1 }], false, null, 5);
    const cls = (/<div class="([^"]*rounded-cell bg-surface[^"]*)"/.exec(html)?.[1] ?? '').split(' ');
    expect(cls).toContain('w-fit');
    expect(cls.some((c) => c.includes('w-full'))).toBe(false);
  });

  it('quatre cases : largeur fixe, sans étalement, poids en quatre chiffres seulement', () => {
    const html = render([{ order: 1, weightKg: 171.25, reps: 8, rir: 1 }], false, null, 4);
    expect(html).not.toContain('171,25×');
    for (const li of html.split('<li').slice(1).map((l) => l.slice(0, l.indexOf('>')))) expect(li).not.toContain('flex-1');
  });

  it('une valeur trop longue (reps à trois chiffres, RIR à deux) est rognée dans sa case, sans déborder sur la voisine', () => {
    const html = render([{ order: 1, weightKg: 126.25, reps: 120, rir: 10 }], false, null, 4);
    // La forme validée reste la même : « 126,2×120 », puis le RIR après une espace fine.
    expect(html).toMatch(/126,2×120<span[^>]*>\u2009R10</);
    // La ligne de valeur ne se coupe pas et ne déborde pas : elle se rogne en « … ».
    const valueLine = /<span aria-hidden="true" class="([^"]*)"><span class="underline/.exec(html)?.[1] ?? '';
    expect(valueLine.split(' ')).toEqual(expect.arrayContaining(['whitespace-nowrap', 'overflow-hidden', 'text-ellipsis']));
    // Le filet souligné (4 px sous la ligne) n'est pas rogné : la boîte rognée
    // descend de 2 px sans changer la hauteur de la bande.
    expect(valueLine.split(' ')).toEqual(expect.arrayContaining(['pb-0.5', '-mb-0.5']));
  });
});
