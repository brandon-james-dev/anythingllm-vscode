interface Props {
  models: any[];
  value: string;
  onChange: (v: string) => void;
}

export default function ModelSelect({ models, value, onChange }: Props) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <label>Model</label>
      <select
        aria-label="Model Select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%" }}
      >
        {models.length === 0 && <option>No models available</option>}
        {models.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name || m.id}
          </option>
        ))}
      </select>
    </div>
  );
}