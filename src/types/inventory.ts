export const CATEGORIES = [
  "Elektronik",
  "Alat Makan",
  "Alat Tulis",
  "Non Elektronik Lainnya",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type SubCategoryMap = Record<Category, readonly string[]>;

export const SUB_CATEGORIES: SubCategoryMap = {
  Elektronik: [
    "Laptop",
    "Mouse",
    "Keyboard",
    "Monitor",
    "Printer",
    "Audio & Mic",
    "Kabel & Kelistrikan",
    "Lainnya",
  ],
  "Alat Makan": [
    "Sendok",
    "Garpu",
    "Gelas",
    "Piring",
    "Mug",
    "Teko",
    "Peralatan Dapur & Wadah",
    "Lainnya",
  ],
  "Alat Tulis": [
    "Bolpoin",
    "Pensil",
    "Penghapus",
    "Spidol",
    "Kertas",
    "Buku",
    "Perlengkapan Kantor",
    "Lainnya",
  ],
  "Non Elektronik Lainnya": [
    "Perlengkapan Kebersihan",
    "Furniture",
    "Perlengkapan Acara",
    "Lainnya",
  ],
};

export const UNITS = [
  "Pcs",
  "Unit",
  "Buah",
  "Set",
  "Rim",
  "Box",
  "Lembar",
  "Gulung",
  "Pack",
] as const;

export const CONDITIONS = [
  "Baik",
  "Rusak Ringan",
  "Rusak Berat",
  "Dibuang",
] as const;

export const STATUSES = ["Ada", "Hilang"] as const;

export type Unit = (typeof UNITS)[number];
export type Condition = (typeof CONDITIONS)[number];
export type Status = (typeof STATUSES)[number];

export interface InventoryApiRecord {
  id: number | string;
  nomor_barang?: string | null;
  nama_barang?: string | null;
  kategori?: string | null;
  sub_kategori?: string | null;
  jumlah?: number | string | null;
  satuan?: string | null;
  kondisi?: string | null;
  status?: string | null;
  image_url?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface InventoryItem {
  id: string;
  nomorBarang: string;
  namaBarang: string;
  kategori: Category;
  subKategori: string;
  jumlah: number;
  satuan: string;
  kondisi: Condition;
  status: Status;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}
