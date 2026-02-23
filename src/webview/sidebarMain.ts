import "./sidebar.css";

declare function acquireVsCodeApi(): {
    postMessage(msg: any): void;
    getState(): any;
    setState(state: any): void;
};

const vscode = acquireVsCodeApi();

window.addEventListener("message", (event) => {
    const msg = event.data;

    if (msg.type === "init") {
        (document.getElementById("apiKey") as HTMLInputElement).value = msg.apiKey || "";
        (document.getElementById("serverUrl") as HTMLInputElement).value = msg.serverUrl || "";
        (document.getElementById("workspace") as HTMLInputElement).value = msg.workspace || "";
    }

    if (msg.type === "models") {
        const select = document.getElementById("modelSelect") as HTMLSelectElement;
        select.innerHTML = "";

        const models = msg.models || [];
        const currentModel = msg.currentModel || "";

        if (!models.length) {
            const opt = document.createElement("option");
            opt.value = "";
            opt.textContent = "No models available";
            select.appendChild(opt);
            return;
        }

        models.forEach((model: any) => {
            const opt = document.createElement("option");
            opt.value = model.id;
            opt.textContent = model.name || model.id;
            select.appendChild(opt);
        });

        if (currentModel) {
            select.value = currentModel;
        }
    }

    if (msg.type === "onlineStatus") {
        const banner = document.getElementById("offlineBanner") as HTMLDivElement;
        banner.style.display = msg.online ? "none" : "block";
    }

    if (msg.type === "cpuInfo") {
        const cpuInfo = document.getElementById("cpuInfo") as HTMLDivElement;
        cpuInfo.textContent = "CPU: " + msg.cpu;
    }
});

function wireEvents() {
    const saveBtn = document.getElementById("saveBtn")!;
    const generateBtn = document.getElementById("generateBtn")!;
    const editBtn = document.getElementById("editBtn")!;

    saveBtn.addEventListener("click", () => {
        vscode.postMessage({
            type: "save",
            apiKey: (document.getElementById("apiKey") as HTMLInputElement).value,
            serverUrl: (document.getElementById("serverUrl") as HTMLInputElement).value,
            workspace: (document.getElementById("workspace") as HTMLInputElement).value,
            model: (document.getElementById("modelSelect") as HTMLSelectElement).value
        });
    });

    generateBtn.addEventListener("click", () => {
        vscode.postMessage({ type: "generate" });
    });

    editBtn.addEventListener("click", () => {
        vscode.postMessage({ type: "edit" });
    });

    vscode.postMessage({ type: "ready" });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireEvents);
} else {
    wireEvents();
}