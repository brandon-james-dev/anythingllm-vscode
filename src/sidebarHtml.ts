import type * as vscode from "vscode";
import { getNonce } from "./utils";

export function getSidebarHtml(webview: vscode.Webview, scriptUri: vscode.Uri) {
  const nonce = getNonce();
  const scriptSrc = webview.asWebviewUri(scriptUri);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy"
    content="
      default-src 'none';
      img-src ${webview.cspSource} https:;
      style-src 'unsafe-inline';
      script-src 'nonce-${nonce}';
    "
  />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AnythingLLM Settings</title>
</head>
<body>
  <div id="root"></div>
  <script nonce="${nonce}" src="${scriptSrc}"></script>
</body>
</html>`;
}