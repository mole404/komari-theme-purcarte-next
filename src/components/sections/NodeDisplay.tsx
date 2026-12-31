import { useState, useEffect } from "react";
import type { NodeData } from "@/types/node";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppConfig } from "@/config";
import { useLocale } from "@/config/hooks";
import Instance from "@/pages/instance/Instance";
import PingChart from "@/pages/instance/PingChart";
import { X } from "lucide-react";
import Flag from "./Flag";
import { Tag } from "@/components/ui/tag";
import { NodeStatusBadge } from "./NodeStatusBadge";
import { useLiveData } from "@/contexts/LiveDataContext";
import { useNodeCommons } from "@/hooks/useNodeCommons";

interface NodeDetailModalProps {
  node: NodeData;
  onClose: () => void;
}

export const NodeDetailModal = ({ node, onClose }: NodeDetailModalProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    setIsOpen(true);
  }, []);

  const handleClose = () => {
    setIsClosing(true);
    setIsOpen(false);
    setTimeout(onClose, 200);
  };

  const { pingChartTimeInPreview, enableInstanceDetail, enablePingChart } =
    useAppConfig();
  const { t } = useLocale();
  const { liveData } = useLiveData();
  const stats = liveData?.[node.uuid];
  const isOnline = stats?.online ?? false;
  const { tagList } = useNodeCommons({ ...node, stats });

  return (
    <div
      className={`fixed inset-0 flex items-center justify-center z-50 p-4 bg-black/40 transition-opacity duration-200 ${
        isOpen && !isClosing ? "opacity-100" : "opacity-0"
      }`}
      onClick={handleClose}>
      <div
        className={`purcarte-blur purcarte-blur-fixed theme-modal-style flex max-h-[85vh] w-full max-w-5xl flex-col p-6 transition-transform duration-200 ${
          isOpen && !isClosing ? "scale-100" : "scale-95"
        }`}
        onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex shrink-0 items-start justify-between gap-3 border-b border-(--accent-4)/50 pb-3">
          <div className="flex min-w-0 items-center gap-3">
            <Flag flag={node.region} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <h2 className="truncate text-lg font-bold md:text-xl">
                  {node.name}
                </h2>
                <NodeStatusBadge online={isOnline} />
              </div>
              {tagList.length > 0 && (
                <div className="mt-1.5">
                  <Tag tags={tagList} />
                </div>
              )}
            </div>
          </div>
          <button
            onClick={handleClose}
            className="-mr-2 -mt-1 rounded-xl p-1.5 text-secondary-foreground hover:text-primary hover:bg-(--accent-a3) transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>
        <ScrollArea
          className="flex min-h-0 flex-1 flex-col"
          viewportProps={{ className: "h-auto min-h-0 flex-1 p-2" }}>
          <div className="space-y-4 @container">
            {enableInstanceDetail && node && <Instance node={node} />}
            {enablePingChart && (
              <PingChart node={node} hours={pingChartTimeInPreview} />
            )}
            {!enableInstanceDetail && !enablePingChart && (
              <div className="flex items-center justify-center h-[calc(80vh-132px)]">
                <div className="text-lg">
                  {t("homePage.noDetailsAvailable")}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

interface NodeDisplayContainerProps {
  nodes: NodeData[];
  children: (
    node: NodeData,
    onShowDetails: () => void,
    index: number
  ) => React.ReactNode;
}

export const NodeDisplayContainer = ({
  nodes,
  children,
}: NodeDisplayContainerProps) => {
  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null);

  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-4">
        {nodes.map((node, index) =>
          children(node, () => setSelectedNode(node), index)
        )}
      </div>
      {selectedNode && (
        <NodeDetailModal
          node={selectedNode}
          onClose={() => setSelectedNode(null)}
        />
      )}
    </>
  );
};
