import { HashRouter, Routes, Route, NavLink } from "react-router-dom";
import { Workspaces, About } from "./pages";
import { Webview } from "vscode";
import { VSCodeContext } from "./vscodeContext";
import { harwareInfoClient, settingsClient, systemClient, workspaceClient } from "./vscode-client";

export default function App({ vscode }: { vscode: Webview }) {
  workspaceClient.setVSCode(vscode)
  settingsClient.setVSCode(vscode)
  harwareInfoClient.setVSCode(vscode);
  systemClient.setVSCode(vscode);

  return (
    <>
      <h2>AnythingLLM Coder</h2>
      <HashRouter>
        <VSCodeContext.Provider value={vscode}>
          <nav className="nav">
            <NavLink
              to="/"
              aria-label="Go to workspaces"
              className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
            >
              Workspaces
            </NavLink>

            <NavLink
              to="/about"
              aria-label="Go to about"
              className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
            >
              About
            </NavLink>
          </nav>
          <Routes>
            <Route path="/" element={<Workspaces />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </VSCodeContext.Provider>
      </HashRouter>
    </>
  );
}