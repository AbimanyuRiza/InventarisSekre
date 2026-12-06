import React, { useState, useMemo, useEffect } from "react";
import {
  CATEGORIES,
  SUB_CATEGORIES,
  Category,
  InventoryItem,
} from "@/types/inventory";
import {
  CONTACT_PERSONS,
  ORGANIZATIONS,
  buildWhatsAppUrl,
} from "@/lib/constants";
import { copyToClipboard } from "@/lib/utils";
import {
  User,
  Briefcase,
  Package,
  Calendar,
  MessageSquare,
  Send,
  X,
  Phone,
  Copy,
  Check,
  RotateCcw,
} from "lucide-react";
import { CloudDecor, StarDecor } from "@/components/icons/KawaiiIcons";
import { toast } from "sonner";

interface SettingsViewProps {
  allItems: InventoryItem[];
  isLoading?: boolean;
}

interface LoanFormState {
  nama: string;
  organisasi: string;
  customOrganisasi: string;
  divisi: string;
  kategori: Category | "";
  subKategori: string;
  selectedItemId: string;
  jumlah: number;
  alasan: string;
  tanggalAmbil: string;
  tanggalKembali: string;
}

const LOAN_DRAFT_KEY = "invent-sekre:loan-form-draft";

const createInitialLoanForm = (): LoanFormState => ({
  nama: "",
  organisasi: "",
  customOrganisasi: "",
  divisi: "",
  kategori: "",
  subKategori: "",
  selectedItemId: "",
  jumlah: 1,
  alasan: "",
  tanggalAmbil: "",
  tanggalKembali: "",
});

function loadInitialLoanForm(): LoanFormState {
  const defaults = createInitialLoanForm();
  try {
    const raw = localStorage.getItem(LOAN_DRAFT_KEY);
    if (!raw) return defaults;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaults;
    const d = parsed as Partial<Record<keyof LoanFormState, unknown>>;
    return {
      nama: typeof d.nama === "string" ? d.nama : "",
      organisasi: typeof d.organisasi === "string" ? d.organisasi : "",
      customOrganisasi:
        typeof d.customOrganisasi === "string" ? d.customOrganisasi : "",
      divisi: typeof d.divisi === "string" ? d.divisi : "",
      kategori:
        typeof d.kategori === "string" &&
        (CATEGORIES as readonly string[]).includes(d.kategori)
          ? (d.kategori as Category)
          : "",
      subKategori: typeof d.subKategori === "string" ? d.subKategori : "",
      selectedItemId:
        typeof d.selectedItemId === "string" ? d.selectedItemId : "",
      jumlah:
        typeof d.jumlah === "number" && d.jumlah >= 1 ? Math.floor(d.jumlah) : 1,
      alasan: typeof d.alasan === "string" ? d.alasan : "",
      tanggalAmbil: typeof d.tanggalAmbil === "string" ? d.tanggalAmbil : "",
      tanggalKembali:
        typeof d.tanggalKembali === "string" ? d.tanggalKembali : "",
    };
  } catch {
    return defaults;
  }
}

