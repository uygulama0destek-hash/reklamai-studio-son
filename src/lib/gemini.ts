import type { AdGoal, PlatformFormat } from '@/types';

const STORAGE_KEY = 'reklamai-gemini-key';
const API_BASE = 'https://generativelanguage.googleapis.com';
const MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];

export function getStoredApiKey(): string {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored && stored.trim()) return stored.trim();
  return (import.meta.env.VITE_GEMINI_API_KEY ?? '').trim();
}

export function saveApiKey(key: string): void {
  const trimmed = key.trim();
  if (trimmed) {
    localStorage.setItem(STORAGE_KEY, trimmed);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function hasApiKey(): boolean {
  return getStoredApiKey().length > 0;
}

const GOAL_INSTRUCTIONS: Record<AdGoal, string> = {
  satis: 'Satışa odaklan, acil eylem çağrısı kullan.',
  bilinirlik: 'Marka bilinirliğine odaklan, merak uyandırıcı ve paylaşılabilir bir dil kullan.',
  indirim: 'İndirim/kaçırma hissini öne çıkar, acele ettir.',
};

const FORMAT_INSTRUCTIONS: Record<PlatformFormat, string> = {
  post: 'Instagram akış gönderisi için (kısa-orta uzunluk).',
  story: 'Instagram Story/Reels için (çok kısa ve vurucu).',
  banner: 'Web banner için (tek cümlelik kısa mesaj).',
};

interface GeminiPart {
  text?: string;
}

interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
  error?: { message?: string; status?: string };
}

export interface GeneratedCopy {
  headline: string;
  description: string;
  hashtags: string[];
}

function parseCopy(json: string): GeneratedCopy {
  const cleaned = json
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed: unknown = JSON.parse(cleaned);
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Beklenmeyen yanıt biçimi');
  }
  const obj = parsed as Record<string, unknown>;
  const headline = typeof obj.headline === 'string' ? obj.headline.trim() : '';
  const description = typeof obj.description === 'string' ? obj.description.trim() : '';
  const hashtags = Array.isArray(obj.hashtags)
    ? obj.hashtags.filter((h): h is string => typeof h === 'string' && h.trim().length > 0)
    : [];
  if (!headline || !description || hashtags.length === 0) {
    throw new Error('Eksik reklam metni alanları');
  }
  return {
    headline,
    description,
    hashtags: hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)),
  };
}

function friendlyStatus(status: number): string {
  switch (status) {
    case 400:
      return 'istek geçersiz (API anahtarı hatalı olabilir)';
    case 401:
    case 403:
      return 'API anahtarı geçersiz veya yetkisiz';
    case 404:
      return 'model bulunamadı';
    case 429:
      return 'kota/istek limiti doldu (429)';
    default:
      return `durum kodu ${status}`;
  }
}

export async function generateAdCopyWithGemini(opts: {
  apiKey: string;
  productName: string;
  audience: string;
  goal: AdGoal;
  format: PlatformFormat;
  conceptLabel: string;
}): Promise<GeneratedCopy> {
  const prompt = [
    'Sen deneyimli bir Türk pazarlama metin yazarısın.',
    `Ürün: ${opts.productName}`,
    opts.audience ? `Hedef kitle: ${opts.audience}` : '',
    `Reklam amacı: ${GOAL_INSTRUCTIONS[opts.goal]}`,
    `Platform: ${FORMAT_INSTRUCTIONS[opts.format]}`,
    `Görsel konsepti: ${opts.conceptLabel}`,
    'Şunları üret: 1) Dikkat çekici kısa bir başlık, 2) Instagram/Facebook için satış odaklı açıklama metni (2-4 cümle, emojiler olabilir), 3) 5-8 adet hashtag.',
    'SADECE şu biçimde ham JSON döndür, başka hiçbir metin veya markdown ekleme: {"headline": "...", "description": "...", "hashtags": ["...", "..."]}',
  ]
    .filter(Boolean)
    .join('\n');

  const body = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
  });

  let res: Response | null = null;
  let lastError: Error | null = null;

  // A 404 on the model usually means the key lacks v1beta access; retry on v1.
  const versions = ['v1beta', 'v1'];

  outer: for (const version of versions) {
    for (const model of MODELS) {
      const attempt = await fetch(
        `${API_BASE}/${version}/models/${model}:generateContent?key=${encodeURIComponent(opts.apiKey.trim())}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
        },
      );
      if (attempt.ok) {
        res = attempt;
        break outer;
      }
      lastError = new Error(`Gemini isteği başarısız: ${friendlyStatus(attempt.status)}`);
      if (attempt.status !== 404) break outer;
    }
  }

  if (!res) throw lastError ?? new Error('Gemini isteği başarısız');

  const data: GeminiResponse = await res.json();
  if (data.error) {
    throw new Error(data.error.message ?? 'Gemini hatası');
  }
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('');
  if (!text) throw new Error('Gemini boş yanıt döndürdü');
  return parseCopy(text);
}
