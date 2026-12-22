const assert = require("node:assert/strict");
const http = require("node:http");
const path = require("node:path");
const { app, BrowserWindow, ipcMain, session } = require("electron");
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
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    if (window && !window.isDestroyed()) window.destroy();
    if (server?.listening) await new Promise((resolve) => server.close(resolve));
    app.quit();
  }
}

run();
