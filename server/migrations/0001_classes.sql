-- Online classes. No student names are ever stored here: only generated agent names.
CREATE TABLE IF NOT EXISTS classes (
  id         TEXT PRIMARY KEY,
  code       TEXT NOT NULL UNIQUE,          -- what students type to join
  key_hash   TEXT NOT NULL UNIQUE,          -- SHA-256 of the teacher's recovery code
  name       TEXT NOT NULL,
  doc        TEXT NOT NULL DEFAULT '{}',    -- tasks and module rules, as JSON
  rev        INTEGER NOT NULL DEFAULT 0,    -- goes up each time doc changes
  open       INTEGER NOT NULL DEFAULT 1,    -- 0 = nobody new can join
  touched_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS students (
  id         TEXT PRIMARY KEY,
  class_id   TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,          -- SHA-256 of the key kept on the student's device
  agent      TEXT NOT NULL,
  approved   INTEGER NOT NULL DEFAULT 0,    -- 0 = waiting for the teacher
  epoch      INTEGER NOT NULL DEFAULT 0,    -- goes up when the teacher resets this student
  snapshot   TEXT,                          -- lessons, scores and practice time, as JSON
  joined_at  INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (class_id, agent)
);
