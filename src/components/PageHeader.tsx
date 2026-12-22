import emblem from "../assets/emblem.webp";
import wordmark from "../assets/wordmark.webp";
import { formatLongDate } from "../domain/format";

interface PageHeaderProps {
  today: string;
  onCreate: () => void;
}

export function PageHeader({ today, onCreate }: PageHeaderProps) {
  return (
    <header className="page-header page-width">
      <h1>
        <img className="emblem" src={emblem} alt="" />
        <img className="wordmark" src={wordmark} alt="MOMENTUM" />
      </h1>
      <p>{formatLongDate(today)}</p>
      <button type="button" className="button button-primary" onClick={onCreate}>
        <span aria-hidden="true">+</span> New lead or opportunity
      </button>
    </header>
  );
}
