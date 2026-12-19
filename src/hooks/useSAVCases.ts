import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useLimitDialogContext } from '@/contexts/LimitDialogContext';
import { useAuth } from '@/contexts/AuthContext';
import { useShop } from '@/contexts/ShopContext';
import { logSAVChange, getCurrentUserName } from '@/hooks/useSAVAuditLog';

export interface SAVCase {
  id: string;
  case_number: string;
  tracking_slug?: string;
  sav_type: string; // Changé de type hardcodé vers string pour supporter les types dynamiques
  status: string;
  device_brand: string;
  device_model: string;
  device_imei?: string;
  device_color?: string;
  device_grade?: 'A' | 'B' | 'C' | 'D';
  sku?: string;
  problem_description: string;
  repair_notes?: string;
  private_comments?: string;
  technician_comments?: string;
  total_time_minutes: number;
  total_cost: number;
  taken_over: boolean;
  partial_takeover?: boolean;
  takeover_amount?: number;
  created_at: string;
  updated_at: string;
  customer_id?: string;
  technician_id?: string;
  shop_id: string;
  accessories?: {
    charger: boolean;
    case: boolean;
    screen_protector: boolean;
  };
  unlock_pattern?: number[];
  closure_history?: Array<{
    closed_at: string;
    status: string;
    status_label: string;
    closed_by_user_id: string;
    closed_by_name: string;
  }>;
  customer?: {
    first_name: string;
    last_name: string;
    email?: string;
    phone?: string;
    address?: string;
  };
}

