// RX-404 containment test — checks a site the way the judges will.
// Zero dependencies (Node 18+). Usage:
//   node test.mjs                                   # tests the live site
//   node test.mjs http://localhost:4040             # tests a local `node serve.mjs`
const BASE = (process.argv[2] || "https://aryanmashalkar.github.io/last-transmission").replace(/\/+$/, "");
const rand = () => Math.random().toString(36).slice(2, 8);

let failed = 0;
const ok = (name, cond, detail = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
  if (!cond) failed++;
};
const get = (path) => fetch(BASE + path, { redirect: "manual" });

console.log(`Testing ${BASE}\n`);

// Gate 1 + 2: missing routes render our page with a real 404 — never 200, never a redirect
const missing = [`/this-does-not-exist-${rand()}`, `/deep/missing/route-${rand()}`, `/a/b/c/${rand()}`, `/weather/after/midnight`, `/%E0%A4%98%E0%A4%B0-${rand()}`];
for (const p of missing) {
  const r = await get(p), body = await r.text();
  ok(`missing ${p} -> 404`, r.status === 404, `got ${r.status}`);
  ok(`missing ${p} renders the receiver`, body.includes("This station") && body.includes('id="tuner"'));
  ok(`missing ${p} has a plain Home link`, /<a[^>]+id="home"[^>]+href=/.test(body));
}

// Real routes and assets stay 200
for (const p of ["/", "/log/", "/about/", "/style.css", "/favicon.svg", "/sw.js"]) {
  const r = await get(p);
  ok(`real ${p} -> 200`, r.status === 200, `got ${r.status}`);
}

// The 404 page itself: self-contained, safe, accessible basics
const page = await (await get(`/x-${rand()}`)).text();
const external = [...page.matchAll(/(?:src|href)=["'](https?:)?\/\/[^"']+/g)].map((m) => m[0]);
ok("404 page loads no external resources (no trackers, no CDNs)", external.length === 0, external.join(", "));
ok("404 page is small (< 60 KB, loads on slow 3G)", page.length < 60_000, `${(page.length / 1024).toFixed(1)} KB`);
ok("404 page never injects the URL as HTML", !/innerHTML\s*=/.test(page));
ok("sound is off by default", /id="sound"[^>]*aria-pressed="false"/.test(page));
ok("respects prefers-reduced-motion", page.includes("prefers-reduced-motion"));
ok("has lang attribute and a skip link", /<html lang="en">/.test(page) && page.includes('class="skip"'));
ok("tuning dial is a labelled native slider", page.includes('<label for="tuner"') && page.includes('type="range"'));
ok("has a live region for screen readers", page.includes('aria-live="polite"'));

console.log(`\n${failed ? `${failed} check(s) FAILED` : "All checks passed."}`);
process.exit(failed ? 1 : 0);
