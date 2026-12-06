import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { InventoryItem } from "@/types/inventory";
import { IMAGE_BASE_URL } from "@/lib/constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function buildInventoryImageUrl(imagePath?: string | null): string | undefined {
  const trimmed = String(imagePath ?? "").trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${IMAGE_BASE_URL}/${trimmed.replace(/^\/+/, "")}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function formatSafeDate(
  dateString?: string | null,
  options?: { withTime?: boolean }
): string {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(options?.withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

function escapeCsvCell(raw: string): string {
  const cleaned = raw.replace(/\r?\n/g, " ");
  // Guard against spreadsheet formula injection when opened in Excel
  const safe = /^[=+\-@\t\r]/.test(cleaned) ? `'${cleaned}` : cleaned;
  return `"${safe.replace(/"/g, '""')}"`;
}

export interface ExportCsvResult {
  ok: boolean;
  exportedRows: number;
  message: string;
}

export type ExportMode = "expanded" | "summary";

export const exportToCSV = (
  items: InventoryItem[],
  filename = "Data_Inventaris",
  selectedKeys: string[] = [
    "no",
    "nomorBarang",
    "namaBarang",
    "kategori",
    "subKategori",
    "jumlah",
    "satuan",
    "kondisi",
    "status",
    "updatedAt",
  ],
  mode: ExportMode = "expanded"
): ExportCsvResult => {
  if (items.length === 0) {
    return {
      ok: false,
      exportedRows: 0,
      message: "Tidak ada data inventaris untuk diekspor.",
    };
  }
  if (selectedKeys.length === 0) {
    return {
      ok: false,
      exportedRows: 0,
      message: "Pilih minimal 1 kolom untuk diekspor.",
    };
  }

  const exportRows: InventoryItem[] = [];
  if (mode === "expanded") {
    for (const item of items) {
      const qty = Number(item.jumlah) > 0 ? Math.floor(Number(item.jumlah)) : 1;
      for (let i = 0; i < qty; i++) {
        exportRows.push({ ...item, jumlah: 1 });
      }
    }
  } else {
    exportRows.push(...items);
  }

  const headerMap: Record<string, string> = {
    no: "No",
    nomorBarang: "Nomor Barang",
    namaBarang: "Nama Barang",
    kategori: "Kategori",
    subKategori: "Sub Kategori",
    jumlah: "Jumlah",
    satuan: "Satuan",
    kondisi: "Kondisi",
    status: "Status",
    updatedAt: "Terakhir Diupdate",
  };

  const headers = selectedKeys.map((key) => escapeCsvCell(headerMap[key] || key));

  const rows = exportRows.map((item, index) =>
    selectedKeys.map((key) => {
      if (key === "no") return String(index + 1);
      if (key === "updatedAt") {
        return escapeCsvCell(formatSafeDate(item.updatedAt, { withTime: true }));
      }
      if (key === "jumlah") return String(item.jumlah);

      const val = item[key as keyof InventoryItem];
      return escapeCsvCell(String(val ?? "-"));
    })
  );

  const delimiter = ";";
  const csvContent = [
    headers.join(delimiter),
    ...rows.map((row) => row.join(delimiter)),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStr = new Date().toISOString().slice(0, 10);

  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}_${dateStr}.csv`);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return {
    ok: true,
    exportedRows: exportRows.length,
    message: `Berhasil mengekspor ${exportRows.length} baris data ke CSV.`,
  };
};
