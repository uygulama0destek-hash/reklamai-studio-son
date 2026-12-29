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
  const result = await fal.subscribe(ENDPOINT, {
    input: {
      image_url: opts.imageDataUri,
      bg_prompt: `${opts.scenePrompt}, professional commercial product studio photography, crystal-clear reflections, rich warm rim lighting, deep mahogany cafe table, subtle steam and atmospheric bokeh, shot on an 85mm f/1.8 lens, tack-sharp focus, editorial magazine advertising quality, 8k`,
      num_images: 1,
    } as never,
  });
  const replacedImageUrl = (result.data as FalResult | undefined)?.images?.[0]?.url;
  if (!replacedImageUrl) throw new Error('Fal.ai görsel döndürmedi');

  try {
    const enhanced = await fal.subscribe('fal-ai/clarity-upscaler', {
      input: {
        image_url: replacedImageUrl,
        prompt: 'sharp commercial product photography, crystal clear glass, vibrant natural lighting, high detail, 8k',
        resemblance: 0.85,
        creativity: 0.25,
      },
    });
    return (enhanced.data as FalResult | undefined)?.images?.[0]?.url ?? replacedImageUrl;
  } catch (err) {
    console.warn('[ReklamAI] Fal.ai upscaling failed; using replaced image:', err);
    return replacedImageUrl;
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
