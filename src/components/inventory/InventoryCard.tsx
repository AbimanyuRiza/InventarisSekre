import React, { useState } from "react";
import { InventoryItem } from "@/types/inventory";
import {
  getSubCategoryIcon,
  CheckIcon,
  CrossIcon,
} from "@/components/icons/KawaiiIcons";
import { Badge } from "@/components/ui/badge";
import { copyToClipboard, formatSafeDate } from "@/lib/utils";
import {
  Edit2,
  Trash2,
  CalendarDays,
  Clock,
  Copy,
  Check,
  ZoomIn,
} from "lucide-react";
import { toast } from "sonner";

interface InventoryCardProps {
  item: InventoryItem;
  onEdit?: (item: InventoryItem) => void;
  onDelete?: (item: InventoryItem) => void;
  onPreviewMedia?: (item: InventoryItem) => void;
}

const InventoryCard: React.FC<InventoryCardProps> = ({
  item,
  onEdit,
  onDelete,
  onPreviewMedia,
}) => {
  const [mediaError, setMediaError] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const isVideo = item.imageUrl?.toLowerCase().endsWith(".mp4");
  const showMedia = Boolean(item.imageUrl) && !mediaError;

  const handleCopyCode = async () => {
    const ok = await copyToClipboard(item.nomorBarang);
    if (ok) {
      setCopiedCode(true);
      toast.success(`Nomor barang ${item.nomorBarang} disalin!`);
      window.setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  return (
    <div className="card-kawaii p-5 relative overflow-hidden group flex flex-col justify-between">
      <div className="absolute -top-2 -right-2 w-16 h-16 bg-gradient-to-br from-primary/20 to-secondary/30 rounded-full blur-xl pointer-events-none" />

      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* Media Container with Zoom support & icon fallback */}
            <button
              type="button"
              onClick={() => showMedia && onPreviewMedia?.(item)}
              disabled={!showMedia}
              title={showMedia ? "Klik untuk perbesar" : undefined}
              className={`w-16 h-16 rounded-2xl bg-gradient-to-br from-kawaii-lightblue to-kawaii-blue flex items-center justify-center shadow-cute overflow-hidden border-2 border-white/70 relative shrink-0 ${
                showMedia ? "cursor-pointer group/media" : "cursor-default"
              }`}
            >
              {showMedia ? (
                <>
                  {isVideo ? (
                    <video
                      src={item.imageUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      onError={() => setMediaError(true)}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <img
                      src={item.imageUrl}
                      alt={item.namaBarang}
                      loading="lazy"
                      onError={() => setMediaError(true)}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                    />
                  )}
                  <span className="absolute inset-0 bg-black/30 opacity-0 group-hover/media:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <ZoomIn size={16} />
                  </span>
                </>
              ) : (
                getSubCategoryIcon(item.subKategori, 32)
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-mono font-semibold text-muted-foreground truncate">
                  {item.nomorBarang}
                </p>
                {item.nomorBarang && item.nomorBarang !== "-" && (
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    aria-label={`Salin nomor barang ${item.nomorBarang}`}
                    title="Salin nomor barang"
                    className="p-0.5 rounded hover:bg-muted text-muted-foreground hover:text-primary transition-colors shrink-0"
                  >
                    {copiedCode ? (
                      <Check size={12} className="text-success-foreground" />
                    ) : (
                      <Copy size={12} />
                    )}
                  </button>
                )}
              </div>
              <h3 className="font-bold text-foreground text-base sm:text-lg leading-snug break-words">
                {item.namaBarang}
              </h3>
            </div>
          </div>

          <Badge
            variant="outline"
            className={`${
              item.status === "Ada"
                ? "bg-success/20 text-success-foreground border-success"
                : "bg-danger/20 text-danger-foreground border-danger"
            } font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0`}
          >
            {item.status === "Ada" ? (
              <CheckIcon size={13} />
            ) : (
              <CrossIcon size={13} />
            )}
            {item.status}
          </Badge>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-2 mt-4 text-sm">
          <div className="bg-muted/50 rounded-xl px-3 py-2">
            <span className="text-muted-foreground uppercase font-bold text-[9px] block">
              Kategori
            </span>
            <p className="font-semibold truncate text-xs sm:text-sm">
              {item.kategori}
            </p>
          </div>
          <div className="bg-muted/50 rounded-xl px-3 py-2">
            <span className="text-muted-foreground uppercase font-bold text-[9px] block">
              Sub Kategori
            </span>
            <p className="font-semibold truncate text-xs sm:text-sm">
              {item.subKategori}
            </p>
          </div>
          <div className="bg-muted/50 rounded-xl px-3 py-2">
            <span className="text-muted-foreground uppercase font-bold text-[9px] block">
              Jumlah
            </span>
            <p className="font-semibold text-xs sm:text-sm">
              {item.jumlah} {item.satuan}
            </p>
          </div>
          <div className="bg-muted/50 rounded-xl px-3 py-2">
            <span className="text-muted-foreground uppercase font-bold text-[9px] block">
              Kondisi
            </span>
            <p
              className={`font-semibold text-xs sm:text-sm ${
                item.kondisi === "Baik"
                  ? "text-success-foreground"
                  : item.kondisi === "Rusak Ringan"
                  ? "text-warning-foreground"
                  : "text-danger-foreground"
              }`}
            >
              {item.kondisi}
            </p>
          </div>
        </div>
      </div>

      <div>
        <div className="mt-4 pt-3 border-t border-dashed border-muted flex items-center justify-between gap-2 text-[10px] text-muted-foreground uppercase font-bold tracking-tight">
          <div className="flex items-center gap-1">
            <CalendarDays size={12} className="text-primary/70 shrink-0" />
            <span>{formatSafeDate(item.createdAt)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={12} className="text-accent/70 shrink-0" />
            <span>Upd: {formatSafeDate(item.updatedAt)}</span>
          </div>
        </div>

        {/* Always visible on touch devices, refined fade-in on desktop hover/focus */}
        {onEdit && onDelete && (
          <div className="flex gap-2 mt-3.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-all duration-200">
            <button
              type="button"
              onClick={() => onEdit(item)}
              className="flex-1 btn-kawaii bg-primary text-primary-foreground py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 text-sm font-semibold"
            >
              <Edit2 size={15} />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(item)}
              aria-label={`Hapus ${item.namaBarang}`}
              className="btn-kawaii bg-destructive text-destructive-foreground py-2 px-3.5 rounded-xl flex items-center justify-center gap-1.5 text-sm font-semibold"
            >
              <Trash2 size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryCard;
