import { getAnythingLLMClient } from "../../utils";
import { HostRouter } from "./hostRouter";

export function registerSystemHost(router: HostRouter) {
    const client = getAnythingLLMClient();

    router.register("getOnlineStatus", async (msg, webview) => {
        const isOnline = await client.isOnline();
        
        webview.postMessage({
            type: "getOnlineStatus",
            requestId: msg.requestId,
            isOnline
        });
    });

    router.register("getSystemSettings", async (msg, webview) => {
        const { settings } = await client.system.getSettings();

        webview.postMessage({
            type: "getSystemSettings",
            requestId: msg.requestId,
            settings
        });
    });
}