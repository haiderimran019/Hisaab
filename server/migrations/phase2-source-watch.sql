-- LOCAL DRAFT. Public document metadata, never customer financial information.
CREATE TABLE IF NOT EXISTS rule_source_snapshots (
 url TEXT PRIMARY KEY, hash TEXT, etag TEXT, last_modified TEXT,
 checked_at TEXT NOT NULL, changed_at TEXT,http_status INTEGER NOT NULL,rule_version TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS rule_source_reviews (
 id INTEGER PRIMARY KEY, url TEXT NOT NULL, previous_hash TEXT NOT NULL,current_hash TEXT NOT NULL,
 detected_at TEXT NOT NULL, source_title TEXT NOT NULL,sections_to_review TEXT NOT NULL,rule_version TEXT NOT NULL,
 reviewed_by TEXT, reviewed_at TEXT,
 UNIQUE(url,current_hash)
);
-- Deliberately no rate/threshold/code columns, triggers or tax-table writes.
-- Rollback: DROP TABLE rule_source_reviews; DROP TABLE rule_source_snapshots;
