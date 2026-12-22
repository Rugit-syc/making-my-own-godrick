const MAX_TEXT_LENGTH = 1000;
const TARGET_ID = /^[A-Za-z0-9_-]{1,128}$/;
const MOUSE_BUTTONS = new Set(["left", "right"]);

function invalid() {
  throw new TypeError("Invalid action request.");
}

function exactKeys(value, expected) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const actual = Object.keys(value).sort();
  return actual.length === expected.length && actual.every((key, i) => key === expected[i]);
}

function normalizeActionRequest(request) {
  if (!exactKeys(request, ["action", "frameId", "targetId"])) return invalid();
  if (!Number.isSafeInteger(request.frameId) || request.frameId < 1) return invalid();
  if (typeof request.targetId !== "string" || !TARGET_ID.test(request.targetId)) return invalid();

  let action;
  if (request.action?.kind === "click") {
    if (!exactKeys(request.action, ["button", "kind", "x", "y"])) return invalid();
    if (!Number.isInteger(request.action.x) || request.action.x < 0 || request.action.x > 1000) return invalid();
    if (!Number.isInteger(request.action.y) || request.action.y < 0 || request.action.y > 1000) return invalid();
    if (!MOUSE_BUTTONS.has(request.action.button)) return invalid();
    action = Object.freeze({
      kind: "click",
      x: request.action.x,
      y: request.action.y,
      button: request.action.button,
    });
  } else if (request.action?.kind === "type") {
    if (!exactKeys(request.action, ["kind", "text"])) return invalid();
    if (
      typeof request.action.text !== "string" ||
      request.action.text.trim().length === 0 ||
      request.action.text.length > MAX_TEXT_LENGTH ||
      /[\u0000-\u001f\u007f]/.test(request.action.text)
    )
      return invalid();
    action = Object.freeze({ kind: "type", text: request.action.text });
  } else {
    return invalid();
  }

  return Object.freeze({
    frameId: request.frameId,
    targetId: request.targetId,
    action,
    requiresApproval: true,
    dispatchable: false,
  });
}

module.exports = { normalizeActionRequest };
