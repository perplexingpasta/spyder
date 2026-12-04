-- P115 (2026-12-04): "dev*" joins the Break keywords, so answers beginning with "dev" are breaks. An install that
-- already saved its keyword lists gets it added at the end of Break, unless some tag already has it.
UPDATE settings SET value = json_insert(value, '$.break[#]', 'dev*')
  WHERE key = 'tagKeywords' AND json_valid(value)
    AND NOT EXISTS (SELECT 1 FROM json_tree(settings.value) WHERE type = 'text' AND lower(trim(atom)) = 'dev*');
