import React from "react";
import { MonthlyStats, ServiceEntry } from "@/types/service";
import { Wrench, Award, CheckCircle, Clock, RefreshCw } from "lucide-react";

interface KpiCardsProps {
  stats: MonthlyStats;
  services: ServiceEntry[];
  loading?: boolean;
}

const KpiCards: React.FC<KpiCardsProps> = ({ stats, services, loading }) => {
  const concluidos = services.filter((s) => s.status === "Concluído").length;
  const pendentes = services.filter((s) => s.status === "Pendente").length;
  const garantia = services.filter((s) => s.status === "Garantia/Retorno").length;

  const cards = [
    {
      label: "Total de Serviços",
      value: stats.totalCount,
      icon: Wrench,
      iconColor: "text-neon",
      iconBg: "bg-neon/10",
      sub: "realizados no mês",
    },
    {
      label: "Concluídos",
      value: concluidos,
      icon: CheckCircle,
      iconColor: "text-success",
      iconBg: "bg-success/10",
      sub: "serviços finalizados",
    },
    {
      label: "Pendentes",
      value: pendentes,
      icon: Clock,
      iconColor: "text-warning",
      iconBg: "bg-warning/10",
      sub: "aguardando conclusão",
    },
    {
      label: "Garantia/Retorno",
      value: garantia,
      icon: RefreshCw,
      iconColor: "text-cyan",
      iconBg: "bg-cyan/10",
      sub: "em garantia",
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
            <div className="skeleton h-7 w-16 mb-2" />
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
                card.isText ? "text-base text-foreground" : "text-2xl text-foreground"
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
