import { writeFileSync } from "node:fs";
import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const DIST = join(import.meta.dirname, "..", "dist");
const SITE_URL = "https://realdataanalyst.com";

function findIndexFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findIndexFiles(full));
    } else if (entry.name === "index.html") {
      results.push(full);
    }
  }
  return results;
}

const pages = findIndexFiles(DIST)
  .map((f) => {
    const rel = relative(DIST, f).replace(/\\+index\.html$/, "").replace(/index\.html$/, "");
    return rel.split(sep).filter(Boolean).join("/");
  })
  .filter((p) => p !== "404")
  .sort();

const urls = pages.map((p) => `  <url>\n    <loc>${SITE_URL}/${p ? p + "/" : ""}</loc>\n  </url>`);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

writeFileSync(join(DIST, "sitemap.xml"), sitemap);
writeFileSync(join(DIST, "robots.txt"), robots);

console.log(`[seo] sitemap.xml — ${pages.length} pages`);
console.log(`[seo] robots.txt — pointing to sitemap.xml`);
