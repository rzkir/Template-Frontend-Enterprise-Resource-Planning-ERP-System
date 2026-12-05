"use client";

import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme, type ThemeChoice } from "@/context/thema.context";
import { cn } from "@/lib/utils";

const choices: { id: ThemeChoice; label: string; icon: LucideIcon }[] = [
  { id: "system", label: "Perangkat", icon: Monitor },
  { id: "light", label: "Terang", icon: Sun },
  { id: "dark", label: "Gelap", icon: Moon },
];

export function ThemeToggle({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { theme, setTheme } = useTheme();
  const current = choices.find((item) => item.id === theme) ?? choices[0];
  const CurrentIcon = current.icon;

  return (
    <div className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground"
        aria-label={`Tema, ${current.label}`}
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
      >
        <CurrentIcon />
      </Button>
      {open ? (
        <div className="absolute right-0 z-30 mt-2 w-44 rounded-2xl bg-popover p-2 shadow-xl ring-1 ring-foreground/10" role="menu" aria-label="Tema">
          <p className="px-2 py-1 text-xs text-muted-foreground">Tema</p>
          {choices.map((item) => {
            const Icon = item.icon;
            const active = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-muted",
                  active && "bg-muted font-medium text-foreground",
                )}
                onClick={() => {
                  setTheme(item.id);
                  onOpenChange(false);
                }}
              >
                <Icon className="size-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
