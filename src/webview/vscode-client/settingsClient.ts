import { BaseClient } from "./baseClient";

export class SettingsClient extends BaseClient {
    constructor() {
        super();
    }

    async getSettings(): Promise<any> {
        const response = await this.request<{ settings: any }>("getSettings");
        return response.settings;
    }

    async updateSettings(settings: any): Promise<void> {
        await this.request("updateSettings", { settings });
    }
}
