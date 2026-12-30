/** Records a click on a link, if analytics is enabled. */
export async function recordClick(
  request: Request<unknown, IncomingRequestCfProperties>,
  env: Env,
  slug: string,
): Promise<void> {
  // The value is a boolean in wrangler.jsonc but a string in .dev.vars.
  if (String(env.ANALYTICS_ENABLED) !== "true") return;

  const referrer = URL.parse(request.headers.get("Referer") ?? "")?.hostname || null;
  const country = request.cf?.country ?? null;

  const db = env.SHORT_LINKS;
  // Counts are stored so that listing links doesn't read every click.
  await db.batch([
    db
      .prepare("INSERT INTO clicks (slug, referrer, country) VALUES (?, ?, ?)")
      .bind(slug, referrer, country),
    db.prepare("UPDATE links SET clicks = clicks + 1 WHERE slug = ?").bind(slug),
    db
      .prepare(
        `INSERT INTO daily_clicks (slug, day, clicks) VALUES (?, date('now'), 1)
         ON CONFLICT DO UPDATE SET clicks = clicks + 1`,
      )
      .bind(slug),
  ]);
}
