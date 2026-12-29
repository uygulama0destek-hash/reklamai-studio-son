import { fal } from '@fal-ai/client';

const STORAGE_KEY = 'reklamai-fal-key';
const ENDPOINT = 'fal-ai/flux-pro/kontext';

const COMMERCIAL_PROMPTS: Record<string, string> = {
  minimal: 'Keep the exact product from the image unchanged in identity and shape, place it on a sleek matte architectural studio pedestal, professional commercial studio rim lighting, crisp reflections, soft dramatic shadows, clean neutral luxury backdrop, 85mm product photography, sharp focus, 8k',
  marble: 'Keep the exact product from the image unchanged in identity and shape, place it on a polished white and gold Calacatta marble countertop, warm golden morning sunlight rays casting realistic caustic reflections and soft shadows, luxury editorial commercial ad photography, 8k',
  wood: 'Keep the exact product from the image unchanged in identity and shape, place it on a rich handcrafted walnut wood table with fresh green botanical leaves and soft dappled sunlight, natural organic commercial product photography, crisp detail, 8k',
  neon: 'Keep the exact product from the image unchanged in identity and shape, place it on a sleek dark slate podium with vibrant cyan and violet studio edge lighting, glossy reflections, futuristic commercial campaign photography, 8k',
  cafe: 'Keep the exact product from the image unchanged in identity and shape, place it on a warm artisanal wooden cafe table with subtle rising steam, rich warm amber bokeh lights in the background, glistening glass reflections, high-end commercial beverage advertisement photography, shot on 85mm f/1.8, 8k',
};

export function getFalKey(): string {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored && stored.trim()) return stored.trim();
  return (import.meta.env.VITE_FAL_KEY ?? '').trim();
}

export function saveFalKey(key: string): void {
  const trimmed = key.trim();
  if (trimmed) {
    localStorage.setItem(STORAGE_KEY, trimmed);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function hasFalKey(): boolean {
  return getFalKey().length > 0;
}

interface FalResult {
  images?: { url?: string }[];
}

export async function generateAdImageWithFal(opts: {
  apiKey: string;
  imageDataUri: string;
  concept: string;
}): Promise<string> {
  fal.config({
    credentials: opts.apiKey,
    suppressLocalCredentialsWarning: true,
  });
  const fullCommercialPrompt = COMMERCIAL_PROMPTS[opts.concept] ?? COMMERCIAL_PROMPTS.minimal;
  try {
    const result = await fal.subscribe(ENDPOINT, {
      input: {
        prompt: fullCommercialPrompt,
        image_url: opts.imageDataUri,
        guidance_scale: 3.5,
        num_images: 1,
        output_format: 'png',
      },
    });
    const url = (result.data as FalResult | undefined)?.images?.[0]?.url;
    if (!url) throw new Error('Fal.ai bir görsel URL’si döndürmedi.');
    return url;
  } catch (err) {
    const details = err as { body?: unknown; message?: string } | null;
    const error = details?.body || details?.message || err;
    console.error('[ReklamAI] Fal.ai Flux Pro Kontext hatası:', error);
    const message = typeof error === 'string' ? error : JSON.stringify(error);
    throw new Error(`Fal.ai görsel üretimi başarısız: ${message || 'Bilinmeyen servis hatası'}`);
  }
}

export async function downloadImageAsPng(url: string, filename: string): Promise<void> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('İndirme başarısız');
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}
