function statusSnapshot(screen = "OFF") {
  return {
    mode: "LOCAL ONLY",
    network: "BLOCKED",
    provider: "NONE",
    screen,
    microphone: "OFF",
    input: "DISABLED",
  };
}

module.exports = { statusSnapshot };
