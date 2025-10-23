"use client";

import { Loader } from "@/components/loader";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import {
  BarChart3,
  Calendar,
  Dumbbell,
  LogOut,
  Menu,
  Plus,
  Settings,
  Users,
  X,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMediaQuery } from "@/lib/hooks/use-media-query";

interface AdminSidebarProps {
  currentPath?: string;
}

interface SidebarHeaderProps {
  showSubtitle?: boolean;
}

function SidebarHeader({ showSubtitle = true }: SidebarHeaderProps) {
  return (
    <div className="flex items-center gap-2">
      <Dumbbell className="h-8 w-8 text-primary" />
      <div>
        <h1 className="text-xl font-bold text-primary">Power Gym</h1>
        {showSubtitle && (
          <p className="text-sm text-muted-foreground">Panel Admin</p>
        )}
      </div>
    </div>
  );
}

interface MenuItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
  active: boolean;
}

interface SidebarNavigationProps {
  menuItems: MenuItem[];
  handleNavigation: (href: string) => void;
}

function SidebarNavigation({
  menuItems,
  handleNavigation,
}: SidebarNavigationProps) {
  return (
    <nav className="flex-1 p-4">
      <div className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.href}
              variant={item.active ? "default" : "ghost"}
              className="w-full justify-start gap-2"
              onClick={() => handleNavigation(item.href)}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Button>
          );
        })}
      </div>

      <div className="mt-6">
        <Button
          className="w-full gap-2"
          onClick={() => handleNavigation("/admin/events/new")}
        >
          <Plus className="h-4 w-4" />
          Crear Evento
        </Button>
      </div>
    </nav>
  );
}

interface SidebarFooterProps {
  handleLogout: () => void;
  isLoggingOut: boolean;
}

function SidebarFooter({ handleLogout, isLoggingOut }: SidebarFooterProps) {
  return (
    <div className="p-4 border-t">
      <Button
        variant="outline"
        className="w-full gap-2 bg-transparent"
        onClick={handleLogout}
        disabled={isLoggingOut}
      >
        <LogOut className="h-4 w-4" />
        {isLoggingOut ? "Cerrando..." : "Cerrar Sesión"}
      </Button>
    </div>
  );
}

export function AdminSidebar({ currentPath }: AdminSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isMobile = !useMediaQuery("(min-width: 768px)"); // md breakpoint
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  // Reset isNavigating when pathname changes (navigation completed)
  useEffect(() => {
    setIsNavigating(false);
  }, [pathname]);

  const handleNavigation = (href: string) => {
    // Don't navigate if already on the target page
    if (pathname === href) {
      return;
    }
    setIsNavigating(true);
    setIsMobileMenuOpen(false);
    router.push(href);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  const menuItems = [
    {
      icon: BarChart3,
      label: "Dashboard",
      href: "/admin/dashboard",
      active: currentPath === "/admin/dashboard",
    },
    {
      icon: Calendar,
      label: "Eventos",
      href: "/admin/events",
      active: currentPath === "/admin/events",
    },
    {
      icon: Users,
      label: "Inscripciones",
      href: "/admin/registrations",
      active: currentPath === "/admin/registrations",
    },
    {
      icon: Settings,
      label: "Configuración",
      href: "/admin/settings",
      active: currentPath === "/admin/settings",
    },
  ];

  return (
    <>
      {isMobile ? (
        <>
          <div className="fixed top-0 left-0 right-0 z-40 bg-white border-b">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-2">
                <Dumbbell className="h-6 w-6 text-primary" />
                <h1 className="text-lg font-bold text-primary">Power Gym</h1>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </Button>
            </div>
          </div>

          {isMobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-50"
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}

          <div
            className={`fixed inset-0 z-50 bg-card transform transition-transform duration-300 ${
              isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between p-6 border-b">
                <SidebarHeader />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <X className="h-6 w-6" />
                </Button>
              </div>

              <SidebarNavigation
                menuItems={menuItems}
                handleNavigation={handleNavigation}
              />

              <SidebarFooter
                handleLogout={handleLogout}
                isLoggingOut={isLoggingOut}
              />
            </div>
          </div>
        </>
      ) : (
        <div className="h-full w-64 flex-col bg-card border-r flex">
          <div className="p-6 border-b">
            <SidebarHeader />
          </div>

          <SidebarNavigation
            menuItems={menuItems}
            handleNavigation={handleNavigation}
          />

          <SidebarFooter
            handleLogout={handleLogout}
            isLoggingOut={isLoggingOut}
          />
        </div>
      )}

      {isNavigating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Loader />
        </div>
      )}
    </>
  );
}
