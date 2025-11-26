console.log("🔥 Electron main.js 시작됨");

const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

let mainWindow;
let pipWindow;
let analysisWindow;

// -----------------------------
// 메인창
// -----------------------------
function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,  
    },
  });

  mainWindow.loadURL("http://localhost:3000");
  
  mainWindow.on("closed", () => (mainWindow = null));
}

// -----------------------------
// 분석용 숨김창
// -----------------------------
function createAnalysisWindow() {
  analysisWindow = new BrowserWindow({
    show: false,
    width: 400,
    height: 300,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  analysisWindow.loadFile(path.join(__dirname, "analysis.html"));

  analysisWindow.once("ready-to-show", () => {
    console.log("🟦 [main] analysisWindow ready → hide()");
    analysisWindow.minimize();
  });

  analysisWindow.webContents.on("did-finish-load", () => {
    console.log("🟦 [main] analysisWindow devtools open");
    analysisWindow.webContents.openDevTools({ mode: "detach" });
  });
}

// -----------------------------
// PIP
// -----------------------------
ipcMain.on("open-pip", (_, { deviceId }) => {
  console.log("🟪 [main] open-pip 요청 deviceId=", deviceId);

  pipWindow = new BrowserWindow({
    width: 260,
    height: 360,
    frame: false,
    alwaysOnTop: true,
    resizable: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
    },
  });

  pipWindow.loadFile(path.join(__dirname, "pip.html"));

  pipWindow.on("closed", () => {
    pipWindow = null;
    mainWindow?.webContents.send("pip-closed");
  });
});

ipcMain.on("pip-close", () => {
  if (pipWindow) {
    pipWindow.close();       // ✔ pip 창 닫기
  }
  mainWindow?.show();         // ✔ 메인 창 다시 표시
});


// -----------------------------
// 분석 시작/중단
// -----------------------------
ipcMain.on("analysis-start", (_, { deviceId }) => {
  console.log("🟦 [main] analysis-start received. deviceId=", deviceId);
  analysisWindow?.webContents.send("analysis-start", { id: deviceId });
});

ipcMain.on("analysis-stop", () => {
  analysisWindow?.webContents.send("analysis-stop");
});

// -----------------------------
// 분석 결과 → React
// -----------------------------
ipcMain.on("analysis-posture", (_, data) => {
  console.log("🟩 [main] posture received:", data);
  mainWindow?.webContents.send("analysis-posture", data);
});

// -----------------------------
// pip 업데이트
// -----------------------------
ipcMain.on("pip-update", (_, data) => {
  pipWindow?.webContents.send("pip-text", data.text);
});

ipcMain.on("hide-main", () => mainWindow?.hide());
ipcMain.on("show-main", () => mainWindow?.show());

// -----------------------------
app.whenReady().then(() => {
  createMainWindow();
  createAnalysisWindow();
});
