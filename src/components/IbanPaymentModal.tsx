import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Check, Copy, CreditCard, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface IbanPaymentModalProps {
  open: boolean;
  user: User;
  packageInfo: { name: string; credits: number; price: number };
  onClose: () => void;
}

interface BankSettings {
  bank_name: string;
  account_holder: string;
  iban: string;
}

const PAYMENT_PACKAGES = [
  { name: 'KOBİ', price: 790, credits: 50 },
  { name: 'Kurumsal', price: 2490, credits: 200 },
];

export function IbanPaymentModal({ open, user, packageInfo, onClose }: IbanPaymentModalProps) {
  const [selectedPackage, setSelectedPackage] = useState(packageInfo);
  const [settings, setSettings] = useState<BankSettings | null>(null);
  const [senderName, setSenderName] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (open) setSelectedPackage(packageInfo);
  }, [open, packageInfo]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError(null);
    setNotice(null);
    supabase
      .from('app_settings')
      .select('bank_name, account_holder, iban')
      .eq('id', 1)
      .single()
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) setError(queryError.message);
        else setSettings(data as BankSettings);
        setLoading(false);
      });
    return () => { active = false; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setError('Bilgi panoya kopyalanamadı.');
    }
  };

  const submitPayment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);
    const { error: insertError } = await supabase.from('payment_requests').insert({
      user_id: user.id,
      package_name: selectedPackage.name,
      credits: selectedPackage.credits,
      amount: selectedPackage.price,
      sender_name: senderName.trim(),
      status: 'pending',
    });
    setSubmitting(false);
    if (insertError) setError(insertError.message);
    else {
      setNotice('Ödeme bildiriminiz alındı. Onaylandığında kredileriniz hesabınıza eklenecek.');
      setSenderName('');
    }
  };

  const copyField = (key: string, value: string) => (
    <button type="button" onClick={() => void copyValue(key, value)} className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600" aria-label="Kopyala">
      {copied === key ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="iban-title">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><CreditCard className="h-5 w-5" /></span>
            <div>
              <h2 id="iban-title" className="text-xl font-bold text-slate-900">Banka Havalesi / EFT</h2>
              <p className="mt-0.5 text-sm text-slate-500">{selectedPackage.name} paketi · {selectedPackage.credits} kredi</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100" aria-label="Kapat"><X className="h-5 w-5" /></button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5">
          {PAYMENT_PACKAGES.map((item) => {
            const active = item.name === selectedPackage.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => { setSelectedPackage(item); setNotice(null); setError(null); }}
                className={`rounded-xl px-3 py-3 text-left transition ${active ? 'bg-white shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <span className={`block text-sm font-bold ${active ? 'text-indigo-700' : 'text-slate-700'}`}>{item.name}</span>
                <span className="mt-0.5 block text-xs">₺{item.price.toLocaleString('tr-TR')} · {item.credits} Kredi</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl bg-indigo-50 px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-500">Ödenecek Tutar</p>
          <p className="mt-1 text-3xl font-extrabold text-indigo-900">₺{selectedPackage.price.toLocaleString('tr-TR')}</p>
        </div>

        {loading ? <p className="py-8 text-center text-sm text-slate-500">Banka bilgileri yükleniyor…</p> : settings && (
          <div className="mt-5 space-y-2 rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-medium text-slate-400">Banka</p><p className="mt-0.5 font-semibold text-slate-800">{settings.bank_name}</p></div>{copyField('bank', settings.bank_name)}</div>
            <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-medium text-slate-400">Hesap Sahibi</p><p className="mt-0.5 font-semibold text-slate-800">{settings.account_holder}</p></div>{copyField('holder', settings.account_holder)}</div>
            <div className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-xs font-medium text-slate-400">IBAN</p><p className="mt-0.5 break-all font-mono text-sm font-semibold text-slate-800">{settings.iban}</p></div>{copyField('iban', settings.iban)}</div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2"><div><p className="text-xs font-medium text-slate-400">Açıklama / Transfer Notu</p><p className="mt-0.5 font-semibold text-slate-800">{user.email}</p></div>{copyField('email', user.email ?? '')}</div>
          </div>
        )}

        <form onSubmit={submitPayment} className="mt-5 space-y-4">
          <div>
            <label htmlFor="payment-sender-name" className="mb-1.5 block text-sm font-semibold text-slate-700">Gönderen Ad Soyad</label>
            <input id="payment-sender-name" required value={senderName} onChange={(event) => setSenderName(event.target.value)} placeholder="Havale yapan kişinin adı soyadı" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" />
          </div>
          {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">{error}</p>}
          {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-700">{notice}</p>}
          <button type="submit" disabled={submitting || loading || !settings} className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50">
            {submitting ? 'Gönderiliyor…' : 'Havale / EFT Yaptım, Bildirim Gönder'}
          </button>
        </form>
      </div>
    </div>
  );
}
