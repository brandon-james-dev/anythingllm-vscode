import { createContext, useContext } from "react";
import { AnythingLLMClientConfig } from "../anythingllm-client/anythingllm-client";

export const AnythingLLMClientConfigContext = createContext<AnythingLLMClientConfig | undefined>(undefined);

export function useAnythingLLMClientConfig() {
  const ctx = useContext(AnythingLLMClientConfigContext);
  if (!ctx) {
    throw new Error("useAnythingLLMClientConfig must be used inside <AnythingLLMClientConfigContext>");
  }
  return ctx;
}