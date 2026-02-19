import React from "react";
import { MONTH_NAMES } from "@/types/service";

interface MonthTabsProps {
  selectedMonth: number;
  onMonthChange: (month: number) => void;
  serviceCounts: number[];
}

const MonthTabs: React.FC<MonthTabsProps> = ({
  selectedMonth,
  onMonthChange,
  serviceCounts,
}) => {
  return (
    <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin">
      {MONTH_NAMES.map((name, i) => {
        const month = i + 1;
        const isActive = selectedMonth === month;
        const count = serviceCounts[i] ?? 0;
        return (
          <button
            key={month}
            onClick={() => onMonthChange(month)}
            className={`
              relative flex flex-col items-center min-w-[60px] px-3 py-2 rounded-xl text-xs font-medium
              transition-all duration-200 border whitespace-nowrap
              ${
                isActive
                  ? "bg-neon/15 border-neon/50 text-neon shadow-neon-sm"
                  : "bg-surface-2 border-border text-muted-foreground hover:border-neon/30 hover:text-foreground"
              }
            `}
          >
            <span className="font-semibold">{name}</span>
            {count > 0 && (
              <span
                className={`
                  mt-0.5 text-[10px] font-bold rounded-full px-1.5 py-0.5 leading-none
                  ${isActive ? "bg-neon/25 text-neon" : "bg-surface-4 text-muted-foreground"}
                `}
              >
                {count}
              </span>
            )}
            {isActive && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-neon" />
            )}
          </button>
        );
      })}
    </div>
  );
};

export default MonthTabs;
