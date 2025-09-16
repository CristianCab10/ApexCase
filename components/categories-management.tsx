"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import { Search, Trash2, Edit, Plus, AlertTriangle, Loader2, Layers } from "lucide-react"
import type { Category } from "@/types/inventory"
import { BulkImport } from "./bulk-import"

export function CategoriesManagement() {
  const { categories, subcategories, products, addCategory, deleteCategory, loading } = useInventory()
  const [searchTerm, setSearchTerm] = useState("")
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Formulario para nueva categoría
  const [newCategoryForm, setNewCategoryForm] = useState({
    name: "",
    description: "",
  })

  // Formulario para editar categoría
  const [editCategoryForm, setEditCategoryForm] = useState({
    name: "",
    description: "",
  })

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getCategoryStats = (categoryId: string) => {
    const subcategoriesCount = subcategories.filter((sub) => sub.categoryId === categoryId).length
    const productsCount = products.filter((product) => product.categoryId === categoryId).length
    return { subcategoriesCount, productsCount }
  }

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCategoryForm.name.trim()) {
      setError("El nombre de la categoría es obligatorio")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      await addCategory({
        name: newCategoryForm.name.trim(),
        description: newCategoryForm.description.trim(),
      })

      setNewCategoryForm({ name: "", description: "" })
      setShowAddDialog(false)
    } catch (error) {
      console.error("Error adding category:", error)
      setError("Error al agregar la categoría. Puede que ya exista una con ese nombre.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingCategory || !editCategoryForm.name.trim()) {
      setError("El nombre de la categoría es obligatorio")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      // Aquí necesitarías implementar updateCategory en el contexto
      // Por ahora simularemos la actualización
      console.log("Updating category:", editingCategory.id, editCategoryForm)

      setEditCategoryForm({ name: "", description: "" })
      setEditingCategory(null)
      setShowEditDialog(false)
    } catch (error) {
      console.error("Error updating category:", error)
      setError("Error al actualizar la categoría")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteCategory = async (categoryId: string) => {
    const stats = getCategoryStats(categoryId)

    if (stats.productsCount > 0) {
      setError(`No se puede eliminar la categoría porque tiene ${stats.productsCount} productos asociados`)
      return
    }

    try {
      await deleteCategory(categoryId)
    } catch (error) {
      console.error("Error deleting category:", error)
      setError("Error al eliminar la categoría")
    }
  }

  const openEditDialog = (category: Category) => {
    setEditingCategory(category)
    setEditCategoryForm({
      name: category.name,
      description: category.description || "",
    })
    setShowEditDialog(true)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mr-3" />
          <span className="text-lg">Cargando categorías...</span>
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
                <Layers className="h-5 w-5" />
                Gestión de Categorías
              </CardTitle>
              <CardDescription>Administra las categorías principales de tu inventario</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogTrigger asChild>
                  <Button className="w-full sm:w-auto">
                    <Plus className="h-4 w-4 mr-2" />
                    <span className="sm:inline">Nueva Categoría</span>
                    
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Agregar Nueva Categoría</DialogTitle>
                    <DialogDescription>
                      Crea una nueva categoría principal para organizar tus productos
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddCategory} className="space-y-4">
                    {error && (
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}
                    <div className="space-y-2">
                      <Label htmlFor="new-name">Nombre de la Categoría *</Label>
                      <Input
                        id="new-name"
                        value={newCategoryForm.name}
                        onChange={(e) => setNewCategoryForm((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="Ej: Electrónicos, Ropa, etc."
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new-description">Descripción</Label>
                      <Textarea
                        id="new-description"
                        value={newCategoryForm.description}
                        onChange={(e) => setNewCategoryForm((prev) => ({ ...prev, description: e.target.value }))}
                        placeholder="Describe brevemente esta categoría..."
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
                          "Crear Categoría"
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
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar categorías..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Subcategorías</TableHead>
                  <TableHead>Productos</TableHead>
                  <TableHead>Fecha de Creación</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      {searchTerm ? "No se encontraron categorías" : "No hay categorías registradas"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCategories.map((category) => {
                    const stats = getCategoryStats(category.id)
                    return (
                      <TableRow key={category.id}>
                        <TableCell className="font-medium">{category.name}</TableCell>
                        <TableCell className="max-w-xs truncate">{category.description || "Sin descripción"}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{stats.subcategoriesCount}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{stats.productsCount}</Badge>
                        </TableCell>
                        <TableCell>{category.createdAt.toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => openEditDialog(category)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700 bg-transparent"
                                  disabled={stats.productsCount > 0}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Esta acción eliminará la categoría "{category.name}" y todas sus subcategorías (
                                    {stats.subcategoriesCount}). Esta acción no se puede deshacer.
                                    {stats.productsCount > 0 && (
                                      <div className="mt-2 p-2 bg-red-50 rounded text-red-700">
                                        ⚠️ No se puede eliminar porque tiene {stats.productsCount} productos asociados.
                                      </div>
                                    )}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteCategory(category.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                    disabled={stats.productsCount > 0}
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

      {/* Dialog para editar categoría */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Categoría</DialogTitle>
            <DialogDescription>Modifica los datos de la categoría seleccionada</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditCategory} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nombre de la Categoría *</Label>
              <Input
                id="edit-name"
                value={editCategoryForm.name}
                onChange={(e) => setEditCategoryForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Ej: Electrónicos, Ropa, etc."
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Descripción</Label>
              <Textarea
                id="edit-description"
                value={editCategoryForm.description}
                onChange={(e) => setEditCategoryForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Describe brevemente esta categoría..."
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
                  "Actualizar Categoría"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
