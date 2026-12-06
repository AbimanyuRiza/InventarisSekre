import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { useInventory } from "@/hooks/useInventory";
import { Category, Condition, InventoryItem, Status } from "@/types/inventory";
import { AVAILABLE_EXPORT_COLUMNS } from "@/lib/constants";
import { ExportMode } from "@/lib/utils";
import Header from "@/components/layout/Header";
import BottomNav, { NavTabId } from "@/components/layout/BottomNav";
import FloatingActionButton from "@/components/layout/FloatingActionButton";
import FloatingBackground from "@/components/inventory/FloatingBackground";
import InventoryForm from "@/components/inventory/InventoryForm";
import DashboardView from "@/components/views/DashboardView";
import InventoryView from "@/components/views/InventoryView";
import StatisticsView from "@/components/views/StatisticsView";
import SettingsView from "@/components/views/SettingsView";
import { Download, X, CheckSquare, Square } from "lucide-react";

interface IndexLocationState {
  defaultTab?: NavTabId;
}

const Index = () => {
  const location = useLocation();
  const initialTab =
    (location.state as IndexLocationState | null)?.defaultTab || "dashboard";
  const [activeTab, setActiveTab] = useState<NavTabId>(initialTab);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  // Export Modal State
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportMode, setExportMode] = useState<ExportMode>("expanded");
  const [selectedColumns, setSelectedColumns] = useState<string[]>(() =>
    AVAILABLE_EXPORT_COLUMNS.map((c) => c.id)
  );

  const {
    items,
    allItems,
    isLoading,
    isFetching,
    isMutating,
    error,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    subCategoryFilter,
    setSubCategoryFilter,
    statusFilter,
    setStatusFilter,
    conditionFilter,
    setConditionFilter,
    sortBy,
    setSortBy,
    hasActiveFilters,
    resetFilters,
    addItem,
    updateItem,
    deleteItem,
    refreshItems,
    isAdmin,
    logoutAdmin,
    exportData,
  } = useInventory();

  const toggleColumn = (id: string) => {
    setSelectedColumns((prev) =>
      prev.includes(id) ? prev.filter((col) => col !== id) : [...prev, id]
    );
  };

  const handleConfirmExport = () => {
    exportData(selectedColumns, exportMode);
    setShowExportModal(false);
  };

  // Pass FormData straight through so all fields and uploaded files arrive intact
  const handleAddItem = async (formData: FormData) => {
    try {
      await addItem(formData);
      setShowForm(false);
    } catch {
      // Error toast already handled in useInventory
    }
  };

  const handleEditItem = async (formData: FormData) => {
    if (!editingItem) return;
    try {
      await updateItem(editingItem.id, formData);
      setEditingItem(null);
      setShowForm(false);
    } catch {
      // Error toast already handled in useInventory
    }
  };

  const handleOpenEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    if (isMutating) return;
    setShowForm(false);
    setEditingItem(null);
  };

  const handleJumpToInventory = (filters?: {
    category?: Category | "all";
    status?: Status | "all";
    condition?: Condition | "all";
    search?: string;
  }) => {
    resetFilters();
    if (filters?.category) setCategoryFilter(filters.category);
    if (filters?.status) setStatusFilter(filters.status);
    if (filters?.condition) setConditionFilter(filters.condition);
    if (filters?.search) setSearchQuery(filters.search);
    setActiveTab("inventory");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <DashboardView
            allItems={allItems}
            isLoading={isLoading}
            error={error}
            onRetry={refreshItems}
            onJumpToInventory={handleJumpToInventory}
          />
        );
      case "inventory":
        return (
          <InventoryView
            items={items}
            allItems={allItems}
            isLoading={isLoading}
            isFetching={isFetching}
            isMutating={isMutating}
            error={error}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            subCategoryFilter={subCategoryFilter}
            onSubCategoryChange={setSubCategoryFilter}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            conditionFilter={conditionFilter}
            onConditionChange={setConditionFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
            onRefresh={refreshItems}
            onOpenExport={() => setShowExportModal(true)}
            onEdit={handleOpenEdit}
            onDelete={deleteItem}
            isAdmin={isAdmin}
            onAdminLogout={logoutAdmin}
          />
        );
      case "stats":
        return <StatisticsView allItems={allItems} isLoading={isLoading} />;
      case "settings":
        return <SettingsView allItems={allItems} isLoading={isLoading} />;
      default:
        return (
          <DashboardView
            allItems={allItems}
            isLoading={isLoading}
            error={error}
            onRetry={refreshItems}
          />
        );
    }
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      <FloatingBackground />
      <div className="relative z-10 pb-28 sm:pb-32">
        <Header totalItems={allItems.length} isAdmin={isAdmin} />
        <main className="max-w-6xl mx-auto px-4">{renderActiveView()}</main>
      </div>

      {isAdmin && (
        <FloatingActionButton
          onClick={() => {
            setEditingItem(null);
            setShowForm(true);
          }}
        />
      )}

      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      {/* MODAL FORM TAMBAH / EDIT BARANG */}
      {showForm && (
        <InventoryForm
          item={editingItem}
          nextItemNumber={editingItem ? editingItem.nomorBarang : "Auto-Generated"}
          isSubmitting={isMutating}
          onSubmit={editingItem ? handleEditItem : handleAddItem}
          onClose={handleCloseForm}
        />
      )}

      {/* MODAL PILIH KOLOM EXPORT */}
      {showExportModal && (
        <div
          className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-card rounded-3xl shadow-float max-w-md w-full overflow-hidden border-4 border-white flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="bg-gradient-to-r from-primary to-kawaii-skyblue p-5 flex justify-between items-center">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Download size={20} /> Opsi Export Data ({items.length} jenis)
              </h3>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                aria-label="Tutup opsi export"
                className="text-white hover:rotate-90 transition-transform"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[65vh] overflow-y-auto custom-scrollbar">
              {/* Export Mode Switcher */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Format Baris Excel / CSV
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setExportMode("expanded")}
                    className={`p-2.5 rounded-xl border-2 text-left text-xs transition-all ${
                      exportMode === "expanded"
                        ? "border-primary bg-primary/10 text-primary font-bold"
                        : "border-muted text-muted-foreground hover:bg-muted/40"
                    }`}
                  >
                    <span className="block font-bold">Per Unit Fisik</span>
                    <span className="text-[10px] opacity-80">
                      Qty 3 jadi 3 baris
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportMode("summary")}
                    className={`p-2.5 rounded-xl border-2 text-left text-xs transition-all ${
                      exportMode === "summary"
                        ? "border-primary bg-primary/10 text-primary font-bold"
                        : "border-muted text-muted-foreground hover:bg-muted/40"
                    }`}
                  >
                    <span className="block font-bold">Ringkasan Barang</span>
                    <span className="text-[10px] opacity-80">
                      1 baris per jenis
                    </span>
                  </button>
                </div>
              </div>

              {/* Column Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Pilih Kolom ({selectedColumns.length}/
                    {AVAILABLE_EXPORT_COLUMNS.length})
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedColumns(
                        selectedColumns.length ===
                          AVAILABLE_EXPORT_COLUMNS.length
                          ? []
                          : AVAILABLE_EXPORT_COLUMNS.map((c) => c.id)
                      )
                    }
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    {selectedColumns.length === AVAILABLE_EXPORT_COLUMNS.length
                      ? "Hapus Semua"
                      : "Pilih Semua"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {AVAILABLE_EXPORT_COLUMNS.map((col) => {
                    const isSelected = selectedColumns.includes(col.id);
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => toggleColumn(col.id)}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border-2 text-left transition-all text-xs font-semibold ${
                          isSelected
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-muted bg-muted/20 text-muted-foreground hover:bg-muted/50"
                        }`}
                      >
                        {isSelected ? (
                          <CheckSquare size={15} className="shrink-0" />
                        ) : (
                          <Square size={15} className="shrink-0" />
                        )}
                        <span className="truncate">{col.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-5 bg-card border-t border-muted">
              <button
                type="button"
                onClick={handleConfirmExport}
                disabled={selectedColumns.length === 0 || items.length === 0}
                className="w-full bg-gradient-to-r from-primary to-kawaii-skyblue text-primary-foreground py-3 rounded-2xl font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-95 active:scale-[0.99] transition-all"
              >
                Download Laporan CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
