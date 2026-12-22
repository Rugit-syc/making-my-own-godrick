const assert = require("node:assert/strict");
const test = require("node:test");
const { normalizeActionRequest } = require("../src/action-contract.cjs");

test("normalizes frame-bound click requests but never makes them dispatchable", () => {
  const normalized = normalizeActionRequest({
    frameId: 7,
    targetId: "window_3",
    action: { kind: "click", x: 0, y: 1000, button: "left" },
  });
  assert.deepEqual(normalized, {
    frameId: 7,
    targetId: "window_3",
    action: { kind: "click", x: 0, y: 1000, button: "left" },
    requiresApproval: true,
    dispatchable: false,
  });
  assert.equal(Object.isFrozen(normalized), true);
  assert.equal(Object.isFrozen(normalized.action), true);
});

test("normalizes bounded single-line typing requests", () => {
  const text = "A".repeat(1000);
  const normalized = normalizeActionRequest({
    frameId: 1,
    targetId: "field-1",
    action: { kind: "type", text },
  });
  assert.equal(normalized.action.text, text);
  assert.equal(normalized.requiresApproval, true);
  assert.equal(normalized.dispatchable, false);
});

test("rejects invalid identifiers, unknown fields, unsupported actions, and unsafe input", () => {
  const base = {
    frameId: 1,
    targetId: "field-1",
    action: { kind: "type", text: "hello" },
  };
  for (const request of [
    { ...base, frameId: 0 },
    { ...base, frameId: 1.5 },
    { ...base, targetId: "bad target" },
    { ...base, extra: true },
    { ...base, action: { kind: "key", key: "enter" } },
    { ...base, action: { kind: "type", text: "send\nnow" } },
    { ...base, action: { kind: "type", text: "A".repeat(1001) } },
    { ...base, action: { kind: "click", x: 1001, y: 5, button: "left" } },
  ]) {
    assert.throws(() => normalizeActionRequest(request), /Invalid action request/);
  }
});
