import React from "react";
import { Category, Condition, InventoryItem, Status } from "@/types/inventory";
import {
  Package,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  Clock,
  CheckCircle,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import {
  FlowerDecor,
  StarDecor,
  HeartDecor,
  CloudDecor,
} from "@/components/icons/KawaiiIcons";

interface DashboardJumpFilter {
  category?: Category | "all";
  status?: Status | "all";
  condition?: Condition | "all";
  search?: string;
}

interface DashboardViewProps {
  allItems: InventoryItem[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onJumpToInventory?: (filters?: DashboardJumpFilter) => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({
  allItems,
  isLoading = false,
  error = null,
  onRetry,
  onJumpToInventory,
}) => {
  const totalItems = allItems.length;
  const totalQuantity = allItems.reduce((acc, item) => acc + item.jumlah, 0);
  const attentionItems = allItems.filter(
    (item) => item.status === "Hilang" || item.kondisi !== "Baik"
  ).length;
  const goodItems = allItems.filter(
    (item) => item.kondisi === "Baik" && item.status === "Ada"
  ).length;

  const recentItems = [...allItems]
    .sort((a, b) => {
      const timeA = new Date(a.createdAt || a.updatedAt || 0).getTime() || 0;
      const timeB = new Date(b.createdAt || b.updatedAt || 0).getTime() || 0;
      return timeB - timeA;
    })
    .slice(0, 5);

  const categoryBreakdown = allItems.reduce((acc, item) => {
    acc[item.kategori] = (acc[item.kategori] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="card-kawaii p-6 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/15 relative overflow-hidden">
        <div className="absolute top-4 right-4 opacity-60" aria-hidden="true">
          <Sparkles className="w-8 h-8 text-primary animate-pulse" />
        </div>
        <div className="absolute bottom-2 right-12 opacity-40" aria-hidden="true">
          <CloudDecor size={40} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-1 flex items-center gap-2">
              Selamat Datang! ✨
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Sistem Pengelolaan Inventaris E-Mailkomp
            </p>
          </div>
          {onJumpToInventory && (
            <button
              type="button"
              onClick={() => onJumpToInventory()}
              className="btn-kawaii bg-card/90 hover:bg-card text-foreground px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 border border-border/60"
            >
              Jelajahi Inventaris <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>

      {/* API Error Banner */}
      {error && (
        <div className="card-kawaii p-4 border-danger/50 bg-danger/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm text-danger-foreground">
            <AlertTriangle size={20} className="shrink-0" />
            <span>{error}</span>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-danger-foreground text-xs font-bold shadow-sm hover:bg-white/90"
            >
              <RefreshCw size={13} /> Coba Lagi
            </button>
          )}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onJumpToInventory?.({})}
          className="card-kawaii p-4 relative overflow-hidden group text-left hover:scale-[1.03] transition-transform"
        >
          <div className="absolute top-2 right-2 opacity-50 group-hover:opacity-100 transition-opacity">
            <StarDecor size={20} className="animate-wiggle" />
          </div>
          <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center mb-3">
            <Package className="w-6 h-6 text-primary" />
          </div>
          <p className="text-3xl font-bold text-foreground">
            {isLoading ? "..." : totalItems}
          </p>
          <p className="text-sm text-muted-foreground">Jenis Barang</p>
        </button>

        <button
          type="button"
          onClick={() => onJumpToInventory?.({})}
          className="card-kawaii p-4 relative overflow-hidden group text-left hover:scale-[1.03] transition-transform"
        >
          <div className="absolute top-2 right-2 opacity-50 group-hover:opacity-100 transition-opacity">
            <FlowerDecor size={20} className="animate-wiggle" />
          </div>
          <div className="w-12 h-12 bg-secondary/40 rounded-2xl flex items-center justify-center mb-3">
            <TrendingUp className="w-6 h-6 text-secondary-foreground" />
          </div>
          <p className="text-3xl font-bold text-foreground">
            {isLoading ? "..." : totalQuantity}
          </p>
          <p className="text-sm text-muted-foreground">Total Unit</p>
        </button>

        <button
          type="button"
          onClick={() =>
            onJumpToInventory?.({ status: "Ada", condition: "Baik" })
          }
          className="card-kawaii p-4 relative overflow-hidden group text-left hover:scale-[1.03] transition-transform"
        >
          <div className="absolute top-2 right-2 opacity-50 group-hover:opacity-100 transition-opacity">
            <HeartDecor size={20} className="animate-wiggle" />
          </div>
          <div className="w-12 h-12 bg-success/30 rounded-2xl flex items-center justify-center mb-3">
            <CheckCircle className="w-6 h-6 text-success-foreground" />
          </div>
          <p className="text-3xl font-bold text-foreground">
            {isLoading ? "..." : goodItems}
          </p>
          <p className="text-sm text-muted-foreground">Kondisi Baik</p>
        </button>

        <button
          type="button"
          onClick={() => onJumpToInventory?.({ status: "Hilang" })}
          className="card-kawaii p-4 relative overflow-hidden group text-left hover:scale-[1.03] transition-transform"
        >
          <div className="absolute top-2 right-2 opacity-50 group-hover:opacity-100 transition-opacity">
            <StarDecor size={20} className="animate-wiggle" />
          </div>
          <div className="w-12 h-12 bg-danger/20 rounded-2xl flex items-center justify-center mb-3">
            <AlertTriangle className="w-6 h-6 text-danger-foreground" />
          </div>
          <p className="text-3xl font-bold text-foreground">
            {isLoading ? "..." : attentionItems}
          </p>
          <p className="text-sm text-muted-foreground">Perlu Perhatian</p>
        </button>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Items */}
        <div className="card-kawaii p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-bold text-foreground">
              Barang Terbaru
            </h3>
          </div>
          <div className="space-y-2.5">
            {isLoading ? (
              [0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-14 rounded-xl bg-muted/50 animate-pulse"
                />
              ))
            ) : recentItems.length > 0 ? (
              recentItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onJumpToInventory?.({ search: item.nomorBarang !== "-" ? item.nomorBarang : item.namaBarang })
                  }
                  className="w-full text-left flex items-center justify-between p-3 bg-muted/35 rounded-xl hover:bg-muted/65 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground text-sm truncate">
                        {item.namaBarang}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.kategori} · {item.jumlah} {item.satuan}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                      item.status === "Ada"
                        ? "bg-success/25 text-success-foreground"
                        : "bg-danger/25 text-danger-foreground"
                    }`}
                  >
                    {item.status}
                  </span>
                </button>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Belum ada barang</p>
              </div>
            )}
          </div>
        </div>

        {/* Category Summary */}
        <div className="card-kawaii p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-accent" />
            <h3 className="text-lg font-bold text-foreground">
              Kategori Barang
            </h3>
          </div>
          <div className="space-y-2.5">
            {isLoading ? (
              [0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-11 rounded-xl bg-muted/50 animate-pulse"
                />
              ))
            ) : Object.entries(categoryBreakdown).length > 0 ? (
              Object.entries(categoryBreakdown).map(([category, count]) => (
                <button
                  key={category}
                  type="button"
                  onClick={() =>
                    onJumpToInventory?.({ category: category as Category })
                  }
                  className="w-full flex items-center justify-between p-2.5 rounded-xl bg-muted/25 hover:bg-muted/55 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span className="text-sm font-medium text-foreground">
                      {category}
                    </span>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-card text-muted-foreground border border-border/50">
                    {count} item
                  </span>
                </button>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Sparkles className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Belum ada kategori</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Tips */}
      <div className="card-kawaii p-5 bg-gradient-to-r from-warning/15 to-secondary/15">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-warning/35 rounded-xl flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-5 h-5 text-warning-foreground" />
          </div>
          <div>
            <h4 className="font-bold text-foreground mb-1">Tips Hari Ini!</h4>
            <p className="text-sm text-muted-foreground">
              Jangan lupa untuk mengecek kondisi barang secara berkala dan
              update status jika ada barang yang dipinjam atau hilang~
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
