export interface ContactPerson {
  id: "abimanyu" | "aldifa";
  name: string;
  role: string;
  phone: string;
}

export const CONTACT_PERSONS: readonly ContactPerson[] = [
  {
    id: "abimanyu",
    name: "Abimanyu",
    role: "Sekretaris Umum",
    phone: "6282133751840",
  },
  {
    id: "aldifa",
    name: "Aldifa",
    role: "Ketua Divisi Sekretaris Umum",
    phone: "6285720243561",
  },
] as const;

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const cleanPhone = phone.replace(/[^\d]/g, "");
  if (!message) return `https://wa.me/${cleanPhone}`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export const DEFAULT_API_BASE = "https://inventaris-sekre-887t.vercel.app/api";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_API_BASE
).replace(/\/+$/, "");

export const IMAGE_BASE_URL = (
  import.meta.env.VITE_IMAGE_BASE_URL ||
  `${API_BASE_URL.replace(/\/api$/i, "")}/inventory_images`
).replace(/\/+$/, "");

export const ORGANIZATIONS: readonly string[] = [
  "E-MAILKOMP",
  "HIMAVIAN",
  "HIMAVIDA",
  "HIMAKESJA",
  "FORMADGATA",
  "HMPS KP",
  "HIMAMA",
  "HMPS Perpajakan",
  "HMPS MP",
  "GAMALOGISTA",
  "HMPS MPD",
  "GAMAGRITA",
  "GAMADIPTA",
  "HIMA PSDKU",
  "HIMADEPSI",
  "HMPS MB",
  "CHISS",
  "KADIKA",
  "HMB Andalusia",
  "SEQUENCE",
  "SEVONCE",
  "GENERA",
  "PSDKU SPORT",
  "FUTSAL",
  "Seelenz",
  "SKI",
  "KMK SV",
  "PMK",
  "DEMA UNS",
  "BEM UNS",
  "Lainnya",
] as const;

export const AVAILABLE_EXPORT_COLUMNS = [
  { id: "no", label: "Nomor Urut" },
  { id: "nomorBarang", label: "Nomor Barang" },
  { id: "namaBarang", label: "Nama Barang" },
  { id: "kategori", label: "Kategori" },
  { id: "subKategori", label: "Sub Kategori" },
  { id: "jumlah", label: "Jumlah" },
  { id: "satuan", label: "Satuan" },
  { id: "kondisi", label: "Kondisi" },
  { id: "status", label: "Status" },
  { id: "updatedAt", label: "Terakhir Diupdate" },
] as const;
