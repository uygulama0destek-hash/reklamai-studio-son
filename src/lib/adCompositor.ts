import type { PlatformFormat } from '@/types';
import { FORMAT_DIMENSIONS } from './scenes';

const BACKDROPS: Record<string, string[]> = {
  minimal: ['#f5f1e9', '#e8e1d5'],
  marble: ['#f8f5ed', '#e8dfce'],
  wood: ['#8f6844', '#4a3322'],
  neon: ['#10172b', '#29345b'],
  cafe: ['#6f4e37', '#2f2118'],
};

export interface ComposeAdOptions {
  uploadedImage: string;
  concept: string;
  format: PlatformFormat;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Görsel yüklenemedi'));
    img.src = src;
  });
}

export async function composeProductAdImage(opts: ComposeAdOptions): Promise<string> {
  const { width, height } = FORMAT_DIMENSIONS[opts.format];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas desteklenmiyor');

  const [top, bottom] = BACKDROPS[opts.concept] ?? BACKDROPS.minimal;
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const product = await loadImage(opts.uploadedImage);
  const scale = Math.min((width * 0.68) / product.width, (height * 0.68) / product.height);
  const productWidth = product.width * scale;
  const productHeight = product.height * scale;
  ctx.save();
  ctx.shadowColor = 'rgba(20,14,8,0.28)';
  ctx.shadowBlur = Math.min(width, height) * 0.035;
  ctx.shadowOffsetY = Math.min(width, height) * 0.012;
  ctx.drawImage(product, (width - productWidth) / 2, (height - productHeight) / 2, productWidth, productHeight);
  ctx.restore();
  return canvas.toDataURL('image/png');
}
