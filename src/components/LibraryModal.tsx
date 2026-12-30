import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Check, Copy, Download, Image as ImageIcon, Trash2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Generation {
  id: string;
  user_id: string;
  product_name: string;
  concept: string;
  aspect_ratio: string;
  image_url: string;
  headline: string;
  description: string;
  hashtags: string[] | string;
  created_at: string;
}

interface LibraryModalProps {
  open: boolean;
  user: User;
  onClose: () => void;
}

export function LibraryModal({ open, user, onClose }: LibraryModalProps) {
  const [items, setItems] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError(null);
    supabase
      .from('generations')
      .select('id, user_id, product_name, concept, aspect_ratio, image_url, headline, description, hashtags, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) setError(queryError.message);
        else setItems((data ?? []) as Generation[]);
        setLoading(false);
      });
    return () => { active = false; };
  }, [open, user.id]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setError('Metin panoya kopyalanamadı.');
    }
  };

  const downloadPng = async (item: Generation) => {
    setDownloading(item.id);
    try {
      const response = await fetch(item.image_url);
      if (!response.ok) throw new Error('Görsel indirilemedi.');
      const objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `${item.product_name || 'reklam'}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Görsel indirilemedi.');
    } finally {
      setDownloading(null);
    }
  };

  const deleteItem = async (id: string) => {
    const { error: deleteError } = await supabase.from('generations').delete().eq('id', id).eq('user_id', user.id);
    if (deleteError) setError(deleteError.message);
    else setItems((current) => current.filter((item) => item.id !== id));
  };

  const getHashtags = (hashtags: Generation['hashtags']) => Array.isArray(hashtags) ? hashtags.join(' ') : hashtags;

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="library-title">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
          <div>
            <h2 id="library-title" className="text-xl font-bold text-slate-900">Kütüphanem</h2>
            <p className="mt-0.5 text-sm text-slate-500">Geçmiş Reklamlarım</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Kapat"><X className="h-5 w-5" /></button>
        </div>
        <div className="max-h-[calc(90vh-76px)] overflow-y-auto p-5 sm:p-7">
          {error && <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
          {loading ? <p className="py-12 text-center text-sm text-slate-500">Reklamlarınız yükleniyor…</p> : items.length === 0 ? (
            <div className="flex flex-col items-center py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500"><ImageIcon className="h-7 w-7" /></span>
              <p className="mt-4 font-semibold text-slate-800">Henüz kayıtlı reklamınız yok</p>
              <p className="mt-1 text-sm text-slate-500">Oluşturduğunuz reklamlar burada görünecek.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {items.map((item) => {
                const hashtags = getHashtags(item.hashtags);
                return (
                  <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="grid sm:grid-cols-[220px_1fr]">
                      <img src={item.image_url} alt={`${item.product_name} reklam görseli`} className="aspect-[4/3] h-full w-full bg-slate-100 object-cover sm:aspect-auto" />
                      <div className="min-w-0 p-4 sm:p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-bold text-slate-900">{item.product_name}</h3>
                            <span className="mt-1 inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">{item.concept}</span>
                          </div>
                          <div className="flex gap-2">
                            <button type="button" disabled={downloading === item.id} onClick={() => void downloadPng(item)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><Download className="h-3.5 w-3.5" />PNG</button>
                            <button type="button" onClick={() => void deleteItem(item.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" />Sil</button>
                          </div>
                        </div>
                        <div className="mt-4 space-y-3 text-sm">
                          <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Başlık</p><p className="mt-1 font-semibold text-slate-800">{item.headline}</p></div><button type="button" onClick={() => void copyText(`${item.id}-headline`, item.headline)} aria-label="Başlığı kopyala" className="mt-1 shrink-0 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600">{copied === `${item.id}-headline` ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</button></div>
                          <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Açıklama</p><p className="mt-1 whitespace-pre-wrap text-slate-600">{item.description}</p></div><button type="button" onClick={() => void copyText(`${item.id}-description`, item.description)} aria-label="Açıklamayı kopyala" className="mt-1 shrink-0 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600">{copied === `${item.id}-description` ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</button></div>
                          <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Etiketler</p><p className="mt-1 text-indigo-600">{hashtags}</p></div><button type="button" onClick={() => void copyText(`${item.id}-hashtags`, hashtags)} aria-label="Etiketleri kopyala" className="mt-1 shrink-0 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600">{copied === `${item.id}-hashtags` ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</button></div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
