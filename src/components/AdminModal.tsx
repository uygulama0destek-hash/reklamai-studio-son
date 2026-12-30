import { useEffect, useState } from 'react';
import { Check, Save, Settings2, Users, Wallet, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
}

type AdminTab = 'payments' | 'members' | 'bank';

interface PaymentRequest {
  id: string;
  user_id: string;
  package_name: string;
  credits: number;
  amount: number;
  sender_name: string;
  status: string;
  created_at: string;
}

interface ProfileRow {
  id: string;
  email: string | null;
  credits: number;
  is_admin: boolean;
}

interface AppSettings {
  bank_name: string;
  account_holder: string;
  iban: string;
  announcement: string;
}

const TABS: { id: AdminTab; label: string; icon: typeof Wallet }[] = [
  { id: 'payments', label: 'Ödeme Bildirimleri', icon: Wallet },
  { id: 'members', label: 'Üyeler & Krediler', icon: Users },
  { id: 'bank', label: 'Banka & IBAN Ayarları', icon: Settings2 },
];

export function AdminModal({ open, onClose }: AdminModalProps) {
  const [tab, setTab] = useState<AdminTab>('payments');
  const [payments, setPayments] = useState<PaymentRequest[]>([]);
  const [members, setMembers] = useState<ProfileRow[]>([]);
  const [creditDrafts, setCreditDrafts] = useState<Record<string, string>>({});
  const [settings, setSettings] = useState<AppSettings>({ bank_name: '', account_holder: '', iban: '', announcement: '' });
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      const [paymentResult, memberResult, settingsResult] = await Promise.all([
        supabase.from('payment_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('profiles').select('id, email, credits, is_admin').order('created_at', { ascending: false }),
        supabase.from('app_settings').select('bank_name, account_holder, iban, announcement').eq('id', 1).single(),
      ]);
      if (!active) return;
      const errors = [paymentResult.error, memberResult.error, settingsResult.error].filter(Boolean);
      if (errors.length) setError(errors.map((item) => item?.message).join(' · '));
      if (paymentResult.data) setPayments(paymentResult.data as PaymentRequest[]);
      if (memberResult.data) {
        const rows = memberResult.data as ProfileRow[];
        setMembers(rows);
        setCreditDrafts(Object.fromEntries(rows.map((row) => [row.id, String(row.credits)])));
      }
      if (settingsResult.data) setSettings(settingsResult.data as AppSettings);
      setLoading(false);
    };
    void load();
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

  const updatePaymentStatus = async (payment: PaymentRequest, status: 'approved' | 'rejected') => {
    setBusyId(payment.id);
    setError(null);
    setNotice(null);
    try {
      if (status === 'approved') {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('credits')
          .eq('id', payment.user_id)
          .single();
        if (profileError) throw profileError;
        const { error: creditError } = await supabase
          .from('profiles')
          .update({ credits: profile.credits + payment.credits })
          .eq('id', payment.user_id);
        if (creditError) throw creditError;
      }
      const { error: statusError } = await supabase
        .from('payment_requests')
        .update({ status })
        .eq('id', payment.id)
        .eq('status', 'pending');
      if (statusError) throw statusError;
      setPayments((current) => current.map((row) => row.id === payment.id ? { ...row, status } : row));
      setNotice(status === 'approved' ? 'Ödeme onaylandı ve krediler eklendi.' : 'Ödeme bildirimi reddedildi.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İşlem tamamlanamadı.');
    } finally {
      setBusyId(null);
    }
  };

  const saveCredits = async (member: ProfileRow) => {
    const credits = Number(creditDrafts[member.id]);
    if (!Number.isInteger(credits) || credits < 0) {
      setError('Kredi değeri sıfır veya daha büyük bir tam sayı olmalıdır.');
      return;
    }
    setBusyId(member.id);
    setError(null);
    setNotice(null);
    const { error: updateError } = await supabase.from('profiles').update({ credits }).eq('id', member.id);
    if (updateError) setError(updateError.message);
    else {
      setMembers((current) => current.map((row) => row.id === member.id ? { ...row, credits } : row));
      setNotice(`${member.email ?? 'Üye'} için kredi bakiyesi güncellendi.`);
    }
    setBusyId(null);
  };

  const saveSettings = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingSettings(true);
    setError(null);
    setNotice(null);
    const { error: updateError } = await supabase.from('app_settings').update(settings).eq('id', 1);
    if (updateError) setError(updateError.message);
    else setNotice('Banka ve duyuru ayarları kaydedildi.');
    setSavingSettings(false);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="admin-title">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
          <div><h2 id="admin-title" className="text-xl font-bold text-slate-900">Yönetici Paneli</h2><p className="mt-0.5 text-sm text-slate-500">Ödemeleri, üyeleri ve uygulama ayarlarını yönetin.</p></div>
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Kapat"><X className="h-5 w-5" /></button>
        </div>
        <div className="border-b border-slate-100 px-4 sm:px-7">
          <div className="flex gap-1 overflow-x-auto py-2">
            {TABS.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => { setTab(id); setError(null); setNotice(null); }} className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${tab === id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}><Icon className="h-4 w-4" />{label}</button>)}
          </div>
        </div>
        <div className="max-h-[calc(90vh-145px)] overflow-y-auto p-5 sm:p-7">
          {error && <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
          {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}
          {loading ? <p className="py-12 text-center text-sm text-slate-500">Yönetim verileri yükleniyor…</p> : tab === 'payments' ? (
            payments.length ? <div className="space-y-3">{payments.map((payment) => <div key={payment.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold text-slate-900">{payment.package_name} · {payment.credits} kredi · ₺{Number(payment.amount).toLocaleString('tr-TR')}</p><p className="mt-1 text-sm text-slate-600">Gönderen: {payment.sender_name} · Üye: {payment.user_id}</p><p className="mt-1 text-xs text-slate-400">{new Date(payment.created_at).toLocaleString('tr-TR')} · Durum: {payment.status}</p></div>{payment.status === 'pending' && <div className="flex gap-2"><button type="button" disabled={busyId === payment.id} onClick={() => void updatePaymentStatus(payment, 'approved')} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50">Onayla (+Kredi)</button><button type="button" disabled={busyId === payment.id} onClick={() => void updatePaymentStatus(payment, 'rejected')} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50">Reddet</button></div>}</div>)}</div> : <p className="py-10 text-center text-sm text-slate-500">Henüz ödeme bildirimi yok.</p>
          ) : tab === 'members' ? (
            <div className="overflow-x-auto rounded-2xl border border-slate-200"><table className="w-full min-w-[580px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">E-posta</th><th className="px-4 py-3">Yetki</th><th className="px-4 py-3">Krediler</th><th className="px-4 py-3">İşlem</th></tr></thead><tbody className="divide-y divide-slate-100">{members.map((member) => <tr key={member.id}><td className="px-4 py-3 font-medium text-slate-800">{member.email ?? member.id}</td><td className="px-4 py-3">{member.is_admin ? 'Yönetici' : 'Üye'}</td><td className="px-4 py-3"><input type="number" min="0" step="1" value={creditDrafts[member.id] ?? ''} onChange={(event) => setCreditDrafts((current) => ({ ...current, [member.id]: event.target.value }))} className="w-28 rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-indigo-500" aria-label={`${member.email ?? 'Üye'} kredi miktarı`} /></td><td className="px-4 py-3"><button type="button" disabled={busyId === member.id} onClick={() => void saveCredits(member)} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"><Save className="h-3.5 w-3.5" />Kaydet</button></td></tr>)}</tbody></table></div>
          ) : (
            <form onSubmit={saveSettings} className="max-w-2xl space-y-4">
              <div><label htmlFor="admin-bank-name" className="mb-1.5 block text-sm font-semibold text-slate-700">Banka Adı</label><input id="admin-bank-name" value={settings.bank_name} onChange={(event) => setSettings((current) => ({ ...current, bank_name: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" /></div>
              <div><label htmlFor="admin-account-holder" className="mb-1.5 block text-sm font-semibold text-slate-700">Hesap Sahibi</label><input id="admin-account-holder" value={settings.account_holder} onChange={(event) => setSettings((current) => ({ ...current, account_holder: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" /></div>
              <div><label htmlFor="admin-iban" className="mb-1.5 block text-sm font-semibold text-slate-700">IBAN</label><input id="admin-iban" value={settings.iban} onChange={(event) => setSettings((current) => ({ ...current, iban: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 font-mono text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" /></div>
              <div><label htmlFor="admin-announcement" className="mb-1.5 block text-sm font-semibold text-slate-700">Duyuru</label><textarea id="admin-announcement" rows={3} value={settings.announcement} onChange={(event) => setSettings((current) => ({ ...current, announcement: event.target.value }))} className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" /></div>
              <button type="submit" disabled={savingSettings} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 disabled:opacity-50"><Check className="h-4 w-4" />{savingSettings ? 'Kaydediliyor…' : 'Ayarları Kaydet'}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
