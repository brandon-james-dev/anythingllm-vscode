import fetch, { Headers } from "node-fetch";
import {
  LLMMessage,
  WorkspaceInfo,
  WorkspacesListResponse,
  WorkspaceStreamChunk,
  OpenAIChatCompletionRequest,
  OpenAIChatCompletionResponse,
  EmbeddingsResponse,
  DocumentsListResponse,
  DocumentInfo,
  WorkspaceQueryResponse,
  WorkspaceThreadSummary,
  SettingsResponse,
  WorkspaceCreateDto
} from "./types";

interface AnythingLLMClientConfig {
  serverUrl: string;
  apiKey: string;
}

class AnythingLLMClient {
  private _config: AnythingLLMClientConfig | undefined;

  public get config(): AnythingLLMClientConfig | undefined {
    return this._config;
  }
  public set config(v: AnythingLLMClientConfig) {
    this._config = v;
  }

  private get baseUrl(): string {
    const url = this.config?.serverUrl || "http://localhost:3001";
    return url.endsWith("/api") ? url : `${url}/api`;
  }

  private get apiKey(): string {
    return this.config?.apiKey || "";
  }

  private headers(): Headers {
    const h = new Headers();
    h.set("Content-Type", "application/json");
    if (this.apiKey) h.set("Authorization", `Bearer ${this.apiKey}`);
    return h;
  }

  constructor(apiKey?: string | undefined, serverUrl?: string | undefined) {
    if (apiKey != undefined) {
      this.config = {
        ...this.config,
        apiKey
      } as AnythingLLMClientConfig;
    }
    if (serverUrl != undefined) {
      this.config = {
        ...this.config,
        serverUrl
      } as AnythingLLMClientConfig;
    }
  }

  private async get<T>(path: string, signal?: AbortSignal): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "GET",
      headers: this.headers(),
      signal
    });
    return res.json() as Promise<T>;
  }

  private async post<T>(path: string, body: any, signal?: AbortSignal): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(body),
      signal
    });
    return res.json() as Promise<T>;
  }

  private async del<T>(path: string, signal?: AbortSignal): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "DELETE",
      headers: this.headers(),
      signal
    });

    return res.json() as Promise<T>;
  }
  
  async isOnline(): Promise<boolean> {
    let authenticated = true;
    try {
      const res = await this.get<any>("/v1/auth")
      authenticated = res.authenticated;
    } catch (error) {
      authenticated = false;
    }
    return authenticated;
  }

  // ---------------------------------------------------------
  // Workspaces
  // ---------------------------------------------------------
  workspaces = {
    list: async (): Promise<WorkspaceInfo[]> => {
      const data = await this.get<WorkspacesListResponse>("/v1/workspaces");
      return data.workspaces;
    },

    get: async (slug: string): Promise<WorkspaceInfo> => {
      return this.get<WorkspaceInfo>(`/v1/workspace/${slug}`);
    },

    create: async (workspace: WorkspaceCreateDto): Promise<WorkspaceInfo> => {
      const data = await this.post<{ workspace: WorkspaceInfo }>(
        "/v1/workspace/new",
        workspace
      );
      return data.workspace;
    },

    delete: async (id: string): Promise<boolean> => {
      const data = await this.del<{ success: boolean }>(`/v1/workspaces/${id}`);
      return data.success;
    },

    // -----------------------------
    // Documents
    // -----------------------------
    documents: async (slug: string): Promise<DocumentInfo[]> => {
      const data = await this.get<DocumentsListResponse>(
        `/v1/workspace/${slug}/documents`
      );
      return data.documents;
    },

    deleteDocument: async (docId: string): Promise<boolean> => {
      const data = await this.del<{ success: boolean }>(`/v1/document/${docId}`);
      return data.success;
    },

    // -----------------------------
    // Ingest
    // -----------------------------
    ingest: async (slug: string, file: string): Promise<boolean> => {
      const data = await this.post<{ success: boolean }>(
        `/v1/workspace/${slug}/ingest`,
        { file }
      );
      return data.success;
    },

    // -----------------------------
    // Query (RAG)
    // -----------------------------
    query: async (slug: string, query: string): Promise<WorkspaceQueryResponse> => {
      return this.post(`/v1/workspace/${slug}/query`, { query });
    },

    // -----------------------------
    // Threads
    // -----------------------------
    threads: {
      list: async (slug: string): Promise<WorkspaceThreadSummary[]> => {
        const data = await this.get<{ threads: WorkspaceThreadSummary[] }>(
          `/v1/workspace/${slug}/thread`
        );
        return data.threads;
      },

      create: async (
        slug: string,
        messages: LLMMessage[]
      ): Promise<WorkspaceThreadSummary> => {
        const data = await this.post<{ thread: WorkspaceThreadSummary }>(
          `/v1/workspace/${slug}/thread`,
          { messages }
        );
        return data.thread;
      },

      append: async (
        slug: string,
        threadId: string,
        messages: LLMMessage[]
      ): Promise<WorkspaceThreadSummary> => {
        const data = await this.post<{ thread: WorkspaceThreadSummary }>(
          `/v1/workspace/${slug}/thread/${threadId}`,
          { messages }
        );
        return data.thread;
      },

      delete: async (
        slug: string,
        threadId: string
      ): Promise<boolean> => {
        const data = await this.del<{ success: boolean }>(
          `/v1/workspace/${slug}/thread/${threadId}`
        );
        return data.success;
      }
    }
  };

  system = {
    getSettings: async (): Promise<SettingsResponse> => {
      return this.get("/v1/system");
    }
  };

  // ---------------------------------------------------------
  // Workspace Chat (streaming)
  // ---------------------------------------------------------
  async *workspaceStreamChat(
    slug: string,
    messages: LLMMessage[],
    signal?: AbortSignal
  ): AsyncGenerator<WorkspaceStreamChunk> {
    const res = await fetch(`${this.baseUrl}/v1/workspace/${slug}/stream-chat`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify({ messages }),
      signal
    });

    const reader = res.body;

    if (!reader) return;

    while (true) {
      if (signal?.aborted) return;

      let text = "";

      for await (const chunk of res.body) {
        text += chunk.toString("utf8");
      }

      yield JSON.parse(text) as WorkspaceStreamChunk;
    }
  }

  // ---------------------------------------------------------
  // OpenAI-compatible completions (best for autocomplete)
  // ---------------------------------------------------------
  async openAIChatCompletion(
    req: OpenAIChatCompletionRequest,
    signal?: AbortSignal
  ): Promise<OpenAIChatCompletionResponse> {
    return this.post("/v1/openai/chat/completions", req, signal);
  }

  // ---------------------------------------------------------
  // Embeddings
  // ---------------------------------------------------------
  async embed(text: string): Promise<number[]> {
    const data = await this.post<EmbeddingsResponse>("/v1/embeddings", { text });
    return data.embedding;
  }

  // ---------------------------------------------------------
  // Documents (optional)
  // ---------------------------------------------------------
  async listDocuments(): Promise<DocumentsListResponse> {
    return this.get("/v1/documents");
  }
}

export { AnythingLLMClientConfig, AnythingLLMClient };