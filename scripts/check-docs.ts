// Checks that the behaviour pages keep up with the decision log (ADR-0013).
// Usage: npm run check:docs
// Fails when a P number is neither cited by a page nor listed as superseded in docs/behaviour/README.md,
// when a page cites a P number that doesn't exist, or when a page's "Up to date with" is behind the newest P.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const pagesDir = join(root, 'docs/behaviour');
const log = readFileSync(join(root, 'docs/product-decisions.md'), 'utf8');

const decisions = new Set([...log.matchAll(/^\| P(\d+) \|/gm)].map((m) => Number(m[1])));
const latest = Math.max(...decisions);

/** Every P number in a text; `P102–P104` counts 102, 103 and 104. */
function cites(text: string): number[] {
  const out: number[] = [];
  for (const m of text.matchAll(/\bP(\d+)(?:\s*[–-]\s*P(\d+))?\b/g)) {
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    for (let n = a; n <= b; n++) out.push(n);
  }
  return out;
}

const errors: string[] = [];
const cited = new Set<number>();
const superseded = new Set<number>();

for (const file of readdirSync(pagesDir).filter((f) => f.endsWith('.md'))) {
  let text = readFileSync(join(pagesDir, file), 'utf8');
  const upTo = /^Up to date with: P(\d+)$/m.exec(text);
  if (!upTo) errors.push(`${file}: no "Up to date with: P<n>" line`);
  else if (Number(upTo[1]) < latest) errors.push(`${file}: up to date with P${upTo[1]}, but the log is at P${latest}`);

  if (file === 'README.md') {
    // The Superseded section lists "- P8 → P58: …": the first number is superseded, the rest are its replacements.
    const sec = /^## Superseded$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(text);
    if (!sec) errors.push('README.md: no "## Superseded" section');
    else {
      for (const m of sec[1].matchAll(/^- P(\d+)\b(.*)$/gm)) {
        superseded.add(Number(m[1]));
        for (const n of cites(m[2])) if (!decisions.has(n)) errors.push(`README.md: P${m[1]} is replaced by P${n}, which doesn't exist`);
      }
      text = text.replace(sec[1], '');
    }
  }

  for (const n of cites(text)) {
    if (decisions.has(n)) cited.add(n);
    else errors.push(`${file}: cites P${n}, which doesn't exist`);
  }
}

for (const n of [...decisions].sort((a, b) => a - b)) {
  if (!cited.has(n) && !superseded.has(n)) errors.push(`P${n} is neither cited by a behaviour page nor listed as superseded`);
}

if (errors.length) {
  for (const e of new Set(errors)) console.error(e);
  process.exit(1);
}
console.log(`docs ok: P1–P${latest}, ${cited.size} cited, ${superseded.size} superseded`);
