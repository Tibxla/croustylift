// La croissance de la plaque du poids selon la place libre de l'instrument.
import { describe, expect, it } from 'vitest';
import { GROWTH_FLOOR, GROWTH_MAX, splitGrowth, weightGrowth } from './weight-growth';

describe('weightGrowth : la plaque du poids prend un peu plus de la moitié de la place libre', () => {
  it('sans place, ou sous le seuil, rien ne grandit (taille de prod)', () => {
    expect(weightGrowth(0)).toBe(0);
    expect(weightGrowth(GROWTH_FLOOR - 1)).toBe(0);
    expect(weightGrowth(Number.NaN)).toBe(0);
  });

  it('au-delà, 55 % de la place, arrondi au px', () => {
    expect(weightGrowth(GROWTH_FLOOR)).toBe(13);
    expect(weightGrowth(60)).toBe(33);
  });

  it('plafonnée : élégante, pas boursouflée', () => {
    expect(weightGrowth(124)).toBe(GROWTH_MAX);
    expect(weightGrowth(400)).toBe(GROWTH_MAX);
  });
});

describe('splitGrowth : deux cinquièmes au chiffre (16 px au plus), le reste à la règle', () => {
  it('le tout est partagé sans perte', () => {
    for (const total of [0, 13, 33, GROWTH_MAX]) {
      const { digits, ruler } = splitGrowth(total);
      expect(digits + ruler).toBe(total);
    }
  });

  it('au plafond : 16 px au chiffre (72 → 88), 24 à la règle', () => {
    expect(splitGrowth(GROWTH_MAX)).toEqual({ digits: 16, ruler: 24 });
  });

  it('rien à partager : rien ne bouge', () => {
    expect(splitGrowth(0)).toEqual({ digits: 0, ruler: 0 });
  });
});
