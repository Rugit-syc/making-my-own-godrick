function createBridge(ipcRenderer) {
  return Object.freeze({
    getStatus: () => ipcRenderer.invoke("godrick:status"),
  });
}

module.exports = { createBridge };
