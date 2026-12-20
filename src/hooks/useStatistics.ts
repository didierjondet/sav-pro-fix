
import { supabase } from '@/integrations/supabase/client';
import { useShop } from './useShop';
import { format, subDays, subMonths, startOfDay, endOfDay, startOfMonth } from 'date-fns';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { getClosureDate, isClosedLate, getMaxProcessingDays, filterClosedForLateRate, computeLateRateForPeriod, getRangeForPeriod, LatePeriodKey } from '@/lib/lateRate';
import { categorizeDevice, normalizeText, type ProductCategory } from '@/lib/deviceCategorization';
import { computeCaseFinance, computeQuoteRevenue, fetchCountedQuotes, fetchFinanceContext } from '@/lib/savFinance';

// Cache localStorage pour éviter de rappeler l'IA sur les mêmes SAV.
const AI_CATEGORY_CACHE_KEY = 'fixway_sav_category_cache_v1';
const loadAiCategoryCache = (): Record<string, ProductCategory> => {
  try { return JSON.parse(localStorage.getItem(AI_CATEGORY_CACHE_KEY) || '{}'); } catch { return {}; }
};
const saveAiCategoryCache = (c: Record<string, ProductCategory>) => {
  try { localStorage.setItem(AI_CATEGORY_CACHE_KEY, JSON.stringify(c)); } catch { /* ignore */ }
};
const aiCacheKey = (brand: string, model: string, desc: string) =>
  `${normalizeText(brand)}|${normalizeText(model)}|${normalizeText(desc).slice(0, 200)}`;

interface ProductCategoryRevenue {
  category: string;
  revenue: number;
  count: number;
  percentage: number;
  color: string;
}

interface StatisticsData {
  revenue: number;
  expenses: number;
  profit: number;
  savStats: {
    total: number;
    averageTime: number;
    averageProcessingDays: number;
    lateRate: number;
    lateCount: number;
    closedInPeriodCount: number;
  };
  partsStats: {
    totalUsed: number;
    averageCost: number;
  };
  takeoverStats: {
    amount: number;
    count: number;
  };
  revenueChart: Array<{ date: string; revenue: number }>;
  savCountChart: Array<{ date: string; count: number }>;
  completedSavChart: Array<{ date: string; completed: number }>;
  lateRateChart: Array<{ date: string; lateRate: number }>;
  profitabilityChart: Array<{ date: string; revenue: number; expenses: number; profit: number }>;
  topParts: Array<{ name: string; quantity: number; revenue: number }>;
  topDevices: Array<{ model: string; brand: string; count: number }>;
  savStatusDistribution: Array<{ name: string; value: number }>;
  revenueByProductCategory: ProductCategoryRevenue[];
  loading: boolean;
}

const EMPTY_STATISTICS: Omit<StatisticsData, 'loading'> = {
  revenue: 0,
  expenses: 0,
  profit: 0,
  savStats: { total: 0, averageTime: 0, averageProcessingDays: 0, lateRate: 0, lateCount: 0, closedInPeriodCount: 0 },
  partsStats: { totalUsed: 0, averageCost: 0 },
  takeoverStats: { amount: 0, count: 0 },
  revenueChart: [],
  savCountChart: [],
  completedSavChart: [],
  lateRateChart: [],
  profitabilityChart: [],
  topParts: [],
  topDevices: [],
  savStatusDistribution: [],
  revenueByProductCategory: []
};

