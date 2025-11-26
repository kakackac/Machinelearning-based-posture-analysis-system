const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

let mainWindow;
let pipWindow;
let analysisWindow;

// electron 메인창
function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,  // 탭 벗어나도 프레임 안 멈추게
    },
  });

  mainWindow.loadURL("http://localhost:3000");
  
  mainWindow.on("closed", () => (mainWindow = null));
}

// 분석용 숨김창
function createAnalysisWindow() {
  analysisWindow = new BrowserWindow({
    show: false,
    width: 450,
    height: 300,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  analysisWindow.loadFile(path.join(__dirname, "analysis.html"));

  analysisWindow.once("ready-to-show", () => {
    analysisWindow.minimize();
  });
}

// PIP
ipcMain.on("open-pip", (_, { deviceId }) => {

  pipWindow = new BrowserWindow({
    width: 400,
    height: 200,
    frame: false,
    alwaysOnTop: true,
    resizable: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
    },
  });

  pipWindow.loadFile(path.join(__dirname, "pip.html"));

  // 창닫기
  pipWindow.on("closed", () => {
    pipWindow = null;
    mainWindow?.webContents.send("pip-closed");
  });
});

ipcMain.on("pip-close", () => {
  if (pipWindow) {
    pipWindow.close();
  }
  mainWindow?.show();  //  메인 창 다시 표시
});


// 분석 시작/중단
ipcMain.on("analysis-start", (_, { deviceId }) => {
  analysisWindow?.webContents.send("analysis-start", { id: deviceId });
});

ipcMain.on("analysis-stop", () => {
  analysisWindow?.webContents.send("analysis-stop");
});

// analysis.js -> main.js
ipcMain.on("analysis-posture", (_, data) => {
  mainWindow?.webContents.send("analysis-posture", data);
});

// pip 업데이트
ipcMain.on("pip-update", (_, data) => {
  if (!pipWindow || pipWindow.isDestroyed()) return;
  if (!pipWindow.webContents || pipWindow.webContents.isDestroyed()) return;
  pipWindow.webContents.send("pip-text", data.text);
});


//메인 창 숨김/표시
ipcMain.on("hide-main", () => mainWindow?.hide());
ipcMain.on("show-main", () => mainWindow?.show());

//앱 시작 시 창 생성
app.whenReady().then(() => {
  createMainWindow();
  createAnalysisWindow();
});
