import { useEffect, useState } from "react";
import { HashRouter, Routes, Route, NavLink } from "react-router-dom";
import { Workspaces, About } from "./pages";

export default function App({ vscode }: { vscode: any }) {
  useEffect(() => {
    window.addEventListener("message", (event) => {
      const msg = event.data;

      if (msg.type === "init") {}
    });

    vscode.postMessage({ type: "ready" });
  }, []);

  return (
    <>
      <h2>AnythingLLM Coder</h2>
      <HashRouter>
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
          <Route path="/" element={<Workspaces vscode={vscode} />} />
          <Route path="/about" element={<About vscode={vscode} />} />
        </Routes>
      </HashRouter>
    </>
  );
}