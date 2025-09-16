"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { useInventory } from "@/context/inventory-context"
import { Search, Trash2, Edit, Plus, AlertTriangle, Loader2, Tag } from "lucide-react"
import type { Subcategory } from "@/types/inventory"
import { BulkImport } from "./bulk-import"

export function SubcategoriesManagement() {
  const { categories, subcategories, products, addSubcategory, deleteSubcategory, loading } = useInventory()
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("")
  const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Formulario para nueva subcategoría
  const [newSubcategoryForm, setNewSubcategoryForm] = useState({
    name: "",
    description: "",
    categoryId: "",
  })

  // Formulario para editar subcategoría
  const [editSubcategoryForm, setEditSubcategoryForm] = useState({
    name: "",
    description: "",
    categoryId: "",
  })

  const getCategoryName = (categoryId: string) => {
    return categories.find((cat) => cat.id === categoryId)?.name || "Sin categoría"
  }

  const getSubcategoryProductsCount = (subcategoryId: string) => {
    return products.filter((product) => product.subcategoryId === subcategoryId).length
  }

  const filteredSubcategories = subcategories.filter((subcategory) => {
    const matchesSearch =
      subcategory.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getCategoryName(subcategory.categoryId).toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = !filterCategory || subcategory.categoryId === filterCategory

    return matchesSearch && matchesCategory
  })

  const handleAddSubcategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSubcategoryForm.name.trim() || !newSubcategoryForm.categoryId) {
      setError("El nombre y la categoría son obligatorios")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      await addSubcategory({
        name: newSubcategoryForm.name.trim(),
        description: newSubcategoryForm.description.trim(),
        categoryId: newSubcategoryForm.categoryId,
      })

      setNewSubcategoryForm({ name: "", description: "", categoryId: "" })
      setShowAddDialog(false)
    } catch (error) {
      console.error("Error adding subcategory:", error)
      setError("Error al agregar la subcategoría. Puede que ya exista una con ese nombre en la categoría.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditSubcategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingSubcategory || !editSubcategoryForm.name.trim() || !editSubcategoryForm.categoryId) {
      setError("El nombre y la categoría son obligatorios")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      // Aquí necesitarías implementar updateSubcategory en el contexto
      console.log("Updating subcategory:", editingSubcategory.id, editSubcategoryForm)

      setEditSubcategoryForm({ name: "", description: "", categoryId: "" })
      setEditingSubcategory(null)
      setShowEditDialog(false)
    } catch (error) {
      console.error("Error updating subcategory:", error)
      setError("Error al actualizar la subcategoría")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteSubcategory = async (subcategoryId: string) => {
    const productsCount = getSubcategoryProductsCount(subcategoryId)

    if (productsCount > 0) {
      setError(`No se puede eliminar la subcategoría porque tiene ${productsCount} productos asociados`)
      return
    }

    try {
      await deleteSubcategory(subcategoryId)
    } catch (error) {
      console.error("Error deleting subcategory:", error)
      setError("Error al eliminar la subcategoría")
    }
  }

  const openEditDialog = (subcategory: Subcategory) => {
    setEditingSubcategory(subcategory)
    setEditSubcategoryForm({
      name: subcategory.name,
      description: subcategory.description || "",
      categoryId: subcategory.categoryId,
    })
    setShowEditDialog(true)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mr-3" />
          <span className="text-lg">Cargando subcategorías...</span>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6 px-2">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5" />
                Gestión de Subcategorías
              </CardTitle>
              <CardDescription>Administra las subcategorías de tu inventario</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogTrigger asChild>
                  <Button className="w-full sm:w-auto">
                    <Plus className="h-4 w-4 mr-2" />
                    <span className="sm:inline">Nueva Subcategoría</span>
                    <span className="sm:hidden">Nueva Sub.</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Agregar Nueva Subcategoría</DialogTitle>
                    <DialogDescription>
                      Crea una nueva subcategoría para organizar mejor tus productos
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddSubcategory} className="space-y-4">
                    {error && (
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="new-name">Nombre de la Subcategoría *</Label>
                        <Input
                          id="new-name"
                          value={newSubcategoryForm.name}
                          onChange={(e) => setNewSubcategoryForm((prev) => ({ ...prev, name: e.target.value }))}
                          placeholder="Ej: Smartphones, Camisas, etc."
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-category">Categoría Principal *</Label>
                        <Select
                          value={newSubcategoryForm.categoryId}
                          onValueChange={(value) => setNewSubcategoryForm((prev) => ({ ...prev, categoryId: value }))}
                          required
                        >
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
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new-description">Descripción</Label>
                      <Textarea
                        id="new-description"
                        value={newSubcategoryForm.description}
                        onChange={(e) => setNewSubcategoryForm((prev) => ({ ...prev, description: e.target.value }))}
                        placeholder="Describe brevemente esta subcategoría..."
                        rows={3}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                        Cancelar
                      </Button>
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Creando...
                          </>
                        ) : (
                          "Crear Subcategoría"
                        )}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              <div className="w-full sm:w-auto">
                <BulkImport />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar subcategorías..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por categoría" />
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
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Productos</TableHead>
                  <TableHead>Fecha de Creación</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubcategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      {searchTerm || filterCategory
                        ? "No se encontraron subcategorías"
                        : "No hay subcategorías registradas"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubcategories.map((subcategory) => {
                    const productsCount = getSubcategoryProductsCount(subcategory.id)
                    return (
                      <TableRow key={subcategory.id}>
                        <TableCell className="font-medium">{subcategory.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{getCategoryName(subcategory.categoryId)}</Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {subcategory.description || "Sin descripción"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{productsCount}</Badge>
                        </TableCell>
                        <TableCell>{subcategory.createdAt.toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => openEditDialog(subcategory)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700 bg-transparent"
                                  disabled={productsCount > 0}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Esta acción eliminará la subcategoría "{subcategory.name}". Esta acción no se puede
                                    deshacer.
                                    {productsCount > 0 && (
                                      <div className="mt-2 p-2 bg-red-50 rounded text-red-700">
                                        ⚠️ No se puede eliminar porque tiene {productsCount} productos asociados.
                                      </div>
                                    )}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteSubcategory(subcategory.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                    disabled={productsCount > 0}
                                  >
                                    Eliminar
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Dialog para editar subcategoría */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Subcategoría</DialogTitle>
            <DialogDescription>Modifica los datos de la subcategoría seleccionada</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubcategory} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nombre de la Subcategoría *</Label>
                <Input
                  id="edit-name"
                  value={editSubcategoryForm.name}
                  onChange={(e) => setEditSubcategoryForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej: Smartphones, Camisas, etc."
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-category">Categoría Principal *</Label>
                <Select
                  value={editSubcategoryForm.categoryId}
                  onValueChange={(value) => setEditSubcategoryForm((prev) => ({ ...prev, categoryId: value }))}
                  required
                >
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
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Descripción</Label>
              <Textarea
                id="edit-description"
                value={editSubcategoryForm.description}
                onChange={(e) => setEditSubcategoryForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Describe brevemente esta subcategoría..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Actualizando...
                  </>
                ) : (
                  "Actualizar Subcategoría"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
