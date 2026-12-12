"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { apiFetch } from "@/lib/fetcher";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/label";

const HIGHLIGHTS = {
  admin: [
    "Manajemen Menu & Stok",
    "QR Code Meja Unik",
    "Laporan Real-Time",
  ],
  cashier: [
    "Antrean Live Auto-Update",
    "Notifikasi Suara Pesanan",
    "Konfirmasi QRIS & Tunai",
  ],
} as const;

export function LoginForm({ area }: { area: "admin" | "cashier" }) {
  const router = useRouter();
  const params = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError(null);
    try {
      const res = await apiFetch<{ redirectTo: string; user: { name: string; role: string } }>(
        "/api/auth/login",
        {
          method: "POST",
          json: values,
        },
      );
      setRedirecting(true);
      toast.success(`Selamat datang, ${res.user.name}!`);
      const next = params.get("next");
      const target =
        next && next.startsWith("/") && !next.startsWith("//") && next.startsWith(res.redirectTo)
          ? next
          : res.redirectTo;
      // Navigasi langsung 1 kali tanpa router.refresh() ganda yang menggandakan waktu tunggu server
      router.replace(target);
    } catch (e) {
      setRedirecting(false);
      setServerError(e instanceof Error ? e.message : "Login gagal");
    }
  };

  const isAdmin = area === "admin";

  return (
    <div className="relative grid min-h-dvh overflow-x-clip bg-[#FFF8F6] lg:landscape:grid-cols-[0.95fr_1.05fr] xl:grid-cols-[1.05fr_1fr]">
      {/* Panel Kiri: Desktop (xl/1280px+) & Tablet Landscape (lg/1024px+ posisi miring) */}
      <aside
        className="relative hidden flex-col justify-between overflow-hidden bg-[#B5121B] bg-cover bg-center p-8 text-white lg:landscape:flex xl:flex xl:p-12"
        style={{ backgroundImage: "url('/images/login-brand-bg.jpg')" }}
      >
        {/* Vignette lembut di sisi kiri agar kontras tipografi selalu tinggi */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#7A070D]/45 via-transparent to-black/10"
        />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link href="/" className="group inline-flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white font-display text-[13px] font-extrabold tracking-tight text-[#C91F28] shadow-[0_6px_18px_rgba(80,5,10,0.28)] transition-transform group-hover:scale-105 xl:size-11 xl:text-[13.5px]">
              KPN
            </span>
            <div className="leading-[1.12]">
              <p className="font-sans text-[11.5px] font-semibold tracking-wide text-white/85 xl:text-[12px]">
                Kedai Penuh Nikmat
              </p>
              <p className="mt-0.5 font-display text-[18px] font-extrabold tracking-[-0.02em] text-white xl:text-[20px]">
                GALAXY
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3.5 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-md transition hover:bg-white/22"
          >
            <ArrowLeft className="size-3.5" />
            <span>Halaman Depan</span>
          </Link>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 my-auto py-6 xl:py-10">
          <h1 className="max-w-lg font-display text-[30px] leading-[1.14] font-extrabold tracking-[-0.025em] text-white xl:text-[38px] xl:leading-[1.12] 2xl:text-[44px]">
            {isAdmin
              ? "Kelola menu, meja, dan laporan restoran dalam satu tempat."
              : "Terima dan proses pesanan dari setiap meja secara real-time."}
          </h1>

          <p className="mt-3 max-w-md font-sans text-[13.5px] leading-relaxed text-white/85 xl:mt-4 xl:text-sm">
            {isAdmin
              ? "Atur katalog hidangan, kode QR unik tiap meja, shift operasional, hingga pantauan pendapatan harian secara terpusat."
              : "Pantau pesanan masuk terverifikasi otomatis, konfirmasi pembayaran tunai, dan perbarui status hidangan lebih cepat."}
          </p>

          <div className="mt-5 flex flex-wrap gap-2 xl:mt-7">
            {HIGHLIGHTS[area].map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-3 py-1.5 text-[11.5px] font-semibold text-white/95 backdrop-blur-sm xl:px-3.5 xl:text-xs"
              >
                <CheckCircle2 className="size-3.5 text-[#FFD8D2]" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-white/75">
          <span>© {new Date().getFullYear()} Kedai Penuh Nikmat Galaxy</span>
        </div>
      </aside>

      {/* Panel Kanan (dan tampilan penuh Mobile, iPad Mini Portrait, iPad Pro Portrait) */}
      <div className="relative flex flex-col items-center justify-center px-4 py-6 sm:px-6 sm:py-10 md:px-8 lg:landscape:py-6 xl:px-10">
        {/* Pita sutra peach lembut di kanan atas (serasi dengan Admin & Kasir) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 left-0 z-0 h-[160px] overflow-hidden sm:h-[210px] md:h-[240px]"
          style={{
            maskImage: "linear-gradient(to bottom, black 58%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 58%, transparent 100%)",
          }}
        >
          <div
            className="absolute top-0 right-0 h-full w-[380px] bg-right-top bg-no-repeat opacity-80 sm:w-[620px] sm:opacity-90 md:w-[760px]"
            style={{
              backgroundImage: "url('/images/cashier-header-bg.jpg')",
              backgroundSize: "100% auto",
            }}
          />
        </div>

        {/* Ombak Seigaiha halus di sudut kanan bawah */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 z-0 h-[72px] w-[170px] overflow-hidden opacity-80 sm:h-[96px] sm:w-[240px] md:h-[110px] md:w-[270px]"
        >
          <svg viewBox="0 0 220 84" fill="none" className="size-full">
            {[
              { cx: 210, cy: 36, r: 28 },
              { cx: 162, cy: 52, r: 28 },
              { cx: 196, cy: 62, r: 27 },
              { cx: 118, cy: 68, r: 26 },
              { cx: 158, cy: 76, r: 26 },
              { cx: 74, cy: 80, r: 24 },
              { cx: 212, cy: 84, r: 26 },
              { cx: 120, cy: 86, r: 25 },
            ].map((w, idx) => (
              <g key={idx} stroke="#E89A91" strokeLinecap="round">
                <circle cx={w.cx} cy={w.cy} r={w.r} fill="#FFF8F6" strokeWidth="1.5" />
                <circle cx={w.cx} cy={w.cy} r={w.r * 0.72} strokeWidth="1.35" />
                <circle cx={w.cx} cy={w.cy} r={w.r * 0.45} strokeWidth="1.25" />
              </g>
            ))}
          </svg>
        </div>

        <div className="relative z-10 w-full max-w-[420px] md:max-w-[540px] lg:max-w-[740px] lg:landscape:max-w-[430px] xl:max-w-[440px]">
          {/* Kontainer Kartu Terpadu di Mobile & Tablet Portrait (menyatu tanpa celah canggung) */}
          <div className="overflow-hidden rounded-[26px] border border-[#F3E4DE] bg-white/95 shadow-[0_20px_50px_-14px_rgba(140,35,30,0.14)] backdrop-blur-xs sm:rounded-[28px] lg:rounded-[32px] lg:landscape:rounded-[28px] xl:rounded-[28px]">
            {/* Header Brand Crimson Sutra khusus Mobile & Tablet Portrait (sembunyi saat Tablet Landscape lg+ & Desktop xl+) */}
            <div
              className="relative overflow-hidden bg-[#B5121B] bg-cover bg-center px-5 py-5 text-white sm:px-7 sm:py-6 md:px-9 md:py-7 lg:px-11 lg:py-10 lg:landscape:hidden xl:hidden"
              style={{ backgroundImage: "url('/images/login-brand-bg.jpg')" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#7A070D]/40 via-transparent to-black/10"
              />
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 lg:gap-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white font-display text-xs font-extrabold tracking-tight text-[#C91F28] shadow-sm md:size-11 md:text-[13px] lg:size-13 lg:text-[15px]">
                    KPN
                  </span>
                  <div className="leading-[1.12]">
                    <p className="font-sans text-[11px] font-semibold text-white/85 md:text-xs lg:text-[13px]">
                      Kedai Penuh Nikmat
                    </p>
                    <p className="mt-0.5 font-display text-[17px] font-extrabold tracking-[-0.02em] text-white md:text-[20px] lg:text-[23px]">
                      GALAXY
                    </p>
                  </div>
                </div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 md:px-3.5 md:text-xs lg:px-4 lg:py-2 lg:text-[13px]"
                >
                  <ArrowLeft className="size-3.5 lg:size-4" />
                  <span className="hidden sm:inline">Halaman Depan</span>
                  <span className="sm:hidden">Beranda</span>
                </Link>
              </div>
              <p className="relative z-10 mt-3.5 font-display text-[19px] leading-snug font-bold tracking-[-0.015em] text-white sm:text-[22px] md:mt-4 md:text-[25px] lg:mt-6 lg:max-w-xl lg:text-[32px] lg:leading-[1.15]">
                {isAdmin
                  ? "Kelola menu, meja, dan laporan restoran dalam satu tempat."
                  : "Terima dan proses pesanan dari setiap meja secara real-time."}
              </p>
              <p className="relative z-10 mt-3 hidden max-w-lg font-sans text-[15px] leading-relaxed text-white/85 lg:block">
                {isAdmin
                  ? "Atur katalog hidangan, kode QR unik tiap meja, shift operasional, hingga pantauan pendapatan harian secara terpusat."
                  : "Pantau pesanan masuk terverifikasi otomatis, konfirmasi pembayaran tunai, dan perbarui status hidangan lebih cepat."}
              </p>
              <div className="relative z-10 mt-5 hidden flex-wrap gap-2 lg:flex">
                {HIGHLIGHTS[area].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/14 px-3.5 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-sm"
                  >
                    <CheckCircle2 className="size-3.5 text-[#FFD8D2]" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Area Form Login */}
            <div className="p-5 sm:p-7 md:p-9 lg:px-11 lg:py-11 lg:landscape:p-7 xl:p-8">
              {/* Switcher Role Kasir / Admin */}
              <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-full border border-[#F3E4DE] bg-[#FFF8F6] p-1 sm:mb-6 lg:mb-8 lg:landscape:mb-5 xl:mb-6">
                <Link
                  href="/cashier/login"
                  className={cn(
                    "flex h-9.5 items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all md:h-11 md:text-sm lg:h-12 lg:text-[15px] lg:landscape:h-10 lg:landscape:text-xs xl:h-9.5 xl:text-xs",
                    !isAdmin
                      ? "bg-gradient-to-r from-[#DF222A] to-[#C2141C] text-white shadow-[0_4px_12px_rgba(201,31,40,0.28)]"
                      : "text-[#6E5C58] hover:text-[#C91F28]",
                  )}
                >
                  <ChefHat className="size-3.5 md:size-4 lg:landscape:size-3.5 xl:size-3.5" />
                  <span>Kasir</span>
                </Link>
                <Link
                  href="/admin/login"
                  className={cn(
                    "flex h-9.5 items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all md:h-11 md:text-sm lg:h-12 lg:text-[15px] lg:landscape:h-10 lg:landscape:text-xs xl:h-9.5 xl:text-xs",
                    isAdmin
                      ? "bg-gradient-to-r from-[#DF222A] to-[#C2141C] text-white shadow-[0_4px_12px_rgba(201,31,40,0.28)]"
                      : "text-[#6E5C58] hover:text-[#C91F28]",
                  )}
                >
                  <ShieldCheck className="size-3.5 md:size-4 lg:landscape:size-3.5 xl:size-3.5" />
                  <span>Admin</span>
                </Link>
              </div>

              {/* Judul Dua Warna Fraunces + Garis Aksen Crimson */}
              <div>
                <h2 className="font-display text-[22px] leading-tight font-extrabold tracking-[-0.02em] text-[#1F1818] sm:text-[26px] md:text-[29px] lg:text-[34px] lg:landscape:text-[24px] xl:text-[26px]">
                  Masuk{" "}
                  <span className="text-[#C91F28]">
                    {isAdmin ? "sebagai Admin" : "sebagai Kasir"}
                  </span>
                </h2>
                <p className="mt-1.5 font-sans text-[13px] leading-relaxed text-[#7A6A67] md:text-sm lg:mt-2 lg:text-base lg:landscape:mt-1.5 lg:landscape:text-[13px] xl:mt-1.5 xl:text-[13px]">
                  Gunakan akun resmi yang diberikan oleh pengelola restoran.
                </p>
                <div className="mt-3 h-[3px] w-9 rounded-full bg-[#C91F28] lg:mt-4 lg:w-11 lg:landscape:mt-3 lg:landscape:w-9 xl:mt-3 xl:w-9" />
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="mt-5 grid gap-4 sm:mt-6 md:gap-5 lg:mt-8 lg:gap-6 lg:landscape:mt-5 lg:landscape:gap-4 xl:mt-6 xl:gap-4"
                noValidate
              >
                {serverError && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-red-200 bg-[#FFF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#C91F28] md:text-sm lg:landscape:text-xs xl:text-xs"
                  >
                    {serverError}
                  </div>
                )}

                <Field label="Email" htmlFor="email" error={errors.email?.message}>
                  <div className="group relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-[#9B8A86] transition-colors group-focus-within:text-[#C91F28] lg:left-4 lg:size-5 lg:landscape:left-3.5 lg:landscape:size-[18px] xl:left-3.5 xl:size-[18px]" />
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="nama@kedaigalaxy.co.id"
                      aria-invalid={!!errors.email}
                      className="h-11 rounded-2xl border-[#EEDCD6] bg-[#FFFDFC] pl-11 text-sm text-[#252525] shadow-xs transition focus-visible:border-[#C91F28] focus-visible:bg-white md:h-[52px] md:text-[15px] lg:h-14 lg:pl-12 lg:text-base lg:landscape:h-11 lg:landscape:pl-11 lg:landscape:text-sm xl:h-12 xl:pl-11 xl:text-sm [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#FFFDFC]"
                      {...register("email")}
                    />
                  </div>
                </Field>

                <Field label="Password" htmlFor="password" error={errors.password?.message}>
                  <div className="group relative">
                    <LockKeyhole className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-[#9B8A86] transition-colors group-focus-within:text-[#C91F28] lg:left-4 lg:size-5 lg:landscape:left-3.5 lg:landscape:size-[18px] xl:left-3.5 xl:size-[18px]" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      aria-invalid={!!errors.password}
                      className="h-11 rounded-2xl border-[#EEDCD6] bg-[#FFFDFC] pr-11 pl-11 text-sm text-[#252525] shadow-xs transition focus-visible:border-[#C91F28] focus-visible:bg-white md:h-[52px] md:text-[15px] lg:h-14 lg:pr-12 lg:pl-12 lg:text-base lg:landscape:h-11 lg:landscape:pr-11 lg:landscape:pl-11 lg:landscape:text-sm xl:h-12 xl:pr-11 xl:pl-11 xl:text-sm [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#FFFDFC]"
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute top-1/2 right-2.5 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-[#8A7671] transition hover:bg-[#FFF0EC] hover:text-[#C91F28] lg:right-3 lg:size-10 lg:landscape:right-2.5 lg:landscape:size-9 xl:right-2.5 xl:size-9"
                      aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                    >
                      {showPassword ? (
                        <EyeOff className="size-4 lg:size-5 lg:landscape:size-4 xl:size-4" />
                      ) : (
                        <Eye className="size-4 lg:size-5 lg:landscape:size-4 xl:size-4" />
                      )}
                    </button>
                  </div>
                </Field>

                <Button
                  type="submit"
                  size="lg"
                  className="mt-1 h-12 w-full rounded-full bg-gradient-to-r from-[#E0242C] to-[#C2141C] text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(201,31,40,0.45)] transition hover:brightness-105 md:h-[52px] md:text-[15px] lg:mt-2 lg:h-14 lg:text-base lg:landscape:mt-1 lg:landscape:h-11 lg:landscape:text-sm xl:mt-1 xl:h-12 xl:text-sm"
                  loading={isSubmitting || redirecting}
                >
                  <span>{redirecting ? "Membuka halaman..." : "Masuk"}</span>
                  {!isSubmitting && !redirecting && (
                    <ArrowRight className="size-4 lg:size-5 lg:landscape:size-4 xl:size-4" />
                  )}
                </Button>
              </form>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-[#8A7671] lg:mt-6 lg:text-sm lg:landscape:hidden xl:hidden">
            © {new Date().getFullYear()} Kedai Penuh Nikmat Galaxy
          </p>
        </div>
      </div>
    </div>
  );
}
