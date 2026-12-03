import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserPreferences } from '@/hooks/useUserPreferences';
import { Skeleton } from '@/components/ui/skeleton';

const PREFS_WAIT_MAX_MS = 1500;
import { Outlet } from 'react-router-dom';
import Header from './Header';
import { Sidebar } from './Sidebar';
import InactivityWarningBanner from './InactivityWarningBanner';
import ShopCreationPolicyDialog from '@/components/onboarding/ShopCreationPolicyDialog';
import UpdateAvailableDialog from './UpdateAvailableDialog';
import ActivationFeedbackDialog from '@/components/onboarding/ActivationFeedbackDialog';
import DemoModeBanner from '@/components/onboarding/DemoModeBanner';
import MFAGate from '@/components/auth/MFAGate';


export default function AppLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const handleMenuClick = useCallback(() => {
    setIsMobileMenuOpen((v) => !v);
  }, []);
  const handleCloseMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  // Évite le clignotement vue normale → vue simplifiée : on attend les préférences du compte (1,5 s max)
  const { user } = useAuth();
  const { isLoaded: prefsLoaded } = useUserPreferences();
  const [waitExpired, setWaitExpired] = useState(false);
  useEffect(() => {
    if (prefsLoaded) return;
    const t = setTimeout(() => setWaitExpired(true), PREFS_WAIT_MAX_MS);
    return () => clearTimeout(t);
  }, [prefsLoaded]);
  const waitingPrefs = !!user && !prefsLoaded && !waitExpired;

  return (
    <MFAGate>
      <div className="flex h-screen overflow-hidden flex-col">
        <DemoModeBanner />
        <InactivityWarningBanner />
        <ShopCreationPolicyDialog />
        <UpdateAvailableDialog />
        <ActivationFeedbackDialog />

        {waitingPrefs ? (
          <div className="flex flex-1 overflow-hidden" aria-busy="true" aria-label="Chargement">
            <Skeleton className="hidden md:block w-64 h-full rounded-none" />
            <div className="flex-1 flex flex-col gap-4 p-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        ) : (
        <div className="flex flex-1 overflow-hidden">
          <Sidebar isOpen={isMobileMenuOpen} onClose={handleCloseMobileMenu} />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header
              onMenuClick={handleMenuClick}
              isMobileMenuOpen={isMobileMenuOpen}
            />
            <Outlet />
          </div>
        </div>
        )}
      </div>
    </MFAGate>
  );
}
