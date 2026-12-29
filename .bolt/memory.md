# Project memory

## Product intent & audience

- ReklamAI: a Turkish ad-creative generator app. Users provide Product Name, Target Audience, Ad Goal, and Concept; the app generates ad images (via Fal.ai) and Turkish ad copy (via Gemini).
- Output copy structure: `{ "headline", "description", "hashtags" }` as JSON.

## Brand personality & voice

- UI copy is Turkish (e.g., "Görseli İndir (PNG)", "Galeriden Seç", "Fotoğraf Çek"). Generated ad copy must be natural, persuasive Turkish tailored to the user's inputs.
- Errors are surfaced in Turkish, inline and specific (invalid key, quota/429, model not found, status code).

## Visual design & UX direction

- Multi-step flow: Step1Product (inputs + upload) → Studio/results (`src/components/Step3Result.tsx`) with PNG download.
- Mobile upload pattern (implemented): file input must be `sr-only` (not `hidden`/`display:none` — iOS Safari and some Android WebViews block opening gallery/camera), wrapped in a native label with `htmlFor`; separate "Galeriden Seç" and "Fotoğraf Çek" buttons, the latter using `capture="environment"`. Do not `preventDefault()` on click/touch handlers that trigger the file picker.
- Error alert pattern: prominent amber/red Turkish alert box rendered directly above the "Yapay Zeka Reklam Metinleri" section in Studio, showing `"Gemini API Hatası: " + exactMessage`, with a close button; demo copy text is shown beneath so the screen is never blank.

## Decisions, constraints & rationale

- Download button must be `type="button"` with `preventDefault()`/`stopPropagation()` to avoid accidental form submit / state reset; download via Blob fetch + hidden `<a download="reklamai-reklam.png">`; on CORS failure, open image in a new tab (`window.open(..., "noopener,noreferrer")`) — never `window.location.href` (must not reset the screen).
- Copy flow guarantee: when a Gemini key is present, ALL THREE fields (headline, description, hashtags) come 100% from `generateAdCopyWithGemini`; template copy from `mockData.ts` is used ONLY when Gemini throws. Never overwrite Gemini's description/hashtags with template strings.
- Gemini storage key: modal (`ApiSettingsModal.tsx`) and helper (`src/lib/copyGenerator.ts` / `gemini.ts`) must use the exact same localStorage key for the Gemini key — verified consistent. Keys are read fresh from `localStorage` on every generation click; never hardcode or log them.
- Gemini calls use direct `fetch` to `generativelanguage.googleapis.com` with the API key as a query param on `v1beta`. Model fallback list (current): `gemini-3-flash-preview` → `gemini-3.1-pro-preview` → `gemini-2.5-flash` (replaced the older 2.5→2.0→1.5 v1beta/v1 chain after persistent 404s).
- Error extraction: on `!response.ok`, read the exact Google error message from `await response.json()` (`data?.error?.message || HTTP ${status}`) and throw an error containing that exact message plus the model name — replaces the old friendly-status helper.
- Gemini prompt requests ONLY raw JSON; strip ```json fences before `JSON.parse()`.
- Never silently hide Gemini errors: when a key is present and Gemini fails, show the exact error reason in the visible Turkish alert above the copy section rather than falling back silently to template copy.
- Do not alter the rest of the UI or the Fal.ai setup when making scoped fixes.

## Open questions & assumptions

- Prior persistent 404s hypothesized a key without Gemini API access or wrong API version; the updated 2026 model list plus exact-error surfacing should reveal the true reason (invalid key, quota, or model access) on next failure — unconfirmed.
- CORS behavior of the Fal.ai image hosting URL is unverified; the new-tab fallback covers blocked fetches but download quality may vary.
- Mobile upload fix (label + sr-only input + gallery/camera buttons) implemented but not yet verified on a physical device.
- No authoritative `.bolt/prompt` present yet; global user instructions may arrive later.