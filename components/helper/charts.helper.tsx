"use client";

import * as React from "react";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

import { formatIdr } from "@/lib/format";

import { cn } from "@/lib/utils";

const chartConfig = {
  income: { label: "Pemasukan", color: "var(--primary)" },
  expense: { label: "Pengeluaran", color: "var(--chart-2)" },
} satisfies ChartConfig;

export function CashFlowChart({ data }: { data: { month: string; income: number; expense: number }[] }) {
  const [period, setPeriod] = React.useState<"6" | "12">("6");
  const chartData = data.slice(period === "6" ? -6 : 0);

  return (
    <section id="arus-kas" className="scroll-mt-28 rounded-2xl border border-border/80 bg-card p-5 shadow-xs sm:p-6 xl:col-span-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-[-0.02em]">Arus kas</h2>
          <p className="mt-1 text-sm text-muted-foreground">Perbandingan pemasukan dan pengeluaran</p>
        </div>
        <div className="inline-flex self-start rounded-xl bg-muted p-1" role="group" aria-label="Periode grafik">
          {(["6", "12"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => setPeriod(value)}
              className={cn(
                "h-8 rounded-lg px-3 text-xs font-medium transition-all",
                period === value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {value} bulan
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-primary" /> Pemasukan
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-chart-2" /> Pengeluaran
        </span>
      </div>
      <ChartContainer config={chartConfig} className="mt-3 aspect-auto h-[270px] w-full sm:h-[300px]">
        <BarChart data={chartData} margin={{ top: 12, right: 0, left: -12, bottom: 0 }} barGap={5}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={12} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} width={58} fontSize={11} tickFormatter={(value: number) => `${Math.round(value / 1_000_000)} jt`} />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.55 }}
            content={
              <ChartTooltipContent
                className="rounded-xl"
                labelFormatter={(label) => `Bulan ${label}`}
                formatter={(value, name) => (
                  <div className="flex min-w-44 items-center justify-between gap-5">
                    <span className="text-muted-foreground">{name === "income" ? "Pemasukan" : "Pengeluaran"}</span>
                    <span className="font-semibold text-foreground tabular-nums">{formatIdr(Number(value), true)}</span>
                  </div>
                )}
              />
            }
          />
          <Bar dataKey="income" name="income" fill="var(--color-income)" radius={[5, 5, 0, 0]} maxBarSize={24} />
          <Bar dataKey="expense" name="expense" fill="var(--color-expense)" radius={[5, 5, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ChartContainer>
    </section>
  );
}
