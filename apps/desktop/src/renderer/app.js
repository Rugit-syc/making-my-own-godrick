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
const screenCaption = document.getElementById("screen-caption");
const screenWorkspace = document.getElementById("screen-workspace");
const screenEditor = document.getElementById("screen-editor");
const annotationCanvas = document.getElementById("screen-annotations");
const annotationContext = annotationCanvas.getContext("2d");
const cropTool = document.getElementById("crop-tool");
const maskTool = document.getElementById("mask-tool");
const clearEdits = document.getElementById("clear-edits");
const reviewConfirm = document.getElementById("review-confirm");
const screenApply = document.getElementById("screen-apply");
let approvalTicket = null;
let screenOperation = 0;
let editTool = "crop";
let frameSize = null;
let cropSelection = null;
let maskSelections = [];
let draftSelection = null;

function setScreenMessage(message, state = "") {
  screenMessage.textContent = message;
  screenMessage.dataset.state = state;
}

function resetScreenControls(message) {
  frameSize = null;
  cropSelection = null;
  maskSelections = [];
  draftSelection = null;
  reviewConfirm.checked = false;
  screenEditor.hidden = true;
  screenWorkspace.hidden = true;
  screenImage.onload = null;
  screenImage.onerror = null;
  screenImage.removeAttribute("src");
  annotationCanvas.width = 0;
  annotationCanvas.height = 0;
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
  screenCaption.textContent = "LOCAL SAMPLE / MEMORY ONLY / CLEAR WITH STOP";
  screenApply.disabled = true;
  screenApply.textContent = "Apply crop and masks";
  document.getElementById("screen").textContent = "OFF";
  setScreenMessage(message);
}

function drawAnnotations() {
  if (!frameSize) return;
  annotationContext.clearRect(0, 0, frameSize.width, frameSize.height);
  for (const mask of maskSelections) {
    annotationContext.fillStyle = "#000";
    annotationContext.fillRect(mask.x, mask.y, mask.width, mask.height);
  }
  if (cropSelection) {
    annotationContext.save();
    annotationContext.strokeStyle = "#b8f2c9";
    annotationContext.lineWidth = Math.max(2, frameSize.width / 640);
    annotationContext.setLineDash([8, 5]);
    annotationContext.strokeRect(cropSelection.x, cropSelection.y, cropSelection.width, cropSelection.height);
    annotationContext.restore();
  }
  if (draftSelection) {
    annotationContext.save();
    annotationContext.strokeStyle = editTool === "mask" ? "#ffbf7a" : "#b8f2c9";
    annotationContext.lineWidth = Math.max(2, frameSize.width / 640);
    annotationContext.setLineDash([5, 4]);
    annotationContext.strokeRect(draftSelection.x, draftSelection.y, draftSelection.width, draftSelection.height);
    annotationContext.restore();
  }
}

function updateApplyState() {
  screenApply.disabled = !frameSize || !reviewConfirm.checked;
}

function canvasPoint(event) {
  const bounds = annotationCanvas.getBoundingClientRect();
  const x = Math.floor(((event.clientX - bounds.left) / bounds.width) * frameSize.width);
  const y = Math.floor(((event.clientY - bounds.top) / bounds.height) * frameSize.height);
  return {
    x: Math.max(0, Math.min(frameSize.width, x)),
    y: Math.max(0, Math.min(frameSize.height, y)),
  };
}

function rectangleFromPoints(first, last) {
  const x = Math.min(first.x, last.x);
  const y = Math.min(first.y, last.y);
  return { x, y, width: Math.abs(last.x - first.x), height: Math.abs(last.y - first.y) };
}

function chooseEditTool(tool) {
  editTool = tool;
  cropTool.setAttribute("aria-pressed", String(tool === "crop"));
  maskTool.setAttribute("aria-pressed", String(tool === "mask"));
  setScreenMessage(tool === "crop" ? "Drag to select crop region. No crop means full frame." : "Drag to mark a sensitive area for opaque black masking.");
}

function finishSelection(event) {
  if (!draftSelection || !frameSize) return;
  const selection = rectangleFromPoints(draftSelection.start, canvasPoint(event));
  draftSelection = null;
  if (selection.width < 2 || selection.height < 2) {
    drawAnnotations();
    return;
  }
  if (editTool === "crop") {
    cropSelection = selection;
  } else if (maskSelections.length < 32) {
    maskSelections.push(selection);
  } else {
    setScreenMessage("Maximum 32 manual masks. Clear selections to start again.", "error");
    drawAnnotations();
    return;
  }
  reviewConfirm.checked = false;
  updateApplyState();
  drawAnnotations();
  setScreenMessage(`Selection recorded. Crop: ${cropSelection ? "yes" : "full frame"}. Manual masks: ${maskSelections.length}. Review before applying.`);
}

