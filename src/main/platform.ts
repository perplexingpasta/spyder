// P121, ADR-0014: Mac mode. No electron import, so Vitest can load it.

type Env = Record<string, string | undefined>;

/** On for macOS; on any platform also with SPYDER_FAKE_MAC=1, but only together with SPYDER_DEBUG=1 (e2e). */
export function macMode(platform: string, env: Env): boolean {
  return platform === 'darwin' || (env.SPYDER_DEBUG === '1' && env.SPYDER_FAKE_MAC === '1');
}

/** Activity capture runs only outside Mac mode, and never with SPYDER_CAPTURE=0 (e2e). */
export function captureOn(mac: boolean, env: Env): boolean {
  return !mac && env.SPYDER_CAPTURE !== '0';
}

export const MAC_MODE = macMode(process.platform, process.env);

/**
 * C5: a real Mac has no acrylic, so the dashboard and the prompt get a solid window background in the page colour.
 * Must match `--color-bg` in src/renderer/styles.css (dark, then light); platform.test.ts checks it.
 */
export function solidBackground(dark: boolean): string {
  return dark ? '#0e0e10' : '#ffffff';
}
