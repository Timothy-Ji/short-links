CREATE TABLE clicks (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL REFERENCES links (slug) ON DELETE CASCADE,
  referrer TEXT,
  country TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX clicks_slug ON clicks (slug);
