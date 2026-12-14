CREATE TABLE IF NOT EXISTS events (
  day TEXT NOT NULL,
  visitor TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('view', 'download', 'patreon')),
  project TEXT NOT NULL,
  version TEXT NOT NULL,
  source TEXT NOT NULL,
  country TEXT NOT NULL,
  CHECK (kind != 'download' OR (version != '' AND project != ''))
);
CREATE INDEX IF NOT EXISTS events_by_day ON events(day);
