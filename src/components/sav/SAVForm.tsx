import { ProductFamilyPicker } from '@/components/sav/ProductFamilyChips';
import type { MobileSavPayload } from '@/lib/mobileSav';
import { useState, useEffect } from 'react';
import type { ControllerReport } from '@/lib/controllerTest';
import { Gamepad2 } from 'lucide-react';
import React from 'react';
import { multiWordSearch } from '@/utils/searchUtils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NumberInput } from "@/components/ui/number-input";
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Plus, Trash2, Search, Check, Clock } from 'lucide-react';
import { useSAVCases } from '@/hooks/useSAVCases';
import { useCustomers } from '@/hooks/useCustomers';
import { useParts } from '@/hooks/useParts';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import { useSubscription } from '@/hooks/useSubscription';
import { Badge } from '@/components/ui/badge';
import { CustomerSearch } from '@/components/customers/CustomerSearch';
import { FileUpload } from '@/components/parts/FileUpload';
import { PhoneUploadButton } from '@/components/sav/PhoneUploadButton';
import { mergeAttachments } from '@/lib/mobileDocs';
import { LimitAlert } from '@/components/subscription/LimitAlert';
import { useLimitDialogContext } from '@/contexts/LimitDialogContext';
import { useToast } from '@/hooks/use-toast';
import { PrintConfirmDialog } from '@/components/dialogs/PrintConfirmDialog';
import { ProductHistoryBanner } from '@/components/sav/ProductHistoryBanner';
import { SAVPrintButton, type SAVPrintButtonRef } from '@/components/sav/SAVPrint';
import { PatternLock } from '@/components/sav/PatternLock';
import { Checkbox } from '@/components/ui/checkbox';
import { PartDiscountManager, PartDiscountInfo } from '@/components/ui/part-discount-manager';
import { supabase } from '@/integrations/supabase/client';
import { useShopSAVStatuses } from '@/hooks/useShopSAVStatuses';
import { useShopSAVTypes } from '@/hooks/useShopSAVTypes';
import { useShopSettings } from '@/hooks/useShopSettings';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AITextReformulator } from '@/components/sav/AITextReformulator';
import { ProblemDescriptionField } from '@/components/sav/ProblemDescriptionHighlight';
import { SecurityCodesSection, SecurityCodes } from './SecurityCodesSection';
import { LoanerSection, EMPTY_LOANER_SELECTION, type LoanerSelection } from '@/components/loaner/LoanerSection';
import { useLoanerLoans } from '@/hooks/useLoanerLoans';
import { useSAVProviders } from '@/hooks/useSAVProviders';


interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
}

interface DeviceInfo {
  brand: string;
  model: string;
  imei: string;
  sku: string;
  problemDescription: string;
  attachments: string[];
}

interface AccessoriesInfo {
  charger: boolean;
  case: boolean;
  screen_protector: boolean;
  other: string;
}

interface SelectedPart {
  id: string;
  part_id?: string; // ID de la pièce du stock, null pour champ libre
  name: string;
  reference?: string;
  quantity: number;
  unitPrice: number;
  availableStock?: number;
  isCustom: boolean; // true pour les champs libres
  attachments?: string[]; // Ajout du champ attachments
  discount?: PartDiscountInfo | null; // Remise appliquée à cette pièce
}

interface SAVFormProps {
  onSuccess?: () => void;
  /** Informations saisies sur smartphone, pour pré-remplir le formulaire */
  initialDeviceData?: Partial<MobileSavPayload> | null;
  /** Test manette sauvegardé (page Tests) à transformer en SAV */
  initialControllerTest?: { id: string; report: ControllerReport; brand?: string | null; model?: string | null; serial?: string | null; problemDescription?: string } | null;
  initialDiagnostic?: { id: string; brand?: string | null; model?: string | null; imei?: string | null; serial?: string | null; problemDescription?: string } | null;
}

