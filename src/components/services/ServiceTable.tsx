import React, { useState } from "react";
import { ServiceEntry } from "@/types/service";
import { formatCurrency, formatDate } from "@/lib/serviceUtils";
import {
  Search,
  SlidersHorizontal,
  Edit2,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
  X,
} from "lucide-react";

interface ServiceTableProps {
  services: ServiceEntry[];
  onEdit: (entry: ServiceEntry) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  loading?: boolean;
}

type SortKey = "date" | "price" | "type";
type SortDir = "asc" | "desc";

const SERVICE_TYPE_COLORS: Record<string, string> = {
  "Troca de Tela": "bg-neon/15 text-neon border-neon/30",
  "Troca de Bateria": "bg-cyan/15 text-cyan border-cyan/30",
  "Conector de Carga": "bg-success/15 text-success border-success/30",
  "Alto-falante": "bg-warning/15 text-warning border-warning/30",
  Microfone: "bg-warning/15 text-warning border-warning/30",
  Câmera: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  Software: "bg-pink-500/15 text-pink-400 border-pink-500/30",
  Diagnóstico: "bg-surface-4 text-muted-foreground border-border",
  Outro: "bg-surface-4 text-muted-foreground border-border",
};

const STATUS_CLASS: Record<string, string> = {
  Concluído: "badge-concluido",
  Pendente: "badge-pendente",
  "Garantia/Retorno": "badge-garantia",
};

