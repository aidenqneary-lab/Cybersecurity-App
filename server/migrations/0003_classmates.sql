-- Students follow classmates. Both tables are only ever read for students of the same class.
CREATE TABLE IF NOT EXISTS class_cards (
  student_id TEXT PRIMARY KEY,                     -- students.id
  card       TEXT NOT NULL                         -- what their profile shows, as JSON (client/src/lib/playerCard.ts)
);

CREATE TABLE IF NOT EXISTS class_follows (
  follower TEXT NOT NULL,                          -- students.id
  followee TEXT NOT NULL,
  at       INTEGER NOT NULL,
  PRIMARY KEY (follower, followee)
);
CREATE INDEX IF NOT EXISTS class_follows_followee ON class_follows (followee);
