import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import { formatStage } from "../domain/format";
import { describeChanges } from "../domain/move";
import type { BoardStage, Opportunity } from "../domain/types";
import { Field } from "./Field";

interface MoveDialogProps {
  opportunity: Opportunity;
  to: BoardStage;
  today: string;
  onMove: (comment: string) => void;
  onClose: () => void;
}

/** Opens as soon as it is rendered and calls `onClose` when it was closed in any way. */
export function MoveDialog({ opportunity, to, today, onMove, onClose }: MoveDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const headingId = useId();
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    input.current?.focus();
  }, []);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onMove(comment);
    dialog.current?.close();
  }

  return (
    <dialog ref={dialog} aria-labelledby={headingId} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <h2 id={headingId}>
          Move {opportunity.company} to {formatStage(to)}
        </h2>
        <ul className="changes">
          {describeChanges(opportunity, to, today).map((change) => (
            <li key={change}>{change}</li>
          ))}
        </ul>
        <div className="fields fields-single">
          <Field label="Comment">
            <input
              ref={input}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={200}
              required
              autoComplete="off"
            />
          </Field>
        </div>
        <div className="dialog-buttons">
          <button type="button" className="button" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button type="submit" className="button button-primary" disabled={comment.trim() === ""}>
            Move deal
          </button>
        </div>
      </form>
    </dialog>
  );
}
