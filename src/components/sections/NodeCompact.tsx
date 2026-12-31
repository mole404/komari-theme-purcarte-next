import { type CSSProperties, type ComponentType } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, formatBytes, formatUptime, getOSImage } from "@/utils";
import type { NodeData } from "@/types/node";
import { Link, useNavigate } from "react-router-dom";
import {
  CpuIcon,
  MemoryStickIcon,
  HardDriveIcon,
  ZapIcon,
  ArrowUpDownIcon,
  GaugeIcon,
  Info,
} from "lucide-react";
import Flag from "./Flag";
import { Tag } from "../ui/tag";
import { useNodeCommons } from "@/hooks/useNodeCommons";
import { useLocale } from "@/config/hooks";
import { NodeDisplayContainer } from "./NodeDisplay";
import { ProgressBar } from "../ui/progress-bar";
import { safeNumber } from "../ui/metric-row";

const stackedLabel = (text: string) => text.replace(/[:：]\s*$/, "");

interface NodeCompactContainerProps {
  nodes: NodeData[];
}

export const NodeCompactContainer = ({ nodes }: NodeCompactContainerProps) => {
  return (
    <NodeDisplayContainer nodes={nodes}>
      {(node, onShowDetails, index) => (
        <NodeCompact
          key={node.uuid}
          node={node}
          onShowDetails={onShowDetails}
          index={index}
        />
      )}
    </NodeDisplayContainer>
  );
};

interface NodeCompactProps {
  node: NodeData;
  onShowDetails: () => void;
  index?: number;
}

const CompactMetric = ({
  icon: Icon,
  label,
  value,
  sub,
  percent,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub: string;
  percent: number;
}) => (
  <div className="min-w-0 rounded-xl bg-(--accent-a2)/55 px-2.5 py-2">
    <div className="flex items-center gap-1 text-xs font-semibold text-(--card-ink-soft)">
      <Icon className="size-3.5 shrink-0 text-(--accent-11)" />
      <span className="truncate">{label}</span>
    </div>
    <div className="mt-1 text-[15px] font-bold leading-none tabular-nums">
      {value}
    </div>
    <div className="mt-1 truncate text-xs font-semibold text-(--card-ink-soft)">
      {sub}
    </div>
    <div className="mt-1.5">
      <ProgressBar value={percent} h="h-1.5" />
    </div>
  </div>
);

export const NodeCompact = ({
  node,
  onShowDetails,
  index = 0,
}: NodeCompactProps) => {
  const {
    stats,
    isOnline,
    tagList,
    cpuUsage,
    memUsage,
    diskUsage,
    load,
    expired_at,
  } = useNodeCommons(node);
  const { t } = useLocale();
  const navigate = useNavigate();
  const online = Boolean(isOnline && stats);
  const riseStyle = { "--stagger": index } as CSSProperties;
  const na = t("node.notAvailable");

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
              <Flag flag={node.region} />
              <img
                src={getOSImage(node.os)}
                alt={node.os}
                className="size-4 object-contain"
                loading="lazy"
              />
            </span>
            <span
              className="aurora-dot"
              data-state={isOnline ? undefined : "offline"}
            />
            <CardTitle className="truncate text-[15px] font-bold">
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
          <div className="px-4 pb-1">
            <Tag tags={tagList} />
          </div>
        )}

        <CardContent
          className={cn(
            "flex flex-1 flex-col gap-2.5 p-4 pt-2 text-[13px] tabular-nums text-(--card-ink)",
            !isOnline && "text-(--card-ink-soft)"
          )}>
          <div className="grid grid-cols-3 gap-2">
            <CompactMetric
              icon={CpuIcon}
              label={t("node.cpu")}
              value={
                online ? `${safeNumber(cpuUsage).toFixed(0)}%` : na
              }
              sub={
                safeNumber(node.cpu_cores) > 0
                  ? `${safeNumber(node.cpu_cores)} ${t("node.cores")}`
                  : na
              }
              percent={online ? cpuUsage : 0}
            />
            <CompactMetric
              icon={MemoryStickIcon}
              label={t("node.mem")}
              value={
                online ? `${safeNumber(memUsage).toFixed(0)}%` : na
              }
              sub={formatBytes(node.mem_total)}
              percent={online ? memUsage : 0}
            />
            <CompactMetric
              icon={HardDriveIcon}
              label={t("node.disk")}
              value={
                online ? `${safeNumber(diskUsage).toFixed(0)}%` : na
              }
              sub={formatBytes(node.disk_total)}
              percent={online ? diskUsage : 0}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="min-w-0 rounded-xl bg-(--accent-a2)/55 px-2.5 py-2">
              <div className="flex items-center gap-1 text-xs font-semibold text-(--card-ink-soft)">
                <GaugeIcon className="size-3.5 shrink-0 text-(--accent-11)" />
                <span className="truncate">{t("statsBar.networkSpeed")}</span>
              </div>
              <div className="mt-1 flex flex-col gap-0.5 text-[13px] font-semibold leading-tight tabular-nums">
                <span className="truncate">
                  {t("node.uploadPrefix")}{" "}
                  {online ? formatBytes(stats.net_out, true) : na}
                </span>
                <span className="truncate">
                  {t("node.downloadPrefix")}{" "}
                  {online ? formatBytes(stats.net_in, true) : na}
                </span>
              </div>
            </div>
            <div className="min-w-0 rounded-xl bg-(--accent-a2)/55 px-2.5 py-2">
              <div className="flex items-center gap-1 text-xs font-semibold text-(--card-ink-soft)">
                <ArrowUpDownIcon className="size-3.5 shrink-0 text-(--accent-11)" />
                <span className="truncate">{t("statsBar.traffic")}</span>
              </div>
              <div className="mt-1 flex flex-col gap-0.5 text-[13px] font-semibold leading-tight tabular-nums">
                <span className="truncate">
                  {t("node.uploadPrefix")}{" "}
                  {online ? formatBytes(stats.net_total_up) : na}
                </span>
                <span className="truncate">
                  {t("node.downloadPrefix")}{" "}
                  {online ? formatBytes(stats.net_total_down) : na}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[13px]">
            <span className="flex shrink-0 items-center gap-1 font-semibold text-(--card-ink-soft)">
              <ZapIcon className="size-3.5 text-(--accent-11)" />
              {t("node.load")}
            </span>
            <span className="truncate font-semibold" title={load}>
              {load}
            </span>
          </div>

          <div className="mt-auto grid grid-cols-2 gap-2 rounded-xl bg-(--accent-a2)/55 px-2.5 py-2 text-[13px]">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-(--card-ink-soft)">
                {stackedLabel(t("node.expiredAt"))}
              </div>
              <div className="mt-0.5 truncate font-semibold">{expired_at}</div>
            </div>
            <div className="min-w-0 border-l border-(--accent-4)/40 pl-2">
              <div className="text-xs font-semibold text-(--card-ink-soft)">
                {stackedLabel(t("node.uptime"))}
              </div>
              <div className="mt-0.5 truncate font-semibold">
                {online ? formatUptime(stats.uptime) : t("node.offline")}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
