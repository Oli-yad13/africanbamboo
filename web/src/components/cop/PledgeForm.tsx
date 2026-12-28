"use client";

import { useRef, useState, type ReactNode } from "react";
import { cop } from "@/content/cop";
import { ToConfirm } from "@/components/ui";
import { Field, Sent, Submit, deliver, focusFirstError, isEmail, type Outcome, type Row } from "@/components/contact/form";

type Values = { name: string; organization: string; email: string };
type Errors = Partial<Record<keyof Values, string>>;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Please enter your full name.";
  if (!v.organization.trim()) e.organization = "Please enter the organization making the pledge.";
  if (!v.email.trim()) e.email = "Please enter your email.";
  else if (!isEmail(v.email)) e.email = "That email address looks incomplete. Please check it, for example name@organization.org.";
  return e;
}

const p = cop.pledge;
/** "Partner ([AMOUNT])": the amount is still to confirm, so it is said so, never filled in. */
const levelText = (i: number) => `${p.levels[i].label} (${p.levels[i].amount ?? "amount to confirm"})`;

/**
 * The pledge, after "Put your name on African climate action": as the
 * organization is typed, its name is set into an engineered bamboo board
 * for the pavilion, one laminate thicker for each level. Beside it, the
 * level (a real radio group), who is pledging, and the send.
 */
function Board({ level, org }: { level: number; org: string }) {
  return (
    <figure className="pb-board-wrap" aria-hidden="true">
      <div className="pb-board" data-level={level}>
        <span className="pb-board-name" data-empty={org.trim() ? undefined : ""}>
          {org.trim() || "Your organization"}
        </span>
        <span className="pb-board-level">{p.levels[level].label}</span>
      </div>
      <figcaption className="pb-board-cap">Bamboo Cloud Pavilion, COP32, Addis Ababa 2027</figcaption>
    </figure>
  );
}

export function PledgeForm({ intro }: { intro: ReactNode }) {
  const [level, setLevel] = useState(p.defaultLevel);
  const [values, setValues] = useState<Values>({ name: "", organization: "", email: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<{ outcome: Outcome; rows: Row[] } | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const set = (k: keyof Values) => (val: string) => {
    const next = { ...values, [k]: val };
    setValues(next);
    if (tried) setErrors(validate(next));
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTried(true);
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => focusFirstError(form.current));
      return;
    }
    const rows: Row[] = [
      { label: p.yourPledge.replace(/:$/, ""), value: levelText(level) },
      { label: p.fields.name, value: values.name.trim() },
      { label: p.fields.organization, value: values.organization.trim() },
      { label: p.fields.email, value: values.email.trim() },
    ];
    const outcome = deliver(`COP32 pledge: ${p.levels[level].label}, ${values.organization.trim()}`, rows);
    setDone({ outcome, rows });
  };

  if (done) {
    return (
      <div className="pb">
        <div className="pb-side">
          {intro}
          <Board level={level} org={values.organization} />
        </div>
        <div className="pb-main">
          <Sent outcome={done.outcome} what="pledge" rows={done.rows} onEdit={() => setDone(null)} />
        </div>
      </div>
    );
  }

  return (
    <div className="pb">
      <div className="pb-side">
        {intro}
        <Board level={level} org={values.organization} />
      </div>
      <div className="pb-main">
    <form ref={form} noValidate onSubmit={onSubmit} aria-label="Pledge to the Bamboo Cloud Pavilion" className="flex flex-col gap-8">
      <fieldset>
        <legend className="t-h3 mb-5">{p.levelsLegend}</legend>
        <div className="pb-levels">
          {p.levels.map((l, i) => (
            <label key={l.label} className="pb-level">
              <input type="radio" name="level" value={l.label} checked={level === i} onChange={() => setLevel(i)} className="peer sr-only" />
              <span className="pb-level-in">
                <span className="pb-level-marks" aria-hidden="true">
                  {Array.from({ length: i + 1 }, (_, k) => (
                    <span key={k} />
                  ))}
                </span>
                <span className="display pb-level-name">{l.label}</span>
                <span className="pb-level-amount">{l.amount ?? <ToConfirm>amount to confirm</ToConfirm>}</span>
                <span aria-hidden="true" className="pb-level-dot" />
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-8 sm:grid-cols-2 sm:gap-6">
        <Field id="pledge-name" label={p.fields.name} value={values.name} onChange={set("name")} error={errors.name} required autoComplete="name" />
        <Field
          id="pledge-organization"
          label={p.fields.organization}
          value={values.organization}
          onChange={set("organization")}
          error={errors.organization}
          required
          autoComplete="organization"
        />
      </div>
      <Field
        id="pledge-email"
        type="email"
        label={p.fields.email}
        value={values.email}
        onChange={set("email")}
        error={errors.email}
        required
        autoComplete="email"
      />

      <div className="flex flex-col gap-6 border-t border-rule pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite" className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {p.yourPledge}{" "}
          <strong className="font-medium">{p.levels[level].label}</strong>
          {p.levels[level].amount ? <strong className="font-medium">({p.levels[level].amount})</strong> : <ToConfirm>amount to confirm</ToConfirm>}
        </p>
        <Submit>{p.submit}</Submit>
      </div>
    </form>
      </div>
    </div>
  );
}
