import { useEffect, useState } from 'react';
import { LockKeyhole, Mail, X } from 'lucide-react';
import { LegalModal, type LegalDocument } from '@/components/LegalModal';
import { supabase } from '@/lib/supabase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [processingConsent, setProcessingConsent] = useState(false);
  const [legalDocument, setLegalDocument] = useState<LegalDocument | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mode === 'signup' && (!termsAccepted || !processingConsent)) {
      setError('Kayıt olmak için Kullanım Koşulları ve KVKK metnini kabul etmeli, görsellerin işlenmesi için açık rıza vermelisiniz.');
      return;
    }
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error: authError } = await supabase.auth.signUp({ email, password });
        if (authError) throw authError;
        if (!data.session) {
          setNotice('Kayıt başarılı. E-posta adresinize gönderilen doğrulama bağlantısını kullanın.');
          return;
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İşlem tamamlanamadı. Lütfen tekrar deneyin.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm animate-fade-in"
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="w-full max-w-md rounded-3xl border border-white/60 bg-white p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <LockKeyhole className="h-5 w-5" />
            </span>
            <h2 id="auth-modal-title" className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              {mode === 'login' ? 'Giriş Yap' : 'Ücretsiz Kayıt Ol'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">Reklam stüdyonuza devam etmek için hesabınızı kullanın.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-sm font-semibold text-slate-700">E-posta</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="ornek@email.com"
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>
          </div>
          <div>
            <label htmlFor="auth-password" className="mb-1.5 block text-sm font-semibold text-slate-700">Şifre</label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="En az 6 karakter"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
          </div>

          {mode === 'signup' && (
            <div className="space-y-3 rounded-xl bg-slate-50 p-3.5">
              <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-slate-700">
                <input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-indigo-600" />
                <span>
                  <button type="button" onClick={() => setLegalDocument('terms')} className="font-semibold text-indigo-600 underline underline-offset-2">Kullanım Koşulları</button>
                  {' ve '}
                  <button type="button" onClick={() => setLegalDocument('kvkk')} className="font-semibold text-indigo-600 underline underline-offset-2">KVKK Aydınlatma Metni</button>
                  {'’ni okudum, kabul ediyorum.'}
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-slate-700">
                <input type="checkbox" checked={processingConsent} onChange={(event) => setProcessingConsent(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-indigo-600" />
                <span>Görsellerimin yapay zeka ile işlenmesi ve kütüphanemde saklanması için bulut sunuculara aktarılmasına açık rıza veriyorum.</span>
              </label>
            </div>
          )}
          {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{error}</p>}
          {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-700">{notice}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? 'Lütfen bekleyin…' : mode === 'login' ? 'Giriş Yap' : 'Ücretsiz Kayıt Ol'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          {mode === 'login' ? 'Hesabınız yok mu?' : 'Zaten hesabınız var mı?'}{' '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setTermsAccepted(false);
              setProcessingConsent(false);
              setError(null);
              setNotice(null);
            }}
            className="font-semibold text-indigo-600 hover:text-indigo-700"
          >
            {mode === 'login' ? 'Kayıt olun' : 'Giriş yapın'}
          </button>
        </p>
      </div>
    </div>
    <LegalModal open={legalDocument !== null} document={legalDocument ?? 'kvkk'} onClose={() => setLegalDocument(null)} />
    </>
  );
}
