import OnlineStatusBanner from "../components/OnlineStatusBanner";
import { AnythingLLMWorkspace } from "../../anythingllm-client/api";

export interface Workspace {
  id: string;
  name?: string;
  size?: string;
  context_length?: number;
}

interface WorkspacesProps {
  vscode: any;
  workspaces: AnythingLLMWorkspace[];
  currentWorkspace: AnythingLLMWorkspace | undefined;
  setCurrentWorkspace: (v: AnythingLLMWorkspace) => void;
}

export default function Workspaces({ vscode, workspaces, currentWorkspace, setCurrentWorkspace }: WorkspacesProps) {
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
          onChange={(e) => setCurrentWorkspace(workspaces.filter(s => s.id == e.target.value)[0])}
        >
          {workspaces.length === 0 && <option>No workspaces available</option>}
          {workspaces.map((m) => (
            <option key={m.id} value={m.id}>
              {m.id}
            </option>
          ))}
        </select>
        )}
      </>
      )}
    </div>
  );
}