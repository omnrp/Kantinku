import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { ShoppingCart, Menu, X, User, LogOut, UtensilsCrossed } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { totalItems } = useCart();
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDashboardLink = () => {
    if (!user) return "/menu";
    switch (user.role) {
      case "master_admin":
        return "/master-admin";
      case "admin":
        return "/admin";
      case "seller":
        return "/seller";
      default:
        return "/menu";
    }
  };

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          <Link href="/" className="flex items-center gap-2" data-testid="link-home">
            <UtensilsCrossed className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold text-foreground">Kantiku</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {isAuthenticated && (
              <>
                <Link href="/menu" data-testid="link-menu">
                  <Button variant={location === "/menu" ? "secondary" : "ghost"}>
                    Menu
                  </Button>
                </Link>
                {(user?.role === "student" || user?.role === "lecturer") && (
                  <Link href="/orders" data-testid="link-orders">
                    <Button variant={location === "/orders" ? "secondary" : "ghost"}>
                      Pesanan Saya
                    </Button>
                  </Link>
                )}
                {user?.role === "seller" && (
                  <Link href="/seller" data-testid="link-seller-dashboard">
                    <Button variant={location === "/seller" ? "secondary" : "ghost"}>
                      Dashboard Seller
                    </Button>
                  </Link>
                )}
                {user?.role === "admin" && (
                  <Link href="/admin" data-testid="link-admin-dashboard">
                    <Button variant={location === "/admin" ? "secondary" : "ghost"}>
                      Dashboard Admin
                    </Button>
                  </Link>
                )}
                {user?.role === "master_admin" && (
                  <Link href="/master-admin" data-testid="link-master-admin-dashboard">
                    <Button variant={location === "/master-admin" ? "secondary" : "ghost"}>
                      Master Admin
                    </Button>
                  </Link>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {isAuthenticated && (user?.role === "student" || user?.role === "lecturer") && (
              <Link href="/cart" data-testid="link-cart">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="h-5 w-5" />
                  {totalItems > 0 && (
                    <Badge
                      className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                      variant="default"
                    >
                      {totalItems}
                    </Badge>
                  )}
                </Button>
              </Link>
            )}

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid="button-user-menu">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{user?.role?.replace("_", " ")}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Keluar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link href="/login" data-testid="link-login">
                  <Button variant="ghost">Masuk</Button>
                </Link>
                <Link href="/register" data-testid="link-register">
                  <Button>Daftar</Button>
                </Link>
              </div>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col gap-2">
              {isAuthenticated ? (
                <>
                  <Link href="/menu" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Menu
                    </Button>
                  </Link>
                  {(user?.role === "student" || user?.role === "lecturer") && (
                    <Link href="/orders" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start">
                        Pesanan Saya
                      </Button>
                    </Link>
                  )}
                  <Link href={getDashboardLink()} onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">
                      Dashboard
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-destructive"
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Keluar
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="ghost" className="w-full">
                      Masuk
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full">Daftar</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
