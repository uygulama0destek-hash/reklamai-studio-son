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
import { supabase } from '@/lib/supabase';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [credits, setCredits] = useState(0);
  const [authOpen, setAuthOpen] = useState(false);

  const refreshCredits = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setCredits(0);
      return;
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', currentUser.id)
      .single();
    if (error) {
      console.error('[ReklamAI] Profil kredileri alınamadı:', error);
      return;
    }
    setCredits(data.credits);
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

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        user={user}
        credits={credits}
        onOpenAuth={() => setAuthOpen(true)}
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
        <Pricing onChooseFree={() => setAuthOpen(true)} />
        <CTA />
      </main>
      <Footer />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
