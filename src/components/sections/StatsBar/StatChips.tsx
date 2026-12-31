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
      <div className="min-w-0 rounded-xl border border-(--accent-a4)/40 bg-(--accent-a2)/40 px-3 py-2.5 text-left">
        <div className="flex items-center gap-1.5 text-xs font-semibold leading-none text-(--theme-text-muted-color)">
          {Icon ? (
            <Icon className="size-3.5 shrink-0 text-(--accent-11)" />
          ) : null}
          <span className="truncate">{label}</span>
        </div>
        <div
          className={cn(
            "mt-1.5 flex flex-col gap-0.5 font-semibold leading-tight tabular-nums text-(--card-ink)",
            lines.length > 1 ? "text-sm" : "text-[15px]"
          )}>
          {lines.map((line, index) => (
            <div key={index}>{line}</div>
          ))}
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
