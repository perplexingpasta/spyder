import { describe, expect, it } from 'vitest';
import { cleanTagKeywords, DEFAULT_TAG_KEYWORDS, keywordTag } from './tagKeywords';

describe('keywordTag (P114)', () => {
  it('matches the whole answer, ignoring case and spaces', () => {
    expect(keywordTag('walk', DEFAULT_TAG_KEYWORDS)).toBe('break');
    expect(keywordTag('  WALK ', DEFAULT_TAG_KEYWORDS)).toBe('break');
    expect(keywordTag('Brush   Teeth', DEFAULT_TAG_KEYWORDS)).toBe('break');
    expect(keywordTag('Gaming', DEFAULT_TAG_KEYWORDS)).toBe('game');
    expect(keywordTag('took a nap', DEFAULT_TAG_KEYWORDS)).toBe('sleep');
  });

  it('a longer keyword is its own word: "dinner walk" is Food, not Break', () => {
    expect(keywordTag('dinner walk', DEFAULT_TAG_KEYWORDS)).toBe('food');
  });

  it('anything else is no keyword', () => {
    expect(keywordTag('walk to the shop', DEFAULT_TAG_KEYWORDS)).toBeNull();
    expect(keywordTag('coding', DEFAULT_TAG_KEYWORDS)).toBeNull();
    expect(keywordTag('', DEFAULT_TAG_KEYWORDS)).toBeNull();
    expect(keywordTag('   ', DEFAULT_TAG_KEYWORDS)).toBeNull();
    expect(keywordTag(null, DEFAULT_TAG_KEYWORDS)).toBeNull();
  });
});

describe('cleanTagKeywords (P114)', () => {
  it('keeps each word on one tag only, trims, drops junk', () => {
    expect(cleanTagKeywords({ break: [' walk ', 'Walk', '', 3], food: ['WALK', 'lunch'], gym: 'gym' })).toEqual({
      break: ['walk'],
      food: ['lunch'],
      gym: [],
      sleep: [],
      game: [],
    });
  });

  it('refuses what isn’t an object of lists', () => {
    expect(cleanTagKeywords(null)).toBeNull();
    expect(cleanTagKeywords(['walk'])).toBeNull();
    expect(cleanTagKeywords('walk')).toBeNull();
  });

  it('the defaults are already clean', () => {
    expect(cleanTagKeywords(DEFAULT_TAG_KEYWORDS)).toEqual(DEFAULT_TAG_KEYWORDS);
  });
});
