import { GoogleGenerativeAI } from 'npm:@google/generative-ai@0.24.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const conceptPrompts: Record<string, string> = {
  minimal: 'Keep the exact product identity and shape. Place it on a sleek matte architectural pedestal with professional studio rim lighting, crisp reflections, soft dramatic shadows, and a clean neutral luxury backdrop. 85mm product photography, sharp focus, 8k.',
  marble: 'Keep the exact product identity and shape. Place it on polished white and gold Calacatta marble with warm golden morning sun rays, realistic caustic reflections and soft shadows. Luxury editorial commercial ad photography, 8k.',
  wood: 'Keep the exact product identity and shape. Place it on a rich handcrafted walnut table with fresh green botanical leaves and soft dappled sunlight. Natural organic commercial product photography, crisp detail, 8k.',
  neon: 'Keep the exact product identity and shape. Place it on a sleek dark slate podium with vibrant cyan and violet studio edge lighting and glossy reflections. Futuristic commercial campaign photography, 8k.',
  cafe: 'Keep the exact product identity and shape. Place it on a warm artisanal wooden cafe table with subtle rising steam, rich amber bokeh lights, and glistening glass reflections. High-end commercial beverage advertising, shot on 85mm f/1.8, 8k.',
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function parseCopy(text: string) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
  const copy = JSON.parse(cleaned);
  if (typeof copy.headline !== 'string' || typeof copy.description !== 'string' || !Array.isArray(copy.hashtags)) {
    throw new Error('Gemini yanıtı beklenen metin biçiminde değil.');
  }
  return { headline: copy.headline, description: copy.description, hashtags: copy.hashtags };
}

async function generateCopy(input: {
  productName: string;
  targetAudience: string;
  goal: string;
  concept: string;
}) {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) throw new Error('GEMINI_API_KEY secret tanımlı değil.');
  const client = new GoogleGenerativeAI(apiKey);
  const prompt = `Türkçe, etkili ve doğal bir sosyal medya reklam metni üret. Yanıt yalnızca geçerli JSON olsun: {"headline":"...","description":"...","hashtags":["#..."]}. Ürün: ${input.productName}. Hedef kitle: ${input.targetAudience}. Amaç: ${input.goal}. Görsel konsept: ${input.concept}.`;
  let lastError: unknown;
  for (const modelName of ['gemini-2.5-flash', 'gemini-2.0-flash']) {
    try {
      const model = client.getGenerativeModel({ model: modelName, generationConfig: { responseMimeType: 'application/json' } });
      const result = await model.generateContent(prompt);
      return parseCopy(result.response.text());
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Gemini reklam metni üretilemedi.');
}

async function generateImage(input: {
  imageBase64: string;
  concept: string;
  aspectRatio: string;
}) {
  const falKey = Deno.env.get('FAL_KEY');
  if (!falKey) throw new Error('FAL_KEY secret tanımlı değil.');
  const prompt = `${conceptPrompts[input.concept] ?? conceptPrompts.minimal} Compose a polished ${input.aspectRatio} aspect-ratio advertising image.`;
  const response = await fetch('https://fal.run/fal-ai/flux-pro/kontext', {
    method: 'POST',
    headers: {
      Authorization: `Key ${falKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      image_url: input.imageBase64,
      guidance_scale: 3.5,
      num_images: 1,
      output_format: 'png',
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(`Fal.ai hata (${response.status}): ${JSON.stringify(data)}`);
  const imageUrl = data?.images?.[0]?.url;
  if (typeof imageUrl !== 'string') throw new Error('Fal.ai görsel URL’si döndürmedi.');
  return imageUrl;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { status: 200, headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Yalnızca POST desteklenir.' }, 405);

  try {
    const input = await request.json();
    const required = ['imageBase64', 'productName', 'targetAudience', 'goal', 'concept', 'aspectRatio'];
    if (required.some((key) => typeof input?.[key] !== 'string' || !input[key].trim())) {
      return jsonResponse({ error: 'Reklam üretimi için gerekli alanlar eksik.' }, 400);
    }
    const [copy, imageUrl] = await Promise.all([
      generateCopy(input),
      generateImage(input),
    ]);
    return jsonResponse({ imageUrl, copy });
  } catch (error) {
    console.error('[generate-ad] Generation failed:', error);
    return jsonResponse({ error: error instanceof Error ? error.message : 'Reklam üretimi başarısız.' }, 500);
  }
});
