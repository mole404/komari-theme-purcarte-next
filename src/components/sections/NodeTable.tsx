import { useEffect, useRef, useState, type ComponentType } from "react";
import { cn, formatBytes, formatTrafficLimit, formatUptime, getOSImage } from "@/utils";
import type { NodeData } from "@/types/node";
import { Link } from "react-router-dom";
import {
  CpuIcon,
  MemoryStickIcon,
  HardDriveIcon,
  ChevronRight,
} from "lucide-react";
import Flag from "./Flag";
import { Tag } from "../ui/tag";
import { useNodeCommons } from "@/hooks/useNodeCommons";
import { CircleProgress } from "../ui/progress-circle";
import { ProgressBar } from "../ui/progress-bar";
import { safeNumber } from "../ui/metric-row";
import Instance from "@/pages/instance/Instance";
import PingChart from "@/pages/instance/PingChart";
import { useAppConfig } from "@/config";
import { useLocale } from "@/config/hooks";
import { Card } from "../ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

interface NodeTableProps {
  nodes: NodeData[];
  enableSwap: boolean;
  enableListItemProgressBar: boolean;
  selectTrafficProgressStyle: "circular" | "linear";
}

// 给流量列更多宽度，避免「总流量」说明被截断；名称列占 2fr，其余按内容需求分配
const getGridTemplate = (enableSwap: boolean) =>
  enableSwap
    ? "minmax(200px,2fr) repeat(4,minmax(92px,1fr)) minmax(100px,1.05fr) minmax(126px,1.35fr) minmax(72px,0.75fr)"
    : "minmax(200px,2fr) repeat(3,minmax(92px,1fr)) minmax(100px,1.05fr) minmax(126px,1.35fr) minmax(72px,0.75fr)";

export const NodeTable = ({
  nodes,
  enableSwap,
  enableListItemProgressBar,
  selectTrafficProgressStyle,
}: NodeTableProps) => {
  const { t } = useLocale();
  const gridTemplate = getGridTemplate(enableSwap);

  return (
    <ScrollArea className="w-full" showHorizontalScrollbar>
      <div className="min-w-[1080px] px-2 pb-2">
        <Card className="page-fade-in overflow-hidden">
          <div
            className="grid items-center gap-3 border-b border-(--accent-a4)/40 bg-(--accent-a2)/40 px-3 py-2.5 text-[13px] font-semibold text-(--card-ink-soft)"
            style={{ gridTemplateColumns: gridTemplate }}>
            <div className="pl-[4.75rem]">{t("node.name")}</div>
            <div>{t("node.cpu")}</div>
            <div>{t("node.mem")}</div>
            {enableSwap && <div>{t("node.swap")}</div>}
            <div>{t("node.disk")}</div>
            <div>{t("node.network")}</div>
            <div>{t("node.traffic")}</div>
            <div>{t("node.load")}</div>
          </div>
          <div className="divide-y divide-(--accent-a4)/35">
            {nodes.map((node) => (
              <NodeTableRow
                key={node.uuid}
                node={node}
                enableSwap={enableSwap}
                enableListItemProgressBar={enableListItemProgressBar}
                selectTrafficProgressStyle={selectTrafficProgressStyle}
              />
            ))}
          </div>
        </Card>
      </div>
    </ScrollArea>
  );
};

interface NodeTableRowProps {
  node: NodeData;
  enableSwap: boolean;
  enableListItemProgressBar: boolean;
  selectTrafficProgressStyle: "circular" | "linear";
}

const ResourceCell = ({
  icon: Icon,
  value,
  percent,
  showBar,
  online,
  showPercent = true,
  muted = false,
  na,
}: {
  icon: ComponentType<{ className?: string }>;
  value: string;
  percent: number;
  showBar: boolean;
  online: boolean;
  showPercent?: boolean;
  muted?: boolean;
  na: string;
}) => {
  const percentText = online ? `${percent.toFixed(0)}%` : na;
  return (
    <div className="min-w-0">
      <div
        className={cn(
          "flex items-center gap-1.5 text-[13px] font-semibold",
          muted && "text-(--card-ink-soft)"
        )}>
        <Icon className="size-4 shrink-0 text-(--accent-11)" />
        <span className="truncate">{value}</span>
      </div>
      {showPercent &&
        (showBar ? (
          <div className="mt-1.5 flex items-center gap-1.5">
            <ProgressBar value={percent} h="h-1.5" />
            <span className="w-9 shrink-0 text-right text-xs font-semibold tabular-nums text-(--card-ink-soft)">
              {percentText}
            </span>
          </div>
        ) : (
          <div className="mt-1 text-xs font-semibold tabular-nums text-(--card-ink-soft)">
            {percentText}
          </div>
        ))}
    </div>
  );
};

