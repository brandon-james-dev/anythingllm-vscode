import * as vscode from "vscode";
import { HostRouter } from "./hostRouter";

export function registerSettingsHost(router: HostRouter) {
    router.register("getSettings", async (msg, webview) => {
        const config = vscode.workspace.getConfiguration("anythingllm");
        const settings = {
            apiKey: config.get("apiKey"),
            serverUrl: config.get("serverUrl"),
            workspace: config.get("workspace"),
            model: config.get("model")
        };

        webview.postMessage({
            type: "getSettings",
            requestId: msg.requestId,
            settings
        });
    });

    router.register("updateSettings", async (msg, webview) => {
        const config = vscode.workspace.getConfiguration("anythingllm");

        await config.update("apiKey", msg.settings.apiKey, true);
        await config.update("serverUrl", msg.settings.serverUrl, true);
        await config.update("workspace", msg.settings.workspace, true);
        await config.update("model", msg.settings.model, true);

        webview.postMessage({
            type: "updateSettings",
            requestId: msg.requestId
        });
    });
}