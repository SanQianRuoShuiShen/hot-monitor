export const CREATE_HOT_SNAPSHOTS = `
CREATE TABLE IF NOT EXISTS hot_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  hot INTEGER,
  raw_hot INTEGER,
  url TEXT,
  pic TEXT,
  category TEXT,
  fetched_at TEXT NOT NULL,
  UNIQUE(platform, topic_id, fetched_at)
);
`;

export const CREATE_AI_ANALYSES = `
CREATE TABLE IF NOT EXISTS ai_analyses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  content TEXT NOT NULL,
  metadata TEXT,
  topics_snapshot TEXT,
  created_at TEXT NOT NULL
);
`;

export const CREATE_TOPIC_TRACKING = `
CREATE TABLE IF NOT EXISTS topic_tracking (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  title TEXT NOT NULL,
  first_seen TEXT NOT NULL,
  last_seen TEXT NOT NULL,
  peak_hot INTEGER DEFAULT 0,
  appearances INTEGER DEFAULT 1,
  UNIQUE(platform, topic_id)
);
`;

export const CREATE_INDEX_SNAPSHOTS = `
CREATE INDEX IF NOT EXISTS idx_snapshots_platform_time
  ON hot_snapshots(platform, fetched_at);
`;

export const CREATE_INDEX_TRACKING = `
CREATE INDEX IF NOT EXISTS idx_tracking_last_seen
  ON topic_tracking(last_seen);
`;

export const ALL_SCHEMAS = [
  CREATE_HOT_SNAPSHOTS,
  CREATE_AI_ANALYSES,
  CREATE_TOPIC_TRACKING,
  CREATE_INDEX_SNAPSHOTS,
  CREATE_INDEX_TRACKING,
];
