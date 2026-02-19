import React, { useState } from "react";
import { ServiceEntry } from "@/types/service";
import { countByType, revenueByDay, formatCurrency } from "@/lib/serviceUtils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface ChartsSectionProps {
  services: ServiceEntry[];
  loading?: boolean;
}

const COLORS = [
  "#3b82f6", // blue
  "#06b6d4", // cyan
  "#22c55e", // green
  "#f59e0b", // amber
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#14b8a6", // teal
  "#f97316", // orange
  "#6366f1", // indigo
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface-3 border border-border rounded-xl px-3 py-2 text-xs shadow-card">
        <div className="text-muted-foreground mb-1">{label}</div>
        <div className="text-neon font-bold">{formatCurrency(payload[0].value)}</div>
      </div>
    );
  }
  return null;
};

const CustomTooltipCount = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface-3 border border-border rounded-xl px-3 py-2 text-xs shadow-card">
        <div className="text-muted-foreground mb-1">{label}</div>
        <div className="text-cyan font-bold">{payload[0].value} serviços</div>
        {payload[1] && (
          <div className="text-neon font-bold">{formatCurrency(payload[1].value)}</div>
        )}
      </div>
    );
  }
  return null;
};

const ChartsSection: React.FC<ChartsSectionProps> = ({ services, loading }) => {
  const [activeChart, setActiveChart] = useState<"days" | "types">("days");

  const dayData = revenueByDay(services).map((d) => ({
    name: `Dia ${d.day}`,
    value: d.revenue,
  }));

  const typeData = countByType(services);

  if (loading) {
    return (
      <div className="card-premium p-5">
        <div className="skeleton h-5 w-40 mb-4" />
        <div className="skeleton h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="card-premium p-5">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-foreground">Análise Visual</h3>
        <div className="flex gap-1 bg-surface-3 p-1 rounded-xl">
          <button
            onClick={() => setActiveChart("days")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeChart === "days"
                ? "bg-neon/20 text-neon border border-neon/30"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Por Dia
          </button>
          <button
            onClick={() => setActiveChart("types")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeChart === "types"
                ? "bg-neon/20 text-neon border border-neon/30"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Por Serviço
          </button>
        </div>
      </div>

      {activeChart === "days" ? (
        dayData.length === 0 ? (
          <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
            Nenhum dado disponível
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dayData} barSize={28}>
              <XAxis
                dataKey="name"
                tick={{ fill: "hsl(215 20% 55%)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "hsl(215 20% 55%)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                width={48}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "hsl(215 100% 58% / 0.05)" }} />
              <Bar dataKey="value" fill="hsl(215, 100%, 58%)" radius={[6, 6, 0, 0]}>
                {dayData.map((_, i) => (
                  <Cell key={i} fill={`hsl(215, 100%, ${52 + (i % 3) * 4}%)`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )
      ) : (
        <div className="flex flex-col lg:flex-row gap-6 items-center">
          {typeData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-muted-foreground text-sm w-full">
              Nenhum dado disponível
            </div>
          ) : (
            <>
              <div className="w-full lg:w-1/2">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={typeData}
                      dataKey="count"
                      nameKey="type"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      innerRadius={40}
                    >
                      {typeData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name) => [`${val} serviços`, name]}
                      contentStyle={{
                        background: "hsl(218 28% 10%)",
                        border: "1px solid hsl(217 40% 18%)",
                        borderRadius: "10px",
                        fontSize: "12px",
                        color: "hsl(210 40% 96%)",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full lg:w-1/2 space-y-2">
                {typeData.map((item, i) => (
                  <div key={item.type} className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ background: COLORS[i % COLORS.length] }}
                    />
                    <span className="text-xs text-muted-foreground flex-1 truncate">
                      {item.type}
                    </span>
                    <span className="text-xs font-semibold text-foreground">
                      {item.count}x
                    </span>
                    <span className="text-xs text-neon">
                      {formatCurrency(item.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ChartsSection;
