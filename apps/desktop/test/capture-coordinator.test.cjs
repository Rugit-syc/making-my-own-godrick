const assert = require("node:assert/strict");
const test = require("node:test");
const { CaptureCoordinator } = require("../src/capture-coordinator.cjs");
const { createCaptureContract } = require("../src/capture-contract.cjs");

function mockCapturer(sources) {
  const calls = [];
  return {
    calls,
    async getSources(options) {
      calls.push(options);
      return sources;
    },
  };
}

test("requires approval, lists without thumbnails, and returns one local image", async () => {
  const capturer = mockCapturer([
    { id: "screen:1:0", name: "Display 1", thumbnail: { toDataURL: () => "data:image/png;base64,AA==" } },
  ]);
  const capture = new CaptureCoordinator(capturer, createCaptureContract());
  await assert.rejects(capture.listScreens(), /Approve local screen capture first/);
  assert.deepEqual(capture.snapshot(), { phase: "off", generation: 0, captureActive: false });

  const ticket = capture.requestApproval();
  assert.equal(capture.approve(ticket), true);
  assert.deepEqual(await capture.listScreens(), [{ id: "screen:1:0", name: "Display 1" }]);
  assert.deepEqual(capturer.calls[0], { types: ["screen"], thumbnailSize: { width: 0, height: 0 } });

  assert.deepEqual(await capture.captureOne("screen:1:0"), {
    name: "Display 1",
    image: "data:image/png;base64,AA==",
  });
  assert.deepEqual(capturer.calls[1], { types: ["screen"], thumbnailSize: { width: 1280, height: 720 } });
});

test("rejects stale or unlisted screens and refuses capture after Stop", async () => {
  const capturer = mockCapturer([{ id: "screen:1:0", name: "Display 1", thumbnail: { toDataURL: () => "data:image/png;base64,AA==" } }]);
  const capture = new CaptureCoordinator(capturer, createCaptureContract());
  const ticket = capture.requestApproval();
  capture.approve(ticket);
  await capture.listScreens();
  await assert.rejects(capture.captureOne("screen:2:0"), /Choose a current screen/);
  capture.stop();
  await assert.rejects(capture.captureOne("screen:1:0"), /Approve local screen capture first/);
});

test("one approval returns at most one frame", async () => {
  const capturer = mockCapturer([
    { id: "screen:1:0", name: "Display 1", thumbnail: { toDataURL: () => "data:image/png;base64,AA==" } },
  ]);
  const capture = new CaptureCoordinator(capturer, createCaptureContract());
  const ticket = capture.requestApproval();
  capture.approve(ticket);
  await capture.listScreens();
  await capture.captureOne("screen:1:0");
  await assert.rejects(capture.captureOne("screen:1:0"), /approval was already used/);
});

test("Stop during source enumeration discards results", async () => {
  let finish;
  const capturer = {
    getSources: () => new Promise((resolve) => (finish = resolve)),
  };
  const capture = new CaptureCoordinator(capturer, createCaptureContract());
  const ticket = capture.requestApproval();
  capture.approve(ticket);
  const pending = capture.listScreens();
  capture.stop();
  finish([{ id: "screen:1:0", name: "Display 1" }]);
  await assert.rejects(pending, /Screen capture was stopped/);
});
