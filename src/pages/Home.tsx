import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { StatsBar } from "@/components/sections/StatsBar";
import { NodeGridContainer } from "@/components/sections/NodeGrid";
import { NodeCompactContainer } from "@/components/sections/NodeCompact";
import { NodeTable } from "@/components/sections/NodeTable";
import Loading from "@/components/loading";
import type { NodeData } from "@/types/node";
import { useNodeData } from "@/contexts/NodeDataContext";
import { useLiveData } from "@/contexts/LiveDataContext";
import { useAppConfig } from "@/config";
import { useTheme } from "@/hooks/useTheme";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useIsMobile } from "@/hooks/useMobile";
import { useLocale } from "@/config/hooks";
import { ALL_GROUPS } from "@/hooks/useNodeCommons";
import { cn } from "@/utils";

interface HomePageProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filteredNodes: (NodeData & { stats?: any })[];
  selectedGroup: string;
  setSelectedGroup: (group: string) => void;
  stats: any;
  groups: string[];
  handleSort: (key: any) => void;
}

const HomePage: React.FC<HomePageProps> = ({
  searchTerm,
  setSearchTerm,
  filteredNodes,
  selectedGroup,
  setSelectedGroup,
  stats,
  groups,
  handleSort,
}) => {
  const { viewMode, statusCardsVisibility, setStatusCardsVisibility } =
    useTheme();
  const { loading, error, refreshNodes } = useNodeData();
  const { liveData } = useLiveData();
  const {
    enableGroupedBar,
    enableStatsBar,
    enableSwap,
    enableListItemProgressBar,
    selectTrafficProgressStyle,
    isShowStatsInHeader,
    mergeGroupsWithStats,
  } = useAppConfig();
  const { t } = useLocale();

  const isMobile = useIsMobile();

  const hasSearchTerm = searchTerm.trim().length > 0;
  // 节点列表到了但第一条实时状态还没到时，先不亮卡片（避免闪一屏 0%/N/A 的"离线"假象）；
  // 若 WebSocket 迟迟连不上，4 秒后兜底放行。
  const [liveWaitTimedOut, setLiveWaitTimedOut] = useState(false);
  useEffect(() => {
    if (loading || liveData !== null || liveWaitTimedOut) return;
    const timer = setTimeout(() => setLiveWaitTimedOut(true), 4000);
    return () => clearTimeout(timer);
  }, [loading, liveData, liveWaitTimedOut]);
  const waitingLiveData = liveData === null && !liveWaitTimedOut;
  const isLoading = loading || waitingLiveData;

  // 数据到达前会有一小段 loading：延迟 250ms 再露脸，数据来得快就完全不闪
  const [showLoading, setShowLoading] = useState(false);
  useEffect(() => {
    if (!isLoading) {
      setShowLoading(false);
      return;
    }
    const timer = setTimeout(() => setShowLoading(true), 250);
    return () => clearTimeout(timer);
  }, [isLoading]);

  // 加载层 → 内容交叉淡入淡出：内容先淡入，加载层同时 0.4s 淡出后卸载
  const [loaderLeaving, setLoaderLeaving] = useState(false);
  const prevIsLoading = useRef(isLoading);
  useEffect(() => {
    if (prevIsLoading.current && !isLoading && showLoading) {
      setLoaderLeaving(true);
      const timer = setTimeout(() => setLoaderLeaving(false), 400);
      prevIsLoading.current = isLoading;
      return () => clearTimeout(timer);
    }
    prevIsLoading.current = isLoading;
  }, [isLoading, showLoading]);

  if (isLoading) {
    return showLoading ? (
      <div className="loading-fade-in flex min-h-[70vh] w-full items-center justify-center">
        <Loading text={t("homePage.loadingData")} />
      </div>
    ) : null;
  }

  const renderContent = () => {
    if (viewMode === "grid") {
      return (
        <NodeGridContainer
          nodes={filteredNodes}
          enableSwap={enableSwap}
          selectTrafficProgressStyle={selectTrafficProgressStyle}
        />
      );
    }
    if (viewMode === "compact") {
      return <NodeCompactContainer nodes={filteredNodes} />;
    }
    if (viewMode === "table") {
      return (
        <NodeTable
          nodes={filteredNodes}
          enableSwap={enableSwap}
          enableListItemProgressBar={enableListItemProgressBar}
          selectTrafficProgressStyle={selectTrafficProgressStyle}
        />
      );
    }
    return null;
  };

  return (
    <>
      {loaderLeaving && (
        <div className="loading-fade-out pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
          <Loading text={t("homePage.loadingData")} />
        </div>
      )}
      <div className="my-4">
      {enableStatsBar && (!isShowStatsInHeader || isMobile) && (
        <StatsBar
          displayOptions={statusCardsVisibility}
          setDisplayOptions={setStatusCardsVisibility}
          stats={stats}
          loading={loading}
          isShowStatsInHeader={isShowStatsInHeader}
          enableGroupedBar={enableGroupedBar}
          groups={groups}
          selectedGroup={selectedGroup}
          onSelectGroup={setSelectedGroup}
          onSort={handleSort}
        />
      )}

      {enableGroupedBar && !mergeGroupsWithStats && groups?.length > 1 && (
        <div className="page-fade-in flex purcarte-blur theme-card-style whitespace-nowrap overflow-x-auto items-center w-fit max-w-full text-primary space-x-2 px-4 py-1.5 my-4 mx-auto">
          {groups?.map((group: string) => (
            <Button
              key={group}
              variant={selectedGroup === group ? "secondary" : "ghost"}
              size="sm"
              className={
                selectedGroup === group
                  ? "dark:text-(--primary)!"
                  : "dark:text-(--secondary-foreground)!"
              }
              onClick={() => setSelectedGroup?.(group)}>
              {group === ALL_GROUPS ? t("group.all") : group}
            </Button>
          ))}
        </div>
      )}

      <div
        key={`${viewMode}-${selectedGroup}`}
        className={cn("space-y-4", viewMode === "table" && "-mx-2 -mb-2")}>
        {filteredNodes.length > 0 ? (
          renderContent()
        ) : (
          <div className="flex flex-grow items-center justify-center">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle className="text-2xl font-bold">
                  {hasSearchTerm
                    ? t("search.notFound")
                    : error
                    ? t("homePage.errorFetchingNodes")
                    : t("homePage.noNodes")}
                </CardTitle>
                <CardDescription>
                  {hasSearchTerm
                    ? t("search.tryChangingFilters")
                    : error
                    ? t("homePage.retryFetchingNodes")
                    : t("homePage.addNodesInAdmin")}
                </CardDescription>
              </CardHeader>
              <CardFooter>
                {hasSearchTerm ? (
                  <Button onClick={() => setSearchTerm("")} className="w-full">
                    {t("search.clear")}
                  </Button>
                ) : error ? (
                  <Button
                    onClick={() => void refreshNodes()}
                    className="w-full">
                    {t("search.retry")}
                  </Button>
                ) : (
                  <Button
                    onClick={() =>
                      window.open("/admin", "_blank", "noopener,noreferrer")
                    }
                    className="w-full">
                    {t("homePage.addNode")}
                  </Button>
                )}
              </CardFooter>
            </Card>
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default HomePage;
