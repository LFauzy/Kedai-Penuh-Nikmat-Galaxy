"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { History, Inbox, LayoutDashboard, LogOut, Sun } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/fetcher";
import type { Role } from "@/types";
import { Button } from "@/components/ui/button";
import { RestaurantOpenToggle } from "@/components/shared/restaurant-open-toggle";

function CashierBrand({ logoUrl }: { logoUrl?: string | null }) {
  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl}
          alt="Logo Kedai Penuh Nikmat Galaxy"
          className="size-8.5 shrink-0 rounded-full object-cover shadow-[0_3px_10px_rgba(201,31,40,0.2)] sm:size-11"
        />
      ) : (
        <span className="flex size-8.5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#DF2028] to-[#BE131B] font-display text-[11px] font-extrabold tracking-tight text-white shadow-[0_3px_10px_rgba(201,31,40,0.24)] sm:size-11 sm:text-[14px]">
          KPN
        </span>
      )}
      <div className="min-w-0 leading-[1.1]">
        <p className="truncate font-sans text-[10.5px] font-bold tracking-tight text-[#252525] sm:text-[13px]">
          Kedai Penuh Nikmat
        </p>
        <p className="mt-0.5 truncate font-display text-[14.5px] font-extrabold tracking-[-0.02em] text-[#C91F28] sm:text-[19px]">
          GALAXY
        </p>
      </div>
    </div>
  );
}

