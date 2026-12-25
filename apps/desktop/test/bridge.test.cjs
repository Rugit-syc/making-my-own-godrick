const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

test("preload exposes only read-only status IPC", async () => {
  const calls = [];
  let bridge;
  const ipcRenderer = {
    invoke(channel) {
      calls.push(channel);
      return Promise.resolve({ mode: "LOCAL ONLY" });
    },
  };
  const contextBridge = {
    exposeInMainWorld(name, value) {
      assert.equal(name, "godrick");
      bridge = value;
    },
  };
  const preload = readFileSync(path.join(__dirname, "../src/preload.cjs"), "utf8");
  vm.runInNewContext(preload, {
    require: (specifier) => {
      assert.equal(specifier, "electron");
      return { contextBridge, ipcRenderer };
    },
  });

  assert.deepEqual(Object.keys(bridge), [
    "getStatus",
    "requestScreenApproval",
    "approveScreenCapture",
    "listScreens",
    "captureOneScreen",
    "transformCapturedFrame",
    "stopScreenCapture",
  ]);
  assert.deepEqual(await bridge.getStatus(), { mode: "LOCAL ONLY" });
  await bridge.requestScreenApproval();
  await bridge.approveScreenCapture(1);
  await bridge.listScreens();
  await bridge.captureOneScreen("screen:1:0");
  await bridge.transformCapturedFrame({ crop: null, masks: [], reviewed: true });
  await bridge.stopScreenCapture();
  assert.deepEqual(calls, [
    "godrick:status",
    "godrick:screen:request",
    "godrick:screen:approve",
    "godrick:screen:list",
    "godrick:screen:capture",
    "godrick:screen:transform",
    "godrick:screen:stop",
  ]);
});
