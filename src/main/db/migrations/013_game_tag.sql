-- P114 (2026-12-04): the Game tag. Like Gym and Food it's a break (kind 'break') named here, and counts as break
-- time. SQLite can't change a CHECK in place, so the column is rebuilt as in 009 (no rows are deleted, so
-- segments' ON DELETE CASCADE never fires).
ALTER TABLE sessions ADD COLUMN tag_new TEXT CHECK (tag_new IN ('gym', 'food', 'game', 'sleep'));
UPDATE sessions SET tag_new = tag;
ALTER TABLE sessions DROP COLUMN tag;
ALTER TABLE sessions RENAME COLUMN tag_new TO tag;
