import * as vscode from "vscode";
import * as os from "os";
import { execSync } from "child_process";
import { AnythingLLMClient } from "./anythingllm-client";

function debounce<T extends (...args: any[]) => any>(
    fn: T,
    delay: number
) {
    let timer: NodeJS.Timeout | null = null;

    return (...args: Parameters<T>) =>
        new Promise<ReturnType<T>>((resolve) => {
            if (timer) clearTimeout(timer);

            timer = setTimeout(async () => {
                const result = await fn(...args);
                resolve(result);
            }, delay);
        });
}

function getNonce(): string {
    const possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let text = "";
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}

function getCpuInfo(): string {
  return os.cpus().at(0)?.model || "Unknown CPU";
}

function getGpuInfo(): string[] {
  const platform = os.platform();

  try {
    if (platform === "win32") {
      const output = execSync(
        "powershell -Command \"Get-CimInstance Win32_VideoController | Select-Object -ExpandProperty Name\"",
        { encoding: "utf8" }
      );
      const gpus = [output.trim()];
      return gpus;
    }

    if (platform === "darwin") {
      const output = execSync("system_profiler SPDisplaysDataType", { encoding: "utf8" });
      return output
        .split("\n")
        .map(line => line.trim())
        .filter(line => line.startsWith("Chipset Model:"))
        .map(line => line.replace("Chipset Model: ", ""));
    }

    if (platform === "linux") {
      const output = execSync("lspci | grep -i 'vga\\|3d\\|display'", { encoding: "utf8" });
      return output.split("\n").map(l => l.trim()).filter(Boolean);
    }
  } catch (e) {
    return [];
  }

  return [];
}

function getLastPathSegment(path: string): string {
  if (!path) return "";

  // Normalize Windows backslashes to forward slashes
  const normalized = path.replace(/\\/g, "/");

  // Remove trailing slash if present
  const trimmed = normalized.endsWith("/")
    ? normalized.slice(0, -1)
    : normalized;

  // Split and return last segment
  const parts = trimmed.split("/");
  return parts[parts.length - 1];
}

function getAnythingLLMClient(): AnythingLLMClient {
    const config = vscode.workspace.getConfiguration("anythingllm");
    const apiKey = config.get<string>("apiKey") || "";
    const serverUrl = config.get<string>("serverUrl") || "http://localhost:3001";
    const client = new AnythingLLMClient(apiKey, serverUrl);
    return client;
}

export { debounce, getNonce, getCpuInfo, getGpuInfo, getLastPathSegment, getAnythingLLMClient };