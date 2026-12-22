const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const path = require("node:path");
const test = require("node:test");
const { pathToFileURL } = require("node:url");
const {
  installContentsGuards,
  installSessionGuards,
} = require("../src/security-boundary.cjs");

const rendererRoot = path.resolve(__dirname, "../src/renderer");
const entry = path.join(rendererRoot, "index.html");
const entryUrl = pathToFileURL(entry).href;

test("session denies network, outside files, and all permissions", () => {
  let requestHandler;
  let permissionRequestHandler;
  let permissionCheckHandler;
  const localSession = {
    webRequest: {
      onBeforeRequest(filter, listener) {
        assert.deepEqual(filter, { urls: ["<all_urls>"] });
        requestHandler = listener;
      },
    },
    setPermissionRequestHandler(handler) {
      permissionRequestHandler = handler;
    },
    setPermissionCheckHandler(handler) {
      permissionCheckHandler = handler;
    },
  };

  installSessionGuards(localSession, rendererRoot);
  const response = (url) => {
    let result;
    requestHandler({ url }, (value) => (result = value));
    return result;
  };

  assert.deepEqual(response(entryUrl), { cancel: false });
  assert.deepEqual(response("https://api.example.test/chat"), { cancel: true });
  assert.deepEqual(response("http://127.0.0.1:11434/api"), { cancel: true });
  assert.equal(permissionRequestHandler({}, "media", (allowed) => assert.equal(allowed, false)), undefined);
  assert.equal(permissionCheckHandler({}, "display-capture"), false);
});

test("contents deny popups, external navigation, redirects, and webviews", () => {
  const app = new EventEmitter();
  installContentsGuards(app, entry);
  const contents = new EventEmitter();
  let windowOpenHandler;
  contents.setWindowOpenHandler = (handler) => (windowOpenHandler = handler);
  app.emit("web-contents-created", {}, contents);

  assert.deepEqual(windowOpenHandler(), { action: "deny" });
  const cancelled = () => {
    let wasPrevented = false;
    const event = { preventDefault: () => (wasPrevented = true) };
    return { event, wasPrevented: () => wasPrevented };
  };

  const localNavigation = cancelled();
  contents.emit("will-navigate", localNavigation.event, entryUrl);
  assert.equal(localNavigation.wasPrevented(), false);

  const externalNavigation = cancelled();
  contents.emit("will-navigate", externalNavigation.event, "https://example.test");
  assert.equal(externalNavigation.wasPrevented(), true);

  const redirect = cancelled();
  contents.emit("will-redirect", redirect.event, "https://example.test");
  assert.equal(redirect.wasPrevented(), true);

  const webview = cancelled();
  contents.emit("will-attach-webview", webview.event);
  assert.equal(webview.wasPrevented(), true);
});
