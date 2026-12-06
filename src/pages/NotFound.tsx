import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Package } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.warn("[404] Route tidak ditemukan:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="card-kawaii max-w-md w-full p-8 text-center space-y-5">
        <div className="w-16 h-16 bg-gradient-to-br from-primary to-kawaii-ocean rounded-2xl flex items-center justify-center mx-auto shadow-kawaii text-white">
          <Package size={32} />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-accent mb-1">
            Error 404
          </p>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-sm text-muted-foreground">
            Halaman{" "}
            <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">
              {location.pathname}
            </code>{" "}
            tidak tersedia di Sistem Inventaris E-MAILKOMP.
          </p>
        </div>
        <Link
          to="/"
          className="btn-kawaii inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-kawaii-skyblue text-white font-bold"
        >
          <ArrowLeft size={16} />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
