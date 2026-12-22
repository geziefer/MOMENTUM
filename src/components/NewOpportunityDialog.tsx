import { useEffect, useId, useRef, type SubmitEvent } from "react";
import { addDays } from "../domain/dates";
import type { OpportunityDraft } from "../domain/draft";
import { formatStage } from "../domain/format";
import { OPEN_STAGES, type OpenStage } from "../domain/types";
import { Field } from "./Field";

const NOT_BLANK = ".*\\S.*";

interface NewOpportunityDialogProps {
  owners: string[];
  today: string;
  onCreate: (draft: OpportunityDraft) => void;
  onClose: () => void;
}

/** Opens as soon as it is rendered and calls `onClose` when it was closed in any way. */
export function NewOpportunityDialog({
  owners,
  today,
  onCreate,
  onClose,
}: NewOpportunityDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const ownersId = useId();

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name));
    onCreate({
      company: text("company"),
      title: text("title"),
      stage: text("stage") as OpenStage,
      value: Number(text("value")),
      owner: text("owner"),
      closeDate: text("closeDate"),
      actionTitle: text("actionTitle"),
      actionDueDate: text("actionDueDate"),
    });
    dialog.current?.close();
  }

  return (
    <dialog ref={dialog} aria-labelledby={headingId} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <h2 id={headingId}>New lead or opportunity</h2>
        <div className="fields">
          <Field label="Company">
            <input name="company" required pattern={NOT_BLANK} autoComplete="off" />
          </Field>
          <Field label="What it is about">
            <input name="title" required pattern={NOT_BLANK} autoComplete="off" />
          </Field>
          <Field label="Stage">
            <select name="stage">
              {OPEN_STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {formatStage(stage)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Value in euros">
            <input name="value" type="number" min={1} required />
          </Field>
          <Field label="Owner">
            <input name="owner" required pattern={NOT_BLANK} list={ownersId} autoComplete="off" />
          </Field>
          <datalist id={ownersId}>
            {owners.map((owner) => (
              <option key={owner} value={owner} />
            ))}
          </datalist>
          <Field label="Expected close">
            <input
              name="closeDate"
              type="date"
              min={today}
              defaultValue={addDays(today, 60)}
              required
            />
          </Field>
          <Field label="First action">
            <input name="actionTitle" required pattern={NOT_BLANK} autoComplete="off" />
          </Field>
          <Field label="Action due">
            <input
              name="actionDueDate"
              type="date"
              min={today}
              defaultValue={addDays(today, 7)}
              required
            />
          </Field>
        </div>
        <div className="dialog-buttons">
          <button type="button" className="button" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button type="submit" className="button button-primary">
            Create
          </button>
        </div>
      </form>
    </dialog>
  );
}
