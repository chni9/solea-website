"use client";

import {useState, type ReactNode} from "react";
import {adminButton, adminQuiet} from "./styles";

export function ConfirmSubmit({
  action,
  label,
  confirm,
  question,
  fields,
}: {
  action: (formData: FormData) => void | Promise<void>;
  label: string;
  confirm: string;
  question: string;
  fields: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="grid gap-2">
      <form action={action} className={open ? "grid gap-2" : "hidden"}>
        {fields}
        <p className="text-base">{question}</p>
        <div className="flex flex-wrap gap-2">
          <button className={adminButton} type="submit">
            {confirm}
          </button>
          <button className={adminQuiet} type="button" onClick={() => setOpen(false)}>
            Annuler
          </button>
        </div>
      </form>
      {open ? null : (
        <button className={adminQuiet} type="button" onClick={() => setOpen(true)}>
          {label}
        </button>
      )}
    </div>
  );
}
