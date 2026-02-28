import { useEffect, useRef, useState } from "react";
import { systemClient } from "../vscode-client";

export default function OnlineStatusBanner() {
  const [online, setOnline] = useState(true);
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    setInterval(() => {
      systemClient.isOnline().then(setOnline);
    }, 1000);
    hasRun.current = true;
  }, []);

  if (online) return null;
  return (
    <div id="offlineBanner">
      AnythingLLM is not running.
    </div>
  );
}