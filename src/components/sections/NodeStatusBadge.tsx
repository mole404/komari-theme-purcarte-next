import { cn } from "@/utils";
import { useLocale } from "@/config/hooks";

export const NodeStatusBadge = ({
  online,
  className,
}: {
  online: boolean;
  className?: string;
}) => {
  const { t } = useLocale();
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none",
        online
          ? "bg-(--status-ok)/15 text-(--status-ok)"
          : "bg-(--status-danger)/15 text-(--status-danger)",
        className
      )}>
      <span
        className={cn(
          "size-1.5 rounded-full",
          online ? "bg-(--status-ok)" : "bg-(--status-danger)"
        )}
      />
      {online ? t("node.online") : t("node.offline")}
    </span>
  );
};
