-- P110 (2026-11-28): Workout on the review, one row per day with anything logged.
CREATE TABLE workout (
  date TEXT PRIMARY KEY,       -- 'YYYY-MM-DD' local
  bodyweight REAL,             -- kg; NULL = not logged
  distance REAL                -- km ran that day; NULL = not logged
);
