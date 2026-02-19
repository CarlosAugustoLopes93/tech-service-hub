import React from "react";
import { MonthlyStats, MONTH_NAMES_FULL } from "@/types/service";
import { Plus, BarChart2, Target } from "lucide-react";

interface MonthlySummaryBarProps {
  stats: MonthlyStats;
  month: number;
  year: number;
  onAddService: () => void;
  onCompare: () => void;
  goal: number;
  onSetGoal: (goal: number) => void;
}

const MonthlySummaryBar: React.FC<MonthlySummaryBarProps> = ({
  stats,
  month,
  year,
  onAddService,
  onCompare,
  goal,
  onSetGoal,
}) => {
  const [editingGoal, setEditingGoal] = React.useState(false);
  const [goalInput, setGoalInput] = React.useState(goal > 0 ? goal.toString() : "");

  const progress = goal > 0 ? Math.min((stats.totalCount / goal) * 100, 100) : 0;

  const handleGoalSave = () => {
    const v = parseInt(goalInput, 10);
    onSetGoal(isNaN(v) ? 0 : v);
    setEditingGoal(false);
  };

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border"
      style={{
        background: "hsl(218 35% 5% / 0.97)",
        backdropFilter: "blur(16px)",
      }}
    >
      {/* Progress bar */}
      {goal > 0 && (
        <div className="h-1 bg-surface-4 relative overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full bg-neon transition-all duration-700"
            style={{
              width: `${progress}%`,
              boxShadow: "0 0 8px hsl(215 100% 58% / 0.7)",
            }}
          />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
        {/* Month label */}
        <div className="hidden sm:block text-xs text-muted-foreground font-medium shrink-0">
          {MONTH_NAMES_FULL[month - 1]} {year}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 flex-1 flex-wrap">
          <div className="text-center sm:text-left">
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Total</div>
            <div className="text-lg font-bold text-neon leading-tight">
              {stats.totalCount} <span className="text-sm font-normal text-muted-foreground">serviços</span>
            </div>
          </div>
          <div className="w-px h-8 bg-border hidden sm:block" />
          <div className="text-center sm:text-left">
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Mais Frequente</div>
            <div className="text-sm font-bold text-foreground leading-tight">{stats.topServiceType}</div>
          </div>

          {/* Meta */}
          {goal > 0 ? (
            <>
              <div className="w-px h-8 bg-border hidden sm:block" />
              <div
                className="text-center sm:text-left cursor-pointer"
                onClick={() => { setGoalInput(goal.toString()); setEditingGoal(true); }}
              >
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                  <Target size={9} /> Meta
                </div>
                <div className="text-sm font-bold text-warning leading-tight">
                  {stats.totalCount} / {goal} serviços ({progress.toFixed(0)}%)
                </div>
              </div>
            </>
          ) : (
            <button
              onClick={() => setEditingGoal(true)}
              className="text-[11px] text-muted-foreground hover:text-neon flex items-center gap-1 transition-colors"
            >
              <Target size={12} /> Definir meta
            </button>
          )}
        </div>

        {/* Goal modal inline */}
        {editingGoal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
            onClick={() => setEditingGoal(false)}
          >
            <div
              className="bg-surface-2 border border-border rounded-2xl p-5 w-72 shadow-card"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-sm font-semibold text-foreground mb-1">Meta de Serviços</h3>
              <p className="text-xs text-muted-foreground mb-3">
                {MONTH_NAMES_FULL[month - 1]} {year} — quantidade de serviços
              </p>
              <input
                type="number"
                className="w-full bg-surface-3 border border-border rounded-xl px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-neon/60 mb-3"
                placeholder="Ex: 30"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                autoFocus
                onKeyDown={(e) => { if (e.key === "Enter") handleGoalSave(); }}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingGoal(false)}
                  className="flex-1 py-2 rounded-xl border border-border text-sm text-muted-foreground hover:text-foreground"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleGoalSave}
                  className="flex-1 py-2 rounded-xl bg-neon/20 border border-neon/40 text-neon text-sm font-semibold hover:bg-neon/30"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 shrink-0">
          <button
            onClick={onCompare}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface-3 text-xs text-muted-foreground hover:text-foreground hover:border-neon/30 transition-all"
          >
            <BarChart2 size={14} />
            <span className="hidden sm:inline">Comparar</span>
          </button>
          <button
            onClick={onAddService}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neon/20 border border-neon/40 text-neon text-xs font-semibold hover:bg-neon/30 hover:border-neon/60 transition-all"
          >
            <Plus size={14} />
            <span className="hidden sm:inline">Adicionar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MonthlySummaryBar;
