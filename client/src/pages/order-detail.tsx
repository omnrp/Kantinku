import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  ArrowLeft,
  Package,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  MapPin,
  CreditCard,
  StickyNote,
  Loader2,
} from "lucide-react";
import type { OrderWithItems, OrderStatus } from "@shared/schema";

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: any }> = {
  pending: { label: "Menunggu Konfirmasi", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400", icon: Clock },
  processing: { label: "Sedang Diproses", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400", icon: Package },
  delivering: { label: "Dalam Pengiriman", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400", icon: Truck },
  completed: { label: "Pesanan Selesai", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", icon: CheckCircle2 },
  cancelled: { label: "Pesanan Dibatalkan", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", icon: XCircle },
};

const statusSteps: OrderStatus[] = ["pending", "processing", "delivering", "completed"];

const paymentLabels: Record<string, string> = {
  cod: "Bayar Saat Terima (COD)",
  bank_transfer: "Transfer Bank",
  ewallet: "E-Wallet",
  pay_at_canteen: "Bayar di Kantin",
};

function formatPrice(price: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price);
}

function formatDate(date: Date | string | null): string {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(date));
}

function OrderTimeline({ currentStatus }: { currentStatus: OrderStatus }) {
  const currentIndex = statusSteps.indexOf(currentStatus);
  const isCancelled = currentStatus === "cancelled";

  if (isCancelled) {
    return (
      <div className="flex items-center justify-center p-6 bg-destructive/10 rounded-lg">
        <XCircle className="h-8 w-8 text-destructive mr-3" />
        <span className="text-lg font-medium text-destructive">Pesanan Dibatalkan</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="flex items-center justify-between">
        {statusSteps.map((status, index) => {
          const config = statusConfig[status];
          const Icon = config.icon;
          const isActive = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={status} className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  isActive
                    ? isCurrent
                      ? "bg-primary text-primary-foreground"
                      : "bg-green-500 text-white"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {isActive && index < currentIndex ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <Icon className="h-5 w-5" />
                )}
              </div>
              <span
                className={`text-xs mt-2 text-center ${
                  isActive ? "text-foreground font-medium" : "text-muted-foreground"
                }`}
              >
                {config.label.split(" ")[0]}
              </span>
            </div>
          );
        })}
      </div>
      <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted -z-10">
        <div
          className="h-full bg-green-500 transition-all duration-500"
          style={{ width: `${(currentIndex / (statusSteps.length - 1)) * 100}%` }}
        />
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  const [, params] = useRoute("/order/:id");
  const orderId = params?.id;
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: order, isLoading } = useQuery<OrderWithItems>({
    queryKey: ["/api/orders", orderId],
    enabled: !!orderId,
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("PATCH", `/api/orders/${orderId}/status`, {
        status: "cancelled",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Pesanan dibatalkan",
        description: "Pesanan berhasil dibatalkan",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Gagal membatalkan",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <Skeleton className="h-8 w-48 mb-6" />
          <Skeleton className="h-32 w-full mb-6" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-6">
            <h2 className="text-xl font-bold text-foreground mb-2">
              Pesanan Tidak Ditemukan
            </h2>
            <p className="text-muted-foreground mb-6">
              Pesanan dengan ID tersebut tidak ditemukan
            </p>
            <Link href="/orders">
              <Button>Kembali ke Daftar Pesanan</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const status = statusConfig[order.status];
  const canCancel = order.status === "pending";

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/orders">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">Detail Pesanan</h1>
            <p className="text-muted-foreground">#{order.id.slice(0, 8)}</p>
          </div>
          <Badge className={status.color}>{status.label}</Badge>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status Pesanan</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTimeline currentStatus={order.status} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Detail Pesanan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Item Pesanan</p>
                <div className="space-y-2">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex justify-between">
                      <span>
                        {item.menuItem.name} x{item.quantity}
                      </span>
                      <span className="font-medium">
                        {formatPrice(item.menuItem.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="font-bold text-primary text-lg">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Pengiriman</p>
                    <p className="text-sm text-muted-foreground">
                      {order.deliveryType === "delivery"
                        ? order.deliveryLocation
                        : "Ambil di kantin"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <CreditCard className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Pembayaran</p>
                    <p className="text-sm text-muted-foreground">
                      {paymentLabels[order.paymentMethod]}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {order.notes && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <StickyNote className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Catatan</p>
                    <p className="text-sm text-muted-foreground">{order.notes}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground space-y-1">
                <p>Penjual: {order.sellerName}</p>
                <p>Tanggal Pesanan: {formatDate(order.createdAt)}</p>
              </div>
            </CardContent>
          </Card>

          {canCancel && (
            <Button
              variant="destructive"
              className="w-full"
              onClick={() => cancelMutation.mutate()}
              disabled={cancelMutation.isPending}
              data-testid="button-cancel-order"
            >
              {cancelMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Membatalkan...
                </>
              ) : (
                "Batalkan Pesanan"
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
