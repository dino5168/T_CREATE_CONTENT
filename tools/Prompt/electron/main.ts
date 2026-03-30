import { app, BrowserWindow, ipcMain, dialog, Menu } from 'electron'
import path from 'path'
import fs from 'fs'

// vite-plugin-electron 會在 dev 時注入此環境變數
const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']

// 預設存檔目錄：app root（tools/Prompt/）往上兩層 → 軟體技術內容產生/.claude/
const DEFAULT_SAVE_DIR = path.join(app.getAppPath(), '..', '..', '.claude')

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

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

ipcMain.handle('save-file', async (_event, { content, filename }: { content: string; filename: string }) => {
  fs.mkdirSync(DEFAULT_SAVE_DIR, { recursive: true })

  const { filePath, canceled } = await dialog.showSaveDialog({
    title: '存檔 CLAUDE.md',
    defaultPath: path.join(DEFAULT_SAVE_DIR, filename),
    filters: [{ name: 'Markdown', extensions: ['md'] }],
  })

  if (canceled || !filePath) return { ok: false, path: '' }

  fs.writeFileSync(filePath, content, 'utf-8')
  return { ok: true, path: filePath }
})

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
