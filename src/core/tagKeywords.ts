// P114: tag keywords. An answer that is exactly one of a tag's words (ignoring case and surrounding spaces) sets
// that tag when it's saved; any other answer leaves the block's tag as it was. Work has no words.
// P115: a word ending in * matches every answer that begins with it ("dev*": "dev", "developing", "developed X").
// An exact word wins over a * word; among * words the longest wins.
import type { Tag } from './types';

export type KeywordTag = Exclude<Tag, 'work'>;
export const KEYWORD_TAGS: KeywordTag[] = ['break', 'food', 'gym', 'sleep', 'game'];
export type TagKeywords = Record<KeywordTag, string[]>;

export const DEFAULT_TAG_KEYWORDS: TagKeywords = {
  break: ['suf', 'dsm', 'walk', 'break', 'brush teeth', 'pooptime', 'riddhi', 'call', 'went for a walk', 'dev*'],
  food: ['dinner', 'breakfast', 'lunch', 'eating', 'dinner walk'],
  gym: ['gym'],
  sleep: ['asleep', 'sleep', 'sleeping', 'took a nap', 'naptime'],
  game: ['game', 'gaming'],
};

/** How a word or an answer is compared: trimmed, inner spaces collapsed, lower case. */
export const keywordKey = (s: string): string => s.trim().replace(/\s+/g, ' ').toLowerCase();

/** The tag an answer's keyword sets, or null when the answer isn't a keyword. */
export function keywordTag(answer: string | null | undefined, keywords: TagKeywords): KeywordTag | null {
  if (!answer) return null;
  const k = keywordKey(answer);
  if (!k) return null;
  for (const tag of KEYWORD_TAGS) if (keywords[tag]?.some((w) => keywordKey(w) === k)) return tag;
  let best: { tag: KeywordTag; len: number } | null = null;
  for (const tag of KEYWORD_TAGS) {
    for (const w of keywords[tag] ?? []) {
      const p = prefixOf(w);
      if (p && k.startsWith(p) && p.length > (best?.len ?? 0)) best = { tag, len: p.length };
    }
  }
  return best?.tag ?? null;
}

/** P115: the beginning a `*` word matches ("dev*" → "dev"), or null for a plain word. */
export function prefixOf(word: string): string | null {
  const k = keywordKey(word);
  return k.endsWith('*') ? k.replace(/\*+$/, '').trimEnd() || null : null;
}

/** The tag whose list has this very word (same key, `*` included), or null. Used to keep a word on one tag. */
export function wordOwner(word: string, keywords: TagKeywords): KeywordTag | null {
  const k = keywordKey(word);
  return KEYWORD_TAGS.find((t) => keywords[t]?.some((w) => keywordKey(w) === k)) ?? null;
}

/**
 * A valid keyword list from untrusted input, or null if it isn't one: every tag gets a list of non-empty words,
 * trimmed; a word already on an earlier list (or twice on one) is dropped, so a word belongs to one tag at most.
 */
export function cleanTagKeywords(v: unknown): TagKeywords | null {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null;
  const seen = new Set<string>();
  const out = {} as TagKeywords;
  for (const tag of KEYWORD_TAGS) {
    const list = (v as Record<string, unknown>)[tag];
    out[tag] = [];
    if (!Array.isArray(list)) continue;
    for (const w of list) {
      if (typeof w !== 'string') continue;
      const k = keywordKey(w);
      // A bare "*" would match every answer.
      if (!k || seen.has(k) || (k.endsWith('*') && !prefixOf(k))) continue;
      seen.add(k);
      out[tag].push(w.trim().replace(/\s+/g, ' '));
    }
  }
  return out;
}
