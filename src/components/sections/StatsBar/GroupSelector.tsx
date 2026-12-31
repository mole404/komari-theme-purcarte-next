import { memo } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Check, ChevronDown, Layers } from "lucide-react";
import type { StatsBarProps } from "./types";
import { useLocale } from "@/config/hooks";
import { ALL_GROUPS } from "@/hooks/useNodeCommons";
import { useIsMobile } from "@/hooks/useMobile";
import { cn } from "@/utils";

export const GroupSelector = memo(
  ({
    groups,
    selectedGroup,
    onSelectGroup,
  }: Pick<StatsBarProps, "groups" | "selectedGroup" | "onSelectGroup">) => {
    const { t } = useLocale();
    const isMobile = useIsMobile();
    if (!groups?.length || !onSelectGroup) return null;

    return (
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="secondary"
            size="sm"
            className="group-filter-button h-8 min-w-0 max-w-full gap-1.5 rounded-xl px-3 text-sm font-semibold outline-none focus-visible:border-transparent! focus-visible:ring-0! dark:text-(--primary)!">
            <Layers className="size-4 shrink-0" />
            <span
              className="min-w-0 max-w-[8rem] truncate"
              title={
                selectedGroup === ALL_GROUPS ? t("group.all") : selectedGroup
              }>
              {selectedGroup === ALL_GROUPS ? t("group.all") : selectedGroup}
            </span>
            <ChevronDown className="size-3.5 shrink-0 opacity-70" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align={isMobile ? "center" : "start"}
          sideOffset={6}
          className="min-w-[11rem] max-h-[var(--radix-dropdown-menu-content-available-height,24rem)] rounded-xl! overflow-x-hidden! overflow-y-auto! overscroll-contain bg-(--card)! p-1.5 text-(--card-ink)! max-lg:w-[var(--radix-dropdown-menu-trigger-width)]">
          {groups.map((group) => {
            const active = selectedGroup === group;
            const label = group === ALL_GROUPS ? t("group.all") : group;
            return (
              <DropdownMenuItem
                key={group}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-(--card-ink) outline-none transition-colors",
                  active
                    ? "bg-(--accent-a3)! hover:bg-(--accent-a4)! focus:bg-(--accent-a3)!"
                    : "hover:bg-(--accent-a2)! focus:bg-(--accent-a2)!"
                )}
                onSelect={() => onSelectGroup(group)}>
                <span className="min-w-0 truncate" title={label}>
                  {label}
                </span>
                {active && <Check className="size-4 shrink-0 text-(--accent-11)" />}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
);
