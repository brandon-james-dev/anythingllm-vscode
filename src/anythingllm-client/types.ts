// Core LLM message format
export type LLMRole = "user" | "assistant" | "system";

export interface LLMMessage {
  role: LLMRole;
  content: string;
}

// Workspace info
export interface WorkspaceInfo {
  id:            number;
  name:          string;
  slug:          string;
  createdAt:     Date;
  openAiTemp:    null;
  lastUpdatedAt: Date;
  openAiHistory: number;
  openAiPrompt:  null;
  documents:     any[];
  threads:       any[];
}

// Workspace list response
export interface WorkspacesListResponse {
  workspaces: WorkspaceInfo[];
}

// Workspace chat request/response
export interface WorkspaceChatRequest {
  messages: LLMMessage[];
  stream?: boolean;
}

export interface WorkspaceChatResponse {
  message: string;
  sources?: WorkspaceQueryHit[];
}

// Streaming chunk
export interface WorkspaceStreamChunk {
  delta?: string;
  done?: boolean;
  sources?: WorkspaceQueryHit[];
}

// Workspace RAG query
export interface WorkspaceQueryHit {
  documentId: string;
  score: number;
  snippet: string;
  source?: string;
}

export interface WorkspaceQueryResponse {
  hits: WorkspaceQueryHit[];
}

export interface WorkspaceCreateDto {
  name:                 string;
  similarityThreshold:  number;
  openAiTemp:           number;
  openAiHistory:        number;
  openAiPrompt:         string;
  queryRefusalResponse: string;
  chatMode:             string;
  topN:                 number;
}

// OpenAI-compatible completions
export interface OpenAIChatCompletionMessage {
  role: LLMRole;
  content: string;
}

export interface OpenAIChatCompletionRequest {
  model: string; // workspace slug
  messages: OpenAIChatCompletionMessage[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  stream?: boolean;
}

export interface OpenAIChatCompletionChoice {
  index: number;
  message: OpenAIChatCompletionMessage;
  finish_reason: string | null;
}

export interface OpenAIChatCompletionResponse {
  id: string;
  object: "chat.completion";
  created: number;
  model: string;
  choices: OpenAIChatCompletionChoice[];
}

// Embeddings
export interface EmbeddingsRequest {
  text: string;
}

export interface EmbeddingsResponse {
  embedding: number[];
}

// Documents (optional)
export interface DocumentInfo {
  id: string;
  title: string;
  source?: string;
  workspaceId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentsListResponse {
  documents: DocumentInfo[];
}

export interface WorkspaceThreadSummary {
  id: string;
  title?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceThreadsListResponse {
  threads: WorkspaceThreadSummary[];
}

export interface WorkspaceThreadCreateResponse {
  thread: WorkspaceThreadSummary;
}

export interface WorkspaceThreadAppendResponse {
  thread: WorkspaceThreadSummary;
}

export interface WorkspaceThreadDeleteResponse {
  success: boolean;
}

export interface WorkspaceIngestRequest {
  file: string;
}

export interface WorkspaceIngestResponse {
  success: boolean;
  documentId?: string;
}

export interface DeleteResponse {
  success: boolean;
}

export interface OpenAIChatCompletionMessage {
  role: LLMRole;
  content: string;
}

export interface OpenAIChatCompletionRequest {
  model: string; // workspace slug
  messages: OpenAIChatCompletionMessage[];
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  stream?: boolean;
}

export interface OpenAIChatCompletionChoice {
  index: number;
  message: OpenAIChatCompletionMessage;
  finish_reason: string | null;
}

export interface OpenAIChatCompletionResponse {
  id: string;
  object: "chat.completion";
  created: number;
  model: string;
  choices: OpenAIChatCompletionChoice[];
}

export interface EmbeddingsRequest {
  text: string;
}

export interface EmbeddingsResponse {
  embedding: number[];
}

export interface SettingsResponse {
  settings: Record<string, any>;
}