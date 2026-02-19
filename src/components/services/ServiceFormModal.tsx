import React, { useState } from "react";
import {
  ServiceEntry,
  ServiceType,
  PaymentMethod,
  ServiceStatus,
  SERVICE_TYPES,
  PAYMENT_METHODS,
  SERVICE_STATUSES,
} from "@/types/service";
import { generateId, todayISO } from "@/lib/serviceUtils";
import { X, Save } from "lucide-react";

interface ServiceFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (entry: ServiceEntry) => void;
  initial?: ServiceEntry | null;
  defaultMonth: number;
  defaultYear: number;
}

const INPUT_CLASS =
  "w-full bg-surface-3 border border-border rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-neon/60 focus:ring-1 focus:ring-neon/30 transition-all";
const LABEL_CLASS = "block text-xs font-medium text-muted-foreground mb-1.5";

const ServiceFormModal: React.FC<ServiceFormModalProps> = ({
  open,
  onClose,
  onSave,
  initial,
  defaultMonth,
  defaultYear,
}) => {
  const blank = (): Omit<ServiceEntry, "id" | "createdAt"> => ({
    date: todayISO(),
    month: defaultMonth,
    year: defaultYear,
    type: "Troca de Tela",
    deviceModel: "",
    customerName: "",
    price: 0,
    cost: undefined,
    paymentMethod: "Pix",
    status: "Concluído",
    notes: "",
    countInMonthlyTotal: true,
  });

  const [form, setForm] = useState<Omit<ServiceEntry, "id" | "createdAt">>(
    initial
      ? { ...initial }
      : blank()
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (open) {
      setForm(initial ? { ...initial } : blank());
      setErrors({});
    }
  }, [open, initial]);

  const set = (field: string, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.deviceModel.trim()) e.deviceModel = "Informe o modelo do aparelho";
    if (form.price < 0) e.price = "Valor não pode ser negativo";
    if (form.cost !== undefined && form.cost < 0) e.cost = "Custo não pode ser negativo";
    if (!form.date) e.date = "Informe a data";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const dateStr = form.date;
    const [y, m] = dateStr.split("-").map(Number);
    const entry: ServiceEntry = {
      id: initial?.id ?? generateId(),
      createdAt: initial?.createdAt ?? new Date().toISOString(),
      ...form,
      month: m,
      year: y,
    };
    onSave(entry);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Modal */}
      <div className="relative w-full sm:max-w-2xl bg-surface-2 border border-border rounded-t-2xl sm:rounded-2xl shadow-card z-10 max-h-[90vh] overflow-y-auto animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border sticky top-0 bg-surface-2 z-10">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {initial ? "Editar Serviço" : "Novo Serviço"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Preencha os dados do serviço realizado
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-surface-4 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Data */}
          <div>
            <label className={LABEL_CLASS}>Data</label>
            <input
              type="date"
              className={INPUT_CLASS}
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
            />
            {errors.date && <p className="text-[11px] text-destructive mt-1">{errors.date}</p>}
          </div>

          {/* Cliente */}
          <div>
            <label className={LABEL_CLASS}>Cliente (opcional)</label>
            <input
              className={INPUT_CLASS}
              placeholder="Nome do cliente"
              value={form.customerName ?? ""}
              onChange={(e) => set("customerName", e.target.value)}
            />
          </div>

          {/* Tipo */}
          <div>
            <label className={LABEL_CLASS}>Tipo de Serviço</label>
            <select
              className={INPUT_CLASS}
              value={form.type}
              onChange={(e) => set("type", e.target.value as ServiceType)}
            >
              {SERVICE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Modelo */}
          <div>
            <label className={LABEL_CLASS}>Aparelho / Modelo *</label>
            <input
              className={INPUT_CLASS}
              placeholder="Ex: iPhone 13, Samsung A54..."
              value={form.deviceModel}
              onChange={(e) => set("deviceModel", e.target.value)}
            />
            {errors.deviceModel && (
              <p className="text-[11px] text-destructive mt-1">{errors.deviceModel}</p>
            )}
          </div>

          {/* Valor */}
          <div>
            <label className={LABEL_CLASS}>Valor Cobrado (R$) *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className={INPUT_CLASS}
              placeholder="0,00"
              value={form.price === 0 ? "" : form.price}
              onChange={(e) => set("price", parseFloat(e.target.value) || 0)}
            />
            {errors.price && <p className="text-[11px] text-destructive mt-1">{errors.price}</p>}
          </div>

          {/* Custo */}
          <div>
            <label className={LABEL_CLASS}>Custo da Peça (R$) — opcional</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className={INPUT_CLASS}
              placeholder="0,00"
              value={form.cost === undefined || form.cost === 0 ? "" : form.cost}
              onChange={(e) => {
                const v = e.target.value;
                set("cost", v === "" ? undefined : parseFloat(v) || 0);
              }}
            />
            {errors.cost && <p className="text-[11px] text-destructive mt-1">{errors.cost}</p>}
          </div>

          {/* Pagamento */}
          <div>
            <label className={LABEL_CLASS}>Forma de Pagamento</label>
            <select
              className={INPUT_CLASS}
              value={form.paymentMethod}
              onChange={(e) => set("paymentMethod", e.target.value as PaymentMethod)}
            >
              {PAYMENT_METHODS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className={LABEL_CLASS}>Status</label>
            <select
              className={INPUT_CLASS}
              value={form.status}
              onChange={(e) => set("status", e.target.value as ServiceStatus)}
            >
              {SERVICE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Observações */}
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Observações</label>
            <textarea
              className={`${INPUT_CLASS} resize-none`}
              rows={3}
              placeholder="Detalhes adicionais do serviço..."
              value={form.notes ?? ""}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>

          {/* Toggle soma */}
          <div className="sm:col-span-2">
            <div className="flex items-center gap-3 bg-surface-3 rounded-xl px-4 py-3 border border-border">
              <button
                type="button"
                onClick={() => set("countInMonthlyTotal", !form.countInMonthlyTotal)}
                className={`
                  relative w-10 h-5 rounded-full transition-all duration-200
                  ${form.countInMonthlyTotal ? "bg-neon" : "bg-surface-4 border border-border"}
                `}
              >
                <span
                  className={`
                    absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200
                    ${form.countInMonthlyTotal ? "left-5" : "left-0.5"}
                  `}
                />
              </button>
              <div>
                <span className="text-sm font-medium text-foreground">Somar no total do mês</span>
                <p className="text-[11px] text-muted-foreground">
                  Se desativado, não entra na soma mensal (ex: serviços pendentes)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-5 py-4 border-t border-border sticky bottom-0 bg-surface-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:border-border/80 transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl bg-neon/20 border border-neon/40 text-neon text-sm font-semibold hover:bg-neon/30 hover:border-neon/60 transition-all flex items-center justify-center gap-2"
          >
            <Save size={15} />
            Salvar Serviço
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceFormModal;
