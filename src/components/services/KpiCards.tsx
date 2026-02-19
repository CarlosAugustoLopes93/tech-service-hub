import React from "react";
import { MonthlyStats } from "@/types/service";
import { formatCurrency } from "@/lib/serviceUtils";
import {
  DollarSign,
  Wrench,
  TrendingUp,
  Award,
  Banknote,
} from "lucide-react";

interface KpiCardsProps {
  stats: MonthlyStats;
  loading?: boolean;
}

const KpiCards: React.FC<KpiCardsProps> = ({ stats, loading }) => {
  const cards = [
    {
      label: "Total do Mês",
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      iconColor: "text-neon",
      iconBg: "bg-neon/10",
      sub: "serviços concluídos",
    },
    {
      label: "Recebido",
      value: formatCurrency(stats.receivedRevenue),
      icon: Banknote,
      iconColor: "text-cyan",
      iconBg: "bg-cyan/10",
      sub: "excluindo garantias",
    },
    {
      label: "Serviços",
      value: stats.totalCount.toString(),
      icon: Wrench,
      iconColor: "text-success",
      iconBg: "bg-success/10",
      sub: "realizados no mês",
    },
    {
      label: "Ticket Médio",
      value: formatCurrency(stats.avgTicket),
      icon: TrendingUp,
      iconColor: "text-warning",
      iconBg: "bg-warning/10",
      sub: "por serviço concluído",
    },
    {
      label: "Mais Frequente",
      value: stats.topServiceType,
      icon: Award,
      iconColor: "text-neon",
      iconBg: "bg-neon/10",
      sub: "tipo de serviço",
      isText: true,
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {cards.map((_, i) => (
          <div key={i} className="card-premium p-4">
            <div className="skeleton h-4 w-20 mb-3" />
            <div className="skeleton h-7 w-28 mb-2" />
            <div className="skeleton h-3 w-16" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="card-premium p-4 flex flex-col gap-2 animate-fade-in"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">
                {card.label}
              </span>
              <div className={`p-1.5 rounded-lg ${card.iconBg}`}>
                <Icon size={14} className={card.iconColor} />
              </div>
            </div>
            <div
              className={`font-bold leading-tight ${
                card.isText ? "text-base text-foreground" : "text-xl text-foreground"
              }`}
            >
              {card.value}
            </div>
            <div className="text-[11px] text-muted-foreground">{card.sub}</div>
          </div>
        );
      })}
    </div>
  );
};

export default KpiCards;
