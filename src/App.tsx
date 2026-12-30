import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { HowItWorks } from '@/components/HowItWorks';
import { Studio } from '@/components/Studio';
import { Pricing } from '@/components/Pricing';
import { CTA } from '@/components/CTA';
import { Footer } from '@/components/Footer';
import { AuthModal } from '@/components/AuthModal';
import { LibraryModal } from '@/components/LibraryModal';
import { IbanPaymentModal } from '@/components/IbanPaymentModal';
import { AdminModal } from '@/components/AdminModal';
import { InstallAppBanner } from '@/components/InstallAppBanner';
import { supabase } from '@/lib/supabase';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [credits, setCredits] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [paymentPackage, setPaymentPackage] = useState<{ name: string; price: number; credits: number } | null>(null);

  const refreshCredits = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setCredits(0);
      setIsAdmin(false);
      return;
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('credits, is_admin')
      .eq('id', currentUser.id)
      .maybeSingle();
    if (error) {
      console.error('[ReklamAI] Profil bilgileri alınamadı:', error);
      return;
    }
    setCredits(data?.credits ?? 0);
    setIsAdmin(data?.is_admin === true);
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
      if (active) {
        setUser(currentUser);
        void refreshCredits(currentUser);
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      void refreshCredits(nextUser);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [refreshCredits]);

  const requestPackage = (selected: { name: string; price: number; credits: number }) => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    setPaymentPackage(selected);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        user={user}
        credits={credits}
        isAdmin={isAdmin}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenLibrary={() => setLibraryOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        onOpenPayment={() => requestPackage({ name: 'KOBİ', price: 790, credits: 50 })}
      />
      <main>
        <Hero />
        <HowItWorks />
        <Studio
          user={user}
          credits={credits}
          onCredits={setCredits}
          onOpenAuth={() => setAuthOpen(true)}
        />
        <Pricing onChooseFree={() => setAuthOpen(true)} onSelectPackage={requestPackage} />
        <CTA />
      </main>
      <Footer />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      {user && <LibraryModal open={libraryOpen} user={user} onClose={() => setLibraryOpen(false)} />}
      {user && paymentPackage && <IbanPaymentModal open={Boolean(paymentPackage)} user={user} packageInfo={paymentPackage} onClose={() => setPaymentPackage(null)} />}
      {user && isAdmin && <AdminModal open={adminOpen} onClose={() => setAdminOpen(false)} />}
      <InstallAppBanner />
    </div>
  );
}
