import { Webview } from "vscode";

type Resolver = (value: any) => void;
type Rejecter = (reason?: any) => void;

export class BaseClient {
    protected vscode: Webview | null = null;

    private callbacks: Record<string, ((payload: any) => void)[]> = {};
    private pending = new Map<string, { resolve: Resolver; reject: Rejecter }>();
    private requestCounter = 0;

    constructor() {
        window.addEventListener("message", (event) => {
            const msg = event.data;

            // 1) Resolve async requests
            if (msg.requestId && this.pending.has(msg.requestId)) {
                const { resolve } = this.pending.get(msg.requestId)!;
                this.pending.delete(msg.requestId);
                resolve(msg);
                return;
            }

            // 2) Dispatch to registered callbacks
            const list = this.callbacks[msg.type];
            if (list) list.forEach((cb) => cb(msg));
        });
    }

    // Called once from App to inject the VS Code webview API
    setVSCode(api: Webview) {
        this.vscode = api;
    }

    // For subclasses to subscribe to specific message types
    protected on(type: string, callback: (payload: any) => void) {
        if (!this.callbacks[type]) {
            this.callbacks[type] = [];
        }
        this.callbacks[type].push(callback);
    }

    // Fire-and-forget message
    protected send(type: string, payload: any = {}) {
        if (!this.vscode) {
            throw new Error("VSCode API not set on BaseClient");
        }
        this.vscode.postMessage({ type, ...payload });
    }

    // Async request/response (TaskCompletionSource-style)
    protected request<T = any>(type: string, payload: any = {}): Promise<T> {
        if (!this.vscode) {
            throw new Error("VSCode API not set on BaseClient");
        }

        const requestId = `req_${Date.now()}_${this.requestCounter++}`;

        const promise = new Promise<T>((resolve, reject) => {
            this.pending.set(requestId, { resolve, reject });
        });

        this.vscode.postMessage({ type, requestId, ...payload });

        return promise;
    }
}