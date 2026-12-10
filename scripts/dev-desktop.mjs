import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const appDirectory = path.join(projectRoot, "EDEN");
const webUrl = "http://localhost:3010/login";
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const useShell = process.platform === "win32";

let webProcess;
let desktopProcess;
let stopping = false;

function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;

  if (desktopProcess?.exitCode === null) desktopProcess.kill("SIGTERM");
  if (webProcess?.exitCode === null) webProcess.kill("SIGTERM");
  process.exitCode = exitCode;
}

function startWebServer() {
  webProcess = spawn(npmCommand, ["run", "dev"], {
    cwd: projectRoot,
    stdio: "inherit",
    shell: useShell,
  });
  webProcess.on("error", (error) => {
    console.error("Could not start the EDEN web server:", error);
    stop(1);
  });
  webProcess.on("exit", (code) => {
    if (!stopping) {
      console.error(`The EDEN web server stopped with code ${code ?? "unknown"}.`);
      stop(code ?? 1);
    }
  });
}

async function isWebServerReady() {
  try {
    const response = await fetch(webUrl);
    return response.ok;
  } catch (error) {
    if (error instanceof TypeError) return false;
    throw error;
  }
}

async function waitForWebServer() {
  const deadline = Date.now() + 120_000;

  while (Date.now() < deadline) {
    if (webProcess && webProcess.exitCode !== null) {
      throw new Error("The EDEN web server stopped before it became ready.");
    }
    if (await isWebServerReady()) return;
    await sleep(500);
  }

  throw new Error("The EDEN web server did not start within two minutes.");
}

process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());

try {
  if (!(await isWebServerReady())) {
    startWebServer();
  } else {
    console.log("Using the EDEN web server already running at localhost:3010.");
  }

  await waitForWebServer();

  desktopProcess = spawn(npmCommand, ["start"], {
    cwd: appDirectory,
    stdio: "inherit",
    shell: useShell,
  });
  desktopProcess.on("error", (error) => {
    console.error("Could not start the EDEN desktop app:", error);
    stop(1);
  });
  desktopProcess.on("exit", (code) => stop(code ?? 0));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  stop(1);
}
