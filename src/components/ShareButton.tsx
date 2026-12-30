import { useState } from 'react';
import { Check, Copy, Share2, X } from 'lucide-react';

const SHARE_URL = 'https://reklamai-studio-son-g56n.vercel.app?v=7';
const INVITE_TEXT = `Ürün fotoğrafından saniyeler içinde stüdyo kalitesinde reklam görseli ve Türkçe metin üret! İlk 3 reklam ücretsiz: ${SHARE_URL}`;
const PLATFORMS = [
  { name: 'WhatsApp', detail: 'Mesaj olarak yapıştırıp paylaş' },
  { name: 'Instagram', detail: 'DM / Hikaye / Biyografi' },
  { name: 'Facebook', detail: 'Gönderi veya mesaj olarak paylaş' },
  { name: 'X (Twitter)', detail: 'Gönderi olarak yapıştırıp paylaş' },
  { name: 'Genel Davet Bağlantısı', detail: 'Her yerde paylaşabileceğin davet metni' },
];
const CONFIRMATION = 'Kopyalandı! (Yapıştırıp Paylaşabilirsin)';

export function ShareButton() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState('');

  const copy = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(key);
    window.setTimeout(() => setCopied((current) => current === key ? '' : current), 3000);
  };

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(true)} aria-expanded={open} className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-50">
        <Share2 className="h-4 w-4" />Paylaş
      </button>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4" onClick={() => setOpen(false)}>
          <section role="dialog" aria-modal="true" aria-labelledby="share-title" onClick={(event) => event.stopPropagation()} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="share-title" className="text-xl font-extrabold text-slate-900">Uygulamayı Paylaş</h2>
                <p className="mt-1 text-sm text-slate-500">Bağlantıyı kopyalayıp istediğin yerde paylaş.</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Kapat" className="rounded-full p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>

            <div className="mb-5 rounded-2xl bg-indigo-50 p-4">
              <label htmlFor="share-url" className="mb-2 block text-sm font-bold text-indigo-950">Davet bağlantısı</label>
              <div className="flex gap-2">
                <input id="share-url" readOnly value={SHARE_URL} onFocus={(event) => event.currentTarget.select()} className="min-w-0 flex-1 rounded-xl border border-indigo-200 bg-white px-3 py-2.5 text-sm text-slate-700" />
                <button type="button" onClick={() => copy('raw', SHARE_URL)} className={`shrink-0 rounded-xl px-3 py-2.5 text-xs font-bold text-white transition ${copied === 'raw' ? 'bg-emerald-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
                  {copied === 'raw' ? 'Kopyalandı!' : 'Sadece Linki Kopyala'}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {PLATFORMS.map((platform, index) => {
                const key = `platform-${index}`;
                return (
                  <div key={platform.name} className="rounded-2xl border border-slate-200 p-3.5 sm:p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900">{platform.name}</h3>
                        <p className="mt-0.5 text-xs text-slate-500">{platform.detail}</p>
                        <p className="mt-2 break-all text-xs text-indigo-700">{SHARE_URL}</p>
                      </div>
                      <button type="button" onClick={() => copy(key, INVITE_TEXT)} className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold text-white transition ${copied === key ? 'bg-emerald-600' : 'bg-slate-900 hover:bg-indigo-700'}`}>
                        {copied === key ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        {copied === key ? CONFIRMATION : 'Linki Kopyala'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
