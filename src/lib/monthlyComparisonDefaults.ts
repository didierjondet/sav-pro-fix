import type { StatisticModulePref } from './userPreferences';

/** Remplacement unique : conserve les autres tableaux et l'emplacement de l'ancien. */
export function applyMonthlyComparisonDefault(modules: StatisticModulePref[]): StatisticModulePref[] {
  const annual = modules.find(m => m.id === 'annual-stats');
  const monthly = modules.find(m => m.id === 'monthly-comparison');
  return [
    ...modules.filter(m => m.id !== 'annual-stats' && m.id !== 'monthly-comparison'),
    { id: 'monthly-comparison', enabled: true, order: annual?.order ?? monthly?.order ?? 4 },
  ];
}