import React from "react";
import { MonthSummary, MONTH_NAMES } from "@/types/service";
import { countByType, topDays } from "@/lib/serviceUtils";
import { ServiceEntry } from "@/types/service";
import { X, TrendingUp, Award, Zap } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface CompareDrawerProps {
  open: boolean;
  onClose: () => void;
  summary: MonthSummary[];
  currentMonth: number;
  monthServices: ServiceEntry[];
}

const CompareDrawer: React.FC<CompareDrawerProps> = ({
  open,
  onClose,
  summary,
  currentMonth,
  monthServices,
}) => {
  const typeData = countByType(monthServices).slice(0, 3);
  const topDaysData = topDays(monthServices);
  const totalYearCount = summary.reduce((s, m) => s + m.count, 0);
  const bestMonth = summary.reduce(
    (best, m) => (m.count > best.count ? m : best),
    summary[0] ?? { month: 0, totalRevenue: 0, count: 0, year: 0 }
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-surface-2 border-l border-border h-full overflow-y-auto animate-slide-in-right shadow-card">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border sticky top-0 bg-surface-2 z-10">
          <div>
            <h2 className="text-base font-semibold text-foreground">Comparar Meses</h2>
            <p className="text-xs text-muted-foreground">Quantidade de serviços Jan–Dez</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-surface-4 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* Annual chart — count per month */}
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Serviços por Mês
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={summary.map((m) => ({ name: MONTH_NAMES[m.month - 1], value: m.count }))}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: "hsl(215 20% 55%)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "hsl(215 20% 55%)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                  allowDecimals={false}
                />
                <Tooltip
                  formatter={(v: number) => [`${v} serviço${v !== 1 ? "s" : ""}`, "Quantidade"]}
                  contentStyle={{
                    background: "hsl(218 28% 10%)",
                    border: "1px solid hsl(217 40% 18%)",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "hsl(210 40% 96%)",
                  }}
                  cursor={{ fill: "hsl(215 100% 58% / 0.05)" }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {summary.map((m) => (
                    <Cell
                      key={m.month}
                      fill={
                        m.month === currentMonth
                          ? "hsl(215, 100%, 58%)"
                          : "hsl(215, 50%, 30%)"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Annual stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-surface-3 border border-border rounded-xl p-3 flex items-center gap-3">
              <div className="p-2 bg-neon/10 rounded-lg">
                <TrendingUp size={16} className="text-neon" />
              </div>
              <div>
                <div className="text-[10px] text-muted-foreground">Total Anual</div>
                <div className="text-sm font-bold text-foreground">{totalYearCount} serviços</div>
              </div>
            </div>
            <div className="bg-surface-3 border border-border rounded-xl p-3 flex items-center gap-3">
              <div className="p-2 bg-success/10 rounded-lg">
                <Award size={16} className="text-success" />
              </div>
              <div>
                <div className="text-[10px] text-muted-foreground">Mês mais Ativo</div>
                <div className="text-sm font-bold text-foreground">{MONTH_NAMES[bestMonth.month - 1]}</div>
              </div>
            </div>
          </div>

          {/* Top 3 services this month */}
          {typeData.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Award size={12} /> Top 3 Serviços do Mês
              </h3>
              <div className="space-y-2">
                {typeData.map((item, i) => (
                  <div
                    key={item.type}
                    className="flex items-center gap-3 bg-surface-3 border border-border rounded-xl px-3 py-2.5"
                  >
                    <span
                      className={`text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center ${
                        i === 0
                          ? "bg-warning/20 text-warning"
                          : "bg-surface-4 text-muted-foreground"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="flex-1 text-sm text-foreground">{item.type}</span>
                    <span className="text-xs font-semibold text-neon">{item.count}x</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top days — by count */}
          {topDaysData.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Zap size={12} /> Dias Mais Movimentados
              </h3>
              <div className="space-y-2">
                {topDaysData.map((d, i) => (
                  <div
                    key={d.day}
                    className="flex items-center gap-3 bg-surface-3 border border-border rounded-xl px-3 py-2.5"
                  >
                    <span
                      className={`text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center ${
                        i === 0 ? "bg-neon/20 text-neon" : "bg-surface-4 text-muted-foreground"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="flex-1 text-sm text-foreground">Dia {d.day}</span>
                    <span className="text-xs font-semibold text-cyan">
                      {/* count services on that day */}
                      {monthServices.filter(
                        (s) => parseInt(s.date.split("-")[2], 10) === d.day
                      ).length}x
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Monthly table — count only */}
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Resumo Mensal
            </h3>
            <div className="space-y-1">
              {summary.map((m) => {
                const maxCount = Math.max(...summary.map((s) => s.count), 1);
                return (
                  <div
                    key={m.month}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                      m.month === currentMonth
                        ? "bg-neon/10 border border-neon/30"
                        : "hover:bg-surface-3"
                    }`}
                  >
                    <span
                      className={`text-xs font-medium w-8 ${
                        m.month === currentMonth ? "text-neon" : "text-muted-foreground"
                      }`}
                    >
                      {MONTH_NAMES[m.month - 1]}
                    </span>
                    <div className="flex-1 h-1.5 bg-surface-4 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(m.count / maxCount) * 100}%`,
                          background:
                            m.month === currentMonth
                              ? "hsl(215, 100%, 58%)"
                              : "hsl(215, 50%, 35%)",
                        }}
                      />
                    </div>
                    <span
                      className={`text-xs font-semibold w-16 text-right ${
                        m.month === currentMonth ? "text-neon" : "text-foreground"
                      }`}
                    >
                      {m.count} serv.
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompareDrawer;
