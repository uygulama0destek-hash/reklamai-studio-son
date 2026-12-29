# Project memory

## Product intent & audience

- ReklamAI: a Turkish ad-creative generator app. Users provide Product Name, Target Audience, Ad Goal, and Concept; the app generates ad images (via Fal.ai) and Turkish ad copy (via Gemini).
- Output copy structure: `{ "headline", "description", "hashtags" }` as JSON.

## Brand personality & voice

- UI copy is Turkish (e.g., "Görseli İndir (PNG)"). Generated ad copy must be natural, persuasive Turkish tailored to the user's inputs.

## Visual design & UX direction

- Multi-step flow with a results step (`src/components/Step3Result.tsx`) offering a PNG download of the generated image.

## Decisions, constraints & rationale

- Download button must be `type="button"` with `preventDefault()`/`stopPropagation()` to avoid accidental form submit / state reset; download via Blob fetch + hidden `<a download="reklamai-reklam.png">`; on CORS failure, open image in a new tab (`window.open(..., "noopener,noreferrer")`) — never `window.location.href` (must not reset the screen).
- Gemini calls use direct `fetch` to `generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent` with the API key as a query param (key stored/managed via existing secure setup; never hardcode or log it). Auto-retry with `gemini-2.0-flash` on 404.
- Gemini prompt requests ONLY raw JSON; strip ```json fences before `JSON.parse()`.
- Do not alter the rest of the UI or the Fal.ai setup when making scoped fixes.

## Open questions & assumptions

- Assumed `gemini-2.5-flash` is the preferred model; fallback list may need updating as models deprecate.
- CORS behavior of the Fal.ai image hosting URL is unverified; the new-tab fallback covers blocked fetches but download quality may vary.
- No authoritative `.bolt/prompt` present yet; global user instructions may arrive later.