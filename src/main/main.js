const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const Notebook = require("./Notebook");
const parsePdfWithOcr = require("./Notebook/parsePdfWithOcr");
const renderPdfPreview = require("./Notebook/renderPdfPreview");

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.NODE_ENV === "development") {
    win.loadURL("http://localhost:5555");
  } else {
    win.loadFile(path.join(__dirname, "../../dist/index.html"));
  }
};

const registerIpcHandlers = () => {
  ipcMain.handle("create-notebook", (event, name, folderPath) => {
    Notebook.createNotebook(name, folderPath);
    return true;
  });

  ipcMain.handle("get-notebooks", (event, folderPath) => {
    return Notebook.getNotebooks(folderPath);
  });

  ipcMain.handle("read-notebook", (event, name, folderPath) => {
    return Notebook.readNotebook(name, folderPath);
  });

  ipcMain.handle("delete-notebook", (event, name, folderPath) => {
    return Notebook.deleteNotebook(name, folderPath);
  });

  ipcMain.handle(
    "write-notebook-data",
    (event, name, data, folderPath, sourcePdf) => {
      Notebook.writeNotebookData(name, data, folderPath, sourcePdf);
      return true;
    },
  );

  // IPC handler for performing OCR on a PDF and returning the extracted text.
  ipcMain.handle("parse-pdf", async (event, pdfPath) => {
    try {
      return await parsePdfWithOcr(pdfPath);
    } catch (err) {
      console.error("OCR parse failed", err);
      throw err;
    }
  });

  // IPC handler for rendering page thumbnails used by the side preview.
  ipcMain.handle("render-pdf-preview", async (event, pdfPath, maxWidth) => {
    try {
      return await renderPdfPreview(pdfPath, maxWidth);
    } catch (err) {
      console.error("PDF preview failed", err);
      throw err;
    }
  });
};

app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
