import { BaseClient } from "./baseClient";

export class HardwareInfoClient extends BaseClient {
    constructor() {
        super();
    }

    async getHardwareInfo(): Promise<any> {
        const response = await this.request<{ cpuInfo: string, gpuInfo: string[] }>("getHardwareInfo");
        return response;
    }
}
