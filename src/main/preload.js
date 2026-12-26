const { contextBridge, ipcRenderer, webUtils } = require("electron");

// Expose only the APIs required by the renderer. All heavy lifting
// happens in the main process via IPC.
contextBridge.exposeInMainWorld("filesystem", {
  createNotebook: (name, folderPath) =>
    ipcRenderer.invoke("create-notebook", name, folderPath),
  getNotebooks: (folderPath) =>
    ipcRenderer.invoke("get-notebooks", folderPath),
  readNotebook: (name, folderPath) =>
    ipcRenderer.invoke("read-notebook", name, folderPath),
  deleteNotebook: (name, folderPath) =>
    ipcRenderer.invoke("delete-notebook", name, folderPath),
  writeNotebookData: (name, data, folderPath, sourcePdf) =>
    ipcRenderer.invoke(
      "write-notebook-data",
      name,
      data,
      folderPath,
      sourcePdf,
    ),
  // Electron no longer exposes File.path in the renderer; resolve it in the
  // preload script where webUtils is available.
  getPathForFile: (file) => webUtils.getPathForFile(file),
});

contextBridge.exposeInMainWorld("ocr", {
  parsePdf: (pdfPath) => ipcRenderer.invoke("parse-pdf", pdfPath),
});

contextBridge.exposeInMainWorld("pdf", {
  renderPreview: (pdfPath, maxWidth) =>
    ipcRenderer.invoke("render-pdf-preview", pdfPath, maxWidth),
});
