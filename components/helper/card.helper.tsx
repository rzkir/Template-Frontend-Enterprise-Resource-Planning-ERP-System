"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  change,
  caption,
  icon: Icon,
  featured = false,
  negative = false,
}: {
  label: string;
  value: string;
  change?: string | null;
  caption: string;
  icon: React.ComponentType<{ className?: string }>;
  featured?: boolean;
  negative?: boolean;
}) {
  return (
    <article
      className={cn(
        "relative min-w-0 overflow-hidden rounded-2xl border p-5 shadow-xs transition-shadow hover:shadow-md",
        featured ? "border-primary bg-primary text-primary-foreground" : "border-border/80 bg-card text-card-foreground",
      )}
    >
      {featured ? <div className="pointer-events-none absolute -top-16 -right-12 size-44 rounded-full border-[28px] border-primary-foreground/5" /> : null}
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={cn("text-sm font-medium", featured ? "text-primary-foreground/75" : "text-muted-foreground")}>{label}</p>
          <p className="mt-3 truncate text-[clamp(1.35rem,2vw,1.8rem)] font-semibold tracking-[-0.035em] tabular-nums">{value}</p>
        </div>
        <div className={cn("grid size-10 shrink-0 place-items-center rounded-xl", featured ? "bg-primary-foreground/12 text-primary-foreground" : "bg-accent text-primary")}>
          <Icon className="size-[18px]" />
        </div>
      </div>
      <div className="relative mt-5 flex items-center gap-2 text-xs">
        {change ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-1 font-semibold",
              featured ? "bg-primary-foreground/12 text-primary-foreground" : negative ? "bg-destructive/10 text-destructive" : "bg-accent text-primary",
            )}
          >
            {negative ? <TrendingDown className="size-3" /> : <TrendingUp className="size-3" />}
            {change}
          </span>
        ) : null}
        <span className={featured ? "text-primary-foreground/65" : "text-muted-foreground"}>{caption}</span>
      </div>
    </article>
  );
}
