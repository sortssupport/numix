/**
 * Privacy / frontend-only audit for NUMIX.
 * Run: node scripts/privacy-audit.mjs
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const srcRoot = join(root, "src");
const results = [];

function record(name, pass, detail = "") {
  results.push({ name, pass, detail: String(detail ?? "") });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (entry === "node_modules" || entry === ".next") continue;
      walk(full, files);
    } else if (/\.(ts|tsx|js|jsx|mjs|css|md)$/.test(entry)) {
      files.push(full);
    }
  }
  return files;
}

const files = walk(srcRoot);
const apiDir = join(srcRoot, "app", "api");
record("No src/app/api directory", !existsSync(apiDir), existsSync(apiDir) ? apiDir : "absent");

const exchangeRouteHits = files.filter((file) => {
  const text = readFileSync(file, "utf8");
  return /\/api\/exchange-rates|app\/api\/exchange-rates/.test(text);
});
record("No /api/exchange-rates references in src", exchangeRouteHits.length === 0, exchangeRouteHits.map((f) => relative(root, f)).join(", ") || "none");

const storageHits = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  // Flag actual API usage, not documentation that says storage is avoided.
  if (/(?:window\.)?(?:localStorage|sessionStorage)\s*[.\[]|indexedDB\s*\.|openDatabase\s*\(/.test(text)) {
    storageHits.push(relative(root, file));
  }
}
record("No localStorage / sessionStorage / IndexedDB API usage in src", storageHits.length === 0, storageHits.join(", ") || "none");

const dbHits = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  if (/\b(prisma|drizzle|mongoose|mongodb|supabase|postgres|sqlite|DATABASE_URL)\b/i.test(text)) {
    dbHits.push(relative(root, file));
  }
}
record("No database client / DATABASE_URL usage in src", dbHits.length === 0, dbHits.join(", ") || "none");

const authHits = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  if (/\b(next-auth|clerk|auth0|supabase\.auth|better-auth)\b/i.test(text)) {
    authHits.push(relative(root, file));
  }
}
record("No authentication libraries in src", authHits.length === 0, authHits.join(", ") || "none");

const frankfurterHits = files.filter((file) => readFileSync(file, "utf8").includes("api.frankfurter.dev"));
record("Frankfurter browser API wired in src", frankfurterHits.length > 0, frankfurterHits.map((f) => relative(root, f)).join(", "));

const recentTools = readFileSync(join(srcRoot, "lib", "recent-tools.ts"), "utf8");
record("Recent tools stay in memory only", /let recentSlugs/.test(recentTools) && !/localStorage|sessionStorage/.test(recentTools));

const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
record(
  "No DB/auth packages in package.json",
  !Object.keys(deps).some((name) => /prisma|drizzle|mongoose|mongodb|supabase|next-auth|clerk|better-auth/i.test(name)),
  Object.keys(deps).join(", "),
);

const failed = results.filter((r) => !r.pass);
console.log("\n=== PRIVACY AUDIT SUMMARY ===");
console.log(`Total: ${results.length}  Passed: ${results.length - failed.length}  Failed: ${failed.length}`);
if (failed.length) {
  for (const f of failed) console.log(` - ${f.name}: ${f.detail}`);
}
process.exitCode = failed.length ? 1 : 0;
