//브릿지 역할 (리액트랑 electron)

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
  send: (channel, data) => {
    ipcRenderer.send(channel, data);
  },

  on: (channel, func) => {
    ipcRenderer.on(channel, (_, data) => func(data));
  },

  // analysis -> React 전달
  onAnalysisPosture: (callback) => {
    ipcRenderer.on("analysis-posture", (_, data) => callback(data));
  },

  // pip 창 닫기(기존으로 돌아가기)
  onPipClosed: (callback) => {
    ipcRenderer.on("pip-closed", callback);
  }
});
