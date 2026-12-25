const path = require("node:path");
const { app, BrowserWindow, desktopCapturer, ipcMain, nativeImage, session } = require("electron");
const { createCaptureContract } = require("./capture-contract.cjs");
const { CaptureCoordinator } = require("./capture-coordinator.cjs");
const { installContentsGuards, installSessionGuards } = require("./security-boundary.cjs");
const { isAllowedNavigation } = require("./network-policy.cjs");
const { statusSnapshot } = require("./status.cjs");

const rendererRoot = path.join(__dirname, "renderer");
const entryFile = path.join(rendererRoot, "index.html");
const capture = new CaptureCoordinator(desktopCapturer, createCaptureContract(), nativeImage);

function currentStatus() {
  return statusSnapshot(capture.snapshot().phase.toUpperCase());
}

function assertTrustedRenderer(event) {
  if (!event.senderFrame || !isAllowedNavigation(event.senderFrame.url, entryFile)) {
    throw new Error("Untrusted renderer.");
  }
}

function createWindow() {
  const window = new BrowserWindow({
    width: 980,
    height: 680,
    minWidth: 720,
    minHeight: 520,
    title: "GODRICK",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      devTools: false,
    },
  });
  window.on("closed", () => capture.stop());
  window.loadFile(entryFile);
}

ipcMain.handle("godrick:status", () => currentStatus());
ipcMain.handle("godrick:screen:request", (event) => {
  assertTrustedRenderer(event);
  return capture.requestApproval();
});
ipcMain.handle("godrick:screen:approve", (event, ticket) => {
  assertTrustedRenderer(event);
  return capture.approve(ticket);
});
ipcMain.handle("godrick:screen:list", (event) => {
  assertTrustedRenderer(event);
  return capture.listScreens();
});
ipcMain.handle("godrick:screen:capture", (event, sourceId) => {
  assertTrustedRenderer(event);
  return capture.captureOne(sourceId);
});
ipcMain.handle("godrick:screen:transform", (event, edits) => {
  assertTrustedRenderer(event);
  return capture.transformCapturedFrame(edits);
});
ipcMain.handle("godrick:screen:stop", (event) => {
  assertTrustedRenderer(event);
  capture.stop();
  return currentStatus();
});

app.whenReady().then(() => {
  installSessionGuards(session.defaultSession, rendererRoot);
  installContentsGuards(app, entryFile);
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => app.quit());
app.on("before-quit", () => capture.stop());
