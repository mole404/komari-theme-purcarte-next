import { type CSSProperties } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  cn,
  formatBytes,
  formatUptime,
  getOSImage,
  formatTrafficLimit,
} from "@/utils";
import type { NodeData } from "@/types/node";
import { Link, useNavigate } from "react-router-dom";
import { CpuIcon, MemoryStickIcon, HardDriveIcon, Info } from "lucide-react";
import Flag from "./Flag";
import { Tag } from "../ui/tag";
import { useNodeCommons } from "@/hooks/useNodeCommons";
import { CircleProgress } from "../ui/progress-circle";
import { useAppConfig } from "@/config";
import { useLocale } from "@/config/hooks";
import { NodeDisplayContainer } from "./NodeDisplay";
import { MetricRow, safeNumber } from "@/components/ui/metric-row";

const fmtBytes = (value: unknown, isSpeed = false) =>
  formatBytes(value as number, isSpeed);

const stackedLabel = (text: string) => text.replace(/[:：]\s*$/, "");

interface NodeGridContainerProps {
  nodes: NodeData[];
  enableSwap: boolean;
  selectTrafficProgressStyle: "circular" | "linear";
}

export const NodeGridContainer = ({
  nodes,
  enableSwap,
  selectTrafficProgressStyle,
}: NodeGridContainerProps) => {
  return (
    <NodeDisplayContainer nodes={nodes}>
      {(node, onShowDetails, index) => (
        <NodeGrid
          key={node.uuid}
          node={node}
          enableSwap={enableSwap}
          selectTrafficProgressStyle={selectTrafficProgressStyle}
          onShowDetails={onShowDetails}
          index={index}
        />
      )}
    </NodeDisplayContainer>
  );
};

interface NodeGridProps {
  node: NodeData;
  enableSwap: boolean;
  selectTrafficProgressStyle: "circular" | "linear";
  onShowDetails: () => void;
  index?: number;
}

