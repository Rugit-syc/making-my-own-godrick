const { contextBridge, ipcRenderer } = require("electron");
const { createBridge } = require("./bridge.cjs");

contextBridge.exposeInMainWorld("godrick", createBridge(ipcRenderer));
