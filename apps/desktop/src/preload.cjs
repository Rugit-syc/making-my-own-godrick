const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld(
  "godrick",
  Object.freeze({
    getStatus: () => ipcRenderer.invoke("godrick:status"),
    requestScreenApproval: () => ipcRenderer.invoke("godrick:screen:request"),
    approveScreenCapture: (ticket) => ipcRenderer.invoke("godrick:screen:approve", ticket),
    listScreens: () => ipcRenderer.invoke("godrick:screen:list"),
    captureOneScreen: (sourceId) => ipcRenderer.invoke("godrick:screen:capture", sourceId),
    transformCapturedFrame: (edits) => ipcRenderer.invoke("godrick:screen:transform", edits),
    stopScreenCapture: () => ipcRenderer.invoke("godrick:screen:stop"),
  }),
);
