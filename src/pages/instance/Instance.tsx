import { memo, useMemo, type ComponentType, type ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { NodeData } from "@/types/node";
import {
  cn,
  formatBytes,
  formatTrafficLimit,
  formatUptime,
} from "@/utils";
import { CircleProgress } from "@/components/ui/progress-circle";
import { safeNumber } from "@/components/ui/metric-row";
import { useNodeCommons } from "@/hooks/useNodeCommons";
import { useLiveData } from "@/contexts/LiveDataContext";
import { useLocale } from "@/config/hooks";
import {
  Activity,
  ArrowUpDown,
  Boxes,
  CircuitBoard,
  Clock,
  Cpu,
  Gauge,
  HardDrive,
  Layers,
  ListTree,
  MemoryStick,
  Monitor,
  Network,
  RefreshCw,
  Terminal,
} from "lucide-react";

const SectionCard = ({
  icon: Icon,
  title,
  children,
  compact = false,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  children: ReactNode;
  compact?: boolean;
}) => (
  <Card className="overflow-hidden">
    <CardHeader
      className={cn(
        "flex flex-row items-center gap-2 space-y-0 p-4 pb-1",
        compact && "p-3 pb-1"
      )}>
      <span className="grid size-6 place-items-center rounded-lg bg-(--accent-a3) text-(--accent-11)">
        <Icon className="size-3.5" />
      </span>
      <CardTitle className={cn("text-[15px] font-bold", compact && "text-sm")}>
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className={cn("p-4 pt-2", compact && "p-3 pt-1.5")}>
      {children}
    </CardContent>
  </Card>
);

const GaugeTile = ({
  label,
  value,
  sub,
  percentage,
  compact = false,
  children,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  percentage: number;
  compact?: boolean;
  children?: ReactNode;
}) => (
  <div
    className={cn(
      "flex min-w-0 items-center gap-3 rounded-xl border border-(--accent-a4)/40 bg-(--accent-a2)/40 p-3",
      compact && "gap-2.5 p-2.5"
    )}>
    <CircleProgress
      value={percentage}
      maxValue={100}
      size={compact ? 40 : 48}
      strokeWidth={compact ? 4 : 4.5}
      centerClassName="text-xs font-semibold tabular-nums">
      {children}
    </CircleProgress>
    <div className="min-w-0 flex-1">
      <div
        className={cn(
          "text-[13px] font-semibold leading-none text-(--theme-text-muted-color)",
          compact && "text-xs"
        )}>
        {label}
      </div>
      <div
        className={cn(
          "mt-1.5 break-words text-sm font-semibold leading-snug tabular-nums text-(--card-ink)",
          compact && "mt-1 text-[13px]"
        )}>
        {value}
      </div>
      {sub ? (
        <div
          className="mt-0.5 truncate text-xs font-semibold leading-snug text-(--theme-text-muted-color)"
          title={sub}>
          {sub}
        </div>
      ) : null}
    </div>
  </div>
);

const SpecItem = ({
  icon: Icon,
  label,
  value,
  compact = false,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  compact?: boolean;
}) => (
  <div
    className={cn(
      "flex min-w-0 items-start gap-2.5 rounded-xl px-2 py-2",
      compact && "gap-2 px-1.5 py-1.5"
    )}>
    <span
      className={cn(
        "mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-(--accent-a3)/70 text-(--accent-11)",
        compact && "size-6"
      )}>
      <Icon className={cn("size-3.5", compact && "size-3")} />
    </span>
    <div className="min-w-0">
      <div
        className={cn(
          "text-[13px] font-semibold leading-none text-(--theme-text-muted-color)",
          compact && "text-xs"
        )}>
        {label}
      </div>
      <div
        className={cn(
          "mt-1 break-words text-sm font-semibold leading-snug text-(--card-ink)",
          compact && "mt-0.5 text-[13px]"
        )}>
        {value}
      </div>
    </div>
  </div>
);

const StatTile = ({
  icon: Icon,
  label,
  compact = false,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  compact?: boolean;
  children: ReactNode;
}) => (
  <div
    className={cn(
      "min-w-0 rounded-xl border border-(--accent-a4)/40 bg-(--accent-a2)/40 p-3",
      compact && "p-2.5"
    )}>
    <div
      className={cn(
        "flex items-center gap-1.5 text-[13px] font-semibold leading-none text-(--theme-text-muted-color)",
        compact && "text-xs"
      )}>
      <Icon className="size-3.5 shrink-0 text-(--accent-11)" />
      <span className="truncate">{label}</span>
    </div>
    <div
      className={cn(
        "mt-2 break-words text-sm font-semibold leading-snug tabular-nums text-(--card-ink)",
        compact && "mt-1.5 text-[13px]"
      )}>
      {children}
    </div>
  </div>
);

interface InstanceProps {
  node: NodeData;
  compact?: boolean;
}

const Instance = memo(({ node, compact = false }: InstanceProps) => {
  const { liveData } = useLiveData();
  const nodeWithStats = useMemo(
    () => ({
      ...node,
      stats: liveData?.[node.uuid],
    }),
    [node, liveData]
  );

  const { stats, isOnline, cpuUsage, memUsage, diskUsage, trafficPercentage } =
    useNodeCommons(nodeWithStats);
  const { t } = useLocale();

  const na = "—";
  const online = Boolean(isOnline && stats);
  const hasTrafficLimit = safeNumber(node.traffic_limit) > 0;

  const formatStat = (value: unknown) => {
    if (value === null || value === undefined || value === "") return na;
    const num = Number(value);
    return Number.isFinite(num) ? String(num) : na;
  };

  const lastUpdated = stats?.time ? new Date(stats.time) : null;
  const lastUpdatedText =
    lastUpdated && !Number.isNaN(lastUpdated.getTime())
      ? lastUpdated.toLocaleString()
      : na;

  const memSub =
    !node.swap_total
      ? `${t("node.swap")} ${t("node.off")}`
      : online
      ? `${t("node.swap")} ${formatBytes(stats.swap)} / ${formatBytes(
          node.swap_total
        )}`
      : `${t("node.swap")} ${formatBytes(node.swap_total)}`;

  return (
    <div className={cn("@container", compact ? "space-y-3" : "space-y-4")}>
      <SectionCard
        icon={Activity}
        title={t("instancePage.resourceOverview")}
        compact={compact}>
        <div
          className={cn(
            "grid grid-cols-1 gap-3 @sm:grid-cols-2 @2xl:grid-cols-4",
            compact && "gap-2"
          )}>
          <GaugeTile
            label={t("instancePage.cpu")}
            value={
              safeNumber(node.cpu_cores) > 0
                ? `${safeNumber(node.cpu_cores)} ${t("node.cores")}`
                : na
            }
            sub={node.cpu_name || na}
            percentage={online ? cpuUsage : 0}
            compact={compact}>
            {online ? undefined : na}
          </GaugeTile>
          <GaugeTile
            label={t("instancePage.mem")}
            value={`${
              online ? formatBytes(stats.ram) : na
            } / ${formatBytes(node.mem_total)}`}
            sub={memSub}
            percentage={online ? memUsage : 0}
            compact={compact}>
            {online ? undefined : na}
          </GaugeTile>
          <GaugeTile
            label={t("instancePage.disk")}
            value={`${
              online ? formatBytes(stats.disk) : na
            } / ${formatBytes(node.disk_total)}`}
            percentage={online ? diskUsage : 0}
            compact={compact}>
            {online ? undefined : na}
          </GaugeTile>
          <GaugeTile
            label={t("instancePage.totalTraffic")}
            value={
              online ? (
                <span className="flex flex-col gap-0.5">
                  <span>
                    {t("node.uploadPrefix")} {formatBytes(stats.net_total_up)}
                  </span>
                  <span>
                    {t("node.downloadPrefix")} {formatBytes(stats.net_total_down)}
                  </span>
                </span>
              ) : (
                na
              )
            }
            sub={formatTrafficLimit(node.traffic_limit, node.traffic_limit_type)}
            percentage={online && hasTrafficLimit ? trafficPercentage : 0}
            compact={compact}>
            {!online ? na : hasTrafficLimit ? undefined : "∞"}
          </GaugeTile>
        </div>
      </SectionCard>

      <div
        className={cn(
          "grid items-start gap-4",
          compact ? "gap-3 @xl:grid-cols-2" : "@3xl:grid-cols-2"
        )}>
        <SectionCard
          icon={CircuitBoard}
          title={t("instancePage.hardwareSpecs")}
          compact={compact}>
          <div
            className={cn(
              "grid gap-x-3 gap-y-0.5 @md:grid-cols-2",
              compact && "grid-cols-2 gap-x-2"
            )}>
            <SpecItem
              icon={Cpu}
              label={t("instancePage.cpu")}
              value={`${node.cpu_name || na}${
                safeNumber(node.cpu_cores) > 0
                  ? ` (x${safeNumber(node.cpu_cores)})`
                  : ""
              }`}
              compact={compact}
            />
            <SpecItem
              icon={Boxes}
              label={t("instancePage.architecture")}
              value={node.arch || na}
            
              compact={compact}
            />
            <SpecItem
              icon={Layers}
              label={t("instancePage.virtualization")}
              value={node.virtualization || na}
            
              compact={compact}
            />
            <SpecItem
              icon={Monitor}
              label={t("instancePage.os")}
              value={node.os || na}
            
              compact={compact}
            />
            <SpecItem
              icon={Terminal}
              label={t("instancePage.kernelVersion")}
              value={node.kernel_version || t("node.notAvailable")}
            
              compact={compact}
            />
            <SpecItem
              icon={CircuitBoard}
              label={t("instancePage.gpu")}
              value={node.gpu_name || t("node.notAvailable")}
            
              compact={compact}
            />
            <SpecItem
              icon={MemoryStick}
              label={t("instancePage.mem")}
              value={formatBytes(node.mem_total)}
            
              compact={compact}
            />
            <SpecItem
              icon={ArrowUpDown}
              label={t("instancePage.swap")}
              value={
                !node.swap_total
                  ? t("node.off")
                  : formatBytes(node.swap_total)
              }
              compact={compact}
            />
            <SpecItem
              icon={HardDrive}
              label={t("instancePage.disk")}
              value={formatBytes(node.disk_total)}
            
              compact={compact}
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={Gauge}
          title={t("instancePage.runtimeStatus")}
          compact={compact}>
          <div className={cn("grid grid-cols-2 gap-2", compact && "gap-1.5")}>
            <StatTile icon={Gauge} label={t("instancePage.load")} compact={compact}>
              {online ? (
                <div className="flex flex-wrap gap-x-1.5">
                  {[stats.load, stats.load5, stats.load15].map((value, i) => {
                    const num = Number(value);
                    return (
                      <span key={i}>
                        {Number.isFinite(num) ? num.toFixed(2) : na}
                      </span>
                    );
                  })}
                </div>
              ) : (
                na
              )}
            </StatTile>
            <StatTile icon={Network} label={t("instancePage.connections")} compact={compact}>
              {online ? (
                <div className="flex flex-col gap-0.5">
                  <span>TCP {formatStat(stats.connections)}</span>
                  <span>UDP {formatStat(stats.connections_udp)}</span>
                </div>
              ) : (
                na
              )}
            </StatTile>
            <StatTile icon={ListTree} label={t("instancePage.processes")} compact={compact}>
              {online ? formatStat(stats.process) : na}
            </StatTile>
            <StatTile icon={Clock} label={t("instancePage.runtime")} compact={compact}>
              {online ? formatUptime(stats.uptime) : na}
            </StatTile>
            <StatTile
              icon={ArrowUpDown}
              label={t("instancePage.realtimeNetwork")} compact={compact}>
              {online ? (
                <div className="flex flex-col gap-0.5">
                  <span>
                    {t("node.uploadPrefix")} {formatBytes(stats.net_out, true)}
                  </span>
                  <span>
                    {t("node.downloadPrefix")} {formatBytes(stats.net_in, true)}
                  </span>
                </div>
              ) : (
                na
              )}
            </StatTile>
            <StatTile icon={RefreshCw} label={t("instancePage.lastUpdated")} compact={compact}>
              {online ? (
                <span className="text-[13px] font-semibold">
                  {lastUpdatedText}
                </span>
              ) : (
                na
              )}
            </StatTile>
          </div>
        </SectionCard>
      </div>
    </div>
  );
});

export default Instance;
