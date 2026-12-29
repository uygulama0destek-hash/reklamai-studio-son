# Project Guidance

## Tech stack
- React 18 with TypeScript; write application code as typed functional components and hooks.
- Vite is the development server and production bundler; use its existing configuration and scripts.
- React DOM mounts the app from `src/main.tsx`; keep application routes and top-level composition in `src/App.tsx`.
- Tailwind CSS 3 provides styling utilities, with global styles and Tailwind directives in `src/index.css`.
- The app uses path aliases such as `@/components/...`; follow the aliases already configured in the project.
- Lucide React supplies UI icons.
- Google Generative AI, Fal AI, and Hugging Face packages support the app's AI generation integrations.
- Supabase JS is available for Supabase client access; do not assume a server-side layer exists.

## Library and code rules
- Use React and TypeScript for UI and app logic. Prefer functional components and hooks; avoid adding another UI framework or state-management library without a clear requirement.
- Use Tailwind CSS for layout, spacing, typography, colors, and responsive styling. Put truly global styles in `src/index.css`; do not introduce a second styling system.
- Use the existing components in `src/components/` for page sections and reusable UI. Keep `src/App.tsx` as the place for route definitions and top-level page composition; place pages in `src/pages/` when adding routes.
- Use Lucide React for icons instead of emoji or a separate icon package.
- Use the existing AI provider libraries through the corresponding modules in `src/lib/` (`gemini.ts`, `falai.ts`, and `huggingface.ts`). Keep provider-specific requests and transformations out of presentation components.
- Use `@supabase/supabase-js` only for features that explicitly need Supabase. Never put service-role keys or other secrets in browser code; client-side Vite variables are public.
- Keep shared domain types in `src/types.ts` and focused application utilities in `src/lib/`. Avoid introducing dependencies when the existing stack can handle the task.
- Preserve the project's existing component conventions and use the installed UI primitives where available; do not edit generated or third-party UI primitive files unless explicitly requested.
