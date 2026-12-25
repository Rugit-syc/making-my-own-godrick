const SCREEN_NAMES = { width: 0, height: 0 };
const SCREEN_SAMPLE = { width: 1280, height: 720 };
const { normalizeCaptureEdits } = require("./capture-transform.cjs");

class CaptureCoordinator {
  constructor(desktopCapturer, contract, nativeImage) {
    this.desktopCapturer = desktopCapturer;
    this.contract = contract;
    this.nativeImage = nativeImage;
    this.sources = new Map();
    this.capturedGeneration = null;
    this.captureInFlight = null;
    this.frame = null;
  }

  requestApproval() {
    return this.contract.requestApproval();
  }

  approve(ticket) {
    return this.contract.approve(ticket);
  }

  async listScreens() {
    this.requireApproval();
    const generation = this.contract.snapshot().generation;
    const sources = await this.desktopCapturer.getSources({
      types: ["screen"],
      thumbnailSize: SCREEN_NAMES,
    });
    this.requireCurrentApproval(generation);
    this.sources.clear();
    const screens = sources
      .filter((source) => typeof source.id === "string" && typeof source.name === "string")
      .map((source) => {
        this.sources.set(source.id, { name: source.name, generation });
        return { id: source.id, name: source.name };
      });
    if (screens.length === 0) throw new Error("No screen is available. Check desktop permissions and retry.");
    return screens;
  }

  async captureOne(sourceId) {
    this.requireApproval();
    const generation = this.contract.snapshot().generation;
    const selected = this.sources.get(sourceId);
    if (!selected || selected.generation !== generation) {
      throw new Error("Choose a current screen, then retry.");
    }
    if (this.capturedGeneration === generation || this.captureInFlight === generation) {
      throw new Error("This approval was already used. Stop and request a new one-frame capture.");
    }

    this.captureInFlight = generation;
    try {
      const sources = await this.desktopCapturer.getSources({
        types: ["screen"],
        thumbnailSize: SCREEN_SAMPLE,
      });
      this.requireCurrentApproval(generation);
      const source = sources.find((candidate) => candidate.id === sourceId);
      if (!source || typeof source.thumbnail?.toDataURL !== "function") {
        this.sources.clear();
        throw new Error("Screen changed. Refresh the screen list and retry.");
      }

      const image = source.thumbnail.toDataURL();
      if (typeof image !== "string" || !image.startsWith("data:image/")) {
        throw new Error("Electron returned an invalid local screen sample.");
      }
      const size = source.thumbnail.getSize();
      if (!Number.isSafeInteger(size?.width) || !Number.isSafeInteger(size?.height) || size.width < 1 || size.height < 1) {
        throw new Error("Electron returned an invalid screen size.");
      }
      this.capturedGeneration = generation;
      this.frame = { generation, image: source.thumbnail, name: selected.name, size };
      return { name: selected.name, image, width: size.width, height: size.height };
    } finally {
      if (this.captureInFlight === generation) this.captureInFlight = null;
    }
  }

  transformCapturedFrame(edits) {
    this.requireApproval();
    const generation = this.contract.snapshot().generation;
    if (!this.frame || this.frame.generation !== generation) {
      throw new Error("Capture a current frame before applying edits.");
    }

    const normalized = normalizeCaptureEdits(edits, this.frame.size);
    const cropped = this.frame.image.crop(normalized.crop);
    if (!cropped || cropped.isEmpty()) throw new Error("The selected crop is empty.");
    const bitmap = cropped.toBitmap();
    const pixelCount = normalized.crop.width * normalized.crop.height;
    if (!Buffer.isBuffer(bitmap) || bitmap.length !== pixelCount * 4) {
      throw new Error("Electron returned an unsupported bitmap format.");
    }
    for (const mask of normalized.masks) {
      for (let y = mask.y; y < mask.y + mask.height; y++) {
        for (let x = mask.x; x < mask.x + mask.width; x++) {
          const offset = (y * normalized.crop.width + x) * 4;
          bitmap[offset] = 0;
          bitmap[offset + 1] = 0;
          bitmap[offset + 2] = 0;
          bitmap[offset + 3] = 255;
        }
      }
    }
    const flattened = this.nativeImage.createFromBitmap(bitmap, {
      width: normalized.crop.width,
      height: normalized.crop.height,
    });
    if (!flattened || flattened.isEmpty()) throw new Error("Could not apply local image edits.");
    const png = flattened.toPNG();
    if (!Buffer.isBuffer(png) || png.length === 0) throw new Error("Could not encode the edited frame.");

    const result = {
      name: this.frame.name,
      image: `data:image/png;base64,${png.toString("base64")}`,
      width: normalized.crop.width,
      height: normalized.crop.height,
      redactionCount: normalized.masks.length,
    };
    this.frame = null;
    return result;
  }

  snapshot() {
    return this.contract.snapshot();
  }

  stop() {
    this.sources.clear();
    this.capturedGeneration = null;
    this.contract.stop();
    this.frame = null;
  }

  isApproved() {
    return this.contract.isApproved();
  }

  requireApproval() {
    if (!this.contract.isApproved()) throw new Error("Approve local screen capture first.");
  }

  requireCurrentApproval(generation) {
    if (!this.contract.isApproved() || this.contract.snapshot().generation !== generation) {
      throw new Error("Screen capture was stopped. Request approval again.");
    }
  }
}

module.exports = { CaptureCoordinator };
