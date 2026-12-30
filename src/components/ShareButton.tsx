import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';

const SHARE_URL = 'https://reklamai-studio-son-g56n.vercel.app?v=3';
const SHARE_TITLE = 'ReklamAI Studio — Yapay Zeka Reklam Stüdyosu';
const SHARE_TEXT = 'Ürün fotoğrafından saniyeler içinde stüdyo kalitesinde reklam görseli ve Türkçe metin üret! İlk 3 reklam ücretsiz:';

export function ShareButton() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    if (navigator.share && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      try {
        await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: SHARE_URL });
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') throw error;
      }
      return;
    }
    setOpen((value) => !value);
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(SHARE_URL);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${SHARE_URL}`)}`;

  return (
    <div className="relative">
      <button type="button" onClick={share} aria-expanded={open} className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-50">
        <Share2 className="h-4 w-4" />Paylaş
      </button>
      {open && (
        <div className="absolute right-0 top-full z-[60] mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
          <a href={whatsappUrl} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700">WhatsApp ile Paylaş</a>
          <button type="button" onClick={copyLink} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? 'Bağlantı Kopyalandı!' : 'Bağlantıyı Kopyala'}
          </button>
        </div>
      )}
    </div>
  );
}
