import * as vscode from "vscode";

type Handler = (msg: any, webview: vscode.Webview) => Promise<void> | void;

export class HostRouter {
    private handlers: Map<string, Handler> = new Map();

    register(type: string, handler: Handler) {
        this.handlers.set(type, handler);
    }

    async dispatch(msg: any, webview: vscode.Webview) {
        const handler = this.handlers.get(msg.type);
        if (!handler) {
            console.warn(`No handler registered for message type: ${msg.type}`);
            return;
        }
        await handler(msg, webview);
    }
}
