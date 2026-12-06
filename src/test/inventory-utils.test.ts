import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  buildInventoryImageUrl,
  exportToCSV,
  formatSafeDate,
} from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/constants";
import { InventoryItem } from "@/types/inventory";

const SAMPLE_ITEMS: InventoryItem[] = [
  {
    id: "1",
    nomorBarang: "INV-001",
    namaBarang: "Laptop Asus",
    kategori: "Elektronik",
    subKategori: "Laptop",
    jumlah: 2,
    satuan: "Unit",
    kondisi: "Baik",
    status: "Ada",
    createdAt: "2026-03-01T10:00:00Z",
    updatedAt: "2026-03-01T10:00:00Z",
  },
];

describe("inventory utils & constants", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    URL.createObjectURL = vi.fn(() => "blob:mock");
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  });

  it("builds image URL cleanly for relative and absolute paths", () => {
    expect(buildInventoryImageUrl(undefined)).toBeUndefined();
    expect(buildInventoryImageUrl("  ")).toBeUndefined();
    expect(buildInventoryImageUrl("foto.jpg")).toMatch(/\/inventory_images\/foto\.jpg$/);
    expect(buildInventoryImageUrl("/foto.jpg")).toMatch(/\/inventory_images\/foto\.jpg$/);
    expect(buildInventoryImageUrl("https://cdn.example.com/a.png")).toBe(
      "https://cdn.example.com/a.png"
    );
  });

  it("handles valid and invalid date formatting safely", () => {
    expect(formatSafeDate(undefined)).toBe("-");
    expect(formatSafeDate("not-a-date")).toBe("-");
    expect(formatSafeDate("2026-03-01T10:00:00Z")).not.toBe("-");
  });

  it("builds WhatsApp links without spaces or + prefixes", () => {
    const url = buildWhatsAppUrl("+62 857-2024-3561", "Halo Aldifa");
    expect(url).toBe("https://wa.me/6285720243561?text=Halo%20Aldifa");
  });

  it("exports CSV in expanded and summary modes cleanly", () => {
    const emptyRes = exportToCSV([], "test");
    expect(emptyRes.ok).toBe(false);

    const expandedRes = exportToCSV(SAMPLE_ITEMS, "test", ["no", "namaBarang"], "expanded");
    expect(expandedRes.ok).toBe(true);
    expect(expandedRes.exportedRows).toBe(2);

    const summaryRes = exportToCSV(SAMPLE_ITEMS, "test", ["no", "namaBarang"], "summary");
    expect(summaryRes.ok).toBe(true);
    expect(summaryRes.exportedRows).toBe(1);
  });
});
