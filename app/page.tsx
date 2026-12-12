import Link from "next/link";
import {
  ArrowRight,
  ChefHat,
  Clock,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
  Store,
} from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { formatOperatingHoursSummary, getOpenState, getSettings } from "@/lib/settings";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

const ORDER_STEPS = [
  {
    step: "1",
    title: "Scan QR Code di Meja",
    desc: "Buka kamera smartphone Anda lalu arahkan ke kode QR meja.",
  },
  {
    step: "2",
    title: "Pilih Makanan & Minuman",
    desc: "Atur level pedas, varian, topping, dan catatan pesanan.",
  },
  {
    step: "3",
    title: "Bayar via QRIS / Kasir",
    desc: "Pembayaran terverifikasi otomatis masuk ke antrean dapur.",
  },
  {
    step: "4",
    title: "Pantau Status Pesanan",
    desc: "Tunggu santai di meja hingga hidangan siap disajikan.",
  },
] as const;

export default async function HomePage() {
  const settings = await getSettings();
  const openState = getOpenState(settings);
  const hoursSummary = formatOperatingHoursSummary(
    settings.operatingShifts,
    settings.openTime,
    settings.closeTime,
  );
  const isDev = process.env.NODE_ENV !== "production";

  const demoTables = isDev
    ? await prisma.restaurantTable.findMany({
        where: { isActive: true, deletedAt: null },
        orderBy: { number: "asc" },
        take: 10,
        select: { id: true, number: true, name: true, location: true, capacity: true, token: true },
      })
    : [];

  // Pisahkan kata terakhir nama restoran agar tampil dua warna serasi dengan seluruh panel
  const nameWords = settings.restaurantName.trim().split(/\s+/);
  const leadName = nameWords.length > 1 ? nameWords.slice(0, -1).join(" ") : settings.restaurantName;
  const accentName = nameWords.length > 1 ? nameWords[nameWords.length - 1] : "";

  const cleanTagline = (
    settings.tagline ||
    "Duduk santai di meja Anda, pindai kode QR yang tersedia, pilih hidangan favorit, dan bayar praktis tanpa perlu antre di kasir."
  ).replace(/\s*—\s*/g, ", ");

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[#FFF8F6]">
      {/* Lapisan latar pita sutra peach lembut di kanan atas (serasi dengan Kasir & Login) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 z-0 h-[180px] overflow-hidden sm:h-[230px] lg:h-[270px]"
        style={{
          maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
        }}
      >
        <div
          className="absolute top-0 right-0 h-full w-[440px] bg-right-top bg-no-repeat opacity-85 sm:w-[740px] sm:opacity-95 lg:w-[1100px]"
          style={{
            backgroundImage: "url('/images/cashier-header-bg.jpg')",
            backgroundSize: "100% auto",
          }}
        />
      </div>

      {/* Header Frosted Brand KPN Galaxy + Pintasan Petugas */}
      <header className="sticky top-0 z-30 border-b border-[#F3E2DC]/80 bg-[#FFF9F7]/75 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[74px] sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            {settings.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logoUrl}
                alt={`Logo ${settings.restaurantName}`}
                className="size-9 shrink-0 rounded-full object-cover shadow-[0_3px_10px_rgba(201,31,40,0.2)] sm:size-10"
              />
            ) : (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#DF2028] to-[#BE131B] font-display text-[12px] font-extrabold tracking-tight text-white shadow-[0_3px_10px_rgba(201,31,40,0.24)] sm:size-10 sm:text-[13px]">
                KPN
              </span>
            )}
            <div className="min-w-0 leading-[1.1]">
              <p className="truncate font-sans text-[11px] font-bold tracking-tight text-[#252525] sm:text-xs">
                {leadName}
              </p>
              {accentName && (
                <p className="mt-0.5 truncate font-display text-[15px] font-extrabold tracking-[-0.02em] text-[#C91F28] sm:text-[18px]">
                  {accentName.toUpperCase()}
                </p>
              )}
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold sm:inline-flex ${
                openState.open
                  ? "border-[#CBEFD8] bg-[#EAF9EF] text-[#1B8A4E]"
                  : "border-red-200 bg-[#FFF2F2] text-[#C91F28]"
              }`}
            >
              <span
                className={`size-2 rounded-full ${openState.open ? "bg-[#22B567]" : "bg-[#C91F28]"}`}
              />
              <span>{openState.open ? "Sedang Buka" : "Sedang Tutup"}</span>
            </span>

            <Button
              variant="outline"
              size="sm"
              asChild
              className="h-9.5 rounded-full border-[#EFE0DA] bg-white px-4 text-xs font-bold text-[#252525] shadow-[0_3px_10px_rgba(120,40,30,0.06)] hover:border-[#C91F28] hover:text-[#C91F28]"
            >
              <Link href="/cashier">Kasir</Link>
            </Button>
            <Button
              size="sm"
              asChild
              className="h-9.5 rounded-full bg-gradient-to-r from-[#DF222A] to-[#C2141C] px-4 text-xs font-bold text-white shadow-[0_4px_14px_rgba(201,31,40,0.28)] hover:brightness-105"
            >
              <Link href="/admin">Admin</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {/* Hero Card Terpadu: Informasi Resto + Panel Sutra Crimson Cara Memesan */}
        <section className="overflow-hidden rounded-[26px] border border-[#F3E4DE] bg-white/95 shadow-[0_18px_46px_-14px_rgba(140,35,30,0.12)] sm:rounded-[30px]">
          <div className="grid lg:grid-cols-[1.2fr_1fr]">
            {/* Kiri: Identitas & Informasi Operasional */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F6D6D0] bg-[#FFF1EE] px-3.5 py-1 text-xs font-bold text-[#C91F28]">
                    <QrCode className="size-3.5" />
                    <span>Pemesanan Mandiri via QR Meja</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold sm:hidden ${
                      openState.open
                        ? "border-[#CBEFD8] bg-[#EAF9EF] text-[#1B8A4E]"
                        : "border-red-200 bg-[#FFF2F2] text-[#C91F28]"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${openState.open ? "bg-[#22B567]" : "bg-[#C91F28]"}`}
                    />
                    <span>{openState.open ? "Buka" : "Tutup"}</span>
                  </span>
                </div>

                <h1 className="mt-4 font-display text-[30px] leading-[1.12] font-extrabold tracking-[-0.025em] text-[#1F1818] sm:text-[38px] lg:text-[42px]">
                  {leadName}
                  {accentName && (
                    <>
                      {" "}
                      <span className="text-[#C91F28]">{accentName}</span>
                    </>
                  )}
                </h1>

                <div className="mt-3.5 h-[3px] w-11 rounded-full bg-[#C91F28]" />

                <p className="mt-4 max-w-xl font-sans text-[14.5px] leading-relaxed text-[#5E4E4B] sm:text-[15.5px]">
                  {cleanTagline}
                </p>
              </div>

              {/* Kartu Info Alamat, Jam Operasional, & Telepon */}
              <div className="mt-6 grid gap-3 rounded-2xl border border-[#F4E6E1] bg-[#FFFBF9] p-4 font-sans text-[13.5px] text-[#4A3B39] sm:mt-8 sm:p-5">
                {settings.address && (
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[#FDECE9] text-[#C91F28]">
                      <MapPin className="size-3.5" />
                    </span>
                    <span className="leading-relaxed">{settings.address}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
                  <div className="flex items-center gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#FDECE9] text-[#C91F28]">
                      <Clock className="size-3.5" />
                    </span>
                    <span className="font-medium">Jam buka {hoursSummary}</span>
                  </div>

                  {settings.phone && (
                    <div className="flex items-center gap-3">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#FDECE9] text-[#C91F28]">
                        <Phone className="size-3.5" />
                      </span>
                      <span className="tabular-nums font-medium">{settings.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Kanan: Panel Sutra Crimson Cara Memesan di Meja */}
            <div
              className="relative overflow-hidden bg-[#B5121B] bg-cover bg-center p-6 text-white sm:p-8 lg:p-9"
              style={{ backgroundImage: "url('/images/login-brand-bg.jpg')" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#7A070D]/45 via-transparent to-black/10"
              />
              <div className="relative z-10">
                <h2 className="font-display text-[21px] font-extrabold tracking-[-0.02em] text-white sm:text-[23px]">
                  Cara Memesan di Meja
                </h2>
                <p className="mt-1 font-sans text-xs text-white/80">
                  4 langkah praktis tanpa perlu mengunduh aplikasi tambahan.
                </p>

                <ol className="mt-5 grid gap-3">
                  {ORDER_STEPS.map((item) => (
                    <li
                      key={item.step}
                      className="flex items-start gap-3 rounded-2xl border border-white/18 bg-white/12 p-3.5 backdrop-blur-sm"
                    >
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white font-sans text-xs font-extrabold text-[#C91F28] shadow-xs">
                        {item.step}
                      </span>
                      <div className="min-w-0">
                        <p className="font-sans text-[13.5px] font-bold text-white">{item.title}</p>
                        <p className="mt-0.5 font-sans text-xs leading-relaxed text-white/85">
                          {item.desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Simulasi Scan QR Meja (hanya tampil di mode development untuk pengujian per meja) */}
        {isDev && demoTables.length > 0 && (
          <section className="mt-9 sm:mt-11">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-[22px] leading-tight font-extrabold tracking-[-0.02em] text-[#1F1818] sm:text-[26px]">
                  Pintasan Simulasi <span className="text-[#C91F28]">Scan QR Meja</span>
                </h2>
                <p className="mt-1 font-sans text-xs leading-relaxed text-[#6E5C58] sm:text-[13.5px]">
                  Hanya tampil pada lingkungan development untuk menguji alur pemesanan pelanggan
                  per meja.
                </p>
                <div className="mt-2.5 h-[3px] w-9 rounded-full bg-[#C91F28]" />
              </div>
              <Badge variant="warning" className="rounded-full px-3 py-1 text-xs font-bold">
                Mode Development
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
              {demoTables.map((t) => (
                <Link
                  key={t.id}
                  href={`/order/${t.token}`}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-[20px] border border-[#F3E4DE] bg-white/95 p-4 shadow-[0_6px_20px_rgba(140,45,35,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C91F28] hover:shadow-[0_12px_28px_-6px_rgba(201,31,40,0.16)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-[#FDECE9] to-[#FAD3CD] font-sans text-sm font-extrabold text-[#C91F28] transition-all group-hover:from-[#DF222A] group-hover:to-[#C2141C] group-hover:text-white">
                        {t.number}
                      </span>
                      <span className="flex size-8 items-center justify-center rounded-full bg-[#FFF8F6] text-[#8A7671] transition group-hover:bg-[#FFF0EC] group-hover:text-[#C91F28]">
                        <QrCode className="size-4" />
                      </span>
                    </div>
                    <p className="mt-3.5 font-sans text-[15px] font-extrabold text-[#252525] transition group-hover:text-[#C91F28]">
                      {t.name}
                    </p>
                    <p className="mt-0.5 font-sans text-xs text-[#7D6A66]">
                      {t.capacity} kursi{t.location ? ` · ${t.location}` : ""}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-1 text-[11.5px] font-bold text-[#C91F28] opacity-80 transition group-hover:translate-x-0.5 group-hover:opacity-100">
                    <span>Buka Menu</span>
                    <ArrowRight className="size-3" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Portal Petugas */}
        <section className="mt-8 grid gap-4 sm:mt-10 md:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#F3E4DE] bg-white/95 p-5 shadow-[0_10px_28px_rgba(140,45,35,0.06)] transition hover:border-[#E8BDB5] sm:flex-row sm:items-center sm:p-6">
            <div className="flex items-start gap-3.5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FDECE9] to-[#FAD3CD] text-[#C91F28]">
                <ChefHat className="size-6" />
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-[18px] font-bold tracking-[-0.015em] text-[#1F1818]">
                  Dashboard Kasir
                </h3>
                <p className="mt-1 font-sans text-xs leading-relaxed text-[#7A6A67] sm:text-[13px]">
                  Pantau pesanan masuk secara real-time, konfirmasi pembayaran tunai, dan perbarui
                  status dapur.
                </p>
              </div>
            </div>
            <Button
              size="sm"
              asChild
              className="h-10 shrink-0 rounded-full bg-gradient-to-r from-[#DF222A] to-[#C2141C] px-5 text-xs font-bold text-white shadow-[0_6px_16px_-2px_rgba(201,31,40,0.34)] hover:brightness-105"
            >
              <Link href="/cashier">
                <span>Buka Kasir</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#F3E4DE] bg-white/95 p-5 shadow-[0_10px_28px_rgba(140,45,35,0.06)] transition hover:border-[#E8BDB5] sm:flex-row sm:items-center sm:p-6">
            <div className="flex items-start gap-3.5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FEF0DA] to-[#FBD9AC] text-[#EB8824]">
                <ShieldCheck className="size-6" />
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-[18px] font-bold tracking-[-0.015em] text-[#1F1818]">
                  Admin Dashboard
                </h3>
                <p className="mt-1 font-sans text-xs leading-relaxed text-[#7A6A67] sm:text-[13px]">
                  Kelola menu, kategori, QR meja, pengguna, pengaturan pajak, dan laporan penjualan
                  restoran.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="h-10 shrink-0 rounded-full border-[#F0D5CF] bg-[#FFF8F6] px-5 text-xs font-bold text-[#C91F28] hover:border-[#C91F28] hover:bg-[#C91F28] hover:text-white"
            >
              <Link href="/admin">
                <span>Buka Admin</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      {/* Footer Crimson Sutra Menempel Rapi di Dasar Halaman */}
      <footer
        className="relative mt-auto overflow-hidden bg-[#B5121B] bg-cover bg-center py-7 text-[#FFF6F6]"
        style={{ backgroundImage: "url('/images/login-brand-bg.jpg')" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#8F0A11]/55"
        />
        <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-xs">
              <Store className="size-4" />
            </span>
            <span className="font-display text-base font-bold tracking-[-0.01em] text-white">
              {settings.restaurantName}
            </span>
          </div>
          <div className="font-sans text-xs leading-relaxed text-[#FFF6F6]/90">
            {settings.address ? `${settings.address} · ` : ""}
            Buka {hoursSummary}
          </div>
        </div>
      </footer>
    </div>
  );
}
