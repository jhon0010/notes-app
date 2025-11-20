# Frontend README

## Project setup

- `cd frontend` – enter the SPA folder that already contains the initial Vite + React + TS scaffold.
- `npm install` – pulls React, Vite, TypeScript, and type packages defined in `package.json`.
- `npm run dev` – starts the Vite dev server on http://localhost:5173 (proxy your backend API under `/api`).
- `npm run build` – produces the production bundle plus type-checking via `tsc -b`.
- `npm run preview` – serves the build output locally to verify the optimized bundle.

## Folder structure

```
frontend/
├── package.json              # npm metadata + scripts
├── tsconfig*.json            # TS build targets (app + tooling)
├── vite.config.ts            # Vite + React plugin config
├── index.html                # SPA entry shell
└── src/
    ├── main.tsx              # React bootstrap + root styles
    ├── App.tsx               # Composition root / layout
    ├── styles.css            # Shared styles + layout tokens
    ├── components/           # Reusable UI atoms/molecules (e.g., NoteCard)
    ├── pages/                # Route-level views (placeholder for future routing)
    ├── hooks/                # Custom React hooks (state/query logic)
    ├── services/             # API/side-effect clients (e.g., NoteService)
    └── types/                # Shared domain contracts (Note, Tag, etc.)
```

This gives a scalable base that mirrors typical SPA layering: routing-ready pages, UI primitives in components, cross-cutting logic in hooks, and isolated data access via services.

## Architecture considerations

- `src/App.tsx` acts as the composition root where routing/layout decisions live, keeping feature logic out of the entry bootstrap (`main.tsx`).
- `components/` is home for UI atoms/molecules like `NoteCard` that are stateless and reusable; pages import them to build feature screens without duplicating markup.
- `pages/` (even though empty now) is reserved for route-level screens (e.g., `ActiveNotesPage`, `ArchivedNotesPage`) so navigation growth doesn’t bloat `App.tsx`.
- `hooks/` hosts reusable stateful logic such as `useNotes` (wrapping service calls, caching, pagination) so components stay declarative.
- `services/` isolates IO (REST calls to the backend) enabling easier mocking in tests and enforcing the backend contract (REST endpoints, payloads).
- `types/` gathers domain models shared across layers, giving TypeScript a single source of truth for Note, Tag, etc., which keeps services, hooks, and UI synchronized as requirements evolve.

Next steps: wire the backend `/api/notes` endpoints to the `NoteService`, add routing for Phase 2 filters, and create the repo-wide README/run script once the backend is scaffolded.
