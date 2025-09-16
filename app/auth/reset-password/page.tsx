"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { supabase, updateUserPassword } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import Swal from "sweetalert2"

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [sessionReady, setSessionReady] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Verificamos si hay una sesión de recuperación activa
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession()
      if (data.session) {
        setSessionReady(true)
      }
    }
    checkSession()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Las contraseñas no coinciden",
      })
      return
    }

    setLoading(true)
    const { error } = await updateUserPassword(password)

    if (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error,
      })
    } else {
      Swal.fire({
        icon: "success",
        title: "Contraseña actualizada",
        text: "Tu contraseña fue actualizada correctamente",
        timer: 2000,
        showConfirmButton: false,
      })
      setTimeout(() => {
        router.push("/")
      }, 2000)
    }
    setLoading(false)
  }

  if (!sessionReady) {
    return <p className="text-center mt-10">Verificando sesión...</p>
  }

  return (
    <div className="flex items-center justify-center h-screen">
      <Card className="w-[400px]">
        <CardHeader>
          <CardTitle>Restablecer contraseña</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              type="password"
              placeholder="Nueva contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Confirmar contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <Button type="submit" disabled={loading}>
              {loading ? "Actualizando..." : "Actualizar contraseña"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
