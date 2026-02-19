import { ServiceEntry, MonthlyStats, MonthSummary } from "@/types/service";

const STORAGE_KEY = "kyronos_services";
const GOAL_KEY = "kyronos_month_goals";

export function loadServices(): ServiceEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ServiceEntry[];
  } catch {
    return [];
  }
}

export function saveServices(services: ServiceEntry[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(services));
}

export function addService(entry: ServiceEntry): ServiceEntry[] {
  const services = loadServices();
  services.unshift(entry);
  saveServices(services);
  return services;
}

export function updateService(updated: ServiceEntry): ServiceEntry[] {
  const services = loadServices();
  const idx = services.findIndex((s) => s.id === updated.id);
  if (idx !== -1) services[idx] = updated;
  saveServices(services);
  return services;
}

export function deleteService(id: string): ServiceEntry[] {
  const services = loadServices().filter((s) => s.id !== id);
  saveServices(services);
  return services;
}

export function duplicateService(id: string): ServiceEntry[] {
  const services = loadServices();
  const original = services.find((s) => s.id === id);
  if (!original) return services;
  const copy: ServiceEntry = {
    ...original,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    date: new Date().toISOString().split("T")[0],
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  };
  services.unshift(copy);
  saveServices(services);
  return services;
}

export function getServicesForMonth(year: number, month: number): ServiceEntry[] {
  return loadServices().filter((s) => s.year === year && s.month === month);
}

export function calculateMonthlyStats(services: ServiceEntry[]): MonthlyStats {
  const counted = services.filter((s) => s.countInMonthlyTotal);
  const concluded = counted.filter((s) => s.status === "Concluído");

  const totalRevenue = concluded.reduce((sum, s) => sum + s.price, 0);
  const receivedRevenue = counted.reduce(
    (sum, s) => (s.status !== "Garantia/Retorno" ? sum + s.price : sum),
    0
  );
  const totalCount = services.length;
  const avgTicket = concluded.length > 0 ? totalRevenue / concluded.length : 0;

  const totalProfit = concluded.reduce((sum, s) => {
    const cost = s.cost ?? 0;
    return sum + (s.price - cost);
  }, 0);

  const typeCounts: Record<string, number> = {};
  services.forEach((s) => {
    typeCounts[s.type] = (typeCounts[s.type] ?? 0) + 1;
  });
  const topServiceType =
    Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

  return {
    totalRevenue,
    receivedRevenue,
    totalCount,
    avgTicket,
    totalProfit,
    topServiceType,
  };
}

export function getAllYearSummary(year: number): MonthSummary[] {
  const all = loadServices().filter((s) => s.year === year);
  return Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const monthServices = all.filter(
      (s) =>
        s.month === month &&
        s.countInMonthlyTotal &&
        s.status === "Concluído"
    );
    return {
      month,
      year,
      totalRevenue: monthServices.reduce((sum, s) => sum + s.price, 0),
      count: all.filter((s) => s.month === month).length,
    };
  });
}

export function getMonthGoal(year: number, month: number): number {
  try {
    const raw = localStorage.getItem(GOAL_KEY);
    if (!raw) return 0;
    const goals: Record<string, number> = JSON.parse(raw);
    return goals[`${year}-${month}`] ?? 0;
  } catch {
    return 0;
  }
}

export function setMonthGoal(year: number, month: number, goal: number): void {
  try {
    const raw = localStorage.getItem(GOAL_KEY);
    const goals: Record<string, number> = raw ? JSON.parse(raw) : {};
    goals[`${year}-${month}`] = goal;
    localStorage.setItem(GOAL_KEY, JSON.stringify(goals));
  } catch {
    // noop
  }
}
