import type * as vscode from "vscode";
import { getNonce } from "./utils";

export function getSidebarHtml(webview: vscode.Webview, scriptUri: vscode.Uri): string {
    const nonce = getNonce();

    const scriptSrc = webview.asWebviewUri(scriptUri);

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy"
        content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AnythingLLM Settings</title>
</head>
<body style="font-family: sans-serif; padding: 1rem;">
    <h2>AnythingLLM Settings</h2>

    <div id="cpuInfo">
        CPU: Loading…
    </div>

    <div id="offlineBanner">
        AnythingLLM is not running.
    </div>

    <label>API Key</label>
    <input id="apiKey" type="password" style="width:100%; margin-bottom:0.75rem;" />

    <label>Server URL</label>
    <input id="serverUrl" type="text" style="width:100%; margin-bottom:0.75rem;" />

    <label>Workspace</label>
    <input id="workspace" type="text" style="width:100%; margin-bottom:0.75rem;" />

    <label>Model</label>
    <select id="modelSelect" style="width:100%; margin-bottom:1rem;">
        <option value="">Loading...</option>
    </select>

    <button id="saveBtn" style="width:100%;">Save</button>
    <button id="generateBtn" style="margin-top:1rem; width:100%;">Generate</button>
    <button id="editBtn" style="margin-top:0.5rem; width:100%;">Edit Selection</button>

    <script nonce="${nonce}" src="${scriptSrc}"></script>
</body>
</html>
`;
}