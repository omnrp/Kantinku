import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ArrowLeft, Loader2, MapPin, CreditCard, Truck, Store, Upload, CheckCircle2 } from "lucide-react";
import type { PaymentMethod, DeliveryType } from "@shared/schema";

const checkoutSchema = z.object({
  deliveryType: z.enum(["pickup", "delivery"]),
  deliveryLocation: z.string().optional(),
  paymentMethod: z.enum(["cod", "bank_transfer", "ewallet", "pay_at_canteen"]),
  notes: z.string().optional(),
}).refine((data) => {
  if (data.deliveryType === "delivery" && !data.deliveryLocation) {
    return false;
  }
  return true;
}, {
  message: "Lokasi pengantaran wajib diisi",
  path: ["deliveryLocation"],
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

const paymentMethods: { value: PaymentMethod; label: string; description: string; icon: any }[] = [
  { value: "cod", label: "Bayar Saat Terima (COD)", description: "Bayar tunai saat pesanan diterima", icon: Truck },
  { value: "bank_transfer", label: "Transfer Bank", description: "BCA, Mandiri, BNI, BRI", icon: CreditCard },
  { value: "ewallet", label: "E-Wallet", description: "GoPay, Dana, OVO", icon: CreditCard },
  { value: "pay_at_canteen", label: "Bayar di Kantin", description: "Bayar langsung saat mengambil", icon: Store },
];

function formatPrice(price: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price);
}

export default function CheckoutPage() {
  const { items, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [paymentProof, setPaymentProof] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryType: "pickup",
      deliveryLocation: "",
      paymentMethod: "cod",
      notes: "",
    },
  });

  const watchDeliveryType = form.watch("deliveryType");
  const watchPaymentMethod = form.watch("paymentMethod");

  const createOrderMutation = useMutation({
    mutationFn: async (data: CheckoutFormData) => {
      console.log("Creating order with data:", data);
      const orderData = {
        userId: user?.id,
        userName: user?.name,
        sellerId: items[0]?.menuItem.sellerId,
        sellerName: items[0]?.menuItem.sellerName,
        items: items,
        totalAmount,
        status: "pending",
        paymentMethod: data.paymentMethod,
        paymentProof: paymentProof,
        deliveryType: data.deliveryType,
        deliveryLocation: data.deliveryLocation || null,
        notes: data.notes || null,
      };
      console.log("Order data:", orderData);
      const response = await apiRequest("POST", "/api/orders", orderData);
      return response.json();
    },
    onSuccess: (data) => {
      console.log("Order created successfully:", data);
      setOrderId(data.id);
      setOrderSuccess(true);
      clearCart();
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Pesanan berhasil dibuat!",
        description: "Pesanan kamu sedang diproses",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Gagal membuat pesanan",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CheckoutFormData) => {
    if (items.length === 0) {
      toast({
        title: "Keranjang kosong",
        description: "Tambahkan item ke keranjang terlebih dahulu",
        variant: "destructive",
      });
      return;
    }
    createOrderMutation.mutate(data);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentProof(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (orderSuccess && orderId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-6">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Pesanan Berhasil!
            </h2>
            <p className="text-muted-foreground mb-6">
              Pesanan kamu dengan ID #{orderId.slice(0, 8)} sedang diproses
            </p>
            <div className="space-y-3">
              <Link href={`/orders`}>
                <Button className="w-full" data-testid="button-track-order">
                  Lacak Pesanan
                </Button>
              </Link>
              <Link href="/menu">
                <Button variant="outline" className="w-full">
                  Pesan Lagi
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-6">
            <h2 className="text-xl font-bold text-foreground mb-2">
              Keranjang Kosong
            </h2>
            <p className="text-muted-foreground mb-6">
              Tambahkan menu ke keranjang untuk checkout
            </p>
            <Link href="/menu">
              <Button>Lihat Menu</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/cart">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Checkout</h1>
            <p className="text-muted-foreground">Lengkapi detail pesanan</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Metode Pengiriman
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="deliveryType"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="space-y-3"
                            >
                              <div className="flex items-center space-x-3 p-4 border rounded-lg">
                                <RadioGroupItem value="pickup" id="pickup" data-testid="radio-pickup" />
                                <Label htmlFor="pickup" className="flex-1 cursor-pointer">
                                  <div className="font-medium">Ambil di Kantin</div>
                                  <div className="text-sm text-muted-foreground">
                                    Ambil pesanan langsung di lokasi penjual
                                  </div>
                                </Label>
                              </div>
                              <div className="flex items-center space-x-3 p-4 border rounded-lg">
                                <RadioGroupItem value="delivery" id="delivery" data-testid="radio-delivery" />
                                <Label htmlFor="delivery" className="flex-1 cursor-pointer">
                                  <div className="font-medium">Antar ke Lokasi</div>
                                  <div className="text-sm text-muted-foreground">
                                    Diantar ke kelas / gedung fakultas
                                  </div>
                                </Label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {watchDeliveryType === "delivery" && (
                      <FormField
                        control={form.control}
                        name="deliveryLocation"
                        render={({ field }) => (
                          <FormItem className="mt-4">
                            <FormLabel>Lokasi Pengantaran</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Contoh: Gedung A, Ruang 301"
                                {...field}
                                data-testid="input-delivery-location"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      Metode Pembayaran
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="paymentMethod"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="space-y-3"
                            >
                              {paymentMethods.map((method) => (
                                <div
                                  key={method.value}
                                  className="flex items-center space-x-3 p-4 border rounded-lg"
                                >
                                  <RadioGroupItem
                                    value={method.value}
                                    id={method.value}
                                    data-testid={`radio-${method.value}`}
                                  />
                                  <Label htmlFor={method.value} className="flex-1 cursor-pointer">
                                    <div className="font-medium">{method.label}</div>
                                    <div className="text-sm text-muted-foreground">
                                      {method.description}
                                    </div>
                                  </Label>
                                </div>
                              ))}
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {(watchPaymentMethod === "bank_transfer" || watchPaymentMethod === "ewallet") && (
                      <div className="mt-4 p-4 border rounded-lg bg-muted/50">
                        <Label className="block mb-2">Upload Bukti Pembayaran (Opsional)</Label>
                        <div className="flex items-center gap-4">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={handleFileUpload}
                            className="flex-1"
                            data-testid="input-payment-proof"
                          />
                          {paymentProof && (
                            <div className="w-16 h-16 rounded border overflow-hidden">
                              <img
                                src={paymentProof}
                                alt="Bukti pembayaran"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Bisa upload nanti atau setelah pesanan dibuat
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Catatan (Opsional)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Textarea
                              placeholder="Tambahkan catatan untuk penjual..."
                              {...field}
                              data-testid="input-notes"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </div>

              <div>
                <Card className="sticky top-20">
                  <CardHeader>
                    <CardTitle>Ringkasan Pesanan</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {items.map((item) => (
                        <div
                          key={item.menuItemId}
                          className="flex justify-between text-sm"
                        >
                          <span className="text-muted-foreground truncate mr-2">
                            {item.menuItem.name} x{item.quantity}
                          </span>
                          <span className="font-medium shrink-0">
                            {formatPrice(item.menuItem.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between">
                        <span className="font-semibold">Total</span>
                        <span className="font-bold text-primary text-lg">
                          {formatPrice(totalAmount)}
                        </span>
                      </div>
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={createOrderMutation.isPending}
                      data-testid="button-place-order"
                    >
                      {createOrderMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Memproses...
                        </>
                      ) : (
                        "Buat Pesanan"
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
