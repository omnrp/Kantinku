import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/hooks/use-toast";
import { Search, Plus, Minus, ShoppingCart, Filter } from "lucide-react";
import type { MenuItem, MenuCategory } from "@shared/schema";
import { menuCategories } from "@shared/schema";
import nasiGorengImg from "@assets/generated_images/nasi_goreng_dish.png";
import mieAyamImg from "@assets/generated_images/mie_ayam_noodles.png";
import ayamGeprekImg from "@assets/generated_images/ayam_geprek_dish.png";
import esTehImg from "@assets/generated_images/es_teh_manis_drink.png";
import baksoImg from "@assets/generated_images/bakso_soup_dish.png";
import sateImg from "@assets/generated_images/sate_ayam_skewers.png";
import gadoGadoImg from "@assets/generated_images/gado-gado_salad.png";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const categoryLabels: Record<MenuCategory, string> = {
  makanan: "Makanan",
  minuman: "Minuman",
  snack: "Snack",
  dessert: "Dessert",
};

const defaultImages: Record<string, string> = {
  "nasi-goreng": nasiGorengImg,
  "mie-ayam": mieAyamImg,
  "ayam-geprek": ayamGeprekImg,
  "es-teh": esTehImg,
  "bakso": baksoImg,
  "sate": sateImg,
  "gado-gado": gadoGadoImg,
};

function getMenuImage(item: MenuItem): string {
  if (item.image) return item.image;
  const nameLower = item.name.toLowerCase();
  for (const [key, img] of Object.entries(defaultImages)) {
    if (nameLower.includes(key.replace("-", " ")) || nameLower.includes(key.replace("-", ""))) {
      return img;
    }
  }
  return nasiGorengImg;
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price);
}

function MenuItemCard({ item }: { item: MenuItem }) {
  const { items, addItem, updateQuantity, removeItem } = useCart();
  const { toast } = useToast();
  
  const cartItem = items.find((i) => i.menuItemId === item.id);
  const quantity = cartItem?.quantity || 0;

  const handleAdd = () => {
    addItem(item, 1);
    toast({
      title: "Ditambahkan ke keranjang",
      description: `${item.name} berhasil ditambahkan`,
    });
  };

  const handleIncrease = () => {
    updateQuantity(item.id, quantity + 1);
  };

  const handleDecrease = () => {
    if (quantity === 1) {
      removeItem(item.id);
    } else {
      updateQuantity(item.id, quantity - 1);
    }
  };

  return (
    <Card className="overflow-hidden" data-testid={`card-menu-item-${item.id}`}>
      <div className="aspect-[4/3] relative overflow-hidden bg-muted">
        <img
          src={getMenuImage(item)}
          alt={item.name}
          className="w-full h-full object-cover"
        />
        {!item.isAvailable && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <Badge variant="secondary">Habis</Badge>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-foreground line-clamp-1">{item.name}</h3>
          <Badge variant="secondary" className="shrink-0 text-xs">
            {categoryLabels[item.category]}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
          {item.description || "Tidak ada deskripsi"}
        </p>
        <p className="text-xs text-muted-foreground mb-3">
          Oleh: {item.sellerName}
        </p>
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-primary">{formatPrice(item.price)}</span>
          {item.isAvailable ? (
            quantity > 0 ? (
              <div className="flex items-center gap-2">
                <Button
                  size="icon"
                  variant="outline"
                  onClick={handleDecrease}
                  data-testid={`button-decrease-${item.id}`}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-8 text-center font-medium">{quantity}</span>
                <Button
                  size="icon"
                  variant="outline"
                  onClick={handleIncrease}
                  data-testid={`button-increase-${item.id}`}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button onClick={handleAdd} data-testid={`button-add-${item.id}`}>
                <Plus className="h-4 w-4 mr-1" />
                Tambah
              </Button>
            )
          ) : (
            <Button disabled variant="secondary">
              Tidak Tersedia
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function MenuSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-[4/3]" />
      <CardContent className="p-4">
        <Skeleton className="h-5 w-3/4 mb-2" />
        <Skeleton className="h-4 w-full mb-1" />
        <Skeleton className="h-4 w-2/3 mb-3" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-9 w-24" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function MenuPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | "all">("all");
  const { totalItems, totalAmount } = useCart();

  const { data: menuItems = [], isLoading } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu"],
  });

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Menu Kantin</h1>
            <p className="text-muted-foreground">Pilih makanan favoritmu</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari menu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
                data-testid="input-search-menu"
              />
            </div>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden">
                  <Filter className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>Filter Kategori</SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-2">
                  <Button
                    variant={selectedCategory === "all" ? "default" : "ghost"}
                    className="w-full justify-start"
                    onClick={() => setSelectedCategory("all")}
                  >
                    Semua
                  </Button>
                  {menuCategories.map((category) => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "ghost"}
                      className="w-full justify-start"
                      onClick={() => setSelectedCategory(category)}
                    >
                      {categoryLabels[category]}
                    </Button>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="flex gap-6">
          <aside className="hidden md:block w-48 shrink-0">
            <div className="sticky top-20">
              <h3 className="font-semibold text-foreground mb-3">Kategori</h3>
              <div className="space-y-1">
                <Button
                  variant={selectedCategory === "all" ? "secondary" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setSelectedCategory("all")}
                  data-testid="filter-all"
                >
                  Semua
                </Button>
                {menuCategories.map((category) => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? "secondary" : "ghost"}
                    className="w-full justify-start"
                    onClick={() => setSelectedCategory(category)}
                    data-testid={`filter-${category}`}
                  >
                    {categoryLabels[category]}
                  </Button>
                ))}
              </div>
            </div>
          </aside>

          <main className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <MenuSkeleton key={i} />
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  Tidak ada menu ditemukan
                </h3>
                <p className="text-muted-foreground">
                  Coba ubah kata kunci pencarian atau filter kategori
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.map((item) => (
                  <MenuItemCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </main>
        </div>

        {totalItems > 0 && (
          <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96">
            <Card className="bg-primary text-primary-foreground">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{totalItems} item</p>
                  <p className="text-sm opacity-90">{formatPrice(totalAmount)}</p>
                </div>
                <Button
                  variant="secondary"
                  asChild
                  data-testid="button-view-cart"
                >
                  <a href="/cart">
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Lihat Keranjang
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
