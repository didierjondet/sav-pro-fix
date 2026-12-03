import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Menu, Settings, User, Bell, LogOut, HardDrive, AlertTriangle, MessageSquare, FileCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { useShop } from '@/contexts/ShopContext';
import { useShopStorageUsage } from '@/hooks/useStorageUsage';
import { useUnifiedSMSCredits } from '@/hooks/useUnifiedSMSCredits';
import { useSubscription } from '@/hooks/useSubscription';
import { useProfile, clearImpersonation } from '@/hooks/useProfile';
import { useRolePermissions } from '@/hooks/useRolePermissions';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useUserPreferences } from '@/hooks/useUserPreferences';
import { useNavigate } from 'react-router-dom';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useRealtimeSync } from '@/contexts/RealtimeSyncProvider';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
interface HeaderProps {
  onMenuClick: () => void;
  isMobileMenuOpen: boolean;
}
const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrateur',
  technician: 'Technicien',
  shop_admin: 'Responsable magasin',
  super_admin: 'Super Admin',
};

const Header = ({
  onMenuClick,
  isMobileMenuOpen
}: HeaderProps) => {
  const {
    user,
    signOut
  } = useAuth();
  const {
    shop,
    loading: shopLoading
  } = useShop();
  const {
    profile,
    actualProfile,
    isImpersonating: isInImpersonationMode
  } = useProfile();
  // rolePermissions moved below with loading
  const {
    storageGB
  } = useShopStorageUsage(shop?.id);
  const {
    subscription,
    checkLimits
  } = useSubscription();
  const {
    credits: smsCredits
  } = useUnifiedSMSCredits();
  const navigate = useNavigate();
  const { rolePermissions, loading: permLoading } = useRolePermissions();

  const { preferences, setPreference, setPreferences, isLoaded: prefsLoaded } = useUserPreferences();
  const isSimplifiedView = preferences.simplifiedView;

  // Apply role default for simplified view — once per role, stored on the account
  useEffect(() => {
    if (permLoading || !prefsLoaded) return;
    const role = profile?.role || 'unknown';
    if (!preferences.simplifiedViewRoleApplied[role]) {
      setPreferences({
        simplifiedView: rolePermissions.simplified_view_default,
        simplifiedViewRoleApplied: { [role]: true },
      });
    }
  }, [rolePermissions.simplified_view_default, permLoading, prefsLoaded, profile?.role, preferences.simplifiedViewRoleApplied, setPreferences]);

  const handleSimplifiedToggle = (checked: boolean) => {
    setPreference('simplifiedView', checked);
    if (checked) {
      navigate('/sav');
    }
  };


  const getSAVLimits = () => {
    if (!subscription) return {
      remaining: 0,
      total: 0,
      isWarning: false,
      isCritical: false
    };
    let savLimit = subscription.custom_sav_limit;
    if (!savLimit) {
      if (subscription.subscription_tier === 'free') savLimit = 5;else if (subscription.subscription_tier === 'premium') savLimit = 50;else if (subscription.subscription_tier === 'enterprise') savLimit = 100;else savLimit = 5;
    }
    const remaining = Math.max(0, savLimit - subscription.monthly_sav_count);
    const usagePercent = subscription.monthly_sav_count / savLimit * 100;
    return {
      remaining,
      total: savLimit,
      isWarning: usagePercent >= 80 && usagePercent < 95,
      isCritical: usagePercent >= 95
    };
  };
  const getSMSLimits = () => {
    if (!smsCredits || !shop) return {
      remaining: 0,
      total: 0,
      used: 0,
      isWarning: false,
      isCritical: false,
      showAlert: false
    };
    
    const totalUsed = smsCredits.monthly_used + smsCredits.purchasable_used;
    const remaining = smsCredits.total_remaining;
    
    // Bandeau orange: ≤ 10 SMS et > 3
    // Critique (rouge): ≤ 3 SMS
    return {
      remaining,
      total: smsCredits.total_available,
      used: totalUsed,
      isWarning: remaining <= 10 && remaining > 3,
      isCritical: remaining <= 3,
      showAlert: remaining <= 10
    };
  };
  const savLimits = getSAVLimits();
  const smsLimits = getSMSLimits();
  const hasWarning = savLimits.isWarning || savLimits.isCritical || smsLimits.showAlert;

  const handleExitImpersonation = () => {
    clearImpersonation();
    window.location.href = '/super-admin';
  };

  return <header className="bg-card border-b border-border shadow-sm">
      {isInImpersonationMode && (
        <div className="bg-indigo-600 text-white px-4 py-2 flex items-center justify-between">
          <span className="text-sm font-medium">
            🔧 Mode prise en main — Vous naviguez en tant qu&apos;admin de <strong>{shop?.name}</strong>
          </span>
          <Button 
            variant="outline" 
            size="sm" 
            className="border-white text-white hover:bg-indigo-700 h-7 text-xs"
            onClick={handleExitImpersonation}
          >
            Quitter la boutique
          </Button>
        </div>
      )}
      {hasWarning && <Alert className="rounded-none border-x-0 border-t-0 bg-orange-50 border-orange-200">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            {savLimits.isCritical && `Limite SAV mensuelle critique atteinte (${subscription?.monthly_sav_count}/${savLimits.total})`}
            {savLimits.isWarning && !savLimits.isCritical && `Attention: limite SAV mensuelle bientôt atteinte (${subscription?.monthly_sav_count}/${savLimits.total})`}
            {(savLimits.isCritical || savLimits.isWarning) && smsLimits.showAlert && ' - '}
            {smsLimits.isCritical && `Crédits SMS épuisés (${smsLimits.remaining} restants)`}
            {smsLimits.isWarning && !smsLimits.isCritical && `Attention: crédits SMS bientôt épuisés (${smsLimits.remaining} restants)`}
            {' '}<Button variant="link" className="h-auto p-0 text-orange-800 underline" onClick={() => navigate('/subscription')}>
              Mettre à niveau
            </Button>
          </AlertDescription>
        </Alert>}
      <div className="flex items-center justify-between h-16 px-4">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={onMenuClick} className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center space-x-2">
            {shopLoading || !shop ? (
              <div className="flex items-center space-x-2">
                <Skeleton className="h-14 w-14 md:h-16 md:w-16 rounded" />
                <div className="flex flex-col space-y-1">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </div>
            ) : (
              <>
                {shop.logo_url ? (
                  <img 
                    src={shop.logo_url} 
                    alt="Logo du magasin" 
                    className="h-14 w-14 md:h-16 md:w-16 object-contain" 
                  />
                ) : (
                  <img 
                    src="/lovable-uploads/3d99a913-9d52-4f6c-9a65-78b3bd561739.png" 
                    alt="Logo FixWay Pro" 
                    className="h-14 w-14 md:h-16 md:w-16 object-contain" 
                  />
                )}
                <div className="flex flex-col">
                  <h1 className="text-xl font-bold text-foreground">
                    {shop.name}
                  </h1>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Propulsé par FixWay.fr</span>
                    {storageGB > 0}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>


        <div className="flex items-center space-x-4">
          {/* Affichage des limites en permanence */}
          <div className="hidden md:flex items-center space-x-4 text-sm text-muted-foreground">
            {rolePermissions.menu_settings && (
              <div className="flex items-center space-x-2 border-r border-border pr-4">
                <Switch
                  id="simplified-view"
                  checked={isSimplifiedView}
                  onCheckedChange={handleSimplifiedToggle}
                />
                <Label htmlFor="simplified-view" className="text-xs cursor-pointer whitespace-nowrap">
                  Vue simplifiée
                </Label>
              </div>
            )}
            <RealtimeStatusDot />

            <div className="flex items-center space-x-1">
              <FileCheck className="h-4 w-4" />
              <span>{savLimits.remaining} SAV restants</span>
            </div>
            
            {/* SMS - Affichage détaillé si crédits achetés */}
            {smsCredits?.has_purchased_credits ? <div className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4" />
                <div className="flex items-center space-x-1">
                  <span className="bg-green-100 text-green-800 px-1.5 py-0.5 rounded text-xs">
                    Plan: {smsCredits.monthly_remaining}
                  </span>
                  <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded text-xs">
                    Achetés: {smsCredits.purchasable_remaining}
                  </span>
                </div>
              </div> : <div className="flex items-center space-x-1">
                <MessageSquare className="h-4 w-4" />
                <span>{smsLimits.remaining} SMS restants</span>
              </div>}
          </div>
          
          <NotificationBell />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel className="pb-2">
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium">{profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || user?.email : user?.email}</span>
                  {actualProfile?.role ? (
                    <span className="text-xs font-normal text-muted-foreground">
                      {ROLE_LABELS[actualProfile.role] || actualProfile.role}
                    </span>
                  ) : (
                    <span className="text-xs font-normal text-muted-foreground">Chargement...</span>
                  )}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {rolePermissions.menu_settings && (
                <DropdownMenuItem onClick={() => navigate('/settings')}>
                  <Settings className="mr-2 h-4 w-4" />
                  Paramètres
                </DropdownMenuItem>
              )}
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={signOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>;
};

export default React.memo(Header);
const REALTIME_STATUS_UI = {
  connected: { label: 'Synchronisé', dot: 'bg-green-500' },
  reconnecting: { label: 'Reconnexion…', dot: 'bg-orange-500 animate-pulse' },
  offline: { label: 'Hors ligne', dot: 'bg-muted-foreground' },
} as const;

/** Pastille d'état de la synchronisation temps réel ; clic = recharger les données. */
function RealtimeStatusDot() {
  const { status, lastEventAt, refreshAll } = useRealtimeSync();
  const ui = REALTIME_STATUS_UI[status];
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={refreshAll} aria-label={`${ui.label} — recharger les données`}>
            <span className={`h-2.5 w-2.5 rounded-full ${ui.dot}`} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-medium">{ui.label}</p>
          <p className="text-xs text-muted-foreground">
            {lastEventAt
              ? `Dernière mise à jour reçue à ${lastEventAt.toLocaleTimeString('fr-FR')}`
              : 'Aucune mise à jour reçue pour l’instant'}
          </p>
          <p className="text-xs text-muted-foreground">Cliquer pour recharger les données</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
