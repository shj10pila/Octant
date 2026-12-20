CREATE TABLE IF NOT EXISTS runs (
  id TEXT PRIMARY KEY,
  day TEXT NOT NULL,
  version TEXT NOT NULL,
  game TEXT NOT NULL,
  summary TEXT NOT NULL,
  ab TEXT,
  trials BLOB NOT NULL,
  key_hash TEXT NOT NULL
);
