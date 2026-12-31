import type { ReactNode } from "react";
import { cn } from "@/utils";
import { ProgressBar } from "@/components/ui/progress-bar";

export const clampPercent = (value: unknown): number => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, num));
};

export const safeNumber = (value: unknown): number => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

interface MetricRowProps {
  label: string;
  percent: number;
  value?: string;
  sub?: ReactNode;
  muted?: boolean;
  barHeight?: string;
}

/**
 * 卡片内的资源条目：标签 + 百分比在上、进度条在中、可选补充数值在下。
 * 百分比保持默认黑/白文字色，不做阈值着色。
 */
export const MetricRow = ({
  label,
  percent,
  value,
  sub,
  muted = false,
  barHeight = "h-2",
}: MetricRowProps) => {
  const pct = clampPercent(percent);
  const valueText = value ?? `${pct.toFixed(0)}%`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-semibold text-(--theme-text-muted-color)">
          {label}
        </span>
        <span
          className={cn(
            "text-[13px] font-semibold tabular-nums",
            muted && "text-(--theme-text-muted-color)"
          )}>
          {valueText}
        </span>
      </div>
      <ProgressBar value={pct} h={barHeight} />
      {sub && (
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[13px] font-semibold tabular-nums text-(--theme-text-muted-color)">
          {sub}
        </div>
      )}
    </div>
  );
};
