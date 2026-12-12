"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Banknote,
  Bell,
  BellOff,
  CheckCircle2,
  Clock,
  Eye,
  MessageSquareText,
  Search,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiFetch } from "@/lib/fetcher";
import { cn, formatRupiah, formatTime, timeAgo } from "@/lib/utils";
import { NEXT_ACTION, ORDER_STATUS_META, type OrderStatusValue } from "@/lib/orders/status";
import type { OrderDTO } from "@/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import {
  ErrorState,
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/shared/common";
import { OrderDetailDialog } from "@/components/shared/order-detail-dialog";

interface ActiveCashierResponse {
  queue: OrderDTO[];
  pendingCash: OrderDTO[];
  counts: {
    all: number;
    paid: number;
    waiting: number;
    processing: number;
    ready: number;
    cashPending: number;
    completedToday: number;
  };
  serverTime: string;
}

type TabKey = "ALL" | "PAID" | "WAITING" | "PROCESSING" | "READY" | "CASH";

/** Ikon Tudung Saji / Lonceng Kasir Solid Merah (header & empty state) */
function CashierClocheIcon({
  className,
  withSparks = false,
}: {
  className?: string;
  withSparks?: boolean;
}) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {withSparks && (
        <g stroke="#C91F28" strokeWidth="2.4" strokeLinecap="round">
          <path d="M24 5.5V9.5" />
          <path d="M16.5 8.2L18.7 11.4" />
          <path d="M31.5 8.2L29.3 11.4" />
        </g>
      )}
      {/* Kenop atas tudung */}
      <circle cx="24" cy={withSparks ? 15.2 : 13.5} r="2.6" fill="#C91F28" />
      {/* Kubah tudung saji merah solid */}
      <path
        d={
          withSparks
            ? "M10.5 32C10.5 24.4 16.5 18.2 24 18.2C31.5 18.2 37.5 24.4 37.5 32H10.5Z"
            : "M9.5 31.5C9.5 23.4 16 16.8 24 16.8C32 16.8 38.5 23.4 38.5 31.5H9.5Z"
        }
        fill="#C91F28"
      />
      {/* Kilau tipis di kubah */}
      <path
        d={
          withSparks
            ? "M15.6 27.6C16.8 24.2 19.6 21.8 23.2 21.3"
            : "M15 26.8C16.3 23.2 19.3 20.6 23.1 20.1"
        }
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Baki alas mendatar */}
      <rect
        x={withSparks ? "7.5" : "6.5"}
        y={withSparks ? "34.2" : "34"}
        width={withSparks ? "33" : "35"}
        height="3.4"
        rx="1.7"
        fill="#C91F28"
      />
    </svg>
  );
}

/** Motif ombak Seigaiha blush lembut simetris untuk sudut kiri & kanan bawah kartu empty state */
function SeigaihaCornerPattern({ mirror = false }: { mirror?: boolean }) {
  const waves = [
    // Baris paling atas (paling lembut)
    { cx: 18, cy: 36, r: 28, op: 0.35 },
    { cx: 74, cy: 48, r: 28, op: 0.32 },
    // Baris kedua
    { cx: 46, cy: 62, r: 28, op: 0.52 },
    { cx: 102, cy: 70, r: 28, op: 0.45 },
    { cx: 158, cy: 84, r: 28, op: 0.36 },
    // Baris ketiga
    { cx: 18, cy: 84, r: 28, op: 0.68 },
    { cx: 74, cy: 90, r: 28, op: 0.65 },
    { cx: 130, cy: 96, r: 28, op: 0.58 },
    { cx: 186, cy: 108, r: 28, op: 0.46 },
    { cx: 242, cy: 122, r: 28, op: 0.34 },
    // Baris keempat
    { cx: 46, cy: 112, r: 28, op: 0.8 },
    { cx: 102, cy: 118, r: 28, op: 0.78 },
    { cx: 158, cy: 124, r: 28, op: 0.7 },
    { cx: 214, cy: 132, r: 28, op: 0.58 },
    { cx: 270, cy: 142, r: 28, op: 0.42 },
    // Baris dasar
    { cx: 18, cy: 138, r: 28, op: 0.92 },
    { cx: 74, cy: 140, r: 28, op: 0.9 },
    { cx: 130, cy: 142, r: 28, op: 0.85 },
    { cx: 186, cy: 146, r: 28, op: 0.76 },
    { cx: 242, cy: 150, r: 28, op: 0.62 },
    { cx: 298, cy: 156, r: 28, op: 0.44 },
  ];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 150"
      fill="none"
      className={cn(
        "pointer-events-none absolute bottom-0 z-0 h-[85px] w-[178px] sm:h-[135px] sm:w-[285px] lg:h-[175px] lg:w-[375px]",
        mirror ? "right-0 -scale-x-100" : "left-0",
      )}
    >
      {waves.map((w, idx) => (
        <g key={idx} opacity={w.op} stroke="#EAB8B0" strokeLinecap="round">
          <circle cx={w.cx} cy={w.cy} r={w.r} fill="#FFFCFB" strokeWidth="1.25" />
          <circle cx={w.cx} cy={w.cy} r={w.r * 0.76} strokeWidth="1.15" />
          <circle cx={w.cx} cy={w.cy} r={w.r * 0.52} strokeWidth="1.05" />
          <circle cx={w.cx} cy={w.cy} r={w.r * 0.28} strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [587.33, 880]; // D5 -> A5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.13);
      gain.gain.setValueAtTime(0.001, now + idx * 0.13);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.13 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.13 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.13);
      osc.stop(now + idx * 0.13 + 0.3);
    });
  } catch {
    // Browser memerlukan interaksi user pertama kali sebelum audio aktif
  }
}

