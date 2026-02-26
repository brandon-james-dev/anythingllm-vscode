import { createRoot } from "react-dom/client";
import * as vscodeApi from 'vscode';
import App from "./App";
import "./sidebar.css";

declare function acquireVsCodeApi(): vscodeApi.Webview;
const vscode = acquireVsCodeApi();

const root = createRoot(document.getElementById("root")!);
root.render(<App vscode={vscode} />);