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

function mockThumbnail(dataUrl = "data:image/png;base64,AA==", size = { width: 1280, height: 720 }) {
  return {
    toDataURL: () => dataUrl,
    getSize: () => size,
    isEmpty: () => false,
    toBitmap: () => Buffer.alloc(size.width * size.height * 4, 255),
    crop(rect) {
      this.cropRect = rect;
      return mockThumbnail(dataUrl, { width: rect.width, height: rect.height });
    },
  };
}

function mockNativeImage(onCreate = () => {}) {
  return {
    createFromBitmap(bitmap, options) {
      onCreate(bitmap, options);
      return { isEmpty: () => false, toPNG: () => Buffer.from("flattened-png") };
    },
  };
}

test("requires approval, lists without thumbnails, and returns one local image", async () => {
  const capturer = mockCapturer([
    { id: "screen:1:0", name: "Display 1", thumbnail: mockThumbnail() },
  ]);
  const capture = new CaptureCoordinator(capturer, createCaptureContract(), mockNativeImage());
  await assert.rejects(capture.listScreens(), /Approve local screen capture first/);
  assert.deepEqual(capture.snapshot(), { phase: "off", generation: 0, captureActive: false });

  const ticket = capture.requestApproval();
  assert.equal(capture.approve(ticket), true);
  assert.deepEqual(await capture.listScreens(), [{ id: "screen:1:0", name: "Display 1" }]);
  assert.deepEqual(capturer.calls[0], { types: ["screen"], thumbnailSize: { width: 0, height: 0 } });

  assert.deepEqual(await capture.captureOne("screen:1:0"), {
    name: "Display 1",
    image: "data:image/png;base64,AA==",
    width: 1280,
    height: 720,
  });
  assert.deepEqual(capturer.calls[1], { types: ["screen"], thumbnailSize: { width: 1280, height: 720 } });
});

test("rejects stale or unlisted screens and refuses capture after Stop", async () => {
  const capturer = mockCapturer([{ id: "screen:1:0", name: "Display 1", thumbnail: mockThumbnail() }]);
  const capture = new CaptureCoordinator(capturer, createCaptureContract(), mockNativeImage());
  const ticket = capture.requestApproval();
  capture.approve(ticket);
  await capture.listScreens();
  await assert.rejects(capture.captureOne("screen:2:0"), /Choose a current screen/);
  capture.stop();
  await assert.rejects(capture.captureOne("screen:1:0"), /Approve local screen capture first/);
});

test("one approval returns at most one frame", async () => {
  const capturer = mockCapturer([
    { id: "screen:1:0", name: "Display 1", thumbnail: mockThumbnail() },
  ]);
  const capture = new CaptureCoordinator(capturer, createCaptureContract(), mockNativeImage());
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
  const capture = new CaptureCoordinator(capturer, createCaptureContract(), mockNativeImage());
  const ticket = capture.requestApproval();
  capture.approve(ticket);
  const pending = capture.listScreens();
  capture.stop();
  finish([{ id: "screen:1:0", name: "Display 1" }]);
  await assert.rejects(pending, /Screen capture was stopped/);
});

test("Stop during frame sampling discards the late frame", async () => {
  let finish;
  let sampled = false;
  const capturer = {
    getSources: (options) => {
      if (options.thumbnailSize.width === 0) {
        return Promise.resolve([{ id: "screen:1:0", name: "Display 1" }]);
      }
      return new Promise((resolve) => (finish = resolve));
    },
  };
  const capture = new CaptureCoordinator(capturer, createCaptureContract(), mockNativeImage());
  const ticket = capture.requestApproval();
  capture.approve(ticket);
  await capture.listScreens();

  const pending = capture.captureOne("screen:1:0");
  capture.stop();
  finish([
    {
      id: "screen:1:0",
      thumbnail: {
        toDataURL() {
          sampled = true;
          return "data:image/png;base64,AA==";
        },
        getSize: () => ({ width: 1280, height: 720 }),
      },
    },
  ]);

  await assert.rejects(pending, /Screen capture was stopped/);
  assert.equal(sampled, false);
});

test("applies a reviewed crop and opaque masks, then drops the raw frame", async () => {
  const thumbnail = mockThumbnail();
  let flattenedBitmap;
  let flattenedSize;
  const capturer = mockCapturer([{ id: "screen:1:0", name: "Display 1", thumbnail }]);
  const capture = new CaptureCoordinator(capturer, createCaptureContract(), mockNativeImage((bitmap, size) => {
    flattenedBitmap = Buffer.from(bitmap);
    flattenedSize = size;
  }));
  const ticket = capture.requestApproval();
  capture.approve(ticket);
  await capture.listScreens();
  await capture.captureOne("screen:1:0");

  const edits = {
    crop: { x: 100, y: 50, width: 400, height: 300 },
    masks: [{ x: 120, y: 70, width: 80, height: 40 }],
    reviewed: true,
  };
  const result = capture.transformCapturedFrame(edits);

  assert.deepEqual(thumbnail.cropRect, edits.crop);
  assert.deepEqual(flattenedSize, { width: 400, height: 300 });
  assert.deepEqual([...flattenedBitmap.subarray((20 * 400 + 20) * 4, (20 * 400 + 20) * 4 + 4)], [0, 0, 0, 255]);
  assert.deepEqual([...flattenedBitmap.subarray(0, 4)], [255, 255, 255, 255]);
  assert.deepEqual(result, {
    name: "Display 1",
    image: `data:image/png;base64,${Buffer.from("flattened-png").toString("base64")}`,
    width: 400,
    height: 300,
    redactionCount: 1,
  });
  assert.equal(capture.frame, null);
  assert.throws(() => capture.transformCapturedFrame(edits), /Capture a current frame/);
});

test("Stop drops an unedited raw frame and blocks later transforms", async () => {
  const capturer = mockCapturer([{ id: "screen:1:0", name: "Display 1", thumbnail: mockThumbnail() }]);
  const capture = new CaptureCoordinator(capturer, createCaptureContract(), mockNativeImage());
  const ticket = capture.requestApproval();
  capture.approve(ticket);
  await capture.listScreens();
  await capture.captureOne("screen:1:0");
  assert.ok(capture.frame);

  capture.stop();

  assert.equal(capture.frame, null);
  assert.throws(
    () => capture.transformCapturedFrame({ crop: null, masks: [], reviewed: true }),
    /Approve local screen capture first/,
  );
});
