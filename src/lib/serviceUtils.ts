import { ServiceEntry } from "@/types/service";

export function generateId(): string {
  return crypto.randomUUID();
}

export function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

/** Groups services by day and sums revenue */
export function revenueByDay(services: ServiceEntry[]): { day: number; revenue: number }[] {
  const map: Record<number, number> = {};
  services
    .filter((s) => s.countInMonthlyTotal && s.status === "Concluído")
    .forEach((s) => {
      const day = parseInt(s.date.split("-")[2], 10);
      map[day] = (map[day] ?? 0) + s.price;
    });
  return Object.entries(map)
    .map(([day, revenue]) => ({ day: parseInt(day, 10), revenue }))
    .sort((a, b) => a.day - b.day);
}

/** Groups services by type and counts quantity */
export function countByType(services: ServiceEntry[]): { type: string; count: number; revenue: number }[] {
  const map: Record<string, { count: number; revenue: number }> = {};
  services.forEach((s) => {
    if (!map[s.type]) map[s.type] = { count: 0, revenue: 0 };
    map[s.type].count++;
    if (s.countInMonthlyTotal && s.status === "Concluído") {
      map[s.type].revenue += s.price;
    }
  });
  return Object.entries(map)
    .map(([type, data]) => ({ type, ...data }))
    .sort((a, b) => b.count - a.count);
}

/** Top 3 days by revenue */
export function topDays(services: ServiceEntry[]): { day: number; revenue: number }[] {
  return revenueByDay(services).sort((a, b) => b.revenue - a.revenue).slice(0, 3);
}

export function exportToCSV(services: ServiceEntry[], month: string, year: number): void {
  const headers = [
    "Data", "Tipo", "Modelo", "Cliente", "Valor (R$)", "Custo (R$)",
    "Pagamento", "Status", "Soma no Total", "Observações"
  ];
  const rows = services.map((s) => [
    formatDate(s.date),
    s.type,
    s.deviceModel,
    s.customerName ?? "",
    s.price.toFixed(2).replace(".", ","),
    (s.cost ?? 0).toFixed(2).replace(".", ","),
    s.paymentMethod,
    s.status,
    s.countInMonthlyTotal ? "Sim" : "Não",
    s.notes ?? "",
  ]);
  const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(";")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `servicos_${month}_${year}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
