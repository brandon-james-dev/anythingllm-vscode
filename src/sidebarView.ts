import * as vscode from "vscode";
import { getSidebarHtml } from "./sidebarHtml";
import { getCpuInfo, getGpuInfo, getLastPathSegment } from "./utils";
import { AnythingLLMClient } from "./anythingllm-client";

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

        let online = false;

        try {
          online = await client.isOnline();
          webview.postMessage({ type: "onlineStatus", online })
        } catch (error) {
          console.error(error);
        }

        const workspaces = online ? await client.workspaces.list() : [];
        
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

      if (msg.type === "getModel") {
        let model: string;
        try {
          const settings = (await client.system.getSettings()).settings;
          const embeddingEngine = settings["DefaultEmbeddingEngine"];
          const llmProvider = settings["LLMProvider"];
          const llmModel = getLastPathSegment(settings["LLMModel"]);

          model = `(${embeddingEngine}) ${llmProvider }: ${llmModel}`;
        } catch (error) {
          console.error(error);
        }
      }

      if (msg.type === "pollAnythingLlmOnline") {
        try {
          const online = await client.isOnline();
          webview.postMessage({ type: "onlineStatus", online })
        } catch (error) {
          console.error(error);
        }
      }

      if (msg.type === "createWorkspace") {
        try {
          await client.workspaces.create(msg.createWorkspaceEventArgs)
        } catch (error) {
          console.debug(error);
        }
      }

      if (msg.type === "save") {
        await config.update("apiKey", msg.apiKey, true);
        await config.update("serverUrl", msg.serverUrl, true);
        await config.update("workspace", msg.workspace, true);
        await config.update("model", msg.model, true);
      }
    });
  }
}