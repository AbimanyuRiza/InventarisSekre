import React from "react";
import { Plus } from "lucide-react";

interface FloatingActionButtonProps {
  onClick: () => void;
}

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Tambah barang inventaris"
      title="Tambah Barang Baru"
      className="fixed bottom-24 sm:bottom-28 right-5 sm:right-6 z-50 w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-accent to-kawaii-rose rounded-2xl shadow-float flex items-center justify-center hover:scale-110 transition-all duration-300 group"
      style={{
        animation: "pulse-glow 3s ease-in-out infinite",
      }}
    >
      <Plus className="w-7 h-7 sm:w-8 sm:h-8 text-accent-foreground group-hover:rotate-90 transition-transform duration-300" />
      <div
        className="absolute inset-0 rounded-2xl border-4 border-accent-foreground/20 animate-ping pointer-events-none"
        style={{ animationDuration: "2.2s" }}
        aria-hidden="true"
      />
    </button>
  );
};

export default FloatingActionButton;
