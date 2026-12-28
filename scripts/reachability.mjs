import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const reportPath = path.join(root, "docs/audit/p1d-reachability.md");
const ignoredDirectories = new Set([
  ".git",
  "node_modules",
  ".next",
  "dist",
  "build",
  "coverage",
  "target",
]);
const codeExtensions = new Set([
  ".cjs",
  ".css",
  ".html",
  ".js",
  ".jsx",
  ".mjs",
  ".ts",
  ".tsx",
]);
const resolveExtensions = [
  "",
  ".cjs",
  ".js",
  ".mjs",
  ".json",
  ".jsx",
  ".ts",
  ".tsx",
  ".css",
  ".html",
];
const files = new Map();
const edges = new Map();
const inbound = new Map();
const seeds = new Map();
const unresolvedSeeds = [];
const unresolvedDynamicLoaders = [];

function relative(filePath) {
  return path.relative(root, filePath).split(path.sep).join("/") || ".";
}

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (relative(absolute) === ".ideavo" || relative(absolute).startsWith(".ideavo/")) {
      continue;
    }
    if (entry.isDirectory()) {
      walk(absolute);
    } else if (entry.isFile()) {
      files.set(relative(absolute), absolute);
    }
  }
}

function readText(filePath) {
  try {
    const content = fs.readFileSync(filePath);
    if (content.includes(0)) return null;
    return content.toString("utf8");
  } catch {
    return null;
  }
}

function lineAt(content, index) {
  return content.slice(0, index).split("\n").length;
}

function addSeed(target, reason) {
  const resolved = resolveFile(target, root);
  if (!resolved) {
    unresolvedSeeds.push(`${target} (${reason})`);
    return;
  }
  const key = relative(resolved);
  const reasons = seeds.get(key) ?? new Set();
  reasons.add(reason);
  seeds.set(key, reasons);
}

function existingCandidate(candidate) {
  for (const suffix of resolveExtensions) {
    const fullPath = `${candidate}${suffix}`;
    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) return fullPath;
  }
  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    for (const suffix of resolveExtensions.slice(1)) {
      const indexFile = path.join(candidate, `index${suffix}`);
      if (fs.existsSync(indexFile) && fs.statSync(indexFile).isFile()) return indexFile;
    }
  }
  return null;
}

function resolveFile(specifier, fromFile) {
  if (typeof specifier !== "string" || !specifier) return null;
  let candidate;
  if (specifier.startsWith("file://")) {
    try {
      candidate = fileURLToPath(specifier);
    } catch {
      return null;
    }
  } else if (specifier.startsWith("@/")) {
    candidate = path.join(root, specifier.slice(2));
  } else if (specifier.startsWith("./") || specifier.startsWith("../")) {
    candidate = path.resolve(path.dirname(fromFile), specifier);
  } else if (path.isAbsolute(specifier)) {
    candidate = specifier;
  } else {
    candidate = path.resolve(root, specifier);
  }
  const normalized = path.resolve(candidate);
  if (normalized !== root && !normalized.startsWith(`${root}${path.sep}`)) return null;
  return existingCandidate(normalized);
}

function addReference(fromPath, line, raw, pattern) {
  const fromFile = files.get(fromPath);
  if (!fromFile) return;
  const resolved = resolveFile(raw, fromFile);
  if (!resolved) return;
  const target = relative(resolved);
  if (target === fromPath) return;
  const shownRaw = path.isAbsolute(raw) && (raw === root || raw.startsWith(`${root}${path.sep}`))
    ? `./${path.relative(path.dirname(fromFile), raw).split(path.sep).join("/")}`
    : raw;
  const refs = edges.get(fromPath) ?? new Set();
  refs.add(target);
  edges.set(fromPath, refs);
  const sources = inbound.get(target) ?? new Set();
  sources.add(`${fromPath}:${line} (${pattern}: ${shownRaw})`);
  inbound.set(target, sources);
}

