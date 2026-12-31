import React from "react";
import { cn } from "@/utils";

interface CircleProgressProps {
  value: number;
  maxValue?: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  centerClassName?: string;
  trackColor?: string;
  showPercentage?: boolean;
  color?: string;
  children?: React.ReactNode;
}

export const CircleProgress: React.FC<CircleProgressProps> = ({
  value,
  maxValue = 100,
  size = 40,
  strokeWidth = 4,
  className = "",
  centerClassName,
  trackColor = "stroke-(--accent-a5)",
  showPercentage = true,
  color = "",
  children,
}) => {
  const safeMax = Number.isFinite(maxValue) && maxValue > 0 ? maxValue : 100;
  const safeValue = Number.isFinite(value) ? value : 0;
  const percentage = Math.min(100, Math.max(0, (safeValue / safeMax) * 100));
  const radius = Math.max(0, size / 2 - strokeWidth / 2);
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getColor = () => {
    if (color) return color;
    if (percentage > 85) return "stroke-(--status-danger)";
    if (percentage >= 60) return "stroke-(--status-warn)";
    return "stroke-(--status-ok)";
  };

  const centerClasses = cn(
    "absolute inset-0 flex items-center justify-center tabular-nums",
    centerClassName ?? "text-xs font-semibold"
  );

  return (
    <div className={cn("relative inline-flex shrink-0", className)}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={getColor()}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      {children ? (
        <div className={centerClasses}>{children}</div>
      ) : showPercentage ? (
        <div className={centerClasses}>{percentage.toFixed(0)}%</div>
      ) : null}
    </div>
  );
};
