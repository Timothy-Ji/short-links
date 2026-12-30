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

export type Link = { slug: string; url: string; createdAt: string };

/** Returns all links, ordered by slug. */
export async function listLinks(db: D1Database): Promise<Link[]> {
  const { results } = await db
    .prepare("SELECT slug, url, created_at AS createdAt FROM links ORDER BY slug")
    .all<Link>();
  return results;
}

/** Deletes the link. Returns false if there was none. */
export async function deleteLink(db: D1Database, slug: string): Promise<boolean> {
  const { meta } = await db.prepare("DELETE FROM links WHERE slug = ?").bind(slug).run();
  return meta.changes === 1;
}
