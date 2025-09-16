"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { Category, Subcategory, Product, Sale, Model } from "@/types/inventory"
import {
  supabase,
  convertDatabaseCategory,
  convertDatabaseSubcategory,
  convertDatabaseProduct,
  convertDatabaseSale,
} from "@/lib/supabase"

const convertDatabaseModel = (dbModel: any): Model => ({
  id: dbModel.id,
  name: dbModel.name,
  brand: dbModel.brand,
  createdAt: new Date(dbModel.created_at),
  updatedAt: new Date(dbModel.updated_at),
})

interface InventoryContextType {
  categories: Category[]
  subcategories: Subcategory[]
  products: Product[]
  sales: Sale[]
  models: Model[] // Agregado modelos al contexto
  loading: boolean
  error: string | null
  addCategory: (category: Omit<Category, "id" | "createdAt" | "updatedAt">) => Promise<Category>
  addSubcategory: (subcategory: Omit<Subcategory, "id" | "createdAt" | "updatedAt">) => Promise<Subcategory>
  addProduct: (product: Omit<Product, "id" | "createdAt" | "updatedAt" | "markup">) => Promise<Product>
  addSale: (sale: Omit<Sale, "id" | "saleDate">) => Promise<Sale>
  addModel: (model: Omit<Model, "id" | "createdAt" | "updatedAt">) => Promise<Model> // Agregado función para agregar modelo
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>
  deleteProduct: (id: string) => Promise<void>
  deleteSubcategory: (id: string) => Promise<void>
  deleteCategory: (id: string) => Promise<void>
  deleteModel: (id: string) => Promise<void> // Agregado función para eliminar modelo
  refreshData: () => Promise<void>
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined)

