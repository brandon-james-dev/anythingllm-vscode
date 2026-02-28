import { BaseClient } from "./baseClient";

export class SystemClient extends BaseClient {
    constructor() {
        super();
    }

    async settings(): Promise<Record<string, any>> {
        const response = await this.request<{ settings: Record<string, any> }>("getSystemSettings");
        return response.settings;
    }

    async isOnline(): Promise<boolean> {
        const response = await this.request<{ isOnline: boolean }>("getOnlineStatus");
        return response.isOnline;
    }
}
