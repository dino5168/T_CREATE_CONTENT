"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  saveFile: (content, filename) => electron.ipcRenderer.invoke("save-file", { content, filename })
});
