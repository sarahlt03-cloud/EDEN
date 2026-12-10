const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");

function dataFile() {
  return path.join(app.getPath("userData"), "eden.json");
}

function legacyDataFile() {
  return path.join(app.getPath("userData"), "terpteams.json");
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1050,
    minHeight: 700,
    backgroundColor: "#100806",
    title: "EDEN",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });
  win.loadFile("EDEN.html");
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

ipcMain.handle("data-load", () => {
  const file = dataFile();
  if (fs.existsSync(file)) {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  }

  const legacyFile = legacyDataFile();
  if (!fs.existsSync(legacyFile)) return null;
  const data = JSON.parse(fs.readFileSync(legacyFile, "utf8"));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
  return data;
});

ipcMain.handle("data-save", (_event, data) => {
  fs.mkdirSync(path.dirname(dataFile()), { recursive: true });
  fs.writeFileSync(dataFile(), JSON.stringify(data, null, 2), "utf8");
  return dataFile();
});

ipcMain.handle("backup-export", async (_event, data) => {
  const result = await dialog.showSaveDialog({
    title: "Exportar copia de seguridad",
    defaultPath: "eden-backup.json",
    filters: [{ name: "JSON", extensions: ["json"] }]
  });
  if (result.canceled) return null;
  fs.writeFileSync(result.filePath, JSON.stringify(data, null, 2), "utf8");
  return result.filePath;
});

ipcMain.handle("backup-import", async () => {
  const result = await dialog.showOpenDialog({
    title: "Importar copia de seguridad",
    filters: [{ name: "JSON", extensions: ["json"] }],
    properties: ["openFile"]
  });
  if (result.canceled) return null;
  return JSON.parse(fs.readFileSync(result.filePaths[0], "utf8"));
});

ipcMain.handle("csv-export", async (_event, csv, name) => {
  const result = await dialog.showSaveDialog({
    title: "Exportar CSV",
    defaultPath: name,
    filters: [{ name: "CSV", extensions: ["csv"] }]
  });
  if (result.canceled) return null;
  fs.writeFileSync(result.filePath, csv, "utf8");
  return result.filePath;
});
