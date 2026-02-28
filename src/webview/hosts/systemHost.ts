import * as vscode from "vscode";
import { HostRouter } from "./hostRouter";
import { AnythingLLMClient } from "../../anythingllm-client";

export function registerSystemHost(router: HostRouter) {
    const config = vscode.workspace.getConfiguration("anythingllm");
    const apiKey = config.get<string>("apiKey") || "";
    const serverUrl = config.get<string>("serverUrl") || "http://localhost:3001";
    const client = new AnythingLLMClient(apiKey, serverUrl);

    router.register("getOnlineStatus", async (msg, webview) => {
        const isOnline = await client.isOnline();
        
        webview.postMessage({
            type: "getOnlineStatus",
            requestId: msg.requestId,
            isOnline
        });
    });

    router.register("getSystemSettings", async (msg, webview) => {
        const { settings } = await client.system.getSettings();

        webview.postMessage({
            type: "getSystemSettings",
            requestId: msg.requestId,
            settings
        });
    });
}