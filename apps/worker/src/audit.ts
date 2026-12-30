/** Records a change to a link, if the audit log is enabled. */
export async function recordAudit(
  env: Env,
  action: "created" | "deleted",
  slug: string,
  url: string,
): Promise<void> {
  // The value is a boolean in wrangler.jsonc but a string in .dev.vars.
  if (String(env.AUDIT_LOG_ENABLED) !== "true") return;

  await env.SHORT_LINKS.prepare("INSERT INTO audit_log (action, slug, url) VALUES (?, ?, ?)")
    .bind(action, slug, url)
    .run();
}
