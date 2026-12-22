const assert = require("node:assert/strict");
const test = require("node:test");
const { createBridge } = require("../src/bridge.cjs");

test("preload exposes only read-only status IPC", async () => {
  const calls = [];
  const bridge = createBridge({
    invoke(channel) {
      calls.push(channel);
      return Promise.resolve({ mode: "LOCAL ONLY" });
    },
  });

  assert.deepEqual(Object.keys(bridge), ["getStatus"]);
  assert.deepEqual(await bridge.getStatus(), { mode: "LOCAL ONLY" });
  assert.deepEqual(calls, ["godrick:status"]);
});
