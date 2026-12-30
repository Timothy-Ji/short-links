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

  await env.SHORT_LINKS.prepare("INSERT INTO clicks (slug, referrer, country) VALUES (?, ?, ?)")
    .bind(slug, referrer, country)
    .run();
}
