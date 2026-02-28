import * as vscode from "vscode";
import { HostRouter } from "./hostRouter";
import { AnythingLLMClient } from "../../anythingllm-client";

export function registerWorkspaceHost(router: HostRouter) {
    const config = vscode.workspace.getConfiguration("anythingllm");
    const apiKey = config.get<string>("apiKey") || "";
    const serverUrl = config.get<string>("serverUrl") || "http://localhost:3001";
    const client = new AnythingLLMClient(apiKey, serverUrl);

    router.register("listWorkspaces", async (msg, webview) => {
        const workspaces = await client.workspaces.list();

        webview.postMessage({
            type: "listWorkspaces",
            requestId: msg.requestId,
            workspaces
        });
    });

    router.register("createWorkspace", async (msg, webview) => {
        const config = vscode.workspace.getConfiguration("anythingllm");
        const workspaces = config.get<any[]>("workspaces") ?? [];

        const newWorkspace = {
            slug: msg.name.toLowerCase().replace(/\s+/g, "-"),
            name: msg.name
        };

        workspaces.push(newWorkspace);

        await config.update("workspaces", workspaces, true);

        webview.postMessage({
            type: "createWorkspace",
            requestId: msg.requestId,
            workspace: newWorkspace
        });
    });

    router.register("deleteWorkspace", async (msg, webview) => {
        const config = vscode.workspace.getConfiguration("anythingllm");
        let workspaces = config.get<any[]>("workspaces") ?? [];

        workspaces = workspaces.filter(w => w.slug !== msg.slug);

        await config.update("workspaces", workspaces, true);

        webview.postMessage({
            type: "deleteWorkspace",
            requestId: msg.requestId
        });
    });

    router.register("selectWorkspace", async (msg, webview) => {
        const config = vscode.workspace.getConfiguration("anythingllm");
        await config.update("currentWorkspace", msg.slug, true);

        webview.postMessage({
            type: "selectWorkspace",
            requestId: msg.requestId
        });
    });
}