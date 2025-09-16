"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useInventory } from "@/context/inventory-context"
import { Search, Trash2, Edit, AlertTriangle, TrendingUp, Filter, X } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { ProductsImportExport } from "./products-import-export"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { ProductForm } from "./product-form"
import type { Product } from "@/types/inventory"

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

export function ProductsTable() {
  const { products, categories, subcategories, models, deleteProduct } = useInventory()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [selectedSubcategory, setSelectedSubcategory] = useState("")
  const [selectedColor, setSelectedColor] = useState("")
  const [selectedModel, setSelectedModel] = useState("")
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [showEditDialog, setShowEditDialog] = useState(false)

  const getCategoryName = (categoryId: string) => {
    return categories.find((cat) => cat.id === categoryId)?.name || "Sin categoría"
  }

  const getSubcategoryName = (subcategoryId: string) => {
    return subcategories.find((sub) => sub.id === subcategoryId)?.name || "Sin subcategoría"
  }

  const filteredSubcategoriesForFilter = selectedCategory
    ? subcategories.filter((sub) => sub.categoryId === selectedCategory)
    : subcategories

  const uniqueModels = Array.from(new Set(products.filter((p) => p.model).map((p) => p.model))).sort()

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getCategoryName(product.categoryId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getSubcategoryName(product.subcategoryId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.model && product.model.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesCategory = !selectedCategory || product.categoryId === selectedCategory
    const matchesSubcategory = !selectedSubcategory || product.subcategoryId === selectedSubcategory
    const matchesColor = !selectedColor || product.color?.toLowerCase() === selectedColor.toLowerCase()
    const matchesModel = !selectedModel || product.model?.toLowerCase() === selectedModel.toLowerCase()

    return matchesSearch && matchesCategory && matchesSubcategory && matchesColor && matchesModel
  })

  const handleDelete = (id: string) => {
    deleteProduct(id)
  }

  const handleCategoryFilterChange = (categoryId: string) => {
    setSelectedCategory(categoryId)
    if (selectedSubcategory) {
      const subcategory = subcategories.find((sub) => sub.id === selectedSubcategory)
      if (subcategory && subcategory.categoryId !== categoryId) {
        setSelectedSubcategory("")
      }
    }
  }

  const clearFilters = () => {
    setSearchTerm("")
    setSelectedCategory("")
    setSelectedSubcategory("")
    setSelectedColor("")
    setSelectedModel("")
  }

  const hasActiveFilters = searchTerm || selectedCategory || selectedSubcategory || selectedColor || selectedModel

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setShowEditDialog(true)
  }

  const handleEditSuccess = () => {
    setShowEditDialog(false)
    setEditingProduct(null)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Productos en Inventario</CardTitle>
            <CardDescription className="me-1 mt-1">
              Gestiona todos los productos de tu inventario con información de precios y rentabilidad
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <ProductsImportExport />
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Filtros:</span>
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={clearFilters} className="h-7 px-2 text-xs bg-transparent">
                <X className="h-3 w-3 mr-1" />
                Limpiar filtros
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={selectedCategory} onValueChange={handleCategoryFilterChange}>
              <SelectTrigger>
                <SelectValue placeholder="Todas las categorías" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={selectedSubcategory}
              onValueChange={setSelectedSubcategory}
              disabled={!selectedCategory && subcategories.length > 10}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    selectedCategory
                      ? "Todas las subcategorías"
                      : subcategories.length > 10
                        ? "Selecciona categoría primero"
                        : "Todas las subcategorías"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las subcategorías</SelectItem>
                {filteredSubcategoriesForFilter.map((subcategory) => (
                  <SelectItem key={subcategory.id} value={subcategory.id}>
                    {subcategory.name}
                    {!selectedCategory && (
                      <span className="text-xs text-gray-500 ml-2">({getCategoryName(subcategory.categoryId)})</span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedColor} onValueChange={setSelectedColor}>
              <SelectTrigger>
                <SelectValue placeholder="Todos los colores" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los colores</SelectItem>
                {commonColors.map((color) => (
                  <SelectItem key={color} value={color}>
                    {color}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger>
                <SelectValue placeholder="Todos los modelos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los modelos</SelectItem>
                {uniqueModels.map((model) => (
                  <SelectItem key={model} value={model}>
                    {model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center text-sm text-gray-500">
            <span>
              {filteredProducts.length} de {products.length} productos
            </span>
          </div>

          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2">
              {searchTerm && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Búsqueda: "{searchTerm}"
                  <button onClick={() => setSearchTerm("")} className="ml-1 hover:bg-gray-300 rounded-full p-0.5">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {selectedCategory && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Categoría: {getCategoryName(selectedCategory)}
                  <button
                    onClick={() => {
                      setSelectedCategory("")
                      setSelectedSubcategory("")
                    }}
                    className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {selectedSubcategory && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Subcategoría: {getSubcategoryName(selectedSubcategory)}
                  <button
                    onClick={() => setSelectedSubcategory("")}
                    className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {selectedColor && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Color: {selectedColor}
                  <button onClick={() => setSelectedColor("")} className="ml-1 hover:bg-gray-300 rounded-full p-0.5">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {selectedModel && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Modelo: {selectedModel}
                  <button onClick={() => setSelectedModel("")} className="ml-1 hover:bg-gray-300 rounded-full p-0.5">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
            </div>
          )}
        </div>

        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Producto</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Subcategoría</TableHead>
                <TableHead>Modelo</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>P. Compra</TableHead>
                <TableHead>P. Venta</TableHead>
                <TableHead>Markup</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="text-center py-8 text-gray-500">
                    {hasActiveFilters ? (
                      <div className="space-y-2">
                        <p>No se encontraron productos con los filtros aplicados</p>
                        <Button variant="outline" size="sm" onClick={clearFilters}>
                          Limpiar filtros
                        </Button>
                      </div>
                    ) : (
                      "No hay productos registrados"
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{product.name}</div>
                        {product.description && (
                          <div className="text-sm text-gray-500 truncate max-w-xs">{product.description}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{getCategoryName(product.categoryId)}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{getSubcategoryName(product.subcategoryId)}</Badge>
                    </TableCell>
                    <TableCell>{product.model || "-"}</TableCell>
                    <TableCell>{product.color || "-"}</TableCell>
                    <TableCell className="text-sm">
                      <span className="text-gray-600">${product.purchasePrice.toFixed(2)}</span>
                    </TableCell>
                    <TableCell className="text-sm font-medium">${product.salePrice.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3 text-green-600" />
                        <span
                          className={`text-sm font-medium ${product.markup > 0 ? "text-green-600" : "text-gray-500"}`}
                        >
                          {product.markup.toFixed(1)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className={product.stock <= product.minStock ? "text-red-600 font-medium" : ""}>
                          {product.stock}
                        </span>
                        {product.stock <= product.minStock && <AlertTriangle className="h-4 w-4 text-red-500" />}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {/* Agregado onClick handler al botón de editar */}
                        <Button variant="outline" size="sm" onClick={() => handleEdit(product)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700 bg-transparent"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción eliminará el producto "{product.name}" del inventario. Esta acción no se
                                puede deshacer.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(product.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Eliminar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Agregado diálogo modal para editar productos */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Producto</DialogTitle>
              <DialogDescription>Modifica la información del producto seleccionado</DialogDescription>
            </DialogHeader>
            <ProductForm editingProduct={editingProduct} isEditing={true} onSuccess={handleEditSuccess} />
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
