"use client";

import {Minus, Plus} from "@phosphor-icons/react";
import {useState} from "react";
import type {Day} from "@/content/types";

export function DayAccordion({
  days,
  morning,
  afternoon,
}: {
  days: Day[];
  morning: string;
  afternoon: string;
}) {
  const [open, setOpen] = useState(0);

  return (
    <div className="border-t border-line">
      {days.map((day, index) => {
        const expanded = open === index;
        const panelId = `jour-panel-${index}`;
        return (
          <div key={`${day.label}-${index}`} className="border-b border-line">
            <h2>
              <button
                type="button"
                className="flex min-h-11 w-full items-center justify-between gap-6 py-5 text-left"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? -1 : index)}
              >
                <span className="min-w-0">
                  <span className="label text-muted">
                    {day.label}
                  </span>
                  <span className="mt-2 block title-3 text-brand">
                    {day.title}
                  </span>
                </span>
                {expanded ? (
                  <Minus size={22} weight="light" className="shrink-0 text-brand" aria-hidden="true" />
                ) : (
                  <Plus size={22} weight="light" className="shrink-0 text-brand" aria-hidden="true" />
                )}
              </button>
            </h2>
            <div
              id={panelId}
              className={expanded ? "grid gap-3 pb-6 min-[700px]:grid-cols-2" : "hidden"}
            >
              <div className="border-t border-clay pt-4">
                <p className="label text-muted">
                  {morning}
                </p>
                <p className="mt-2">{day.morning}</p>
              </div>
              <div className="border-t border-clay pt-4">
                <p className="label text-muted">
                  {afternoon}
                </p>
                <p className="mt-2">{day.afternoon}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