// Función para calcular el markup
const calculateMarkup = (purchasePrice: number, salePrice: number): number => {
  if (purchasePrice <= 0) return 0
  return ((salePrice - purchasePrice) / purchasePrice) * 100
}

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([])
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [sales, setSales] = useState<Sale[]>([])
  const [models, setModels] = useState<Model[]>([]) // Agregado estado para modelos
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Cargar todas las categorías
  const loadCategories = async () => {
    const { data, error } = await supabase.from("categories").select("*").order("name")

    if (error) throw error
    return data.map(convertDatabaseCategory)
  }

  // Cargar todas las subcategorías
  const loadSubcategories = async () => {
    const { data, error } = await supabase.from("subcategories").select("*").order("name")

    if (error) throw error
    return data.map(convertDatabaseSubcategory)
  }

  // Cargar todos los productos
  const loadProducts = async () => {
    const { data, error } = await supabase.from("products").select("*").order("name")

    if (error) throw error
    return data.map(convertDatabaseProduct)
  }

  // Cargar todas las ventas
  const loadSales = async () => {
    const { data, error } = await supabase.from("sales").select("*").order("sale_date", { ascending: false })

    if (error) throw error
    return data.map(convertDatabaseSale)
  }

  const loadModels = async () => {
    try {
      const { data, error } = await supabase
        .from("models")
        .select("*")
        .order("brand", { ascending: true })
        .order("name", { ascending: true })

      if (error) {
        if (error.code === "42P01") {
          // Código de error para tabla no encontrada
          console.warn("Models table does not exist yet. Please run the models migration script.")
          return []
        }
        throw error
      }
      return data.map(convertDatabaseModel)
    } catch (err) {
      console.warn("Could not load models:", err)
      return []
    }
  }

  // Cargar todos los datos
  const loadAllData = async () => {
    try {
      setLoading(true)
      setError(null)

      const [categoriesData, subcategoriesData, productsData, salesData] = await Promise.all([
        loadCategories(),
        loadSubcategories(),
        loadProducts(),
        loadSales(),
      ])

      const modelsData = await loadModels()

      setCategories(categoriesData)
      setSubcategories(subcategoriesData)
      setProducts(productsData)
      setSales(salesData)
      setModels(modelsData)
    } catch (err) {
      console.error("Error loading data:", err)
      setError("Error al cargar los datos. Por favor recarga la página.")
    } finally {
      setLoading(false)
    }
  }

  // Cargar datos al inicializar
  useEffect(() => {
    loadAllData()
  }, [])

  // Agregar categoría
  const addCategory = async (categoryData: Omit<Category, "id" | "createdAt" | "updatedAt">): Promise<Category> => {
    try {
      const { data, error } = await supabase
        .from("categories")
        .insert([
          {
            name: categoryData.name,
            description: categoryData.description,
          },
        ])
        .select()
        .single()

      if (error) throw error

      const newCategory = convertDatabaseCategory(data)
      setCategories((prev) => [...prev, newCategory].sort((a, b) => a.name.localeCompare(b.name)))
      return newCategory
    } catch (err) {
      console.error("Error adding category:", err)
      setError("Error al agregar la categoría")
      throw err
    }
  }

  // Agregar subcategoría
  const addSubcategory = async (
    subcategoryData: Omit<Subcategory, "id" | "createdAt" | "updatedAt">,
  ): Promise<Subcategory> => {
    try {
      const { data, error } = await supabase
        .from("subcategories")
        .insert([
          {
            name: subcategoryData.name,
            description: subcategoryData.description,
            category_id: subcategoryData.categoryId,
          },
        ])
        .select()
        .single()

      if (error) throw error

      const newSubcategory = convertDatabaseSubcategory(data)
      setSubcategories((prev) => [...prev, newSubcategory].sort((a, b) => a.name.localeCompare(b.name)))
      return newSubcategory
    } catch (err) {
      console.error("Error adding subcategory:", err)
      setError("Error al agregar la subcategoría")
      throw err
    }
  }

  // Agregar producto
  const addProduct = async (
    productData: Omit<Product, "id" | "createdAt" | "updatedAt" | "markup">,
  ): Promise<Product> => {
    try {
      // Validar que los valores numéricos estén dentro del rango permitido para NUMERIC(10,2)
      const maxNumericValue = 99999999.99 // Máximo para NUMERIC(10,2)

      if (productData.purchasePrice > maxNumericValue) {
        throw new Error(`El precio de compra no puede exceder $${maxNumericValue.toLocaleString()}`)
      }

      if (productData.salePrice > maxNumericValue) {
        throw new Error(`El precio de venta no puede exceder $${maxNumericValue.toLocaleString()}`)
      }

      const markup = calculateMarkup(productData.purchasePrice, productData.salePrice)

      if (markup > maxNumericValue) {
        throw new Error(`El markup calculado excede el límite permitido`)
      }

      // Preparar datos para inserción
      const insertData: any = {
        name: productData.name,
        description: productData.description,
        sku: productData.sku,
        purchase_price: productData.purchasePrice,
        sale_price: productData.salePrice,
        markup: markup,
        stock: productData.stock,
        min_stock: productData.minStock,
        category_id: productData.categoryId,
        subcategory_id: productData.subcategoryId,
      }

      // Solo agregar color si tiene valor
      if (productData.color) {
        insertData.color = productData.color
      }

      // Solo agregar model si tiene valor
      if (productData.model) {
        insertData.model = productData.model
      }

      const { data, error } = await supabase.from("products").insert([insertData]).select().single()

      if (error) {
        // Proporcionar mensajes de error más específicos
        if (error.code === "42703") {
          throw new Error(
            "La columna 'model' no existe. Por favor ejecuta el script de migración 09-add-model-to-products.sql",
          )
        }
        if (error.code === "22003") {
          throw new Error("Uno de los valores numéricos excede el límite permitido")
        }
        throw error
      }

      const newProduct = convertDatabaseProduct(data)
      setProducts((prev) => [...prev, newProduct])
      return newProduct
    } catch (err) {
      console.error("Error adding product:", err)
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError("Error al agregar el producto")
      }
      throw err
    }
  }

  // Agregar venta
  const addSale = async (saleData: Omit<Sale, "id" | "saleDate">): Promise<Sale> => {
    try {
      const { data, error } = await supabase
        .from("sales")
        .insert([
          {
            product_id: saleData.productId,
            quantity: saleData.quantity,
            unit_price: saleData.unitPrice,
            total_price: saleData.totalPrice,
            customer_name: saleData.customerName,
            customer_email: saleData.customerEmail,
            notes: saleData.notes,
          },
        ])
        .select()
        .single()

      if (error) throw error

      const newSale = convertDatabaseSale(data)
      setSales((prev) => [newSale, ...prev])

      // Actualizar el stock del producto localmente
      setProducts((prev) =>
        prev.map((product) =>
          product.id === saleData.productId
            ? { ...product, stock: product.stock - saleData.quantity, updatedAt: new Date() }
            : product,
        ),
      )

      return newSale
    } catch (err) {
      console.error("Error adding sale:", err)
      setError("Error al registrar la venta")
      throw err
    }
  }

  // Actualizar producto
  const updateProduct = async (id: string, productData: Partial<Product>): Promise<void> => {
    try {
      const updateData: any = {}

      if (productData.name !== undefined) updateData.name = productData.name
      if (productData.description !== undefined) updateData.description = productData.description
      if (productData.sku !== undefined) updateData.sku = productData.sku
      if (productData.purchasePrice !== undefined) updateData.purchase_price = productData.purchasePrice
      if (productData.salePrice !== undefined) updateData.sale_price = productData.salePrice
      if (productData.stock !== undefined) updateData.stock = productData.stock
      if (productData.minStock !== undefined) updateData.min_stock = productData.minStock
      if (productData.categoryId !== undefined) updateData.category_id = productData.categoryId
      if (productData.subcategoryId !== undefined) updateData.subcategory_id = productData.subcategoryId
      if (productData.color !== undefined) updateData.color = productData.color
      if (productData.model !== undefined) updateData.model = productData.model

      // Recalcular markup si se actualizaron los precios
      const currentProduct = products.find((p) => p.id === id)
      if (currentProduct && (productData.purchasePrice !== undefined || productData.salePrice !== undefined)) {
        const purchasePrice = productData.purchasePrice ?? currentProduct.purchasePrice
        const salePrice = productData.salePrice ?? currentProduct.salePrice
        updateData.markup = calculateMarkup(purchasePrice, salePrice)
      }

      const { error } = await supabase.from("products").update(updateData).eq("id", id)

      if (error) throw error

      // Actualizar localmente
      setProducts((prev) =>
        prev.map((product) => (product.id === id ? { ...product, ...productData, updatedAt: new Date() } : product)),
      )
    } catch (err) {
      console.error("Error updating product:", err)
      setError("Error al actualizar el producto")
      throw err
    }
  }

  // Eliminar producto
  const deleteProduct = async (id: string): Promise<void> => {
    try {
      const { error } = await supabase.from("products").delete().eq("id", id)

      if (error) throw error

      setProducts((prev) => prev.filter((product) => product.id !== id))
    } catch (err) {
      console.error("Error deleting product:", err)
      setError("Error al eliminar el producto")
      throw err
    }
  }

  // Eliminar subcategoría
  const deleteSubcategory = async (id: string): Promise<void> => {
    try {
      const { error } = await supabase.from("subcategories").delete().eq("id", id)

      if (error) throw error

      setSubcategories((prev) => prev.filter((sub) => sub.id !== id))
      setProducts((prev) => prev.filter((product) => product.subcategoryId !== id))
    } catch (err) {
      console.error("Error deleting subcategory:", err)
      setError("Error al eliminar la subcategoría")
      throw err
    }
  }

  // Eliminar categoría
  const deleteCategory = async (id: string): Promise<void> => {
    try {
      const { error } = await supabase.from("categories").delete().eq("id", id)

      if (error) throw error

      setCategories((prev) => prev.filter((cat) => cat.id !== id))
      setSubcategories((prev) => prev.filter((sub) => sub.categoryId !== id))
      setProducts((prev) => prev.filter((product) => product.categoryId !== id))
    } catch (err) {
      console.error("Error deleting category:", err)
      setError("Error al eliminar la categoría")
      throw err
    }
  }

  const deleteModel = async (id: string): Promise<void> => {
    try {
      const { error } = await supabase.from("models").delete().eq("id", id)

      if (error) throw error

      setModels((prev) => prev.filter((model) => model.id !== id))
    } catch (err) {
      console.error("Error deleting model:", err)
      setError("Error al eliminar el modelo")
      throw err
    }
  }

  const addModel = async (modelData: Omit<Model, "id" | "createdAt" | "updatedAt">): Promise<Model> => {
    try {
      const { data, error } = await supabase
        .from("models")
        .insert([
          {
            name: modelData.name,
            brand: modelData.brand,
          },
        ])
        .select()
        .single()

      if (error) throw error

      const newModel = convertDatabaseModel(data)
      setModels((prev) =>
        [...prev, newModel].sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name)),
      )
      return newModel
    } catch (err) {
      console.error("Error adding model:", err)
      setError("Error al agregar el modelo")
      throw err
    }
  }

  // Refrescar todos los datos
  const refreshData = async (): Promise<void> => {
    await loadAllData()
  }

  return (
    <InventoryContext.Provider
      value={{
        categories,
        subcategories,
        products,
        sales,
        models, // Agregado modelos al provider
        loading,
        error,
        addCategory,
        addSubcategory,
        addProduct,
        addSale,
        addModel, // Agregado función addModel
        updateProduct,
        deleteProduct,
        deleteSubcategory,
        deleteCategory,
        deleteModel, // Agregado función deleteModel
        refreshData,
      }}
    >
      {children}
    </InventoryContext.Provider>
  )
}

export function useInventory() {
  const context = useContext(InventoryContext)
  if (context === undefined) {
    throw new Error("useInventory must be used within an InventoryProvider")
  }
  return context
}
