"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus } from "lucide-react"
import { useInventory } from "@/context/inventory-context"
import { SubcategoryForm } from "./subcategory-form"
import type { Subcategory, Product } from "@/types/inventory"

interface ProductFormProps {
  onSuccess?: () => void
  editingProduct?: Product | null
  isEditing?: boolean
}

const commonColors = [
  "Negro",
  "Blanco",
  "Rojo",
  "Azul",
  "Verde",
  "Amarillo",
  "Rosa",
  "Morado",
  "Naranja",
  "Gris",
  "Transparente",
  "Dorado",
  "Plateado",
]

export function ProductForm({ onSuccess, editingProduct, isEditing = false }: ProductFormProps) {
  const { categories, subcategories, models, addProduct, updateProduct } = useInventory()
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    sku: "",
    purchasePrice: "",
    salePrice: "",
    stock: "",
    minStock: "",
    categoryId: "",
    subcategoryId: "",
    color: "",
    model: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSubcategoryDialog, setShowSubcategoryDialog] = useState(false)
  const [markup, setMarkup] = useState(0)
  const [error, setError] = useState("")
  const [fundasCategoryId, setFundasCategoryId] = useState<string | null>(null)
  const [celularesCategoryId, setCelularesCategoryId] = useState<string | null>(null)
  const [vidriosCategoryId, setVidriosCategoryId] = useState<string | null>(null)

  const generateSKU = (categoryId: string, subcategoryId: string) => {
    const category = categories.find((cat) => cat.id === categoryId)
    const subcategory = subcategories.find((sub) => sub.id === subcategoryId)

    if (!category || !subcategory) return ""

    // Obtener las primeras 3 letras de categoría y subcategoría
    const categoryCode = category.name
      .substring(0, 3)
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
    const subcategoryCode = subcategory.name
      .substring(0, 3)
      .toUpperCase()
      .replace(/[^A-Z]/g, "")

    // Generar número aleatorio de 3 dígitos
    const randomNumber = Math.floor(Math.random() * 900) + 100

    // Timestamp corto para mayor unicidad
    const timestamp = Date.now().toString().slice(-3)

    return `${categoryCode}${subcategoryCode}${randomNumber}${timestamp}`
  }

  useEffect(() => {
    if (!isEditing && formData.categoryId && formData.subcategoryId) {
      const newSKU = generateSKU(formData.categoryId, formData.subcategoryId)
      setFormData((prev) => ({ ...prev, sku: newSKU }))
    }
  }, [formData.categoryId, formData.subcategoryId, isEditing])

  useEffect(() => {
    if (isEditing && editingProduct) {
      setFormData({
        name: editingProduct.name,
        description: editingProduct.description || "",
        sku: editingProduct.sku,
        purchasePrice: editingProduct.purchasePrice.toString(),
        salePrice: editingProduct.salePrice.toString(),
        stock: editingProduct.stock.toString(),
        minStock: editingProduct.minStock.toString(),
        categoryId: editingProduct.categoryId,
        subcategoryId: editingProduct.subcategoryId,
        color: editingProduct.color || "",
        model: editingProduct.model || "",
      })
    } else if (!isEditing) {
      setFormData({
        name: "",
        description: "",
        sku: "",
        purchasePrice: "",
        salePrice: "",
        stock: "",
        minStock: "",
        categoryId: "",
        subcategoryId: "",
        color: "",
        model: "",
      })
    }
  }, [isEditing, editingProduct])

  useEffect(() => {
    const fundasCat = categories.find((cat) => cat.name.toLowerCase() === "fundas")
    const celularesCat = categories.find(
      (cat) =>
        cat.name.toLowerCase().includes("celular") ||
        cat.name.toLowerCase().includes("teléfono") ||
        cat.name.toLowerCase().includes("telefono") ||
        cat.name.toLowerCase().includes("móvil") ||
        cat.name.toLowerCase().includes("movil") ||
        cat.name.toLowerCase().includes("phone") ||
        cat.name.toLowerCase().includes("smartphone"),
    )
    const vidriosCat = categories.find(
      (cat) =>
        cat.name.toLowerCase().includes("vidrio") ||
        cat.name.toLowerCase().includes("templado") ||
        cat.name.toLowerCase().includes("protector") ||
        cat.name.toLowerCase().includes("screen") ||
        cat.name.toLowerCase().includes("glass"),
    )

    if (fundasCat) {
      setFundasCategoryId(fundasCat.id)
    } else {
      setFundasCategoryId(null)
    }

    if (celularesCat) {
      setCelularesCategoryId(celularesCat.id)
    } else {
      setCelularesCategoryId(null)
    }

    if (vidriosCat) {
      setVidriosCategoryId(vidriosCat.id)
    } else {
      setVidriosCategoryId(null)
    }
  }, [categories])

  const filteredSubcategories = subcategories.filter((sub) => sub.categoryId === formData.categoryId)

  const shouldShowModelField = () => {
    return (
      formData.categoryId === celularesCategoryId ||
      formData.categoryId === fundasCategoryId ||
      formData.categoryId === vidriosCategoryId
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.categoryId === fundasCategoryId && !formData.color) {
      setError("Por favor selecciona un color para productos de la categoría Fundas.")
      return
    }

    if (shouldShowModelField() && !formData.model) {
      const categoryName =
        formData.categoryId === celularesCategoryId
          ? "Celulares"
          : formData.categoryId === fundasCategoryId
            ? "Fundas"
            : formData.categoryId === vidriosCategoryId
              ? "Vidrios templados"
              : "esta categoría"
      setError(`Por favor selecciona un modelo para productos de la categoría ${categoryName}.`)
      return
    }

    const purchasePrice = Number.parseFloat(formData.purchasePrice) || 0
    const salePrice = Number.parseFloat(formData.salePrice) || 0
    const stock = Number.parseInt(formData.stock) || 0
    const minStock = Number.parseInt(formData.minStock) || 0

    const maxNumericValue = 99999999.99
    const maxIntValue = 2147483647

    if (purchasePrice > maxNumericValue) {
      setError(`El precio de compra no puede exceder $${maxNumericValue.toLocaleString()}`)
      return
    }

    if (salePrice > maxNumericValue) {
      setError(`El precio de venta no puede exceder $${maxNumericValue.toLocaleString()}`)
      return
    }

    if (stock > maxIntValue) {
      setError(`El stock no puede exceder ${maxIntValue.toLocaleString()} unidades`)
      return
    }

    if (minStock > maxIntValue) {
      setError(`El stock mínimo no puede exceder ${maxIntValue.toLocaleString()} unidades`)
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      const productData = {
        name: formData.name,
        description: formData.description,
        sku: formData.sku,
        purchasePrice,
        salePrice,
        stock,
        minStock,
        categoryId: formData.categoryId,
        subcategoryId: formData.subcategoryId,
        color: formData.color,
        model: formData.model,
      }

      if (isEditing && editingProduct) {
        await updateProduct(editingProduct.id, productData)
      } else {
        await addProduct(productData)
      }

      if (!isEditing) {
        setFormData({
          name: "",
          description: "",
          sku: "",
          purchasePrice: "",
          salePrice: "",
          stock: "",
          minStock: "",
          categoryId: "",
          subcategoryId: "",
          color: "",
          model: "",
        })
      }
      onSuccess?.()
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError(`Error al ${isEditing ? "actualizar" : "agregar"} el producto. Por favor intenta de nuevo.`)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCategoryChange = (categoryId: string) => {
    setFormData((prev) => ({
      ...prev,
      categoryId,
      subcategoryId: "",
      color: "",
      model: "",
      sku: isEditing ? prev.sku : "",
    }))
  }

  const handleSubcategoryCreated = (newSubcategory: Subcategory) => {
    setFormData((prev) => ({
      ...prev,
      subcategoryId: newSubcategory.id,
    }))
    setShowSubcategoryDialog(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? "Editar Producto" : "Agregar Producto"}</CardTitle>
        <CardDescription>
          {isEditing ? "Modifica la información del producto" : "Completa la información del nuevo producto"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="text-red-600 text-sm bg-red-50 p-2 rounded">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del Producto *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Ej: iPhone 15 Pro"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sku">SKU/Código (Generado automáticamente)</Label>
              <Input
                id="sku"
                value={formData.sku}
                placeholder={
                  formData.categoryId && formData.subcategoryId
                    ? "Se generará automáticamente..."
                    : "Selecciona categoría y subcategoría"
                }
                disabled
                className="bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
              />
              {formData.sku && (
                <p className="text-xs text-gray-500">SKU generado automáticamente basado en categoría y subcategoría</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium">Categorización</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Categoría Principal *</Label>
                <Select value={formData.categoryId} onValueChange={handleCategoryChange} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="subcategory">Subcategoría *</Label>
                  {formData.categoryId && (
                    <Dialog open={showSubcategoryDialog} onOpenChange={setShowSubcategoryDialog}>
                      <DialogTrigger asChild>
                        <Button type="button" variant="outline" size="sm" className="h-6 px-2 text-xs bg-transparent">
                          <Plus className="h-3 w-3 mr-1" />
                          Nueva
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Crear Nueva Subcategoría</DialogTitle>
                          <DialogDescription>
                            Crea una nueva subcategoría para la categoría seleccionada
                          </DialogDescription>
                        </DialogHeader>
                        <SubcategoryForm compact={true} showTitle={false} onSuccess={handleSubcategoryCreated} />
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
                <Select
                  value={formData.subcategoryId}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, subcategoryId: value }))}
                  required
                  disabled={!formData.categoryId}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        !formData.categoryId
                          ? "Primero selecciona una categoría"
                          : filteredSubcategories.length === 0
                            ? "No hay subcategorías disponibles"
                            : "Selecciona una subcategoría"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredSubcategories.map((subcategory) => (
                      <SelectItem key={subcategory.id} value={subcategory.id}>
                        {subcategory.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {shouldShowModelField() && (
              <div className="space-y-2">
                <Label htmlFor="model">Modelo *</Label>
                {models.length === 0 ? (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <p className="text-sm text-yellow-800">
                      No hay modelos disponibles. Ve a la pestaña "Modelos" para agregar algunos modelos primero.
                    </p>
                  </div>
                ) : (
                  <Select
                    value={formData.model}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, model: value }))}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un modelo" />
                    </SelectTrigger>
                    <SelectContent>
                      {models.map((model) => (
                        <SelectItem key={model.id} value={model.name}>
                          {model.brand} {model.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            {formData.categoryId === fundasCategoryId && (
              <div className="space-y-2">
                <Label htmlFor="color">Color *</Label>
                <Select
                  value={formData.color}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, color: value }))}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un color" />
                  </SelectTrigger>
                  <SelectContent>
                    {commonColors.map((color) => (
                      <SelectItem key={color} value={color}>
                        {color}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {formData.categoryId && !shouldShowModelField() && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                <p className="text-sm text-blue-800">
                  💡 Para ver el campo "Modelo", selecciona una categoría de Celulares, Fundas o Vidrios templados.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium">Precios y Rentabilidad</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="purchasePrice">Precio de Compra ($)</Label>
                <Input
                  id="purchasePrice"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.purchasePrice}
                  onChange={(e) => setFormData((prev) => ({ ...prev, purchasePrice: e.target.value }))}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="salePrice">Precio de Venta ($)</Label>
                <Input
                  id="salePrice"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.salePrice}
                  onChange={(e) => setFormData((prev) => ({ ...prev, salePrice: e.target.value }))}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">Markup (%)</Label>
                <div className="relative">
                  <Input
                    value={markup.toFixed(2)}
                    disabled
                    className={`font-medium ${markup > 0 ? "text-green-600" : "text-gray-500"}`}
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                    <span className="text-sm text-gray-500">%</span>
                  </div>
                </div>
              </div>
            </div>

            {formData.purchasePrice && formData.salePrice && (
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border dark:border-gray-700">
                <h4 className="font-medium mb-2 text-gray-900 dark:text-gray-100">Resumen de Rentabilidad</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Costo:</span>
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      ${Number.parseFloat(formData.purchasePrice).toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Venta:</span>
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      ${Number.parseFloat(formData.salePrice).toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Ganancia:</span>
                    <div className="font-medium text-green-600 dark:text-green-400">
                      ${(Number.parseFloat(formData.salePrice) - Number.parseFloat(formData.purchasePrice)).toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Markup:</span>
                    <div
                      className={`font-medium ${markup > 0 ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}`}
                    >
                      {markup.toFixed(2)}%
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium">Inventario</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stock">Stock Actual</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => setFormData((prev) => ({ ...prev, stock: e.target.value }))}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="minStock">Stock Mínimo</Label>
                <Input
                  id="minStock"
                  type="number"
                  min="0"
                  value={formData.minStock}
                  onChange={(e) => setFormData((prev) => ({ ...prev, minStock: e.target.value }))}
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Describe el producto..."
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting
                ? isEditing
                  ? "Actualizando..."
                  : "Agregando..."
                : isEditing
                  ? "Actualizar Producto"
                  : "Agregar Producto"}
            </Button>
            <Button type="button" variant="outline" onClick={() => onSuccess?.()} className="px-8">
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
