/** Stores the URL and note under the slug. Returns false if the slug is already taken. */
export async function createLink(db: D1Database, slug: string, url: string, note: string): Promise<boolean> {
  const { meta } = await db
    .prepare("INSERT INTO links (slug, url, note) VALUES (?, ?, ?) ON CONFLICT DO NOTHING")
    .bind(slug, url, note)
    .run();
  return meta.changes === 1;
}

/** Returns the URL stored under the slug, or null if there is none. */
export function getLink(db: D1Database, slug: string): Promise<string | null> {
  return db.prepare("SELECT url FROM links WHERE slug = ?").bind(slug).first<string>("url");
}

export type Link = {
  slug: string;
  url: string;
  note: string;
  createdAt: string;
  clicks: number;
  clicksLast30Days: number;
};

/** Returns all links with their click counts, ordered by slug. */
export async function listLinks(db: D1Database): Promise<Link[]> {
  const { results } = await db
    .prepare(
      `SELECT slug, url, note, created_at AS createdAt, clicks,
              (SELECT COALESCE(SUM(daily_clicks.clicks), 0) FROM daily_clicks
               WHERE daily_clicks.slug = links.slug AND day > date('now', '-30 days')) AS clicksLast30Days
       FROM links ORDER BY slug`,
    )
    .all<Link>();
  return results;
}

/** Deletes the link and returns its URL, or null if there was none. */
export function deleteLink(db: D1Database, slug: string): Promise<string | null> {
  return db.prepare("DELETE FROM links WHERE slug = ? RETURNING url").bind(slug).first<string>("url");
}
