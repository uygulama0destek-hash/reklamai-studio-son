import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';

const SHARE_URL = 'https://reklamai-studio-son-g56n.vercel.app?v=5';
const SHARE_TITLE = 'ReklamAI Studio — Yapay Zeka Reklam Stüdyosu';
const SHARE_TEXT = 'Ürün fotoğrafından saniyeler içinde stüdyo kalitesinde reklam görseli ve Türkçe metin üret! İlk 3 reklam ücretsiz:';

export function ShareButton() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(SHARE_URL);
  const encodedText = encodeURIComponent(`${SHARE_TEXT} ${SHARE_URL}`);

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

  const options = [
    { label: 'WhatsApp ile Paylaş', href: `https://wa.me/?text=${encodedText}` },
    { label: 'Facebook ile Paylaş', href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
    { label: 'X ile Paylaş', href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodedUrl}` },
  ];

  return (
    <div className="relative">
      <button type="button" onClick={share} aria-expanded={open} className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-50">
        <Share2 className="h-4 w-4" />Paylaş
      </button>
      {open && (
        <div className="absolute right-0 top-full z-[60] mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
          {options.map((option) => (
            <a key={option.label} href={option.href} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700">{option.label}</a>
          ))}
          <button type="button" onClick={copyLink} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? 'Bağlantı Kopyalandı!' : 'Bağlantıyı Kopyala (Instagram Bio / DM)'}
          </button>
        </div>
      )}
    </div>
  );
}
