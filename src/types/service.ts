export type ServiceType =
  | "Troca de Tela"
  | "Troca de Bateria"
  | "Conector de Carga"
  | "Alto-falante"
  | "Microfone"
  | "Câmera"
  | "Software"
  | "Diagnóstico"
  | "Outro";

export type PaymentMethod = "Pix" | "Dinheiro" | "Cartão" | "Transferência";

export type ServiceStatus = "Concluído" | "Pendente" | "Garantia/Retorno";

export interface ServiceEntry {
  id: string;
  createdAt: string;
  date: string; // ISO date: YYYY-MM-DD
  month: number; // 1-12
  year: number;
  type: ServiceType;
  deviceModel: string;
  customerName?: string;
  price: number;
  cost?: number;
  paymentMethod: PaymentMethod;
  status: ServiceStatus;
  notes?: string;
  countInMonthlyTotal: boolean;
}

export interface MonthlyStats {
  totalRevenue: number;
  totalCount: number;
  avgTicket: number;
  totalProfit: number;
  topServiceType: string;
  receivedRevenue: number;
}

export interface MonthSummary {
  month: number;
  year: number;
  totalRevenue: number;
  count: number;
}

export const SERVICE_TYPES: ServiceType[] = [
  "Troca de Tela",
  "Troca de Bateria",
  "Conector de Carga",
  "Alto-falante",
  "Microfone",
  "Câmera",
  "Software",
  "Diagnóstico",
  "Outro",
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  "Pix",
  "Dinheiro",
  "Cartão",
  "Transferência",
];

export const SERVICE_STATUSES: ServiceStatus[] = [
  "Concluído",
  "Pendente",
  "Garantia/Retorno",
];

export const MONTH_NAMES = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez"
];

export const MONTH_NAMES_FULL = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];
