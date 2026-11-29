// Generates the RadiusFiber vector logo set from the hand-traced mark
// (src/assets/brand-src/mark.svg) plus an outlined wordmark, then exports
// favicons and app icons. Run: node scripts/build-brand.mjs
import fs from "node:fs/promises";
import path from "node:path";
import opentype from "opentype.js";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "public", "brand");
const pub = path.join(root, "public");
await fs.mkdir(out, { recursive: true });

// Colors sampled from radiusfiber-logo-1024.png (dominant saturated clusters).
const NAVY = "#002870";
const BLUE = "#0070D0";
const INK = "#1B2433";

const markSrc = await fs.readFile(path.join(root, "src/assets/brand-src/mark.svg"), "utf8");
const markInner = markSrc.replace(/^[\s\S]*?<\/title>/, "").replace(/<\/svg>\s*$/, "").trim();
const MARK_VB = { x: 44, y: 38, w: 196, h: 196 };

const fontFile = (w) => path.join(root, `node_modules/@fontsource/montserrat/files/montserrat-latin-${w}-normal.woff`);
const loadFont = async (w) => {
  const buf = await fs.readFile(fontFile(w));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};
const bold = await loadFont(600);
const semi = await loadFont(500);

// Lays out text as outlined paths. `mirror` lists char indexes drawn mirrored
// horizontally (the wordmark's reversed E in FIBER).
function outline(font, text, x, baseline, size, tracking = 0, mirror = []) {
  const scale = size / font.unitsPerEm;
  let cursor = x;
  let d = "";
  [...text].forEach((ch, i) => {
    const g = font.charToGlyph(ch);
    const adv = g.advanceWidth * scale;
    const p = g.getPath(0, 0, size);
    if (mirror.includes(i)) {
      const bb = g.getBoundingBox();
      const axis = (bb.x1 + bb.x2) * scale;
      p.commands.forEach((c) => {
        for (const k of ["x", "x1", "x2"]) if (k in c) c[k] = axis - c[k];
      });
    }
    p.commands.forEach((c) => {
      for (const k of ["x", "x1", "x2"]) if (k in c) c[k] += cursor;
      for (const k of ["y", "y1", "y2"]) if (k in c) c[k] += baseline;
    });
    d += p.toPathData(2);
    cursor += adv + tracking;
  });
  return { d, width: cursor - tracking - x };
}

// Wordmark geometry in mark units: cap height aligned to the R stem.
const WM_SIZE = 92;
const wmX = 262;
const wmBase = 166;
const radius = outline(bold, "RADIUS", wmX, wmBase, WM_SIZE, 1);
const fiber = outline(bold, "FIBER", wmX + radius.width + 3, wmBase, WM_SIZE, 1, [3]);
const wordWidth = radius.width + 3 + fiber.width;

const tagSize = 22;
const tag = outline(semi, "CONNECT • MANAGE • GROW", 0, 0, tagSize, 9.2);
const tagScale = wordWidth / tag.width;

const svg = ({ w, h, vb, body, label = "RadiusFiber" }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" role="img" aria-label="${label}">\n<title>${label}</title>\n${body}\n</svg>\n`;

const mark = (fillR = NAVY) => markInner.replace(`fill="${NAVY}"`, `fill="${fillR}"`);
const words = (c1, c2) => `<path fill="${c1}" d="${radius.d}"/>\n<path fill="${c2}" d="${fiber.d}"/>`;

const logoRight = Math.ceil(wmX + wordWidth + 6);
const files = {
  "radiusfiber-mark.svg": svg({ w: 196, h: 196, vb: `${MARK_VB.x} ${MARK_VB.y} ${MARK_VB.w} ${MARK_VB.h}`, body: mark() }),
  "radiusfiber-logo.svg": svg({
    w: logoRight - 44, h: 196, vb: `44 38 ${logoRight - 44} 196`,
    body: `${mark()}\n${words(NAVY, BLUE)}`,
  }),
  "radiusfiber-logo-reverse.svg": svg({
    w: logoRight - 44, h: 196, vb: `44 38 ${logoRight - 44} 196`,
    body: `${mark("#FFFFFF")}\n${words("#FFFFFF", "#5AB0FF")}`,
    label: "RadiusFiber (reverse, for navy backgrounds)",
  }),
  "radiusfiber-logo-tagline.svg": svg({
    w: logoRight - 44, h: 196, vb: `44 38 ${logoRight - 44} 196`,
    body: `${mark()}\n${words(NAVY, BLUE)}\n<path fill="${INK}" transform="translate(${wmX + 2} 206) scale(${tagScale.toFixed(4)})" d="${tag.d}"/>`,
    label: "RadiusFiber — Connect, Manage, Grow",
  }),
};
for (const [name, content] of Object.entries(files)) await fs.writeFile(path.join(out, name), content);

// Favicons and app icons from the mark.
const markSvg = Buffer.from(files["radiusfiber-mark.svg"]);
await fs.writeFile(path.join(pub, "favicon.svg"), files["radiusfiber-mark.svg"]);
const icon = (size, pad, bg) =>
  sharp(markSvg, { density: 1200 })
    .resize(Math.round(size * (1 - pad * 2)), Math.round(size * (1 - pad * 2)), { fit: "contain", background: "#0000" })
    .extend({ top: Math.round(size * pad), bottom: Math.round(size * pad), left: Math.round(size * pad), right: Math.round(size * pad), background: bg })
    .resize(size, size)
    .png();
await icon(32, 0.02, "#0000").toFile(path.join(pub, "favicon-32.png"));
await icon(180, 0.12, "#FFFFFF").toFile(path.join(pub, "apple-touch-icon.png"));
await icon(192, 0.12, "#FFFFFF").toFile(path.join(out, "app-icon-192.png"));
await icon(512, 0.12, "#FFFFFF").toFile(path.join(out, "app-icon-512.png"));
await icon(512, 0.2, "#FFFFFF").toFile(path.join(out, "app-icon-maskable-512.png"));
await sharp(Buffer.from(files["radiusfiber-logo.svg"]), { density: 600 }).resize({ width: 1600 }).png().toFile(path.join(out, "radiusfiber-logo.png"));

// Minimal single-image ICO (PNG-compressed, 32x32) for legacy agents.
const png32 = await fs.readFile(path.join(pub, "favicon-32.png"));
const ico = Buffer.alloc(22);
ico.writeUInt16LE(0, 0); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
ico.writeUInt8(32, 6); ico.writeUInt8(32, 7); ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(png32.length, 14); ico.writeUInt32LE(22, 18);
await fs.writeFile(path.join(pub, "favicon.ico"), Buffer.concat([ico, png32]));

console.log("brand assets written", { wordWidth: Math.round(wordWidth), logoRight });
