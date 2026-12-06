import { useState, useCallback, useMemo, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import {
  CATEGORIES,
  CONDITIONS,
  Category,
  Condition,
  InventoryApiRecord,
  InventoryItem,
  STATUSES,
  Status,
} from "@/types/inventory";
import api, {
  ADMIN_SESSION_EXPIRED_EVENT,
  clearAdminToken,
  getAdminToken,
  setAdminToken,
} from "@/lib/api";
import {
  ExportMode,
  buildInventoryImageUrl,
  exportToCSV,
} from "@/lib/utils";

const INVENTORY_QUERY_KEY = ["inventories"] as const;

function normalizeCategory(raw?: string | null): Category {
  const found = CATEGORIES.find((c) => c === raw);
  return found ?? "Non Elektronik Lainnya";
}

function normalizeCondition(raw?: string | null): Condition {
  const found = CONDITIONS.find((c) => c === raw);
  return found ?? "Baik";
}

function normalizeStatus(raw?: string | null): Status {
  const found = STATUSES.find((s) => s === raw);
  return found ?? "Ada";
}

function mapApiRecord(item: InventoryApiRecord): InventoryItem {
  const parsedQty = Number(item.jumlah);
  return {
    id: String(item.id),
    nomorBarang: String(item.nomor_barang || "-"),
    namaBarang: String(item.nama_barang || "Tanpa Nama"),
    kategori: normalizeCategory(item.kategori),
    subKategori: String(item.sub_kategori || "Lainnya"),
    jumlah: Number.isFinite(parsedQty) && parsedQty >= 0 ? parsedQty : 0,
    satuan: String(item.satuan || "Pcs"),
    kondisi: normalizeCondition(item.kondisi),
    status: normalizeStatus(item.status),
    imageUrl: buildInventoryImageUrl(item.image_url),
    createdAt: String(item.created_at || ""),
    updatedAt: String(item.updated_at || ""),
  };
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    if (err.response?.status === 413) {
      return "Ukuran file terlalu besar untuk server (maksimal 4 MB).";
    }
    if (err.response?.status === 429) {
      return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
    }
    if (err.response?.data?.message) {
      return err.response.data.message;
    }
    if (err.code === "ERR_NETWORK") {
      return "Tidak dapat terhubung ke server inventaris. Periksa koneksi atau jalankan server Backend.";
    }
  }
  return fallback;
}

async function fetchInventoriesFromApi(): Promise<InventoryItem[]> {
  const response = await api.get<InventoryApiRecord[]>("/inventories");
  const list = Array.isArray(response.data) ? response.data : [];
  return list.map(mapApiRecord);
}

export interface AdminLoginResult {
  ok: boolean;
  error?: string;
}

