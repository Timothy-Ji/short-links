/** Stores the URL under the slug. Returns false if the slug is already taken. */
export async function createLink(db: D1Database, slug: string, url: string): Promise<boolean> {
  const { meta } = await db
    .prepare("INSERT INTO links (slug, url) VALUES (?, ?) ON CONFLICT DO NOTHING")
    .bind(slug, url)
    .run();
  return meta.changes === 1;
}

/** Returns the URL stored under the slug, or null if there is none. */
export function getLink(db: D1Database, slug: string): Promise<string | null> {
  return db.prepare("SELECT url FROM links WHERE slug = ?").bind(slug).first<string>("url");
}
