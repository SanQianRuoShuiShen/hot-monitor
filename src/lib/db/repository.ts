import { getDB } from './index';
import type { HotTopic, HotResponse } from '@/types';

export function saveSnapshot(platform: string, topics: HotTopic[]): void {
  const db = getDB();
  const now = new Date().toISOString();
  const dateHour = now.slice(0, 13); // YYYY-MM-DDTHH

  const stmt = db.prepare(`
    INSERT OR IGNORE INTO hot_snapshots
      (platform, topic_id, title, description, hot, raw_hot, url, pic, category, fetched_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const trackingStmt = db.prepare(`
    INSERT INTO topic_tracking (platform, topic_id, title, first_seen, last_seen, peak_hot, appearances)
    VALUES (?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(platform, topic_id) DO UPDATE SET
      last_seen = excluded.last_seen,
      peak_hot = MAX(peak_hot, excluded.peak_hot),
      appearances = appearances + 1
  `);

  const tx = db.transaction((items: HotTopic[]) => {
    for (const t of items) {
      stmt.run(platform, t.id, t.title, t.desc || null, t.hot, t.rawHot || null, t.url, t.pic || null, t.category || null, dateHour);
      trackingStmt.run(platform, t.id, t.title, now, now, t.hot);
    }
  });

  tx(topics);
}

export function saveAllSnapshots(responses: HotResponse[]): void {
  for (const resp of responses) {
    if (resp.data.length > 0) {
      saveSnapshot(resp.platform, resp.data);
    }
  }
}

export interface SnapshotRow {
  platform: string;
  topic_id: string;
  title: string;
  description: string | null;
  hot: number;
  raw_hot: number | null;
  url: string;
  pic: string | null;
  category: string | null;
  fetched_at: string;
}

export function getSnapshotsByDate(date: string, platform?: string): SnapshotRow[] {
  const db = getDB();
  const datePrefix = date.slice(0, 10); // YYYY-MM-DD
  if (platform) {
    return db.prepare(`
      SELECT * FROM hot_snapshots
      WHERE fetched_at LIKE ? AND platform = ?
      ORDER BY hot DESC
    `).all(`${datePrefix}%`, platform) as SnapshotRow[];
  }
  return db.prepare(`
    SELECT * FROM hot_snapshots
    WHERE fetched_at LIKE ?
    ORDER BY hot DESC
  `).all(`${datePrefix}%`) as SnapshotRow[];
}

export function getLatestSnapshots(platform?: string): SnapshotRow[] {
  const db = getDB();
  const latestHour = platform
    ? (db.prepare(`SELECT MAX(fetched_at) as max_time FROM hot_snapshots WHERE platform = ?`).get(platform) as { max_time: string } | undefined)
    : (db.prepare(`SELECT MAX(fetched_at) as max_time FROM hot_snapshots`).get() as { max_time: string } | undefined);

  if (!latestHour?.max_time) return [];

  if (platform) {
    return db.prepare(`
      SELECT * FROM hot_snapshots
      WHERE fetched_at = ? AND platform = ?
      ORDER BY hot DESC
    `).all(latestHour.max_time, platform) as SnapshotRow[];
  }

  return db.prepare(`
    SELECT * FROM hot_snapshots
    WHERE fetched_at = ?
    ORDER BY hot DESC
  `).all(latestHour.max_time) as SnapshotRow[];
}

export interface TrendPoint {
  fetched_at: string;
  hot: number;
}

export function getTopicTrend(platform: string, topicId: string, hours: number): TrendPoint[] {
  const db = getDB();
  const since = new Date(Date.now() - hours * 3600 * 1000).toISOString().slice(0, 13);
  return db.prepare(`
    SELECT fetched_at, hot FROM hot_snapshots
    WHERE platform = ? AND topic_id = ? AND fetched_at >= ?
    ORDER BY fetched_at ASC
  `).all(platform, topicId, since) as TrendPoint[];
}

export function getEmergingTopics(): Array<{
  platform: string;
  topic_id: string;
  title: string;
  first_seen: string;
  peak_hot: number;
}> {
  const db = getDB();
  const oneHourAgo = new Date(Date.now() - 3600 * 1000).toISOString();
  return db.prepare(`
    SELECT platform, topic_id, title, first_seen, peak_hot
    FROM topic_tracking
    WHERE first_seen >= ?
    ORDER BY peak_hot DESC
    LIMIT 20
  `).all(oneHourAgo) as any[];
}

export function saveAnalysis(type: string, content: string, metadata: object, topicsSnapshot?: string): void {
  const db = getDB();
  db.prepare(`
    INSERT INTO ai_analyses (type, content, metadata, topics_snapshot, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(type, content, JSON.stringify(metadata), topicsSnapshot || null, new Date().toISOString());
}

export function getLatestAnalysis(type: string): { content: string; metadata: string; created_at: string } | null {
  const db = getDB();
  return (db.prepare(`
    SELECT content, metadata, created_at FROM ai_analyses
    WHERE type = ?
    ORDER BY created_at DESC
    LIMIT 1
  `).get(type) as any) || null;
}
