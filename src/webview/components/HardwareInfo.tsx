import { useState } from "react";
import { useVSCode } from "../vscodeContext";

export default function HardwareInfo() {
  const [cpuInfo, setCpuInfo] = useState<string>();
  const [gpuInfo, setGpuInfo] = useState<string[]>([]);
  const vscode = useVSCode();

  window.addEventListener("message", (event) => {
    const msg = event.data;

    if (msg.type === "cpuInfo") {
      setCpuInfo(msg.cpuInfo || []);
    }

    if (msg.type === "gpuInfo") {
      setGpuInfo(msg.gpuInfo || []);
    }
  });

  vscode.postMessage({ type: "hardwareInfoReady" });

  return (
    <>
      <label>Your CPU</label>
      <div id="cpuInfo">{cpuInfo}</div>
      {gpuInfo.length > 0 && (
        <>
          <label>Your GPU(s)</label>
          <div id="gpuInfo">
            <ul className="list-style-none flex flex-col gap-1">
              {gpuInfo.map(gpu => (
                <li>{gpu}</li>
              ))}
            </ul>
          </div>
        </>
      )}
    </>);
}