// Reclassement IA des SAV rangés en « Autres » : lancé en arrière-plan, une
// seule fois par appareil, pour ne jamais retarder l'affichage des chiffres.
const aiKeysInFlight = new Set<string>();
type AiCandidate = { id: string; brand: string; model: string; problem_description: string; revenue: number };
const classifyInBackground = (items: AiCandidate[], queryClient: QueryClient) => {
  const pending = items.filter(i => {
    const k = aiCacheKey(i.brand, i.model, i.problem_description);
    if (aiKeysInFlight.has(k)) return false;
    aiKeysInFlight.add(k);
    return true;
  });
  if (pending.length === 0) return;
  void (async () => {
    try {
      const { data: aiData, error: aiErr } = await supabase.functions.invoke('classify-sav-category', {
        body: {
          items: pending.map(i => ({ id: i.id, brand: i.brand, model: i.model, problem_description: i.problem_description })),
        },
      });
      if (aiErr) { console.warn('[stats] classify-sav-category error', aiErr); return; }
      const results = (aiData?.results as Record<string, ProductCategory>) || {};
      const cache = loadAiCategoryCache();
      let moved = false;
      for (const i of pending) {
        const cat = results[i.id] || 'Autres';
        cache[aiCacheKey(i.brand, i.model, i.problem_description)] = cat;
        if (cat !== 'Autres') moved = true;
      }
      saveAiCategoryCache(cache);
      if (moved) queryClient.invalidateQueries({ queryKey: ['statistics'] });
    } catch (e) {
      console.warn('[stats] fallback IA catégorisation ignoré:', e);
    }
  })();
};

interface StatisticsFilters {
  savStatuses?: string[] | null;
  savTypes?: string[] | null;
}

