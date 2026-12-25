// Generates every brand asset (logos, favicons, app icons, social images, OG images)
// from one source of truth. Run: npm run brand
// Output: brand/ (master files for you) and public/brand + public/ (served by the site)
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const BRAND = path.join(ROOT, 'brand');
const PUBLIC = path.join(ROOT, 'public');
const PUBLIC_BRAND = path.join(PUBLIC, 'brand');

export const COLORS = {
  navy: '#0B1F3A',
  ink: '#111827',
  gold: '#D4A23A',
  goldDark: '#8A6414', // gold that passes contrast on white for small text
  paper: '#FAF8F3',
  white: '#FFFFFF',
  red: '#B42318',
};

const SERIF = "Georgia, 'Times New Roman', Times, serif";
const SANS = "'Segoe UI', Arial, Helvetica, sans-serif";

/** The globe-and-meridian mark, drawn in a 64x64 box. */
function markGroup({ disc = COLORS.navy, line = COLORS.white, accent = COLORS.gold } = {}) {
  return `
    <circle cx="32" cy="32" r="31" fill="${disc}"/>
    <circle cx="32" cy="32" r="21" fill="none" stroke="${line}" stroke-width="3"/>
    <path d="M13.5 22h37M13.5 42h37" stroke="${line}" stroke-width="1.5" stroke-linecap="round" opacity=".55"/>
    <path d="M11 32h42" stroke="${line}" stroke-width="2.25" stroke-linecap="round"/>
    <ellipse cx="32" cy="32" rx="9" ry="21" fill="none" stroke="${accent}" stroke-width="3.25"/>
    <path d="M32 3.5l3.2 6.3h-6.4z" fill="${accent}"/>`;
}

const mark = (opts) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="The Global Meridian">${markGroup(opts)}</svg>\n`;

/** Horizontal lockup: mark + two-line wordmark. */
function horizontal({ text = COLORS.navy, sub = COLORS.goldDark, disc = COLORS.navy, line = COLORS.white } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 80" role="img" aria-label="The Global Meridian">
  <g transform="translate(4 8)">${markGroup({ disc, line })}</g>
  <text x="84" y="31" font-family="${SANS}" font-size="15" font-weight="700" letter-spacing="5.2" fill="${sub}">THE GLOBAL</text>
  <text x="82" y="68" font-family="${SERIF}" font-size="40" font-weight="700" letter-spacing="1" fill="${text}">MERIDIAN</text>
</svg>\n`;
}

/** Stacked lockup for square spaces. */
function stacked({ text = COLORS.navy, sub = COLORS.goldDark } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 250" role="img" aria-label="The Global Meridian">
  <g transform="translate(110 10) scale(1.25)">${markGroup()}</g>
  <text x="150" y="128" text-anchor="middle" font-family="${SANS}" font-size="15" font-weight="700" letter-spacing="5.2" fill="${sub}">THE GLOBAL</text>
  <text x="150" y="170" text-anchor="middle" font-family="${SERIF}" font-size="42" font-weight="700" letter-spacing="1" fill="${text}">MERIDIAN</text>
  <text x="150" y="205" text-anchor="middle" font-family="${SERIF}" font-size="16" font-style="italic" fill="${text}">The world, explained clearly.</text>
</svg>\n`;
}

/** Wide banner on navy (social covers, OG images). */
function banner(w, h, { label = '', tagline = 'The world, explained clearly.' } = {}) {
  const s = Math.min(w / 1200, h / 630) * 1.15;
  const cx = w / 2;
  const cy = h / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <rect width="${w}" height="${h}" fill="${COLORS.navy}"/>
  <g opacity=".08" stroke="${COLORS.white}" fill="none" stroke-width="2">
    <circle cx="${w * 0.88}" cy="${h * 0.5}" r="${h * 0.62}"/>
    <ellipse cx="${w * 0.88}" cy="${h * 0.5}" rx="${h * 0.26}" ry="${h * 0.62}"/>
    <path d="M${w * 0.88 - h * 0.62} ${h * 0.5}h${h * 1.24}"/>
  </g>
  <rect x="0" y="${h - 10 * s}" width="${w}" height="${10 * s}" fill="${COLORS.gold}"/>
  <g transform="translate(${cx - 230 * s} ${cy - 70 * s}) scale(${s})">
    <g transform="scale(1.6)">${markGroup({ disc: COLORS.white, line: COLORS.navy })}</g>
    <text x="128" y="44" font-family="${SANS}" font-size="22" font-weight="700" letter-spacing="7.5" fill="${COLORS.gold}">THE GLOBAL</text>
    <text x="125" y="100" font-family="${SERIF}" font-size="60" font-weight="700" letter-spacing="1.5" fill="${COLORS.white}">MERIDIAN</text>
  </g>
  <text x="${cx}" y="${cy + 95 * s}" text-anchor="middle" font-family="${SERIF}" font-size="${30 * s}" font-style="italic" fill="${COLORS.paper}">${tagline}</text>
  ${label ? `<text x="${cx}" y="${cy + 150 * s}" text-anchor="middle" font-family="${SANS}" font-size="${22 * s}" font-weight="700" letter-spacing="${6 * s}" fill="${COLORS.gold}">${label.toUpperCase()}</text>` : ''}
</svg>\n`;
}