export const NodeGrid = ({
  node,
  enableSwap,
  selectTrafficProgressStyle,
  onShowDetails,
  index = 0,
}: NodeGridProps) => {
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
  const { isShowHWBarInCard, isShowValueUnderProgressBar } = useAppConfig();
  const { t } = useLocale();

  const navigate = useNavigate();
  const online = Boolean(isOnline && stats);
  const hasTrafficLimit = safeNumber(node.traffic_limit) > 0;
  const na = t("node.notAvailable");
  const riseStyle = { "--stagger": index } as CSSProperties;

  return (
    <div className="aurora-lift h-full min-w-0" style={riseStyle}>
      <Card
        role="link"
        tabIndex={0}
        onClick={() => navigate(`/instance/${node.uuid}`)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            navigate(`/instance/${node.uuid}`);
          }
        }}
        className={cn(
          "aurora-rise aurora-hover flex h-full w-full cursor-pointer flex-col",
          !isOnline &&
            "border border-dashed border-(--accent-7)/70 text-(--card-ink-soft)"
        )}>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-4 pb-2">
          <Link
            to={`/instance/${node.uuid}`}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2",
              isOnline
                ? "text-(--card-ink) transition-colors hover:text-(--accent-11)"
                : "text-(--card-ink-soft)"
            )}>
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5",
                !isOnline && "grayscale"
              )}>
              <Flag flag={node.region}></Flag>
              <img
                src={getOSImage(node.os)}
                alt={node.os}
                className="size-5 object-contain"
                loading="lazy"
              />
            </span>
            <span
              className="aurora-dot"
              data-state={isOnline ? undefined : "offline"}
            />
            <CardTitle className="truncate text-base font-bold">
              {node.name}
            </CardTitle>
          </Link>
          <button
            type="button"
            aria-label={t("node.details", { name: node.name })}
            onClick={(e) => {
              e.stopPropagation();
              onShowDetails();
            }}
            className="grid size-7 shrink-0 place-items-center rounded-xl text-(--card-ink-soft) transition-colors hover:bg-(--accent-a3) hover:text-primary">
            <Info className="size-4" />
          </button>
        </CardHeader>

        {tagList.length > 0 && (
          <div className="px-4 pb-1 sm:px-5">
            <Tag tags={tagList} />
          </div>
        )}

        <CardContent
          className={cn(
            "flex flex-1 flex-col gap-3 p-4 pt-2 text-sm tabular-nums text-(--card-ink)",
            !isOnline && "text-(--card-ink-soft)"
          )}>
          {isShowHWBarInCard && (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-(--accent-a2)/60 px-2.5 py-1.5 text-[13px] font-semibold text-(--card-ink-soft)">
              <span className="flex min-w-0 items-center gap-1">
                <CpuIcon className="size-3.5 shrink-0 text-(--accent-11)" />
                <span className="truncate">
                  {safeNumber(node.cpu_cores)} {t("node.cores")}
                </span>
              </span>
              <span className="flex min-w-0 items-center gap-1">
                <MemoryStickIcon className="size-3.5 shrink-0 text-(--accent-11)" />
                <span className="truncate">{fmtBytes(node.mem_total)}</span>
              </span>
              <span className="flex min-w-0 items-center gap-1">
                <HardDriveIcon className="size-3.5 shrink-0 text-(--accent-11)" />
                <span className="truncate">{fmtBytes(node.disk_total)}</span>
              </span>
            </div>
          )}

          <div className="space-y-3">
            <MetricRow
              label={t("node.cpu")}
              percent={online ? cpuUsage : 0}
              muted={!online}
              value={online ? undefined : na}
              sub={
                isShowValueUnderProgressBar ? (
                  <span>
                    {safeNumber(node.cpu_cores)} {t("node.cores")}
                  </span>
                ) : undefined
              }
            />
            <MetricRow
              label={t("node.mem")}
              percent={online ? memUsage : 0}
              muted={!online}
              value={online ? undefined : na}
              sub={
                isShowValueUnderProgressBar ? (
                  <>
                    <span>
                      {safeNumber(node.mem_total) > 0
                        ? fmtBytes(node.mem_total)
                        : na}
                    </span>
                    <span>{online ? fmtBytes(stats.ram) : na}</span>
                  </>
                ) : undefined
              }
            />
            {enableSwap && (
              <MetricRow
                label={t("node.swap")}
                percent={online ? swapUsage : 0}
                muted={!online || !node.swap_total}
                value={
                  !online
                    ? na
                    : !node.swap_total
                    ? t("node.off")
                    : undefined
                }
                sub={
                  isShowValueUnderProgressBar ? (
                    <>
                      <span>
                        {!node.swap_total
                          ? t("node.notEnabled")
                          : fmtBytes(node.swap_total)}
                      </span>
                      <span>{online ? fmtBytes(stats.swap) : na}</span>
                    </>
                  ) : undefined
                }
              />
            )}
            <MetricRow
              label={t("node.disk")}
              percent={online ? diskUsage : 0}
              muted={!online}
              value={online ? undefined : na}
              sub={
                isShowValueUnderProgressBar ? (
                  <>
                    <span>
                      {safeNumber(node.disk_total) > 0
                        ? fmtBytes(node.disk_total)
                        : na}
                    </span>
                    <span>{online ? fmtBytes(stats.disk) : na}</span>
                  </>
                ) : undefined
              }
            />

            {selectTrafficProgressStyle === "linear" && (
              <MetricRow
                label={t("node.traffic")}
                percent={online ? trafficPercentage : 0}
                muted={!online || !hasTrafficLimit}
                value={
                  !online
                    ? na
                    : hasTrafficLimit
                    ? undefined
                    : t("node.off")
                }
                sub={
                  <>
                    <span>
                      {formatTrafficLimit(
                        node.traffic_limit,
                        node.traffic_limit_type
                      )}
                    </span>
                    <span>
                      {online
                        ? `${t("node.uploadPrefix")} ${fmtBytes(
                            stats.net_total_up
                          )} ${t("node.downloadPrefix")} ${fmtBytes(
                            stats.net_total_down
                          )}`
                        : na}
                    </span>
                  </>
                }
              />
            )}
          </div>

          {selectTrafficProgressStyle === "circular" && (
            <div className="rounded-xl border border-(--accent-a4)/40 bg-(--accent-a2)/50 p-2.5">
              <div className="flex items-center gap-3">
                {hasTrafficLimit && online ? (
                  <CircleProgress
                    value={trafficPercentage}
                    size={44}
                    strokeWidth={5}
                    centerClassName="text-xs font-semibold"
                  />
                ) : (
                  <div className="grid size-11 shrink-0 place-items-center rounded-full border border-dashed border-(--accent-6)/60 text-center text-xs font-semibold text-(--card-ink-soft)">
                    {hasTrafficLimit ? na : t("node.off")}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-[13px] text-(--card-ink-soft)">
                    <span className="font-semibold">{t("node.traffic")}</span>
                    {hasTrafficLimit && online && (
                      <span className="truncate font-semibold">
                        {formatTrafficLimit(
                          node.traffic_limit,
                          node.traffic_limit_type
                        )}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-col gap-0.5 text-[13px] font-semibold leading-tight">
                    <span className="truncate">
                      {t("node.uploadPrefix")}{" "}
                      {online ? fmtBytes(stats.net_total_up) : na}
                    </span>
                    <span className="truncate">
                      {t("node.downloadPrefix")}{" "}
                      {online ? fmtBytes(stats.net_total_down) : na}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[13px]">
            <span className="font-semibold text-(--card-ink-soft)">
              {t("node.network")}
            </span>
            <div className="flex items-center gap-2 font-semibold">
              <span>
                {t("node.uploadPrefix")}{" "}
                {online ? fmtBytes(stats.net_out, true) : na}
              </span>
              <span>
                {t("node.downloadPrefix")}{" "}
                {online ? fmtBytes(stats.net_in, true) : na}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[13px]">
            <span className="font-semibold text-(--card-ink-soft)">
              {t("node.load")}
            </span>
            <span className="truncate font-semibold">{load}</span>
          </div>

          <div className="mt-auto grid grid-cols-2 gap-2 rounded-xl bg-(--accent-a2)/55 px-2.5 py-2 text-[13px]">
            <div className="min-w-0">
              <div className="font-semibold text-(--card-ink-soft)">
                {stackedLabel(t("node.expiredAt"))}
              </div>
              <div className="mt-0.5 truncate font-semibold">{expired_at}</div>
            </div>
            <div className="min-w-0 border-l border-(--accent-4)/40 pl-2">
              <div className="font-semibold text-(--card-ink-soft)">
                {stackedLabel(t("node.uptime"))}
              </div>
              <div className="mt-0.5 truncate font-semibold">
                {online
                  ? formatUptime(safeNumber(stats.uptime))
                  : t("node.offline")}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
