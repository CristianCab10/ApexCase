"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useAuth } from "@/context/auth-context"
import { useTheme } from "@/context/theme-context"
import { LogOut, User, Sun, Moon, ChevronDown } from "lucide-react"

export function AppHeader() {
  const { user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [showUserMenu, setShowUserMenu] = useState(false)

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Apex Case</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">Gestión completa de stock y ventas</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Botón de tema */}
          <Button variant="outline" size="sm" onClick={toggleTheme} className="flex items-center gap-2 bg-transparent">
            {theme === "light" ? (
              <>
                <Moon className="h-4 w-4" />
                <span className="hidden sm:inline">Oscuro</span>
              </>
            ) : (
              <>
                <Sun className="h-4 w-4" />
                <span className="hidden sm:inline">Claro</span>
              </>
            )}
          </Button>

          {/* Menú de usuario */}
          <div className="relative">
            <Button
              variant="outline"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2"
            >
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">{user?.email}</span>
              <ChevronDown className="h-4 w-4" />
            </Button>

            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
                <Card className="absolute right-0 top-full mt-2 w-48 p-2 z-20 shadow-lg">
                  <div className="space-y-1">
                    <div className="px-3 py-2 text-sm">
                      <p className="font-medium text-gray-900 dark:text-white">{user?.name || "Usuario"}</p>
                      <p className="text-gray-600 dark:text-gray-400 truncate">{user?.email}</p>
                    </div>
                    <hr className="border-gray-200 dark:border-gray-700" />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={signOut}
                      className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Cerrar Sesión
                    </Button>
                  </div>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
