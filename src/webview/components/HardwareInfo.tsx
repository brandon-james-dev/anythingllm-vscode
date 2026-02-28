import { useEffect, useState } from "react";
import { harwareInfoClient } from "../vscode-client";

export default function HardwareInfo() {
  const [cpuInfo, setCpuInfo] = useState<string>();
  const [gpuInfo, setGpuInfo] = useState<string[]>([]);

  useEffect(() => {
    harwareInfoClient.getHardwareInfo()
                     .then(hwInfo => {
                        const { cpuInfo, gpuInfo } = hwInfo;
                        setCpuInfo(cpuInfo);
                        setGpuInfo(gpuInfo);
                     })
  }, [])

  return (
    <>
      {cpuInfo && (
        <>
          <label>Your CPU</label>
          <div id="cpuInfo">{cpuInfo}</div>
        </>
      )}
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