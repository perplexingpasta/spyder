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
