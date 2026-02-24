import { useEffect, useState } from "react";

export default function OnlineStatusBanner({ vscode }: { vscode: any }) {
  const [online, setOnline] = useState(true);

  vscode.postMessage({ type: "pollAnythingLlmOnline" });
  useEffect(() => {
    window.addEventListener("message", (event) => {
      const msg = event.data;

      if (msg.type === "onlineStatus") {
        setOnline(msg.online);
      }
    });
  
    setInterval(() => {
      vscode.postMessage({ type: "pollAnythingLlmOnline" });
    }, 1000);
  }, [vscode]);

  if (online) return null;
  return (
    <div id="offlineBanner">
      AnythingLLM is not running.
    </div>
  );
}