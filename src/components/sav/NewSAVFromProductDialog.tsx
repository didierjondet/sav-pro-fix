import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Loader2, Search, Check } from 'lucide-react';
import { useSAVCases } from '@/hooks/useSAVCases';
import { useShopSAVTypes } from '@/hooks/useShopSAVTypes';
import { useShopSAVStatuses } from '@/hooks/useShopSAVStatuses';
import { useAllCustomers } from '@/hooks/useAllCustomers';
import { useCustomers } from '@/hooks/useCustomers';
import { searchCustomers } from '@/lib/customerSearch';
import { useShop } from '@/hooks/useShop';
import { useToast } from '@/hooks/use-toast';
import type { PreviousSAVCase } from '@/hooks/useProductHistory';

/** Client déjà choisi ou saisi dans la fiche de création en cours. */
export interface CurrentFormCustomer {
  id?: string | null;
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
  address?: string;
}

interface Props {
  sourceCase: PreviousSAVCase | null;
  trackedProductId?: string | null;
  currentCustomer?: CurrentFormCustomer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type ClientMode = 'current' | 'same' | 'other' | 'none';

export function NewSAVFromProductDialog({ sourceCase, trackedProductId, currentCustomer, open, onOpenChange }: Props) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { shop } = useShop();
  const { getAllTypes, getTypeInfo } = useShopSAVTypes();
  const { getAllStatuses } = useShopSAVStatuses();
  const { createCase } = useSAVCases();
  const { customers } = useAllCustomers();
  const { createCustomer } = useCustomers();

  const types = getAllTypes();
  const statuses = getAllStatuses();

  const [savType, setSavType] = useState<string>(sourceCase?.sav_type || types[0]?.value || 'internal');
  const sourceCustomerId = (sourceCase as any)?.customer_id || null;
  const currentName = `${currentCustomer?.firstName || ''} ${currentCustomer?.lastName || ''}`.trim();
  const hasCurrentCustomer = !!currentCustomer && (
    !!currentCustomer.id || (!!currentCustomer.firstName?.trim() && !!currentCustomer.lastName?.trim())
  );
  const defaultClientMode = (): ClientMode =>
    hasCurrentCustomer ? 'current' : sourceCase?.customer ? 'same' : 'none';
  const [clientMode, setClientMode] = useState<ClientMode>(defaultClientMode);
  const [otherCustomerId, setOtherCustomerId] = useState<string>('');
  const [customerQuery, setCustomerQuery] = useState('');
  const [problem, setProblem] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const typeInfo = useMemo(() => getTypeInfo(savType), [savType, getTypeInfo]);

  const matchingCustomers = useMemo(
    () => searchCustomers(customers, customerQuery),
    [customers, customerQuery]
  );
  const otherCustomer = useMemo(
    () => customers.find((c) => c.id === otherCustomerId) || null,
    [customers, otherCustomerId]
  );

