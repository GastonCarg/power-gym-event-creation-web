"use client"

import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Calendar, Users, BarChart3, Settings, LogOut, Dumbbell, Plus, Menu, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

interface AdminSidebarProps {
  currentPath?: string
}

export function AdminSidebar({ currentPath }: AdminSidebarProps) {
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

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
  ]

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b">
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

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-50"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu */}
      <div
        className={`md:hidden fixed inset-0 z-50 bg-card transform transition-transform duration-300 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Mobile Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center gap-2">
              <Dumbbell className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-xl font-bold text-primary">Power Gym</h1>
                <p className="text-sm text-muted-foreground">Panel Admin</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X className="h-6 w-6" />
            </Button>
          </div>

          {/* Mobile Navigation */}
          <nav className="flex-1 p-4">
            <div className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon
                return (
                  <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant={item.active ? "default" : "ghost"} className="w-full justify-start gap-2">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                )
              })}
            </div>

            <div className="mt-6">
              <Link href="/admin/events/new" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="w-full gap-2">
                  <Plus className="h-4 w-4" />
                  Crear Evento
                </Button>
              </Link>
            </div>
          </nav>

          {/* Mobile Footer */}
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
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full w-64 flex-col bg-card border-r">
        {/* Header */}
        <div className="flex items-center gap-2 p-6 border-b">
          <Dumbbell className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-xl font-bold text-primary">Power Gym</h1>
            <p className="text-sm text-muted-foreground">Panel Admin</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <div className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <Link key={item.href} href={item.href}>
                  <Button variant={item.active ? "default" : "ghost"} className="w-full justify-start gap-2">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </div>

          <div className="mt-6">
            <Link href="/admin/events/new">
              <Button className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Crear Evento
              </Button>
            </Link>
          </div>
        </nav>

        {/* Footer */}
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
      </div>
    </>
  )
}