export default function CashierActiveOrdersPage() {
  const [tab, setTab] = useState<TabKey>("ALL");
  const [search, setSearch] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [cashConfirmOrder, setCashConfirmOrder] = useState<OrderDTO | null>(null);

  const { data, isLoading, error, refresh, reload } =
    useApi<ActiveCashierResponse>("/api/cashier/orders?view=active", {
      refreshInterval: 4000,
    });

  // Deteksi pesanan baru masuk agar kasir mendapat notifikasi instan tanpa reload
  const knownIdsRef = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!data) return;
    const currentIds = new Set(data.queue.map((o) => o.id));
    if (knownIdsRef.current !== null) {
      const newArrivals = data.queue.filter(
        (o) => !knownIdsRef.current!.has(o.id) && o.status === "PAID",
      );
      if (newArrivals.length > 0) {
        if (soundEnabled) playChime();
        const first = newArrivals[0]!;
        toast.success(
          newArrivals.length === 1
            ? `Pesanan baru masuk: ${first.orderNumber} (${first.tableName})`
            : `${newArrivals.length} pesanan baru telah masuk!`,
        );
      }
    }
    knownIdsRef.current = currentIds;
  }, [data, soundEnabled]);

  const handleAdvanceStatus = async (order: OrderDTO, toStatus: OrderStatusValue) => {
    setBusyOrderId(order.id);
    try {
      await apiFetch(`/api/cashier/orders/${order.id}`, {
        method: "PATCH",
        json: { status: toStatus },
      });
      toast.success(
        `${order.orderNumber} (${order.tableName}) -> ${ORDER_STATUS_META[toStatus].label}`,
      );
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal memperbarui status pesanan.");
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleConfirmCash = async () => {
    if (!cashConfirmOrder) return;
    setBusyOrderId(cashConfirmOrder.id);
    try {
      await apiFetch(`/api/cashier/orders/${cashConfirmOrder.id}`, {
        method: "PATCH",
        json: { action: "confirm_cash" },
      });
      toast.success(
        `Pembayaran tunai ${cashConfirmOrder.orderNumber} diterima! Pesanan masuk antrean aktif.`,
      );
      setCashConfirmOrder(null);
      setTab("ALL");
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal menerima pembayaran tunai.");
    } finally {
      setBusyOrderId(null);
    }
  };

  const displayedOrders = useMemo(() => {
    if (!data) return [];
    const base =
      tab === "CASH"
        ? data.pendingCash
        : tab === "ALL"
          ? data.queue
          : data.queue.filter((o) => o.status === tab);

    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter((o) =>
      `${o.orderNumber} ${o.tableName} ${o.customerName ?? ""}`.toLowerCase().includes(q),
    );
  }, [data, tab, search]);

  if (error && !data) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  const counts = data?.counts;

  const tabs: Array<{ key: TabKey; label: string; count: number; urgent?: boolean }> = [
    { key: "ALL", label: "Semua Aktif", count: counts?.all ?? 0 },
    { key: "PAID", label: "Baru Masuk", count: counts?.paid ?? 0, urgent: (counts?.paid ?? 0) > 0 },
    { key: "WAITING", label: "Menunggu Diproses", count: counts?.waiting ?? 0 },
    { key: "PROCESSING", label: "Sedang Diproses", count: counts?.processing ?? 0 },
    { key: "READY", label: "Siap Disajikan", count: counts?.ready ?? 0 },
    {
      key: "CASH",
      label: "Tunai di Kasir",
      count: counts?.cashPending ?? 0,
      urgent: (counts?.cashPending ?? 0) > 0,
    },
  ];

  return (
    <div className="flex flex-1 flex-col">
      {/* Header Pesanan Masuk + Lencana Tudung Saji + Live Auto-Update + Kontrol Suara */}
      <div className="mb-4 flex flex-col gap-3 sm:mb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start justify-between gap-2.5 sm:items-center sm:justify-start sm:gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#F5E4DF] bg-white shadow-[0_6px_20px_rgba(145,45,35,0.1)] sm:size-[60px]">
              <CashierClocheIcon className="size-7 sm:size-10" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                <h1 className="font-display text-[21px] leading-tight font-extrabold tracking-[-0.02em] text-[#1F1818] sm:text-[30px]">
                  Pesanan Masuk
                </h1>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#CBEFD8] bg-[#EAF9EF] px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-[#1B8A4E] sm:px-3 sm:py-1 sm:text-xs">
                  <span className="size-1.5 animate-pulse rounded-full bg-[#22B567] sm:size-2" />
                  <span>Live Auto-Update</span>
                </span>
              </div>
              <p className="mt-1 font-sans text-xs leading-relaxed text-[#6E5C58] sm:text-[15px]">
                <span className="hidden sm:inline">
                  Pesanan yang pembayarannya sudah terverifikasi otomatis tampil di sini.{" "}
                </span>
                Selesai hari ini:{" "}
                <strong className="tabular-nums font-bold text-[#C91F28]">
                  {counts?.completedToday ?? 0} pesanan.
                </strong>
              </p>
            </div>
          </div>

          {/* Tombol Suara kompak di sudut kanan judul khusus Mobile (< 640px) */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playChime();
            }}
            aria-label={soundEnabled ? "Matikan suara notifikasi" : "Aktifkan suara notifikasi"}
            className="h-9 shrink-0 rounded-full border-[#F0DFD9] bg-white px-3 text-xs font-bold whitespace-nowrap text-[#252525] shadow-[0_3px_10px_rgba(140,45,35,0.07)] hover:border-[#C91F28] hover:bg-[#FFF8F6] hover:text-[#C91F28] sm:hidden"
          >
            {soundEnabled ? (
              <Bell className="size-3.5 text-[#C91F28]" />
            ) : (
              <BellOff className="size-3.5 text-[#8A7671]" />
            )}
            <span>{soundEnabled ? "Suara" : "Mati"}</span>
          </Button>
        </div>

        {/* Tombol Suara lengkap untuk Tablet / iPad & Desktop (>= 640px) */}
        <div className="hidden shrink-0 items-center gap-2.5 sm:flex">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playChime();
            }}
            className="h-11 rounded-full border-[#F0DFD9] bg-white px-5 text-sm font-bold whitespace-nowrap text-[#252525] shadow-[0_4px_14px_rgba(140,45,35,0.07)] hover:border-[#C91F28] hover:bg-[#FFF8F6] hover:text-[#C91F28]"
          >
            {soundEnabled ? (
              <Bell className="size-4 text-[#C91F28]" />
            ) : (
              <BellOff className="size-4 text-[#8A7671]" />
            )}
            <span>{soundEnabled ? "Suara Aktif" : "Suara Mati"}</span>
          </Button>
        </div>
      </div>

      {/* Bar Filter Pill Antrean & Pencarian */}
      <div className="mb-4 flex flex-col gap-2.5 sm:mb-5 sm:gap-3.5 xl:flex-row xl:items-center xl:justify-between">
        <div className="no-scrollbar -mx-3.5 flex items-center gap-1.5 overflow-x-auto px-3.5 py-0.5 sm:mx-0 sm:flex-wrap sm:gap-2.5 sm:overflow-visible sm:px-0">
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={cn(
                  "inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-all sm:min-h-[42px] sm:gap-2 sm:px-4.5 sm:py-2 sm:text-sm",
                  active
                    ? "border-transparent bg-gradient-to-r from-[#E0242C] to-[#C2141C] text-white shadow-[0_6px_16px_-2px_rgba(201,31,40,0.34)]"
                    : "border-[#F3E4DE] bg-white/95 text-[#2E2424] shadow-[0_3px_10px_rgba(140,45,35,0.05)] hover:border-[#E5B8B0] hover:text-[#C91F28]",
                )}
              >
                <span>{t.label}</span>
                <span
                  className={cn(
                    "tabular-nums inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-extrabold leading-none sm:min-w-6 sm:text-xs",
                    active
                      ? "bg-white/25 text-white"
                      : t.urgent
                        ? "bg-[#C91F28] text-white"
                        : "bg-[#FAF1EE] text-[#4A3B39]",
                  )}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full xl:w-80 xl:shrink-0">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#7D6A66] sm:left-4 sm:size-[18px]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari no. pesanan / meja..."
            className="h-10 rounded-full border-[#EFE0DA] bg-white pl-10 text-[13px] shadow-[0_3px_12px_rgba(140,45,35,0.05)] placeholder:text-[#9B8A86] sm:h-11 sm:pl-11 sm:text-sm"
          />
        </div>
      </div>

      {/* Konten Antrean Pesanan / Empty State Full-Height */}
      {isLoading || !data ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-72 w-full rounded-[22px]" />
          <Skeleton className="h-72 w-full rounded-[22px]" />
          <Skeleton className="h-72 w-full rounded-[22px]" />
        </div>
      ) : displayedOrders.length === 0 ? (
        <section className="relative flex min-h-[280px] flex-1 flex-col items-center justify-center overflow-hidden rounded-[22px] border border-[#F3E4DE] bg-[#FFFCFB]/88 px-5 py-10 text-center shadow-[0_12px_32px_rgba(140,45,35,0.06)] backdrop-blur-[2px] sm:min-h-[320px] sm:rounded-[26px] sm:px-10 sm:py-12">
          {/* Motif ombak Seigaiha simetris di kiri bawah & kanan bawah (sama seperti sisi kiri) */}
          <SeigaihaCornerPattern />
          <SeigaihaCornerPattern mirror />

          <div className="relative z-10 -mt-4 flex w-full max-w-xl flex-col items-center sm:-mt-12">
            {/* Ikon Lonceng Tudung Saji + Garis Aksen Halus Kiri & Kanan */}
            <div className="flex w-full items-center justify-center gap-3 sm:gap-7">
              <span
                aria-hidden="true"
                className="h-[1px] flex-1 max-w-[120px] bg-gradient-to-r from-transparent via-[#F0C2BA] to-[#E69D94] sm:max-w-[180px]"
              />
              <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FDECE9] to-[#FAD8D2] shadow-[0_8px_24px_rgba(201,31,40,0.14)] sm:size-[104px]">
                <CashierClocheIcon withSparks className="size-12 sm:size-[60px]" />
              </div>
              <span
                aria-hidden="true"
                className="h-[1px] flex-1 max-w-[120px] bg-gradient-to-l from-transparent via-[#F0C2BA] to-[#E69D94] sm:max-w-[180px]"
              />
            </div>

            <h2 className="mt-4 font-display text-[19px] font-extrabold tracking-[-0.015em] text-[#1F1818] sm:mt-6 sm:text-[26px]">
              {tab === "CASH"
                ? "Tidak ada tagihan tunai yang menunggu"
                : "Belum ada pesanan pada antrean ini"}
            </h2>
            <p className="mt-2 max-w-md font-sans text-[13px] leading-relaxed text-[#7A6A67] sm:mt-2.5 sm:max-w-lg sm:text-[15.5px]">
              Halaman ini memperbarui data secara otomatis setiap beberapa detik saat pelanggan
              menyelesaikan pembayaran.
            </p>
          </div>
        </section>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {displayedOrders.map((order) => {
            const isNew = order.status === "PAID";
            const isCashPending =
              order.status === "PENDING_PAYMENT" && order.payment?.provider === "CASH";
            const next = NEXT_ACTION[order.status];
            const isBusy = busyOrderId === order.id;

            return (
              <Card
                key={order.id}
                className={cn(
                  "flex flex-col justify-between overflow-hidden rounded-[22px] border-[#F3E4DE] bg-white/95 shadow-[0_8px_24px_rgba(140,45,35,0.06)] transition hover:-translate-y-0.5",
                  isNew && "border-[#C91F28] ring-2 ring-[#C91F28]/20",
                  isCashPending && "border-amber-400 ring-2 ring-amber-200/60",
                )}
              >
                <div>
                  {/* Card Top Header */}
                  <div
                    className={cn(
                      "flex items-center justify-between gap-2.5 border-b border-[#F3E4DE] px-5 py-4",
                      isNew ? "bg-[#FFF1EE]" : "bg-[#FFF9F7]",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="shrink-0 rounded-full bg-gradient-to-r from-[#DF222A] to-[#C2141C] px-3.5 py-1.5 text-[13px] font-extrabold text-white shadow-xs">
                        {order.tableName}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[15px] font-extrabold text-[#252525]">
                            {order.orderNumber}
                          </span>
                          {isNew && (
                            <span className="animate-pulse rounded-full bg-[#C91F28] px-2 py-0.5 text-[10.5px] font-extrabold text-white">
                              BARU
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 text-xs text-[#7D6A66]">
                          <Clock className="size-3.5 shrink-0" />
                          <span className="truncate">
                            {formatTime(order.createdAt)} WIB ({timeAgo(order.createdAt)})
                          </span>
                        </div>
                      </div>
                    </div>

                    <OrderStatusBadge status={order.status} />
                  </div>

                  {/* Customer & Items */}
                  <div className="p-5">
                    {order.customerName && (
                      <div className="mb-3 flex items-center gap-1.5 text-[13px] font-semibold text-[#6E5C58]">
                        <User className="size-4 text-[#C91F28]" />
                        <span>Pelanggan: {order.customerName}</span>
                      </div>
                    )}

                    <ul className="divide-y divide-[#F5EAE5] rounded-2xl border border-[#F3E4DE] bg-[#FFFCFB] px-4">
                      {order.items.map((item) => (
                        <li key={item.id} className="py-3 text-[15px]">
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-bold text-[#252525]">
                              <span className="tabular-nums mr-2 inline-flex size-6 items-center justify-center rounded-md bg-[#FDECE9] text-xs font-extrabold text-[#C91F28]">
                                {item.quantity}
                              </span>
                              {item.name}
                            </div>
                          </div>
                          {item.variantName && (
                            <p className="mt-0.5 pl-8 text-[13px] font-semibold text-[#C91F28]">
                              Varian: {item.variantName}
                            </p>
                          )}
                          {item.addons.length > 0 && (
                            <p className="mt-0.5 pl-8 text-[13px] text-[#7D6A66]">
                              + {item.addons.map((a) => a.name).join(", ")}
                            </p>
                          )}
                          {item.notes && (
                            <p className="mt-1.5 ml-8 rounded-lg bg-warning-soft px-2.5 py-1.5 text-xs font-semibold text-warning">
                              Catatan: {item.notes}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>

                    {order.notes && (
                      <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-warning-soft px-3.5 py-2.5 text-[13px] font-semibold text-warning">
                        <MessageSquareText className="mt-0.5 size-4 shrink-0" />
                        <span>Catatan: {order.notes}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer: Payment + Action (tombol 44px nyaman untuk layar sentuh tablet) */}
                <div className="border-t border-[#F3E4DE] bg-[#FFFDFC] px-5 py-4">
                  <div className="mb-3.5 flex items-center justify-between text-[13px]">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#7D6A66]">
                        {order.paymentMethod.code}
                      </span>
                      {order.payment && (
                        <PaymentStatusBadge
                          status={order.payment.status}
                          simulated={order.payment.isSimulated}
                        />
                      )}
                    </div>
                    <span className="tabular-nums text-lg font-extrabold text-[#C91F28]">
                      {formatRupiah(order.total)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOrderId(order.id)}
                      className="h-11 rounded-full border-[#EFE0DA] bg-white px-4 text-[13.5px] font-bold hover:border-[#C91F28] hover:text-[#C91F28]"
                    >
                      <Eye className="size-4" /> Detail
                    </Button>

                    {isCashPending && (
                      <Button
                        variant="success"
                        size="sm"
                        className="h-11 flex-1 rounded-full text-[13.5px] font-bold"
                        loading={isBusy}
                        onClick={() => setCashConfirmOrder(order)}
                      >
                        <Banknote className="size-4" /> Terima Tunai
                      </Button>
                    )}

                    {next && (
                      <Button
                        size="sm"
                        variant={next.to === "READY" || next.to === "COMPLETED" ? "success" : "default"}
                        className="h-11 flex-1 rounded-full text-[13.5px] font-bold"
                        loading={isBusy}
                        onClick={() => handleAdvanceStatus(order, next.to)}
                      >
                        <CheckCircle2 className="size-4" /> {next.label}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal Detail Pesanan */}
      <OrderDetailDialog
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
        role="CASHIER"
        onUpdated={refresh}
      />

      {/* Konfirmasi Terima Pembayaran Tunai */}
      <ConfirmDialog
        open={!!cashConfirmOrder}
        onOpenChange={(open) => !open && setCashConfirmOrder(null)}
        destructive={false}
        loading={!!busyOrderId}
        title="Konfirmasi Pembayaran Tunai"
        description={
          cashConfirmOrder
            ? `Pastikan pelanggan telah membayar tunai sebesar ${formatRupiah(cashConfirmOrder.total)} untuk pesanan ${cashConfirmOrder.orderNumber} (${cashConfirmOrder.tableName}).`
            : undefined
        }
        confirmLabel="Uang Diterima, Masuk Antrean"
        onConfirm={handleConfirmCash}
      />
    </div>
  );
}
