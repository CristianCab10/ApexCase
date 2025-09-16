"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useInventory } from "@/context/inventory-context"
import { Search, TrendingUp, BarChart3, Calendar } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { SalesImportExport } from "./sales-import-export"

export function SalesTable() {
  const { sales, products, categories, subcategories } = useInventory()
  const [searchTerm, setSearchTerm] = useState("")
  const [chartPeriod, setChartPeriod] = useState("daily") // daily, weekly, monthly

  const getProductName = (productId: string) => {
    return products.find((product) => product.id === productId)?.name || "Producto eliminado"
  }

  const getCategoryName = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return ""
    return categories.find((cat) => cat.id === product.categoryId)?.name || ""
  }

  const getSubcategoryName = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return ""
    return subcategories.find((sub) => sub.id === product.subcategoryId)?.name || ""
  }

  const getProductProfit = (productId: string, quantity: number) => {
    const product = products.find((p) => p.id === productId)
    if (!product) return 0
    return (product.salePrice - product.purchasePrice) * quantity
  }

  const filteredSales = sales.filter(
    (sale) =>
      getProductName(sale.productId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (sale.customerName && sale.customerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (sale.customerEmail && sale.customerEmail.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  // Estadísticas rápidas
  const totalSales = sales.reduce((sum, sale) => sum + sale.totalPrice, 0)
  const totalQuantitySold = sales.reduce((sum, sale) => sum + sale.quantity, 0)
  const totalProfit = sales.reduce((sum, sale) => sum + getProductProfit(sale.productId, sale.quantity), 0)
  const averageSale = sales.length > 0 ? totalSales / sales.length : 0

  // Preparar datos para el gráfico de ganancias
  const prepareChartData = () => {
    const salesWithProfit = sales.map((sale) => ({
      ...sale,
      profit: getProductProfit(sale.productId, sale.quantity),
    }))

    const groupedData = new Map()

    salesWithProfit.forEach((sale) => {
      let dateKey: string

      switch (chartPeriod) {
        case "daily":
          dateKey = sale.saleDate.toISOString().split("T")[0] // YYYY-MM-DD
          break
        case "weekly":
          const weekStart = new Date(sale.saleDate)
          weekStart.setDate(weekStart.getDate() - weekStart.getDay())
          dateKey = weekStart.toISOString().split("T")[0]
          break
        case "monthly":
          dateKey = `${sale.saleDate.getFullYear()}-${String(sale.saleDate.getMonth() + 1).padStart(2, "0")}`
          break
        default:
          dateKey = sale.saleDate.toISOString().split("T")[0]
      }

      if (!groupedData.has(dateKey)) {
        groupedData.set(dateKey, {
          date: dateKey,
          sales: 0,
          profit: 0,
          transactions: 0,
        })
      }

      const existing = groupedData.get(dateKey)
      existing.sales += sale.totalPrice
      existing.profit += sale.profit
      existing.transactions += 1
    })

    return Array.from(groupedData.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((item) => ({
        ...item,
        displayDate: formatDateForDisplay(item.date),
      }))
  }

  const formatDateForDisplay = (dateStr: string) => {
    const date = new Date(dateStr)
    switch (chartPeriod) {
      case "daily":
        return date.toLocaleDateString("es-ES", { month: "short", day: "numeric" })
      case "weekly":
        return `Sem ${date.toLocaleDateString("es-ES", { month: "short", day: "numeric" })}`
      case "monthly":
        return date.toLocaleDateString("es-ES", { year: "numeric", month: "short" })
      default:
        return dateStr
    }
  }

  const chartData = prepareChartData()

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-2 sm:p-3 border rounded-lg shadow-lg text-xs sm:text-sm max-w-xs">
          <p className="font-medium truncate">{label}</p>
          <p className="text-green-600">
            Ganancias: <span className="font-medium">${payload[0].value.toFixed(2)}</span>
          </p>
          <p className="text-blue-600">
            Ventas: <span className="font-medium">${payload[1]?.value?.toFixed(2) || "0.00"}</span>
          </p>
          <p className="text-gray-600">
            Transacciones: <span className="font-medium">{payload[2]?.value || 0}</span>
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Estadísticas de ventas */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Ventas Totales</CardTitle>
            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-xl sm:text-2xl font-bold text-blue-600">${totalSales.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">{sales.length} transacciones</p>
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Ganancias Totales</CardTitle>
            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-600" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-xl sm:text-2xl font-bold text-green-600">${totalProfit.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Margen: {totalSales > 0 ? ((totalProfit / totalSales) * 100).toFixed(1) : 0}%
            </p>
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Productos Vendidos</CardTitle>
            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-xl sm:text-2xl font-bold">{totalQuantitySold}</div>
            <p className="text-xs text-muted-foreground mt-1">unidades totales</p>
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Venta Promedio</CardTitle>
            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-xl sm:text-2xl font-bold">${averageSale.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">por transacción</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de ganancias */}
      <Card className="w-full">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" />
                Gráfico de Ganancias
              </CardTitle>
              <CardDescription className="mt-1 text-xs sm:text-sm">
                Visualiza tus ganancias y ventas a lo largo del tiempo
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
              <Select value={chartPeriod} onValueChange={setChartPeriod}>
                <SelectTrigger className="w-24 sm:w-32 text-xs sm:text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Diario</SelectItem>
                  <SelectItem value="weekly">Semanal</SelectItem>
                  <SelectItem value="monthly">Mensual</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-3 sm:px-6 pb-6">
          {chartData.length === 0 ? (
            <div className="flex items-center justify-center h-48 sm:h-80 text-gray-500">
              <div className="text-center">
                <BarChart3 className="h-8 w-8 sm:h-12 sm:w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-sm sm:text-base">No hay datos de ventas para mostrar</p>
              </div>
            </div>
          ) : (
            <div className="h-64 sm:h-80 lg:h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis
                    dataKey="displayDate"
                    tick={{ fontSize: 10 }}
                    tickLine={{ stroke: "#e5e7eb" }}
                    axisLine={{ stroke: "#e5e7eb" }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fontSize: 10 }}
                    tickLine={{ stroke: "#e5e7eb" }}
                    axisLine={{ stroke: "#e5e7eb" }}
                    tickFormatter={(value) => `$${value}`}
                    width={60}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="profit"
                    stroke="#16a34a"
                    strokeWidth={2}
                    dot={{ fill: "#16a34a", strokeWidth: 2, r: 3 }}
                    activeDot={{ r: 5, stroke: "#16a34a", strokeWidth: 2 }}
                    name="Ganancias"
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ fill: "#2563eb", strokeWidth: 2, r: 2 }}
                    strokeDasharray="5 5"
                    name="Ventas"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Leyenda personalizada */}
          <div className="flex justify-center gap-4 sm:gap-6 mt-4 sm:mt-6 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 sm:w-4 h-0.5 bg-green-600"></div>
              <span>Ganancias</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 sm:w-4 h-0.5 bg-blue-600 border-dashed border-t-2 border-blue-600"></div>
              <span>Ventas Totales</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de ventas */}
      <Card className="w-full">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base sm:text-lg">Historial de Ventas</CardTitle>
              <CardDescription className="mt-1 text-xs sm:text-sm">
                Registro completo de todas las ventas realizadas
              </CardDescription>
            </div>
            <div className="w-full sm:w-auto">
              <SalesImportExport />
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-3 sm:px-6 pb-6">
          <div className="flex items-center space-x-2 mb-4 sm:mb-6">
            <Search className="h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar ventas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-sm"
            />
          </div>

          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[100px] sm:min-w-[140px] text-xs sm:text-sm">Fecha</TableHead>
                  <TableHead className="min-w-[120px] sm:min-w-[180px] text-xs sm:text-sm">Producto</TableHead>
                  <TableHead className="min-w-[80px] sm:min-w-[120px] text-xs sm:text-sm">Categoría</TableHead>
                  <TableHead className="min-w-[100px] sm:min-w-[140px] text-xs sm:text-sm">Cliente</TableHead>
                  <TableHead className="text-center min-w-[60px] sm:min-w-[80px] text-xs sm:text-sm">Cant.</TableHead>
                  <TableHead className="min-w-[80px] sm:min-w-[100px] text-xs sm:text-sm">P. Unit.</TableHead>
                  <TableHead className="min-w-[80px] sm:min-w-[100px] text-xs sm:text-sm">Total</TableHead>
                  <TableHead className="min-w-[90px] sm:min-w-[120px] text-xs sm:text-sm">Ganancia</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSales.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 sm:py-12 text-gray-500 text-sm">
                      {searchTerm ? "No se encontraron ventas" : "No hay ventas registradas"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSales
                    .sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime())
                    .map((sale) => {
                      const profit = getProductProfit(sale.productId, sale.quantity)
                      return (
                        <TableRow key={sale.id}>
                          <TableCell className="font-mono text-xs">
                            <div className="sm:hidden">{sale.saleDate.toLocaleDateString()}</div>
                            <div className="hidden sm:block">
                              {sale.saleDate.toLocaleDateString()}{" "}
                              <span className="text-gray-500">{sale.saleDate.toLocaleTimeString()}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm">
                            <div>
                              <div className="font-medium">{getProductName(sale.productId)}</div>
                              {sale.notes && (
                                <div className="text-xs text-gray-500 truncate max-w-[100px] sm:max-w-xs">
                                  {sale.notes}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <Badge variant="outline" className="text-xs">
                                {getCategoryName(sale.productId)}
                              </Badge>
                              <div className="hidden sm:block">
                                <Badge variant="secondary" className="text-xs">
                                  {getSubcategoryName(sale.productId)}
                                </Badge>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm">
                            <div>
                              {sale.customerName && (
                                <div className="font-medium truncate max-w-[80px] sm:max-w-none">
                                  {sale.customerName}
                                </div>
                              )}
                              {sale.customerEmail && (
                                <div className="text-xs text-gray-500 hidden sm:block">{sale.customerEmail}</div>
                              )}
                              {!sale.customerName && !sale.customerEmail && (
                                <span className="text-gray-400">Sin datos</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-center text-xs sm:text-sm">{sale.quantity}</TableCell>
                          <TableCell className="text-xs sm:text-sm">${sale.unitPrice.toFixed(2)}</TableCell>
                          <TableCell className="font-medium text-blue-600 text-xs sm:text-sm">
                            ${sale.totalPrice.toFixed(2)}
                          </TableCell>
                          <TableCell className="font-medium text-green-600 text-xs sm:text-sm">
                            ${profit.toFixed(2)}
                            <div className="text-xs text-gray-500">
                              {sale.totalPrice > 0 ? ((profit / sale.totalPrice) * 100).toFixed(1) : 0}%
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
    </div>
  )
}
