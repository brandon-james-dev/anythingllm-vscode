import * as vscode from "vscode";
import fetch from 'node-fetch';
import { ReadStream } from "fs";

interface AnythingLLMConfig {
    apiKey: string;
    serverUrl: string;
    workspace: string;
    model: string;
}

export interface AnythingLLMWorkspaceResponse {
    object: string;
    data: AnythingLLMWorkspace[];
}

export interface AnythingLLMWorkspace {
    id: string;
    object?: string;
    created: number;
    owned_by: string;
}

export class AnythingLLMClient {
    private currentController: AbortController | null = null;

    private get config(): AnythingLLMConfig {
        const cfg = vscode.workspace.getConfiguration("anythingllm");
        return {
            apiKey: cfg.get<string>("apiKey") || "",
            serverUrl: cfg.get<string>("serverUrl") || "",
            workspace: cfg.get<string>("workspace") || "default",
            model: cfg.get<string>("model") || ""
        };
    }

    cancelOngoing() {
        if (this.currentController) {
            this.currentController.abort();
            this.currentController = null;
        }
    }

    setController(controller: AbortController) {
        this.currentController = controller;
    }

    async isOnline(): Promise<boolean> {
        const { apiKey, serverUrl } = this.config;

        if (!serverUrl) return false;

        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 500);

            const res = await fetch(`${serverUrl}/api/v1/auth`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer: ${apiKey}`
                },
                signal: controller.signal
            });

            clearTimeout(timeout);
            return res.ok;
        } catch {
            return false;
        }
    }

    async complete(prompt: string): Promise<string | null> {
        if (!(await this.isOnline())) return null;

        try {
            const { apiKey, serverUrl, workspace, model } = this.config;

            const res = await fetch(
                `${serverUrl}/api/v1/workspace/${workspace}/thread/new`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer: ${apiKey}`
                    },
                    body: JSON.stringify({
                        message: prompt,
                        mode: "completion",
                        model: model || undefined
                    })
                }
            );

            if (!res.ok) return null;

            const data = (await res.json()) as { response?: string };
            return data?.response ?? null;
        } catch {
            return null;
        }
    }

    async *streamComplete(
        prompt: string,
        signal: AbortSignal
    ): AsyncGenerator<string> {
        if (!(await this.isOnline())) return;

        const { apiKey, serverUrl, model } = this.config;

        try {
            const res = await fetch(
                `${serverUrl}/api/v1/workspace/${model}/stream-chat`,
                {
                    method: "POST",
                    headers: {
                        "Accept": "application/json",
                        "Authorization": `Bearer: ${apiKey}`
                    },
                    body: JSON.stringify({
                        model: model || undefined,
                        message: prompt,
                        mode: "chat",
                        stream: true
                    }),
                    signal
                }
            );

            if (!res.ok || !res.body) return;

            const reader = new ReadStream(res.body);
            const decoder = new TextDecoder();
            let buffer = "";

            while (true) {
                if (signal.aborted) return;

                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });

                const parts = buffer.split("\n\n");
                buffer = parts.pop() || "";

                for (const part of parts) {
                    if (signal.aborted) return;
                    if (!part.startsWith("data:")) continue;

                    const json = part.replace("data:", "").trim();
                    if (json === "[DONE]") return;

                    try {
                        const parsed = JSON.parse(json);
                        const token = parsed?.choices?.[0]?.delta?.content;
                        if (token) yield token;
                    } catch {
                        continue;
                    }
                }
            }
        } catch {
            return;
        }
    }

    async listWorkspaces(): Promise<AnythingLLMWorkspace[]> {
        try {
            const { apiKey, serverUrl } = this.config;

            if (!apiKey || !serverUrl) return [];

            const res = await fetch(`${serverUrl}/api/v1/openai/models`, {
                headers: {
                    "Accept": "application/json",
                    "Authorization": `Bearer: ${apiKey}`
                },
            });

            if (!res.ok) return [];

            const response = (await res.json()) as AnythingLLMWorkspaceResponse;
            return Array.isArray(response.data) ? response.data : [];
        } catch {
            return [];
        }
    }
}