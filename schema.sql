-- Second Hand marketplace schema (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS items (
  id           TEXT PRIMARY KEY,
  title        TEXT NOT NULL,
  description  TEXT NOT NULL,
  price        REAL NOT NULL,
  category     TEXT NOT NULL DEFAULT 'other',
  phone        TEXT NOT NULL,
  image_keys   TEXT NOT NULL DEFAULT '[]', -- JSON array of R2 object keys
  secret       TEXT NOT NULL,              -- lets the seller manage the listing later
  sold         INTEGER NOT NULL DEFAULT 0, -- 0 = available, 1 = sold
  created_at   INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_items_created  ON items (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_items_category ON items (category);
CREATE INDEX IF NOT EXISTS idx_items_sold     ON items (sold);
