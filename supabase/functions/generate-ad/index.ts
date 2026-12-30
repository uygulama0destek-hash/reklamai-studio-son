const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const CONCEPT_PROMPTS: Record<string, string> = {
  'Minimalist Stüdyo': 'Keep the exact product from the image unchanged in identity, label, and shape, place it on a sleek matte architectural studio pedestal, professional commercial studio rim lighting, crisp reflections, soft dramatic shadows, clean neutral luxury backdrop, 85mm product photography, sharp focus, 8k',
  'Lüks Mermer & Gün Işığı': 'Keep the exact product from the image unchanged in identity, label, and shape, place it on a polished white and gold Calacatta marble countertop, warm golden morning sunlight rays casting realistic caustic reflections and soft shadows, luxury editorial commercial ad photography, 8k',
  'Doğal Ahşap & Bitkiler': 'Keep the exact product from the image unchanged in identity, label, and shape, place it on a rich handcrafted walnut wood table with fresh green botanical leaves and soft dappled sunlight, natural organic commercial product photography, crisp detail, 8k',
  'Neon & Modern': 'Keep the exact product from the image unchanged in identity, label, and shape, place it on a sleek dark slate podium with vibrant cyan and violet studio edge lighting, glossy reflections, futuristic commercial campaign photography, 8k',
  'Cafe / Yaşam Alanı': 'Keep the exact product from the image unchanged in identity, label, and shape, place it on a warm artisanal wooden cafe table with subtle rising steam, rich warm amber bokeh lights in the background, glistening reflections, high-end commercial advertisement photography, shot on 85mm f/1.8, 8k',
  minimal: 'Keep the exact product from the image unchanged in identity, label, and shape, place it on a sleek matte architectural studio pedestal, professional commercial studio rim lighting, crisp reflections, soft dramatic shadows, clean neutral luxury backdrop, 85mm product photography, sharp focus, 8k',
  marble: 'Keep the exact product from the image unchanged in identity, label, and shape, place it on a polished white and gold Calacatta marble countertop, warm golden morning sunlight rays casting realistic caustic reflections and soft shadows, luxury editorial commercial ad photography, 8k',
  wood: 'Keep the exact product from the image unchanged in identity, label, and shape, place it on a rich handcrafted walnut wood table with fresh green botanical leaves and soft dappled sunlight, natural organic commercial product photography, crisp detail, 8k',
  neon: 'Keep the exact product from the image unchanged in identity, label, and shape, place it on a sleek dark slate podium with vibrant cyan and violet studio edge lighting, glossy reflections, futuristic commercial campaign photography, 8k',
  cafe: 'Keep the exact product from the image unchanged in identity, label, and shape, place it on a warm artisanal wooden cafe table with subtle rising steam, rich warm amber bokeh lights in the background, glistening reflections, high-end commercial advertisement photography, shot on 85mm f/1.8, 8k',
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function parseCopy(text: string) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
  const parsed = JSON.parse(cleaned);
  if (typeof parsed.headline !== 'string' || typeof parsed.description !== 'string') {
    throw new Error('Gemini yanıtı beklenen metin biçiminde değil.');
  }
  const hashtags = Array.isArray(parsed.hashtags)
    ? parsed.hashtags
    : typeof parsed.hashtags === 'string'
      ? parsed.hashtags.split(/\s+/).filter(Boolean)
      : [];
  return { headline: parsed.headline, description: parsed.description, hashtags };
}

async function generateCopy(input: {
  productName: string;
  targetAudience: string;
  goal: string;
  concept: string;
}) {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) throw new Error('Sunucu GEMINI_API_KEY secret değeri eksik.');
  const geminiPrompt = `Sen Türkiye'nin en iyi dijital pazarlama ve reklam metni yazarısın. Aşağıdaki ürün için yüksek dönüşümlü, akıcı ve dil bilgisi hatasız Türkçe reklam metni üret.\n\nÜrün / Marka Adı: ${input.productName}\nHedef Kitle: ${input.targetAudience}\nReklam Amacı: ${input.goal}\nGörsel Konsept: ${input.concept}\n\nYanıtını SADECE geçerli JSON olarak ver; başına veya sonuna açıklama ya da markdown ekleme: {"headline":"Dikkat çekici kısa reklam başlığı","description":"Hedef kitleye hitap eden 2-3 cümlelik reklam açıklaması","hashtags":"#etiket1 #etiket2 #etiket3 #etiket4 #etiket5 #etiket6"}`;
  let lastError = '';
  for (const model of ['gemini-3-flash-preview', 'gemini-2.5-flash', 'gemini-2.0-flash']) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: geminiPrompt }] }] }),
      });
      if (!response.ok) {
        lastError = `HTTP ${response.status}: ${await response.text()}`;
        continue;
      }
      const data = await response.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      if (!raw) throw new Error('Gemini boş yanıt döndürdü.');
      return parseCopy(raw);
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
  }
  throw new Error(`Gemini hatası: ${lastError || 'Metin üretilemedi.'}`);
}

async function generateImage(input: {
  imageBase64: string;
  concept: string;
  aspectRatio: string;
  customPrompt?: string;
}) {
  const falKey = Deno.env.get('FAL_KEY');
  if (!falKey) throw new Error('Sunucu FAL_KEY secret değeri eksik.');
  const scenePrompt = CONCEPT_PROMPTS[input.concept]
    ?? `Keep the exact product from the image unchanged in identity, label, and shape, place it in a luxury commercial studio setting (${input.concept}), professional lighting, sharp focus, 8k`;
  const customScene = input.customPrompt?.trim();
  const prompt = `${scenePrompt}. Compose a polished ${input.aspectRatio} aspect-ratio advertising image.${customScene ? ` Additional user-requested scene details: ${customScene}. Keep the exact product identity, label, and shape unchanged.` : ''}`;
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
  if (!response.ok) throw new Error(`Fal.ai hatası (${response.status}): ${JSON.stringify(data)}`);
  const imageUrl = data?.images?.[0]?.url || data?.image?.url;
  if (typeof imageUrl !== 'string') throw new Error('Fal.ai görsel URL döndürmedi.');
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
    const [copy, imageUrl] = await Promise.all([generateCopy(input), generateImage(input)]);
    return jsonResponse({ imageUrl, copy });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[generate-ad] Generation failed:', message);
    return jsonResponse({ error: message }, 500);
  }
});
