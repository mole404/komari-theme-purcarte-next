import { useEffect, useMemo, useState } from "react";
import { cn, formatBytes } from "@/utils";
import { useAppConfig } from "@/config";
import { useIsMobile } from "@/hooks/useMobile";
import { CurrentTimeChip, StatChip } from "./StatChips";
import { GroupSelector } from "./GroupSelector";
import { SortToggleMenu } from "./SortToggleMenu";
import { useLocale } from "@/config/hooks";
import type { StatsBarProps, SortKey } from "./types";
import { Card } from "@/components/ui/card";
import {
  ArrowUpDown,
  Gauge,
  Globe,
  Server,
  type LucideIcon,
} from "lucide-react";
export type { StatsBarProps };

interface StatEntry {
  key: string;
  label: string;
  lines: string[];
  icon?: LucideIcon;
  widthClass?: string;
  isLabelVertical?: boolean;
  textLeft?: boolean;
}

export const StatsBar = (props: StatsBarProps) => {
  const {
    stats,
    loading,
    groups,
    selectedGroup,
    onSelectGroup,
    onSort: onSortProp,
    sortKey: sortKeyProp,
    sortDirection: sortDirectionProp,
  } = props;

  const [sortState, setSortState] = useState<{
    key: SortKey;
    direction: "asc" | "desc";
  }>({
    key: sortKeyProp ?? null,
    direction: sortDirectionProp ?? "desc",
  });

  useEffect(() => {
    setSortState({
      key: sortKeyProp ?? null,
      direction: sortDirectionProp ?? "desc",
    });
  }, [sortKeyProp, sortDirectionProp]);

  const { key: sortKey, direction: sortDirection } = sortState;

  const handleSort = (key: SortKey) => {
    let newDirection: "asc" | "desc" = "desc";
    if (key !== null && key === sortKey) {
      newDirection = sortDirection === "desc" ? "asc" : "desc";
    }
    setSortState({ key, direction: newDirection });
    if (onSortProp) {
      onSortProp(key, newDirection);
    }
  };

  const {
    isShowStatsInHeader,
    mergeGroupsWithStats,
    enableGroupedBar,
    enableSortControl,
  } = useAppConfig();
  const isMobile = useIsMobile();
  const { t } = useLocale();

  const resolvedStats = useMemo<StatEntry[]>(() => {
    const getLabel = (compactLabel: string, fullLabel: string) =>
      isShowStatsInHeader ? (isMobile ? fullLabel : compactLabel) : fullLabel;

    return [
      {
        key: "currentOnline",
        label: getLabel(
          t("statsBar.currentOnline"),
          t("statsBar.currentOnline")
        ),
        icon: Server,
        widthClass: "w-[120px]",
        lines: [loading ? "..." : `${stats.onlineCount} / ${stats.totalCount}`],
      },
      {
        key: "regionOverview",
        label: getLabel(t("statsBar.region"), t("statsBar.region")),
        icon: Globe,
        widthClass: "w-[100px]",
        lines: [loading ? "..." : String(stats.uniqueRegions)],
      },
      {
        key: "trafficOverview",
        label: getLabel(t("statsBar.trafficShort"), t("statsBar.traffic")),
        icon: ArrowUpDown,
        widthClass: "w-[240px]",
        lines: loading
          ? ["..."]
          : [
              `${t("node.uploadPrefix")} ${formatBytes(stats.totalTrafficUp)}`,
              `${t("node.downloadPrefix")} ${formatBytes(
                stats.totalTrafficDown
              )}`,
            ],
        isLabelVertical: !isMobile && isShowStatsInHeader,
        textLeft: true,
      },
      {
        key: "networkSpeed",
        label: getLabel(
          t("statsBar.networkSpeedShort"),
          t("statsBar.networkSpeed")
        ),
        icon: Gauge,
        widthClass: "w-[250px]",
        lines: loading
          ? ["..."]
          : [
              `${t("node.uploadPrefix")} ${formatBytes(
                stats.currentSpeedUp
              )}/s`,
              `${t("node.downloadPrefix")} ${formatBytes(
                stats.currentSpeedDown
              )}/s`,
            ],
        isLabelVertical: !isMobile && isShowStatsInHeader,
        textLeft: true,
      },
    ];
  }, [loading, stats, isMobile, isShowStatsInHeader, t]);

  const showGroupTabs =
    enableGroupedBar && groups && groups.length > 1 && !!onSelectGroup;

  if (isShowStatsInHeader && !isMobile) {
    return (
      <div className="flex items-center gap-2">
        {enableGroupedBar && mergeGroupsWithStats && (
          <GroupSelector
            groups={groups}
            selectedGroup={selectedGroup}
            onSelectGroup={onSelectGroup}
          />
        )}
        <div className="flex items-center gap-1.5">
          <CurrentTimeChip isInHeader={true} isMobile={isMobile} />
          {resolvedStats.map(({ key, ...rest }) => (
            <StatChip
              key={key}
              {...rest}
              isInHeader={true}
              isMobile={isMobile}
            />
          ))}
          {enableSortControl && (
            <SortToggleMenu
              onSort={handleSort}
              sortKey={sortKey}
              sortDirection={sortDirection}
            />
          )}
        </div>
      </div>
    );
  }

  const sortAction = enableSortControl ? (
    <SortToggleMenu
      onSort={handleSort}
      sortKey={sortKey}
      sortDirection={sortDirection}
    />
  ) : null;

  return (
    <Card
      className={cn(
        "page-fade-in relative my-4 flex min-w-[300px] flex-wrap items-center gap-2 overflow-hidden text-primary",
        isMobile ? "p-2 text-xs" : "p-2"
      )}>
      {showGroupTabs && (
        <GroupSelector
          groups={groups}
          selectedGroup={selectedGroup}
          onSelectGroup={onSelectGroup}
        />
      )}
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-evenly gap-x-4 gap-y-2 px-1 py-1">
        <CurrentTimeChip isMobile={isMobile} widthClass="w-[150px]" />
        {resolvedStats.map(({ key, ...rest }) => (
          <StatChip key={key} {...rest} isMobile={isMobile} />
        ))}
      </div>
      {sortAction && (
        <div className={isMobile ? "absolute right-2 top-2" : "shrink-0 pr-1"}>
          {sortAction}
        </div>
      )}
    </Card>
  );
};
