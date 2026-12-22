const fields = ["mode", "network", "provider", "screen", "microphone", "input"];
const screenRequest = document.getElementById("screen-request");
const screenApprove = document.getElementById("screen-approve");
const screenSelectLabel = document.getElementById("screen-select-label");
const screenSelect = document.getElementById("screen-select");
const screenCapture = document.getElementById("screen-capture");
const screenStop = document.getElementById("screen-stop");
const screenMessage = document.getElementById("screen-message");
const screenPreview = document.getElementById("screen-preview");
const screenImage = document.getElementById("screen-image");
let approvalTicket = null;
let screenOperation = 0;

function setScreenMessage(message, state = "") {
  screenMessage.textContent = message;
  screenMessage.dataset.state = state;
}

function resetScreenControls(message) {
  approvalTicket = null;
  screenRequest.hidden = false;
  screenRequest.disabled = false;
  screenApprove.hidden = true;
  screenApprove.disabled = true;
  screenSelectLabel.hidden = true;
  screenSelect.hidden = true;
  screenSelect.disabled = true;
  screenSelect.replaceChildren();
  screenCapture.hidden = true;
  screenCapture.disabled = true;
  screenCapture.textContent = "Capture one frame";
  screenStop.disabled = true;
  screenStop.textContent = "Stop and clear";
  screenPreview.hidden = true;
  screenImage.removeAttribute("src");
  document.getElementById("screen").textContent = "OFF";
  setScreenMessage(message);
}

async function renderStatus() {
  try {
    const status = await window.godrick.getStatus();
    for (const field of fields) {
      if (field === "screen" && screenOperation !== 0) continue;
      document.getElementById(field).textContent = status[field];
    }
  } catch {
    document.body.dataset.state = "unavailable";
    document.getElementById("mode").textContent = "OFFLINE";
  }
}

async function requestScreenApproval() {
  const operation = ++screenOperation;
  screenRequest.disabled = true;
  screenRequest.textContent = "Requesting approval…";
  screenStop.disabled = false;
  setScreenMessage("Review the next step. No screen pixels were captured.");
  try {
    const ticket = await window.godrick.requestScreenApproval();
    if (operation !== screenOperation) return;
    approvalTicket = ticket;
    screenRequest.hidden = true;
    screenRequest.textContent = "Request one-frame approval";
    screenApprove.hidden = false;
    screenApprove.disabled = false;
    document.getElementById("screen").textContent = "AWAITING APPROVAL";
    setScreenMessage("Approve one local frame, or Stop and clear to cancel.");
  } catch {
    if (operation !== screenOperation) return;
    screenRequest.disabled = false;
    screenRequest.textContent = "Request one-frame approval";
    setScreenMessage("Could not request approval. Retry, or close and reopen GODRICK.", "error");
  }
}

async function approveAndListScreens() {
  const operation = ++screenOperation;
  screenApprove.disabled = true;
  screenApprove.textContent = "Loading screens…";
  setScreenMessage("Loading display names without thumbnails…");
  try {
    const approved = await window.godrick.approveScreenCapture(approvalTicket);
    if (operation !== screenOperation) return;
    if (!approved) throw new Error("Approval expired.");
    const screens = await window.godrick.listScreens();
    if (operation !== screenOperation) return;

    screenSelect.replaceChildren(
      ...screens.map((screen) => {
        const option = document.createElement("option");
        option.value = screen.id;
        option.textContent = screen.name;
        return option;
      }),
    );
    screenApprove.hidden = true;
    screenApprove.textContent = "Approve local capture";
    screenSelectLabel.hidden = false;
    screenSelect.hidden = false;
    screenSelect.disabled = false;
    screenCapture.hidden = false;
    screenCapture.disabled = screens.length === 0;
    document.getElementById("screen").textContent = "APPROVED";
    setScreenMessage("Choose a display. No screen pixels have been captured yet.", "success");
  } catch {
    if (operation !== screenOperation) return;
    screenApprove.hidden = true;
    screenApprove.textContent = "Approve local capture";
    setScreenMessage("Could not list displays. Stop and request approval again.", "error");
  }
}

async function captureOneScreen() {
  const operation = ++screenOperation;
  screenCapture.disabled = true;
  screenCapture.textContent = "Capturing…";
  screenStop.disabled = false;
  setScreenMessage("Capturing one frame locally…");
  try {
    const sample = await window.godrick.captureOneScreen(screenSelect.value);
    if (operation !== screenOperation) return;
    screenImage.src = sample.image;
    screenImage.alt = `One local screen frame from ${sample.name}. It is not uploaded or saved.`;
    screenPreview.hidden = false;
    screenCapture.textContent = "One frame used";
    document.getElementById("screen").textContent = "SAMPLE READY";
    setScreenMessage("One frame is shown locally. Stop and clear removes it from this window.", "success");
  } catch {
    if (operation !== screenOperation) return;
    screenCapture.disabled = false;
    screenCapture.textContent = "Capture one frame";
    setScreenMessage("Capture failed. No frame was saved or uploaded. Stop and request a new approval.", "error");
  }
}

async function stopScreenCapture() {
  screenOperation++;
  screenStop.disabled = true;
  screenStop.textContent = "Stopping…";
  try {
    await window.godrick.stopScreenCapture();
    resetScreenControls("Screen stopped. The local preview was cleared.");
  } catch {
    screenStop.disabled = false;
    screenStop.textContent = "Stop and clear";
    setScreenMessage("Could not clear screen state. Close and reopen GODRICK.", "error");
  }
}

screenRequest.addEventListener("click", requestScreenApproval);
screenApprove.addEventListener("click", approveAndListScreens);
screenCapture.addEventListener("click", captureOneScreen);
screenStop.addEventListener("click", stopScreenCapture);

resetScreenControls("Screen capture is off.");
renderStatus();