  // À chaque ouverture : repartir du dossier source et du client de la fiche en cours
  useEffect(() => {
    if (!open || !sourceCase) return;
    setSavType(sourceCase.sav_type || types[0]?.value || 'internal');
    setClientMode(defaultClientMode());
    setOtherCustomerId('');
    setCustomerQuery('');
    setProblem('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, sourceCase?.id]);

  const handleOpenChange = (v: boolean) => onOpenChange(v);

  const handleSubmit = async () => {
    if (!sourceCase || !shop?.id) return;
    if (!problem.trim()) {
      toast({ title: 'Panne requise', description: 'Décrivez la panne avant de créer le nouveau SAV.', variant: 'destructive' });
      return;
    }

    let customerId: string | null = null;
    if (typeInfo.show_customer_info) {
      if (clientMode === 'current') {
        if (currentCustomer?.id) {
          customerId = currentCustomer.id;
        } else {
          if (!currentCustomer?.phone?.trim() && !currentCustomer?.email?.trim()) {
            toast({ title: 'Client incomplet', description: 'Renseignez un téléphone ou un e-mail dans la fiche client, ou choisissez un autre client.', variant: 'destructive' });
            return;
          }
          setSubmitting(true);
          const { data: created, error: customerError } = await createCustomer({
            first_name: currentCustomer?.firstName?.trim() || '',
            last_name: currentCustomer?.lastName?.trim() || '',
            email: currentCustomer?.email || '',
            phone: currentCustomer?.phone || '',
            address: currentCustomer?.address || '',
            shop_id: shop.id,
          } as any);
          if (customerError || !created) {
            setSubmitting(false);
            toast({ title: 'Client non enregistré', description: customerError?.message || 'Impossible de créer le client.', variant: 'destructive' });
            return;
          }
          customerId = created.id;
        }
      }
      else if (clientMode === 'same') customerId = sourceCustomerId;
      else if (clientMode === 'other') customerId = otherCustomerId || null;
      if (clientMode !== 'none' && !customerId) {
        toast({ title: 'Client requis', description: 'Sélectionnez un client ou choisissez "Sans client".', variant: 'destructive' });
        return;
      }
    }

    setSubmitting(true);
    try {
      const defaultStatus = statuses[0]?.value || 'pending';
      const { data: newCase, error } = await createCase({
        sav_type: savType,
        customer_id: customerId,
        device_brand: sourceCase.device_brand || null,
        device_model: sourceCase.device_model || null,
        device_imei: sourceCase.device_imei || null,
        sku: sourceCase.sku || null,
        problem_description: problem.trim(),
        total_time_minutes: 0,
        total_cost: 0,
        deposit_amount: 0,
        status: defaultStatus,
        shop_id: shop.id,
        attachments: [],
        tracked_product_id: trackedProductId || (sourceCase as any).tracked_product_id || null,
      });
      if (error) throw error;
      onOpenChange(false);
      if (newCase?.id) navigate(`/sav/${newCase.id}`);
    } catch (e: any) {
      // toast déjà émis par createCase
    } finally {
      setSubmitting(false);
    }
  };

  if (!sourceCase) return null;

  const customerFullName = sourceCase.customer
    ? `${sourceCase.customer.first_name || ''} ${sourceCase.customer.last_name || ''}`.trim()
    : '';

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" /> Nouveau SAV pour ce produit
          </DialogTitle>
          <DialogDescription>
            L'appareil est repris automatiquement. Confirmez le type, le client et la panne.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Récap appareil */}
          <div className="rounded-md border p-3 bg-muted/30 text-sm space-y-1">
            <div className="flex flex-wrap gap-2">
              {sourceCase.device_brand && <Badge variant="outline">{sourceCase.device_brand} {sourceCase.device_model}</Badge>}
              {sourceCase.device_imei && <Badge variant="outline" className="font-mono">IMEI {sourceCase.device_imei}</Badge>}
              {sourceCase.sku && <Badge variant="outline">SKU {sourceCase.sku}</Badge>}
            </div>
            <p className="text-xs text-muted-foreground">
              Dossier source&nbsp;: <span className="font-mono">{sourceCase.case_number}</span>
              {sourceCase.problem_description && <> — dernière panne&nbsp;: <em>{sourceCase.problem_description}</em></>}
            </p>
          </div>

          {/* Type de SAV */}
          <div className="space-y-1.5">
            <Label>Type de SAV</Label>
            <Select value={savType} onValueChange={setSavType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {types.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Client */}
          {typeInfo.show_customer_info && (
            <div className="space-y-2">
              <Label>Client</Label>
              <RadioGroup value={clientMode} onValueChange={(v) => setClientMode(v as ClientMode)} className="space-y-1">
                {hasCurrentCustomer && (
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="current" id="cm-current" />
                    <Label htmlFor="cm-current" className="font-normal cursor-pointer">
                      Client de la fiche en cours {currentName && <span className="text-muted-foreground">— {currentName}</span>}
                    </Label>
                  </div>
                )}
                {sourceCustomerId && (
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="same" id="cm-same" />
                    <Label htmlFor="cm-same" className="font-normal cursor-pointer">
                      {hasCurrentCustomer ? "Client de l'ancien dossier" : 'Même client'} {customerFullName && <span className="text-muted-foreground">— {customerFullName}</span>}
                    </Label>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="other" id="cm-other" />
                  <Label htmlFor="cm-other" className="font-normal cursor-pointer">Autre client</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="none" id="cm-none" />
                  <Label htmlFor="cm-none" className="font-normal cursor-pointer">Sans client</Label>
                </div>
              </RadioGroup>

              {clientMode === 'other' && (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={customerQuery}
                      onChange={(e) => setCustomerQuery(e.target.value)}
                      placeholder="Rechercher par nom ou téléphone…"
                      className="pl-8"
                      autoFocus
                      aria-label="Rechercher un client"
                    />
                  </div>
                  {otherCustomer && (
                    <p className="text-xs">
                      Client choisi&nbsp;: <span className="font-medium">{otherCustomer.last_name} {otherCustomer.first_name}</span>
                      {otherCustomer.phone ? ` · ${otherCustomer.phone}` : ''}
                    </p>
                  )}
                  <div className="max-h-56 overflow-y-auto rounded-md border divide-y" role="listbox" aria-label="Clients">
                    {matchingCustomers.length === 0 ? (
                      <p className="p-3 text-sm text-muted-foreground">Aucun client trouvé.</p>
                    ) : (
                      matchingCustomers.slice(0, 50).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          role="option"
                          aria-selected={c.id === otherCustomerId}
                          onClick={() => setOtherCustomerId(c.id)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-muted/50 ${c.id === otherCustomerId ? 'bg-muted' : ''}`}
                        >
                          <span className="truncate">
                            <span className="font-medium">{c.last_name}</span> {c.first_name}
                            {c.phone && <span className="text-muted-foreground"> · {c.phone}</span>}
                          </span>
                          {c.id === otherCustomerId && <Check className="h-4 w-4 shrink-0 text-primary" />}
                        </button>
                      ))
                    )}
                  </div>
                  {matchingCustomers.length > 50 && (
                    <p className="text-[11px] text-muted-foreground">
                      {matchingCustomers.length} clients — précisez la recherche pour affiner.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Panne */}
          <div className="space-y-1.5">
            <Label htmlFor="new-sav-problem">Description de la panne <span className="text-destructive">*</span></Label>
            <Textarea
              id="new-sav-problem"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              rows={4}
              placeholder="Décrivez la nouvelle panne rencontrée…"
            />
            {sourceCase.problem_description && (
              <p className="text-[11px] text-muted-foreground">
                Ancienne panne (pour rappel)&nbsp;: <em>{sourceCase.problem_description}</em>
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>Annuler</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Création…</> : 'Créer le SAV'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
