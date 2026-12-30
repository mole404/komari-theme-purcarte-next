import { cn } from "@/utils";

const clampPercent = (value: number) => {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
};

const getFillColor = (percentage: number) => {
  if (percentage > 85) return "var(--status-danger)";
  if (percentage >= 60) return "var(--status-warn)";
  return "var(--status-ok)";
};

export const ProgressBar = ({
  value,
  h = "h-1.5",
  className,
}: {
  value: number;
  h?: string;
  className?: string;
}) => {
  const clampedValue = clampPercent(value);
  const fillColor = getFillColor(clampedValue);

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-full bg-(--accent-a3) shadow-[inset_0_1px_1px_rgba(0,0,0,0.06)]",
        h
      )}>
      <div
        className={cn("h-full w-full rounded-full", className)}
        style={{
          transform: `scaleX(${clampedValue / 100})`,
          transformOrigin: "left center",
          transition: "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
          background: `linear-gradient(90deg, color-mix(in oklab, ${fillColor} 55%, transparent), ${fillColor})`,
        }}
      />
    </div>
  );
};
