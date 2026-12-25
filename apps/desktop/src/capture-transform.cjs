const RECT_FIELDS = ["height", "width", "x", "y"];
const MAX_REDACTIONS = 32;

function normalizeRect(value, bounds, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${label} must be a rectangle.`);
  }
  const keys = Object.keys(value).sort();
  if (keys.length !== RECT_FIELDS.length || keys.some((key, index) => key !== RECT_FIELDS[index])) {
    throw new Error(`${label} has unsupported fields.`);
  }
  const { x, y, width, height } = value;
  if (![x, y, width, height].every(Number.isSafeInteger) || x < 0 || y < 0 || width < 1 || height < 1) {
    throw new Error(`${label} has invalid coordinates.`);
  }
  if (x + width > bounds.width || y + height > bounds.height) {
    throw new Error(`${label} exceeds the captured frame.`);
  }
  return { x, y, width, height };
}

function normalizeCaptureEdits(edits, size) {
  if (!edits || typeof edits !== "object" || Array.isArray(edits)) {
    throw new Error("Review and edit details are required.");
  }
  const keys = Object.keys(edits).sort();
  if (keys.join(",") !== "crop,masks,reviewed") throw new Error("Edit details have unsupported fields.");
  if (!Number.isSafeInteger(size?.width) || !Number.isSafeInteger(size?.height) || size.width < 1 || size.height < 1) {
    throw new Error("Captured frame size is invalid.");
  }
  if (edits.reviewed !== true) throw new Error("Review the frame before applying edits.");
  if (!Array.isArray(edits.masks) || edits.masks.length > MAX_REDACTIONS) {
    throw new Error(`Use between 0 and ${MAX_REDACTIONS} manual redactions.`);
  }
  const crop = edits.crop === null ? { x: 0, y: 0, width: size.width, height: size.height } : normalizeRect(edits.crop, size, "Crop");
  const masks = edits.masks.map((mask, index) => normalizeRect(mask, size, `Redaction ${index + 1}`));
  const clippedMasks = masks.flatMap((mask) => {
    const left = Math.max(mask.x, crop.x);
    const top = Math.max(mask.y, crop.y);
    const right = Math.min(mask.x + mask.width, crop.x + crop.width);
    const bottom = Math.min(mask.y + mask.height, crop.y + crop.height);
    if (right <= left || bottom <= top) return [];
    return [{ x: left - crop.x, y: top - crop.y, width: right - left, height: bottom - top }];
  });
  return { crop, masks: clippedMasks };
}

module.exports = { normalizeCaptureEdits };
