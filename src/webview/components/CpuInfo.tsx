import React from "react";

export default function CpuInfo({ cpu }: { cpu: string }) {
  return <div id="cpuInfo">CPU: {cpu}</div>;
}