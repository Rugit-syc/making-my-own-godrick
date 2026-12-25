const SCREEN_NAMES = { width: 0, height: 0 };
const SCREEN_SAMPLE = { width: 1280, height: 720 };

class CaptureCoordinator {
  constructor(desktopCapturer, contract) {
    this.desktopCapturer = desktopCapturer;
    this.contract = contract;
    this.sources = new Map();
    this.capturedGeneration = null;
    this.captureInFlight = null;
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
      this.capturedGeneration = generation;
      return { name: selected.name, image };
    } finally {
      if (this.captureInFlight === generation) this.captureInFlight = null;
    }
  }

  snapshot() {
    return this.contract.snapshot();
  }

  stop() {
    this.sources.clear();
    this.capturedGeneration = null;
    this.contract.stop();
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
