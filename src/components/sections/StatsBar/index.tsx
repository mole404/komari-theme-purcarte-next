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
        lines: [loading ? "..." : `${stats.onlineCount} / ${stats.totalCount}`],
      },
      {
        key: "regionOverview",
        label: getLabel(t("statsBar.region"), t("statsBar.region")),
        icon: Globe,
        lines: [loading ? "..." : String(stats.uniqueRegions)],
      },
      {
        key: "trafficOverview",
        label: getLabel(t("statsBar.trafficShort"), t("statsBar.traffic")),
        icon: ArrowUpDown,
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
      // 标题栏统计固定每格宽度，避免数值变化时整排宽度抖动；外层 Header 的 @container
      // 按主内容宽度依次收起时间/地区/在线数（阈值按 fixed chips 的宽度算好），避免溢出。
      <div className="flex min-w-0 items-center justify-center gap-2">
        {showGroupTabs && (
          <div className="flex w-24 shrink-0 items-center justify-center">
            <GroupSelector
              groups={groups}
              selectedGroup={selectedGroup}
              onSelectGroup={onSelectGroup}
            />
          </div>
        )}
        <div className="flex min-w-0 items-center gap-1.5">
          <CurrentTimeChip
            isInHeader={true}
            isMobile={isMobile}
            className="w-[88px] @max-[959px]:hidden"
          />
          {resolvedStats.map(({ key, ...rest }) => (
            <StatChip
              key={key}
              {...rest}
              isInHeader={true}
              isMobile={isMobile}
              className={
                key === "currentOnline"
                  ? "w-[78px] @max-[799px]:hidden"
                  : key === "regionOverview"
                    ? "w-[76px] @max-[879px]:hidden"
                    : key === "trafficOverview"
                      ? "w-[112px]"
                      : key === "networkSpeed"
                        ? "w-[118px]"
                        : undefined
              }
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

  // 响应式列数（按 Card 的内容宽度做容器查询，不跟随视口）：
  // - < 700px：2 列；分组按钮占满整行，未开排序时最后一格（网络速率）拉满避免空格，
  //   开启排序时 5 个信息格 + 排序格正好 3 行 2 列，排序紧挨网速，不再被单独挤到下一行。
  // - 700-1100px：3 列（1024 视口约 900px、1440 打开 24rem 设置侧栏后约 880px 都落在这里）；
  //   5/6/7 个格子按余数让最后一格跨 2/3 列补满，避免裁切和空位。
  // - >= 1100px（6/5 列）或 >= 1272px（含排序的 7 列，保证 15px 字号下最长数值不裁切）：
  //   保持原有等分桌面布局，1440 默认主宽度下与旧观感一致。
  const lgCols = (showGroupTabs ? 6 : 5) + (sortAction ? 1 : 0);
  const desktopColsClass =
    lgCols === 5
      ? "@min-[1100px]:grid-cols-5"
      : lgCols === 6
        ? "@min-[1100px]:grid-cols-6"
        : "@min-[1272px]:grid-cols-7";

  const lastChildSpanClass =
    lgCols === 7
      ? "@min-[700px]:[&>*:last-child]:col-span-3 @min-[1272px]:[&>*:last-child]:col-span-1"
      : lgCols === 6
        ? showGroupTabs
          ? "[&>*:last-child]:col-span-2 @min-[700px]:[&>*:last-child]:col-span-1"
          : ""
        : "[&>*:last-child]:col-span-2 @min-[1100px]:[&>*:last-child]:col-span-1";

  return (
    <Card
      className={cn(
        "page-fade-in relative my-4 min-w-[300px] overflow-hidden text-primary @container",
        isMobile ? "p-2 text-xs" : "p-2"
      )}>
      <div
        className={cn(
          "grid min-w-0 grid-cols-2 gap-2 @min-[700px]:grid-cols-3",
          desktopColsClass,
          lastChildSpanClass
        )}>
        {showGroupTabs && (
          <div className="col-span-2 flex w-full items-center justify-center @min-[700px]:col-span-1 @max-[699px]:[&>button]:w-full @max-[699px]:[&>button]:justify-center">
            <GroupSelector
              groups={groups}
              selectedGroup={selectedGroup}
              onSelectGroup={onSelectGroup}
            />
          </div>
        )}
        <CurrentTimeChip isMobile={isMobile} />
        {resolvedStats.map(({ key, ...rest }) => (
          <StatChip key={key} {...rest} isMobile={isMobile} />
        ))}
        {sortAction && (
          <div className="flex items-center justify-center">
            {sortAction}
          </div>
        )}
      </div>
    </Card>
  );
};
