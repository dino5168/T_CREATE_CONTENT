import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  saveFile: (content: string, filename: string) =>
    ipcRenderer.invoke('save-file', { content, filename }),
})