export function CashierShell({
  user,
  logoUrl,
  initialIsOpen,
  children,
}: {
  user: { name: string; email: string; role: Role };
  logoUrl?: string | null;
  initialIsOpen: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      toast.success("Berhasil keluar sesi kasir.");
      router.replace("/cashier/login");
    } catch {
      toast.error("Gagal keluar sesi.");
      setLoggingOut(false);
    }
  };

  const nav = [
    { href: "/cashier", label: "Pesanan Masuk", icon: Inbox, active: pathname === "/cashier" },
    {
      href: "/cashier/history",
      label: "Riwayat Transaksi",
      icon: History,
      active: pathname.startsWith("/cashier/history"),
    },
  ];

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[#FFF8F6]">
      {/* Lapisan latar pita sutra lembut kanan atas (proporsional di HP, iPad, & Desktop) */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none absolute top-0 right-0 left-0 z-0 h-[150px] overflow-hidden sm:h-[190px] lg:h-[225px]"
        style={{
          maskImage: "linear-gradient(to bottom, black 62%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 62%, transparent 100%)",
        }}
      >
        <div
          className="absolute top-0 right-0 h-full w-[460px] bg-right-top bg-no-repeat opacity-85 sm:w-[760px] sm:opacity-95 lg:w-[1100px] xl:w-[1360px]"
          style={{
            backgroundImage: "url('/images/cashier-header-bg.jpg')",
            backgroundSize: "100% auto",
          }}
        />
      </div>

      {/* Lapisan latar gelombang pita sutra crimson di sudut kanan bawah halaman */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed right-0 bottom-0 z-0 h-[210px] w-[360px] overflow-hidden sm:h-[300px] sm:w-[540px] lg:h-[380px] lg:w-[740px] xl:h-[440px] xl:w-[880px]"
        style={{
          maskImage:
            "radial-gradient(ellipse 92% 88% at 100% 100%, black 52%, rgba(0,0,0,0.65) 74%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 92% 88% at 100% 100%, black 52%, rgba(0,0,0,0.65) 74%, transparent 100%)",
        }}
      >
        <div
          className="size-full bg-right-bottom bg-no-repeat opacity-95 mix-blend-multiply"
          style={{
            backgroundImage: "url('/images/cashier-wave-bg.jpg')",
            backgroundSize: "155% auto",
            backgroundPosition: "100% 100%",
          }}
        />
      </div>

      {/* Header Kasir Frosted + Brand KPN Galaxy + Pill Navigasi + Status Resto & Shift */}
      <header className="no-print sticky top-0 z-30 border-b border-[#F3E2DC]/75 bg-[#FFF9F7]/65 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-[1400px] items-center justify-between gap-2 px-3 sm:h-[78px] sm:gap-3 sm:px-6 lg:px-8">
          {/* Kiri: Brand + Pemisah + Navigasi Pill (inline mulai xl/1280px agar iPad Mini & iPad Pro Portrait 1024px tidak pernah tabrakan) */}
          <div className="flex min-w-0 items-center gap-3 sm:shrink-0 sm:gap-4">
            <Link href="/cashier" className="min-w-0 shrink">
              <CashierBrand logoUrl={logoUrl} />
            </Link>

            <span aria-hidden="true" className="hidden h-8 w-[1.5px] shrink-0 bg-[#EAD4CE] xl:block" />

            <nav className="hidden items-center gap-1.5 xl:flex">
              {nav.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[13.5px] whitespace-nowrap transition-all",
                      item.active
                        ? "bg-gradient-to-r from-[#DF222A] to-[#C2141C] font-bold text-white shadow-[0_6px_16px_-2px_rgba(201,31,40,0.34)]"
                        : "font-semibold text-[#2E2424] hover:bg-[#FCEEEB]/90 hover:text-[#C91F28]",
                    )}
                  >
                    <Icon className="size-4 shrink-0" strokeWidth={2} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Kanan: Resto Buka + Badge Kasir + Panel Admin (opsional) + Keluar */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <RestaurantOpenToggle
              initialIsOpen={initialIsOpen}
              endpoint="/api/cashier/restaurant-status"
            />

            <div className="hidden h-11 items-center gap-1.5 rounded-full border border-[#F5DDD0] bg-[#FDF1E8]/95 px-3.5 text-[13px] font-bold text-[#9A5A2B] shadow-[0_2px_10px_rgba(140,60,30,0.06)] md:inline-flex">
              <Sun className="size-4 shrink-0 text-[#E88B2D]" />
              <span className="max-w-[130px] truncate">{user.name}</span>
            </div>

            {user.role === "ADMIN" && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="hidden h-11 rounded-full border-[#EFE0DA] bg-white px-3.5 text-[13px] font-bold text-[#252525] shadow-[0_3px_10px_rgba(120,40,30,0.07)] hover:border-[#C91F28] hover:text-[#C91F28] xl:inline-flex"
              >
                <Link href="/admin">
                  <LayoutDashboard className="size-4" />
                  <span>Admin</span>
                </Link>
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              loading={loggingOut}
              aria-label="Keluar sesi kasir"
              className="size-9 rounded-full border-[#EFE0DA] bg-white p-0 text-xs font-bold text-[#252525] shadow-[0_3px_10px_rgba(120,40,30,0.07)] hover:border-[#C91F28] hover:text-[#C91F28] sm:h-11 sm:w-auto sm:px-3.5 sm:text-[13px]"
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Keluar</span>
            </Button>
          </div>
        </div>

        {/* Mobile, iPad Mini, & iPad Pro Portrait Nav Pills (< 1280px) — pas penuh tanpa terpotong di Mobile */}
        <div className="flex items-center gap-1.5 border-t border-[#F3E2DC]/75 bg-white/80 px-3 py-2 sm:gap-2.5 sm:px-6 sm:py-2.5 lg:px-8 xl:hidden">
          {nav.map((item) => {
            const Icon = item.icon;
            const mobileLabel = item.href === "/cashier/history" ? "Riwayat" : item.label;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex h-9.5 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-bold whitespace-nowrap transition sm:h-11 sm:flex-initial sm:gap-2 sm:px-6 sm:text-sm",
                  item.active
                    ? "bg-gradient-to-r from-[#DF222A] to-[#C2141C] text-white shadow-[0_4px_12px_rgba(201,31,40,0.28)]"
                    : "bg-[#FAF1EE] text-[#4A3B39] hover:text-[#C91F28]",
                )}
              >
                <Icon className="size-3.5 shrink-0 sm:size-4" />
                <span className="sm:hidden">{mobileLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex h-9.5 shrink-0 items-center gap-1.5 rounded-full border border-[#EFE0DA] bg-white px-3 text-xs font-bold whitespace-nowrap text-[#252525] hover:border-[#C91F28] hover:text-[#C91F28] sm:ml-auto sm:h-11 sm:px-4 sm:text-[13.5px]"
            >
              <LayoutDashboard className="size-3.5 text-[#C91F28] sm:size-4" />
              <span className="sm:hidden">Admin</span>
              <span className="hidden sm:inline">Panel Admin</span>
            </Link>
          )}
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-3.5 pt-4 pb-5 sm:px-6 sm:pt-6 sm:pb-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}
