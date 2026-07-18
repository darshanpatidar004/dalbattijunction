import React, { useState, useEffect } from "react";
import { Routes, Route, Link, useNavigate, useLocation, Navigate, Outlet } from "react-router-dom";
import { ToastProvider, useToast, Button, Badge } from "./components/ui";

// Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import MenuPortal from "./pages/MenuPortal";
import Login from "./pages/Login";
import POS from "./pages/POS";
import Dashboard from "./pages/Dashboard";
import MenuManagement from "./pages/MenuManagement";
import TableManagement from "./pages/TableManagement";
import CustomerManagement from "./pages/CustomerManagement";
import InventoryManagement from "./pages/InventoryManagement";
import WebsiteContentManagement from "./pages/WebsiteContentManagement";
import QRGenerator from "./pages/QRGenerator";
import UserManagement from "./pages/UserManagement";
import Reservations from "./pages/Reservations";

// Icons
import { LayoutDashboard, ShoppingCart, Utensils, TableProperties, Users, ClipboardList, Settings, QrCode, LogOut, Sun, Moon, Menu, X, Shield, Calendar, Crown } from "lucide-react";

// ==================== AUTH GUARD ====================
function RequireAuth({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const token = localStorage.getItem("access_token");
  const role = localStorage.getItem("user_role");
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace /> as any;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return <Navigate to="/login" replace /> as any;
  }

  return children as any;
}

// ==================== MAIN COMPONENT ====================
export default function App() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Toggle Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  return (
    <ToastProvider>
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors duration-300">
        <Routes>
          {/* Public Website Routes */}
          <Route path="/" element={<WebsiteLayout darkMode={darkMode} setDarkMode={setDarkMode} mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="menu" element={<MenuPortal />} />
            <Route path="contact" element={<Contact />} />
          </Route>

          {/* Login Route */}
          <Route path="/login" element={<Login />} />

          {/* Protected POS Cashier Route */}
          <Route path="/pos" element={
            <RequireAuth allowedRoles={["Super Admin", "Manager", "Cashier"]}>
              <div className="flex flex-col min-h-screen">
                <header className="h-16 border-b border-border bg-card px-4 flex items-center justify-between sticky top-0 z-40 shadow-sm">
                  <div className="flex items-center gap-4">
                    <span className="font-black text-primary tracking-wider text-lg flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5" /> POS Counter
                    </span>
                    <Badge variant="outline">Cashier Terminal</Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    {localStorage.getItem("user_role") !== "Cashier" && (
                      <Link to="/admin/dashboard">
                        <Button size="sm" variant="outline">Admin Panel</Button>
                      </Link>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => setDarkMode(!darkMode)} className="rounded-full cursor-pointer">
                      {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </Button>
                    <LogoutButton />
                  </div>
                </header>
                <main className="flex-1 overflow-hidden bg-background">
                  <POS />
                </main>
              </div>
            </RequireAuth>
          } />

          {/* Protected Admin Routes */}
          <Route path="/admin/*" element={
            <RequireAuth allowedRoles={["Super Admin", "Manager", "Cashier"]}>
              <AdminLayout darkMode={darkMode} setDarkMode={setDarkMode} />
            </RequireAuth>
          } />
        </Routes>
      </div>
    </ToastProvider>
  );
}

// ==================== LOGOUT BUTTON ====================
function LogoutButton() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };
  return (
    <Button variant="ghost" size="icon" onClick={handleLogout} title="Log Out" className="rounded-full text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer">
      <LogOut className="h-4 w-4" />
    </Button>
  );
}

// ==================== WEBSITE LAYOUT ====================
interface LayoutProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (val: boolean) => void;
}
function WebsiteLayout({ darkMode, setDarkMode, mobileOpen, setMobileOpen }: LayoutProps) {
  return (
    <div className="flex flex-col min-h-screen dbj-public-shell">
      {/* Header */}
      <header className="dbj-header fixed top-0 left-0 right-0 z-50">
        <Link to="/" className="dbj-brand">
          <img src="/uploads/dbj-mascot.jpeg" alt="Dal Bati Junction" />
          <span>Dal Bati <i>Junction</i></span>
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden md:flex gap-7 text-sm font-semibold dbj-nav">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <Link to="/about" className="hover:text-primary transition-colors">About Us</Link>
          <Link to="/menu" className="hover:text-primary transition-colors">Menu</Link>
          <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link to="/login">
            <Button size="sm" className="dbj-order-button">Staff Login</Button>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-3 md:hidden">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)} className="text-white">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-30 bg-[#201006]/95 text-white backdrop-blur-md pt-24 px-6 flex flex-col gap-6 text-lg font-bold text-center">
          <Link to="/" onClick={() => setMobileOpen(false)} className="hover:text-primary">Home</Link>
          <Link to="/about" onClick={() => setMobileOpen(false)} className="hover:text-primary">About Us</Link>
          <Link to="/menu" onClick={() => setMobileOpen(false)} className="hover:text-primary">Menu</Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)} className="hover:text-primary">Contact</Link>
          <hr className="border-border my-2" />
          <Link to="/login" onClick={() => setMobileOpen(false)}>
            <Button className="w-full">Staff Login</Button>
          </Link>
        </div>
      )}

      {/* Main Content with top margin to account for fixed header */}
      <main className="flex-1 pt-[76px]">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="dbj-footer py-12 px-6">
        <div className="dbj-container grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div className="space-y-3">
            <h4 className="dbj-footer-brand">Dal Bati <i>Junction</i></h4>
            <p>Serving authentic Rajasthani flavours with love, tradition and generous ghee.</p>
          </div>
          <div className="space-y-3">
            <h4>Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="hover:text-primary">Home Landing Page</Link></li>
              <li><Link to="/about" className="hover:text-primary">Our Chef & History</Link></li>
              <li><Link to="/menu" className="hover:text-primary">Menu</Link></li>
              <li><Link to="/contact" className="hover:text-primary">Reservations & Locations</Link></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4>Visit Us</h4>
            <p className="leading-relaxed">
              Every day: 11:00 AM - 11:00 PM <br />
              Catering Booking: Open 24/7 online.
            </p>
          </div>
        </div>
        <div className="dbj-container mt-8 pt-6 border-t border-white/15 text-center text-xs text-white/55">
          © {new Date().getFullYear()} Dal Bati Junction. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}

