"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { InventoryProvider } from "@/context/inventory-context"
import { AuthProvider, useAuth } from "@/context/auth-context"
import { ThemeProvider } from "@/context/theme-context"
import { InventoryDashboard } from "@/components/inventory-dashboard"
import { ProductForm } from "@/components/product-form"
import { ProductsTable } from "@/components/products-table"
import { SalesForm } from "@/components/sales-form"
import { SalesTable } from "@/components/sales-table"
import { CategoriesSubcategoriesManagement } from "@/components/categories-subcategories-management"
import { ModelsManagement } from "@/components/models-management"
import { LoginForm } from "@/components/login-form"
import { LoadingScreen } from "@/components/loading-screen"
import { AppHeader } from "@/components/app-header"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, Package, ShoppingCart, BarChart3, Layers, Plus, Smartphone, Menu } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

function AppContent() {
  const { user, loading } = useAuth()
  const [activeTab, setActiveTab] = useState("dashboard")
  const [showProductForm, setShowProductForm] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  if (loading) {
    return <LoadingScreen />
  }

  if (!user) {
    return <LoginForm />
  }

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    setMobileMenuOpen(false)
  }

  const tabs = [
    { value: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { value: "products", label: "Productos", icon: Package },
    { value: "sales", label: "Ventas", icon: ShoppingCart },
    { value: "reports", label: "Reportes", icon: BarChart3 },
    { value: "categories", label: "Categorías", icon: Layers },
    { value: "models", label: "Modelos", icon: Smartphone },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <AppHeader />
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <InventoryProvider>
          <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
            <div className="md:hidden">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="mb-4 bg-transparent">
                    <Menu className="h-4 w-4" />
                    <span className="ml-2">Menú</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64">
                  <SheetHeader>
                    <SheetTitle>Navegación</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-2">
                    {tabs.map((tab) => {
                      const Icon = tab.icon
                      return (
                        <Button
                          key={tab.value}
                          variant={activeTab === tab.value ? "default" : "ghost"}
                          className="w-full justify-start"
                          onClick={() => handleTabChange(tab.value)}
                        >
                          <Icon className="h-4 w-4 mr-2" />
                          {tab.label}
                        </Button>
                      )
                    })}
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            <TabsList className="hidden md:grid w-full grid-cols-6">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <TabsTrigger key={tab.value} value={tab.value} className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </TabsTrigger>
                )
              })}
            </TabsList>

            <div className="md:hidden">
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                {(() => {
                  const activeTabData = tabs.find((tab) => tab.value === activeTab)
                  const Icon = activeTabData?.icon || LayoutDashboard
                  return (
                    <>
                      <Icon className="h-5 w-5" />
                      <span className="font-medium">{activeTabData?.label}</span>
                    </>
                  )
                })()}
              </div>
            </div>

            <TabsContent value="dashboard">
              <InventoryDashboard />
            </TabsContent>

            <TabsContent value="products" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Gestión de Productos</h2>
                  <p className="text-muted-foreground">Administra tu inventario de productos de manera eficiente</p>
                </div>
                <Dialog open={showProductForm} onOpenChange={setShowProductForm}>
                  <DialogTrigger asChild>
                    <Button className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      <span className="hidden sm:inline">Agregar Producto</span>
                      <span className="sm:hidden">Agregar</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Agregar Nuevo Producto</DialogTitle>
                      <DialogDescription>
                        Registra un nuevo producto en tu inventario. Todos los campos marcados con * son obligatorios.
                      </DialogDescription>
                    </DialogHeader>
                    <ProductForm onSuccess={() => setShowProductForm(false)} />
                  </DialogContent>
                </Dialog>
              </div>

              <ProductsTable />
            </TabsContent>

            <TabsContent value="sales" className="space-y-6">
              <div className="space-y-6">
                <div className="w-full">
                  <SalesForm />
                </div>
                <div className="w-full">
                  <SalesTable />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="reports">
              <SalesTable />
            </TabsContent>

            <TabsContent value="categories">
              <CategoriesSubcategoriesManagement />
            </TabsContent>

            <TabsContent value="models">
              <ModelsManagement />
            </TabsContent>
          </Tabs>
        </InventoryProvider>
      </main>
    </div>
  )
}

export default function Home() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  )
}
