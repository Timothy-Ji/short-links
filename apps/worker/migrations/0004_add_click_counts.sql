-- Lifetime total per link.
ALTER TABLE links ADD COLUMN clicks INTEGER NOT NULL DEFAULT 0;

-- Clicks per link per UTC day.
CREATE TABLE daily_clicks (
  slug TEXT NOT NULL REFERENCES links (slug) ON DELETE CASCADE,
  day TEXT NOT NULL,
  clicks INTEGER NOT NULL,
  PRIMARY KEY (slug, day)
) WITHOUT ROWID;

-- Count the clicks recorded so far.
UPDATE links SET clicks = (SELECT COUNT(*) FROM clicks WHERE clicks.slug = links.slug);
INSERT INTO daily_clicks (slug, day, clicks)
  SELECT slug, date(created_at), COUNT(*) FROM clicks GROUP BY slug, date(created_at);
