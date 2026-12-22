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

  assert.deepEqual(Object.keys(bridge), [
    "getStatus",
    "requestScreenApproval",
    "approveScreenCapture",
    "listScreens",
    "captureOneScreen",
    "stopScreenCapture",
  ]);
  assert.deepEqual(await bridge.getStatus(), { mode: "LOCAL ONLY" });
  await bridge.requestScreenApproval();
  await bridge.approveScreenCapture(1);
  await bridge.listScreens();
  await bridge.captureOneScreen("screen:1:0");
  await bridge.stopScreenCapture();
  assert.deepEqual(calls, [
    "godrick:status",
    "godrick:screen:request",
    "godrick:screen:approve",
    "godrick:screen:list",
    "godrick:screen:capture",
    "godrick:screen:stop",
  ]);
});
