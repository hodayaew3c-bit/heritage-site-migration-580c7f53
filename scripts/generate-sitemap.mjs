#!/usr/bin/env node
// Build-time sitemap generator. Reads public/content/**/*.json and writes public/sitemap.xml.
import { readdirSync, statSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const SITE = "https://www.rrshamaut.co.il";
const CONTENT_DIR = "public/content";
const OUT = "public/sitemap.xml";
const SLUGS_OUT = "src/generated/content-slugs.json";
const EXCLUDE_SLUGS = new Set([
  "thank-you",
  "about/השמאי-רפאל-ריבוח-מייסד-ובעלים-2",
  "ייצוג-וניהול-תביעת-ביטוח-רכוש-כיצד-לפע-2",
  "success/compensation-of-100000-shekel",
  "success/compensation-of-45000-shekels-2",
  "שמאי-רכוש-כל-מה-שחשוב-לדעת-על-שמאות-רכוש",
  "הערכות-שווי-רכוש-לצורך-הזדכות-במס-שבח",
]);
const VIRTUAL_SLUGS = ["about/עורך-דין-קובי-ליבוביץ"];

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) out.push(...walk(p));
    else if (name.endsWith(".json") && name !== "_indexes.json") out.push(p);
  }
  return out;
}

function slugFromPath(p) {
  const rel = relative(CONTENT_DIR, p).replace(/\\/g, "/");
  return rel.replace(/\.json$/, "");
}

function encodeSlug(slug) {
  return slug.split("/").map(encodeURIComponent).join("/");
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

const idx = JSON.parse(readFileSync(join(CONTENT_DIR, "_indexes.json"), "utf8"));
const modMap = new Map();
for (const key of ["posts", "shorts", "success"]) {
  for (const item of idx[key] ?? []) {
    if (item.slug) modMap.set(item.slug, item.modified || item.date || today());
  }
}

const now = today();
const urls = [];
urls.push({ loc: `${SITE}/`, lastmod: now });

const allSlugs = [];
for (const file of walk(CONTENT_DIR)) {
  const slug = slugFromPath(file);
  allSlugs.push(slug);
  if (EXCLUDE_SLUGS.has(slug)) continue;
  const lastmod = modMap.get(slug) || now;
  urls.push({ loc: `${SITE}/${encodeSlug(slug)}/`, lastmod });
}
for (const slug of VIRTUAL_SLUGS) {
  urls.push({ loc: `${SITE}/${encodeSlug(slug)}/`, lastmod: now });
}
writeFileSync(SLUGS_OUT, JSON.stringify(allSlugs.sort()));
console.log(`Wrote ${SLUGS_OUT} with ${allSlugs.length} slugs`);

// Archive landing pages and their crawl paths. Pagination pages are indexable
// and are the only direct route to many older posts/shorts, so keeping them out
// of the sitemap left valuable content several clicks away from discovery.
function pushArchive(base, itemCount, pageSize) {
  const pages = Math.max(1, Math.ceil(itemCount / pageSize));
  urls.push({ loc: `${SITE}${base}/`, lastmod: now });
  for (let page = 2; page <= pages; page += 1) {
    urls.push({ loc: `${SITE}${base}/page/${page}/`, lastmod: now });
  }
}

for (const [categoryId, category] of Object.entries(idx.categories ?? {})) {
  let decodedSlug = category.slug;
  try {
    decodedSlug = decodeURIComponent(decodedSlug);
  } catch {
    // Preserve the exported slug if it is malformed.
  }
  const postCount = (idx.posts ?? []).filter((post) =>
    (post.categories ?? []).includes(Number(categoryId)),
  ).length;
  pushArchive(`/category/${encodeURIComponent(decodedSlug)}`, postCount, 9);
}
pushArchive("/shorts", (idx.shorts ?? []).length, 6);
pushArchive("/success", (idx.success ?? []).length, 30);

const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`,
    )
    .join("\n") +
  `\n</urlset>\n`;

writeFileSync(OUT, xml);
console.log(`Wrote ${OUT} with ${urls.length} URLs`);

const robots = `User-agent: *\nAllow: /\nDisallow: /thank-you/\n\nSitemap: ${SITE}/sitemap.xml\nSitemap: ${SITE}/blog-sitemap.xml\n`;
writeFileSync("public/robots.txt", robots);
console.log("Wrote public/robots.txt");
