import { useEffect, useState } from "react";
import { WorkspaceCreateDto, WorkspaceInfo } from "../../anythingllm-client/types";
import { OnlineStatusBanner } from "../components";
import { useVSCode } from "../vscodeContext";

export default function Workspaces() {
  const [workspaces, setWorkspaces] = useState<WorkspaceInfo[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<WorkspaceInfo>();
  const vscode = useVSCode();

  useEffect(() => {
    window.addEventListener("message", (event) => {
      const msg = event.data;

      if (msg.type === "workspaces") {
        const msgWorkspaces = msg.workspaces as WorkspaceInfo[];
        const msgCurrentWorkspace = msgWorkspaces.find(s => s.name == msg.currentWorkspace);

        setWorkspaces(msgWorkspaces || []);
        setCurrentWorkspace(msgCurrentWorkspace);

        const workspaceNames = msgWorkspaces.map(s => s.name);
        const workspaceWasCreated = workspaceNames.includes(msgCurrentWorkspace?.name || "anythingllm-vscode");

        if (!workspaceWasCreated) {
          console.info('The anythingllm-vscode workspace is not available. creating it.');
          
          vscode.postMessage({
            type: "createWorkspace",
            createWorkspaceEventArgs: {
              chatMode: "chat",
              openAiPrompt: "You are an AI coding assistant.",
              queryRefusalResponse: "",
              similarityThreshold: 0.7,
              openAiTemp: 0.7,
              openAiHistory: 20,
              topN: 4
            } as WorkspaceCreateDto
          });
        }
      }

      if (msg.type === "model") {
        const model = msg.body;
        console.info(model);
      }
    });

    vscode.postMessage({ type: "workspacesReady" });
    vscode.postMessage({ type: "getModel" });
  }, [])

  return (
    <div className="page">
      <OnlineStatusBanner />
      
      {workspaces.length === 0 && (
        <div aria-label="No workspaces available message">
          No workspaces available. Start AnythingLLM to load workspaces.
        </div>
      )}

      {workspaces.length > 0 && (
      <>
        <label>Workspaces</label>
        {currentWorkspace !== undefined && (
        <select
          aria-label="Workspace Select"
          value={currentWorkspace.id}
          onChange={(e) => setCurrentWorkspace(workspaces.filter(s => s.id.toString() == e.target.value)[0])}
        >
          {workspaces.length === 0 && <option>No workspaces available</option>}
          {workspaces.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        )}
      </>
      )}
    </div>
  );
}