function findReferences(filePath, content) {
  const source = relative(filePath);
  const patterns = [
    { name: "require/import()", regex: /\b(?:require|import)\s*\(\s*(['"`])([^'"`]+)\1\s*\)/g },
    { name: "import", regex: /\bimport\s+(?:[^'"`]*?\s+from\s*)?(['"`])([^'"`]+)\1/g },
    { name: "export from", regex: /\bexport\s+[^'"`]*?\s+from\s*(['"`])([^'"`]+)\1/g },
    { name: "preload", regex: /\bpreload\s*:\s*(['"`])([^'"`]+)\1/g },
    { name: "HTML src/href", regex: /\b(?:src|href)\s*=\s*(['"`])([^'"`]+)\1/g },
    { name: "file URL", regex: /file:\/\/[^\s'"`)]+/g, url: true },
  ];

  for (const { name, regex, url } of patterns) {
    for (const match of content.matchAll(regex)) {
      const raw = url ? match[0] : match[2];
      addReference(source, lineAt(content, match.index), raw, name);
    }
  }

  const pathJoin = /path\.join\(\s*__dirname\s*,\s*([^)]*)\)/g;
  for (const match of content.matchAll(pathJoin)) {
    const pieces = [...match[1].matchAll(/(['"`])([^'"`]+)\1/g)].map((part) => part[2]);
    const consumed = match[1].replace(/(['"`])([^'"`]+)\1/g, "").replace(/[\s,]/g, "");
    if (pieces.length > 0 && consumed === "") {
      addReference(
        source,
        lineAt(content, match.index),
        path.resolve(path.dirname(filePath), ...pieces),
        "path.join(__dirname)",
      );
    } else {
      unresolvedDynamicLoaders.push(source);
    }
  }

  if (/\b(?:require|import)\s*\(\s*(?!['"`])/.test(content)) {
    unresolvedDynamicLoaders.push(source);
  }
}

function addWorkflowAndCommandPaths(source, line, text, pattern, baseDirectory = root) {
  const pathPattern = /(?:^|[\s"'=])((?:\.\.?\/)?(?:[\w.-]+\/)*[\w.-]+(?:\.[\w.-]+)?)(?=$|[\s"'#])/g;
  for (const match of text.matchAll(pathPattern)) {
    const raw = match[1].replace(/^\.\//, "");
    if (raw.includes("@") || raw === "true" || raw === "false") continue;
    const target = baseDirectory === root ? raw : path.resolve(baseDirectory, raw);
    addReference(source, line, target, pattern);
  }
}

function packageEntries() {
  const packageFiles = [...files.entries()]
    .filter(([name]) => path.posix.basename(name) === "package.json")
    .sort(([a], [b]) => a.localeCompare(b));
  for (const [packagePath, absolute] of packageFiles) {
    let data;
    try {
      data = JSON.parse(fs.readFileSync(absolute, "utf8"));
    } catch {
      continue;
    }
    const base = path.dirname(absolute);
    const packageRel = relative(absolute);
    for (const key of ["main", "bin"]) {
      const values = key === "bin" && typeof data.bin === "object"
        ? Object.values(data.bin)
        : [data[key]];
      for (const value of values) {
        if (typeof value === "string") addSeed(path.resolve(base, value), `${packageRel} ${key}`);
      }
    }
    for (const [scriptName, command] of Object.entries(data.scripts ?? {})) {
      if (typeof command !== "string") continue;
      const textPath = packageRel;
      const match = files.get(textPath);
      if (!match) continue;
      addWorkflowAndCommandPaths(textPath, 1, command, `package script ${scriptName}`, base);
    }
  }
}

function workflowSeeds() {
  for (const [relativePath, absolute] of files) {
    if (!/^\.github\/workflows\/.*\.ya?ml$/i.test(relativePath)) continue;
    addSeed(absolute, "workflow file");
    const content = readText(absolute) ?? "";
    content.split("\n").forEach((line, index) => {
      addWorkflowAndCommandPaths(relativePath, index + 1, line, "workflow path");
    });
  }
}

function seedTestsAndNamedFiles() {
  for (const relativePath of files.keys()) {
    if (
      /(?:^|\/)(?:test|tests|__tests__)(?:\/|$)/.test(relativePath) ||
      /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(relativePath)
    ) {
      addSeed(files.get(relativePath), "test entry point");
    }
    if (["capture-coordinator.cjs", "bridge.cjs"].includes(path.posix.basename(relativePath))) {
      addSeed(files.get(relativePath), "required named seed");
    }
  }
}

function seedPreloads() {
  for (const [relativePath, absolute] of files) {
    if (path.posix.basename(relativePath) !== "main.cjs") continue;
    const content = readText(absolute) ?? "";
    const regex = /\bpreload\s*:\s*(['"`])([^'"`]+)\1/g;
    for (const match of content.matchAll(regex)) {
      addSeed(resolveFile(match[2], absolute) ?? match[2], `${relativePath} preload`);
    }
    const pathJoin = /\bpreload\s*:\s*path\.join\(\s*__dirname\s*,\s*([^)]*)\)/g;
    for (const match of content.matchAll(pathJoin)) {
      const pieces = [...match[1].matchAll(/(['"`])([^'"`]+)\1/g)].map((part) => part[2]);
      const consumed = match[1].replace(/(['"`])([^'"`]+)\1/g, "").replace(/[\s,]/g, "");
      if (pieces.length > 0 && consumed === "") {
        addSeed(path.resolve(path.dirname(absolute), ...pieces), `${relativePath} preload`);
      } else {
        unresolvedDynamicLoaders.push(relativePath);
      }
    }
  }
}

function protectedReason(relativePath) {
  if (relativePath === ".ideavo" || relativePath.startsWith(".ideavo/")) {
    return "KEEP — .ideavo is protected by phase rules";
  }
  if (/(?:^|\/)(?:test|tests|__tests__)(?:\/|$)/.test(relativePath)) {
    return "KEEP — tests are protected by phase rules";
  }
  if (relativePath === "docs/audit" || relativePath.startsWith("docs/audit/")) {
    return "KEEP — docs/audit is protected by phase rules";
  }
  if (relativePath === "docs" || relativePath.startsWith("docs/")) {
    return "KEEP — project documentation is retained";
  }
  if (
    ["package.json", "bun.lock", "bun.lockb", "package-lock.json", "tsconfig.json", "AGENTS.md"].includes(
      path.posix.basename(relativePath),
    )
  ) {
    return "KEEP — project or tool configuration is retained";
  }
  if (!codeExtensions.has(path.extname(relativePath))) {
    return "KEEP — non-code asset or metadata; not a deletion candidate from this regex scan";
  }
  return null;
}

walk(root);
const reportRelative = relative(reportPath);
if (!files.has(reportRelative)) files.set(reportRelative, reportPath);
addSeed(fileURLToPath(import.meta.url), "reachability report generator");
packageEntries();
workflowSeeds();
seedTestsAndNamedFiles();
seedPreloads();

for (const [relativePath, absolute] of files) {
  const content = readText(absolute);
  if (
    content !== null &&
    !relativePath.startsWith("docs/") &&
    relativePath !== "scripts/reachability.mjs"
  ) {
    findReferences(absolute, content);
  }
}

const distances = new Map();
const queue = [];
for (const seed of seeds.keys()) {
  distances.set(seed, 0);
  queue.push(seed);
}
for (let index = 0; index < queue.length; index += 1) {
  const current = queue[index];
  for (const target of edges.get(current) ?? []) {
    if (distances.has(target)) continue;
    distances.set(target, distances.get(current) + 1);
    queue.push(target);
  }
}

const reportRows = [...files.keys()].map((relativePath) => {
  if (relativePath === ".ideavo/vendor" || relativePath.startsWith(".ideavo/vendor/")) return null;
  const incoming = [...(inbound.get(relativePath) ?? [])].sort();
  const seedReasons = [...(seeds.get(relativePath) ?? [])].sort();
  const distance = distances.get(relativePath);
  const protectedStatus = protectedReason(relativePath);
  const parentHasDynamicLoader = unresolvedDynamicLoaders.some((loader) => {
    const parent = path.posix.dirname(loader);
    return parent === "." || relativePath === parent || relativePath.startsWith(`${parent}/`);
  });
  let decision;
  if (distance !== undefined) {
    decision = `KEEP — reachable from seed${seedReasons.length ? `: ${seedReasons.join(", ")}` : ""}`;
  } else if (protectedStatus) {
    decision = protectedStatus;
  } else if (parentHasDynamicLoader) {
    decision = "KEEP — unresolved dynamic loader in same directory; review before pruning";
  } else if (codeExtensions.has(path.extname(relativePath))) {
    decision = "DELETE — no static inbound path from explicit seeds; report-only candidate";
  } else {
    decision = "KEEP — non-code asset or metadata not proven unreachable";
  }
  return {
    path: relativePath,
    inbound: incoming.length ? incoming.join("; ") : "none",
    hops: distance === undefined ? "n/a" : String(distance),
    decision,
  };
}).filter(Boolean);

const vendorRoot = path.join(root, ".ideavo/vendor");
reportRows.push({
  path: ".ideavo",
  inbound: "not traversed by design",
  hops: "n/a",
  decision: "KEEP — .ideavo is protected by phase rules and excluded from scanning",
});
if (fs.existsSync(vendorRoot)) {
  for (const entry of fs.readdirSync(vendorRoot, { withFileTypes: true })) {
    reportRows.push({
      path: `.ideavo/vendor/${entry.name}`,
      inbound: "not traversed by design",
      hops: "n/a",
      decision: "KEEP — vendor source is immutable and excluded from reachability scan",
    });
  }
}
reportRows.sort((a, b) => a.path.localeCompare(b.path));

const keepCount = reportRows.filter((row) => row.decision.startsWith("KEEP")).length;
const deleteCount = reportRows.filter((row) => row.decision.startsWith("DELETE")).length;
const report = [
  "# P1d Reachability Report",
  "",
  "Report-only scan. No files were deleted. Resolver uses Node built-ins and static regular expressions for require/import/import(), preload, file URLs, path.join(__dirname, ...), workflow paths, package entry points/scripts, test entries, and required named seeds.",
  "",
  `Baseline: ${process.env.P1D_BASELINE_SHA ?? "not supplied"}; baseline test count/typecheck are recorded by the operator before this scan.`,
  `Baseline tests: ${process.env.P1D_BASELINE_TEST_COUNT ?? "not supplied"}.`,
  `Baseline typecheck: ${process.env.P1D_BASELINE_TYPECHECK ?? "not supplied"}.`,
  `Seeds: ${[...seeds.keys()].sort().join(", ") || "none"}.`,
  `Unresolved package/workflow seeds: ${unresolvedSeeds.length ? unresolvedSeeds.join("; ") : "none"}.`,
  `Unresolved dynamic loaders or path joins: ${unresolvedDynamicLoaders.length ? unresolvedDynamicLoaders.sort().join(", ") : "none"}.`,
  `Counts: ${keepCount} KEEP, ${deleteCount} DELETE candidates, ${reportRows.length} files scanned.`,
  "",
  "| Path | Inbound refs | Hop count from nearest seed | Decision / reason |",
  "| --- | --- | ---: | --- |",
  ...reportRows.map((row) =>
    `| \`${row.path.replaceAll("|", "\\|")}\` | ${row.inbound.replaceAll("|", "\\|")} | ${row.hops} | ${row.decision.replaceAll("|", "\\|")} |`,
  ),
  "",
].join("\n");

fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, report);
console.log(`Wrote ${relative(reportPath)} (${reportRows.length} files; ${keepCount} KEEP, ${deleteCount} DELETE candidates).`);
