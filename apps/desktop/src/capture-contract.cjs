function createCaptureContract() {
  let phase = "off";
  let generation = 0;

  function snapshot() {
    return Object.freeze({
      phase,
      generation,
      captureActive: false,
    });
  }

  return Object.freeze({
    snapshot,
    requestApproval() {
      if (phase !== "off") throw new Error("Capture approval is already pending or granted.");
      generation++;
      phase = "awaiting-approval";
      return generation;
    },
    approve(ticket) {
      if (phase !== "awaiting-approval" || ticket !== generation) return false;
      phase = "approved";
      return true;
    },
    stop() {
      generation++;
      phase = "off";
    },
    isApproved() {
      return phase === "approved";
    },
  });
}

module.exports = { createCaptureContract };
