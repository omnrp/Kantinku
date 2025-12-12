import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  Package,
  ShoppingBag,
  DollarSign,
  Loader2,
  Edit,
  Trash2,
  Clock,
  CheckCircle2,
  Truck,
} from "lucide-react";
import type { MenuItem, OrderWithItems, OrderStatus, MenuCategory } from "@shared/schema";
import { menuCategories } from "@shared/schema";

const menuItemSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi"),
  description: z.string().optional(),
  price: z.number().min(1, "Harga minimal Rp 1"),
  category: z.enum(["makanan", "minuman", "snack", "dessert"]),
  stock: z.number().min(0, "Stok tidak boleh negatif"),
  isAvailable: z.boolean(),
});

type MenuItemFormData = z.infer<typeof menuItemSchema>;

const categoryLabels: Record<MenuCategory, string> = {
  makanan: "Makanan",
  minuman: "Minuman",
  snack: "Snack",
  dessert: "Dessert",
};

const statusConfig: Record<OrderStatus, { label: string; color: string }> = {
  pending: { label: "Menunggu", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  processing: { label: "Diproses", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  delivering: { label: "Dikirim", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
  completed: { label: "Selesai", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  cancelled: { label: "Batal", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
};

function formatPrice(price: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price);
}

function MenuItemDialog({
  item,
  onClose,
  sellerId,
  sellerName,
}: {
  item?: MenuItem;
  onClose: () => void;
  sellerId: string;
  sellerName: string;
}) {
  const { toast } = useToast();

  const form = useForm<MenuItemFormData>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: {
      name: item?.name || "",
      description: item?.description || "",
      price: item?.price || 0,
      category: (item?.category as MenuCategory) || "makanan",
      stock: item?.stock || 0,
      isAvailable: item?.isAvailable ?? true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: MenuItemFormData) => {
      const payload = { ...data, sellerId, sellerName };
      const response = await apiRequest("POST", "/api/menu", payload);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu"] });
      toast({ title: "Menu berhasil ditambahkan" });
      onClose();
    },
    onError: (error: Error) => {
      toast({ title: "Gagal menambahkan", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: MenuItemFormData) => {
      const response = await apiRequest("PATCH", `/api/menu/${item?.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu"] });
      toast({ title: "Menu berhasil diperbarui" });
      onClose();
    },
    onError: (error: Error) => {
      toast({ title: "Gagal memperbarui", description: error.message, variant: "destructive" });
    },
  });

  const onSubmit = (data: MenuItemFormData) => {
    if (item) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle>{item ? "Edit Menu" : "Tambah Menu Baru"}</DialogTitle>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nama Menu</FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: Nasi Goreng Spesial" {...field} data-testid="input-menu-name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Deskripsi (Opsional)</FormLabel>
                <FormControl>
                  <Textarea placeholder="Deskripsi menu..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Harga (Rp)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      data-testid="input-menu-price"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="stock"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stok</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      data-testid="input-menu-stock"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Kategori</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-menu-category">
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {menuCategories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {categoryLabels[cat]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="isAvailable"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <FormLabel>Tersedia</FormLabel>
                  <p className="text-sm text-muted-foreground">Menu aktif dan bisa dipesan</p>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={isPending} data-testid="button-save-menu">
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {item ? "Simpan Perubahan" : "Tambah Menu"}
          </Button>
        </form>
      </Form>
    </DialogContent>
  );
}

function OrderCard({ order, onUpdateStatus }: { order: OrderWithItems; onUpdateStatus: (status: OrderStatus) => void }) {
  const status = statusConfig[order.status];
  const canProcess = order.status === "pending";
  const canDeliver = order.status === "processing";
  const canComplete = order.status === "delivering";

  return (
    <Card data-testid={`seller-order-${order.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <p className="font-medium">#{order.id.slice(0, 8)}</p>
            <p className="text-sm text-muted-foreground">{order.userName}</p>
          </div>
          <Badge className={status.color}>{status.label}</Badge>
        </div>
        <div className="space-y-1 mb-3">
          {order.items.map((item, idx) => (
            <p key={idx} className="text-sm">
              {item.menuItem.name} x{item.quantity}
            </p>
          ))}
        </div>
        <div className="flex items-center justify-between border-t pt-3">
          <span className="font-bold text-primary">{formatPrice(order.totalAmount)}</span>
          <div className="flex gap-2">
            {canProcess && (
              <Button size="sm" onClick={() => onUpdateStatus("processing")} data-testid={`button-process-${order.id}`}>
                <Clock className="h-4 w-4 mr-1" /> Proses
              </Button>
            )}
            {canDeliver && (
              <Button size="sm" onClick={() => onUpdateStatus("delivering")} data-testid={`button-deliver-${order.id}`}>
                <Truck className="h-4 w-4 mr-1" /> Kirim
              </Button>
            )}
            {canComplete && (
              <Button size="sm" onClick={() => onUpdateStatus("completed")} data-testid={`button-complete-${order.id}`}>
                <CheckCircle2 className="h-4 w-4 mr-1" /> Selesai
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function SellerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | undefined>();

  const { data: menuItems = [], isLoading: menuLoading } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu", "seller", user?.id],
    enabled: !!user?.id,
  });

  const { data: orders = [], isLoading: ordersLoading } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/orders", "seller", user?.id],
    enabled: !!user?.id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: OrderStatus }) => {
      const response = await apiRequest("PATCH", `/api/orders/${orderId}/status`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Status pesanan diperbarui" });
    },
    onError: (error: Error) => {
      toast({ title: "Gagal memperbarui status", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/menu/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu"] });
      toast({ title: "Menu berhasil dihapus" });
    },
    onError: (error: Error) => {
      toast({ title: "Gagal menghapus", description: error.message, variant: "destructive" });
    },
  });

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingItem(undefined);
  };

  const pendingOrders = orders.filter((o) => o.status === "pending" || o.status === "processing" || o.status === "delivering");
  const completedOrders = orders.filter((o) => o.status === "completed");
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Dashboard Penjual</h1>
          <p className="text-muted-foreground">Kelola menu dan pesanan</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <ShoppingBag className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Menu Aktif</p>
                  <p className="text-2xl font-bold">{menuItems.filter((m) => m.isAvailable).length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Package className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pesanan Aktif</p>
                  <p className="text-2xl font-bold">{pendingOrders.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Pendapatan</p>
                  <p className="text-2xl font-bold">{formatPrice(totalRevenue)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="orders" className="space-y-4">
          <TabsList>
            <TabsTrigger value="orders" data-testid="tab-orders">Pesanan</TabsTrigger>
            <TabsTrigger value="menu" data-testid="tab-menu">Menu</TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            {ordersLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-48" />
                ))}
              </div>
            ) : pendingOrders.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Tidak ada pesanan aktif</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pendingOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onUpdateStatus={(status) =>
                      updateStatusMutation.mutate({ orderId: order.id, status })
                    }
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="menu">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Daftar Menu</h2>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => setEditingItem(undefined)} data-testid="button-add-menu">
                    <Plus className="h-4 w-4 mr-2" /> Tambah Menu
                  </Button>
                </DialogTrigger>
                <MenuItemDialog
                  item={editingItem}
                  onClose={handleCloseDialog}
                  sellerId={user?.id || ""}
                  sellerName={user?.name || ""}
                />
              </Dialog>
            </div>

            {menuLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-32" />
                ))}
              </div>
            ) : menuItems.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Belum ada menu. Tambahkan menu pertama!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {menuItems.map((item) => (
                  <Card key={item.id} data-testid={`menu-item-${item.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <h3 className="font-semibold">{item.name}</h3>
                          <p className="text-sm text-muted-foreground">{categoryLabels[item.category]}</p>
                        </div>
                        <Badge variant={item.isAvailable ? "default" : "secondary"}>
                          {item.isAvailable ? "Tersedia" : "Habis"}
                        </Badge>
                      </div>
                      <p className="font-bold text-primary mb-2">{formatPrice(item.price)}</p>
                      <p className="text-sm text-muted-foreground mb-3">Stok: {item.stock}</p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(item)}
                          data-testid={`button-edit-${item.id}`}
                        >
                          <Edit className="h-4 w-4 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => deleteMutation.mutate(item.id)}
                          data-testid={`button-delete-${item.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
