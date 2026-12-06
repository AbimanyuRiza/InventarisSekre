import React from "react";
import { Package, ShieldCheck } from "lucide-react";
import {
  StarDecor,
  HeartDecor,
  RibbonDecor,
} from "@/components/icons/KawaiiIcons";

interface HeaderProps {
  totalItems: number;
  isAdmin?: boolean;
}

const Header: React.FC<HeaderProps> = ({ totalItems, isAdmin = false }) => {
  return (
    <header className="relative z-10 pt-5 pb-4 px-4">
      {/* Decorative elements */}
      <div className="hidden sm:block absolute top-4 right-4 animate-float" aria-hidden="true">
        <StarDecor size={22} />
      </div>
      <div className="hidden sm:block absolute top-12 right-20 animate-wiggle" aria-hidden="true">
        <HeartDecor size={16} />
      </div>
      <div className="hidden sm:block absolute top-8 left-6 animate-float-slow" aria-hidden="true">
        <RibbonDecor size={26} />
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Logo & Title */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-primary to-kawaii-ocean rounded-2xl flex items-center justify-center shadow-kawaii animate-bounce-gentle shrink-0">
              <Package className="w-6 h-6 sm:w-7 sm:h-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary via-accent to-kawaii-rose bg-clip-text text-transparent">
                Inventaris E-Mailkomp
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Sistem Pengelolaan &amp; Peminjaman Aset Sekre
              </p>
            </div>
          </div>

          {/* Right section */}
          <div className="flex items-center gap-2.5">
            {isAdmin && (
              <div className="inline-flex items-center gap-1.5 bg-accent/15 border border-accent/30 text-accent rounded-full px-3 py-1.5 text-xs font-bold">
                <ShieldCheck size={14} />
                <span>Admin Aktif</span>
              </div>
            )}

            <div className="flex items-center gap-2.5 bg-card rounded-2xl px-3.5 py-2 shadow-cute border-2 border-border/50">
              <div className="w-8 h-8 bg-secondary rounded-xl flex items-center justify-center shrink-0">
                <Package className="w-4 h-4 text-secondary-foreground" />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground leading-none">
                  Jenis Aset
                </p>
                <p className="text-base sm:text-lg font-bold text-foreground leading-tight">
                  {totalItems}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