export function useSAVCases() {
  const { toast } = useToast();
  const { recheckLimitsAndHideDialog } = useLimitDialogContext();
  const { user } = useAuth();
  const { shop } = useShop();
  // Magasin effectif (tient compte de la prise en main super-admin)
  const shopId = shop?.id ?? null;
  const queryClient = useQueryClient();

  const fetchCases = async (): Promise<SAVCase[]> => {
    if (!user || !shopId) return [];

    try {

      const { data, error } = await supabase
        .from('sav_cases')
        .select(`
          *,
          customer:customers(first_name, last_name, email, phone, address)
        `)
        .eq('shop_id', shopId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Mapper les anciens statuts vers les nouveaux
      const mappedData = data?.map(item => ({
        ...item,
        status: item.status === 'delivered' ? 'ready' : item.status,
        accessories: item.accessories as SAVCase['accessories'],
        unlock_pattern: item.unlock_pattern as number[],
        closure_history: item.closure_history as SAVCase['closure_history'],
      })) as SAVCase[];
      
      return mappedData || [];
    } catch (error: any) {
      // Ne jamais renvoyer une liste vide sur erreur : cela effacerait les
      // données déjà affichées. On propage pour conserver le cache précédent.
      console.error('Erreur chargement SAV:', error);
      throw error;
    }
  };

  const { data: cases = [], isLoading: loading, refetch } = useQuery({
    queryKey: ['sav-cases', shopId],
    queryFn: fetchCases,
    enabled: !!user && !!shopId,
    refetchOnMount: true,
    // Jamais les données d'un autre magasin pendant un changement
    placeholderData: (prev, prevQuery) => (prevQuery?.queryKey[1] === shopId ? prev : undefined),
    staleTime: 10 * 1000,
    // Filet de sécurité : relecture chaque minute, onglet visible uniquement
    refetchInterval: 60 * 1000,
    refetchIntervalInBackground: false,
    gcTime: 30 * 60 * 1000,
    retry: 2,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
  });

  const createCase = async (caseData: any) => {
    try {
      const { data, error } = await supabase
        .from('sav_cases')
        .insert([caseData])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Dossier SAV créé avec succès",
      });

      // Invalider globalement le cache pour que la liste SAV se rafraîchisse
      // quelle que soit la page où l'utilisateur naviguera ensuite
      await queryClient.invalidateQueries({ queryKey: ['sav-cases'] });
      refetch();
      return { data, error: null };
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
      return { data: null, error };
    }
  };

  /**
   * Suites d'un changement de statut qui ne doivent pas faire attendre l'écran :
   * synchronisation des commandes, historique et journal. Lancées en arrière-plan.
   */
  const runStatusSideEffects = async (
    caseId: string,
    currentCase: { shop_id: string | null; status: string | null },
    status: string,
    notes: string | undefined,
    userName: string,
  ) => {
    const syncOrders = async () => {
      try {
        const wasOrdered = currentCase.status === 'parts_ordered';
        const isNowOrdered = status === 'parts_ordered';

        if (isNowOrdered && !wasOrdered) {
          // Créer les lignes order_items (ordered=true) pour chaque pièce en stock insuffisant
          const { data: savParts } = await supabase
            .from('sav_parts')
            .select('part_id, quantity, custom_part_name, parts(name, reference, quantity)')
            .eq('sav_case_id', caseId);

          if (savParts && currentCase.shop_id) {
            // Récupérer les commandes existantes pour éviter les doublons
            const { data: existingOrders } = await supabase
              .from('order_items')
              .select('part_id')
              .eq('sav_case_id', caseId)
              .eq('ordered', true);

            const existingPartIds = new Set((existingOrders || []).map(o => o.part_id));

            for (const sp of savParts) {
              if (!sp.part_id) continue;
              if (existingPartIds.has(sp.part_id)) continue;

              const part = sp.parts as any;
              const physicalStock = part?.quantity || 0;
              const missing = Math.max(0, sp.quantity - physicalStock);
              if (missing <= 0) continue;

              await supabase.from('order_items').insert({
                part_id: sp.part_id,
                part_name: part?.name || sp.custom_part_name || 'Pièce',
                part_reference: part?.reference || null,
                quantity_needed: missing,
                sav_case_id: caseId,
                reason: 'sav_stock_zero',
                priority: 'high',
                shop_id: currentCase.shop_id,
                ordered: true,
              });
            }
          }
        } else if (wasOrdered && !isNowOrdered) {
          // Nettoyer les commandes en attente de réception (le statut a changé via la card)
          await supabase
            .from('order_items')
            .delete()
            .eq('sav_case_id', caseId)
            .eq('ordered', true);
        }
      } catch (syncErr) {
        console.error('Erreur synchronisation order_items:', syncErr);
      }
    };

    await Promise.allSettled([
      syncOrders(),
      supabase.from('sav_status_history').insert({ sav_case_id: caseId, status, notes }),
      currentCase.shop_id
        ? logSAVChange(caseId, currentCase.shop_id, 'sav_cases', 'update', 'status', currentCase.status || null, status, userName)
        : Promise.resolve(),
    ]);
  };

  const updateCaseStatus = async (caseId: string, status: string, notes?: string) => {
    // Si le statut est "cancelled", supprimer définitivement le SAV
    if (status === 'cancelled') {
      await deleteCase(caseId);
      return;
    }

    const listKey = ['sav-cases', shopId];
    let previousList: SAVCase[] | undefined;

    try {
      // Dossier actuel : la liste déjà affichée suffit, sinon une lecture
      const cached = queryClient.getQueryData<SAVCase[]>(listKey)?.find((c) => c.id === caseId);
      let currentCase: { shop_id: string | null; closure_history: any; status: string | null } | null = cached
        ? { shop_id: cached.shop_id, closure_history: cached.closure_history, status: cached.status }
        : null;
      if (!currentCase) {
        const { data } = await supabase
          .from('sav_cases')
          .select('shop_id, closure_history, status')
          .eq('id', caseId)
          .single();
        currentCase = data as any;
      }
      if (!currentCase) throw new Error('Dossier SAV introuvable');

      // Statut final ? Les statuts du magasin sont déjà chargés dans l'application
      const cachedStatuses = queryClient.getQueryData<any[]>(['shop-sav-statuses', user?.id]);
      let statusData: { is_final_status?: boolean; status_label?: string } | null =
        cachedStatuses?.find((st) => st.status_key === status && (!currentCase!.shop_id || st.shop_id === currentCase!.shop_id)) || null;
      if (!statusData) {
        const { data } = await supabase
          .from('shop_sav_statuses')
          .select('is_final_status, status_label')
          .eq('status_key', status)
          .eq('shop_id', currentCase.shop_id)
          .maybeSingle();
        statusData = data;
      }

      const updatePayload: any = { status, repair_notes: notes };
      let userName: string | null = null;

      // Si statut final, ajouter une entrée à closure_history
      if (statusData?.is_final_status) {
        userName = await getCurrentUserName();
        const existingHistory = (currentCase.closure_history as any[] || []);
        updatePayload.closure_history = [...existingHistory, {
          closed_at: new Date().toISOString(),
          status,
          status_label: statusData.status_label || status,
          closed_by_user_id: user!.id,
          closed_by_name: userName === 'Inconnu' ? 'Utilisateur inconnu' : userName,
        }];
      }

      // Affichage immédiat : la carte change de statut sans attendre le serveur
      await queryClient.cancelQueries({ queryKey: listKey });
      previousList = queryClient.getQueryData<SAVCase[]>(listKey);
      if (previousList) {
        queryClient.setQueryData<SAVCase[]>(listKey, previousList.map((c) =>
          c.id === caseId
            ? { ...c, status, ...(updatePayload.closure_history ? { closure_history: updatePayload.closure_history } : {}) }
            : c
        ));
      }

      const { error } = await supabase
        .from('sav_cases')
        .update(updatePayload)
        .eq('id', caseId);

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Statut mis à jour avec succès",
      });

      // Le reste se fait en arrière-plan, sans bloquer l'écran
      const before = { shop_id: currentCase.shop_id, status: currentCase.status };
      void (async () => {
        const name = userName ?? await getCurrentUserName();
        await runStatusSideEffects(caseId, before, status, notes, name);
      })();

      // Re-vérifier les limites après changement de statut (cas d'un statut qui libère un SAV actif)
      if (status === 'ready') {
        setTimeout(() => {
          recheckLimitsAndHideDialog();
        }, 500);
      }
    } catch (error: any) {
      // Échec : la carte retrouve son ancien statut
      if (previousList) queryClient.setQueryData(listKey, previousList);
      toast({
        title: "Statut non modifié",
        description: error?.message || "Le changement de statut n'a pas pu être enregistré. Réessayez.",
        variant: "destructive",
      });
    }
  };

  const deleteCase = async (caseId: string) => {
    try {
      // Nettoyer les commandes liées avant suppression
      await supabase.from('order_items').delete().eq('sav_case_id', caseId);

      const { error } = await supabase
        .from('sav_cases')
        .delete()
        .eq('id', caseId);

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Dossier SAV supprimé avec succès",
      });

      refetch();
      
      // Re-vérifier les limites après suppression
      setTimeout(() => {
        recheckLimitsAndHideDialog();
      }, 500); // Petit délai pour que la DB soit mise à jour
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const updateTechnicianComments = async (caseId: string, comments: string) => {
    try {
      const { error } = await supabase
        .from('sav_cases')
        .update({ technician_comments: comments })
        .eq('id', caseId);

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Commentaires technicien mis à jour",
      });

      refetch();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const updatePrivateComments = async (caseId: string, comments: string) => {
    try {
      const { error } = await supabase
        .from('sav_cases')
        .update({ private_comments: comments })
        .eq('id', caseId);

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Commentaires privés sauvegardés",
      });

      refetch();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return {
    cases,
    loading,
    createCase,
    updateCaseStatus,
    updateTechnicianComments,
    updatePrivateComments,
    deleteCase,
    refetch,
  };
}