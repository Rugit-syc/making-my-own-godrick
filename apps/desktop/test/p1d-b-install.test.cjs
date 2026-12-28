const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "../../..");
const configPath = process.env.GODRICK_P1D_B_CONFIG;
const sidecarBinary = process.env.GODRICK_SIDECAR_BINARY;
const providerAdapter = path.join(root, "apps/desktop/src/provider-adapter.cjs");
const sidecarReady = Boolean(
  configPath &&
    sidecarBinary &&
    fs.existsSync(configPath) &&
    fs.existsSync(sidecarBinary) &&
    fs.statSync(configPath).isFile() &&
    fs.statSync(sidecarBinary).isFile(),
);

function addInstallAssertion(name, assertion, requiresAdapter = false) {
  let skip = sidecarReady ? false : "P2b sidecar binary or configuration is absent";
  if (requiresAdapter && !fs.existsSync(providerAdapter)) {
    skip = "OPEN: provider adapter is absent";
  }

  test(name, { skip }, () => {
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    assertion(config);
  });
}

addInstallAssertion("P1d-b: telemetry and traces are disabled", (config) => {
  assert.equal(config.telemetry.enabled, false);
  assert.equal(config.traces.enabled, false);
});

addInstallAssertion("P1d-b: updates are off and release pin is fixed", (config) => {
  assert.equal(config.updates.auto_update, false);
  assert.equal(config.updates.release_tag, "ultron-v1.1.0");
  assert.equal(config.updates.release_sha, "8ee93c965993322ed755903ffefd3825f989a131");
});

addInstallAssertion("P1d-b: Ollama is registered but stopped and fallback is empty", (config) => {
  assert.equal(config.providers.ollama.registered, true);
  assert.equal(config.providers.ollama.running, false);
  assert.equal(config.omniroute.local_fallback, "");
});

addInstallAssertion(
  "P1d-b: native router is selected and OmniRoute is absent",
  (config) => {
    assert.equal(config.router.mode, "native");
    assert.equal(config.providers.omniroute.enabled, false);
  },
  true,
);

addInstallAssertion("P1d-b: PyPI polling and publish workflow are absent", (config) => {
  assert.equal(config.updates.cli_pypi_polling, false);
  const workflows = path.join(root, ".github/workflows");
  const publishWorkflows = fs.readdirSync(workflows).filter((name) => /pypi|publish/i.test(name));
  assert.deepEqual(publishWorkflows, []);
});

addInstallAssertion("P1d-b: only orchestrator and native_openhands are enabled", (config) => {
  assert.equal(config.agents.total, 8);
  assert.equal(config.agents.gated, 6);
  assert.deepEqual(config.agents.enabled.sort(), ["native_openhands", "orchestrator"]);
});

addInstallAssertion("P1d-b: local vision is out of path", (config) => {
  assert.equal(config.vision.local_enabled, false);
});

addInstallAssertion("P1d-b: STT uses base.en, cloud online, and unloads after 90 seconds", (config) => {
  assert.equal(config.voice.stt.model, "base.en");
  assert.equal(config.voice.stt.cloud_preferred_online, true);
  assert.equal(config.voice.stt.unload_after_seconds, 90);
});

addInstallAssertion("P1d-b: Vite is absent at runtime and static assets are prebuilt", (config) => {
  assert.equal(config.frontend.vite_runtime, false);
  assert.equal(config.frontend.static_assets_prebuilt, true);
});

addInstallAssertion("P1d-b: Android Gemma is off with linked-PC brain and key fallback", (config) => {
  assert.equal(config.android.gemma_enabled, false);
  assert.equal(config.android.brain_source, "linked_pc");
  assert.equal(config.android.api_key_fallback, true);
});
