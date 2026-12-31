# short-links

A small link shortener for one person, running on Cloudflare Workers. You choose the slugs, manage links at `/admin`, and see how often each one is opened. The short links are public; the admin page is protected by Cloudflare Access.

The link with the slug `index` is where your root address goes.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/admin-dark.png">
  <img alt="The admin page, with a form for creating a link above a table of links and their click counts" src="docs/admin-light.png">
</picture>

## Development

- `apps/worker`: Cloudflare Worker (API, and serves the built frontend)
- `apps/web`: React + TypeScript frontend (Vite)

```bash
npm install
npm run dev        # web on http://localhost:5173/admin, worker on http://localhost:8787
npm run typecheck
```

Links are stored in D1. `npm run dev` applies new files in `apps/worker/migrations` to the local database.

In dev, Vite proxies `/admin/api/*` to the Worker, so open short links on port 8787. In production, one Worker serves both.

## Going live

You need a Cloudflare account with a domain on it.

1. Log in, create the database, and deploy:

   ```bash
   npx wrangler login
   npx wrangler d1 create short-links   # ignore the config it suggests
   npm run deploy
   ```

2. In the Cloudflare dashboard, go to **Zero Trust > Access controls > Applications** and create a self-hosted application. Add your hostname with the path `admin`, and a policy that allows only your email. This covers the page and its API.

3. In **Workers & Pages > short-links > Settings > Domains & Routes**, add the same hostname as a **Custom Domain**.

4. Check that the API is protected. This should redirect to a `cloudflareaccess.com` login page:

   ```bash
   curl -i https://<your-hostname>/admin/api/links
   ```

   If it prints `{"links":...}` instead, anyone can edit your links. Remove the custom domain and fix step 2.

## Updating

Run `npm run deploy`. It applies any new database migrations first.

## Settings

Set these under `vars` in `apps/worker/wrangler.jsonc`, then deploy:

- `ANALYTICS_ENABLED`: count clicks, and store the time, referring site and country of each one.
- `AUDIT_LOG_ENABLED`: record each link you create or delete.

## API

The admin page only uses this API, so you can replace it with your own.

| Request | Body | Response |
| --- | --- | --- |
| `GET /admin/api/links` | | `200` `{ "links": [{ "slug", "url", "note", "createdAt", "clicks", "clicksLast30Days" }] }` |
| `POST /admin/api/links` | `{ "slug", "url", "note" }` (`note` is optional) | `201` `{ "shortUrl" }` |
| `DELETE /admin/api/links/:slug` | | `204` |

Errors look like `{ "error": { "code": "slug_taken", "message": "Slug is already taken" } }`.

## License

[MIT](LICENSE)
