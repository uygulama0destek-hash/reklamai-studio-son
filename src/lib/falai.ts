import { fal } from '@fal-ai/client';

const STORAGE_KEY = 'reklamai-fal-key';
const ENDPOINT = 'fal-ai/bria/background/replace';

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

interface FalImage {
  url?: string;
}

interface FalResult {
  images?: FalImage[];
}

export async function generateAdImageWithFal(opts: {
  apiKey: string;
  imageDataUri: string;
  scenePrompt: string;
}): Promise<string> {
  fal.config({
    credentials: opts.apiKey,
    suppressLocalCredentialsWarning: true,
  });
  try {
    const result = await fal.subscribe(ENDPOINT, {
      input: {
        image_url: opts.imageDataUri,
        bg_prompt: opts.scenePrompt,
      } as never,
    });
    const url = (result.data as FalResult | undefined)?.images?.[0]?.url;
    if (!url) throw new Error('Fal.ai görsel döndürmedi');
    return url;
  } catch (err) {
    const details = err as { body?: unknown; message?: string } | null;
    console.error('[ReklamAI] Fal.ai background replacement failed:', details?.body || details?.message || err);
    throw err;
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
