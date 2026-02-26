import { createContext, useContext } from "react";
import { Webview } from "vscode";

export const VSCodeContext = createContext<Webview | null>(null);

export function useVSCode() {
  const ctx = useContext(VSCodeContext);
  if (!ctx) {
    throw new Error("useVSCode must be used inside <VSCodeProvider>");
  }
  return ctx;
}