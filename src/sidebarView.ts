// src/sidebarView.ts
import * as vscode from "vscode";
import * as os from "os";
import { AnythingLLMClient } from "./api";
import { getSidebarHtml } from "./sidebarHtml";

export class SidebarProvider implements vscode.WebviewViewProvider {
    constructor(private readonly extensionUri: vscode.Uri) {}

    resolveWebviewView(webviewView: vscode.WebviewView): void {
        const webview = webviewView.webview;
        webview.options = {
            enableScripts: true,
            localResourceRoots: [this.extensionUri]
        };

        const scriptUri = vscode.Uri.joinPath(this.extensionUri, "media", "sidebar.js");

        webview.html = getSidebarHtml(webview, scriptUri);

        const client = new AnythingLLMClient();
        const config = vscode.workspace.getConfiguration("anythingllm");

        webview.onDidReceiveMessage(async (msg) => {
            if (msg.type === "ready") {
                const apiKey = config.get<string>("apiKey") || "";
                const serverUrl = config.get<string>("serverUrl") || "";
                const workspace = config.get<string>("workspace") || "default";
                const currentModel = config.get<string>("model") || "";

                webview.postMessage({
                    type: "init",
                    apiKey,
                    serverUrl,
                    workspace
                });

                const cpuName = os.cpus()[0].model;

                webview.postMessage({
                    type: "cpuInfo",
                    cpu: cpuName
                });

                const online = await client.isOnline();
                webview.postMessage({ type: "onlineStatus", online });

                const models = online ? await client.listModels() : [];
                webview.postMessage({
                    type: "models",
                    models,
                    currentModel
                });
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