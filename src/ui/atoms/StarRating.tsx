import * as React from "react";

type Props = {
  rating: number;
  count?: number;
  size?: "sm" | "md" | "lg";
  showCount?: boolean;
};

export function StarRating({ rating, count, size = "md", showCount = true }: Props) {
  const starSize = size === "sm" ? "h-3 w-3" : size === "lg" ? "h-5 w-5" : "h-4 w-4";
  const textSize = size === "sm" ? "text-micro" : "text-ui";

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const fill = Math.min(1, Math.max(0, rating - (star - 1)));
          return (
            <span key={star} className={`relative inline-block ${starSize}`}>
              {/* Empty star */}
              <svg viewBox="0 0 20 20" fill="none" className="absolute inset-0 text-ash" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 1.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.6l5.8-.8L10 1.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
              {/* Filled star (clipped to fill %) */}
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <svg viewBox="0 0 20 20" fill="currentColor" className={`${starSize} text-amber-400`} xmlns="http://www.w3.org/2000/svg">
                  <path d="M10 1.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.6l5.8-.8L10 1.5z" />
                </svg>
              </span>
            </span>
          );
        })}
      </div>
      {showCount && count != null && (
        <span className={`text-slate ${textSize}`}>({count})</span>
      )}
    </div>
  );
}
