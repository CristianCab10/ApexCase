import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos para las tablas personalizadas
export interface DatabaseCategory {
  id: string
  name: string
  description?: string
  created_at: string
  updated_at: string
}

export interface DatabaseSubcategory {
  id: string
  name: string
  description?: string
  category_id: string
  created_at: string
  updated_at: string
}

export interface DatabaseProduct {
  id: string
  name: string
  description?: string
  sku: string
  purchase_price: number
  sale_price: number
  markup: number
  stock: number
  min_stock: number
  category_id: string
  subcategory_id: string
  color?: string
  model?: string
  created_at: string
  updated_at: string
}

export interface DatabaseSale {
  id: string
  product_id: string
  quantity: number
  unit_price: number
  total_price: number
  customer_name?: string
  customer_email?: string
  notes?: string
  sale_date: string
  created_at: string
}

// Tipos para la aplicación
export interface User {
  id: string
  email: string
  created_at: string
}

export interface AuthResponse {
  user: User | null
  error: string | null
}

// ----------- AUTENTICACIÓN CON SUPABASE AUTH -----------

// Registro de usuario
export async function signUpUser(email: string, password: string): Promise<AuthResponse> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) return { user: null, error: error.message }

    return {
      user: data.user
        ? {
            id: data.user.id,
            email: data.user.email!,
            created_at: data.user.created_at!,
          }
        : null,
      error: null,
    }
  } catch (error) {
    return { user: null, error: "Error al registrar usuario" }
  }
}

// Login de usuario
export async function signInUser(email: string, password: string): Promise<AuthResponse> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) return { user: null, error: error.message }

    return {
      user: data.user
        ? {
            id: data.user.id,
            email: data.user.email!,
            created_at: data.user.created_at!,
          }
        : null,
      error: null,
    }
  } catch (error) {
    return { user: null, error: "Error al iniciar sesión" }
  }
}

// Enviar email de recuperación de contraseña
export async function resetUserPassword(email: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })

    if (error) return { error: error.message }
    return { error: null }
  } catch (error) {
    return { error: "Error al procesar la solicitud de recuperación" }
  }
}

// Actualizar contraseña después del reset
export async function updateUserPassword(newPassword: string): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) return { error: error.message }
    return { error: null }
  } catch (error) {
    return { error: "Error al procesar la actualización de contraseña" }
  }
}

// ----------- CONVERSORES DE TABLAS PERSONALIZADAS -----------

export const convertDatabaseCategory = (dbCategory: DatabaseCategory) => ({
  id: dbCategory.id,
  name: dbCategory.name,
  description: dbCategory.description,
  createdAt: new Date(dbCategory.created_at),
  updatedAt: new Date(dbCategory.updated_at),
})

export const convertDatabaseSubcategory = (dbSubcategory: DatabaseSubcategory) => ({
  id: dbSubcategory.id,
  name: dbSubcategory.name,
  description: dbSubcategory.description,
  categoryId: dbSubcategory.category_id,
  createdAt: new Date(dbSubcategory.created_at),
  updatedAt: new Date(dbSubcategory.updated_at),
})

export const convertDatabaseProduct = (dbProduct: DatabaseProduct) => ({
  id: dbProduct.id,
  name: dbProduct.name,
  description: dbProduct.description,
  sku: dbProduct.sku,
  purchasePrice: dbProduct.purchase_price,
  salePrice: dbProduct.sale_price,
  markup: dbProduct.markup,
  stock: dbProduct.stock,
  minStock: dbProduct.min_stock,
  categoryId: dbProduct.category_id,
  subcategoryId: dbProduct.subcategory_id,
  color: dbProduct.color,
  model: dbProduct.model,
  createdAt: new Date(dbProduct.created_at),
  updatedAt: new Date(dbProduct.updated_at),
})

export const convertDatabaseSale = (dbSale: DatabaseSale) => ({
  id: dbSale.id,
  productId: dbSale.product_id,
  quantity: dbSale.quantity,
  unitPrice: dbSale.unit_price,
  totalPrice: dbSale.total_price,
  customerName: dbSale.customer_name,
  customerEmail: dbSale.customer_email,
  notes: dbSale.notes,
  saleDate: new Date(dbSale.sale_date),
})
