import { useEffect, useState } from "react";
import CpuInfo from "./components/CpuInfo";
import OfflineBanner from "./components/OfflineBanner";
import TextInput from "./components/TextInput";
import ModelSelect from "./components/ModelSelect";
import ActionButtons from "./components/ActionButtons";

interface Props {
  vscode: any;
}

export default function App({ vscode }: Props) {
  const [apiKey, setApiKey] = useState("");
  const [serverUrl, setServerUrl] = useState("");
  const [workspace, setWorkspace] = useState("");
  const [models, setModels] = useState<any[]>([]);
  const [currentModel, setCurrentModel] = useState("");
  const [cpu, setCpu] = useState("Loading…");
  const [online, setOnline] = useState(true);

  useEffect(() => {
    window.addEventListener("message", (event) => {
      const msg = event.data;

      if (msg.type === "init") {
        setApiKey(msg.apiKey || "");
        setServerUrl(msg.serverUrl || "");
        setWorkspace(msg.workspace || "");
      }

      if (msg.type === "models") {
        setModels(msg.models || []);
        setCurrentModel(msg.currentModel || "");
      }

      if (msg.type === "onlineStatus") {
        setOnline(msg.online);
      }

      if (msg.type === "cpuInfo") {
        setCpu(msg.cpu);
      }
    });

    vscode.postMessage({ type: "ready" });
  }, []);

  const save = () => {
    vscode.postMessage({
      type: "save",
      apiKey,
      serverUrl,
      workspace,
      model: currentModel
    });
  };

  return (
    <div style={{ padding: "1rem", fontFamily: "sans-serif" }}>
      <h2>AnythingLLM Settings</h2>

      <CpuInfo cpu={cpu} />
      <OfflineBanner online={online} />

      <TextInput label="API Key" type="password" value={apiKey} onChange={setApiKey} />
      <TextInput label="Server URL" value={serverUrl} onChange={setServerUrl} />
      <TextInput label="Workspace" value={workspace} onChange={setWorkspace} />

      <ModelSelect
        models={models}
        value={currentModel}
        onChange={setCurrentModel}
      />

      <ActionButtons
        onSave={save}
        onGenerate={() => vscode.postMessage({ type: "generate" })}
        onEdit={() => vscode.postMessage({ type: "edit" })}
      />
    </div>
  );
}