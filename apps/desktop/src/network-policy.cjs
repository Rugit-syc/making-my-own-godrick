const fs = require("node:fs");
const path = require("node:path");
const { fileURLToPath, pathToFileURL } = require("node:url");

function isAllowedLocalResource(rawUrl, rendererRoot, resourceType) {
  let candidate;
  let root;
  try {
    const url = new URL(rawUrl);
    if (url.protocol === "data:") return resourceType === "image" && url.href.startsWith("data:image/");
    if (url.protocol !== "file:") return false;
    candidate = fs.realpathSync(fileURLToPath(url));
    root = fs.realpathSync(path.resolve(rendererRoot));
  } catch {
    return false;
  }

  const relative = path.relative(root, candidate);
  return relative === "" || (!relative.startsWith(".." + path.sep) && relative !== ".." && !path.isAbsolute(relative));
}

function isAllowedNavigation(rawUrl, entryFile) {
  try {
    return new URL(rawUrl).href === pathToFileURL(path.resolve(entryFile)).href;
  } catch {
    return false;
  }
}

module.exports = { isAllowedLocalResource, isAllowedNavigation };
