import { memo } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Check, ChevronDown, Layers } from "lucide-react";
import type { StatsBarProps } from "./types";
import { useLocale } from "@/config/hooks";
import { ALL_GROUPS } from "@/hooks/useNodeCommons";

export const GroupSelector = memo(
  ({
    groups,
    selectedGroup,
    onSelectGroup,
  }: Pick<StatsBarProps, "groups" | "selectedGroup" | "onSelectGroup">) => {
    const { t } = useLocale();
    if (!groups?.length || !onSelectGroup) return null;

    return (
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="secondary"
            size="sm"
            className="h-8 shrink-0 gap-1.5 rounded-xl px-3 text-sm font-semibold outline-none bg-(--accent-a3)! hover:bg-(--accent-a4)! focus-visible:border-transparent! focus-visible:ring-0! dark:text-(--primary)!">
            <Layers className="size-4" />
            <span className="max-w-[8rem] truncate">
              {selectedGroup === ALL_GROUPS ? t("group.all") : selectedGroup}
            </span>
            <ChevronDown className="size-3.5 opacity-70" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-[10rem]">
          <DropdownMenuLabel>{t("group.selectTitle")}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {groups.map((group) => (
            <DropdownMenuItem
              key={group}
              className="flex cursor-pointer items-center justify-between gap-2 text-sm font-semibold"
              onSelect={() => onSelectGroup(group)}>
              <span className="truncate">
                {group === ALL_GROUPS ? t("group.all") : group}
              </span>
              {selectedGroup === group && <Check className="size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
);
