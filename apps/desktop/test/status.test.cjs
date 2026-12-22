const assert = require("node:assert/strict");
const test = require("node:test");
const { statusSnapshot } = require("../src/status.cjs");

test("starts with remote providers and desktop capabilities disabled", () => {
  assert.deepEqual(statusSnapshot(), {
    mode: "LOCAL ONLY",
    network: "BLOCKED",
    provider: "NONE",
    screen: "OFF",
    microphone: "OFF",
    input: "DISABLED",
  });
});
