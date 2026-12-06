import React, { useState, useMemo } from "react";
import {
  InventoryItem,
  Category,
  Condition,
  Status,
} from "@/types/inventory";
import SearchFilter from "@/components/inventory/SearchFilter";
import InventoryCard from "@/components/inventory/InventoryCard";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { copyToClipboard, formatSafeDate } from "@/lib/utils";
import {
  Package,
  Unlock,
  RefreshCw,
  LayoutGrid,
  Table as TableIcon,
  AlertTriangle,
  RotateCcw,
  Edit2,
  Trash2,
  Copy,
  Check,
  Download,
  Loader2,
} from "lucide-react";
import { StarDecor } from "@/components/icons/KawaiiIcons";
import { toast } from "sonner";

interface InventoryViewProps {
  items: InventoryItem[];
  allItems: InventoryItem[];
  isLoading: boolean;
  isFetching: boolean;
  isMutating: boolean;
  error: string | null;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  categoryFilter: Category | "all";
  onCategoryChange: (category: Category | "all") => void;
  subCategoryFilter: string | "all";
  onSubCategoryChange: (sub: string | "all") => void;
  statusFilter: Status | "all";
  onStatusChange: (status: Status | "all") => void;
  conditionFilter: Condition | "all";
  onConditionChange: (condition: Condition | "all") => void;
  sortBy: "newest" | "oldest";
  onSortChange: (sort: "newest" | "oldest") => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onRefresh: () => void;
  onOpenExport: () => void;
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: string) => Promise<void>;
  isAdmin: boolean;
  onAdminLogout: () => void | Promise<void>;
}

