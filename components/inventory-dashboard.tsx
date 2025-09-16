"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useInventory } from "@/context/inventory-context"
import { Package, Layers, Tag, AlertTriangle, TrendingUp, DollarSign, Loader2 } from "lucide-react"

export function InventoryDashboard() {
  const { categories, subcategories, products, sales, loading, error } = useInventory()

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard de Inventario</h2>
          <p className="text-muted-foreground">Resumen general de tu sistema de gestión de stock</p>
        </div>

        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mr-3" />
          <span className="text-lg">Cargando datos del inventario...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard de Inventario</h2>
          <p className="text-muted-foreground">Resumen general de tu sistema de gestión de stock</p>
        </div>

        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  const lowStockProducts = products.filter((product) => product.stock <= product.minStock)
  const totalValue = products.reduce((sum, product) => sum + product.salePrice * product.stock, 0)

  const totalSalesAmount = sales.reduce((sum, sale) => sum + sale.totalPrice, 0)
  const totalSalesCount = sales.length

  const stats = [
    {
      title: "Total Productos",
      value: products.length,
      icon: Package,
      description: "Productos en inventario",
    },
    {
      title: "Categorías",
      value: categories.length,
      icon: Layers,
      description: "Categorías principales",
    },
    {
      title: "Subcategorías",
      value: subcategories.length,
      icon: Tag,
      description: "Subcategorías activas",
    },
    {
      title: "Stock Bajo",
      value: lowStockProducts.length,
      icon: AlertTriangle,
      description: "Productos con stock mínimo",
      alert: lowStockProducts.length > 0,
    },
    {
      title: "Total Ventas",
      value: totalSalesCount,
      icon: TrendingUp,
      description: "Transacciones realizadas",
    },
    {
      title: "Monto Ventas",
      value: `$${totalSalesAmount.toLocaleString()}`,
      icon: DollarSign,
      description: "Ingresos por ventas",
      highlight: true,
    },
  ]

  return (
    <div className="space-y-6 px-2">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard de Inventario</h2>
        <p className="text-muted-foreground">Resumen general de tu sistema de gestión de stock</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card
              key={stat.title}
              className={stat.highlight ? "border-green-200 bg-green-50 dark:border-green-700 dark:bg-green-950" : ""}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon
                  className={`h-4 w-4 ${stat.alert ? "text-red-500" : stat.highlight ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}`}
                />
              </CardHeader>
              <CardContent>
                <div
                  className={`text-2xl font-bold ${stat.alert ? "text-red-600" : stat.highlight ? "text-green-600 dark:text-green-400" : ""}`}
                >
                  {stat.value}
                </div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Valor Total del Inventario</CardTitle>
            <CardDescription>Valor monetario total de todos los productos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">${totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Productos con Stock Bajo</CardTitle>
            <CardDescription>Productos que necesitan reabastecimiento</CardDescription>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">✅ Todos los productos tienen stock suficiente</p>
            ) : (
              <div className="space-y-2">
                {lowStockProducts.slice(0, 3).map((product) => (
                  <div key={product.id} className="flex justify-between items-center text-sm">
                    <span>{product.name}</span>
                    <span className="text-red-600 font-medium">Stock: {product.stock}</span>
                  </div>
                ))}
                {lowStockProducts.length > 3 && (
                  <p className="text-xs text-muted-foreground">+{lowStockProducts.length - 3} productos más</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
