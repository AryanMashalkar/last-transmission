// Tiny zero-dependency static server that behaves like GitHub Pages:
// real files return 200, directories serve index.html, anything missing returns 404.html with status 404.
// Usage: node serve.mjs [port]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const ROOT = resolve(".");
const PORT = Number(process.argv[2]) || 4040;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json" };

async function resolveFile(urlPath) {
  const safe = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
  let file = join(ROOT, safe);
  if (!file.startsWith(ROOT)) return null;
  try {
    const s = await stat(file);
    if (s.isDirectory()) {
      if (!urlPath.endsWith("/")) return { redirect: urlPath + "/" };
      file = join(file, "index.html");
      await stat(file);
    }
    return { file };
  } catch { return null; }
}

createServer(async (req, res) => {
  const urlPath = new URL(req.url, "http://x").pathname;
  let found = null;
  try { found = await resolveFile(urlPath); } catch {}
  if (found?.redirect) { res.writeHead(301, { Location: found.redirect }); return res.end(); }
  if (found) {
    res.writeHead(200, { "Content-Type": TYPES[extname(found.file)] || "application/octet-stream" });
    return res.end(await readFile(found.file));
  }
  res.writeHead(404, { "Content-Type": TYPES[".html"] });
  res.end(await readFile(join(ROOT, "404.html")));
}).listen(PORT, () => console.log(`RX-404 on http://localhost:${PORT}`));
