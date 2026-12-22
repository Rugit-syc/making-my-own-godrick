const fields = ["mode", "network", "provider", "screen", "microphone", "input"];

async function renderStatus() {
  try {
    const status = await window.godrick.getStatus();
    for (const field of fields) {
      document.getElementById(field).textContent = status[field];
    }
  } catch {
    document.body.dataset.state = "unavailable";
    document.getElementById("mode").textContent = "OFFLINE";
  }
}

renderStatus();
