interface KeyFigureProps {
  label: string;
  value: string;
  note: string;
}

export function KeyFigure({ label, value, note }: KeyFigureProps) {
  return (
    <div className="key-figure">
      <dt>{label}</dt>
      <dd className="key-figure-value">{value}</dd>
      <dd className="key-figure-note">{note}</dd>
    </div>
  );
}
