import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Database,
  PlusCircle,
  MessageSquare,
  BarChart3,
  History,
  MessageCircle,
  GitPullRequest,
  Settings,
  Menu,
  Bell,
  Search,
  LogOut,
  ChevronLeft,
  Radio,
  BookOpen,
  Zap,
  Inbox
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const NAV_ITEMS = [
  { name: "Overview", href: "/app", icon: LayoutDashboard },
  { name: "Dashboards", href: "/app/dashboards", icon: BarChart3 },
  { name: "My Products", href: "/app/products", icon: Database },
  { name: "Catalog", href: "/app/catalog", icon: BookOpen },
  { name: "Tracked Dashboards", href: "/app/subscriptions", icon: Radio },
  { name: "Event Intelligence", href: "/app/events", icon: Zap },
  { name: "New Data Product", href: "/app/new", icon: PlusCircle, highlight: true },
  { name: "AI Chat", href: "/app/chat", icon: MessageSquare },
  { name: "History", href: "/app/history", icon: History },
  { name: "Data Requests", href: "/app/requests", icon: GitPullRequest },
  { name: "Feedback", href: "/app/feedback", icon: MessageCircle },
];

const ADMIN_NAV_ITEMS = [
  { name: "Feedback Inbox", href: "/app/admin/feedback", icon: Inbox },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden">
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="hidden md:flex flex-col bg-white border-r border-slate-200/60 z-20 whitespace-nowrap"
          >
            <div className="p-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold font-display">
                M
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-slate-900">
                MacroPlatform
              </span>
            </div>

            <div className="px-6 pb-4">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="text-xs text-slate-500 font-medium mb-1">Current Workspace</p>
                <p className="text-sm font-bold text-slate-900 truncate">{user?.org}</p>
                <div className="mt-2 flex items-center gap-2">
                  <Badge variant="secondary" className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100 text-[10px]">
                    {user?.role}
                  </Badge>
                  {user?.kycStatus === 'approved' && (
                    <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-200">
                      KYC Verified
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const isActive = location === item.href || (item.href !== '/app' && location.startsWith(item.href));
                return (
                  <Link key={item.name} href={item.href}>
                    <span className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer
                      ${isActive
                        ? "bg-indigo-50 text-primary"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}
                      ${item.highlight ? "mt-4 mb-2 bg-indigo-600 text-white hover:bg-indigo-700 hover:text-white shadow-md shadow-indigo-200" : ""}
                    `}>
                      <item.icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-slate-400"} ${item.highlight ? "text-white" : ""}`} />
                      {item.name}
                    </span>
                  </Link>
                );
              })}

              {user?.role === 'admin' && (
                <>
                  <div className="mt-4 mb-1 px-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Admin</span>
                  </div>
                  {ADMIN_NAV_ITEMS.map((item) => {
                    const isActive = location === item.href || location.startsWith(item.href);
                    return (
                      <Link key={item.name} href={item.href}>
                        <span className={`
                          flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer
                          ${isActive
                            ? "bg-indigo-50 text-primary"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}
                        `}>
                          <item.icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-slate-400"}`} />
                          {item.name}
                        </span>
                      </Link>
                    );
                  })}
                </>
              )}
            </nav>

            <div className="p-4 mt-auto border-t border-slate-100">
              <Link href="/app/settings">
                <span className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer">
                  <Settings className="w-4 h-4 text-slate-400" />
                  Settings & Profile
                </span>
              </Link>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-4 lg:px-8 z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)} className="hidden md:flex text-slate-500">
              {sidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden text-slate-500">
              <Menu className="w-5 h-5" />
            </Button>

            <div className="relative hidden md:block w-64 lg:w-96">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search indicators, products, models..."
                className="pl-9 bg-slate-50/50 border-slate-200 focus-visible:ring-primary/20 rounded-full h-9"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Button variant="ghost" size="icon" className="relative text-slate-500">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9 border border-slate-200">
                    <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || 'User'}&backgroundColor=3b82f6`} alt={user?.name} />
                    <AvatarFallback>{user?.name?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setLocation('/app/settings')} className="cursor-pointer">
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuItem className="text-red-600 cursor-pointer focus:bg-red-50 focus:text-red-600" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="flex-1 overflow-auto">
          <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={location}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
