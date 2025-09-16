export interface Category {
  id: string
  name: string
  description?: string
  createdAt: Date
  updatedAt?: Date
}

export interface Subcategory {
  id: string
  name: string
  description?: string
  categoryId: string
  category?: Category
  createdAt: Date
  updatedAt?: Date
}

export interface Product {
  id: string
  name: string
  description?: string
  sku: string
  purchasePrice: number
  salePrice: number
  markup: number
  stock: number
  minStock: number
  categoryId: string
  subcategoryId: string
  category?: Category
  subcategory?: Subcategory
  color?: string
  model?: string // Nuevo campo para el modelo del celular
  createdAt: Date
  updatedAt: Date
}

export interface Sale {
  id: string
  productId: string
  product?: Product
  quantity: number
  unitPrice: number
  totalPrice: number
  customerName?: string
  customerEmail?: string
  saleDate: Date
  notes?: string
}

export interface SaleItem {
  productId: string
  product?: Product
  quantity: number
  unitPrice: number
  totalPrice: number
}

export interface Model {
  id: string
  name: string
  brand: string
  createdAt: Date
  updatedAt: Date
}
