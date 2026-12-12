"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/fetcher";
import { Switch } from "@/components/ui/controls";
import { ConfirmDialog } from "@/components/ui/alert-dialog";

/**
 * Shortcut Buka / Tutup Restoran untuk header Admin & Kasir.
 */
export function RestaurantOpenToggle({
  initialIsOpen,
  endpoint = "/api/cashier/restaurant-status",
}: {
  initialIsOpen: boolean;
  endpoint?: string;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(initialIsOpen);
  const [busy, setBusy] = useState(false);
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);

  const applyOpenState = async (next: boolean) => {
    setBusy(true);
    try {
      const res = await apiFetch<{ isOpen: boolean }>(endpoint, {
        method: "PATCH",
        json: { isOpen: next },
      });
      setIsOpen(res.isOpen);
      setConfirmCloseOpen(false);
      toast.success(
        res.isOpen
          ? "Restoran dibuka. Pelanggan kini dapat membuat pesanan."
          : "Restoran ditutup sementara. Pesanan baru dihentikan.",
      );
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal mengubah status restoran.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = (next: boolean) => {
    if (!next) {
      setConfirmCloseOpen(true);
      return;
    }
    void applyOpenState(true);
  };

  return (
    <>
      <div
        className={cn(
          "flex h-9 items-center gap-1.5 rounded-full border bg-white px-2.5 text-[11px] font-bold shadow-[0_4px_14px_rgba(120,40,30,0.08)] transition sm:h-11 sm:gap-2.5 sm:px-4 sm:text-[13.5px]",
          isOpen
            ? "border-[#E3EFE8] text-[#1B8A4E]"
            : "border-red-200 text-[#C91F28]",
        )}
      >
        <span
          className={cn(
            "size-2 shrink-0 rounded-full sm:size-2.5",
            isOpen ? "bg-[#22B567]" : "bg-[#C91F28]",
          )}
        />
        <span className="whitespace-nowrap">{isOpen ? "Resto Buka" : "Resto Tutup"}</span>
        <Switch
          checked={isOpen}
          disabled={busy}
          onCheckedChange={handleToggle}
          aria-label="Ubah status buka atau tutup restoran"
        />
      </div>

      <ConfirmDialog
        open={confirmCloseOpen}
        onOpenChange={setConfirmCloseOpen}
        loading={busy}
        title="Tutup Restoran Sementara?"
        description="Pelanggan yang memindai QR meja masih bisa melihat menu, tetapi tidak dapat membuat pesanan baru sampai restoran dibuka kembali."
        confirmLabel="Ya, Tutup Restoran"
        onConfirm={() => applyOpenState(false)}
      />
    </>
  );
}
