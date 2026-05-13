# legis-pt-rag-web

Next.js chat frontend for [**legis-pt-rag**](https://github.com/RobertoCCC/legis-pt-rag) — ask the Constitution of the Portuguese Republic in plain Portuguese and get answers grounded in the actual articles.

🌐 **Live demo:** https://legis-pt-rag-web.vercel.app

🔌 **API:** https://legis-pt-rag-8p6s.vercel.app

> ⚠️ Educational tool. Generated answers **do not constitute legal advice**.

## Stack

- **Next.js 16** (App Router, Turbopack, static export)
- **React 19** with `useTransition` for non-blocking submissions
- **Tailwind CSS v4** (zero-config, dark mode via `prefers-color-scheme`)
- **TypeScript** strict mode

The frontend is a single static page — the heavy lifting (retrieval + Gemini generation) happens server-side in the Python API.

## Local setup

Requires **Node 20+**.

```bash
npm install
cp .env.example .env.local
# Optionally override NEXT_PUBLIC_API_BASE_URL to point at a local API
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment

| Var | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `https://legis-pt-rag-8p6s.vercel.app` | Backend API origin |

The variable is `NEXT_PUBLIC_*` because the call is made from the browser. The backend is a public, read-only Q&A API with no auth, so this is intentional.

## Scripts

```bash
npm run dev        # dev server with HMR
npm run build      # production build
npm run start      # serve the production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
```

## Layout

```
src/
├── app/
│   ├── layout.tsx     # root layout + metadata
│   ├── page.tsx       # the chat page (client component)
│   └── globals.css    # tailwind import + font wiring
└── lib/
    └── api.ts         # typed client for /v1/ask
```

## Deploy

Push to `main` → Vercel auto-deploys. No configuration needed; the framework preset handles everything.

## License

MIT — see [LICENSE](LICENSE).
