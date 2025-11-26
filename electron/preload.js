const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
  send: (channel, data) => {
    ipcRenderer.send(channel, data);
  },

  on: (channel, func) => {
    ipcRenderer.on(channel, (_, data) => func(data));
  },

  // analysis → React 전달
  onAnalysisPosture: (callback) => {
    ipcRenderer.on("analysis-posture", (_, data) => callback(data));
  },

  // pip closed 이벤트
  onPipClosed: (callback) => {
    ipcRenderer.on("pip-closed", callback);
  }
});
