import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { captureOn, macMode, solidBackground } from './platform';

describe('macMode (P121)', () => {
  it('is on for macOS', () => {
    expect(macMode('darwin', {})).toBe(true);
  });
  it('is off for Windows', () => {
    expect(macMode('win32', {})).toBe(false);
  });
  it('is on for Windows with the debug-only fake switch', () => {
    expect(macMode('win32', { SPYDER_DEBUG: '1', SPYDER_FAKE_MAC: '1' })).toBe(true);
  });
  it('ignores the fake switch without debug, so an installed Windows app never falls into Mac mode', () => {
    expect(macMode('win32', { SPYDER_FAKE_MAC: '1' })).toBe(false);
  });
  it('is off for Windows with debug alone', () => {
    expect(macMode('win32', { SPYDER_DEBUG: '1' })).toBe(false);
  });
});

describe('captureOn (P121)', () => {
  it('never captures in Mac mode', () => {
    expect(captureOn(true, {})).toBe(false);
    expect(captureOn(true, { SPYDER_CAPTURE: '0' })).toBe(false);
  });
  it('captures on Windows unless SPYDER_CAPTURE=0', () => {
    expect(captureOn(false, {})).toBe(true);
    expect(captureOn(false, { SPYDER_CAPTURE: '0' })).toBe(false);
  });
});

describe('solidBackground (P121, C5)', () => {
  it('is the dark and light page colour', () => {
    expect(solidBackground(true)).toBe('#0e0e10');
    expect(solidBackground(false)).toBe('#ffffff');
  });
  it("matches styles.css's --color-bg in both themes, so the two can't drift apart", () => {
    const css = readFileSync(join(__dirname, '../renderer/styles.css'), 'utf8');
    const bg = [...css.matchAll(/--color-bg:\s*(#[0-9a-fA-F]{6})/g)].map((m) => m[1].toLowerCase());
    expect(bg).toEqual([solidBackground(true), solidBackground(false)]);
  });
});
