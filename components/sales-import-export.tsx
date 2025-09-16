"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useInventory } from "@/context/inventory-context"
import {
  Upload,
  Download,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Loader2,
  Info,
  BarChart3,
} from "lucide-react"

interface SaleImportRow {
  productSku: string
  quantity: string
  unitPrice: string
  customerName?: string
  customerEmail?: string
  notes?: string
  saleDate?: string
  rowNumber: number
  status: "pending" | "success" | "error" | "skipped"
  error?: string
}

interface SaleImportResult {
  total: number
  success: number
  errors: number
  skipped: number
  details: SaleImportRow[]
}

export function SalesImportExport() {
  const { sales, products, addSale } = useInventory()
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [importData, setImportData] = useState<SaleImportRow[]>([])
  const [importResult, setImportResult] = useState<SaleImportResult | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [activeTab, setActiveTab] = useState("upload")
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Función para exportar ventas
  const exportSales = () => {
    const headers = [
      "fecha_venta",
      "producto_sku",
      "producto_nombre",
      "cantidad",
      "precio_unitario",
      "precio_total",
      "cliente_nombre",
      "cliente_email",
      "notas",
    ]

    const getProductInfo = (productId: string) => {
      const product = products.find((p) => p.id === productId)
      return {
        sku: product?.sku || "",
        name: product?.name || "Producto eliminado",
      }
    }

    const csvData = sales.map((sale) => {
      const productInfo = getProductInfo(sale.productId)
      return [
        sale.saleDate.toISOString().split("T")[0],
        productInfo.sku,
        productInfo.name,
        sale.quantity.toString(),
        sale.unitPrice.toString(),
        sale.totalPrice.toString(),
        sale.customerName || "",
        sale.customerEmail || "",
        sale.notes || "",
      ]
    })

    const csvContent = [headers, ...csvData].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `ventas_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Función para descargar plantilla de ventas
  const downloadSaleTemplate = () => {
    const csvContent = [
      "producto_sku,cantidad,precio_unitario,cliente_nombre,cliente_email,notas,fecha_venta",
      "IPH15PRO256,1,1200.00,Juan Pérez,juan@email.com,Venta en efectivo,2024-01-15",
      "DELLXPS13I7,2,1800.00,María García,maria@email.com,Venta corporativa,2024-01-16",
      "POLO001,5,45.00,Carlos López,carlos@email.com,,2024-01-17",
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", "plantilla_ventas.csv")
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Función para parsear CSV
  const parseCSV = (text: string): string[][] => {
    const lines = text.split("\n")
    const result: string[][] = []

    for (const line of lines) {
      if (line.trim()) {
        const row = line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""))
        result.push(row)
      }
    }

    return result
  }

  // Función para procesar archivo de ventas
  const processSaleFile = async (file: File) => {
    return new Promise<SaleImportRow[]>((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = (e) => {
        try {
          const text = e.target?.result as string
          const rows = parseCSV(text)

          if (rows.length === 0) {
            reject(new Error("El archivo está vacío"))
            return
          }

          // Verificar encabezados
          const headers = rows[0].map((h) => h.toLowerCase())
          const expectedHeaders = ["producto_sku", "cantidad", "precio_unitario"]

          const hasValidHeaders = expectedHeaders.every((header) =>
            headers.some((h) => h.includes(header.replace("_", ""))),
          )

          if (!hasValidHeaders) {
            reject(
              new Error(
                "El archivo no tiene los encabezados correctos. Descarga la plantilla para ver el formato esperado.",
              ),
            )
            return
          }

          // Procesar filas de datos
          const importRows: SaleImportRow[] = []

          for (let i = 1; i < rows.length; i++) {
            const row = rows[i]
            if (row.length >= 3 && row[0] && row[1] && row[2]) {
              // SKU, cantidad y precio son obligatorios
              importRows.push({
                productSku: row[0] || "",
                quantity: row[1] || "0",
                unitPrice: row[2] || "0",
                customerName: row[3] || "",
                customerEmail: row[4] || "",
                notes: row[5] || "",
                saleDate: row[6] || "",
                rowNumber: i + 1,
                status: "pending",
              })
            }
          }

          resolve(importRows)
        } catch (error) {
          reject(error)
        }
      }

      reader.onerror = () => reject(new Error("Error al leer el archivo"))
      reader.readAsText(file)
    })
  }

  // Manejar selección de archivo
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    const validTypes = [
      "text/csv",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ]
    if (!validTypes.includes(selectedFile.type) && !selectedFile.name.endsWith(".csv")) {
      alert("Por favor selecciona un archivo CSV o Excel")
      return
    }

    setFile(selectedFile)

    try {
      const data = await processSaleFile(selectedFile)
      setImportData(data)
      setActiveTab("preview")
    } catch (error) {
      console.error("Error processing file:", error)
      alert(error instanceof Error ? error.message : "Error al procesar el archivo")
    }
  }

  // Ejecutar importación de ventas
  const executeSaleImport = async () => {
    if (importData.length === 0) return

    setIsProcessing(true)
    setProgress(0)

    const result: SaleImportResult = {
      total: importData.length,
      success: 0,
      errors: 0,
      skipped: 0,
      details: [...importData],
    }

    for (let i = 0; i < importData.length; i++) {
      const row = importData[i]

      try {
        // Validar datos obligatorios
        if (!row.productSku || !row.quantity || !row.unitPrice) {
          result.details[i].status = "error"
          result.details[i].error = "SKU del producto, cantidad y precio son obligatorios"
          result.errors++
          setProgress(((i + 1) / importData.length) * 100)
          continue
        }

        // Buscar producto por SKU
        const product = products.find((p) => p.sku.toLowerCase() === row.productSku.toLowerCase())
        if (!product) {
          result.details[i].status = "error"
          result.details[i].error = "Producto no encontrado"
          result.errors++
          setProgress(((i + 1) / importData.length) * 100)
          continue
        }

        const quantity = Number.parseInt(row.quantity)
        const unitPrice = Number.parseFloat(row.unitPrice)

        // Validar stock disponible
        if (quantity > product.stock) {
          result.details[i].status = "error"
          result.details[i].error = `Stock insuficiente. Disponible: ${product.stock}`
          result.errors++
          setProgress(((i + 1) / importData.length) * 100)
          continue
        }

        // Crear venta
        await addSale({
          productId: product.id,
          quantity: quantity,
          unitPrice: unitPrice,
          totalPrice: quantity * unitPrice,
          customerName: row.customerName,
          customerEmail: row.customerEmail,
          notes: row.notes,
        })

        result.details[i].status = "success"
        result.success++
      } catch (error) {
        result.details[i].status = "error"
        result.details[i].error = `Error al crear venta: ${error}`
        result.errors++
      }

      setProgress(((i + 1) / importData.length) * 100)
    }

    setImportResult(result)
    setIsProcessing(false)
    setActiveTab("results")
  }

  // Resetear estado
  const resetImport = () => {
    setFile(null)
    setImportData([])
    setImportResult(null)
    setProgress(0)
    setActiveTab("upload")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const getStatusIcon = (status: SaleImportRow["status"]) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "error":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "skipped":
        return <Info className="h-4 w-4 text-yellow-600" />
      default:
        return <div className="h-4 w-4 rounded-full bg-gray-300" />
    }
  }

  const getStatusBadge = (status: SaleImportRow["status"]) => {
    switch (status) {
      case "success":
        return <Badge className="bg-green-100 text-green-800">Éxito</Badge>
      case "error":
        return <Badge variant="destructive">Error</Badge>
      case "skipped":
        return <Badge className="bg-yellow-100 text-yellow-800">Omitido</Badge>
      default:
        return <Badge variant="secondary">Pendiente</Badge>
    }
  }

  return (
    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
      {/* Botón de Exportar */}
      <Dialog open={isExportOpen} onOpenChange={setIsExportOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full sm:w-auto text-xs sm:text-sm bg-transparent">
            <Download className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            <span className="hidden xs:inline">Exportar</span>
            <span className="xs:hidden">Export</span>
            <span className="hidden sm:inline ml-1">Ventas</span>
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Exportar Ventas
            </DialogTitle>
            <DialogDescription>Descarga todas las ventas en formato CSV</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Se exportarán <strong>{sales.length} ventas</strong> con toda su información incluyendo: fechas,
                productos, cantidades, precios, clientes y notas.
              </AlertDescription>
            </Alert>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsExportOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  exportSales()
                  setIsExportOpen(false)
                }}
              >
                <Download className="h-4 w-4 mr-2" />
                Descargar CSV
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Botón de Importar */}
      <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full sm:w-auto text-xs sm:text-sm bg-transparent">
            <Upload className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            <span className="hidden xs:inline">Importar</span>
            <span className="xs:hidden">Import</span>
            <span className="hidden sm:inline ml-1">Ventas</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Importación Masiva de Ventas
            </DialogTitle>
            <DialogDescription>Importa múltiples ventas desde un archivo Excel o CSV</DialogDescription>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="upload">1. Cargar Archivo</TabsTrigger>
              <TabsTrigger value="preview" disabled={!file}>
                2. Vista Previa
              </TabsTrigger>
              <TabsTrigger value="results" disabled={!importResult}>
                3. Resultados
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Paso 1: Preparar archivo</CardTitle>
                  <CardDescription>Descarga la plantilla y complétala con tus ventas</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button onClick={downloadSaleTemplate} variant="outline" className="w-full bg-transparent">
                    <Download className="h-4 w-4 mr-2" />
                    Descargar Plantilla CSV
                  </Button>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Campos obligatorios:</strong> producto_sku, cantidad, precio_unitario
                      <br />
                      <strong>Nota:</strong> Los productos deben existir y tener stock suficiente.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Paso 2: Cargar archivo</CardTitle>
                  <CardDescription>Selecciona tu archivo CSV o Excel completado</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="file-upload">Archivo CSV o Excel</Label>
                      <Input
                        id="file-upload"
                        type="file"
                        accept=".csv,.xlsx,.xls"
                        onChange={handleFileSelect}
                        ref={fileInputRef}
                        className="mt-1"
                      />
                    </div>

                    {file && (
                      <Alert>
                        <CheckCircle className="h-4 w-4" />
                        <AlertDescription>
                          Archivo cargado: <strong>{file.name}</strong> ({(file.size / 1024).toFixed(1)} KB)
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="preview" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Vista Previa de Importación</CardTitle>
                  <CardDescription>
                    Revisa los datos antes de importar. Se procesarán {importData.length} ventas.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="max-h-96 overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fila</TableHead>
                          <TableHead>SKU Producto</TableHead>
                          <TableHead>Cantidad</TableHead>
                          <TableHead>Precio Unit.</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Cliente</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {importData.map((row, index) => (
                          <TableRow key={index}>
                            <TableCell>{row.rowNumber}</TableCell>
                            <TableCell className="font-mono text-sm">{row.productSku}</TableCell>
                            <TableCell>{row.quantity}</TableCell>
                            <TableCell>${row.unitPrice}</TableCell>
                            <TableCell className="font-medium">
                              ${(Number.parseFloat(row.quantity) * Number.parseFloat(row.unitPrice)).toFixed(2)}
                            </TableCell>
                            <TableCell>{row.customerName || "-"}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="flex justify-between items-center mt-4">
                    <Button variant="outline" onClick={resetImport}>
                      Cancelar
                    </Button>
                    <Button onClick={executeSaleImport} disabled={isProcessing}>
                      {isProcessing ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Importando...
                        </>
                      ) : (
                        "Iniciar Importación"
                      )}
                    </Button>
                  </div>

                  {isProcessing && (
                    <div className="mt-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span>Progreso de importación</span>
                        <span>{Math.round(progress)}%</span>
                      </div>
                      <Progress value={progress} className="w-full" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="results" className="space-y-4">
              {importResult && (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Resultados de la Importación</CardTitle>
                      <CardDescription>Resumen del proceso de importación completado</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-4 gap-4 mb-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold">{importResult.total}</div>
                          <div className="text-sm text-gray-600">Total</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">{importResult.success}</div>
                          <div className="text-sm text-gray-600">Exitosos</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-yellow-600">{importResult.skipped}</div>
                          <div className="text-sm text-gray-600">Omitidos</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-red-600">{importResult.errors}</div>
                          <div className="text-sm text-gray-600">Errores</div>
                        </div>
                      </div>

                      {importResult.errors > 0 && (
                        <Alert variant="destructive" className="mb-4">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            Se encontraron {importResult.errors} errores durante la importación.
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Detalles por Fila</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="max-h-96 overflow-y-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Estado</TableHead>
                              <TableHead>Fila</TableHead>
                              <TableHead>SKU</TableHead>
                              <TableHead>Cantidad</TableHead>
                              <TableHead>Resultado</TableHead>
                              <TableHead>Error/Nota</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {importResult.details.map((row, index) => (
                              <TableRow key={index}>
                                <TableCell>{getStatusIcon(row.status)}</TableCell>
                                <TableCell>{row.rowNumber}</TableCell>
                                <TableCell className="font-mono text-sm">{row.productSku}</TableCell>
                                <TableCell>{row.quantity}</TableCell>
                                <TableCell>{getStatusBadge(row.status)}</TableCell>
                                <TableCell className="text-sm text-gray-600">
                                  {row.error || "Procesado correctamente"}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="flex justify-end mt-4">
                        <Button onClick={() => setIsImportOpen(false)}>Cerrar</Button>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  )
}
