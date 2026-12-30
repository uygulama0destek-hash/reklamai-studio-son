import { useCallback, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Sparkles, Info, X } from 'lucide-react';
import { StepIndicator } from '@/components/StepIndicator';
import { Step1Product, type ProductDetails } from '@/components/Step1Product';
import { Step2Concept, type Step2Selection } from '@/components/Step2Concept';
import { Generating } from '@/components/Generating';
import { Step3Result } from '@/components/Step3Result';
import { SectionHeading } from '@/components/ui';
import { conceptLabel, formatLabelOf } from '@/lib/copyGenerator';
import { supabase } from '@/lib/supabase';
import type { AdResult } from '@/types';

interface StudioProps {
  user: User | null;
  credits: number;
  onCredits: (v: number) => void;
  onOpenAuth: () => void;
}

type Phase = 'form' | 'generating' | 'result';
interface GenerateAdResponse {
  imageUrl: string;
  copy: { headline: string; description: string; hashtags: string[] };
}

const aspectRatios: Record<Step2Selection['format'], string> = {
  post: '1:1',
  story: '9:16',
  banner: '16:9',
};

export function Studio({ user, credits, onCredits, onOpenAuth }: StudioProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phase, setPhase] = useState<Phase>('form');
  const [image, setImage] = useState<string | null>(null);
  const [details, setDetails] = useState<ProductDetails>({ name: '', audience: '', goal: 'satis' });
  const [selection, setSelection] = useState<Step2Selection>({ concept: 'minimal', format: 'post' });
  const [customPrompt, setCustomPrompt] = useState('');
  const [result, setResult] = useState<AdResult | null>(null);
  const [creditHint, setCreditHint] = useState<string | null>(null);
  const [genError, setGenError] = useState<string | null>(null);

  const startGenerating = useCallback(() => {
    if (!user) {
      onOpenAuth();
      return;
    }
    if (credits <= 0) {
      setCreditHint('Krediniz kalmadı. Reklam üretmeye devam etmek için lütfen paketinizi yükseltin.');
      window.setTimeout(() => setCreditHint(null), 5000);
      return;
    }
    setGenError(null);
    setResult(null);
    setPhase('generating');
    setStep(3);
  }, [credits, onOpenAuth, user]);

  const finishGenerating = useCallback(async () => {
    if (!image || !user) return;
    try {
      const { data, error } = await supabase.functions.invoke<GenerateAdResponse>('generate-ad', {
        body: {
          imageBase64: image,
          productName: details.name,
          targetAudience: details.audience,
          goal: details.goal,
          concept: selection.concept,
          aspectRatio: aspectRatios[selection.format],
          customPrompt,
        },
      });
      if (error) throw error;
      if (!data?.imageUrl || !data.copy) throw new Error('Edge Function geçerli bir reklam sonucu döndürmedi.');

      const { error: creditError } = await supabase
        .from('profiles')
        .update({ credits: credits - 1 })
        .eq('id', user.id);
      if (creditError) throw new Error(`Kredi bakiyesi güncellenemedi: ${creditError.message}`);
      onCredits(credits - 1);

      const { error: saveError } = await supabase.from('generations').insert({
        user_id: user.id,
        product_name: details.name.trim() || 'Ürününüz',
        concept: conceptLabel(selection.concept),
        aspect_ratio: aspectRatios[selection.format],
        image_url: data.imageUrl,
        headline: data.copy.headline,
        description: data.copy.description,
        hashtags: data.copy.hashtags,
      });
      if (saveError) {
        console.error('[ReklamAI] Reklam kütüphaneye kaydedilemedi:', saveError);
        setGenError('Reklamınız oluşturuldu ancak kütüphaneye kaydedilemedi.');
      }

      setResult({
        ...data.copy,
        imageUrl: data.imageUrl,
        productName: details.name.trim() || 'Ürününüz',
        goal: details.goal,
        conceptLabel: conceptLabel(selection.concept),
        formatLabel: formatLabelOf(selection.format),
      });
      setPhase('result');
    } catch (err) {
      console.error('[ReklamAI] Reklam üretimi başarısız:', err);
      const message = err instanceof Error ? err.message : 'Bilinmeyen bir hata oluştu.';
      setGenError(`Reklam üretilemedi: ${message}`);
      setPhase('form');
      setStep(2);
    }
  }, [credits, customPrompt, details, image, onCredits, selection, user]);

  const resetAll = () => {
    setImage(null);
    setDetails({ name: '', audience: '', goal: 'satis' });
    setSelection({ concept: 'minimal', format: 'post' });
    setCustomPrompt('');
    setResult(null);
    setGenError(null);
    setCreditHint(null);
    setStep(1);
    setPhase('form');
  };

  return (
    <section id="studio" className="bg-slate-50 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="AI Reklam Stüdyosu"
          title="Reklamınızı 3 Adımda Oluşturun"
          subtitle="Ürün fotoğrafını yükleyin, konsepti seçin — gerisini yapay zeka halleder."
        />

        {genError && (
          <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 animate-fade-in">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <p className="flex-1">{genError}</p>
            <button type="button" onClick={() => setGenError(null)} className="rounded-md p-0.5 text-rose-500 hover:bg-rose-100" aria-label="Uyarıyı kapat"><X className="h-4 w-4" /></button>
          </div>
        )}

        <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_60px_-24px_rgb(15_23_42/0.18)] sm:p-10">
          {phase === 'form' && (
            <>
              <StepIndicator current={step} />
              <div className="mt-10">
                {step === 1 && <Step1Product image={image} onImage={setImage} details={details} onDetails={setDetails} onNext={() => setStep(2)} />}
                {step === 2 && <Step2Concept selection={selection} customPrompt={customPrompt} onCustomPrompt={setCustomPrompt} onSelect={setSelection} onBack={() => setStep(1)} onGenerate={startGenerating} canGenerate={image !== null} hint={creditHint ?? undefined} />}
              </div>
            </>
          )}
          {phase === 'generating' && <Generating onDone={finishGenerating} />}
          {phase === 'result' && result && (
            <>
              <StepIndicator current={3} />
              <div className="mt-10">
                <Step3Result result={result} onRegenerate={startGenerating} onNewAd={resetAll} />
              </div>
            </>
          )}
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
          Her reklam üretimi 1 kredi kullanır. Kalan krediniz: {credits}
        </p>
      </div>
    </section>
  );
}
