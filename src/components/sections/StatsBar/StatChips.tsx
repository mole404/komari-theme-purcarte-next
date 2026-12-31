import { memo, useEffect, useState, type ComponentType } from "react";
import { cn } from "@/utils";
import { useLocale } from "@/config/hooks";
import { Clock } from "lucide-react";

export const StatChip = memo(
  ({
    label,
    lines,
    icon: Icon,
    isLabelVertical,
    isInHeader,
    isMobile,
    textLeft,
  }: {
    label: string;
    lines: string[];
    icon?: ComponentType<{ className?: string }>;
    isLabelVertical?: boolean;
    isInHeader?: boolean;
    isMobile: boolean;
    textLeft?: boolean;
  }) => {
    if (isMobile || isInHeader) {
      return (
        <div
          className={cn(
            "flex shrink-0 bg-transition px-1.5 py-0.5 text-center items-center",
            isLabelVertical ? "" : "flex-col"
          )}>
          <div
            className={cn(
              "text-xs font-semibold leading-none text-(--theme-text-muted-color)",
              isMobile ? "" : "tracking-widest"
            )}
            style={
              !isMobile && isLabelVertical ? { writingMode: "vertical-rl" } : {}
            }>
            {label}
          </div>
          <div
            className={`text-xs font-semibold leading-tight tabular-nums ${
              textLeft ? "text-left" : ""
            }`}>
            {lines.map((line, index) => (
              <div key={index}>{line}</div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="flex min-w-0 items-center gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-(--accent-a3)/70 text-(--accent-11)">
          {Icon ? <Icon className="size-3.5" /> : null}
        </span>
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold leading-none text-(--theme-text-muted-color)">
            {label}
          </div>
          <div
            className={cn(
              "mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-semibold leading-none tabular-nums text-(--card-ink)",
              isMobile ? "text-[13px]" : "text-sm"
            )}>
            {lines.map((line, index) => (
              <span key={index}>{line}</span>
            ))}
          </div>
        </div>
      </div>
    );
  }
);

export const CurrentTimeChip = memo(
  ({ isInHeader, isMobile }: { isInHeader?: boolean; isMobile: boolean }) => {
    const [time, setTime] = useState(() => new Date());
    const { t } = useLocale();

    useEffect(() => {
      const timer = setInterval(() => setTime(new Date()), 1000);
      return () => clearInterval(timer);
    }, []);

    return (
      <StatChip
        key="currentTime"
        icon={Clock}
        label={t("statsBar.currentTime")}
        lines={[time.toLocaleTimeString()]}
        isInHeader={isInHeader}
        isMobile={isMobile}
      />
    );
  }
);
