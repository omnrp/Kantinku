import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth-context";
import {
  Users,
  Store,
  ShoppingBag,
  CheckCircle2,
  XCircle,
  Clock,
  Shield,
  Trash2,
} from "lucide-react";
import type { User, OrderWithItems, UserRole } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const roleLabels: Record<UserRole, string> = {
  master_admin: "Master Admin",
  student: "Mahasiswa",
  lecturer: "Dosen",
  seller: "Penjual",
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
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(date));
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  
  console.log("Current user:", currentUser);

  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const { data: orders = [], isLoading: ordersLoading } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/orders"],
  });

  const verifyMutation = useMutation({
    mutationFn: async ({ userId, verified }: { userId: string; verified: boolean }) => {
      const response = await apiRequest("PATCH", `/api/users/${userId}/verify`, { isVerified: verified });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "Status verifikasi diperbarui" });
    },
    onError: (error: Error) => {
      toast({ title: "Gagal memperbarui", description: error.message, variant: "destructive" });
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: UserRole }) => {
      console.log("Updating role for user", userId, "to", role);
      const response = await apiRequest("PATCH", `/api/users/${userId}/role`, { role });
      return response.json();
    },
    onSuccess: (data) => {
      console.log("Role update success:", data);
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "Role diperbarui" });
    },
    onError: (error: Error) => {
      console.error("Role update error:", error);
      toast({ title: "Gagal memperbarui role", description: error.message, variant: "destructive" });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest("DELETE", `/api/users/${userId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "User dihapus" });
    },
    onError: (error: Error) => {
      toast({ title: "Gagal menghapus user", description: error.message, variant: "destructive" });
    },
  });

  const sellers = users.filter((u) => u.role === "seller");
  const pendingSellers = sellers.filter((u) => !u.isVerified);
  const verifiedSellers = sellers.filter((u) => u.isVerified);
  const customers = users.filter((u) => u.role === "student" || u.role === "lecturer");
  const totalOrders = orders.length;
  const totalRevenue = orders.filter((o) => o.status === "completed").reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Dashboard Admin</h1>
          <p className="text-muted-foreground">Kelola penjual dan pengguna</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Pengguna</p>
                  <p className="text-2xl font-bold">{customers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Store className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Penjual Aktif</p>
                  <p className="text-2xl font-bold">{verifiedSellers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Menunggu Verifikasi</p>
                  <p className="text-2xl font-bold">{pendingSellers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <ShoppingBag className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Pesanan</p>
                  <p className="text-2xl font-bold">{totalOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="verification" className="space-y-4">
          <TabsList>
            <TabsTrigger value="verification" data-testid="tab-verification">Verifikasi Penjual</TabsTrigger>
            <TabsTrigger value="sellers" data-testid="tab-sellers">Semua Penjual</TabsTrigger>
            {currentUser?.role === "master_admin" && (
              <TabsTrigger value="users" data-testid="tab-users">Pengguna</TabsTrigger>
            )}
            <TabsTrigger value="transactions" data-testid="tab-transactions">Transaksi</TabsTrigger>
          </TabsList>

          <TabsContent value="verification">
            <Card>
              <CardHeader>
                <CardTitle>Penjual Menunggu Verifikasi</CardTitle>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-16" />
                    ))}
                  </div>
                ) : pendingSellers.length === 0 ? (
                  <div className="py-8 text-center">
                    <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Tidak ada penjual menunggu verifikasi</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nama</TableHead>
                        <TableHead>Username</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingSellers.map((seller) => (
                        <TableRow key={seller.id} data-testid={`pending-seller-${seller.id}`}>
                          <TableCell className="font-medium">{seller.name}</TableCell>
                          <TableCell>{seller.username}</TableCell>
                          <TableCell>{seller.email}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => verifyMutation.mutate({ userId: seller.id, verified: true })}
                                data-testid={`button-verify-${seller.id}`}
                              >
                                <CheckCircle2 className="h-4 w-4 mr-1" /> Verifikasi
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => verifyMutation.mutate({ userId: seller.id, verified: false })}
                                data-testid={`button-reject-${seller.id}`}
                              >
                                <XCircle className="h-4 w-4 mr-1" /> Tolak
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sellers">
            <Card>
              <CardHeader>
                <CardTitle>Semua Penjual</CardTitle>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <Skeleton className="h-48" />
                ) : sellers.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">Tidak ada penjual terdaftar</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nama</TableHead>
                        <TableHead>Username</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sellers.map((seller) => (
                        <TableRow key={seller.id}>
                          <TableCell className="font-medium">{seller.name}</TableCell>
                          <TableCell>{seller.username}</TableCell>
                          <TableCell>{seller.email}</TableCell>
                          <TableCell>
                            <Badge variant={seller.isVerified ? "default" : "secondary"}>
                              {seller.isVerified ? "Terverifikasi" : "Belum Verifikasi"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {currentUser?.role === "master_admin" && (
            <>
              <TabsContent value="users">
                <Card>
                  <CardHeader>
                    <CardTitle>Kelola Pengguna</CardTitle>
                  </CardHeader>
                  <CardContent>
                {usersLoading ? (
                  <Skeleton className="h-48" />
                ) : users.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">Tidak ada pengguna terdaftar</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nama</TableHead>
                        <TableHead>Username</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell>{user.username}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Select
                              value={user.role}
                              onValueChange={(value: UserRole) => {
                                console.log("Changing role for user", user.id, "to", value);
                                updateRoleMutation.mutate({ userId: user.id, role: value });
                              }}
                              disabled={user.id === currentUser?.id} // Can't change own role
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {(() => {
                                  console.log("Rendering select for user", user.id, "current user role:", currentUser?.role);
                                  return currentUser?.role === "master_admin" ? (
                                    <>
                                      <SelectItem value="master_admin">Master Admin</SelectItem>
                                      <SelectItem value="student">Mahasiswa</SelectItem>
                                      <SelectItem value="lecturer">Dosen</SelectItem>
                                      <SelectItem value="seller">Penjual</SelectItem>
                                    </>
                                  ) : (
                                    <>
                                      <SelectItem value="student">Mahasiswa</SelectItem>
                                      <SelectItem value="lecturer">Dosen</SelectItem>
                                      <SelectItem value="seller">Penjual</SelectItem>
                                    </>
                                  );
                                })()}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            {user.id !== currentUser?.id && (
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                  console.log("Deleting user", user.id, "current user role:", currentUser?.role);
                                  if (confirm(`Hapus user ${user.name}?`)) {
                                    deleteUserMutation.mutate(user.id);
                                  }
                                }}
                                disabled={false}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="transactions">
            <Card>
              <CardHeader>
                <CardTitle>Riwayat Transaksi</CardTitle>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <Skeleton className="h-48" />
                ) : orders.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">Belum ada transaksi</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Pembeli</TableHead>
                        <TableHead>Penjual</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Tanggal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-mono text-sm">#{order.id.slice(0, 8)}</TableCell>
                          <TableCell>{order.userName}</TableCell>
                          <TableCell>{order.sellerName}</TableCell>
                          <TableCell className="font-medium">{formatPrice(order.totalAmount)}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                order.status === "completed"
                                  ? "default"
                                  : order.status === "cancelled"
                                  ? "destructive"
                                  : "secondary"
                              }
                            >
                              {order.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(order.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          </>
          )}
        </Tabs>
      </div>
    </div>
  );
}
