const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("filesystem", {
  createNotebook: (name) => ipcRenderer.invoke("create-notebook", name),
});
