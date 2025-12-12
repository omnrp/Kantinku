import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { CartProvider } from "@/lib/cart-context";
import { Navbar } from "@/components/navbar";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import MenuPage from "@/pages/menu";
import CartPage from "@/pages/cart";
import CheckoutPage from "@/pages/checkout";
import OrdersPage from "@/pages/orders";
import OrderDetailPage from "@/pages/order-detail";
import SellerDashboard from "@/pages/seller-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import MasterAdminDashboard from "@/pages/master-admin-dashboard";

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <LoginPage />;
  }
  
  if (roles && user && !roles.includes(user.role)) {
    return <NotFound />;
  }
  
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/menu">
        <ProtectedRoute>
          <MenuPage />
        </ProtectedRoute>
      </Route>
      <Route path="/cart">
        <ProtectedRoute roles={["student", "lecturer"]}>
          <CartPage />
        </ProtectedRoute>
      </Route>
      <Route path="/checkout">
        <ProtectedRoute roles={["student", "lecturer"]}>
          <CheckoutPage />
        </ProtectedRoute>
      </Route>
      <Route path="/orders">
        <ProtectedRoute roles={["student", "lecturer"]}>
          <OrdersPage />
        </ProtectedRoute>
      </Route>
      <Route path="/order/:id">
        <ProtectedRoute roles={["student", "lecturer"]}>
          <OrderDetailPage />
        </ProtectedRoute>
      </Route>
      <Route path="/seller">
        <ProtectedRoute roles={["seller"]}>
          <SellerDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/admin">
        <ProtectedRoute roles={["admin", "master_admin"]}>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/master-admin">
        <ProtectedRoute roles={["master_admin"]}>
          <MasterAdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [location] = useLocation();
  const isLandingPage = location === "/";
  const isAuthPage = location === "/login" || location === "/register";
  
  return (
    <>
      {isAuthenticated && !isLandingPage && !isAuthPage && <Navbar />}
      <Router />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <CartProvider>
            <AppContent />
            <Toaster />
          </CartProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