export const useInventory = () => {
  const queryClient = useQueryClient();

  const [isAdmin, setIsAdmin] = useState<boolean>(() => Boolean(getAdminToken()));
  const [isMutating, setIsMutating] = useState(false);

  // Filter & Sort State
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilterState] = useState<Category | "all">(
    "all"
  );
  const [subCategoryFilter, setSubCategoryFilter] = useState<string | "all">(
    "all"
  );
  const [statusFilter, setStatusFilter] = useState<Status | "all">("all");
  const [conditionFilter, setConditionFilter] = useState<Condition | "all">(
    "all"
  );
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");

  // Listen for 401 session expiration events from Axios interceptor
  useEffect(() => {
    const handleExpired = () => {
      setIsAdmin(false);
      toast.error("Sesi Admin berakhir. Silakan buka kembali Admin Control.");
    };

    window.addEventListener(ADMIN_SESSION_EXPIRED_EVENT, handleExpired);
    return () => {
      window.removeEventListener(ADMIN_SESSION_EXPIRED_EVENT, handleExpired);
    };
  }, []);

  // Verify existing Sanctum token on initial mount
  useEffect(() => {
    const token = getAdminToken();
    if (!token) return;
    let active = true;
    api.get("/admin/check").catch(() => {
      if (active) {
        clearAdminToken();
        setIsAdmin(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const {
    data: items = [],
    isLoading,
    isFetching,
    error: queryError,
    refetch,
  } = useQuery<InventoryItem[]>({
    queryKey: INVENTORY_QUERY_KEY,
    queryFn: fetchInventoriesFromApi,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const error = queryError
    ? getErrorMessage(queryError, "Gagal mengambil data inventaris.")
    : null;

  const setCategoryFilter = useCallback((cat: Category | "all") => {
    setCategoryFilterState(cat);
    setSubCategoryFilter("all");
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setCategoryFilterState("all");
    setSubCategoryFilter("all");
    setStatusFilter("all");
    setConditionFilter("all");
  }, []);

  const hasActiveFilters = useMemo(
    () =>
      searchQuery.trim() !== "" ||
      categoryFilter !== "all" ||
      subCategoryFilter !== "all" ||
      statusFilter !== "all" ||
      conditionFilter !== "all",
    [
      searchQuery,
      categoryFilter,
      subCategoryFilter,
      statusFilter,
      conditionFilter,
    ]
  );

  const loginAsAdmin = useCallback(
    async (password: string): Promise<AdminLoginResult> => {
      try {
        const res = await api.post<{ access_token?: string }>(
          "/admin/login",
          { password }
        );
        const token = res.data?.access_token;
        if (!token) {
          return { ok: false, error: "Token otentikasi tidak diterima." };
        }
        setAdminToken(token);
        setIsAdmin(true);
        toast.success(
          "Mode Admin aktif! Anda dapat menambah, edit, dan hapus data."
        );
        return { ok: true };
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Password admin salah.");
        return { ok: false, error: msg };
      }
    },
    []
  );

  const logoutAdmin = useCallback(async () => {
    const token = getAdminToken();
    try {
      if (token) {
        await api.post("/admin/logout");
      }
    } catch {
      // Clear local token even if remote revoke fails
    } finally {
      clearAdminToken();
      setIsAdmin(false);
      toast.info("Mode Admin dinonaktifkan.");
    }
  }, []);

  const refreshItems = useCallback(async () => {
    const res = await refetch();
    if (res.isError) {
      toast.error(
        getErrorMessage(res.error, "Gagal menyegarkan data inventaris.")
      );
    } else {
      toast.success("Data inventaris diperbarui.");
    }
  }, [refetch]);

  const addItem = useCallback(
    async (formData: FormData) => {
      if (!isAdmin) {
        toast.error("Aktifkan Admin Control terlebih dahulu.");
        return;
      }
      setIsMutating(true);
      try {
        const response = await api.post("/inventories", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        await queryClient.invalidateQueries({ queryKey: INVENTORY_QUERY_KEY });
        toast.success("Barang baru berhasil ditambahkan ke inventaris! ✨");
        return response.data;
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Gagal menambah barang inventaris.");
        console.error("[useInventory] addItem failed:", err);
        toast.error(msg);
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [isAdmin, queryClient]
  );

  const updateItem = useCallback(
    async (id: string, formData: FormData) => {
      if (!isAdmin) {
        toast.error("Aktifkan Admin Control terlebih dahulu.");
        return;
      }
      setIsMutating(true);
      try {
        if (!formData.has("_method")) {
          formData.append("_method", "PUT");
        }
        await api.post(`/inventories/${id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        await queryClient.invalidateQueries({ queryKey: INVENTORY_QUERY_KEY });
        toast.success("Perubahan data barang berhasil disimpan!");
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Gagal memperbarui barang inventaris.");
        console.error("[useInventory] updateItem failed:", err);
        toast.error(msg);
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [isAdmin, queryClient]
  );

  const deleteItem = useCallback(
    async (id: string) => {
      if (!isAdmin) {
        toast.error("Aktifkan Admin Control terlebih dahulu.");
        return;
      }
      setIsMutating(true);
      try {
        await api.delete(`/inventories/${id}`);
        queryClient.setQueryData<InventoryItem[]>(INVENTORY_QUERY_KEY, (old) =>
          (old ?? []).filter((item) => item.id !== id)
        );
        await queryClient.invalidateQueries({ queryKey: INVENTORY_QUERY_KEY });
        toast.success("Barang berhasil dihapus dari inventaris.");
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Gagal menghapus barang inventaris.");
        console.error("[useInventory] deleteItem failed:", err);
        toast.error(msg);
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [isAdmin, queryClient]
  );

  const filteredItems = useMemo(() => {
    const safeSearch = searchQuery.trim().toLowerCase();

    const result = items.filter((item) => {
      const safeNama = item.namaBarang.toLowerCase();
      const safeNomor = item.nomorBarang.toLowerCase();
      const safeSub = item.subKategori.toLowerCase();

      const matchesSearch =
        !safeSearch ||
        safeNama.includes(safeSearch) ||
        safeNomor.includes(safeSearch) ||
        safeSub.includes(safeSearch);
      const matchesCategory =
        categoryFilter === "all" || item.kategori === categoryFilter;
      const matchesSubCategory =
        subCategoryFilter === "all" || item.subKategori === subCategoryFilter;
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesCondition =
        conditionFilter === "all" || item.kondisi === conditionFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesSubCategory &&
        matchesStatus &&
        matchesCondition
      );
    });

    return result.sort((a, b) => {
      const timeA = new Date(a.updatedAt || 0).getTime() || 0;
      const timeB = new Date(b.updatedAt || 0).getTime() || 0;
      return sortBy === "newest" ? timeB - timeA : timeA - timeB;
    });
  }, [
    items,
    searchQuery,
    categoryFilter,
    subCategoryFilter,
    statusFilter,
    conditionFilter,
    sortBy,
  ]);

  const handleExport = useCallback(
    (selectedColumns?: string[], mode: ExportMode = "expanded") => {
      const result = exportToCSV(
        filteredItems,
        "Data_Inventaris_Sekre",
        selectedColumns,
        mode
      );
      if (result.ok) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    },
    [filteredItems]
  );

  return {
    items: filteredItems,
    allItems: items,
    isLoading: isLoading && items.length === 0,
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
    isAdmin,
    loginAsAdmin,
    logoutAdmin,
    addItem,
    updateItem,
    deleteItem,
    refreshItems,
    exportData: handleExport,
  };
};
