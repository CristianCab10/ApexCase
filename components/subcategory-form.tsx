"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useInventory } from "@/context/inventory-context"
import { Plus, AlertTriangle, Loader2 } from "lucide-react"

interface SubcategoryFormProps {
  onSuccess?: (subcategory: any) => void
  compact?: boolean
  showTitle?: boolean
}

export function SubcategoryForm({ onSuccess, compact = false, showTitle = true }: SubcategoryFormProps) {
  const { categories, addSubcategory, loading: contextLoading } = useInventory()
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.categoryId) {
      setError("Por favor completa todos los campos obligatorios")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      await addSubcategory({
        name: formData.name,
        description: formData.description,
        categoryId: formData.categoryId,
      })

      const newSubcategory = {
        id: Date.now().toString(),
        name: formData.name,
        description: formData.description,
        categoryId: formData.categoryId,
        createdAt: new Date(),
      }

      setFormData({ name: "", description: "", categoryId: "" })
      onSuccess?.(newSubcategory)
    } catch (error) {
      console.error("Error al agregar subcategoría:", error)
      setError("Error al agregar la subcategoría. Por favor intenta de nuevo.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (contextLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Cargando categorías...</span>
      </div>
    )
  }

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="space-y-3">
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="name" className="text-sm">
              Nombre *
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Nombre de subcategoría"
              required
              className="h-8"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="category" className="text-sm">
              Categoría *
            </Label>
            <Select
              value={formData.categoryId}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, categoryId: value }))}
              required
            >
              <SelectTrigger className="h-8">
                <SelectValue placeholder="Seleccionar" />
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
        <div className="space-y-1">
          <Label htmlFor="description" className="text-sm">
            Descripción
          </Label>
          <Input
            id="description"
            value={formData.description}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Descripción opcional"
            className="h-8"
          />
        </div>
        <Button type="submit" disabled={isSubmitting} size="sm" className="w-full">
          {isSubmitting ? (
            <>
              <Loader2 className="h-3 w-3 mr-2 animate-spin" />
              Creando...
            </>
          ) : (
            "Crear Subcategoría"
          )}
        </Button>
      </form>
    )
  }

  return (
    <Card>
      <CardHeader>
        {showTitle && (
          <>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Agregar Nueva Subcategoría
            </CardTitle>
            <CardDescription>Crea una nueva subcategoría para organizar mejor tu inventario</CardDescription>
          </>
        )}
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la Subcategoría *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Ej: Smartphones, Camisas, etc."
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoría Principal *</Label>
              <Select
                value={formData.categoryId}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, categoryId: value }))}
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
            <Label htmlFor="description">Descripción (Opcional)</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Describe brevemente esta subcategoría..."
              rows={3}
            />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Agregando...
              </>
            ) : (
              "Agregar Subcategoría"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
