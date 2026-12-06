import React from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Category,
  CATEGORIES,
  CONDITIONS,
  Condition,
  STATUSES,
  Status,
} from "@/types/inventory";
import { Search, Filter, SortAsc, X, RotateCcw } from "lucide-react";

interface SearchFilterProps {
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
  availableSubCategories: string[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

const SearchFilter: React.FC<SearchFilterProps> = ({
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
  availableSubCategories,
  hasActiveFilters,
  onResetFilters,
}) => {
  return (
    <div className="card-kawaii p-4 space-y-3.5">
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama, sub kategori, atau nomor barang..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-9 rounded-xl border-2 focus:border-primary bg-muted/30 h-11"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 shrink-0">
          <SortAsc className="w-4 h-4 text-muted-foreground" />
          <Select
            value={sortBy}
            onValueChange={(val) => onSortChange(val as "newest" | "oldest")}
          >
            <SelectTrigger className="w-full md:w-44 rounded-xl border-2 bg-card h-11">
              <SelectValue placeholder="Urutkan" />
            </SelectTrigger>
            <SelectContent className="rounded-xl bg-card border-2 border-border z-[100]">
              <SelectItem value="newest">Terbaru diupdate</SelectItem>
              <SelectItem value="oldest">Terlama diupdate</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5 items-center pt-2.5 border-t border-dashed border-muted">
        <Filter className="w-4 h-4 text-muted-foreground mr-0.5 shrink-0" />

        {/* Filter Kategori */}
        <Select
          value={categoryFilter}
          onValueChange={(val) => onCategoryChange(val as Category | "all")}
        >
          <SelectTrigger className="w-[150px] sm:w-40 rounded-xl border-2 bg-card h-9 text-xs font-semibold">
            <SelectValue placeholder="Kategori" />
          </SelectTrigger>
          <SelectContent className="rounded-xl bg-card border-2 border-border">
            <SelectItem value="all">Semua Kategori</SelectItem>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Filter Sub-Kategori */}
        <Select value={subCategoryFilter} onValueChange={onSubCategoryChange}>
          <SelectTrigger className="w-[135px] sm:w-36 rounded-xl border-2 bg-card h-9 text-xs font-semibold">
            <SelectValue placeholder="Sub Kategori" />
          </SelectTrigger>
          <SelectContent className="rounded-xl bg-card border-2 border-border">
            <SelectItem value="all">Semua Sub</SelectItem>
            {availableSubCategories.map((sub) => (
              <SelectItem key={sub} value={sub}>
                {sub}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Filter Status */}
        <Select
          value={statusFilter}
          onValueChange={(val) => onStatusChange(val as Status | "all")}
        >
          <SelectTrigger className="w-[125px] sm:w-32 rounded-xl border-2 bg-card h-9 text-xs font-semibold">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="rounded-xl bg-card border-2 border-border">
            <SelectItem value="all">Semua Status</SelectItem>
            {STATUSES.map((st) => (
              <SelectItem key={st} value={st}>
                {st}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Filter Kondisi */}
        <Select
          value={conditionFilter}
          onValueChange={(val) => onConditionChange(val as Condition | "all")}
        >
          <SelectTrigger className="w-[135px] sm:w-36 rounded-xl border-2 bg-card h-9 text-xs font-semibold">
            <SelectValue placeholder="Kondisi" />
          </SelectTrigger>
          <SelectContent className="rounded-xl bg-card border-2 border-border">
            <SelectItem value="all">Semua Kondisi</SelectItem>
            {CONDITIONS.map((cond) => (
              <SelectItem key={cond} value={cond}>
                {cond}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-accent/10 hover:bg-accent/20 text-accent text-xs font-bold transition-colors ml-auto"
          >
            <RotateCcw size={12} /> Reset Filter
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchFilter;
