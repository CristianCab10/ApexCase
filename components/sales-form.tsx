"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useInventory } from "@/context/inventory-context"
import { ShoppingCart, AlertTriangle, Plus, Trash2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface SalesFormProps {
  onSuccess?: () => void
}

interface SaleItem {
  productId: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export function SalesForm({ onSuccess }: SalesFormProps) {
  const { products, categories, subcategories, addSale } = useInventory()

  const [saleItems, setSaleItems] = useState<SaleItem[]>([])
  const [currentProduct, setCurrentProduct] = useState({
    productId: "",
    quantity: "",
  })
  const [customerData, setCustomerData] = useState({
    customerName: "",
    customerEmail: "",
    notes: "",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const selectedProduct = products.find((p) => p.id === currentProduct.productId)
  const quantity = Number.parseInt(currentProduct.quantity) || 0

  const totalSalePrice = saleItems.reduce((sum, item) => sum + item.totalPrice, 0)

  const getCategoryName = (categoryId: string) => {
    return categories.find((cat) => cat.id === categoryId)?.name || ""
  }

  const getSubcategoryName = (subcategoryId: string) => {
    return subcategories.find((sub) => sub.id === subcategoryId)?.name || ""
  }

  const addProductToSale = () => {
    if (!currentProduct.productId || !currentProduct.quantity) {
      setError("Por favor selecciona un producto y cantidad")
      return
    }

    if (!selectedProduct) {
      setError("Producto no encontrado")
      return
    }

    if (quantity <= 0) {
      setError("La cantidad debe ser mayor a 0")
      return
    }

    if (quantity > selectedProduct.stock) {
      setError(`Stock insuficiente. Solo hay ${selectedProduct.stock} unidades disponibles`)
      return
    }

    // Verificar si el producto ya está en la lista
    const existingItemIndex = saleItems.findIndex((item) => item.productId === currentProduct.productId)

    if (existingItemIndex >= 0) {
      // Actualizar cantidad del producto existente
      const updatedItems = [...saleItems]
      const newQuantity = updatedItems[existingItemIndex].quantity + quantity

      if (newQuantity > selectedProduct.stock) {
        setError(`Stock insuficiente. Solo hay ${selectedProduct.stock} unidades disponibles`)
        return
      }

      updatedItems[existingItemIndex] = {
        ...updatedItems[existingItemIndex],
        quantity: newQuantity,
        totalPrice: selectedProduct.salePrice * newQuantity,
      }
      setSaleItems(updatedItems)
    } else {
      // Agregar nuevo producto
      const newItem: SaleItem = {
        productId: currentProduct.productId,
        quantity: quantity,
        unitPrice: selectedProduct.salePrice,
        totalPrice: selectedProduct.salePrice * quantity,
      }
      setSaleItems([...saleItems, newItem])
    }

    // Limpiar selección actual
    setCurrentProduct({ productId: "", quantity: "" })
    setError("")
  }

  const removeProductFromSale = (index: number) => {
    setSaleItems(saleItems.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (saleItems.length === 0) {
      setError("Debes agregar al menos un producto a la venta")
      return
    }

    setIsSubmitting(true)

    try {
      // Crear una venta por cada producto
      for (const item of saleItems) {
        await addSale({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          customerName: customerData.customerName,
          customerEmail: customerData.customerEmail,
          notes: customerData.notes,
        })
      }

      // Limpiar formulario
      setSaleItems([])
      setCurrentProduct({ productId: "", quantity: "" })
      setCustomerData({ customerName: "", customerEmail: "", notes: "" })
      onSuccess?.()
    } catch (error) {
      console.error("Error al registrar venta:", error)
      setError("Error al registrar la venta")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" />
          <span className="text-base sm:text-lg">Registrar Nueva Venta</span>
        </CardTitle>
        <CardDescription className="text-sm">
          Registra una venta con múltiples productos y actualiza automáticamente el inventario
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-sm">{error}</AlertDescription>
            </Alert>
          )}

          {/* Agregar productos */}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-medium">Agregar Productos</h3>

            <div className="grid grid-cols-1 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="product" className="text-sm sm:text-base font-medium">
                  Producto *
                </Label>
                <Select
                  value={currentProduct.productId}
                  onValueChange={(value) => setCurrentProduct((prev) => ({ ...prev, productId: value }))}
                >
                  <SelectTrigger className="h-12 sm:h-16 text-sm sm:text-base">
                    <SelectValue placeholder="Selecciona un producto" className="text-sm sm:text-base" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60 sm:max-h-80">
                    {products.map((product) => (
                      <SelectItem
                        key={product.id}
                        value={product.id}
                        disabled={product.stock === 0}
                        className="h-auto sm:h-16 py-2 sm:py-3"
                      >
                        <div className="flex flex-col w-full">
                          <span className="font-medium text-sm sm:text-base">{product.name}</span>
                          <div className="text-xs sm:text-sm text-gray-500 mt-1 space-y-1 sm:space-y-0">
                            <div className="block sm:inline">
                              {getCategoryName(product.categoryId)} → {getSubcategoryName(product.subcategoryId)}
                            </div>
                            <div className="block sm:inline">
                              {product.color && ` | Color: ${product.color}`}
                              {product.model && ` | Modelo: ${product.model}`}
                            </div>
                            <div className="block sm:inline font-medium">
                              Stock: {product.stock} | ${product.salePrice}
                            </div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <div className="flex-1 space-y-2">
                  <Label htmlFor="quantity" className="text-sm sm:text-base font-medium">
                    Cantidad *
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    max={selectedProduct?.stock || 0}
                    value={currentProduct.quantity}
                    onChange={(e) => setCurrentProduct((prev) => ({ ...prev, quantity: e.target.value }))}
                    placeholder="0"
                    className="h-10 sm:h-12 text-sm sm:text-base"
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    type="button"
                    onClick={addProductToSale}
                    disabled={!currentProduct.productId || !currentProduct.quantity}
                    className="h-10 sm:h-12 px-3 sm:px-4"
                  >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline ml-2">Agregar</span>
                  </Button>
                </div>
              </div>

              {selectedProduct && (
                <p className="text-xs sm:text-sm text-gray-500">Stock disponible: {selectedProduct.stock} unidades</p>
              )}
            </div>
          </div>

          {/* Lista de productos agregados */}
          {saleItems.length > 0 && (
            <div className="space-y-3 sm:space-y-4">
              <h3 className="text-base sm:text-lg font-medium">Productos en la Venta</h3>
              <div className="space-y-2">
                {saleItems.map((item, index) => {
                  const product = products.find((p) => p.id === item.productId)
                  return (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-sm sm:text-base">{product?.name}</div>
                        <div className="text-xs sm:text-sm text-gray-500">
                          {product?.model && `Modelo: ${product.model} | `}
                          {product?.color && `Color: ${product.color} | `}
                          Cantidad: {item.quantity} | ${item.unitPrice} c/u
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm sm:text-base">${item.totalPrice.toFixed(2)}</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeProductFromSale(index)}
                          className="h-8 w-8 p-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Total de la venta */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 sm:p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-base sm:text-lg">Total de la Venta:</span>
                  <span className="font-bold text-lg sm:text-xl text-blue-600 dark:text-blue-400">
                    ${totalSalePrice.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Información del cliente */}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-medium">Información del Cliente (Opcional)</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName" className="text-sm">
                  Nombre del Cliente
                </Label>
                <Input
                  id="customerName"
                  value={customerData.customerName}
                  onChange={(e) => setCustomerData((prev) => ({ ...prev, customerName: e.target.value }))}
                  placeholder="Nombre completo"
                  className="h-10 sm:h-auto text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerEmail" className="text-sm">
                  Email del Cliente
                </Label>
                <Input
                  id="customerEmail"
                  type="email"
                  value={customerData.customerEmail}
                  onChange={(e) => setCustomerData((prev) => ({ ...prev, customerEmail: e.target.value }))}
                  placeholder="cliente@email.com"
                  className="h-10 sm:h-auto text-sm"
                />
              </div>
            </div>
          </div>

          {/* Notas adicionales */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-sm">
              Notas Adicionales
            </Label>
            <Textarea
              id="notes"
              value={customerData.notes}
              onChange={(e) => setCustomerData((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Notas sobre la venta..."
              rows={3}
              className="text-sm resize-none"
            />
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || saleItems.length === 0}
            className="w-full h-12 text-sm sm:text-base"
          >
            <span className="block sm:hidden">
              {isSubmitting ? "Procesando..." : `Registrar - $${totalSalePrice.toFixed(2)}`}
            </span>
            <span className="hidden sm:block">
              {isSubmitting ? "Procesando Venta..." : `Registrar Venta - $${totalSalePrice.toFixed(2)}`}
            </span>
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
