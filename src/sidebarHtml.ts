import type * as vscode from "vscode";
import { getNonce } from "./utils";

export function getSidebarHtml(webview: vscode.Webview): string {
    const nonce = getNonce();

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy"
    content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AnythingLLM Settings</title>
</head>
<body style="font-family: sans-serif; padding: 1rem;">
  <style>
    #cpuInfo {
      color: var(--vscode-descriptionForeground);
      margin: 12px 0px;
      font-size: 12px;
    }
  </style>
  <h2>AnythingLLM Settings</h2>
  <div id="cpuInfo" style="margin-top: 1rem; opacity: 0.8; font-size: 12px;">
    CPU: Loading…
  </div>

  <div id="offlineBanner"
       style="display:none; padding:8px; background:#ffcccc; color:#660000; margin-bottom:1rem;">
    AnythingLLM is not running.
  </div>

  <label>API Key</label>
  <input id="apiKey" type="password" style="width:100%; margin-bottom:0.75rem;" />

  <label>Server URL</label>
  <input id="serverUrl" type="text" style="width:100%; margin-bottom:0.75rem;" />

  <label>Workspace</label>
  <input id="workspace" type="text" style="width:100%; margin-bottom:0.75rem;" />

  <label>Model</label>
  <select id="modelSelect" style="width:100%; margin-bottom:1rem;">
    <option value="">Loading...</option>
  </select>

  <button id="saveBtn" style="width:100%;">Save</button>
  <button id="generateBtn" style="margin-top:1rem; width:100%;">Generate</button>
  <button id="editBtn" style="margin-top:0.5rem; width:100%;">Edit Selection</button>

  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();

    window.addEventListener("message", (event) => {
      const msg = event.data;

      if (msg.type === "init") {
        document.getElementById("apiKey").value = msg.apiKey || "";
        document.getElementById("serverUrl").value = msg.serverUrl || "";
        document.getElementById("workspace").value = msg.workspace || "";
      }

      if (msg.type === "models") {
        const select = document.getElementById("modelSelect");
        select.innerHTML = "";

        const models = msg.models || [];
        const currentModel = msg.currentModel || "";

        if (!models.length) {
          const opt = document.createElement("option");
          opt.value = "";
          opt.textContent = "No models available";
          select.appendChild(opt);
          return;
        }

        models.forEach(model => {
          const opt = document.createElement("option");
          opt.value = model.id;
          opt.textContent = model.name || model.id;
          select.appendChild(opt);
        });

        if (currentModel) {
          select.value = currentModel;
        }
      }

      if (msg.type === "onlineStatus") {
        document.getElementById("offlineBanner").style.display =
          msg.online ? "none" : "block";
      }

      if (msg.type === "cpuInfo") {
        document.getElementById("cpuInfo").textContent = 'CPU: ' + msg.cpu;
      }
    });

    document.getElementById("saveBtn").addEventListener("click", () => {
      vscode.postMessage({
        type: "save",
        apiKey: document.getElementById("apiKey").value,
        serverUrl: document.getElementById("serverUrl").value,
        workspace: document.getElementById("workspace").value,
        model: document.getElementById("modelSelect").value
      });
    });

    document.getElementById("generateBtn").addEventListener("click", () => {
      vscode.postMessage({ type: "generate" });
    });

    document.getElementById("editBtn").addEventListener("click", () => {
      vscode.postMessage({ type: "edit" });
    });

    vscode.postMessage({ type: "ready" });
  </script>
</body>
</html>
`;
}
