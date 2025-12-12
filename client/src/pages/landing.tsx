import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, CreditCard, MapPin, ShieldCheck, Utensils, Truck } from "lucide-react";
import heroImage from "@assets/generated_images/campus_canteen_hero_image.png";
import { LandingNavbar } from "@/components/landing-navbar";

const features = [
  {
    icon: Utensils,
    title: "Menu Beragam",
    description: "Pilihan makanan dari berbagai penjual kantin kampus",
  },
  {
    icon: Clock,
    title: "Pesan Cepat",
    description: "Proses pemesanan mudah dan cepat dalam hitungan menit",
  },
  {
    icon: CreditCard,
    title: "Bayar Fleksibel",
    description: "COD, transfer bank, e-wallet, atau bayar di kantin",
  },
  {
    icon: MapPin,
    title: "Antar ke Kelas",
    description: "Pesanan diantar langsung ke lokasi kamu di kampus",
  },
  {
    icon: Truck,
    title: "Tracking Real-time",
    description: "Pantau status pesanan dari mulai diproses hingga tiba",
  },
  {
    icon: ShieldCheck,
    title: "Aman & Terpercaya",
    description: "Penjual terverifikasi dengan sistem yang transparan",
  },
];

const steps = [
  { step: "1", title: "Pilih Menu", description: "Jelajahi menu dari berbagai penjual kantin" },
  { step: "2", title: "Pesan & Bayar", description: "Masukkan ke keranjang dan pilih metode pembayaran" },
  { step: "3", title: "Tunggu Pesanan", description: "Pantau status pesanan secara real-time" },
  { step: "4", title: "Nikmati!", description: "Ambil di kantin atau terima di lokasi kamu" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <LandingNavbar />
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#512518]/80 via-[#512518]/60 to-[#512518]/90" />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6" data-testid="text-hero-title">
            Pesan Makanan Kantin
            <br />
            <span className="text-primary">Lebih Mudah</span>
          </h1>
          <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto" data-testid="text-hero-subtitle">
            Kantiku memudahkan mahasiswa dan dosen untuk memesan makanan dari kantin kampus.
            Cepat, mudah, dan bisa diantar ke kelas!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" data-testid="link-hero-register">
              <Button size="lg" className="text-lg px-8">
                Daftar Sekarang
              </Button>
            </Link>
            <Link href="/login" data-testid="link-hero-login">
              <Button size="lg" variant="outline" className="text-lg px-8 bg-white/10 backdrop-blur border-white/30 text-white">
                Masuk
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Kenapa Pilih Kantiku?
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Platform pemesanan makanan kantin kampus yang dirancang khusus untuk kemudahan kamu
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 bg-card" data-testid={`card-feature-${index}`}>
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Cara Kerja Kantiku
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Empat langkah mudah untuk menikmati makanan kantin favoritmu
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((item, index) => (
              <div key={index} className="text-center" data-testid={`step-${index}`}>
                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-primary">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Siap Memesan?
          </h2>
          <p className="text-primary-foreground/90 text-lg mb-8">
            Bergabung dengan ribuan mahasiswa dan dosen yang sudah menggunakan Kantiku
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" data-testid="link-cta-register">
              <Button size="lg" variant="secondary" className="text-lg px-8">
                Daftar Gratis
              </Button>
            </Link>
            <Link href="/menu" data-testid="link-cta-menu">
              <Button size="lg" variant="outline" className="text-lg px-8 border-primary-foreground/30 text-primary-foreground bg-primary-foreground/10">
                Lihat Menu
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="py-8 px-4 bg-background border-t">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-muted-foreground">
            &copy; 2024 Kantiku. Semua hak dilindungi.
          </p>
        </div>
      </footer>
    </div>
  );
}
