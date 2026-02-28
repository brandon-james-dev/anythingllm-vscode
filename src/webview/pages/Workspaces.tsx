import { useEffect, useState } from "react";
import { WorkspaceInfo } from "../../anythingllm-client/types";
import { OnlineStatusBanner } from "../components";
import { workspaceClient } from "../vscode-client";

export default function Workspaces() {
  const [workspaces, setWorkspaces] = useState<WorkspaceInfo[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<WorkspaceInfo>();

  useEffect(() => {
    workspaceClient.list()
                   .then(res => {
                     setWorkspaces(res);
                     setCurrentWorkspace(res.at(0))
                   });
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