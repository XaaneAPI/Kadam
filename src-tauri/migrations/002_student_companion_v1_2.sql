CREATE TABLE IF NOT EXISTS curriculum_packs (
  id TEXT PRIMARY KEY,
  programme TEXT NOT NULL,
  regulation TEXT NOT NULL,
  version TEXT NOT NULL,
  source_url TEXT NOT NULL,
  source_date TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (
    verification_status IN (
      'officially verified',
      'institution verified',
      'community contributed',
      'student created',
      'generic roadmap',
      'deprecated'
    )
  ),
  checksum TEXT NOT NULL,
  last_reviewed_date TEXT NOT NULL,
  json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS attendance_records (
  subject_id TEXT PRIMARY KEY,
  attended INTEGER NOT NULL CHECK (attended >= 0),
  total INTEGER NOT NULL CHECK (total >= 0),
  target_percentage REAL NOT NULL DEFAULT 75 CHECK (
    target_percentage >= 0 AND target_percentage <= 100
  )
);

CREATE TABLE IF NOT EXISTS course_marks (
  subject_id TEXT PRIMARY KEY,
  internal_marks REAL NOT NULL DEFAULT 0,
  semester_marks REAL NOT NULL DEFAULT 0,
  maximum_marks REAL NOT NULL DEFAULT 100 CHECK (maximum_marks > 0),
  credits REAL NOT NULL DEFAULT 0 CHECK (credits >= 0)
);

CREATE TABLE IF NOT EXISTS calendar_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  event_type TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  all_day INTEGER NOT NULL DEFAULT 0,
  recurrence_rule TEXT,
  reminder_minutes INTEGER,
  completed INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS ai_usage_records (
  id TEXT PRIMARY KEY,
  entitlement TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  usage_units INTEGER NOT NULL CHECK (usage_units >= 0),
  created_at TEXT NOT NULL,
  succeeded INTEGER NOT NULL,
  incognito INTEGER NOT NULL,
  CHECK (incognito IN (0, 1))
);

CREATE TABLE IF NOT EXISTS administrative_audit_records (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  metadata_json TEXT NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_events_starts_at ON calendar_events(starts_at);
CREATE INDEX IF NOT EXISTS idx_usage_created_at ON ai_usage_records(created_at);
