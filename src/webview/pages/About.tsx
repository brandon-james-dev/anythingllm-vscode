import { HardwareInfo } from "../components";
import { useVSCode } from "../vscodeContext";

export default function About() {
  const vscode = useVSCode();

  return (
    <div className="page">
      <h2>About AnythingLLM Coder</h2>

      <p>
        This extension provides local, low‑latency autocomplete, inline suggestions,
        and text editing powered by AnythingLLM.
      </p>

      <h3>Features</h3>
      <ul className="feature-list">
        <li>On‑device inference using models hosted in AnythingLLM</li>
        <li>Autocomplete and inline code suggestions</li>
        <li>Streaming text generation</li>
        <li>Instruction‑based editing</li>
        <li>Model selection and workspace configuration</li>
      </ul>

      <h3>Privacy</h3>
      <p>
        All processing happens locally on your machine. No text, prompts, or model
        outputs are sent to external servers.
      </p>

      <h3>Version</h3>
      <p aria-label="Extension version information">v0.0.1</p>
      
      <h3>Hardware Information</h3>
      <HardwareInfo vscode={vscode} />
    </div>
  );
}