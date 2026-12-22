const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { pathToFileURL } = require("node:url");
const { isAllowedLocalResource, isAllowedNavigation } = require("../src/network-policy.cjs");

const rendererRoot = path.resolve(__dirname, "../src/renderer");
const entry = path.join(rendererRoot, "index.html");

test("allows only local renderer files", () => {
  assert.equal(isAllowedLocalResource(pathToFileURL(entry).href, rendererRoot), true);
  assert.equal(isAllowedLocalResource("https://api.openai.com/v1", rendererRoot), false);
  assert.equal(isAllowedLocalResource("http://127.0.0.1:11434/api", rendererRoot), false);
  assert.equal(isAllowedLocalResource("wss://example.test/socket", rendererRoot), false);
  assert.equal(isAllowedLocalResource("data:image/png;base64,AA==", rendererRoot, "image"), true);
  assert.equal(isAllowedLocalResource("data:text/javascript,alert(1)", rendererRoot, "script"), false);
  assert.equal(isAllowedLocalResource("not a URL", rendererRoot), false);
});

test("rejects local files outside renderer directory", () => {
  assert.equal(
    isAllowedLocalResource(pathToFileURL(path.join(__dirname, "../../README.md")).href, rendererRoot),
    false,
  );
});

test("rejects a symlink from renderer files to an outside file", (t) => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "godrick-boundary-"));
  const localRoot = path.join(tempRoot, "renderer");
  const outsideRoot = path.join(tempRoot, "outside");
  fs.mkdirSync(localRoot);
  fs.mkdirSync(outsideRoot);
  fs.writeFileSync(path.join(outsideRoot, "secret.txt"), "local test data");
  const link = path.join(localRoot, "escape");

  try {
    fs.symlinkSync(outsideRoot, link, process.platform === "win32" ? "junction" : "dir");
  } catch {
    fs.rmSync(tempRoot, { recursive: true, force: true });
    t.skip("symlink creation is unavailable in this environment");
    return;
  }

  try {
    assert.equal(
      isAllowedLocalResource(pathToFileURL(path.join(link, "secret.txt")).href, localRoot),
      false,
    );
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
});

test("allows navigation only to the app entry file", () => {
  assert.equal(isAllowedNavigation(pathToFileURL(entry).href, entry), true);
  assert.equal(isAllowedNavigation("https://example.test", entry), false);
  assert.equal(isAllowedNavigation(pathToFileURL(path.join(rendererRoot, "app.js")).href, entry), false);
});
