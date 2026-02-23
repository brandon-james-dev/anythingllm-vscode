const vscode = acquireVsCodeApi();

window.addEventListener("message", (event) => {
  const msg = event.data;

  if (msg.type === "init") {
    document.getElementById("apiKey").value = msg.apiKey || "";
    document.getElementById("serverUrl").value = msg.serverUrl || "";
    document.getElementById("workspace").value = msg.workspace || "";
  }

  if (msg.type === "models") {
    const select = document.getElementById("modelSelect");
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

    models.forEach(model => {
      const opt = document.createElement("option");
      opt.value = model.id;
      opt.textContent = model.name || model.id;
      select.appendChild(opt);
    });

    if (currentModel) select.value = currentModel;
  }

  if (msg.type === "onlineStatus") {
    const banner = document.getElementById("offlineBanner");
    banner.classList.toggle("hidden", msg.online);
  }
});

document.getElementById("saveBtn").addEventListener("click", () => {
  vscode.postMessage({
    type: "save",
    apiKey: document.getElementById("apiKey").value,
    serverUrl: document.getElementById("serverUrl").value,
    workspace: document.getElementById("workspace").value,
    model: document.getElementById("modelSelect").value
  });
});

document.getElementById("generateBtn").addEventListener("click", () => {
  vscode.postMessage({ type: "generate" });
});

document.getElementById("editBtn").addEventListener("click", () => {
  vscode.postMessage({ type: "edit" });
});

vscode.postMessage({ type: "ready" });