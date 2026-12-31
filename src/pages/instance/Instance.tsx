import { memo, useMemo, type ComponentType, type ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { NodeData } from "@/types/node";
import {
  formatBytes,
  formatTrafficLimit,
  formatUptime,
} from "@/utils";
import { CircleProgress } from "@/components/ui/progress-circle";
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
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  children: ReactNode;
}) => (
  <Card className="overflow-hidden">
    <CardHeader className="flex flex-row items-center gap-2 space-y-0 p-4 pb-1">
      <span className="grid size-6 place-items-center rounded-lg bg-(--accent-a3) text-(--accent-11)">
        <Icon className="size-3.5" />
      </span>
      <CardTitle className="text-sm font-bold">{title}</CardTitle>
    </CardHeader>
    <CardContent className="p-4 pt-2">{children}</CardContent>
  </Card>
);

const GaugeTile = ({
  label,
  value,
  sub,
  percentage,
  children,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  percentage: number;
  children?: ReactNode;
}) => (
  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-(--accent-a4)/40 bg-(--accent-a2)/40 p-3">
    <CircleProgress
      value={percentage}
      maxValue={100}
      size={48}
      strokeWidth={4.5}
      centerClassName="text-[11px] font-semibold tabular-nums">
      {children}
    </CircleProgress>
    <div className="min-w-0 flex-1">
      <div className="text-xs font-semibold leading-none text-(--theme-text-muted-color)">
        {label}
      </div>
      <div className="mt-1.5 break-words text-[13px] font-semibold leading-snug tabular-nums text-(--card-ink)">
        {value}
      </div>
      {sub ? (
        <div
          className="mt-0.5 truncate text-[11px] font-semibold leading-snug text-(--theme-text-muted-color)"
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
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) => (
  <div className="flex min-w-0 items-start gap-2.5 rounded-xl px-2 py-2">
    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-(--accent-a3)/70 text-(--accent-11)">
      <Icon className="size-3.5" />
    </span>
    <div className="min-w-0">
      <div className="text-xs font-semibold leading-none text-(--theme-text-muted-color)">
        {label}
      </div>
      <div className="mt-1 break-words text-[13px] font-semibold leading-snug text-(--card-ink)">
        {value}
      </div>
    </div>
  </div>
);

const StatTile = ({
  icon: Icon,
  label,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  children: ReactNode;
}) => (
  <div className="min-w-0 rounded-xl border border-(--accent-a4)/40 bg-(--accent-a2)/40 p-3">
    <div className="flex items-center gap-1.5 text-xs font-semibold leading-none text-(--theme-text-muted-color)">
      <Icon className="size-3.5 shrink-0 text-(--accent-11)" />
      <span className="truncate">{label}</span>
    </div>
    <div className="mt-2 break-words text-[13px] font-semibold leading-snug tabular-nums text-(--card-ink)">
      {children}
    </div>
  </div>
);

interface InstanceProps {
  node: NodeData;
}

const Instance = memo(({ node }: InstanceProps) => {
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
  const online = isOnline && stats;
  const hasTrafficLimit = (node.traffic_limit ?? 0) > 0;

  const memSub =
    node.swap_total === 0
      ? `${t("node.swap")} ${t("node.off")}`
      : online
      ? `${t("node.swap")} ${formatBytes(stats.swap)} / ${formatBytes(
          node.swap_total
        )}`
      : `${t("node.swap")} ${formatBytes(node.swap_total)}`;

  return (
    <div className="@container space-y-4">
      <SectionCard icon={Activity} title={t("instancePage.resourceOverview")}>
        <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2 @2xl:grid-cols-4">
          <GaugeTile
            label={t("instancePage.cpu")}
            value={`${node.cpu_cores} ${t("node.cores")}`}
            sub={node.cpu_name}
            percentage={online ? cpuUsage : 0}>
            {online ? undefined : na}
          </GaugeTile>
          <GaugeTile
            label={t("instancePage.mem")}
            value={`${
              online ? formatBytes(stats.ram) : na
            } / ${formatBytes(node.mem_total)}`}
            sub={memSub}
            percentage={online ? memUsage : 0}>
            {online ? undefined : na}
          </GaugeTile>
          <GaugeTile
            label={t("instancePage.disk")}
            value={`${
              online ? formatBytes(stats.disk) : na
            } / ${formatBytes(node.disk_total)}`}
            percentage={online ? diskUsage : 0}>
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
            percentage={online && hasTrafficLimit ? trafficPercentage : 0}>
            {!online ? na : hasTrafficLimit ? undefined : "∞"}
          </GaugeTile>
        </div>
      </SectionCard>

      <div className="grid items-start gap-4 @3xl:grid-cols-2">
        <SectionCard icon={CircuitBoard} title={t("instancePage.hardwareSpecs")}>
          <div className="grid gap-x-3 gap-y-0.5 @md:grid-cols-2">
            <SpecItem
              icon={Cpu}
              label={t("instancePage.cpu")}
              value={`${node.cpu_name}${
                node.cpu_cores ? ` (x${node.cpu_cores})` : ""
              }`}
            />
            <SpecItem
              icon={Boxes}
              label={t("instancePage.architecture")}
              value={node.arch || na}
            />
            <SpecItem
              icon={Layers}
              label={t("instancePage.virtualization")}
              value={node.virtualization || na}
            />
            <SpecItem
              icon={Monitor}
              label={t("instancePage.os")}
              value={node.os || na}
            />
            <SpecItem
              icon={Terminal}
              label={t("instancePage.kernelVersion")}
              value={node.kernel_version || t("node.notAvailable")}
            />
            <SpecItem
              icon={CircuitBoard}
              label={t("instancePage.gpu")}
              value={node.gpu_name || t("node.notAvailable")}
            />
            <SpecItem
              icon={MemoryStick}
              label={t("instancePage.mem")}
              value={formatBytes(node.mem_total)}
            />
            <SpecItem
              icon={ArrowUpDown}
              label={t("instancePage.swap")}
              value={
                node.swap_total === 0
                  ? t("node.off")
                  : formatBytes(node.swap_total)
              }
            />
            <SpecItem
              icon={HardDrive}
              label={t("instancePage.disk")}
              value={formatBytes(node.disk_total)}
            />
          </div>
        </SectionCard>

        <SectionCard icon={Gauge} title={t("instancePage.runtimeStatus")}>
          <div className="grid grid-cols-2 gap-2">
            <StatTile icon={Gauge} label={t("instancePage.load")}>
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
            <StatTile icon={Network} label={t("instancePage.connections")}>
              {online ? (
                <div className="flex flex-col gap-0.5">
                  <span>TCP {stats.connections}</span>
                  <span>UDP {stats.connections_udp}</span>
                </div>
              ) : (
                na
              )}
            </StatTile>
            <StatTile icon={ListTree} label={t("instancePage.processes")}>
              {online ? stats.process : na}
            </StatTile>
            <StatTile icon={Clock} label={t("instancePage.runtime")}>
              {online ? formatUptime(stats.uptime) : na}
            </StatTile>
            <StatTile
              icon={ArrowUpDown}
              label={t("instancePage.realtimeNetwork")}>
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
            <StatTile icon={RefreshCw} label={t("instancePage.lastUpdated")}>
              {online ? (
                <span className="text-xs font-semibold">
                  {new Date(stats.time).toLocaleString()}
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
