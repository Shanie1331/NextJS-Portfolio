// Runs Lighthouse (mobile emulation, throttled) against a URL and writes the result to lab.json,
// which the "Lab scores" card on the site reads.
//   node scripts/measure.mjs                     -> the live site
//   node scripts/measure.mjs http://localhost:3000
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const url = process.argv[2] || "https://portfolio.shashank-malviya.diverso.in/";
const out = join(mkdtempSync(join(tmpdir(), "lh-")), "report.json");

execFileSync(
  "npx",
  ["--yes", "lighthouse@12", url, "--quiet", "--output=json", `--output-path=${out}`, "--chrome-flags=--headless=new"],
  { stdio: "inherit" }
);

const r = JSON.parse(readFileSync(out, "utf8"));
const score = (id) => Math.round(r.categories[id].score * 100);
const audit = (id) => r.audits[id].displayValue.replace(/\u00a0/g, " ");
const date = new Date(r.fetchTime).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const lab = {
  note: `Lighthouse ${r.lighthouseVersion.split(".")[0]}, emulated mid-range phone on slow 4G with 4× CPU slowdown. Measured ${date}.`,
  scores: [
    { label: "Perf", value: score("performance") },
    { label: "A11y", value: score("accessibility") },
    { label: "Practices", value: score("best-practices") },
    { label: "SEO", value: score("seo") },
  ],
  metrics: [
    ["First paint", audit("first-contentful-paint")],
    ["Largest paint", audit("largest-contentful-paint")],
    ["Blocked time", audit("total-blocking-time")],
    ["Layout shift", audit("cumulative-layout-shift")],
  ],
};

writeFileSync(new URL("../lab.json", import.meta.url), JSON.stringify(lab, null, 2) + "\n");
console.log(lab);
console.log("LCP element:", r.audits["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet);
for (const i of r.audits["color-contrast"]?.details?.items ?? []) console.log("contrast:", i.node.snippet.slice(0, 110));

// Print whatever Lighthouse flagged, so regressions are visible when this is re-run.
for (const cat of Object.values(r.categories)) {
  const failed = cat.auditRefs.map((a) => r.audits[a.id]).filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== "informative" && a.scoreDisplayMode !== "manual" && a.scoreDisplayMode !== "notApplicable");
  for (const a of failed) console.log(`[${cat.title}] ${a.title}${a.displayValue ? " — " + a.displayValue : ""}`);
}
