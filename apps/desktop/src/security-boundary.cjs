const { isAllowedLocalResource, isAllowedNavigation } = require("./network-policy.cjs");

function installSessionGuards(localSession, rendererRoot) {
  localSession.webRequest.onBeforeRequest({ urls: ["<all_urls>"] }, (details, callback) => {
    callback({ cancel: !isAllowedLocalResource(details.url, rendererRoot, details.resourceType) });
  });
  localSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  localSession.setPermissionCheckHandler(() => false);
}

function installContentsGuards(app, entryFile) {
  app.on("web-contents-created", (_event, contents) => {
    contents.setWindowOpenHandler(() => ({ action: "deny" }));
    contents.on("will-navigate", (event, target) => {
      if (!isAllowedNavigation(target, entryFile)) event.preventDefault();
    });
    contents.on("will-redirect", (event, target) => {
      if (!isAllowedNavigation(target, entryFile)) event.preventDefault();
    });
    contents.on("will-attach-webview", (event) => event.preventDefault());
  });
}

module.exports = { installContentsGuards, installSessionGuards };
