import React from "react";

interface Props {
  label: string;
  value: string;
  type?: string;
  onChange: (v: string) => void;
}

export default function TextInput({ label, value, type = "text", onChange }: Props) {
  return (
    <div style={{ marginBottom: "0.75rem" }}>
      <label>{label}</label>
      <input
        aria-label={label}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%" }}
      />
    </div>
  );
}