const NodeTableRow = ({
  node,
  enableSwap,
  enableListItemProgressBar,
  selectTrafficProgressStyle,
}: NodeTableRowProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [shouldRenderChart, setShouldRenderChart] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setShouldRenderChart(true);
      return;
    }
    // 收起动画由 transitionend 清理；若 transitionend 未触发（如高度未变化/被打断），定时兜底
    if (!shouldRenderChart) return;
    const timeout = window.setTimeout(() => {
      setShouldRenderChart(false);
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [isOpen, shouldRenderChart]);

  const {
    stats,
    isOnline,
    tagList,
    cpuUsage,
    memUsage,
    swapUsage,
    diskUsage,
    load,
    expired_at,
    trafficPercentage,
  } = useNodeCommons(node);
  const gridTemplate = getGridTemplate(enableSwap);
  const { pingChartTimeInPreview, enableInstanceDetail, enablePingChart } =
    useAppConfig();
  const { t } = useLocale();
  const showContent = isOpen || shouldRenderChart;

  // 展开内容高度随图表加载/实时数据变化，按实际高度撑开，避免被 max-h 截断后与下一行重叠
  useEffect(() => {
    if (!isOpen) {
      setContentHeight(0);
      return;
    }
    const el = contentRef.current;
    if (!el) return;
    const update = () => setContentHeight(el.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isOpen, shouldRenderChart, enableInstanceDetail, enablePingChart]);

  const hasTrafficLimit = safeNumber(node.traffic_limit) > 0 && isOnline && stats;

  return (
    <div className={cn("transition-colors", !isOnline && "bg-red-500/5")}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "grid cursor-pointer items-center gap-3 px-3 py-3 text-[13px] text-(--card-ink) transition-colors hover:bg-(--accent-a2)/40",
          isOpen && "bg-(--accent-a2)/35",
          !isOnline && "text-(--card-ink-soft)"
        )}
        style={{ gridTemplateColumns: gridTemplate }}>
        <div className="flex min-w-0 items-center gap-2">
          <ChevronRight
            className={cn(
              "size-4 shrink-0 text-(--card-ink-soft) transition-transform duration-300",
              isOpen && "rotate-90"
            )}
          />
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5",
              !isOnline && "grayscale"
            )}>
            <Flag flag={node.region} />
            <img
              src={getOSImage(node.os)}
              alt={node.os}
              className="size-4 object-contain"
              loading="lazy"
            />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <Link
              to={`/instance/${node.uuid}`}
              onClick={(e) => e.stopPropagation()}
              className="block truncate text-[15px] font-bold leading-tight hover:text-(--accent-11) hover:underline">
              {node.name}
            </Link>
            {tagList.length > 0 && <Tag tags={tagList} />}
            <div className="truncate text-xs font-semibold text-(--card-ink-soft)">
              {isOnline && stats
                ? `${expired_at} | ${formatUptime(stats.uptime)}`
                : t("node.offline")}
            </div>
          </div>
        </div>

        <ResourceCell
          icon={CpuIcon}
          value={
            safeNumber(node.cpu_cores) > 0
              ? `${safeNumber(node.cpu_cores)} ${t("node.cores")}`
              : t("node.notAvailable")
          }
          percent={cpuUsage}
          showBar={enableListItemProgressBar}
          online={isOnline}
          na={t("node.notAvailable")}
        />
        <ResourceCell
          icon={MemoryStickIcon}
          value={formatBytes(node.mem_total)}
          percent={memUsage}
          showBar={enableListItemProgressBar}
          online={isOnline}
          na={t("node.notAvailable")}
        />
        {enableSwap && (
          <ResourceCell
            icon={MemoryStickIcon}
            value={
              !node.swap_total
                ? t("node.off")
                : formatBytes(node.swap_total)
            }
            percent={swapUsage}
            showBar={enableListItemProgressBar}
            online={isOnline}
            showPercent={!!node.swap_total}
            muted={!node.swap_total}
            na={t("node.notAvailable")}
          />
        )}
        <ResourceCell
          icon={HardDriveIcon}
          value={formatBytes(node.disk_total)}
          percent={diskUsage}
          showBar={enableListItemProgressBar}
          online={isOnline}
          na={t("node.notAvailable")}
        />

        <div className="min-w-0 space-y-0.5 text-[13px] font-semibold tabular-nums">
          <div className="truncate">
            <span className="text-(--card-ink-soft)">
              {t("node.uploadPrefix")}{" "}
            </span>
            {isOnline && stats
              ? formatBytes(stats.net_out, true)
              : t("node.notAvailable")}
          </div>
          <div className="truncate">
            <span className="text-(--card-ink-soft)">
              {t("node.downloadPrefix")}{" "}
            </span>
            {isOnline && stats
              ? formatBytes(stats.net_in, true)
              : t("node.notAvailable")}
          </div>
        </div>

        <div className="min-w-0 space-y-1 text-[13px] font-semibold tabular-nums">
          <div className="truncate">
            <span className="text-(--card-ink-soft)">
              {t("node.uploadPrefix")}{" "}
            </span>
            {isOnline && stats
              ? formatBytes(stats.net_total_up)
              : t("node.notAvailable")}
          </div>
          <div className="truncate">
            <span className="text-(--card-ink-soft)">
              {t("node.downloadPrefix")}{" "}
            </span>
            {isOnline && stats
              ? formatBytes(stats.net_total_down)
              : t("node.notAvailable")}
          </div>
          {hasTrafficLimit &&
            (selectTrafficProgressStyle === "linear" ? (
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <ProgressBar value={trafficPercentage} h="h-1.5" />
                  <span className="shrink-0 text-xs font-semibold text-(--card-ink-soft)">
                    {trafficPercentage.toFixed(0)}%
                  </span>
                </div>
                <div
                  className="truncate text-xs font-semibold text-(--card-ink-soft)"
                  title={formatTrafficLimit(
                    node.traffic_limit,
                    node.traffic_limit_type
                  )}>
                  {formatTrafficLimit(
                    node.traffic_limit,
                    node.traffic_limit_type
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <CircleProgress
                  value={trafficPercentage}
                  maxValue={100}
                  size={34}
                  strokeWidth={4}
                  showPercentage={true}
                  centerClassName="text-xs font-semibold"
                />
                <span
                  className="min-w-0 truncate text-xs font-semibold text-(--card-ink-soft)"
                  title={formatTrafficLimit(
                    node.traffic_limit,
                    node.traffic_limit_type
                  )}>
                  {formatTrafficLimit(
                    node.traffic_limit,
                    node.traffic_limit_type
                  )}
                </span>
              </div>
            ))}
        </div>

        <div
          className={cn(
            "min-w-0 text-[13px] font-semibold tabular-nums",
            !isOnline && "text-(--card-ink-soft)"
          )}>
          {load.split("|").map((item, index) => (
            <div key={index} className="leading-snug">
              {item.trim()}
            </div>
          ))}
        </div>
      </div>

      <div
        className={cn(
          "overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out",
          isOpen ? "opacity-100" : "opacity-0"
        )}
        style={{ maxHeight: isOpen ? contentHeight : 0 }}
        onTransitionEnd={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.propertyName !== "max-height") return;
          if (!isOpen) {
            setShouldRenderChart(false);
          }
        }}>
        {showContent && (
          <div ref={contentRef} className="border-t border-(--accent-a4)/35 p-3">
            <div
              className={cn(
                "grid items-start gap-4",
                enablePingChart ? "grid-cols-5" : "grid-cols-1"
              )}>
              {enableInstanceDetail && (
                <div
                  className={cn(
                    "min-w-0",
                    enablePingChart && "col-span-3"
                  )}>
                  <Instance node={node} compact />
                </div>
              )}
              {enablePingChart && (
                <div
                  className={cn(
                    "min-w-0",
                    enableInstanceDetail ? "col-span-2" : "col-span-full"
                  )}>
                  {shouldRenderChart && (
                    <PingChart node={node} hours={pingChartTimeInPreview} />
                  )}
                </div>
              )}
              {!enableInstanceDetail && !enablePingChart && (
                <div className="col-span-full flex items-center justify-center py-6">
                  <div className="text-[15px] font-semibold text-(--card-ink-soft)">
                    {t("homePage.noDetailsAvailable")}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
