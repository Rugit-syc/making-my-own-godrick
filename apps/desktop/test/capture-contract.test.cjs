const assert = require("node:assert/strict");
const test = require("node:test");
const { createCaptureContract } = require("../src/capture-contract.cjs");

test("capture starts off and approval never starts capture", () => {
  const capture = createCaptureContract();
  assert.deepEqual(capture.snapshot(), {
    phase: "off",
    generation: 0,
    captureActive: false,
  });

  const ticket = capture.requestApproval();
  assert.equal(capture.isApproved(), false);
  assert.equal(capture.snapshot().captureActive, false);
  assert.equal(capture.approve(ticket), true);
  assert.equal(capture.isApproved(), true);
  assert.equal(capture.snapshot().captureActive, false);
});

test("stop invalidates stale capture approval tickets", () => {
  const capture = createCaptureContract();
  const staleTicket = capture.requestApproval();
  capture.stop();
  assert.equal(capture.approve(staleTicket), false);
  assert.equal(capture.isApproved(), false);
  assert.equal(capture.snapshot().captureActive, false);
});

test("a second approval request cannot replace a pending request", () => {
  const capture = createCaptureContract();
  capture.requestApproval();
  assert.throws(() => capture.requestApproval(), /already pending or granted/);
});
