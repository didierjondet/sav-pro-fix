// @ts-ignore
import { describe, expect, test } from 'bun:test';
import { applyMonthlyComparisonDefault } from './monthlyComparisonDefaults';

describe('comparaison mensuelle par défaut', () => {
  test('nouvelle boutique : comparaison activée par défaut', () => {
    expect(applyMonthlyComparisonDefault([])).toEqual([
      { id: 'monthly-comparison', enabled: true, order: 4 },
    ]);
  });
  test('boutique existante : remplace les statistiques annuelles à leur emplacement sans doublon', () => {
    const other = { id: 'late-rate', enabled: false, order: 7 };
    expect(applyMonthlyComparisonDefault([
      other,
      { id: 'annual-stats', enabled: true, order: 2 },
      { id: 'monthly-comparison', enabled: false, order: 19 },
    ])).toEqual([other, { id: 'monthly-comparison', enabled: true, order: 2 }]);
  });
  test('ancienne boutique sans statistiques annuelles : active aussi la comparaison', () => {
    expect(applyMonthlyComparisonDefault([
      { id: 'monthly-comparison', enabled: false, order: 9 },
    ])).toEqual([{ id: 'monthly-comparison', enabled: true, order: 9 }]);
  });
});