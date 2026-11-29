// Renders raster marketing assets from the /render/* pages of a running preview.
// Usage: npm run build && npx astro preview, then: PORT=4321 node scripts/build-rasters.mjs
import path from "node:path";
import sharp from "sharp";
import { chromium } from "playwright-core";

const root = path.resolve(import.meta.dirname, "..");
const base = `http://localhost:${process.env.PORT || 4321}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" });

// Open Graph / social preview
{
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(`${base}/render/og`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.locator(".og").screenshot();
  await sharp(png).png({ compressionLevel: 9 }).toFile(path.join(root, "public/social/radiusfiber-og.png"));
  await page.close();
}

// Product compositions (transparent background)
{
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 2 });
  await page.goto(`${base}/render/product`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  for (const id of ["desktop", "mobile"]) {
    const png = await page.locator(`#${id}`).screenshot({ omitBackground: true });
    const out = path.join(root, `public/product/dashboard-${id}`);
    await sharp(png).png({ compressionLevel: 9 }).toFile(`${out}.png`);
    await sharp(png).resize({ width: id === "desktop" ? 1600 : 520 }).webp({ quality: 88, alphaQuality: 90 }).toFile(`${out}.webp`);
  }
  await page.close();
}

await browser.close();
console.log("rasters written");
