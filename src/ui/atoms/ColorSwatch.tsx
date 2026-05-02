import * as React from "react";

type Props = {
  color: string;
  colorHex: string;
  selected?: boolean;
  onClick?: () => void;
  size?: "sm" | "md";
};

export function ColorSwatch({ color, colorHex, selected = false, onClick, size = "md" }: Props) {
  const dim = size === "sm" ? "h-4 w-4" : "h-6 w-6";
  const isLight = isLightColor(colorHex);

  return (
    <button
      type="button"
      title={color}
      aria-label={color}
      aria-pressed={selected}
      onClick={onClick}
      className={[
        "rounded-full transition-all duration-150",
        dim,
        selected
          ? isLight
            ? "ring-2 ring-offset-1 ring-obsidian"
            : "ring-2 ring-offset-1 ring-obsidian"
          : "hover:ring-2 hover:ring-offset-1 hover:ring-slate",
      ].join(" ")}
      style={{ backgroundColor: colorHex, border: isLight ? "1px solid #d0d0d0" : "none" }}
    />
  );
}

function isLightColor(hex: string): boolean {
  const c = hex.replace("#", "");
  if (c.length < 6) return true;
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 180;
}
