"use client"

import { Loader2 } from "lucide-react"

export function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center">
        <div className="mb-4">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Cargando Sistema</h2>
        <p className="text-gray-600 dark:text-gray-400">Verificando autenticación...</p>
      </div>
    </div>
  )
}
