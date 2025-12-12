import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UtensilsCrossed } from "lucide-react";

export function LandingNavbar() {
  return (
    <nav className="absolute top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          <Link href="/" className="flex items-center gap-2" data-testid="link-home">
            <UtensilsCrossed className="h-8 w-8 text-white" />
            <span className="text-xl font-bold text-white">Kantiku</span>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" data-testid="link-nav-login">
              <Button variant="ghost" className="text-white border-white/30 bg-white/10 backdrop-blur">
                Masuk
              </Button>
            </Link>
            <Link href="/register" data-testid="link-nav-register">
              <Button className="bg-white text-primary">
                Daftar
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
