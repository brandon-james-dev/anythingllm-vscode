import * as vscode from "vscode";
import { getSidebarHtml } from "./sidebarHtml";
import { HostRouter } from "./webview/hosts/hostRouter";
import { registerSettingsHost, registerWorkspaceHost } from "./webview/hosts";
import { registerHardwareInfoHost } from "./webview/hosts/hardwareInfoHost";

export class SidebarProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = "anythingllm.sidebar";
  private router = new HostRouter();

  constructor(private readonly extensionUri: vscode.Uri) {
    registerWorkspaceHost(this.router);
    registerSettingsHost(this.router);
    registerHardwareInfoHost(this.router);
  }

  resolveWebviewView(webviewView: vscode.WebviewView): void {
    const webview = webviewView.webview;
    
    webview.options = {
      enableScripts: true,
      localResourceRoots: [this.extensionUri]
    };

    const scriptUri = vscode.Uri.joinPath(
      this.extensionUri,
      "media",
      "sidebar.js"
    );

    webview.html = getSidebarHtml(webview, scriptUri);

    webview.onDidReceiveMessage((msg) => {
        this.router.dispatch(msg, webview);
    });
  }
}
