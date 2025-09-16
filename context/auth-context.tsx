"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { signInUser, signUpUser, resetUserPassword, type User } from "@/lib/supabase"

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signUp: (email: string, password: string, name?: string) => Promise<{ success: boolean; error?: string }>
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>
  signOut: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Verificar si hay una sesión guardada
    const savedUser = localStorage.getItem("user")
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (error) {
        localStorage.removeItem("user")
      }
    }
    setLoading(false)
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      const { user: authUser, error } = await signInUser(email, password)

      if (error || !authUser) {
        return { success: false, error: error || "Error al iniciar sesión" }
      }

      setUser(authUser)
      localStorage.setItem("user", JSON.stringify(authUser))
      return { success: true }
    } catch (error) {
      return { success: false, error: "Error al iniciar sesión" }
    }
  }

  const signUp = async (email: string, password: string, name?: string) => {
    try {
      const { user: authUser, error } = await signUpUser(email, password, name)

      if (error || !authUser) {
        return { success: false, error: error || "Error al registrar usuario" }
      }

      setUser(authUser)
      localStorage.setItem("user", JSON.stringify(authUser))
      return { success: true }
    } catch (error) {
      return { success: false, error: "Error al registrar usuario" }
    }
  }

  const resetPassword = async (email: string) => {
    try {
      const { error } = await resetUserPassword(email)

      if (error) {
        return { success: false, error }
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: "Error al enviar email de recuperación" }
    }
  }

  const signOut = () => {
    setUser(null)
    localStorage.removeItem("user")
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, resetPassword, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
