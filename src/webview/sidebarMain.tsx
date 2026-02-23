import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./sidebar.css";

declare function acquireVsCodeApi(): any;
const vscode = acquireVsCodeApi();

const root = createRoot(document.getElementById("root")!);
root.render(<App vscode={vscode} />);