"use client";

import * as React from "react";

type AccordionItem = {
  title: string;
  content: string | string[];
};

type Props = {
  items: AccordionItem[];
};

function AccordionSection({ title, content, defaultOpen = false }: AccordionItem & { defaultOpen?: boolean }) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <div className="border-b border-ash last:border-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-left"
      >
        <span className="text-ui font-medium text-obsidian">{title}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-4 w-4 shrink-0 text-slate transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="pb-4 text-ui text-slate">
          {Array.isArray(content) ? (
            <ul className="space-y-1.5">
              {content.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate" />
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p>{content}</p>
          )}
        </div>
      )}
    </div>
  );
}

export function ProductAccordion({ items }: Props) {
  return (
    <div className="divide-y-0 rounded-lg border border-ash bg-bone px-4">
      {items.map((item, i) => (
        <AccordionSection key={item.title} {...item} defaultOpen={i === 0} />
      ))}
    </div>
  );
}
