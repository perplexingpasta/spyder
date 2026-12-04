-- P116 (2026-12-04): blocks over time Spyder was asleep or off are no longer prefilled. They're work blocks with no
-- answer, marked here so they count as nothing (not work, break or sleep) until answered. Blocks made before this
-- still read "Computer asleep or off"; they're marked too, which changes nothing for them since they're answered.
ALTER TABLE sessions ADD COLUMN asleep INTEGER NOT NULL DEFAULT 0;
UPDATE sessions SET asleep = 1 WHERE name = 'Computer asleep or off';
