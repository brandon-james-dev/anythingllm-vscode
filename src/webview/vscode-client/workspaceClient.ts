import { WorkspaceInfo } from "../../anythingllm-client/types";
import { BaseClient } from "./baseClient";

export class WorkspaceClient extends BaseClient {
    constructor() {
        super();
    }

    async list(): Promise<WorkspaceInfo[]> {
        const response = await this.request<{ workspaces: WorkspaceInfo[] }>("listWorkspaces");
        return response.workspaces;
    }

    async create(name: string): Promise<WorkspaceInfo> {
        const response = await this.request<{ workspace: WorkspaceInfo }>("createWorkspace", {
            name
        });
        return response.workspace;
    }

    async delete(slug: string): Promise<void> {
        await this.request("deleteWorkspace", { slug });
    }

    async select(slug: string): Promise<void> {
        await this.request("selectWorkspace", { slug });
    }
}