export function SAVForm({ onSuccess, initialDeviceData, initialControllerTest, initialDiagnostic }: SAVFormProps) {
  // Utiliser le premier type et statut disponible comme défaut
  const { getAllStatuses, getStatusInfo } = useShopSAVStatuses();
  const { getAllTypes, getTypeInfo } = useShopSAVTypes();
  const defaultType = getAllTypes()[0]?.value || 'internal';
  const defaultStatus = getAllStatuses()[0]?.value || 'pending';
  
  const [savType, setSavType] = useState<string>(defaultType);
  const [controllerOpen, setControllerOpen] = useState(false);
  const [controllerReport, setControllerReport] = useState<ControllerReport | null>(null);
  
  // Obtenir les paramètres du type SAV sélectionné
  const currentTypeInfo = getTypeInfo(savType);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [selectedStatus, setSelectedStatus] = useState(defaultStatus);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  });
  const [deviceInfo, setDeviceInfo] = useState({
    brand: '',
    model: '',
    imei: '',
    sku: '',
    color: '',
    grade: '',
    problemDescription: '',
    attachments: [],
  });
  const [accessories, setAccessories] = useState<AccessoriesInfo>({
    charger: false,
    case: false,
    screen_protector: false,
    other: '',
  });
  const [unlockPattern, setUnlockPattern] = useState<number[]>([]);
  const [noUnlockCode, setNoUnlockCode] = useState(false);
  const [selectedParts, setSelectedParts] = useState<SelectedPart[]>([]);
  const [depositAmount, setDepositAmount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [technicianInitials, setTechnicianInitials] = useState('');
  const [productFamilyId, setProductFamilyId] = useState<string | null>(null);
  const [selectedProviderId, setSelectedProviderId] = useState<string>('none');

  const { settings: shopSettings } = useShopSettings();
  const collectInitials = shopSettings?.collect_technician_initials ?? false;
  const [searchTerm, setSearchTerm] = useState('');
  const [recentlyAddedParts, setRecentlyAddedParts] = useState<string[]>([]);
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [createdSAVCase, setCreatedSAVCase] = useState<any>(null);
  const [securityCodes, setSecurityCodes] = useState<SecurityCodes>({
    unlock_code: '',
    icloud_id: '',
    icloud_password: '',
    sim_pin: '',
    email_id: '',
    email_password: '',
  });
  const [savLimits, setSavLimits] = useState<{ allowed: boolean; reason: string; action: string | null }>({ allowed: true, reason: '', action: null });
  const [loanerSelection, setLoanerSelection] = useState<LoanerSelection>(EMPTY_LOANER_SELECTION);
  const loanerTouchedRef = React.useRef(false);

  // Pré-remplissage depuis la saisie smartphone
  React.useEffect(() => {
    if (!initialDeviceData) return;
    const p = initialDeviceData;
    setDeviceInfo((prev: any) => ({
      ...prev,
      brand: p.brand || prev.brand, model: p.model || prev.model,
      imei: p.imei || prev.imei, sku: p.sku || prev.sku,
      color: p.color || prev.color, grade: p.grade || prev.grade,
      problemDescription: p.problem || prev.problemDescription,
      attachments: Array.isArray(p.photos) && p.photos.length ? p.photos : prev.attachments,
    }));
    if (p.accessories) setAccessories((prev: any) => ({ ...prev, ...p.accessories }));
    if (p.unlock_code) setSecurityCodes((prev) => ({ ...prev, unlock_code: p.unlock_code! }));
    if (p.no_code) setNoUnlockCode(true);
  }, [initialDeviceData]);

  // Pré-remplissage depuis un test manette sauvegardé
  React.useEffect(() => {
    if (!initialControllerTest) return;
    const t = initialControllerTest;
    setControllerReport(t.report);
    setDeviceInfo((d: any) => ({ ...d, brand: t.brand || d.brand, model: t.model || d.model, imei: d.imei || t.serial || '', problemDescription: t.problemDescription || d.problemDescription }));
  }, [initialControllerTest]);

  // Pré-remplissage depuis un diagnostic DiagStation
  React.useEffect(() => {
    if (!initialDiagnostic) return;
    const t = initialDiagnostic;
    setDeviceInfo((d: any) => ({ ...d, brand: t.brand || d.brand, model: t.model || d.model, imei: d.imei || t.imei || t.serial || '', problemDescription: t.problemDescription || d.problemDescription }));
  }, [initialDiagnostic]);
  const setLoanerSelectionTouched = (v: LoanerSelection | ((p: LoanerSelection) => LoanerSelection)) => {
    loanerTouchedRef.current = true;
    setLoanerSelection(v as any);
  };
  React.useEffect(() => {
    if (loanerTouchedRef.current) return;
    if (currentTypeInfo?.loaner_enabled) {
      setLoanerSelection((prev) => prev.enabled ? prev : { ...prev, enabled: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savType, currentTypeInfo?.loaner_enabled]);
  const { createLoan } = useLoanerLoans();
  const printButtonRef = React.useRef<SAVPrintButtonRef>(null);
  
  const { user } = useAuth();
  const { profile } = useProfile();
  const { createCase } = useSAVCases();
  const { providers } = useSAVProviders();
  const activeProviders = providers.filter((p) => p.is_active);

  const { createCustomer } = useCustomers();
  const { parts } = useParts();
  const { checkLimits } = useSubscription();
  const { checkAndShowLimitDialog } = useLimitDialogContext();
  const { toast } = useToast();
  // Les hooks sont déjà importés plus haut


  // Charger les limites SAV au montage et quand l'utilisateur change
  useEffect(() => {
    if (user) {
      const limits = checkLimits('sav');
      setSavLimits(limits);
    }
  }, [user, checkLimits]);

  // Filtrer les pièces en fonction de la recherche
  const filteredParts = parts.filter(part =>
    multiWordSearch(searchTerm, part.name, part.reference)
  );

  // Ajouter une pièce du stock
  const addPartFromStock = (part: any) => {
    const existingPart = selectedParts.find(p => p.part_id === part.id);
    
    if (existingPart && !existingPart.isCustom) {
      // Incrémenter la quantité si la pièce existe déjà
      setSelectedParts(selectedParts.map(p =>
        p.part_id === part.id ? { ...p, quantity: p.quantity + 1 } : p
      ));
    } else {
      // Ajouter nouvelle pièce du stock
      setSelectedParts([
        ...selectedParts,
        {
          id: Date.now().toString(),
          part_id: part.id,
          name: part.name,
          reference: part.reference,
          quantity: 1,
          unitPrice: part.selling_price || 0,
          availableStock: part.quantity,
          isCustom: false,
        },
      ]);
    }
    
    // Feedback visuel - marquer comme ajouté pendant 1 seconde
    setRecentlyAddedParts(prev => [...prev, part.id]);
    setTimeout(() => {
      setRecentlyAddedParts(prev => prev.filter(id => id !== part.id));
    }, 1000);
  };

  // Ajouter une pièce libre (champ libre)
  const addCustomPart = () => {
    setSelectedParts([
      ...selectedParts,
      {
        id: Date.now().toString(),
        name: '',
        quantity: 1,
        unitPrice: 0,
        isCustom: true,
      },
    ]);
  };

  const removePart = (id: string) => {
    setSelectedParts(selectedParts.filter((part) => part.id !== id));
  };

  const updatePart = (id: string, field: keyof SelectedPart, value: string | number | PartDiscountInfo | null) => {
    setSelectedParts(
      selectedParts.map((part) =>
        part.id === id ? { ...part, [field]: value } : part
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (collectInitials && !technicianInitials.trim()) {
      toast({ title: "Initiales manquantes", description: "Les initiales de l'opérateur sont obligatoires.", variant: "destructive" });
      return;
    }

    // Validation des coordonnées client basée sur les paramètres du type SAV
    if (currentTypeInfo.show_customer_info) {
      if (!selectedCustomer && (!customerInfo.firstName.trim() || !customerInfo.lastName.trim())) {
        toast({
          title: "Informations manquantes",
          description: "Le prénom et le nom du client sont obligatoires pour ce type de SAV.",
          variant: "destructive",
        });
        return;
      }
      
      if (!selectedCustomer && !customerInfo.phone.trim() && !customerInfo.email.trim()) {
        toast({
          title: "Contact manquant",
          description: "Au moins un moyen de contact (téléphone ou email) est requis.",
          variant: "destructive",
        });
        return;
      }
    }
    
    // Vérifier les limites SAV avant création avec popup
    if (!checkAndShowLimitDialog('sav')) {
      return; // Les limites sont atteintes, la popup s'affiche
    }
    
    setLoading(true);
    
    try {
      let customerId = selectedCustomer?.id || null;
      
      // Create customer if type requires customer info and no customer selected
      if (currentTypeInfo.show_customer_info && !selectedCustomer) {
        const { data: customer, error: customerError } = await createCustomer({
          first_name: customerInfo.firstName,
          last_name: customerInfo.lastName,
          email: customerInfo.email,
          phone: customerInfo.phone,
          address: customerInfo.address,
          shop_id: profile?.shop_id,
        });
        if (customerError) throw customerError;
        customerId = customer.id;
      }
      
      // Calculate totals with individual part discounts
      const totalTimeMinutes = 0; // Suppression du calcul du temps
      // Pour les SAV internes, ne pas compter les prix TTC dans le chiffre d'affaires
      const totalCost = savType === 'internal' ? 0 : selectedParts.reduce((acc, part) => {
        const lineTotal = part.unitPrice * part.quantity;
        const discountAmount = part.discount?.amount || 0;
        return acc + Math.max(0, lineTotal - discountAmount);
      }, 0);
      
      // Create SAV case
      const { data: newCase, error: caseError } = await createCase({
        sav_type: savType,
        customer_id: customerId,
        device_brand: deviceInfo.brand ? deviceInfo.brand.toUpperCase().trim() : null,
        device_model: deviceInfo.model ? deviceInfo.model.toUpperCase().trim() : null,
        product_family_id: productFamilyId,
        device_imei: deviceInfo.imei || null,
        device_color: deviceInfo.color || null,
        device_grade: deviceInfo.grade || null,
        sku: deviceInfo.sku || null,
        problem_description: deviceInfo.problemDescription,
        ...(controllerReport ? { controller_test: controllerReport } : {}),
        total_time_minutes: totalTimeMinutes,
        total_cost: totalCost,
        deposit_amount: depositAmount,
        status: selectedStatus as any,
        shop_id: profile?.shop_id,
        attachments: deviceInfo.attachments || [], // Ajouter les attachments ici
        accessories,
        unlock_pattern: unlockPattern.length > 0 ? unlockPattern : null,
        security_codes: (securityCodes.unlock_code || securityCodes.icloud_id || securityCodes.icloud_password || securityCodes.sim_pin || securityCodes.email_id || securityCodes.email_password) ? {
          unlock_code: securityCodes.unlock_code || null,
          icloud_id: securityCodes.icloud_id || null,
          icloud_password: securityCodes.icloud_password || null,
          sim_pin: securityCodes.sim_pin || null,
          email_id: securityCodes.email_id || null,
          email_password: securityCodes.email_password || null,
        } : null,
        taken_over_by: collectInitials && technicianInitials.trim() ? technicianInitials.trim().toUpperCase() : null,
      });
      
      if (caseError) throw caseError;
      if (initialControllerTest?.id && newCase?.id) {
        await (supabase as any).from('controller_tests').update({ sav_case_id: newCase.id }).eq('id', initialControllerTest.id);
      }
      if (initialDiagnostic?.id && newCase?.id) {
        await (supabase as any).from('device_diagnostics').update({ sav_case_id: newCase.id }).eq('id', initialDiagnostic.id);
      }

      // Enrichir les données du SAV avec les informations du client pour le SMS
      const enrichedCase = {
        ...newCase,
        customer: customerId ? {
          first_name: selectedCustomer?.first_name || customerInfo.firstName,
          last_name: selectedCustomer?.last_name || customerInfo.lastName,
          phone: selectedCustomer?.phone || customerInfo.phone,
          email: selectedCustomer?.email || customerInfo.email,
        } : null
      };

      // Créer le prêt de matériel si demandé
      if (loanerSelection.enabled && loanerSelection.equipment && newCase?.id) {
        try {
          await createLoan({
            equipment_id: loanerSelection.equipment.id,
            sav_case_id: newCase.id,
            customer_id: customerId || null,
            expected_return_at: loanerSelection.expectedReturnAt || null,
            loan_condition: loanerSelection.notes || null,
          });
        } catch (err) {
          console.error('Erreur création prêt matériel:', err);
        }
      }


      // Attribuer à un prestataire si sélectionné
      if (selectedProviderId && selectedProviderId !== 'none' && newCase?.id && profile?.shop_id) {
        try {
          await supabase.from('sav_provider_assignments').insert({
            shop_id: profile.shop_id,
            sav_case_id: newCase.id,
            provider_id: selectedProviderId,
            sent_at: new Date().toISOString(),
          });
        } catch (err) {
          console.error('Erreur attribution prestataire:', err);
        }
      }



        // Sauvegarder les pièces sélectionnées avec leurs remises
        if (selectedParts.length > 0) {
          // Identifier les pièces avec stock insuffisant
          const partsWithInsufficientStock = selectedParts
            .filter(part => !part.isCustom && part.part_id)
            .map(part => {
              const stockPart = parts.find(p => p.id === part.part_id);
              const availableStock = stockPart ? Math.max(0, (stockPart.quantity || 0) - (stockPart.reserved_quantity || 0)) : 0;
              return {
                ...part,
                availableStock,
                missingQuantity: Math.max(0, part.quantity - availableStock)
              };
            })
            .filter(part => part.missingQuantity > 0);

          const partsToInsert = selectedParts.map(part => ({
            sav_case_id: newCase.id,
            part_id: part.isCustom ? null : part.part_id,
            custom_part_name: part.isCustom ? part.name : null,
            quantity: part.quantity,
            unit_price: part.unitPrice,
            time_minutes: 0,
            purchase_price: part.isCustom ? 0 : (parts.find(p => p.id === part.part_id)?.purchase_price || 0),
            discount_info: part.discount ? JSON.stringify(part.discount) : null,
          }));

        const { error: partsError } = await supabase
          .from('sav_parts')
          .insert(partsToInsert);

        if (partsError) {
          console.error('Error saving parts:', partsError);
          // Ne pas faire échouer toute la création pour des erreurs de pièces
          toast({
            title: "Attention",
            description: "Le SAV a été créé mais certaines pièces n'ont pas été sauvegardées",
            variant: "destructive",
          });
        } else {
          // Créer automatiquement des commandes pour les pièces avec stock insuffisant
          if (partsWithInsufficientStock.length > 0) {
            const ordersToInsert = partsWithInsufficientStock.map(part => ({
              shop_id: profile?.shop_id,
              sav_case_id: newCase.id,
              part_id: part.part_id,
              part_name: part.name,
              part_reference: part.reference,
              quantity_needed: part.missingQuantity,
              reason: 'sav_stock_zero',
              priority: 'high'
            }));

            const { error: ordersError } = await supabase
              .from('order_items')
              .insert(ordersToInsert);

            if (ordersError) {
              console.error('Error creating orders:', ordersError);
            }

            // Changer le statut du SAV à "parts_to_order" (pièces à commander, pas encore commandées)
            await supabase
              .from('sav_cases')
              .update({ status: 'parts_to_order' })
              .eq('id', newCase.id);

            toast({
              title: "Pièces à commander détectées",
              description: `${partsWithInsufficientStock.length} pièce(s) ajoutée(s) aux commandes. Statut changé en "Pièce(s) à commander".`,
            });
          }
        }
      }
      
      // Stocker le SAV créé et afficher le popup d'impression
      setCreatedSAVCase(enrichedCase);
      setShowPrintDialog(true);
      
      // Reset form
      setSavType(defaultType);
      setSelectedStatus(defaultStatus);
      setCustomerInfo({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
      });
      setProductFamilyId(null);
      setDeviceInfo({
        brand: '',
        model: '',
        imei: '',
        sku: '',
        color: '',
        grade: '',
        problemDescription: '',
        attachments: [],
      });
      setAccessories({
        charger: false,
        case: false,
        screen_protector: false,
        other: '',
      });
      setUnlockPattern([]);
      setNoUnlockCode(false);
      setSelectedParts([]);
      setDepositAmount(0);
      setLoanerSelection(EMPTY_LOANER_SELECTION);
    } catch (error: any) {
      console.error('Error creating SAV case:', error);
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue lors de la création du SAV",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePrintConfirm = async () => {
    // Lancer l'impression via la méthode exposée et attendre sa fin
    // pour éviter le démontage du bouton pendant l'ouverture de la fenêtre.
    if (printButtonRef.current) {
      await printButtonRef.current.print();
    }
    onSuccess?.();
  };


  const handlePrintCancel = () => {
    // Redirection sans impression
    onSuccess?.();
  };


  return (
    <div className="space-y-6">
      {/* Alerte de limite SAV */}
      {!savLimits.allowed && savLimits.action && (
        <LimitAlert 
          action={savLimits.action as 'upgrade_plan' | 'buy_sms_package'}
          reason={savLimits.reason}
        />
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="bg-blue-50/30 border-blue-200">
        <CardHeader className="relative">
          <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold shadow-lg">
            1
          </div>
          <CardTitle>Type de SAV</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium">Type de SAV</Label>
              <Select value={savType} onValueChange={setSavType}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {getAllTypes().map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: type.color }}
                        />
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="status" className="text-sm font-medium">Statut initial</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {getAllStatuses().map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: status.color }}
                        />
                        {status.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {activeProviders.length > 0 && (
              <div>
                <Label htmlFor="provider" className="text-sm font-medium">Prestataire (optionnel)</Label>
                <Select value={selectedProviderId} onValueChange={setSelectedProviderId}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Aucun prestataire" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucun prestataire</SelectItem>
                    {activeProviders.map((provider) => (
                      <SelectItem key={provider.id} value={provider.id}>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: provider.color }} />
                          {provider.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

        </CardContent>
      </Card>

      {currentTypeInfo.show_customer_info && (
        <Card className="bg-blue-50/30 border-blue-200">
          <CardHeader className="relative">
            <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold shadow-lg">
              2
            </div>
            <CardTitle>
              Informations Client
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <CustomerSearch
              customerInfo={customerInfo}
              setCustomerInfo={setCustomerInfo}
              onCustomerSelected={setSelectedCustomer}
              onCustomerCleared={() => setSelectedCustomer(null)}
            />
            
            {/* Champs supplémentaires visibles seulement si pas de client sélectionné */}
            {!selectedCustomer && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">Prénom *</Label>
                    <Input
                      id="firstName"
                      value={customerInfo.firstName}
                      onChange={(e) =>
                        setCustomerInfo({ ...customerInfo, firstName: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Nom *</Label>
                    <Input
                      id="lastName"
                      value={customerInfo.lastName}
                      onChange={(e) =>
                        setCustomerInfo({ ...customerInfo, lastName: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) =>
                        setCustomerInfo({ ...customerInfo, email: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Téléphone</Label>
                    <Input
                      id="phone"
                      value={customerInfo.phone}
                      onChange={(e) =>
                        setCustomerInfo({ ...customerInfo, phone: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="address">Adresse</Label>
                  <Textarea
                    id="address"
                    value={customerInfo.address}
                    onChange={(e) =>
                      setCustomerInfo({ ...customerInfo, address: e.target.value })
                    }
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="bg-blue-50/30 border-blue-200">
        <CardHeader className="relative">
          <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold shadow-lg">
            {currentTypeInfo.show_customer_info ? 3 : 2}
          </div>
          <CardTitle>Informations Appareil</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="brand">Marque *</Label>
              <Input
                id="brand"
                value={deviceInfo.brand}
                onChange={(e) =>
                  setDeviceInfo({ ...deviceInfo, brand: e.target.value })
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="model">Modèle *</Label>
              <Input
                id="model"
                value={deviceInfo.model}
                onChange={(e) =>
                  setDeviceInfo({ ...deviceInfo, model: e.target.value })
                }
                required
              />
            </div>
          </div>
          <ProductFamilyPicker
            brand={deviceInfo.brand}
            model={deviceInfo.model}
            problemDescription={deviceInfo.problemDescription}
            value={productFamilyId}
            onChange={setProductFamilyId}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="imei">IMEI</Label>
              <Input
                id="imei"
                value={deviceInfo.imei}
                onChange={(e) =>
                  setDeviceInfo({ ...deviceInfo, imei: e.target.value })
                }
              />
            </div>
            <div>
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                value={deviceInfo.sku}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9]/g, '').slice(0, 13);
                  setDeviceInfo({ ...deviceInfo, sku: value });
                }}
                placeholder="Numérique uniquement (13 caractères max)"
                maxLength={13}
              />
            </div>
          </div>
          <ProductHistoryBanner
            shopId={profile?.shop_id}
            imei={deviceInfo.imei}
            sku={deviceInfo.sku}
            brand={deviceInfo.brand}
            model={deviceInfo.model}
            currentCustomer={selectedCustomer
              ? { id: selectedCustomer.id, firstName: selectedCustomer.first_name, lastName: selectedCustomer.last_name, phone: selectedCustomer.phone, email: selectedCustomer.email }
              : customerInfo}
          />

          {/* Couleur du produit */}
          <div>
            <Label className="mb-3 block">Couleur du produit</Label>
            <div className="flex flex-wrap gap-3">
              {[
                { value: 'black', label: 'Noir', color: 'hsl(0 0% 0%)' },
                { value: 'white', label: 'Blanc', color: 'hsl(0 0% 100%)', border: true },
                { value: 'grey', label: 'Gris', color: 'hsl(0 0% 50%)' },
                { value: 'blue', label: 'Bleu', color: 'hsl(217 91% 60%)' },
                { value: 'red', label: 'Rouge', color: 'hsl(0 84% 60%)' },
                { value: 'gold', label: 'Or', color: 'hsl(45 100% 51%)' },
                { value: 'silver', label: 'Argent', color: 'hsl(0 0% 75%)' },
                { value: 'green', label: 'Vert', color: 'hsl(142 71% 45%)' },
                { value: 'pink', label: 'Rose', color: 'hsl(330 81% 60%)' },
                { value: 'purple', label: 'Violet', color: 'hsl(271 91% 65%)' },
                { value: 'other', label: 'Autre', color: 'hsl(0 0% 42%)' },
              ].map((colorOption) => (
                <button
                  key={colorOption.value}
                  type="button"
                  onClick={() => setDeviceInfo({ ...deviceInfo, color: colorOption.value })}
                  className={`group relative flex flex-col items-center gap-2 transition-all ${
                    deviceInfo.color === colorOption.value ? 'scale-110' : 'hover:scale-105'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg shadow-md transition-all ${
                      deviceInfo.color === colorOption.value
                        ? 'ring-4 ring-primary ring-offset-2'
                        : 'hover:ring-2 hover:ring-primary/50'
                    } ${colorOption.border ? 'border-2 border-border' : ''}`}
                    style={{ backgroundColor: colorOption.color }}
                  />
                  <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground">
                    {colorOption.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Grade / État du produit */}
          <div>
            <Label className="mb-3 block">Grade / État du produit</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { value: 'A', label: 'Grade A', description: 'Excellent état', color: 'bg-emerald-500' },
                { value: 'B', label: 'Grade B', description: 'Bon état', color: 'bg-blue-500' },
                { value: 'C', label: 'Grade C', description: 'État moyen', color: 'bg-orange-500' },
                { value: 'D', label: 'Grade D', description: 'Mauvais état', color: 'bg-red-500' },
              ].map((gradeOption) => (
                <button
                  key={gradeOption.value}
                  type="button"
                  onClick={() => setDeviceInfo({ ...deviceInfo, grade: gradeOption.value })}
                  className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                    deviceInfo.grade === gradeOption.value
                      ? 'border-primary bg-primary/5 shadow-md'
                      : 'border-border hover:border-primary/50 hover:bg-accent'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-full ${gradeOption.color} text-white flex items-center justify-center text-xl font-bold shadow-lg`}
                  >
                    {gradeOption.value}
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-sm">{gradeOption.label}</p>
                    <p className="text-xs text-muted-foreground">{gradeOption.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
          
          <ProblemDescriptionField
            required
            action={
              <AITextReformulator
                text={deviceInfo.problemDescription}
                context="problem_description"
                onReformulated={(reformulatedText) =>
                  setDeviceInfo({ ...deviceInfo, problemDescription: reformulatedText })
                }
              />
            }
          >
            <Textarea
              id="problemDescription"
              value={deviceInfo.problemDescription}
              onChange={(e) =>
                setDeviceInfo({ ...deviceInfo, problemDescription: e.target.value })
              }
              placeholder="Décrivez le problème rencontré..."
              required
              rows={4}
            />
          </ProblemDescriptionField>
          
          <FileUpload action={<PhoneUploadButton onFiles={(paths) => setDeviceInfo((prev) => ({ ...prev, attachments: mergeAttachments(prev.attachments || [], paths) }))} />}
            files={deviceInfo.attachments}
            onFilesChange={(files) => setDeviceInfo({ ...deviceInfo, attachments: files })}
            partId="device-info"
            label="Photos de l'appareil ou documents"
          />
        </CardContent>
      </Card>

      {/* Accessoires présents */}
      <Card className="bg-blue-50/30 border-blue-200">
        <CardHeader className="relative">
          <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold shadow-lg">
            {currentTypeInfo.show_customer_info ? 4 : 3}
          </div>
          <CardTitle>Accessoires présents</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="charger"
                checked={accessories.charger}
                onCheckedChange={(checked) => 
                  setAccessories({ ...accessories, charger: !!checked })
                }
              />
              <Label htmlFor="charger" className="text-sm font-normal">
                Chargeur
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="case"
                checked={accessories.case}
                onCheckedChange={(checked) => 
                  setAccessories({ ...accessories, case: !!checked })
                }
              />
              <Label htmlFor="case" className="text-sm font-normal">
                Coque
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="screen_protector"
                checked={accessories.screen_protector}
                onCheckedChange={(checked) => 
                  setAccessories({ ...accessories, screen_protector: !!checked })
                }
              />
              <Label htmlFor="screen_protector" className="text-sm font-normal">
                Protection d'écran
              </Label>
            </div>
          </div>
          <div>
            <Label htmlFor="accessory-other" className="text-sm">Autre accessoire</Label>
            <Input
              id="accessory-other"
              value={accessories.other}
              onChange={(e) => setAccessories({ ...accessories, other: e.target.value })}
              placeholder="Ex : stylet, écouteurs, carte SIM…"
            />
          </div>
        </CardContent>
      </Card>

      {/* Prêt de matériel */}
      <LoanerSection value={loanerSelection} onChange={setLoanerSelectionTouched} />



      {/* Codes de sécurité */}
      <SecurityCodesSection 
        codes={securityCodes}
        onChange={setSecurityCodes}
        stepNumber={currentTypeInfo.show_customer_info ? 5 : 4}
        noCode={noUnlockCode}
        onNoCodeChange={(v) => {
          setNoUnlockCode(v);
          if (v) {
            setSecurityCodes({ ...securityCodes, unlock_code: '' });
            setUnlockPattern([]);
          }
        }}
      />


      {/* Schéma de verrouillage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="relative">
          <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold shadow-lg z-10">
            {currentTypeInfo.show_customer_info ? 6 : 5}
          </div>
          <PatternLock
            pattern={unlockPattern}
            onChange={setUnlockPattern}
          />
        </div>
        <Card className="lg:col-span-1 bg-blue-50/30 border-blue-200">
          <CardHeader>
            <CardTitle>Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• Dessinez le schéma de verrouillage en reliant les points</li>
              <li>• Maintenez le bouton de la souris enfoncé et déplacez sur les points</li>
              <li>• Le schéma sera visible dans les détails du SAV</li>
              <li>• Vous pouvez effacer et recommencer à tout moment</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-blue-50/30 border-blue-200">
        <CardHeader className="relative">
          <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold shadow-lg">
            {currentTypeInfo.show_customer_info ? 7 : 6}
          </div>
          <div className="flex items-center justify-between">
            <CardTitle>Pièces détachées</CardTitle>
            <Button type="button" onClick={addCustomPart} size="sm" variant="outline">
              <Plus className="mr-2 h-4 w-4" />
              Ajouter pièce libre
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Recherche de pièces en stock */}
          <div>
            <Label htmlFor="part-search">Rechercher une pièce en stock</Label>
            <div className="relative border-2 border-blue-200 rounded-lg shadow-sm bg-blue-50/30 dark:bg-blue-950/30 dark:border-blue-800 transition-all duration-200 focus-within:border-blue-400 focus-within:shadow-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-500 h-4 w-4" />
              <Input
                id="part-search"
                placeholder="Nom ou référence de la pièce..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
            
            {/* Résultats de recherche */}
            {searchTerm && (
              <div className="mt-2 max-h-40 overflow-y-auto border rounded-md">
                {filteredParts.length === 0 ? (
                  <div className="p-3">
                    <p className="text-sm text-muted-foreground mb-2">Aucune pièce trouvée en stock</p>
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="outline"
                      onClick={addCustomPart}
                      className="w-full"
                    >
                      <Plus className="mr-2 h-3 w-3" />
                      Ajouter "{searchTerm}" comme pièce libre
                    </Button>
                  </div>
                ) : (
                  filteredParts.slice(0, 10).map((part) => (
                    <div
                      key={part.id}
                      className="flex items-center justify-between p-3 hover:bg-muted/50 border-b last:border-b-0"
                    >
                      <div className="flex-1 flex items-center gap-3">
                        {part.photo_url && (
                          <img 
                            src={`${supabase.storage.from('part-photos').getPublicUrl(part.photo_url).data.publicUrl}`} 
                            alt={part.name}
                            className="w-12 h-12 object-cover rounded border"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        )}
                        <div>
                          <div className="font-medium">{part.name}</div>
                          {part.reference && (
                            <div className="text-sm text-muted-foreground">Réf: {part.reference}</div>
                          )}
                          {part.time_minutes > 0 && (
                            <div className={`text-xs flex items-center gap-1 mt-0.5 ${part.time_minutes > 45 ? 'text-destructive font-medium' : 'text-foreground'}`}>
                              <Clock className="h-3 w-3" />
                              {part.time_minutes} min
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={part.quantity === 0 ? 'destructive' : part.quantity <= 5 ? 'default' : 'secondary'}>
                          Stock: {part.quantity}
                        </Badge>
                        <Button 
                          type="button"
                          size="sm" 
                          variant={recentlyAddedParts.includes(part.id) ? "default" : "outline"}
                          className={recentlyAddedParts.includes(part.id) ? "bg-green-500 hover:bg-green-600 text-white" : ""}
                          onClick={(e) => {
                            e.stopPropagation();
                            addPartFromStock(part);
                          }}
                        >
                          {recentlyAddedParts.includes(part.id) ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <Separator />

          {/* Pièces sélectionnées */}
          <div>
            <h4 className="font-medium mb-3">Pièces sélectionnées</h4>
            {selectedParts.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                Aucune pièce ajoutée. Utilisez la recherche ci-dessus ou ajoutez une pièce libre.
              </p>
            ) : (
              <div className="space-y-4">
                {selectedParts.map((part, index) => (
                  <div key={part.id}>
                    {index > 0 && <Separator className="my-4" />}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 flex items-center gap-3">
                           {!part.isCustom && part.part_id && (() => {
                             const stockPart = parts.find(p => p.id === part.part_id);
                             return stockPart?.photo_url && (
                               <img 
                                 src={`${supabase.storage.from('part-photos').getPublicUrl(stockPart.photo_url).data.publicUrl}`} 
                                 alt={part.name}
                                 className="w-8 h-8 object-cover rounded"
                                 onError={(e) => {
                                   (e.target as HTMLImageElement).style.display = 'none';
                                 }}
                               />
                             );
                           })()}
                          <div>
                            <div className="flex items-center gap-2">
                              {part.isCustom ? (
                                <Badge variant="outline">Pièce libre</Badge>
                              ) : (
                                <Badge variant="secondary">En stock</Badge>
                              )}
                              {!part.isCustom && part.availableStock !== undefined && (
                                <Badge variant={part.availableStock === 0 ? 'destructive' : part.availableStock <= 5 ? 'default' : 'secondary'}>
                                  Stock: {part.availableStock}
                                </Badge>
                              )}
                            </div>
                            {part.reference && (
                              <div className="text-sm text-muted-foreground mt-1">Réf: {part.reference}</div>
                            )}
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removePart(part.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor={`part-name-${part.id}`}>Nom de la pièce</Label>
                          <Input
                            id={`part-name-${part.id}`}
                            value={part.name}
                            onChange={(e) => updatePart(part.id, 'name', e.target.value)}
                            placeholder="Ex: Écran LCD"
                            disabled={!part.isCustom}
                          />
                        </div>
                        <div>
                          <Label htmlFor={`part-qty-${part.id}`}>Quantité</Label>
                          <NumberInput
                            id={`part-qty-${part.id}`}
                            
                            min="1"
                            value={part.quantity}
                            onChange={(e) => updatePart(part.id, 'quantity', parseInt(e.target.value) || 1)}
                          />
                          {!part.isCustom && part.availableStock !== undefined && part.quantity > part.availableStock && (
                            <div className="text-xs text-destructive mt-1">
                              Quantité demandée supérieure au stock
                            </div>
                          )}
                        </div>
                        <div>
                          <Label htmlFor={`part-price-${part.id}`}>Prix unitaire (€)</Label>
                          <NumberInput
                            id={`part-price-${part.id}`}
                            
                            min="0"
                            step="0.01"
                            value={part.unitPrice}
                            onChange={(e) => updatePart(part.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                            disabled={!part.isCustom}
                          />
                        </div>
                        
                        {/* Gestionnaire de remise pour cette pièce */}
                        <PartDiscountManager
                          partName={part.name}
                          unitPrice={part.unitPrice}
                          quantity={part.quantity}
                          discount={part.discount || null}
                          onDiscountChange={(discount) => updatePart(part.id, 'discount', discount)}
                          disabled={savType === 'internal'}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Résumé final */}
          {selectedParts.length > 0 && (
            <>
              <Separator />

              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="grid grid-cols-1 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">Total pièces: </span>
                    <span>{selectedParts.reduce((acc, part) => acc + part.quantity, 0)}</span>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="font-medium">Sous-total: </span>
                      <span>{selectedParts.reduce((acc, part) => acc + (part.quantity * part.unitPrice), 0).toFixed(2)}€</span>
                    </div>
                    
                    {selectedParts.some(part => part.discount) && (
                      <div className="flex justify-between text-primary">
                        <span className="font-medium">Total remises: </span>
                        <span>-{selectedParts.reduce((acc, part) => acc + (part.discount?.amount || 0), 0).toFixed(2)}€</span>
                      </div>
                    )}
                    
                    <div className="border-t pt-2">
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total: </span>
                        <span>
                          {selectedParts.reduce((acc, part) => {
                            const lineTotal = part.quantity * part.unitPrice;
                            const discountAmount = part.discount?.amount || 0;
                            return acc + Math.max(0, lineTotal - discountAmount);
                          }, 0).toFixed(2)}€
                        </span>
                      </div>
                    </div>
                    
                    {/* Acompte client */}
                    <div className="border-t pt-2 mt-2">
                      <div className="space-y-2">
                        <Label htmlFor="depositAmount" className="text-sm font-medium">
                          Acompte réglé par le client
                        </Label>
                        <NumberInput
                          id="depositAmount"
                          
                          min="0"
                          step="0.01"
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                          className="text-right"
                        />
                        {depositAmount > 0 && (
                          <div className="flex justify-between text-sm text-muted-foreground pt-1">
                            <span>Reste à payer:</span>
                            <span className="font-medium">
                              {Math.max(0, selectedParts.reduce((acc, part) => {
                                const lineTotal = part.quantity * part.unitPrice;
                                const discountAmount = part.discount?.amount || 0;
                                return acc + Math.max(0, lineTotal - discountAmount);
                              }, 0) - depositAmount).toFixed(2)}€
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
        </Card>

        {collectInitials && (
          <Card className="border-2 border-primary/40 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-base">Initiales de l'opérateur *</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                value={technicianInitials}
                onChange={(e) => setTechnicianInitials(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4))}
                maxLength={4}
                placeholder="Ex: JD"
                className="text-center text-2xl font-bold tracking-widest h-14 max-w-[200px] mx-auto bg-background"
              />
              <p className="text-xs text-muted-foreground text-center mt-2">1 à 4 caractères (lettres ou chiffres)</p>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline">
            Annuler
          </Button>
          <Button type="submit" disabled={loading || !savLimits.allowed}>
            {loading ? 'Création...' : 'Créer le dossier SAV'}
          </Button>
        </div>
      </form>

      {/* Bouton d'impression masqué pour référence */}
      {createdSAVCase && (
        <div style={{ display: 'none' }}>
          <SAVPrintButton 
            savCase={createdSAVCase}
            ref={printButtonRef}
          />
        </div>
      )}

      {/* Dialog de confirmation d'impression */}
      <PrintConfirmDialog 
        isOpen={showPrintDialog}
        onClose={() => setShowPrintDialog(false)}
        onConfirm={handlePrintConfirm}
        onCancel={handlePrintCancel}
        savCaseNumber={createdSAVCase?.case_number || ''}
        controllerReport={controllerReport}
        savCase={createdSAVCase}
        requireUnlockPattern={currentTypeInfo.require_unlock_pattern}
        hasUnlockMethod={
          unlockPattern.length > 0 ||
          securityCodes.unlock_code.trim().length > 0 ||
          noUnlockCode
        }
      />
    </div>
  );
}