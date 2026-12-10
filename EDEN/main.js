const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const appConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, "package.json"), "utf8"),
).config;

let appUrl;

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
    backgroundColor: "#080808",
    icon: path.join(__dirname, "eden-icon-1024.png"),
    title: "EDEN",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  win.loadURL(appUrl).catch((error) => {
    console.error("EDEN web app failed to load", error);
    dialog.showErrorBox(
      "No se pudo abrir EDEN",
      "Comprueba que la web de EDEN está disponible y vuelve a intentarlo.",
    );
    app.quit();
  });
}

function getAppUrl() {
  const configuredUrl = process.env.EDEN_WEB_URL || appConfig.edenWebUrl;

  if (!app.isPackaged) {
    return configuredUrl || "http://localhost:3010";
  }

  if (!configuredUrl) {
    throw new Error(
      "La versión instalada necesita la dirección HTTPS del servidor de EDEN.",
    );
  }

  const parsedUrl = new URL(configuredUrl);
  if (parsedUrl.protocol !== "https:") {
    throw new Error("La dirección del servidor de EDEN debe empezar por https://.");
  }

  return parsedUrl.toString();
}

app.whenReady().then(() => {
  if (process.platform === "darwin") {
    app.dock.setIcon(path.join(__dirname, "eden-icon-1024.png"));
  }

  try {
    appUrl = getAppUrl();
  } catch (error) {
    dialog.showErrorBox(
      "EDEN todavía no está publicado",
      error instanceof Error ? error.message : "Configura el servidor de EDEN.",
    );
    app.quit();
    return;
  }

  createWindow();
});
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
