"use client";

import * as React from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

const SIZE_DATA = [
  { size: "XS", chest: "31–33", waist: "24–26", hips: "34–36", us: "0–2" },
  { size: "S",  chest: "33–35", waist: "26–28", hips: "36–38", us: "4–6" },
  { size: "M",  chest: "35–37", waist: "28–30", hips: "38–40", us: "8–10" },
  { size: "L",  chest: "37–39", waist: "30–32", hips: "40–42", us: "12–14" },
  { size: "XL", chest: "39–41", waist: "32–34", hips: "42–44", us: "16–18" },
  { size: "XXL",chest: "41–44", waist: "34–37", hips: "44–47", us: "20–22" },
];

export function SizeGuideModal({ open, onClose }: Props) {
  React.useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-obsidian/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-xl bg-bone p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-heading font-semibold">Size Guide</h2>
          <button
            onClick={onClose}
            aria-label="Close size guide"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate hover:bg-ash hover:text-obsidian transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="mb-4 text-ui text-slate">
          All measurements are in inches. For the best fit, measure over your undergarments.
        </p>

        <div className="overflow-x-auto rounded-lg border border-ash">
          <table className="w-full text-ui">
            <thead className="bg-ash/60">
              <tr>
                {["Size", "Chest", "Waist", "Hips", "US Size"].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-micro font-semibold uppercase tracking-widest text-slate">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SIZE_DATA.map((row, i) => (
                <tr key={row.size} className={i % 2 === 0 ? "bg-bone" : "bg-warmWhite"}>
                  <td className="px-4 py-2.5 font-semibold text-obsidian">{row.size}</td>
                  <td className="px-4 py-2.5 text-slate">{row.chest}"</td>
                  <td className="px-4 py-2.5 text-slate">{row.waist}"</td>
                  <td className="px-4 py-2.5 text-slate">{row.hips}"</td>
                  <td className="px-4 py-2.5 text-slate">{row.us}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-micro text-slate">
          Between sizes? We recommend sizing up for a relaxed fit, or sizing down for a fitted look.
        </p>
      </div>
    </div>
  );
}
