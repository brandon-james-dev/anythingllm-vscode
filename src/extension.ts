import * as vscode from "vscode";
import { SidebarProvider } from "./sidebarView";

export function activate(context: vscode.ExtensionContext) {
    const sidebarProvider = new SidebarProvider(context.extensionUri);

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            "anythingllm-settings-view",
            sidebarProvider
        )
    );
}

export function deactivate() {
    
}