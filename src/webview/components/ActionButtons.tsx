interface Props {
  onSave: () => void;
  onGenerate: () => void;
  onEdit: () => void;
}

export default function ActionButtons({ onSave, onGenerate, onEdit }: Props) {
  return (
    <>
      <button style={{ width: "100%" }} onClick={onSave}>
        Save
      </button>

      <button style={{ width: "100%", marginTop: "1rem" }} onClick={onGenerate}>
        Generate
      </button>

      <button style={{ width: "100%", marginTop: "0.5rem" }} onClick={onEdit}>
        Edit Selection
      </button>
    </>
  );
}