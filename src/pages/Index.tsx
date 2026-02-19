import React, { useState, useEffect, useCallback } from "react";
import { ServiceEntry } from "@/types/service";
import {
  loadServices,
  saveServices,
  addService,
  updateService,
  deleteService,
  duplicateService,
  getServicesForMonth,
  calculateMonthlyStats,
  getAllYearSummary,
  getMonthGoal,
  setMonthGoal,
} from "@/lib/serviceStorage";
import { exportToCSV } from "@/lib/serviceUtils";
import { SEED_SERVICES } from "@/lib/seedData";
import { MONTH_NAMES } from "@/types/service";
import MonthTabs from "@/components/services/MonthTabs";
import KpiCards from "@/components/services/KpiCards";
import ChartsSection from "@/components/services/ChartsSection";
import ServiceTable from "@/components/services/ServiceTable";
import ServiceFormModal from "@/components/services/ServiceFormModal";
import MonthlySummaryBar from "@/components/services/MonthlySummaryBar";
import CompareDrawer from "@/components/services/CompareDrawer";
import { Plus, Download, Printer, Wrench } from "lucide-react";

const CURRENT_YEAR = new Date().getFullYear();
const CURRENT_MONTH = new Date().getMonth() + 1;

const Index: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
  const [selectedMonth, setSelectedMonth] = useState(CURRENT_MONTH);
  const [allServices, setAllServices] = useState<ServiceEntry[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceEntry | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [goal, setGoal] = useState(0);

  // Bootstrap
  useEffect(() => {
    const stored = loadServices();
    if (stored.length === 0) {
      saveServices(SEED_SERVICES);
      setAllServices(SEED_SERVICES);
    } else {
      setAllServices(stored);
    }
    setGoal(getMonthGoal(CURRENT_YEAR, CURRENT_MONTH));
  }, []);

  // Reload goal on month change
  useEffect(() => {
    setGoal(getMonthGoal(selectedYear, selectedMonth));
  }, [selectedYear, selectedMonth]);

  // Simulate skeleton loading on tab change
  const handleMonthChange = (month: number) => {
    setLoading(true);
    setSelectedMonth(month);
    setTimeout(() => setLoading(false), 400);
  };

  const monthServices = getServicesForMonth(selectedYear, selectedMonth).filter((s) =>
    allServices.some((a) => a.id === s.id)
  );

  // Re-derive from current allServices
  const currentMonthServices = allServices.filter(
    (s) => s.year === selectedYear && s.month === selectedMonth
  );

  const stats = calculateMonthlyStats(currentMonthServices);
  const yearSummary = getAllYearSummary(selectedYear);

  const serviceCounts = Array.from({ length: 12 }, (_, i) =>
    allServices.filter((s) => s.year === selectedYear && s.month === i + 1).length
  );

  const handleSave = useCallback((entry: ServiceEntry) => {
    const isEdit = allServices.some((s) => s.id === entry.id);
    let updated: ServiceEntry[];
    if (isEdit) {
      updated = updateService(entry);
    } else {
      updated = addService(entry);
    }
    setAllServices(updated);
  }, [allServices]);

  const handleDelete = useCallback((id: string) => {
    const updated = deleteService(id);
    setAllServices(updated);
  }, []);

  const handleDuplicate = useCallback((id: string) => {
    const updated = duplicateService(id);
    setAllServices(updated);
    // Switch to current month where copy was placed
    setSelectedMonth(CURRENT_MONTH);
    setSelectedYear(CURRENT_YEAR);
  }, []);

  const handleEdit = (entry: ServiceEntry) => {
    setEditingService(entry);
    setModalOpen(true);
  };

  const handleNewService = () => {
    setEditingService(null);
    setModalOpen(true);
  };

  const handleGoalSet = (g: number) => {
    setMonthGoal(selectedYear, selectedMonth, g);
    setGoal(g);
  };

  const handleExport = () => {
    exportToCSV(currentMonthServices, MONTH_NAMES[selectedMonth - 1], selectedYear);
  };

  const handlePrint = () => {
    window.print();
  };

  const yearOptions = [CURRENT_YEAR - 1, CURRENT_YEAR, CURRENT_YEAR + 1];

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Header */}
      <header className="border-b border-border bg-surface-2 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            {/* Logo-like mark */}
            <div className="w-8 h-8 rounded-xl bg-neon/15 border border-neon/30 flex items-center justify-center">
              <Wrench size={16} className="text-neon" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground leading-tight">
                Serviços do Técnico
              </h1>
              <p className="text-[11px] text-muted-foreground">Controle mensal Jan–Dez</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Year selector */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-surface-3 border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-neon/60 cursor-pointer"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>

            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface-3 text-xs text-muted-foreground hover:text-foreground hover:border-neon/30 transition-all"
            >
              <Download size={14} />
              <span className="hidden sm:inline">Exportar</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface-3 text-xs text-muted-foreground hover:text-foreground hover:border-neon/30 transition-all"
            >
              <Printer size={14} />
              <span className="hidden sm:inline">Imprimir</span>
            </button>

            <button
              onClick={handleNewService}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neon text-white text-sm font-semibold hover:bg-neon/90 shadow-neon-sm transition-all"
            >
              <Plus size={16} />
              <span>Novo Serviço</span>
            </button>
          </div>
        </div>
      </header>

      {/* Month tabs */}
      <div className="border-b border-border bg-surface-2">
        <div className="max-w-7xl mx-auto px-4 py-2">
          <MonthTabs
            selectedMonth={selectedMonth}
            onMonthChange={handleMonthChange}
            serviceCounts={serviceCounts}
          />
        </div>
      </div>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-5 space-y-5 pb-28">
        {/* KPI Cards */}
        <KpiCards stats={stats} services={currentMonthServices} loading={loading} />

        {/* Charts */}
        <ChartsSection services={currentMonthServices} loading={loading} />

        {/* Table */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground">
              Lista de Serviços
              {currentMonthServices.length > 0 && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  ({currentMonthServices.length} registros)
                </span>
              )}
            </h2>
          </div>
          <ServiceTable
            services={currentMonthServices}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onDuplicate={handleDuplicate}
            loading={loading}
          />
        </div>
      </main>

      {/* Sticky footer */}
      <MonthlySummaryBar
        stats={stats}
        month={selectedMonth}
        year={selectedYear}
        onAddService={handleNewService}
        onCompare={() => setCompareOpen(true)}
        goal={goal}
        onSetGoal={handleGoalSet}
      />

      {/* Modals */}
      <ServiceFormModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingService(null); }}
        onSave={handleSave}
        initial={editingService}
        defaultMonth={selectedMonth}
        defaultYear={selectedYear}
      />

      <CompareDrawer
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        summary={yearSummary}
        currentMonth={selectedMonth}
        monthServices={currentMonthServices}
      />
    </div>
  );
};

export default Index;
