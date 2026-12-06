import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useInventory } from "@/hooks/useInventory";
import FloatingBackground from "@/components/inventory/FloatingBackground";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Package,
  ShieldCheck,
} from "lucide-react";

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin, loginAsAdmin } = useInventory();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isAdmin) {
      navigate("/", { replace: true, state: { defaultTab: "inventory" } });
    }
  }, [isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMsg("");
    try {
      const result = await loginAsAdmin(password);
      if (result.ok) {
        navigate("/", { replace: true, state: { defaultTab: "inventory" } });
      } else {
        setErrorMsg(result.error || "Password admin salah. Silakan coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 bg-background">
      <FloatingBackground />

      <div className="w-full max-w-md relative z-10 card-kawaii p-7 sm:p-8 border-4 border-white/80 bg-card/95 backdrop-blur-xl shadow-float animate-in zoom-in-95 duration-200">
        <div className="text-center space-y-2 mb-6">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-kawaii-ocean rounded-2xl flex items-center justify-center shadow-kawaii text-white mb-3">
            <Lock className="w-8 h-8" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-primary/15 text-primary">
            <ShieldCheck size={13} /> Akses Pengelola Inventaris
          </span>
          <h1 className="text-2xl font-bold text-foreground pt-1">
            Admin Inventaris Sekre
          </h1>
          <p className="text-sm text-muted-foreground">
            Masukkan password admin untuk mengaktifkan mode tambah, edit, dan
            hapus barang.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Password Admin..."
                value={password}
                disabled={isSubmitting}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                className="rounded-2xl border-2 border-primary/25 focus-visible:ring-primary h-12 pr-11 text-center text-base bg-white"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary p-1"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errorMsg && (
              <p className="text-xs text-destructive text-center font-semibold">
                {errorMsg}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={!password || isSubmitting}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-primary to-kawaii-skyblue hover:opacity-95 transition-all font-bold text-base shadow-cute text-white"
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 size={18} className="animate-spin" />
                Memverifikasi...
              </span>
            ) : (
              "Buka Kunci Admin ✨"
            )}
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline"
          >
            <ArrowLeft size={14} /> Kembali ke Inventaris Publik
          </Link>
          <span className="inline-flex items-center gap-1">
            <Package size={13} /> E-MAILKOMP 2026
          </span>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
