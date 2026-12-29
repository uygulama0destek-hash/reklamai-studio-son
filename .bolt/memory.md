# Project memory

## Product intent & audience

- ReklamAI: a Turkish ad-creative generator app. Users provide Product Name, Target Audience, Ad Goal, and Concept; the app generates ad images (via Fal.ai) and Turkish ad copy (via Gemini).
- Output copy structure: `{ "headline", "description", "hashtags" }` as JSON.

## Brand personality & voice

- UI copy is Turkish (e.g., "Görseli İndir (PNG)", "Galeriden Seç", "Fotoğraf Çek"). Generated ad copy must be natural, persuasive Turkish tailored to the user's inputs.
- Errors are surfaced in Turkish, inline and specific (invalid key, quota/429, model not found, status code).

## Visual design & UX direction

- Multi-step flow: Step1Product (inputs + upload) → Studio/results (`src/components/Step3Result.tsx`) with PNG download.
- Mobile upload pattern: file input must be `sr-only` (not `hidden`/`display:none` — iOS Safari and some Android WebViews block opening gallery/camera), wrapped in a native label with `htmlFor`; "Fotoğraf Çek" button uses `capture="environment"`. Do not `preventDefault()` on click/touch handlers that trigger the file picker — it blocks mobile browsers.
- Status/alert pattern: small visible alert above the copy cards for generation failures; separate warning already exists for Fal.ai failures.

## Decisions, constraints & rationale

- Download button must be `type="button"` with `preventDefault()`/`stopPropagation()` to avoid accidental form submit / state reset; download via Blob fetch + hidden `<a download="reklamai-reklam.png">`; on CORS failure, open image in a new tab (`window.open(..., "noopener,noreferrer")`) — never `window.location.href` (must not reset the screen).
- Gemini calls use direct `fetch` to `generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent` with the API key as a query param. Keys (`gemini_api_key`, `fal_api_key`) must be read from `localStorage` fresh on every generation click; never hardcode or log them.
- Auto-retry with `gemini-2.0-flash` on 404.
- Gemini prompt requests ONLY raw JSON; strip ```json fences before `JSON.parse()`.
- When Gemini fails while a key is provided, show the exact error reason in a visible Turkish alert — never silently fall back to generic template copy.
- Rich error messages originate in `src/lib/gemini.ts` and are rendered in `Studio.tsx`.
- Do not alter the rest of the UI or the Fal.ai setup when making scoped fixes.

## Open questions & assumptions

- Assumed `gemini-2.5-flash` is the preferred model; fallback list may need updating as models deprecate.
- CORS behavior of the Fal.ai image hosting URL is unverified; the new-tab fallback covers blocked fetches but download quality may vary.
- Mobile upload fix (label + sr-only input + gallery/camera buttons) not yet verified on a physical device.
- No authoritative `.bolt/prompt` present yet; global user instructions may arrive later.