const SettingsView: React.FC<SettingsViewProps> = ({
  allItems,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState<LoanFormState>(loadInitialLoanForm);
  const [showModal, setShowModal] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);

  const hasDraftContent = Boolean(
    formData.nama.trim() ||
      formData.organisasi ||
      formData.divisi.trim() ||
      formData.kategori ||
      formData.alasan.trim() ||
      formData.tanggalAmbil ||
      formData.tanggalKembali
  );

  // Auto-save draft
  useEffect(() => {
    try {
      if (hasDraftContent) {
        localStorage.setItem(LOAN_DRAFT_KEY, JSON.stringify(formData));
      } else {
        localStorage.removeItem(LOAN_DRAFT_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [formData, hasDraftContent]);

  const availableSubCategories = useMemo(() => {
    if (!formData.kategori) return [];
    return SUB_CATEGORIES[formData.kategori] || [];
  }, [formData.kategori]);

  const availableItems = useMemo(() => {
    if (!formData.subKategori || !formData.kategori) return [];
    return allItems.filter(
      (item) =>
        item.kategori === formData.kategori &&
        item.subKategori === formData.subKategori &&
        item.status === "Ada" &&
        item.jumlah > 0
    );
  }, [allItems, formData.kategori, formData.subKategori]);

  const selectedItem = useMemo(
    () => allItems.find((i) => i.id === formData.selectedItemId),
    [allItems, formData.selectedItemId]
  );

  const buildLoanMessage = (contactName: string) => {
    const finalOrg =
      formData.organisasi === "Lainnya"
        ? formData.customOrganisasi.trim()
        : formData.organisasi;
    const itemName = selectedItem?.namaBarang || "Barang";

    return `Halo ${contactName},

Saya *${formData.nama.trim()}* dari *${finalOrg}* (Divisi: ${formData.divisi.trim()}) ingin meminjam:
*${itemName}*
Jumlah: ${formData.jumlah} ${selectedItem?.satuan || "pcs"}
Tanggal: ${formData.tanggalAmbil} s/d ${formData.tanggalKembali}
Keperluan: ${formData.alasan.trim()}

Mohon dibantu untuk peminjamannya ya, terima kasih!`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedItem) {
      toast.error("Pilih barang yang ingin dipinjam terlebih dahulu.");
      return;
    }
    if (formData.jumlah < 1 || formData.jumlah > selectedItem.jumlah) {
      toast.error(
        `Jumlah pinjam harus antara 1 sampai ${selectedItem.jumlah} ${selectedItem.satuan}.`
      );
      return;
    }
    if (
      formData.tanggalAmbil &&
      formData.tanggalKembali &&
      formData.tanggalKembali < formData.tanggalAmbil
    ) {
      toast.error("Tanggal kembali tidak boleh lebih awal dari tanggal ambil.");
      return;
    }

    setShowModal(true);
  };

  const handleSendWA = (contactName: string, phoneNumber: string) => {
    const url = buildWhatsAppUrl(phoneNumber, buildLoanMessage(contactName));
    window.open(url, "_blank", "noopener,noreferrer");
    setShowModal(false);
    try {
      localStorage.removeItem(LOAN_DRAFT_KEY);
    } catch {
      // Ignore
    }
  };

  const handleCopyMessage = async () => {
    const ok = await copyToClipboard(buildLoanMessage("Kak Sekre"));
    if (ok) {
      setCopiedWa(true);
      toast.success("Format pesan peminjaman berhasil disalin!");
      window.setTimeout(() => setCopiedWa(false), 2000);
    }
  };

  const handleReset = () => {
    try {
      localStorage.removeItem(LOAN_DRAFT_KEY);
    } catch {
      // Ignore
    }
    setFormData(createInitialLoanForm());
    toast.info("Formulir peminjaman direset.");
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-10 h-10 bg-primary/20 rounded-2xl flex items-center justify-center">
          <Briefcase className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">
            Peminjaman Barang
          </h2>
          <p className="text-xs text-muted-foreground">
            Ajukan peminjaman inventaris langsung ke WhatsApp Sekretaris
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {hasDraftContent && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-card border border-border/60 text-xs font-bold text-muted-foreground hover:text-destructive transition-colors"
            >
              <RotateCcw size={12} /> Reset Form
            </button>
          )}
          <CloudDecor size={24} className="animate-float hidden sm:block" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 1: Identitas Peminjam */}
        <div className="card-kawaii p-5 sm:p-6 space-y-4">
          <h3 className="font-bold text-lg flex items-center gap-2 border-b pb-2">
            <User className="w-5 h-5 text-accent" /> Identitas Peminjam
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold ml-1">
                Nama Lengkap
              </label>
              <input
                required
                className="w-full p-3 rounded-xl border-2 focus:border-primary outline-none bg-background"
                placeholder="Masukkan nama Anda"
                value={formData.nama}
                onChange={(e) =>
                  setFormData({ ...formData, nama: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold ml-1">Organisasi</label>
              <select
                required
                className="w-full p-3 rounded-xl border-2 focus:border-primary outline-none bg-background"
                value={formData.organisasi}
                onChange={(e) =>
                  setFormData({ ...formData, organisasi: e.target.value })
                }
              >
                <option value="">Pilih Organisasi</option>
                {ORGANIZATIONS.map((org) => (
                  <option key={org} value={org}>
                    {org}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {formData.organisasi === "Lainnya" && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
              <label className="text-sm font-semibold ml-1">
                Asal Organisasi / Instansi
              </label>
              <input
                required
                className="w-full p-3 rounded-xl border-2 border-dashed border-accent focus:border-primary outline-none bg-accent/5"
                placeholder="Masukkan nama organisasi Anda"
                value={formData.customOrganisasi}
                onChange={(e) =>
                  setFormData({ ...formData, customOrganisasi: e.target.value })
                }
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-semibold ml-1">
              Divisi / Jabatan
            </label>
            <input
              required
              className="w-full p-3 rounded-xl border-2 focus:border-primary outline-none bg-background"
              placeholder="Contoh: Humas / Ketua Pelaksana"
              value={formData.divisi}
              onChange={(e) =>
                setFormData({ ...formData, divisi: e.target.value })
              }
            />
          </div>
        </div>

        {/* SECTION 2: Detail Barang */}
        <div className="card-kawaii p-5 sm:p-6 space-y-4">
          <h3 className="font-bold text-lg flex items-center gap-2 border-b pb-2">
            <Package className="w-5 h-5 text-primary" /> Pilih Barang
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold ml-1">Kategori</label>
              <select
                required
                className="w-full p-3 rounded-xl border-2 focus:border-primary outline-none bg-background"
                value={formData.kategori}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    kategori: e.target.value as Category | "",
                    subKategori: "",
                    selectedItemId: "",
                  })
                }
              >
                <option value="">Pilih Kategori</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold ml-1">
                Sub Kategori
              </label>
              <select
                required
                className="w-full p-3 rounded-xl border-2 focus:border-primary outline-none bg-background disabled:opacity-50"
                value={formData.subKategori}
                disabled={!formData.kategori}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    subKategori: e.target.value,
                    selectedItemId: "",
                  })
                }
              >
                <option value="">Pilih Sub Kategori</option>
                {availableSubCategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold ml-1">Nama Barang</label>
            <select
              required
              className="w-full p-3 rounded-xl border-2 focus:border-primary outline-none bg-background disabled:opacity-50"
              value={formData.selectedItemId}
              disabled={!formData.subKategori || isLoading}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  selectedItemId: e.target.value,
                  jumlah: 1,
                })
              }
            >
              <option value="">
                {isLoading
                  ? "Memuat daftar barang..."
                  : availableItems.length === 0 && formData.subKategori
                  ? "Tidak ada stok tersedia di sub kategori ini"
                  : "Pilih Barang..."}
              </option>
              {availableItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.namaBarang} (Stok: {item.jumlah} {item.satuan})
                </option>
              ))}
            </select>
          </div>

          {selectedItem && (
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex items-center justify-between gap-4 animate-in zoom-in-95">
              <div className="text-sm">
                <span className="block text-muted-foreground">
                  Stok Tersedia:
                </span>
                <span className="font-bold text-lg text-primary">
                  {selectedItem.jumlah} {selectedItem.satuan}
                </span>
              </div>
              <div className="w-40">
                <label className="text-xs font-bold ml-1 mb-1 block">
                  Jumlah Pinjam
                </label>
                <input
                  type="number"
                  min={1}
                  max={selectedItem.jumlah}
                  required
                  className="w-full p-2 rounded-lg border-2 focus:border-primary text-center font-bold bg-card"
                  value={formData.jumlah}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    const safeVal = Number.isNaN(parsed)
                      ? 1
                      : Math.min(Math.max(1, parsed), selectedItem.jumlah);
                    setFormData({ ...formData, jumlah: safeVal });
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* SECTION 3: Waktu & Keperluan */}
        <div className="card-kawaii p-5 sm:p-6 space-y-4">
          <h3 className="font-bold text-lg flex items-center gap-2 border-b pb-2">
            <Calendar className="w-5 h-5 text-secondary-foreground" /> Detail
            Peminjaman
          </h3>

          <div className="space-y-2">
            <label className="text-sm font-semibold ml-1">
              Perihal / Nama Acara
            </label>
            <textarea
              required
              rows={2}
              className="w-full p-3 rounded-xl border-2 focus:border-primary outline-none bg-background resize-none"
              placeholder="Jelaskan untuk keperluan apa barang ini dipinjam"
              value={formData.alasan}
              onChange={(e) =>
                setFormData({ ...formData, alasan: e.target.value })
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold ml-1">
                Tanggal Ambil
              </label>
              <input
                type="date"
                required
                className="w-full p-3 rounded-xl border-2 focus:border-primary outline-none bg-background"
                value={formData.tanggalAmbil}
                onChange={(e) =>
                  setFormData({ ...formData, tanggalAmbil: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold ml-1">
                Tanggal Kembali
              </label>
              <input
                type="date"
                required
                min={formData.tanggalAmbil || undefined}
                className="w-full p-3 rounded-xl border-2 focus:border-primary outline-none bg-background"
                value={formData.tanggalKembali}
                onChange={(e) =>
                  setFormData({ ...formData, tanggalKembali: e.target.value })
                }
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-primary to-kawaii-skyblue text-white font-bold shadow-float hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <Send size={20} />
          Ajukan Peminjaman
        </button>
      </form>

      {/* Modal Kontak */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-card w-full max-w-md rounded-3xl shadow-2xl p-6 relative border-4 border-white animate-in zoom-in-95">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              aria-label="Tutup modal kontak"
              className="absolute top-4 right-4 p-2 hover:bg-muted rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-5">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3 text-green-600">
                <MessageSquare size={32} />
              </div>
              <h3 className="text-xl font-bold">Pilih Kontak Admin</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Data akan diformat otomatis ke WhatsApp
              </p>
            </div>

            <div className="space-y-3">
              {CONTACT_PERSONS.map((cp) => (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => handleSendWA(cp.name, cp.phone)}
                  className="w-full p-4 rounded-xl border-2 border-green-500/20 bg-green-500/5 hover:bg-green-500/15 flex items-center gap-3 transition-colors group"
                >
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform shrink-0">
                    <Phone size={18} />
                  </div>
                  <div className="text-left">
                    <span className="block font-bold text-foreground">
                      Hubungi {cp.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {cp.role}
                    </span>
                  </div>
                  {cp.id === "abimanyu" && (
                    <StarDecor
                      className="ml-auto text-green-500 animate-spin-slow"
                      size={18}
                    />
                  )}
                </button>
              ))}

              <button
                type="button"
                onClick={handleCopyMessage}
                className="w-full py-2.5 px-4 rounded-xl border border-border/70 bg-muted/40 hover:bg-muted/70 text-xs font-bold text-foreground inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                {copiedWa ? (
                  <>
                    <Check size={14} className="text-success-foreground" /> Format
                    Pesan Tersalin
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Salin Format Pesan WA
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsView;
