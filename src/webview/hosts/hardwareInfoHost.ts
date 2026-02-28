import { HostRouter } from "./hostRouter";
import { getCpuInfo, getGpuInfo } from "../../utils";

export function registerHardwareInfoHost(router: HostRouter) {
    router.register("getHardwareInfo", async (msg, webview) => {
        const cpuInfo = getCpuInfo();
        const gpuInfo = getGpuInfo();

        webview.postMessage({
            type: "getHardwareInfo",
            requestId: msg.requestId,
            cpuInfo,
            gpuInfo
        });
    });
}