export function useStatistics(
  period: '7d' | '30d' | '1m_calendar' | '3m' | '6m' | '1y',
  filters?: StatisticsFilters
): StatisticsData {
  const { shop } = useShop();
  const queryClient = useQueryClient();


  // Bornes temporelles unifiées avec le graphique d'évolution des retards
  // pour garantir l'identité de fenêtre entre KPI et chart.
  const getDateRange = () => getRangeForPeriod(period as LatePeriodKey);

  // Catégorisation déterministe centralisée dans src/lib/deviceCategorization.ts

  // Couleurs pour les catégories de produits
  const categoryColors: Record<string, string> = {
    'Téléphones': 'hsl(217, 91%, 60%)',
    'Informatique': 'hsl(142, 71%, 45%)',
    'Consoles': 'hsl(32, 95%, 50%)',
    'Tablettes': 'hsl(270, 70%, 60%)',
    'Autres': 'hsl(220, 9%, 46%)',
  };




  const normalizeDeviceName = (brand: string, model: string) => {
    // Normaliser la marque (garder en majuscules comme dans les données)
    const normalizedBrand = (brand || 'MARQUE INCONNUE')
      .toUpperCase()
      .trim()
      .replace(/[^\w\s]/g, '') // Supprimer les caractères spéciaux
      .replace(/\s+/g, ' '); // Normaliser les espaces

    // Normaliser le modèle (garder en majuscules comme dans les données)
    let normalizedModel = (model || 'MODÈLE INCONNU')
      .toUpperCase()
      .trim()
      .replace(/[^\w\s]/g, '') // Supprimer les caractères spéciaux
      .replace(/\s+/g, '') // Supprimer tous les espaces pour la comparaison
      .replace(/IPHONE(\d+)/g, 'IPHONE$1') // Standardiser "IPHONE 12" -> "IPHONE12"
      .replace(/SAMSUNG(\w+)/g, 'SAMSUNG$1') // Standardiser "SAMSUNG GALAXY" -> "SAMSUNGGALAXY"
      .replace(/GALAXY(\w+)/g, 'GALAXY$1'); // Standardiser "GALAXY S21" -> "GALAXYS21"

    return {
      normalizedKey: `${normalizedBrand}_${normalizedModel}`,
      displayBrand: brand || 'Marque inconnue',
      displayModel: model || 'Modèle inconnu'
    };
  };

    const fetchStatistics = async (): Promise<Omit<StatisticsData, 'loading'>> => {
      {

      const { start, end } = getDateRange();

      // Réglages du magasin lus en une seule fois (types actifs ET archivés, statuts, TVA)
      const [typesRes, financeCtx, statusesRes] = await Promise.all([
        supabase
          .from('shop_sav_types')
          .select('type_key, max_processing_days, exclude_from_stats, exclude_purchase_costs, exclude_sales_revenue')
          .eq('shop_id', shop.id),
        fetchFinanceContext(shop.id),
        supabase
          .from('shop_sav_statuses')
          .select('status_key, pause_timer, is_final_status, include_in_metrics')
          .eq('shop_id', shop.id)
          .eq('is_active', true),
      ]);
      if (typesRes.error) throw typesRes.error;
      if (statusesRes.error) throw statusesRes.error;
      const shopSavTypes = typesRes.data;
      const shopSavStatuses = statusesRes.data;

      // Calculer les listes de types exclus (séparément pour coûts et revenus)
      const excludeFromPurchaseCosts = (shopSavTypes || [])
        .filter(t => t.exclude_purchase_costs || t.exclude_from_stats)
        .map(t => t.type_key);
      
      const excludeFromSalesRevenue = (shopSavTypes || [])
        .filter(t => t.exclude_sales_revenue || t.exclude_from_stats)
        .map(t => t.type_key);

      // Types exclus complètement (les deux exclus = pas de calcul du tout)
      const excludedFromStatsTypes = (shopSavTypes || [])
        .filter(t => t.exclude_from_stats || (t.exclude_purchase_costs && t.exclude_sales_revenue))
        .map(t => t.type_key);

      // Statuts à inclure dans les métriques (CA, marge, dépenses)
      const metricsStatusKeysRaw = (shopSavStatuses || [])
        .filter(s => s.include_in_metrics)
        .map(s => s.status_key);
      const metricsStatusKeys = metricsStatusKeysRaw.length > 0
        ? metricsStatusKeysRaw
        : ['ready', 'pret_et_cloture'];

      // Récupérer les SAV CLÔTURÉS dont la date de clôture tombe dans la période
      // (peuvent avoir été créés bien avant). Buffer large sur created_at.
      const maxCfgDays = Math.max(60, ...((shopSavTypes || []).map(t => t.max_processing_days || 0)));
      const closedFetchStart = new Date(start.getTime() - (maxCfgDays + 30) * 24 * 60 * 60 * 1000);
      const finalStatusKeys = (shopSavStatuses || [])
        .filter(s => s.is_final_status)
        .map(s => s.status_key);
      const effectiveFinalStatuses = finalStatusKeys.length > 0
        ? finalStatusKeys
        : ['ready', 'pret_et_cloture', 'cancelled', 'delivered'];

      // Les trois lectures de la période partent ensemble ; seules les colonnes
      // utiles aux calculs sont demandées.
      const [savRes, closedRes, countedQuotes] = await Promise.all([
        supabase
          .from('sav_cases')
          .select(`
            id, status, sav_type, created_at, updated_at, device_brand, device_model,
            problem_description, total_time_minutes, taken_over, partial_takeover, takeover_amount,
            sav_parts(quantity, unit_price, purchase_price, custom_part_name, part:parts(name, selling_price, purchase_price))
          `)
          .eq('shop_id', shop.id)
          .gte('created_at', start.toISOString())
          .lte('created_at', end.toISOString()),
        supabase
          .from('sav_cases')
          .select('id, case_number, sav_type, status, created_at, updated_at, closure_history')
          .eq('shop_id', shop.id)
          .in('status', effectiveFinalStatuses)
          .gte('updated_at', closedFetchStart.toISOString())
          .lte('updated_at', end.toISOString()),
        fetchCountedQuotes(shop.id, start, end).catch((e) => {
          console.warn('[stats] devis ignorés:', e);
          return [] as any[];
        }),
      ]);
      if (savRes.error) throw savRes.error;
      if (closedRes.error) throw closedRes.error;
      const savCasesRaw = savRes.data;
      const closedSavRaw = closedRes.data;

        // Appliquer les filtres de configuration (statuts / types SAV)
        const savCases = (savCasesRaw || []).filter((savCase: any) => {
          const statusOk =
            !filters?.savStatuses ||
            filters.savStatuses.length === 0 ||
            filters.savStatuses.includes(savCase.status);
          const typeOk =
            !filters?.savTypes ||
            filters.savTypes.length === 0 ||
            filters.savTypes.includes(savCase.sav_type);
          return statusOk && typeOk;
        });

        // Séparer les SAV pour les calculs financiers (statuts marqués include_in_metrics)
        // et pour les retards (tous les SAV actifs, hors types exclus)
        const readySavCases = (savCases || []).filter((c: any) => 
          metricsStatusKeys.includes(c.status) && !excludedFromStatsTypes.includes(c.sav_type)
        );
        const activeSavCases = (savCases || []).filter((c: any) => 
          !metricsStatusKeys.includes(c.status) && c.status !== 'delivered' && c.status !== 'cancelled' && !excludedFromStatsTypes.includes(c.sav_type)
        );
        const completedSavCases = (savCases || []).filter((c: any) => 
          c.status === 'delivered' && !excludedFromStatsTypes.includes(c.sav_type)
        );

        console.log('🔍 Debug stats - Types excluant coûts:', excludeFromPurchaseCosts);
        console.log('🔍 Debug stats - Types excluant revenus:', excludeFromSalesRevenue);
        console.log('🔍 Debug stats - Total SAV récupérés:', savCases?.length || 0);
        console.log('🔍 Debug stats - SAV actifs (hors exclus):', activeSavCases.length);
        console.log('🔍 Debug stats - SAV ready (hors exclus):', readySavCases.length);

        // Calculer les revenus et dépenses
        let totalRevenue = 0;
        let totalExpenses = 0;
        let totalTimeMinutes = 0;
        let savWithTimeCount = 0;
        let takeoverAmount = 0;
        let takeoverCount = 0;
        let lateCount = 0;
        const statusCounts: Record<string, number> = {};
        const partsUsage: Record<string, { quantity: number; revenue: number; name: string }> = {};
        const deviceUsage: Record<string, { model: string; brand: string; count: number }> = {};
        const productCategoryData: Record<string, { revenue: number; count: number }> = {};
        // Cas rangés en "Autres" par la règle déterministe : candidats à un
        // reclassement IA via `classify-sav-category`.
        const othersCandidates: Array<{ id: string; brand: string; model: string; problem_description: string; revenue: number }> = [];
        const dailyData: Record<string, { revenue: number; expenses: number; count: number; completed: number; lateCount: number; activeCount: number }> = {};

        const currentDate = new Date();
        console.log('🔍 Debug retard - Date actuelle:', currentDate.toISOString());

        // Calculer les données journalières pour tous les SAV (actifs et ready)
        (savCases || []).forEach((savCase: any) => {
          const dateKey = format(new Date(savCase.created_at), 'yyyy-MM-dd');
          if (!dailyData[dateKey]) {
            dailyData[dateKey] = { revenue: 0, expenses: 0, count: 0, completed: 0, lateCount: 0, activeCount: 0 };
          }
        });

        // Compter les SAV terminés par jour
        completedSavCases.forEach((savCase: any) => {
          const dateKey = format(new Date(savCase.created_at), 'yyyy-MM-dd');
          if (dailyData[dateKey]) {
            dailyData[dateKey].completed++;
          }
        });

        // Périmètre commun pour rankings (top téléphones + top pièces) :
        // tous les SAV de la période, hors types exclus et hors annulés.
        const trackedSavCases = (savCases || []).filter((c: any) =>
          !excludedFromStatsTypes.includes(c.sav_type) && c.status !== 'cancelled'
        );

        // Tracking des téléphones les plus réparés
        trackedSavCases.forEach((savCase: any) => {
          if (savCase.device_brand || savCase.device_model) {
            const { normalizedKey, displayBrand, displayModel } = normalizeDeviceName(
              savCase.device_brand,
              savCase.device_model
            );
            if (!deviceUsage[normalizedKey]) {
              deviceUsage[normalizedKey] = { model: displayModel, brand: displayBrand, count: 0 };
            }
            deviceUsage[normalizedKey].count++;
          }

          // Tracking des pièces les plus utilisées (même périmètre que le podium téléphones)
          const excludeRevenue = excludeFromSalesRevenue.includes(savCase.sav_type);
          savCase.sav_parts?.forEach((savPart: any) => {
            const partKey = savPart.part?.name || savPart.custom_part_name;
            if (!partKey) return;
            const partRevenue = (savPart.unit_price || savPart.part?.selling_price || 0) * savPart.quantity;
            if (!partsUsage[partKey]) {
              partsUsage[partKey] = { quantity: 0, revenue: 0, name: partKey };
            }
            partsUsage[partKey].quantity += savPart.quantity;
            if (!excludeRevenue) partsUsage[partKey].revenue += partRevenue;
          });
        });

        // Calculer le temps total pour tous les SAV non exclus qui ont un temps > 0
        (savCases || []).forEach((savCase: any) => {
          if (!excludedFromStatsTypes.includes(savCase.sav_type) && savCase.total_time_minutes && savCase.total_time_minutes > 0) {
            totalTimeMinutes += savCase.total_time_minutes;
            savWithTimeCount++;
          }
        });

        // Fonction pour obtenir les jours de traitement par défaut
        const getDefaultProcessingDays = (savType: string): number => {
          switch (savType) {
            case 'internal': return 0; // Pas de calcul de retard pour SAV internes
            case 'external': return 7;
            case 'client': return 7;
            default: return 7;
          }
        };

        // === NOUVEAU TAUX DE RETARD (logique centralisée) ===
        // Applique aussi les filtres widget (savStatuses, savTypes) à la liste
        // des SAV clôturés utilisée pour le taux de retard.
        const closedInPeriod = filterClosedForLateRate(closedSavRaw || [], {
          start,
          end,
          shopSavTypes,
          shopSavStatuses,
          savStatusesFilter: filters?.savStatuses ?? null,
          savTypesFilter: filters?.savTypes ?? null,
        });

        let totalClosedForRate = 0;
        closedInPeriod.forEach((sav: any) => {
          totalClosedForRate++;
          const maxDays = getMaxProcessingDays(sav.sav_type, shopSavTypes);
          const closureDate = getClosureDate(sav);
          const dateKey = format(closureDate, 'yyyy-MM-dd');
          if (!dailyData[dateKey]) {
            dailyData[dateKey] = { revenue: 0, expenses: 0, count: 0, completed: 0, lateCount: 0, activeCount: 0 };
          }
          dailyData[dateKey].activeCount++;
          if (isClosedLate(sav, maxDays)) {
            dailyData[dateKey].lateCount++;
            lateCount++;
          }
        });

        readySavCases.forEach((savCase: any) => {
          // Règle commune (src/lib/savFinance.ts) : CA HT, coût HT, prise en charge
          const f = computeCaseFinance(savCase, financeCtx);
          const caseCost = f.cost;
          const caseRevenue = f.revenueHT;
          if (!f.revenueExcluded && (savCase.taken_over || (savCase.partial_takeover && savCase.takeover_amount))) {
            takeoverAmount += f.takeoverTTC;
            takeoverCount++;
          }

          totalRevenue += caseRevenue;
          totalExpenses += caseCost;

          // Compter les statuts
          const status = savCase.status;
          statusCounts[status] = (statusCounts[status] || 0) + 1;

          // Données journalières pour revenus/expenses
          const dateKey = format(new Date(savCase.created_at), 'yyyy-MM-dd');
          if (dailyData[dateKey]) {
            dailyData[dateKey].revenue += caseRevenue;
            dailyData[dateKey].expenses += caseCost;
            dailyData[dateKey].count += 1;
          }
          
          // Catégoriser le produit (règle déterministe) et accumuler par catégorie.
          const category = categorizeDevice(savCase.device_brand || '', savCase.device_model || '');
          if (!productCategoryData[category]) {
            productCategoryData[category] = { revenue: 0, count: 0 };
          }
          productCategoryData[category].revenue += caseRevenue;
          productCategoryData[category].count += 1;
          if (category === 'Autres') {
            othersCandidates.push({
              id: String(savCase.id),
              brand: savCase.device_brand || '',
              model: savCase.device_model || '',
              problem_description: savCase.problem_description || '',
              revenue: caseRevenue,
            });
          }
        });

        // Calculer le taux de retard sur les SAV CLÔTURÉS dans la période
        const lateRate = totalClosedForRate > 0 ? (lateCount / totalClosedForRate) * 100 : 0;

        console.log('🔍 Debug retard - Résultat final:', {
          lateCount,
          totalClosedForRate,
          lateRate: lateRate.toFixed(2) + '%'
        });

        // Préparer les données pour les graphiques
        const chartData = Object.entries(dailyData)
          .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
          .map(([date, data]) => ({
            date: format(new Date(date), 'dd/MM'),
            revenue: data.revenue,
            expenses: data.expenses,
            profit: data.revenue - data.expenses,
            count: data.count,
            lateRate: data.activeCount > 0 ? (data.lateCount / data.activeCount) * 100 : 0,
            completed: data.completed
          }));

        const topPartsArray = Object.values(partsUsage)
          .sort((a, b) => b.quantity - a.quantity)
          .slice(0, 5);

        const topDevicesArray = Object.values(deviceUsage)
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        const statusDistribution = Object.entries(statusCounts).map(([name, value]) => ({
          name: name === 'pending' ? 'En attente' : 
                name === 'in_progress' ? 'En cours' :
                name === 'ready' ? 'Prêt' :
                name === 'pret_et_cloture' ? 'Prêt et cloturé' :
                name === 'delivered' ? 'Livré' :
                name === 'cancelled' ? 'Annulé' : name,
          value
        }));

        console.log('📊 Statistiques temps:', {
          totalTimeMinutes,
          savWithTimeCount,
          averageTimeHours: savWithTimeCount > 0 ? (totalTimeMinutes / savWithTimeCount / 60).toFixed(1) : 0
        });

        // Calculer le temps moyen de traitement (ouverture → fermeture avec statut prêt ou annulé)
        // Identifier les statuts "prêt" et "annulé" dynamiquement
        const readyStatusKeys = (shopSavStatuses || [])
          .filter(s => s.status_key.toLowerCase().includes('ready') || s.status_key.toLowerCase().includes('prêt') || s.status_key.toLowerCase().includes('pret'))
          .map(s => s.status_key);
        
        const cancelledStatusKeys = (shopSavStatuses || [])
          .filter(s => s.status_key.toLowerCase().includes('cancel') || s.status_key.toLowerCase().includes('annul'))
          .map(s => s.status_key);
        
        // Fallback si aucun statut trouvé
        const closedStatusKeys = [...readyStatusKeys, ...cancelledStatusKeys];
        if (closedStatusKeys.length === 0) {
          closedStatusKeys.push('ready', 'pret_et_cloture', 'cancelled');
        }

        // Filtrer les SAV fermés (prêt ou annulé)
        const closedSavCases = (savCases || []).filter((c: any) => 
          closedStatusKeys.includes(c.status) && !excludedFromStatsTypes.includes(c.sav_type)
        );

        let totalProcessingDays = 0;
        let closedSavCount = 0;

        closedSavCases.forEach((savCase: any) => {
          const createdAt = new Date(savCase.created_at);
          const closedAt = new Date(savCase.updated_at); // La date de mise à jour = date de fermeture
          
          // Calculer la différence en jours
          const diffTime = closedAt.getTime() - createdAt.getTime();
          const diffDays = diffTime / (1000 * 60 * 60 * 24);
          
          if (diffDays >= 0) {
            totalProcessingDays += diffDays;
            closedSavCount++;
          }
        });

        const averageProcessingDays = closedSavCount > 0 
          ? Number((totalProcessingDays / closedSavCount).toFixed(1)) 
          : 0;

        console.log('📊 Temps moyen de traitement:', {
          closedSavCount,
          averageProcessingDays: averageProcessingDays + ' jours'
        });

        // ===== Fallback IA sur les cas rangés en "Autres" =====
        // Objectif : reclasser les SAV mal saisis (typo marque, marque/modèle
        // inversés, n° tel dans la marque…) grâce à la description de la panne.
        {
          const cache = loadAiCategoryCache();
          const toAsk: AiCandidate[] = [];
          for (const item of othersCandidates) {
            const cached = cache[aiCacheKey(item.brand, item.model, item.problem_description)];
            if (cached && cached !== 'Autres') {
              if (productCategoryData['Autres']) {
                productCategoryData['Autres'].revenue -= item.revenue;
                productCategoryData['Autres'].count -= 1;
                if (productCategoryData['Autres'].count <= 0) delete productCategoryData['Autres'];
              }
              if (!productCategoryData[cached]) productCategoryData[cached] = { revenue: 0, count: 0 };
              productCategoryData[cached].revenue += item.revenue;
              productCategoryData[cached].count += 1;
            } else if (!cached && (item.brand || item.model || item.problem_description)) {
              toAsk.push(item);
            }
          }
          // Non bloquant : les chiffres s'affichent, le reclassement suit.
          classifyInBackground(toAsk, queryClient);
        }

        // Devis acceptés non transformés en SAV (même période)
        countedQuotes.forEach((q: any) => {
          totalRevenue += computeQuoteRevenue(q, financeCtx.billing).revenueHT;
        });

        return {

          revenue: totalRevenue,
          expenses: totalExpenses,
          profit: totalRevenue - totalExpenses,
          savStats: {
            total: (savCases || []).filter((c: any) => !excludedFromStatsTypes.includes(c.sav_type)).length,
            averageTime: savWithTimeCount > 0 ? Number((totalTimeMinutes / savWithTimeCount / 60).toFixed(1)) : 0,
            averageProcessingDays,
            lateRate: Math.round(lateRate * 10) / 10,
            lateCount,
            closedInPeriodCount: totalClosedForRate,
          },
          partsStats: {
            totalUsed: Object.values(partsUsage).reduce((sum, part) => sum + part.quantity, 0),
            averageCost: totalExpenses / (readySavCases.length || 1)
          },
          takeoverStats: {
            amount: takeoverAmount,
            count: takeoverCount
          },
          revenueChart: chartData.map(d => ({ date: d.date, revenue: d.revenue })),
          savCountChart: chartData.map(d => ({ date: d.date, count: d.count })),
          completedSavChart: chartData.map(d => ({ date: d.date, completed: d.completed })),
          lateRateChart: chartData.map(d => ({ date: d.date, lateRate: d.lateRate })),
          profitabilityChart: chartData.map(d => ({ 
            date: d.date, 
            revenue: d.revenue, 
            expenses: d.expenses, 
            profit: d.profit 
          })),
          topParts: topPartsArray,
          topDevices: topDevicesArray,
          savStatusDistribution: statusDistribution,
          revenueByProductCategory: Object.entries(productCategoryData)
            .map(([category, data]) => ({
              category,
              revenue: data.revenue,
              count: data.count,
              percentage: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0,
              color: categoryColors[category] || categoryColors['Autres']
            }))
            .sort((a, b) => b.revenue - a.revenue)
        };
      }
    };

  // Un seul calcul partagé par tous les widgets qui affichent la même période
  // et les mêmes filtres ; le rafraîchissement en direct passe par la clé
  // « statistics » (src/lib/realtimeSyncMap.ts).
  const statusesKey = filters?.savStatuses?.join(',') ?? '';
  const typesKey = filters?.savTypes?.join(',') ?? '';
  const { data, isPending } = useQuery({
    queryKey: ['statistics', shop?.id, period, statusesKey, typesKey],
    queryFn: fetchStatistics,
    enabled: !!shop?.id,
    staleTime: 60 * 1000,
  });

  return { ...(data ?? EMPTY_STATISTICS), loading: isPending };

}