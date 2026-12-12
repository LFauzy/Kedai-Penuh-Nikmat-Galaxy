"use client";

import { useState } from "react";
import { Eye, History, Search, X } from "lucide-react";
import { useApi, useDebounced } from "@/hooks/use-api";
import { formatDateTime, formatRupiah } from "@/lib/utils";
import type { OrderDTO, Paginated } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  EmptyState,
  ErrorState,
  OrderStatusBadge,
  PageHeader,
  Pagination,
  PaymentStatusBadge,
} from "@/components/shared/common";
import { OrderDetailDialog } from "@/components/shared/order-detail-dialog";

export default function CashierHistoryPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search, 300);
  const [status, setStatus] = useState("all");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const params = new URLSearchParams({
    view: "history",
    q: debouncedSearch,
    status,
    page: String(page),
    pageSize: "15",
  });
  if (date) params.set("date", date);

  const { data, isLoading, error, refresh, reload } = useApi<Paginated<OrderDTO>>(
    `/api/cashier/orders?${params.toString()}`,
  );

  if (error && !data) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader
        title="Riwayat Transaksi"
        description="Cari transaksi sebelumnya berdasarkan nomor pesanan, meja, atau nama pelanggan."
      />

      {/* Filter Bar */}
      <Card className="mb-5">
        <CardContent className="grid gap-3.5 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_195px_190px_auto]">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-[#7D6A66]" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nomor pesanan (mis. GX-...) / meja..."
              className="h-11 pl-11 text-sm"
            />
          </div>

          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="h-11 text-sm">
              <SelectValue placeholder="Semua Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="COMPLETED">Selesai</SelectItem>
              <SelectItem value="READY">Siap Disajikan</SelectItem>
              <SelectItem value="PROCESSING">Sedang Diproses</SelectItem>
              <SelectItem value="WAITING">Menunggu Diproses</SelectItem>
              <SelectItem value="PAID">Pembayaran Berhasil</SelectItem>
              <SelectItem value="CANCELLED">Dibatalkan</SelectItem>
            </SelectContent>
          </Select>

          <DatePicker
            value={date}
            clearable
            align="right"
            placeholder="Pilih tanggal"
            aria-label="Filter tanggal transaksi"
            className="h-11 text-sm"
            onChange={(val) => {
              setDate(val);
              setPage(1);
            }}
          />

          <Button
            variant="outline"
            onClick={() => {
              setSearch("");
              setStatus("all");
              setDate("");
              setPage(1);
            }}
            className="h-11 rounded-full border-[#EFE0DA] bg-[#FFF9F7] px-5 text-sm font-bold text-[#5E4E4B] hover:border-[#C91F28] hover:bg-[#FFF0EC] hover:text-[#C91F28]"
          >
            <X className="size-4" /> Reset
          </Button>
        </CardContent>
      </Card>

      <Card className="flex flex-1 flex-col overflow-hidden">
        <CardContent className="flex flex-1 flex-col p-0">
          {isLoading || !data ? (
            <div className="grid gap-3 p-5">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : data.data.length === 0 ? (
            <EmptyState
              icon={History}
              title="Belum ada transaksi ditemukan"
              description="Ubah kata kunci pencarian nomor pesanan atau pilih tanggal lain."
            />
          ) : (
            <>
              {/* Mobile & iPad Portrait Card Grid */}
              <div className="grid gap-3 p-3.5 sm:p-4 md:grid-cols-2 lg:hidden">
                {data.data.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setSelectedId(o.id)}
                    className="flex w-full flex-col gap-2.5 rounded-2xl border border-[#F3E4DE] bg-[#FFFDFC] p-4 text-left shadow-[0_2px_10px_rgba(120,40,30,0.04)] transition hover:border-[#C91F28]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-[#252525]">{o.orderNumber}</p>
                        <p className="text-xs text-[#7D6A66]">
                          {o.tableName} · {o.customerName || "Tanpa nama"}
                        </p>
                      </div>
                      <span className="tabular-nums shrink-0 text-sm font-extrabold text-[#C91F28]">
                        {formatRupiah(o.total)}
                      </span>
                    </div>
                    <p className="line-clamp-1 text-xs text-[#7D6A66]">
                      {o.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-[#F5EAE5] pt-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {o.payment && (
                          <PaymentStatusBadge
                            status={o.payment.status}
                            simulated={o.payment.isSimulated}
                          />
                        )}
                        <OrderStatusBadge status={o.status} />
                      </div>
                      <span className="text-[11px] text-[#8A7671]">
                        {formatDateTime(o.createdAt)} WIB
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden lg:block">
                <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>No. Pesanan</TableHead>
                    <TableHead>Meja & Pelanggan</TableHead>
                    <TableHead>Rincian Menu</TableHead>
                    <TableHead>Pembayaran</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.data.map((o) => (
                    <TableRow
                      key={o.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedId(o.id)}
                    >
                      <TableCell>
                        <div className="font-extrabold">{o.orderNumber}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatDateTime(o.createdAt)} WIB
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold">{o.tableName}</div>
                        <div className="text-xs text-muted-foreground">
                          {o.customerName || "Tanpa nama"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="line-clamp-1 max-w-xs text-xs text-muted-foreground">
                          {o.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="mb-1 text-xs font-medium">{o.paymentMethod.name}</div>
                        {o.payment && (
                          <PaymentStatusBadge
                            status={o.payment.status}
                            simulated={o.payment.isSimulated}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        <OrderStatusBadge status={o.status} />
                      </TableCell>
                      <TableCell className="tabular text-right font-extrabold">
                        {formatRupiah(o.total)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(o.id);
                          }}
                        >
                          <Eye /> Detail
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                </Table>
              </div>

              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                total={data.total}
                onPageChange={setPage}
              />
            </>
          )}
        </CardContent>
      </Card>

      <OrderDetailDialog
        orderId={selectedId}
        onClose={() => setSelectedId(null)}
        role="CASHIER"
        onUpdated={refresh}
      />
    </div>
  );
}
