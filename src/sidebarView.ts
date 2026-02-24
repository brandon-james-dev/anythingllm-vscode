import * as vscode from "vscode";
import { AnythingLLMClient } from "./anythingllm-client/api";
import { getSidebarHtml } from "./sidebarHtml";
import { getCpuInfo, getGpuInfo } from "./utils";

export class SidebarProvider implements vscode.WebviewViewProvider {
  constructor(private readonly extensionUri: vscode.Uri) {}

  resolveWebviewView(webviewView: vscode.WebviewView): void {
    const webview = webviewView.webview;

    webview.options = {
      enableScripts: true,
      localResourceRoots: [this.extensionUri]
    };

    const scriptUri = vscode.Uri.joinPath(
      this.extensionUri,
      "media",
      "sidebar.js"
    );

    webview.html = getSidebarHtml(webview, scriptUri);

    const client = new AnythingLLMClient();
    const config = vscode.workspace.getConfiguration("anythingllm");

    webview.onDidReceiveMessage(async (msg) => {
      if (msg.type === "ready") {
        const apiKey = config.get<string>("apiKey") || "";
        const serverUrl = config.get<string>("serverUrl") || "";
        const workspace = config.get<string>("workspace") || "default";
        const currentWorkspace = config.get<string>("workspace") || "";

        webview.postMessage({
          type: "init",
          apiKey,
          serverUrl,
          workspace
        });

        const online = await client.isOnline();
        webview.postMessage({ type: "onlineStatus", online });

        const workspaces = online ? await client.listWorkspaces() : [];
        
        webview.postMessage({
          type: "workspaces",
          workspaces,
          currentWorkspace
        });
      }

      if (msg.type === "hardwareInfoReady") {
        webview.postMessage({
          type: "cpuInfo",
          cpuInfo: getCpuInfo()
        })
        webview.postMessage({
          type: "gpuInfo",
          gpuInfo: getGpuInfo()
        })
      }

      if (msg.type === "pollAnythingLlmOnline") {
        const online = await client.isOnline();
        webview.postMessage({ type: "onlineStatus", online })
      }

      if (msg.type === "save") {
        await config.update("apiKey", msg.apiKey, true);
        await config.update("serverUrl", msg.serverUrl, true);
        await config.update("workspace", msg.workspace, true);
        await config.update("model", msg.model, true);
        vscode.commands.executeCommand("anythingllm.refreshStatus");
      }

      if (msg.type === "generate") {
        vscode.commands.executeCommand("anythingllm.generate");
      }

      if (msg.type === "edit") {
        vscode.commands.executeCommand("anythingllm.edit");
      }
    });
  }
}