/** Square avatar for social profiles. */
const avatar = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" fill="${COLORS.navy}"/>
  <g transform="translate(${size * 0.14} ${size * 0.14}) scale(${(size * 0.72) / 64})">${markGroup({ disc: COLORS.navy, line: COLORS.white })}</g>
</svg>\n`;

/** Maskable app icon (safe zone padding). */
const maskable = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" fill="${COLORS.navy}"/>
  <g transform="translate(${size * 0.2} ${size * 0.2}) scale(${(size * 0.6) / 64})">${markGroup()}</g>
</svg>\n`;

const CATEGORIES = ['world', 'politics', 'celebrities', 'sports', 'business', 'technology', 'entertainment', 'science'];

async function png(svg, file, width, height) {
  await sharp(Buffer.from(svg), { density: 300 })
    .resize(width, height ?? width, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(file);
}

async function main() {
  for (const d of [BRAND, path.join(BRAND, 'social'), path.join(BRAND, 'png'), PUBLIC_BRAND, path.join(PUBLIC_BRAND, 'og')]) {
    await mkdir(d, { recursive: true });
  }

  const svgs = {
    'logo-mark.svg': mark(),
    'logo-mark-white.svg': mark({ disc: COLORS.white, line: COLORS.navy }),
    'logo-horizontal.svg': horizontal(),
    'logo-horizontal-white.svg': horizontal({ text: COLORS.white, sub: COLORS.gold, disc: COLORS.white, line: COLORS.navy }),
    'logo-stacked.svg': stacked(),
  };
  for (const [name, svg] of Object.entries(svgs)) {
    await writeFile(path.join(BRAND, name), svg);
    await writeFile(path.join(PUBLIC_BRAND, name), svg);
  }

  // Favicons + app icons (served by the site)
  await writeFile(path.join(PUBLIC, 'favicon.svg'), mark());
  await png(mark(), path.join(PUBLIC, 'favicon-32.png'), 32);
  await png(avatar(180), path.join(PUBLIC, 'apple-touch-icon.png'), 180);
  await png(mark(), path.join(PUBLIC_BRAND, 'icon-192.png'), 192);
  await png(mark(), path.join(PUBLIC_BRAND, 'icon-512.png'), 512);
  await png(maskable(512), path.join(PUBLIC_BRAND, 'icon-maskable-512.png'), 512);
  await png(horizontal(), path.join(PUBLIC_BRAND, 'logo-600.png'), 600, 114);

  // PNG versions of logos (for documents, email, partners)
  await png(mark(), path.join(BRAND, 'png', 'logo-mark-1024.png'), 1024);
  await png(horizontal(), path.join(BRAND, 'png', 'logo-horizontal-1600.png'), 1600, 305);
  await png(horizontal({ text: COLORS.white, sub: COLORS.gold, disc: COLORS.white, line: COLORS.navy }), path.join(BRAND, 'png', 'logo-horizontal-white-1600.png'), 1600, 305);
  await png(stacked(), path.join(BRAND, 'png', 'logo-stacked-1200.png'), 1200, 1000);

  // Social media kit
  const social = [
    ['profile-avatar-800.png', avatar(800), 800, 800],
    ['youtube-banner-2560x1440.png', banner(2560, 1440), 2560, 1440],
    ['x-header-1500x500.png', banner(1500, 500), 1500, 500],
    ['facebook-cover-1640x624.png', banner(1640, 624), 1640, 624],
    ['linkedin-banner-1584x396.png', banner(1584, 396), 1584, 396],
    ['instagram-post-1080.png', banner(1080, 1080), 1080, 1080],
  ];
  for (const [name, svg, w, h] of social) await png(svg, path.join(BRAND, 'social', name), w, h);

  // Open Graph images (1200x630): default + one per category
  await png(banner(1200, 630), path.join(PUBLIC_BRAND, 'og', 'default.png'), 1200, 630);
  for (const c of CATEGORIES) {
    await png(banner(1200, 630, { label: c }), path.join(PUBLIC_BRAND, 'og', `${c}.png`), 1200, 630);
  }
  console.log('Brand assets generated in brand/ and public/brand/');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