const InventoryView: React.FC<InventoryViewProps> = ({
  items,
  allItems,
  isLoading,
  isFetching,
  isMutating,
  error,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  subCategoryFilter,
  onSubCategoryChange,
  statusFilter,
  onStatusChange,
  conditionFilter,
  onConditionChange,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onResetFilters,
  onRefresh,
  onOpenExport,
  onEdit,
  onDelete,
  isAdmin,
  onAdminLogout,
}) => {
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);
  const [previewItem, setPreviewItem] = useState<InventoryItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const availableSubCategories = useMemo(() => {
    const baseItems =
      categoryFilter === "all"
        ? allItems
        : allItems.filter((i) => i.kategori === categoryFilter);

    const subs = baseItems
      .map((i) => i.subKategori)
      .filter((sub): sub is string => Boolean(sub));

    return Array.from(new Set(subs)).sort();
  }, [allItems, categoryFilter]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await onDelete(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      // Error toast already handled inside useInventory
    }
  };

  const handleCopyCode = async (item: InventoryItem) => {
    const ok = await copyToClipboard(item.nomorBarang);
    if (ok) {
      setCopiedId(item.id);
      toast.success(`Nomor barang ${item.nomorBarang} disalin!`);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 1800);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/20 rounded-2xl flex items-center justify-center">
            <Package className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              Daftar Barang
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-card border border-border/60 text-muted-foreground">
                {items.length} item
              </span>
            </h2>
          </div>
          <div className="hidden sm:block">
            <StarDecor size={20} className="animate-wiggle" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Desktop View Mode Toggle */}
          <div className="hidden md:inline-flex p-1 rounded-xl bg-card border-2 border-border/50 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                viewMode === "grid"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid size={13} /> Kartu
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                viewMode === "table"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <TableIcon size={13} /> Tabel
            </button>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            title="Segarkan Data"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-card border-2 border-border/50 text-xs font-bold text-foreground hover:bg-muted/50 transition-colors"
          >
            <RefreshCw
              size={14}
              className={isFetching ? "animate-spin text-primary" : ""}
            />
            <span className="hidden sm:inline">Segarkan</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm hover:opacity-95 active:scale-95 transition-all"
          >
            <Download size={15} />
            Export CSV
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => onAdminLogout()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-sm bg-destructive text-destructive-foreground hover:opacity-90"
            >
              <Unlock size={15} /> Keluar Admin
            </button>
          )}
        </div>
      </div>

      {/* Filter Section */}
      <SearchFilter
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        categoryFilter={categoryFilter}
        onCategoryChange={onCategoryChange}
        subCategoryFilter={subCategoryFilter}
        onSubCategoryChange={onSubCategoryChange}
        statusFilter={statusFilter}
        onStatusChange={onStatusChange}
        conditionFilter={conditionFilter}
        onConditionChange={onConditionChange}
        sortBy={sortBy}
        onSortChange={onSortChange}
        availableSubCategories={availableSubCategories}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={onResetFilters}
      />

      {/* API Error State */}
      {error && (
        <div className="card-kawaii p-5 border-danger/50 bg-danger/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm text-danger-foreground">
            <AlertTriangle size={20} className="shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-danger-foreground text-xs font-bold shadow-sm hover:bg-white/90"
          >
            <RefreshCw size={14} /> Coba Lagi
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="card-kawaii p-5 h-56 animate-pulse bg-card/70"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="card-kawaii p-10 sm:p-12 text-center border-2 border-dashed border-muted space-y-3">
          <div className="w-16 h-16 bg-muted/60 rounded-3xl flex items-center justify-center mx-auto">
            <Package className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-bold text-foreground">
            {hasActiveFilters
              ? "Tidak ada barang yang cocok dengan filter"
              : "Belum ada data inventaris"}
          </h3>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            {hasActiveFilters
              ? "Coba ubah kata kunci pencarian atau reset filter untuk melihat semua barang."
              : "Saat ini belum ada data aset yang tercatat dalam daftar inventaris."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-white text-xs font-bold shadow-sm hover:opacity-95"
            >
              <RotateCcw size={13} /> Reset Filter
            </button>
          )}
        </div>
      ) : viewMode === "table" ? (
        /* Compact Desktop Table View */
        <div className="hidden md:block card-kawaii overflow-hidden border border-border/50">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-primary/15 text-foreground border-b border-border/50">
                <tr>
                  <th className="p-3.5 font-bold">Nomor Barang</th>
                  <th className="p-3.5 font-bold">Nama Barang</th>
                  <th className="p-3.5 font-bold">Kategori / Sub</th>
                  <th className="p-3.5 font-bold text-center">Jumlah</th>
                  <th className="p-3.5 font-bold">Kondisi</th>
                  <th className="p-3.5 font-bold">Status</th>
                  <th className="p-3.5 font-bold">Update</th>
                  {isAdmin && (
                    <th className="p-3.5 font-bold text-center">Aksi</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 bg-card">
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-primary/5 transition-colors"
                  >
                    <td className="p-3.5 font-mono font-bold text-foreground whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <span>{item.nomorBarang}</span>
                        {item.nomorBarang !== "-" && (
                          <button
                            type="button"
                            onClick={() => handleCopyCode(item)}
                            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-primary"
                            title="Salin nomor barang"
                          >
                            {copiedId === item.id ? (
                              <Check
                                size={12}
                                className="text-success-foreground"
                              />
                            ) : (
                              <Copy size={12} />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 font-bold text-foreground">
                      <button
                        type="button"
                        onClick={() => item.imageUrl && setPreviewItem(item)}
                        className={
                          item.imageUrl
                            ? "text-left hover:text-primary hover:underline"
                            : "text-left cursor-default"
                        }
                      >
                        {item.namaBarang}
                      </button>
                    </td>
                    <td className="p-3.5 text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {item.kategori}
                      </span>
                      <span className="block text-[11px]">
                        {item.subKategori}
                      </span>
                    </td>
                    <td className="p-3.5 text-center font-bold whitespace-nowrap">
                      {item.jumlah} {item.satuan}
                    </td>
                    <td className="p-3.5 whitespace-nowrap font-semibold">
                      <span
                        className={
                          item.kondisi === "Baik"
                            ? "text-success-foreground"
                            : item.kondisi === "Rusak Ringan"
                            ? "text-warning-foreground"
                            : "text-danger-foreground"
                        }
                      >
                        {item.kondisi}
                      </span>
                    </td>
                    <td className="p-3.5 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          item.status === "Ada"
                            ? "bg-success/25 text-success-foreground"
                            : "bg-danger/25 text-danger-foreground"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3.5 whitespace-nowrap text-muted-foreground">
                      {formatSafeDate(item.updatedAt)}
                    </td>
                    {isAdmin && (
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEdit(item)}
                            className="p-1.5 rounded-lg bg-primary/15 text-primary hover:bg-primary hover:text-white transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="p-1.5 rounded-lg bg-destructive/15 text-destructive hover:bg-destructive hover:text-white transition-colors"
                            title="Hapus"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <InventoryCard
              key={item.id}
              item={item}
              onEdit={isAdmin ? onEdit : undefined}
              onDelete={isAdmin ? (target) => setDeleteTarget(target) : undefined}
              onPreviewMedia={(target) => setPreviewItem(target)}
            />
          ))}
        </div>
      )}

      {/* Mobile always renders Cards */}
      {!isLoading && items.length > 0 && viewMode === "table" && (
        <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map((item) => (
            <InventoryCard
              key={item.id}
              item={item}
              onEdit={isAdmin ? onEdit : undefined}
              onDelete={isAdmin ? (target) => setDeleteTarget(target) : undefined}
              onPreviewMedia={(target) => setPreviewItem(target)}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && !isMutating && setDeleteTarget(null)}
      >
        <AlertDialogContent className="rounded-3xl border-0 shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Barang Inventaris?</AlertDialogTitle>
            <AlertDialogDescription>
              Aset{" "}
              <strong className="text-foreground">
                &ldquo;{deleteTarget?.namaBarang}&rdquo;
              </strong>{" "}
              ({deleteTarget?.nomorBarang}) akan dihapus permanen dari sistem
              inventaris.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isMutating} className="rounded-xl">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isMutating}
              onClick={(e) => {
                e.preventDefault();
                handleConfirmDelete();
              }}
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isMutating ? (
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 size={14} className="animate-spin" /> Menghapus...
                </span>
              ) : (
                "Ya, Hapus"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Media Zoom / Lightbox Dialog */}
      <Dialog
        open={Boolean(previewItem)}
        onOpenChange={(open) => !open && setPreviewItem(null)}
      >
        <DialogContent className="sm:max-w-lg rounded-3xl border-0 shadow-2xl bg-card p-5">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center justify-between gap-2 pr-6">
              <span className="truncate">{previewItem?.namaBarang}</span>
              <span className="text-xs font-mono text-muted-foreground shrink-0">
                {previewItem?.nomorBarang}
              </span>
            </DialogTitle>
          </DialogHeader>
          {previewItem?.imageUrl && (
            <div className="rounded-2xl overflow-hidden bg-muted/40 border border-border/50 max-h-[65vh] flex items-center justify-center">
              {previewItem.imageUrl.toLowerCase().endsWith(".mp4") ? (
                <video
                  src={previewItem.imageUrl}
                  controls
                  autoPlay
                  loop
                  className="max-h-[62vh] w-auto"
                />
              ) : (
                <img
                  src={previewItem.imageUrl}
                  alt={previewItem.namaBarang}
                  className="max-h-[62vh] w-auto object-contain"
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InventoryView;
