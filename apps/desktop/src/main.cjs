const path = require("node:path");
const { app, BrowserWindow, ipcMain, session } = require("electron");
const { installContentsGuards, installSessionGuards } = require("./security-boundary.cjs");
const { statusSnapshot } = require("./status.cjs");

const rendererRoot = path.join(__dirname, "renderer");
const entryFile = path.join(rendererRoot, "index.html");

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
  window.loadFile(entryFile);
}

ipcMain.handle("godrick:status", () => statusSnapshot());

app.whenReady().then(() => {
  installSessionGuards(session.defaultSession, rendererRoot);
  installContentsGuards(app, entryFile);
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => app.quit());
