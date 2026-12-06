import React, { useState, useEffect, useRef } from "react";
import {
  InventoryItem,
  CATEGORIES,
  SUB_CATEGORIES,
  UNITS,
  CONDITIONS,
  STATUSES,
  Category,
  Condition,
  Status,
  Unit,
} from "@/types/inventory";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Sparkles, Camera, FileVideo, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface InventoryFormProps {
  item?: InventoryItem | null;
  nextItemNumber: string;
  isSubmitting?: boolean;
  onSubmit: (formData: FormData) => void | Promise<void>;
  onClose: () => void;
}

const MAX_FILE_SIZE_MB = 4;

const InventoryForm: React.FC<InventoryFormProps> = ({
  item,
  nextItemNumber,
  isSubmitting = false,
  onSubmit,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  const [formData, setFormData] = useState({
    namaBarang: item?.namaBarang || "",
    kategori: (item?.kategori || "") as Category | "",
    subKategori: item?.subKategori || "",
    jumlah: item?.jumlah ?? 1,
    satuan: (item?.satuan || "Pcs") as Unit | string,
    kondisi: (item?.kondisi || "Baik") as Condition,
    status: (item?.status || "Ada") as Status,
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    item?.imageUrl || null
  );

  // Sync when item changes and revoke any temporary object URL on unmount
  useEffect(() => {
    if (item) {
      setFormData({
        namaBarang: item.namaBarang,
        kategori: item.kategori,
        subKategori: item.subKategori,
        jumlah: item.jumlah,
        satuan: item.satuan || "Pcs",
        kondisi: item.kondisi,
        status: item.status,
      });
      setPreviewUrl(item.imageUrl || null);
      setSelectedFile(null);
    }
  }, [item]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      toast.error(`Ukuran file maksimal ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    setSelectedFile(file);
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      objectUrlRef.current = url;
      setPreviewUrl(url);
    } else {
      setPreviewUrl("video-active");
    }
  };

  const handleClearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setSelectedFile(null);
    setPreviewUrl(item?.imageUrl || null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaBarang.trim()) {
      toast.error("Nama barang wajib diisi.");
      return;
    }
    if (!formData.kategori) {
      toast.error("Pilih kategori barang terlebih dahulu.");
      return;
    }
    if (!formData.subKategori) {
      toast.error("Pilih sub kategori barang terlebih dahulu.");
      return;
    }

    const data = new FormData();
    data.append("nama_barang", formData.namaBarang.trim());
    data.append("kategori", formData.kategori);
    data.append("sub_kategori", formData.subKategori);
    data.append("jumlah", String(Math.max(0, formData.jumlah)));
    data.append("satuan", formData.satuan);
    data.append("kondisi", formData.kondisi);
    data.append("status", formData.status);

    if (selectedFile) {
      data.append("image", selectedFile);
    }

    onSubmit(data);
  };

  const subCategories = formData.kategori
    ? Array.from(
        new Set([
          ...SUB_CATEGORIES[formData.kategori],
          ...(formData.subKategori ? [formData.subKategori] : []),
        ])
      )
    : [];
  const unitOptions = Array.from(
    new Set([...UNITS, ...(formData.satuan ? [formData.satuan] : [])])
  );
  const isVideoPreview =
    previewUrl === "video-active" ||
    Boolean(previewUrl?.toLowerCase().endsWith(".mp4"));

  return (
    <div
      className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-[150] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inventory-form-title"
    >
      <div className="bg-card rounded-3xl shadow-float max-w-lg w-full max-h-[92vh] flex flex-col relative overflow-hidden border-4 border-white animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-kawaii-skyblue p-5 sm:p-6 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-card/90 rounded-2xl flex items-center justify-center">
                <Camera className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2
                  id="inventory-form-title"
                  className="text-xl font-bold text-primary-foreground"
                >
                  {item ? "Edit Aset" : "Aset Baru"}
                </h2>
                <p className="text-primary-foreground/85 text-xs font-mono">
                  {item ? item.nomorBarang : nextItemNumber}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              aria-label="Tutup form"
              className="w-9 h-9 bg-card/25 hover:bg-card/40 rounded-xl flex items-center justify-center transition-colors"
            >
              <X className="text-primary-foreground" size={18} />
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 overflow-hidden"
        >
          <div className="p-5 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
            {/* UPLOAD AREA */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-bold ml-1">
                  Media (Foto/Video/GIF)
                </Label>
                {selectedFile && (
                  <button
                    type="button"
                    onClick={handleClearFile}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-destructive hover:underline"
                  >
                    <Trash2 size={12} /> Batal Ganti Media
                  </button>
                )}
              </div>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="group relative w-full h-40 rounded-3xl border-2 border-dashed border-muted-foreground/25 hover:border-primary bg-muted/20 transition-all flex flex-col items-center justify-center cursor-pointer overflow-hidden"
              >
                {previewUrl ? (
                  isVideoPreview ? (
                    <div className="flex flex-col items-center text-primary px-4 text-center">
                      <FileVideo size={42} className="animate-bounce" />
                      <span className="text-xs font-bold mt-2 line-clamp-1">
                        Video: {selectedFile?.name || "Terlampir (.mp4)"}
                      </span>
                      <span className="text-[11px] text-muted-foreground mt-0.5">
                        Klik untuk mengganti file
                      </span>
                    </div>
                  ) : (
                    <>
                      <img
                        src={previewUrl}
                        className="w-full h-full object-cover"
                        alt="Preview media barang"
                      />
                      <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-xs font-bold text-white bg-black/50 px-3 py-1.5 rounded-full">
                          Klik untuk ganti foto
                        </span>
                      </div>
                    </>
                  )
                ) : (
                  <>
                    <Camera
                      size={36}
                      className="text-muted-foreground group-hover:text-primary transition-colors"
                    />
                    <p className="mt-2 text-xs font-bold text-muted-foreground">
                      Klik Kamera / Pilih File
                    </p>
                    <p className="text-[10px] text-muted-foreground/75">
                      JPG, PNG, GIF, atau MP4 (Maks. {MAX_FILE_SIZE_MB} MB)
                    </p>
                  </>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/mp4"
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </div>
            </div>

            {/* Nama Barang */}
            <div className="space-y-1.5">
              <Label className="text-sm font-bold ml-1">
                Nama Barang <span className="text-destructive">*</span>
              </Label>
              <Input
                value={formData.namaBarang}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    namaBarang: e.target.value,
                  }))
                }
                placeholder="Misal: Monitor Samsung 24 Inch"
                className="rounded-2xl border-2 h-11"
                required
              />
            </div>

            {/* Kategori & Sub Kategori */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-sm font-bold ml-1">
                  Kategori <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.kategori}
                  onValueChange={(v: Category) =>
                    setFormData((prev) => ({
                      ...prev,
                      kategori: v,
                      subKategori: "",
                    }))
                  }
                >
                  <SelectTrigger className="rounded-2xl border-2 h-11">
                    <SelectValue placeholder="Pilih Kategori" />
                  </SelectTrigger>
                  <SelectContent className="z-[200]">
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-bold ml-1">
                  Sub Kategori <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.subKategori}
                  onValueChange={(v) =>
                    setFormData((prev) => ({ ...prev, subKategori: v }))
                  }
                  disabled={!formData.kategori}
                >
                  <SelectTrigger className="rounded-2xl border-2 h-11">
                    <SelectValue placeholder="Pilih Sub Kategori" />
                  </SelectTrigger>
                  <SelectContent className="z-[200]">
                    {subCategories.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Jumlah & Satuan */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-sm font-bold ml-1">Jumlah</Label>
                <Input
                  type="number"
                  min={0}
                  value={formData.jumlah}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setFormData((prev) => ({
                      ...prev,
                      jumlah: Number.isNaN(val) ? 0 : Math.max(0, val),
                    }));
                  }}
                  className="rounded-2xl border-2 h-11"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-bold ml-1">Satuan</Label>
                <Select
                  value={formData.satuan}
                  onValueChange={(v) =>
                    setFormData((prev) => ({ ...prev, satuan: v }))
                  }
                >
                  <SelectTrigger className="rounded-2xl border-2 h-11">
                    <SelectValue placeholder="Pilih Satuan" />
                  </SelectTrigger>
                  <SelectContent className="z-[200]">
                    {unitOptions.map((u) => (
                      <SelectItem key={u} value={u}>
                        {u}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Kondisi & Status */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <Label className="text-sm font-bold ml-1">Kondisi</Label>
                <Select
                  value={formData.kondisi}
                  onValueChange={(v: Condition) =>
                    setFormData((prev) => ({ ...prev, kondisi: v }))
                  }
                >
                  <SelectTrigger className="rounded-2xl border-2 h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="z-[200]">
                    {CONDITIONS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-bold ml-1">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v: Status) =>
                    setFormData((prev) => ({ ...prev, status: v }))
                  }
                >
                  <SelectTrigger className="rounded-2xl border-2 h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="z-[200]">
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="p-5 bg-card border-t flex-shrink-0">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-primary to-kawaii-skyblue text-white py-3.5 rounded-2xl font-bold text-base shadow-lg hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  {item ? "Perbarui Data" : "Simpan ke Inventaris"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InventoryForm;