// ==================== ADMIN LAYOUT ====================
function AdminLayout({ darkMode, setDarkMode }: { darkMode: boolean; setDarkMode: (val: boolean) => void }) {
  const location = useLocation();
  const role = localStorage.getItem("user_role");
  const name = localStorage.getItem("user_name");
  
  // Mobile drawer state
  const [mobileOpen, setMobileOpen] = useState(false);

  // Sidebar Links
  const links = [
    { name: "Dashboard", path: "dashboard", icon: LayoutDashboard, roles: ["Super Admin"] },
    { name: "Menu Management", path: "menu", icon: Utensils, roles: ["Super Admin", "Manager"] },
    { name: "Table Management", path: "tables", icon: TableProperties, roles: ["Super Admin", "Manager"] },
    { name: "Reservations", path: "reservations", icon: Calendar, roles: ["Super Admin", "Manager", "Cashier"] },
    { name: "Customer Database", path: "customers", icon: Users, roles: ["Super Admin"] },
    { name: "Website Content", path: "website", icon: Settings, roles: ["Super Admin"] },
    { name: "QR Generator", path: "qr", icon: QrCode, roles: ["Super Admin", "Manager"] },
    { name: "System Users", path: "users", icon: Shield, roles: ["Super Admin"] },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-background">
      {/* Mobile Header (Hidden on Desktop) */}
      <div className="md:hidden h-16 border-b border-border bg-card flex items-center justify-between px-4 sticky top-0 z-40 shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 hover:bg-muted rounded-md focus:outline-none text-foreground cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="font-black text-primary tracking-wider text-sm flex items-center gap-1.5">
            <Crown className="h-4.5 w-4.5" /> DBJ Admin
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setDarkMode(!darkMode)} className="rounded-full cursor-pointer h-9 w-9">
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <LogoutButton />
        </div>
      </div>

      {/* Mobile Drawer (Hidden on Desktop) */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 bottom-0 z-30 bg-background/95 backdrop-blur-md p-4 flex flex-col border-b border-border animate-fade-in">
          <div className="p-3 border-b border-border/40 bg-muted/15 rounded-lg mb-4 space-y-1 shrink-0">
            <div className="font-bold text-sm text-foreground">{name}</div>
            <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{role}</div>
          </div>
          <nav className="flex-1 space-y-2 overflow-y-auto">
            {links
              .filter((l) => role && l.roles.includes(role))
              .map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname.includes(link.path);
                return (
                  <Link
                    key={link.path}
                    to={`/admin/${link.path}`}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-md transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    {link.name}
                  </Link>
                );
              })}
            
            <Link
              to="/pos"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-md text-green-600 dark:text-green-400 hover:bg-muted transition-colors border border-dashed border-green-200 dark:border-green-950/40"
            >
              <ShoppingCart className="h-4.5 w-4.5" />
              POS Terminal ➔
            </Link>
          </nav>
        </div>
      )}

      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex w-64 border-r border-border bg-card flex-col shrink-0">
        <div className="h-16 border-b border-border px-6 flex items-center justify-between shrink-0">
          <span className="font-black text-primary tracking-wider text-base flex items-center gap-1.5">
            <Crown className="h-5 w-5" /> DBJ Admin
          </span>
        </div>

        {/* Profile Card */}
        <div className="p-4 border-b border-border/40 bg-muted/15 shrink-0 space-y-1">
          <div className="font-bold text-sm text-foreground">{name}</div>
          <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{role}</div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {links
            .filter((l) => role && l.roles.includes(role))
            .map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname.includes(link.path);
              return (
                <Link
                  key={link.path}
                  to={`/admin/${link.path}`}
                  className={`flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-md transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {link.name}
                </Link>
              );
            })}
          
          <Link
            to="/pos"
            className="flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-md text-green-600 dark:text-green-400 hover:bg-muted transition-colors"
          >
            <ShoppingCart className="h-4.5 w-4.5" />
            POS Terminal ➔
          </Link>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border/50 flex items-center justify-between shrink-0">
          <Button variant="ghost" size="icon" onClick={() => setDarkMode(!darkMode)} className="rounded-full cursor-pointer">
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <LogoutButton />
        </div>
      </aside>

      {/* Main Admin Work Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Desktop-only sub-header (Hidden on Mobile) */}
        <header className="hidden md:flex h-16 border-b border-border bg-card px-6 items-center justify-between shrink-0 shadow-sm">
          <div className="text-sm font-semibold text-muted-foreground">
            Role: <Badge variant="outline" className="ml-1 uppercase text-[10px]">{role}</Badge>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground">Server Session Status: Active</span>
          </div>
        </header>

        {/* Nested Routing Area */}
        <main className="flex-1 overflow-y-auto bg-background/50">
          <Routes>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="menu" element={<MenuManagement />} />
            <Route path="tables" element={<TableManagement />} />
            <Route path="reservations" element={<Reservations />} />
            <Route path="customers" element={<CustomerManagement />} />
            <Route path="website" element={<WebsiteContentManagement />} />
            <Route path="qr" element={<QRGenerator />} />
            <Route path="users" element={<UserManagement />} />
            {/* Fallback */}
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
