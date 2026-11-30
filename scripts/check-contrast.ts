// scripts/check-contrast.ts — Parses app/globals.css theme tokens and verifies WCAG AA >= 4.5:1 for every text/bg pair
import fs from 'node:fs';
import path from 'node:path';

interface ColorPair {
  usage: string;
  fgToken: string;
  bgToken: string;
}

const MIN_WCAG_AA_RATIO = 4.5;

const PAIRS: readonly ColorPair[] = [
  { usage: 'Primary heading & text on canvas', fgToken: 'ink', bgToken: 'canvas' },
  { usage: 'Primary heading & text on surface', fgToken: 'ink', bgToken: 'surface' },
  { usage: 'Primary text on subtle surface', fgToken: 'ink', bgToken: 'surface-subtle' },
  { usage: 'Primary text on muted control', fgToken: 'ink', bgToken: 'surface-muted' },
  { usage: 'Secondary copy on canvas', fgToken: 'ink-secondary', bgToken: 'canvas' },
  { usage: 'Secondary copy on surface', fgToken: 'ink-secondary', bgToken: 'surface' },
  { usage: 'Secondary copy on subtle surface', fgToken: 'ink-secondary', bgToken: 'surface-subtle' },
  { usage: 'Inactive tab label on muted surface', fgToken: 'ink-secondary', bgToken: 'surface-muted' },
  { usage: 'Muted metadata on canvas', fgToken: 'ink-muted', bgToken: 'canvas' },
  { usage: 'Muted metadata on surface', fgToken: 'ink-muted', bgToken: 'surface' },
  { usage: 'Disabled nav button on subtle surface', fgToken: 'ink-muted', bgToken: 'surface-subtle' },
  { usage: 'Primary CTA button text', fgToken: 'on-primary', bgToken: 'primary' },
  { usage: 'Primary CTA button hover text', fgToken: 'on-primary', bgToken: 'primary-hover' },
  { usage: 'Primary red link & G8/DB number on surface', fgToken: 'primary', bgToken: 'surface' },
  { usage: 'Primary red link on canvas', fgToken: 'primary', bgToken: 'canvas' },
  { usage: 'Primary red hover link on surface', fgToken: 'primary-hover', bgToken: 'surface' },
  { usage: 'Province row hover text on primary soft', fgToken: 'primary-deep', bgToken: 'primary-soft' },
  { usage: 'DB row label (gold accent) on gold tint', fgToken: 'gold-ink', bgToken: 'gold-soft' },
  { usage: 'DB winning number (red) on gold tint', fgToken: 'primary', bgToken: 'gold-soft' },
  { usage: 'Record badge & DB loto on surface', fgToken: 'gold-ink', bgToken: 'surface' },
  { usage: 'Status banner (complete)', fgToken: 'ok-ink', bgToken: 'ok-soft' },
  { usage: 'Status banner (pending)', fgToken: 'pending-ink', bgToken: 'pending-soft' },
  { usage: 'Heatmap step 0 (neutral lowest)', fgToken: 'heat-0-ink', bgToken: 'heat-0' },
  { usage: 'Heatmap step 1 (pale rose)', fgToken: 'heat-1-ink', bgToken: 'heat-1' },
  { usage: 'Heatmap step 2 (medium rose)', fgToken: 'heat-2-ink', bgToken: 'heat-2' },
  { usage: 'Heatmap step 3 (crimson red)', fgToken: 'heat-3-ink', bgToken: 'heat-3' },
  { usage: 'Heatmap step 4 (deepest red)', fgToken: 'heat-4-ink', bgToken: 'heat-4' },
];

function parseThemeTokens(cssContent: string): Map<string, string> {
  const tokens = new Map<string, string>();
  const regex = /--color-([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g;
  let match: RegExpExecArray | null = regex.exec(cssContent);
  while (match !== null) {
    tokens.set(match[1], match[2].toLowerCase());
    match = regex.exec(cssContent);
  }
  return tokens;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function linearize(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.03928
    ? srgb / 12.92
    : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function main(): void {
  const cssPath = path.resolve(process.cwd(), 'app/globals.css');
  const css = fs.readFileSync(cssPath, 'utf8');
  const tokens = parseThemeTokens(css);

  console.log(
    `[check-contrast] Loaded ${tokens.size} semantic color tokens from app/globals.css\n`,
  );

  let failures = 0;
  let minRatio = Number.POSITIVE_INFINITY;

  for (const pair of PAIRS) {
    const fg = tokens.get(pair.fgToken);
    const bg = tokens.get(pair.bgToken);
    if (!fg || !bg) {
      console.error(
        `FAIL  Missing token(s) for "${pair.usage}": fg=${pair.fgToken}(${fg ?? 'missing'}) bg=${pair.bgToken}(${bg ?? 'missing'})`,
      );
      failures += 1;
      continue;
    }
    const ratio = contrastRatio(fg, bg);
    if (ratio < minRatio) minRatio = ratio;
    const passed = ratio >= MIN_WCAG_AA_RATIO;
    if (!passed) failures += 1;
    const status = passed ? 'PASS' : 'FAIL';
    console.log(
      `${status}  ${ratio.toFixed(2).padStart(5, ' ')}:1  ${pair.fgToken}(${fg}) on ${pair.bgToken}(${bg})  — ${pair.usage}`,
    );
  }

  console.log(
    `\n[check-contrast] Checked ${PAIRS.length} pairs | minRatio=${minRatio.toFixed(2)}:1 | threshold=${MIN_WCAG_AA_RATIO.toFixed(1)}:1 | failures=${failures}`,
  );

  if (failures > 0) {
    process.exit(1);
  }
}

main();