function beginSelection(event) {
  if (!frameSize || event.button !== 0) return;
  const point = canvasPoint(event);
  draftSelection = { start: point, x: point.x, y: point.y, width: 0, height: 0 };
  annotationCanvas.setPointerCapture(event.pointerId);
}

function moveSelection(event) {
  if (!draftSelection) return;
  const rect = rectangleFromPoints(draftSelection.start, canvasPoint(event));
  draftSelection = { ...draftSelection, ...rect };
  drawAnnotations();
}

function loadRawFrame(sample, operation) {
  frameSize = null;
  cropSelection = null;
  maskSelections = [];
  draftSelection = null;
  reviewConfirm.checked = false;
  annotationCanvas.width = sample.width;
  annotationCanvas.height = sample.height;
  annotationCanvas.hidden = false;
  screenPreview.hidden = false;
  screenWorkspace.hidden = false;
  screenEditor.hidden = true;
  screenCaption.textContent = "UNREDACTED LOCAL FRAME / REVIEW BEFORE APPLY / CLEAR WITH STOP";
  screenImage.onload = () => {
    if (operation !== screenOperation) return;
    frameSize = { width: screenImage.naturalWidth, height: screenImage.naturalHeight };
    annotationCanvas.width = frameSize.width;
    annotationCanvas.height = frameSize.height;
    screenEditor.hidden = false;
    updateApplyState();
    drawAnnotations();
  };
  screenImage.onerror = () => {
    if (operation !== screenOperation) return;
    resetScreenControls("Could not display the local frame. Stop and request a new approval.");
  };
  screenImage.src = sample.image;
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
    screenCapture.textContent = "One frame used";
    screenCapture.disabled = true;
    screenImage.alt = `Unredacted local frame from ${sample.name}. Review it and apply manual masks before any future use.`;
    loadRawFrame(sample, operation);
    document.getElementById("screen").textContent = "LOCAL REVIEW";
    setScreenMessage("Unredacted frame is local and temporary. Select a crop and manually mask sensitive areas.", "success");
  } catch {
    if (operation !== screenOperation) return;
    screenCapture.disabled = false;
    screenCapture.textContent = "Capture one frame";
    setScreenMessage("Capture failed. No frame was saved or uploaded. Stop and request a new approval.", "error");
  }
}

async function applyFrameEdits() {
  if (!frameSize || !reviewConfirm.checked) return;
  const operation = ++screenOperation;
  screenApply.disabled = true;
  screenApply.textContent = "Applying edits…";
  try {
    const sample = await window.godrick.transformCapturedFrame({
      crop: cropSelection,
      masks: maskSelections,
      reviewed: true,
    });
    if (operation !== screenOperation) return;
    screenImage.onload = null;
    screenImage.onerror = null;
    screenImage.removeAttribute("src");
    frameSize = null;
    cropSelection = null;
    maskSelections = [];
    draftSelection = null;
    annotationCanvas.width = 0;
    annotationCanvas.height = 0;
    screenWorkspace.hidden = false;
    annotationCanvas.hidden = true;
    screenEditor.hidden = true;
    screenImage.alt = `Locally cropped frame with ${sample.redactionCount} manual black masks. No provider is connected.`;
    screenImage.src = sample.image;
    screenCaption.textContent = `LOCAL EDITED FRAME / ${sample.redactionCount} MANUAL MASKS / CLEAR WITH STOP`;
    document.getElementById("screen").textContent = "EDITED LOCAL";
    setScreenMessage("Crop and opaque masks applied locally. No automatic detector or model route exists.", "success");
  } catch {
    if (operation !== screenOperation) return;
    screenApply.disabled = !reviewConfirm.checked;
    screenApply.textContent = "Apply crop and masks";
    setScreenMessage("Could not apply edits. Check selections, review the frame, or Stop and recapture.", "error");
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
cropTool.addEventListener("click", () => chooseEditTool("crop"));
maskTool.addEventListener("click", () => chooseEditTool("mask"));
clearEdits.addEventListener("click", () => {
  cropSelection = null;
  maskSelections = [];
  draftSelection = null;
  reviewConfirm.checked = false;
  updateApplyState();
  drawAnnotations();
  setScreenMessage("Crop and manual masks cleared. Review frame before applying edits.");
});
reviewConfirm.addEventListener("change", updateApplyState);
screenApply.addEventListener("click", applyFrameEdits);
annotationCanvas.addEventListener("pointerdown", beginSelection);
annotationCanvas.addEventListener("pointermove", moveSelection);
annotationCanvas.addEventListener("pointerup", finishSelection);
annotationCanvas.addEventListener("pointercancel", () => {
  draftSelection = null;
  drawAnnotations();
});

resetScreenControls("Screen capture is off.");
renderStatus();
