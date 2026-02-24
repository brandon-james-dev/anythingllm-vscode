import { WorkspaceCreateDto, WorkspaceInfo } from "../../anythingllm-client/types";
import OnlineStatusBanner from "../components/OnlineStatusBanner";

interface WorkspacesProps {
  vscode: any;
  workspaces: WorkspaceInfo[];
  currentWorkspace: WorkspaceInfo | undefined;
  setCurrentWorkspace: (v: WorkspaceInfo) => void;
}

export default function Workspaces({ vscode, workspaces, currentWorkspace, setCurrentWorkspace }: WorkspacesProps) {
  if (workspaces.filter(w => w.slug.indexOf("anythingllm-vscode") != -1).length == 0) {
    console.info('The anythingllm-vscode workspace is not available. creating it');
    
    vscode.postMessage({
      type: "createWorkspace",
      createWorkspaceEventArgs: {
        name: "anythingllm-vscode",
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

  window.addEventListener("message", (event) => {
    const msg = event.data;

    if (msg.type === "model") {
      const model = msg.body;
      console.info(model);
    }
  });

  vscode.postMessage({
    type: "getModel"
  });

  return (
    <div className="page">
      <OnlineStatusBanner vscode={vscode} />
      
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