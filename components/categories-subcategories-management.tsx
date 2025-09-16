"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CategoriesManagement } from "./categories-management"
import { SubcategoriesManagement } from "./subcategories-management"
import { Layers, Tag } from "lucide-react"

export function CategoriesSubcategoriesManagement() {
  const [activeTab, setActiveTab] = useState("categories")

  return (
    <div className="space-y-6 px-2">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Categorías</h2>
        <p className="text-muted-foreground">Administra las categorías y subcategorías de tu inventario</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="categories" className="flex items-center gap-2">
            <Layers className="h-4 w-4" />
            Categorías
          </TabsTrigger>
          <TabsTrigger value="subcategories" className="flex items-center gap-2">
            <Tag className="h-4 w-4" />
            Subcategorías
          </TabsTrigger>
        </TabsList>

        <TabsContent value="categories">
          <CategoriesManagement />
        </TabsContent>

        <TabsContent value="subcategories">
          <SubcategoriesManagement />
        </TabsContent>
      </Tabs>
    </div>
  )
}
