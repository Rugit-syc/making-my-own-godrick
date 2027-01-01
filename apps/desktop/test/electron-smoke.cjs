const assert = require("node:assert/strict");
const http = require("node:http");
const path = require("node:path");
const { app, BrowserWindow, ipcMain, nativeImage, session } = require("electron");
const { CaptureCoordinator } = require("../src/capture-coordinator.cjs");
const { createCaptureContract } = require("../src/capture-contract.cjs");
const { installContentsGuards, installSessionGuards } = require("../src/security-boundary.cjs");
const { statusSnapshot } = require("../src/status.cjs");

const rendererRoot = path.resolve(__dirname, "../src/renderer");
const entryFile = path.join(rendererRoot, "index.html");

async function listen(server) {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  return server.address().port;
}

app.on("window-all-closed", () => {});

async function run() {
  let window;
  let server;
  let requests = 0;
  try {
    await app.whenReady();
    installSessionGuards(session.defaultSession, rendererRoot);
    installContentsGuards(app, entryFile);
    ipcMain.handle("godrick:status", () => statusSnapshot());

    server = http.createServer((_request, response) => {
      requests++;
      response.end("unexpected request");
    });
    const port = await listen(server);

    window = new BrowserWindow({
      show: false,
      webPreferences: {
        preload: path.join(__dirname, "../src/preload.cjs"),
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        webSecurity: true,
        allowRunningInsecureContent: false,
        devTools: false,
      },
    });
    await window.loadFile(entryFile);
    const status = await window.webContents.executeJavaScript("window.godrick.getStatus()");
    assert.deepEqual(status, statusSnapshot());

    await assert.rejects(
      session.defaultSession.fetch(`http://127.0.0.1:${port}/must-not-arrive`, {
        signal: AbortSignal.timeout(3000),
      }),
    );
    await assert.rejects(
      session.defaultSession.fetch("https://godrick-network-block.invalid/probe", {
        signal: AbortSignal.timeout(3000),
      }),
      /ERR_BLOCKED_BY_CLIENT/,
    );
    await new Promise((resolve) => setTimeout(resolve, 25));
    assert.equal(requests, 0, "session request reached local HTTP server");

    const sourceDataUrl = await window.webContents.executeJavaScript(
      '(() => { const canvas = document.createElement("canvas"); canvas.width = 4; canvas.height = 4; const context = canvas.getContext("2d"); context.fillStyle = "#fff"; context.fillRect(0, 0, 4, 4); return canvas.toDataURL("image/png"); })()',
    );
    await window.webContents.executeJavaScript(
      `new Promise((resolve, reject) => { const image = new Image(); image.onload = () => resolve(true); image.onerror = () => reject(new Error("CSP blocked local image data")); image.src = ${JSON.stringify(sourceDataUrl)}; })`,
    );
    const sourceImage = nativeImage.createFromDataURL(sourceDataUrl);
    const coordinator = new CaptureCoordinator(
      { getSources: async () => [{ id: "screen:1:0", name: "Display 1", thumbnail: sourceImage }] },
      createCaptureContract(),
      nativeImage,
    );
    const ticket = coordinator.requestApproval();
    assert.equal(coordinator.approve(ticket), true);
    await coordinator.listScreens();
    await coordinator.captureOne("screen:1:0");
    const edited = coordinator.transformCapturedFrame({
      crop: { x: 0, y: 0, width: 4, height: 4 },
      masks: [{ x: 0, y: 0, width: 2, height: 4 }],
      reviewed: true,
    });
    const flattened = nativeImage.createFromDataURL(edited.image);
    assert.deepEqual(flattened.getSize(), { width: 4, height: 4 });
    const pixels = flattened.toBitmap();
    assert.ok(pixels.subarray(0, 3).every((channel) => channel === 0), "manual mask was not flattened as black");
    assert.ok(pixels.subarray(12, 15).every((channel) => channel === 255), "unmasked image region changed");
    console.log("SMOKE PASS");
  } catch (error) {
    console.error("SMOKE FAIL", error);
    process.exitCode = 1;
  } finally {
    if (window && !window.isDestroyed()) window.destroy();
    if (server?.listening) await new Promise((resolve) => server.close(resolve));
    app.exit(process.exitCode ?? 0);
  }
}

run();
