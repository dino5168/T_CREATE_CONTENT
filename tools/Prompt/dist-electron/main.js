"use strict";
const electron = require("electron");
const path = require("path");
const fs = require("fs");
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
const DEFAULT_SAVE_DIR = path.join(electron.app.getAppPath(), "..", "..", ".claude");
electron.Menu.setApplicationMenu(null);
function createWindow() {
  const win = new electron.BrowserWindow({
    width: 1280,
    height: 820,
    title: "CLAUDE.md Generator",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}
electron.ipcMain.handle("save-file", async (_event, { content, filename }) => {
  fs.mkdirSync(DEFAULT_SAVE_DIR, { recursive: true });
  const { filePath, canceled } = await electron.dialog.showSaveDialog({
    title: "存檔 CLAUDE.md",
    defaultPath: path.join(DEFAULT_SAVE_DIR, filename),
    filters: [{ name: "Markdown", extensions: ["md"] }]
  });
  if (canceled || !filePath) return { ok: false, path: "" };
  fs.writeFileSync(filePath, content, "utf-8");
  return { ok: true, path: filePath };
});
electron.app.whenReady().then(createWindow);
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") electron.app.quit();
});
