import { useId, type ReactNode } from "react";

interface CardProps {
  title: string;
  note?: string;
  children: ReactNode;
}

export function Card({ title, note, children }: CardProps) {
  const headingId = useId();
  return (
    <section className="card" aria-labelledby={headingId}>
      <header className="card-header">
        <h2 id={headingId}>{title}</h2>
        {note && <p>{note}</p>}
      </header>
      {children}
    </section>
  );
}
