"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileSpreadsheet, Info, CheckCircle, AlertTriangle, Download, Eye, Package, BarChart3 } from "lucide-react"

export function ImportExamples() {
  const [isOpen, setIsOpen] = useState(false)

  // Datos de ejemplo para productos
  const productExamples = [
    {
      nombre: "iPhone 15 Pro",
      descripcion: "Smartphone Apple 256GB Titanio Natural",
      sku: "IPH15PRO256",
      precio_compra: "800.00",
      precio_venta: "1200.00",
      stock: "10",
      stock_minimo: "5",
      categoria: "Electrónicos",
      subcategoria: "Smartphones",
    },
    {
      nombre: "Laptop Dell XPS 13",
      descripcion: "Laptop Dell XPS 13 i7 16GB RAM 512GB SSD",
      sku: "DELLXPS13I7",
      precio_compra: "1200.00",
      precio_venta: "1800.00",
      stock: "5",
      stock_minimo: "2",
      categoria: "Electrónicos",
      subcategoria: "Laptops",
    },
    {
      nombre: "Camisa Polo Ralph Lauren",
      descripcion: "Camisa polo algodón 100% azul marino talla M",
      sku: "POLO001M",
      precio_compra: "25.00",
      precio_venta: "45.00",
      stock: "20",
      stock_minimo: "10",
      categoria: "Ropa",
      subcategoria: "Camisas",
    },
    {
      nombre: "Jeans Levi's 501",
      descripcion: "Jeans Levi's 501 Original Fit talla 32",
      sku: "LEVIS501-32",
      precio_compra: "60.00",
      precio_venta: "120.00",
      stock: "15",
      stock_minimo: "8",
      categoria: "Ropa",
      subcategoria: "Pantalones",
    },
    {
      nombre: "Mesa de Centro Moderna",
      descripcion: "Mesa de centro madera roble 120x60cm",
      sku: "MESA001",
      precio_compra: "150.00",
      precio_venta: "280.00",
      stock: "3",
      stock_minimo: "1",
      categoria: "Hogar",
      subcategoria: "Muebles",
    },
  ]

  // Datos de ejemplo para ventas
  const salesExamples = [
    {
      producto_sku: "IPH15PRO256",
      cantidad: "1",
      precio_unitario: "1200.00",
      cliente_nombre: "Juan Pérez García",
      cliente_email: "juan.perez@email.com",
      notas: "Venta en efectivo, cliente frecuente",
      fecha_venta: "2024-01-15",
    },
    {
      producto_sku: "DELLXPS13I7",
      cantidad: "2",
      precio_unitario: "1800.00",
      cliente_nombre: "María García López",
      cliente_email: "maria.garcia@empresa.com",
      notas: "Venta corporativa con descuento del 5%",
      fecha_venta: "2024-01-16",
    },
    {
      producto_sku: "POLO001M",
      cantidad: "5",
      precio_unitario: "45.00",
      cliente_nombre: "Carlos López Martín",
      cliente_email: "carlos.lopez@email.com",
      notas: "",
      fecha_venta: "2024-01-17",
    },
    {
      producto_sku: "LEVIS501-32",
      cantidad: "1",
      precio_unitario: "120.00",
      cliente_nombre: "",
      cliente_email: "",
      notas: "Venta sin datos de cliente",
      fecha_venta: "2024-01-18",
    },
  ]

  // Función para descargar ejemplo de productos en Excel
  const downloadProductExcel = () => {
    const headers = Object.keys(productExamples[0])
    const csvContent = [
      headers.join(","),
      ...productExamples.map((row) => headers.map((header) => `"${row[header as keyof typeof row]}"`).join(",")),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", "ejemplo_productos_completo.csv")
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Función para descargar ejemplo de ventas en Excel
  const downloadSalesExcel = () => {
    const headers = Object.keys(salesExamples[0])
    const csvContent = [
      headers.join(","),
      ...salesExamples.map((row) => headers.map((header) => `"${row[header as keyof typeof row]}"`).join(",")),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", "ejemplo_ventas_completo.csv")
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Eye className="h-4 w-4 mr-2" />
          Ver Ejemplos de Excel
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Ejemplos de Carga de Datos en Excel
          </DialogTitle>
          <DialogDescription>
            Aprende cómo estructurar correctamente tus datos para importar productos y ventas
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="products" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Productos
            </TabsTrigger>
            <TabsTrigger value="sales" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Ventas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">📋 Estructura para Productos</CardTitle>
                <CardDescription>Así debe verse tu archivo Excel para importar productos correctamente</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Importante:</strong> La primera fila debe contener exactamente estos encabezados en este
                    orden.
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <h4 className="font-semibold">📊 Encabezados Requeridos:</h4>
                  <div className="grid grid-cols-3 gap-2">
                    <Badge variant="outline">nombre</Badge>
                    <Badge variant="outline">descripcion</Badge>
                    <Badge variant="outline">sku</Badge>
                    <Badge variant="outline">precio_compra</Badge>
                    <Badge variant="outline">precio_venta</Badge>
                    <Badge variant="outline">stock</Badge>
                    <Badge variant="outline">stock_minimo</Badge>
                    <Badge variant="outline">categoria</Badge>
                    <Badge variant="outline">subcategoria</Badge>
                  </div>
                </div>

                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="bg-blue-50">nombre</TableHead>
                        <TableHead className="bg-blue-50">descripcion</TableHead>
                        <TableHead className="bg-blue-50">sku</TableHead>
                        <TableHead className="bg-blue-50">precio_compra</TableHead>
                        <TableHead className="bg-blue-50">precio_venta</TableHead>
                        <TableHead className="bg-blue-50">stock</TableHead>
                        <TableHead className="bg-blue-50">stock_minimo</TableHead>
                        <TableHead className="bg-blue-50">categoria</TableHead>
                        <TableHead className="bg-blue-50">subcategoria</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {productExamples.map((product, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{product.nombre}</TableCell>
                          <TableCell className="text-sm">{product.descripcion}</TableCell>
                          <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                          <TableCell>${product.precio_compra}</TableCell>
                          <TableCell>${product.precio_venta}</TableCell>
                          <TableCell>{product.stock}</TableCell>
                          <TableCell>{product.stock_minimo}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{product.categoria}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{product.subcategoria}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold">⚠️ Reglas Importantes:</h4>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                      <span className="text-sm">
                        <strong>Campos obligatorios:</strong> nombre, sku, categoria, subcategoria
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                      <span className="text-sm">
                        <strong>SKU único:</strong> Cada producto debe tener un SKU diferente
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                      <span className="text-sm">
                        <strong>Precios:</strong> Usar formato decimal con punto (ej: 25.50)
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                      <span className="text-sm">
                        <strong>Categorías:</strong> Deben existir previamente en el sistema
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                      <span className="text-sm">
                        <strong>Subcategorías:</strong> Deben pertenecer a la categoría especificada
                      </span>
                    </div>
                  </div>
                </div>

                <Button onClick={downloadProductExcel} className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Descargar Ejemplo Completo de Productos
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sales" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">📋 Estructura para Ventas</CardTitle>
                <CardDescription>Así debe verse tu archivo Excel para importar ventas correctamente</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Importante:</strong> Los productos deben existir en el sistema y tener stock suficiente.
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <h4 className="font-semibold">📊 Encabezados Requeridos:</h4>
                  <div className="grid grid-cols-3 gap-2">
                    <Badge variant="outline">producto_sku</Badge>
                    <Badge variant="outline">cantidad</Badge>
                    <Badge variant="outline">precio_unitario</Badge>
                    <Badge variant="outline">cliente_nombre</Badge>
                    <Badge variant="outline">cliente_email</Badge>
                    <Badge variant="outline">notas</Badge>
                    <Badge variant="outline">fecha_venta</Badge>
                  </div>
                </div>

                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="bg-green-50">producto_sku</TableHead>
                        <TableHead className="bg-green-50">cantidad</TableHead>
                        <TableHead className="bg-green-50">precio_unitario</TableHead>
                        <TableHead className="bg-green-50">cliente_nombre</TableHead>
                        <TableHead className="bg-green-50">cliente_email</TableHead>
                        <TableHead className="bg-green-50">notas</TableHead>
                        <TableHead className="bg-green-50">fecha_venta</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {salesExamples.map((sale, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-mono text-sm">{sale.producto_sku}</TableCell>
                          <TableCell>{sale.cantidad}</TableCell>
                          <TableCell>${sale.precio_unitario}</TableCell>
                          <TableCell>{sale.cliente_nombre || <span className="text-gray-400">-</span>}</TableCell>
                          <TableCell className="text-sm">
                            {sale.cliente_email || <span className="text-gray-400">-</span>}
                          </TableCell>
                          <TableCell className="text-sm">
                            {sale.notas || <span className="text-gray-400">-</span>}
                          </TableCell>
                          <TableCell className="font-mono text-sm">{sale.fecha_venta}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold">⚠️ Reglas Importantes:</h4>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                      <span className="text-sm">
                        <strong>Campos obligatorios:</strong> producto_sku, cantidad, precio_unitario
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                      <span className="text-sm">
                        <strong>SKU del producto:</strong> Debe existir en el inventario
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                      <span className="text-sm">
                        <strong>Stock:</strong> Debe haber suficiente stock disponible
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                      <span className="text-sm">
                        <strong>Fecha:</strong> Formato YYYY-MM-DD (ej: 2024-01-15)
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Info className="h-4 w-4 text-blue-600 mt-0.5" />
                      <span className="text-sm">
                        <strong>Campos opcionales:</strong> cliente_nombre, cliente_email, notas, fecha_venta
                      </span>
                    </div>
                  </div>
                </div>

                <Button onClick={downloadSalesExcel} className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Descargar Ejemplo Completo de Ventas
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">💡 Consejos para Excel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-semibold">✅ Buenas Prácticas:</h4>
                <ul className="text-sm space-y-1">
                  <li>• Usa la primera fila para encabezados</li>
                  <li>• No dejes filas vacías entre datos</li>
                  <li>• Guarda como CSV UTF-8 para caracteres especiales</li>
                  <li>• Revisa que no haya espacios extra</li>
                  <li>• Usa formato de texto para SKUs</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold">❌ Evita:</h4>
                <ul className="text-sm space-y-1">
                  <li>• Cambiar el orden de las columnas</li>
                  <li>• Usar comas en los números</li>
                  <li>• Dejar campos obligatorios vacíos</li>
                  <li>• Usar caracteres especiales en SKUs</li>
                  <li>• Mezclar formatos de fecha</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={() => setIsOpen(false)}>Cerrar</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
