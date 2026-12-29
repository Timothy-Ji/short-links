# short-links

- `apps/worker`: Cloudflare Worker (API, and serves the built frontend)
- `apps/web`: React + TypeScript frontend (Vite)

```bash
npm install
npm run dev        # web on http://localhost:5173/admin, worker on http://localhost:8787
npm run typecheck
npm run deploy     # needs `npx wrangler login` first
```

In dev, Vite proxies `/admin/api/*` to the Worker. In production, one Worker serves both.
