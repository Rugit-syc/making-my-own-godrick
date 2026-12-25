const assert = require("node:assert/strict");
const test = require("node:test");
const { normalizeCaptureEdits } = require("../src/capture-transform.cjs");

test("clips manual masks to selected crop coordinates", () => {
  assert.deepEqual(
    normalizeCaptureEdits(
      {
        crop: { x: 10, y: 20, width: 100, height: 80 },
        masks: [
          { x: 0, y: 0, width: 15, height: 30 },
          { x: 40, y: 50, width: 20, height: 20 },
        ],
        reviewed: true,
      },
      { width: 200, height: 160 },
    ),
    {
      crop: { x: 10, y: 20, width: 100, height: 80 },
      masks: [
        { x: 0, y: 0, width: 5, height: 10 },
        { x: 30, y: 30, width: 20, height: 20 },
      ],
    },
  );
});

test("requires explicit review and rejects malformed edit geometry", () => {
  const base = { crop: null, masks: [], reviewed: true };
  assert.throws(() => normalizeCaptureEdits({ ...base, reviewed: false }, { width: 10, height: 10 }), /Review the frame/);
  assert.throws(() => normalizeCaptureEdits({ ...base, extra: true }, { width: 10, height: 10 }), /unsupported fields/);
  assert.throws(
    () => normalizeCaptureEdits({ ...base, crop: { x: 9, y: 0, width: 2, height: 2 } }, { width: 10, height: 10 }),
    /exceeds the captured frame/,
  );
  assert.throws(
    () => normalizeCaptureEdits({ ...base, masks: Array(33).fill({ x: 0, y: 0, width: 1, height: 1 }) }, { width: 10, height: 10 }),
    /between 0 and 32/,
  );
});

test("uses full frame when crop is null", () => {
  assert.deepEqual(
    normalizeCaptureEdits({ crop: null, masks: [], reviewed: true }, { width: 20, height: 10 }),
    { crop: { x: 0, y: 0, width: 20, height: 10 }, masks: [] },
  );
});