const ServiceTable: React.FC<ServiceTableProps> = ({
  services,
  onEdit,
  onDelete,
  onDuplicate,
  loading,
}) => {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPayment, setFilterPayment] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [showFilters, setShowFilters] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const filtered = services
    .filter((s) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        s.customerName?.toLowerCase().includes(q) ||
        s.deviceModel.toLowerCase().includes(q) ||
        s.notes?.toLowerCase().includes(q) ||
        s.type.toLowerCase().includes(q);
      const matchType = !filterType || s.type === filterType;
      const matchStatus = !filterStatus || s.status === filterStatus;
      const matchPayment = !filterPayment || s.paymentMethod === filterPayment;
      return matchSearch && matchType && matchStatus && matchPayment;
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortKey === "date") cmp = a.date.localeCompare(b.date);
      else if (sortKey === "price") cmp = a.price - b.price;
      else if (sortKey === "type") cmp = a.type.localeCompare(b.type);
      return sortDir === "asc" ? cmp : -cmp;
    });

  const uniqueTypes = [...new Set(services.map((s) => s.type))];
  const uniqueStatuses = [...new Set(services.map((s) => s.status))];
  const uniquePayments = [...new Set(services.map((s) => s.paymentMethod))];

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey === k ? (
      sortDir === "asc" ? (
        <ChevronUp size={12} className="text-neon" />
      ) : (
        <ChevronDown size={12} className="text-neon" />
      )
    ) : (
      <ChevronDown size={12} className="text-border" />
    );

  if (loading) {
    return (
      <div className="card-premium p-5 space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton h-12 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="card-premium overflow-hidden">
      {/* Search & Filters */}
      <div className="p-4 border-b border-border space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              className="w-full bg-surface-3 border border-border rounded-xl pl-9 pr-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-neon/60 focus:ring-1 focus:ring-neon/30 transition-all"
              placeholder="Buscar por cliente, modelo, observações..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
              showFilters || filterType || filterStatus || filterPayment
                ? "bg-neon/15 border-neon/40 text-neon"
                : "bg-surface-3 border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            <SlidersHorizontal size={14} />
            Filtros
            {(filterType || filterStatus || filterPayment) && (
              <span className="bg-neon text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center">
                {[filterType, filterStatus, filterPayment].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 animate-fade-in">
            <select
              className="bg-surface-3 border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-neon/60"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="">Todos os tipos</option>
              {uniqueTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select
              className="bg-surface-3 border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-neon/60"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">Todos os status</option>
              {uniqueStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              className="bg-surface-3 border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-neon/60"
              value={filterPayment}
              onChange={(e) => setFilterPayment(e.target.value)}
            >
              <option value="">Todas as formas</option>
              {uniquePayments.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Table — Desktop */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-3">
              <th
                className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground cursor-pointer hover:text-foreground select-none"
                onClick={() => handleSort("date")}
              >
                <span className="flex items-center gap-1">Data <SortIcon k="date" /></span>
              </th>
              <th
                className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground cursor-pointer hover:text-foreground select-none"
                onClick={() => handleSort("type")}
              >
                <span className="flex items-center gap-1">Tipo <SortIcon k="type" /></span>
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Modelo</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Cliente</th>
              <th
                className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground cursor-pointer hover:text-foreground select-none"
                onClick={() => handleSort("price")}
              >
                <span className="flex items-center justify-end gap-1">Valor <SortIcon k="price" /></span>
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Pag.</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-muted-foreground text-sm">
                  Nenhum serviço encontrado
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-border/50 hover:bg-surface-3/50 transition-colors group"
                >
                  <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(s.date)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-lg border text-[11px] font-medium ${SERVICE_TYPE_COLORS[s.type] ?? "bg-surface-4 text-foreground"}`}>
                      {s.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-foreground">{s.deviceModel}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{s.customerName || "—"}</td>
                  <td className="px-4 py-3 text-right font-semibold text-neon">{formatCurrency(s.price)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-lg border text-[11px] font-medium ${STATUS_CLASS[s.status]}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{s.paymentMethod}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEdit(s)}
                        className="p-1.5 rounded-lg hover:bg-neon/10 hover:text-neon text-muted-foreground transition-colors"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => onDuplicate(s.id)}
                        className="p-1.5 rounded-lg hover:bg-cyan/10 hover:text-cyan text-muted-foreground transition-colors"
                      >
                        <Copy size={13} />
                      </button>
                      {deleteConfirm === s.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => { onDelete(s.id); setDeleteConfirm(null); }}
                            className="px-2 py-1 rounded-lg bg-destructive/20 border border-destructive/30 text-destructive text-[11px] font-medium hover:bg-destructive/30"
                          >
                            Sim
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="px-2 py-1 rounded-lg bg-surface-4 text-muted-foreground text-[11px]"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(s.id)}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Cards — Mobile */}
      <div className="md:hidden p-3 space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground text-sm">
            Nenhum serviço encontrado
          </div>
        ) : (
          filtered.map((s) => (
            <div
              key={s.id}
              className="bg-surface-3 border border-border rounded-xl p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm text-foreground">{s.deviceModel}</p>
                  {s.customerName && (
                    <p className="text-xs text-muted-foreground">{s.customerName}</p>
                  )}
                </div>
                <span className="font-bold text-neon text-sm shrink-0">{formatCurrency(s.price)}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className={`inline-flex px-2 py-0.5 rounded-lg border text-[11px] font-medium ${SERVICE_TYPE_COLORS[s.type] ?? ""}`}>
                  {s.type}
                </span>
                <span className={`inline-flex px-2 py-0.5 rounded-lg border text-[11px] font-medium ${STATUS_CLASS[s.status]}`}>
                  {s.status}
                </span>
                <span className="inline-flex px-2 py-0.5 rounded-lg border border-border bg-surface-4 text-muted-foreground text-[11px]">
                  {s.paymentMethod}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">{formatDate(s.date)}</span>
                <div className="flex gap-1">
                  <button onClick={() => onEdit(s)} className="p-1.5 rounded-lg hover:bg-neon/10 hover:text-neon text-muted-foreground transition-colors">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => onDuplicate(s.id)} className="p-1.5 rounded-lg hover:bg-cyan/10 hover:text-cyan text-muted-foreground transition-colors">
                    <Copy size={14} />
                  </button>
                  <button onClick={() => onDelete(s.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer count */}
      {filtered.length > 0 && (
        <div className="px-4 py-3 border-t border-border bg-surface-3/50 text-xs text-muted-foreground">
          {filtered.length} de {services.length} serviços
        </div>
      )}
    </div>
  );
};

export default ServiceTable;
