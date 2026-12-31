CREATE TABLE IF NOT EXISTS staff_sessions (
 token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS staff_login_limits (
 bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, reset_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS staff_ledger (
 id TEXT PRIMARY KEY, day TEXT NOT NULL, customer TEXT NOT NULL,
 category TEXT NOT NULL, description TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('revenue','expense')),
 cents INTEGER NOT NULL CHECK(cents != 0 AND abs(cents)<=100000000000),
 reference TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_ledger_day ON staff_ledger(day);
