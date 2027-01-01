-- Friends: players whose grown-up turned it on. Generated agent names only, and never anyone in a class.
CREATE TABLE IF NOT EXISTS players (
  id         TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,                 -- SHA-256 of the key kept on the player's device
  agent      TEXT NOT NULL UNIQUE COLLATE NOCASE,
  card       TEXT NOT NULL,                        -- what their profile shows, as JSON (client/src/lib/playerCard.ts)
  seen_at    INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS follows (
  follower TEXT NOT NULL,                          -- players.id
  followee TEXT NOT NULL,
  at       INTEGER NOT NULL,
  PRIMARY KEY (follower, followee)
);
CREATE INDEX IF NOT EXISTS follows_followee ON follows (followee);
