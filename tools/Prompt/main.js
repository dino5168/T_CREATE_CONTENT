const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron')
const path = require('path')
const fs = require('fs')
const dotenv = require('dotenv')

// 開發：專案根目錄；打包後：exe 同目錄
const envPath = app.isPackaged
  ? path.join(path.dirname(app.getPath('exe')), '.env')
  : path.join(__dirname, '.env')
dotenv.config({ path: envPath })

// 預設存檔目錄：app 往上兩層（tools/ → 軟體技術內容產生/）再進 .claude/
const DEFAULT_SAVE_DIR = path.join(__dirname, '..', '..', '.claude')

Menu.setApplicationMenu(null)

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    title: 'CLAUDE.md Generator',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  win.loadFile('index.html')
}

ipcMain.handle('save-file', async (_event, { content, filename }) => {
  // 確保 .claude 目錄存在
  fs.mkdirSync(DEFAULT_SAVE_DIR, { recursive: true })

  const { filePath, canceled } = await dialog.showSaveDialog({
    title: '存檔 CLAUDE.md',
    defaultPath: path.join(DEFAULT_SAVE_DIR, filename),
    filters: [{ name: 'Markdown', extensions: ['md'] }],
  })

  if (canceled || !filePath) return { ok: false }

  fs.writeFileSync(filePath, content, 'utf-8')
  return { ok: true, path: filePath }
})

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
