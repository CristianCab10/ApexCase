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
  Package,
} from "lucide-react"
import { ImportExamples } from "./import-examples"

interface ProductImportRow {
  name: string
  description?: string
  sku: string
  purchasePrice: string
  salePrice: string
  stock: string
  minStock: string
  categoryName: string
  subcategoryName: string
  rowNumber: number
  status: "pending" | "success" | "error" | "skipped"
  error?: string
}

interface ImportResult {
  total: number
  success: number
  errors: number
  skipped: number
  details: ProductImportRow[]
}

export function ProductsImportExport() {
  const { products, categories, subcategories, addProduct } = useInventory()
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [importData, setImportData] = useState<ProductImportRow[]>([])
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [activeTab, setActiveTab] = useState("upload")
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Función para exportar productos
  const exportProducts = () => {
    const headers = [
      "nombre",
      "descripcion",
      "sku",
      "precio_compra",
      "precio_venta",
      "stock",
      "stock_minimo",
      "categoria",
      "subcategoria",
      "markup",
      "fecha_creacion",
    ]

    const getCategoryName = (categoryId: string) => {
      return categories.find((cat) => cat.id === categoryId)?.name || ""
    }

    const getSubcategoryName = (subcategoryId: string) => {
      return subcategories.find((sub) => sub.id === subcategoryId)?.name || ""
    }

    const csvData = products.map((product) => [
      product.name,
      product.description || "",
      product.sku,
      product.purchasePrice.toString(),
      product.salePrice.toString(),
      product.stock.toString(),
      product.minStock.toString(),
      getCategoryName(product.categoryId),
      getSubcategoryName(product.subcategoryId),
      product.markup.toFixed(2),
      product.createdAt.toLocaleDateString(),
    ])

    const csvContent = [headers, ...csvData].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `productos_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Función para descargar plantilla de productos
  const downloadProductTemplate = () => {
    const csvContent = [
      "nombre,descripcion,sku,precio_compra,precio_venta,stock,stock_minimo,categoria,subcategoria",
      "iPhone 15 Pro,Smartphone Apple 256GB,IPH15PRO256,800.00,1200.00,10,5,Electrónicos,Smartphones",
      "Laptop Dell XPS,Laptop Dell XPS 13 i7 16GB,DELLXPS13I7,1200.00,1800.00,5,2,Electrónicos,Laptops",
      "Camisa Polo,Camisa polo algodón azul,POLO001,25.00,45.00,20,10,Ropa,Camisas",
      "Jeans Levi's,Jeans Levi's 501 talla 32,LEVIS501-32,60.00,120.00,15,8,Ropa,Pantalones",
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", "plantilla_productos.csv")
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

  // Función para procesar archivo de productos
  const processProductFile = async (file: File) => {
    return new Promise<ProductImportRow[]>((resolve, reject) => {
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
          const expectedHeaders = [
            "nombre",
            "sku",
            "precio_compra",
            "precio_venta",
            "stock",
            "categoria",
            "subcategoria",
          ]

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
          const importRows: ProductImportRow[] = []

          for (let i = 1; i < rows.length; i++) {
            const row = rows[i]
            if (row.length >= 7 && row[0] && row[2]) {
              // nombre y sku son obligatorios
              importRows.push({
                name: row[0] || "",
                description: row[1] || "",
                sku: row[2] || "",
                purchasePrice: row[3] || "0",
                salePrice: row[4] || "0",
                stock: row[5] || "0",
                minStock: row[6] || "0",
                categoryName: row[7] || "",
                subcategoryName: row[8] || "",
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
      const data = await processProductFile(selectedFile)
      setImportData(data)
      setActiveTab("preview")
    } catch (error) {
      console.error("Error processing file:", error)
      alert(error instanceof Error ? error.message : "Error al procesar el archivo")
    }
  }

  // Ejecutar importación de productos
  const executeProductImport = async () => {
    if (importData.length === 0) return

    setIsProcessing(true)
    setProgress(0)

    const result: ImportResult = {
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
        if (!row.name || !row.sku) {
          result.details[i].status = "error"
          result.details[i].error = "Nombre y SKU son obligatorios"
          result.errors++
          setProgress(((i + 1) / importData.length) * 100)
          continue
        }

        // Buscar categoría y subcategoría
        const category = categories.find((cat) => cat.name.toLowerCase() === row.categoryName.toLowerCase())
        const subcategory = subcategories.find(
          (sub) => sub.name.toLowerCase() === row.subcategoryName.toLowerCase() && sub.categoryId === category?.id,
        )

        if (!category || !subcategory) {
          result.details[i].status = "error"
          result.details[i].error = "Categoría o subcategoría no encontrada"
          result.errors++
          setProgress(((i + 1) / importData.length) * 100)
          continue
        }

        // Verificar si el SKU ya existe
        const existingProduct = products.find((p) => p.sku.toLowerCase() === row.sku.toLowerCase())
        if (existingProduct) {
          result.details[i].status = "skipped"
          result.details[i].error = "SKU ya existe"
          result.skipped++
          setProgress(((i + 1) / importData.length) * 100)
          continue
        }

        // Crear producto
        await addProduct({
          name: row.name,
          description: row.description,
          sku: row.sku,
          purchasePrice: Number.parseFloat(row.purchasePrice) || 0,
          salePrice: Number.parseFloat(row.salePrice) || 0,
          stock: Number.parseInt(row.stock) || 0,
          minStock: Number.parseInt(row.minStock) || 0,
          categoryId: category.id,
          subcategoryId: subcategory.id,
        })

        result.details[i].status = "success"
        result.success++
      } catch (error) {
        result.details[i].status = "error"
        result.details[i].error = `Error al crear producto: ${error}`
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

  const getStatusIcon = (status: ProductImportRow["status"]) => {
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

  const getStatusBadge = (status: ProductImportRow["status"]) => {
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
      {/* Botón de Ver Ejemplos */}
      <ImportExamples />

      {/* Botón de Exportar */}
      <Dialog open={isExportOpen} onOpenChange={setIsExportOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="w-full sm:w-auto bg-transparent">
            <Download className="h-4 w-4 mr-2" />
            <span className="hidden xs:inline">Exportar Productos</span>
            <span className="xs:hidden">Exportar</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="w-[95vw] max-w-md sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Package className="h-4 w-4 sm:h-5 sm:w-5" />
              Exportar Productos
            </DialogTitle>
            <DialogDescription className="text-sm">Descarga todos los productos en formato CSV</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription className="text-sm">
                Se exportarán <strong>{products.length} productos</strong> con toda su información incluyendo: nombre,
                descripción, SKU, precios, stock, categorías y fechas.
              </AlertDescription>
            </Alert>
            <div className="flex flex-col sm:flex-row justify-end gap-2">
              <Button variant="outline" onClick={() => setIsExportOpen(false)} className="w-full sm:w-auto">
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  exportProducts()
                  setIsExportOpen(false)
                }}
                className="w-full sm:w-auto"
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
          <Button variant="outline" className="w-full sm:w-auto bg-transparent">
            <Upload className="h-4 w-4 mr-2" />
            <span className="hidden xs:inline">Importar Productos</span>
            <span className="xs:hidden">Importar</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="w-[95vw] max-w-sm sm:max-w-2xl lg:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
              <FileSpreadsheet className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="hidden sm:inline">Importación Masiva de Productos</span>
              <span className="sm:hidden">Importar Productos</span>
            </DialogTitle>
            <DialogDescription className="text-sm">
              Importa múltiples productos desde un archivo Excel o CSV
            </DialogDescription>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 text-xs sm:text-sm">
              <TabsTrigger value="upload" className="px-2 py-1">
                <span className="hidden sm:inline">1. Cargar Archivo</span>
                <span className="sm:hidden">Cargar</span>
              </TabsTrigger>
              <TabsTrigger value="preview" disabled={!file} className="px-2 py-1">
                <span className="hidden sm:inline">2. Vista Previa</span>
                <span className="sm:hidden">Vista</span>
              </TabsTrigger>
              <TabsTrigger value="results" disabled={!importResult} className="px-2 py-1">
                <span className="hidden sm:inline">3. Resultados</span>
                <span className="sm:hidden">Resultado</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base sm:text-lg">Paso 1: Preparar archivo</CardTitle>
                  <CardDescription className="text-sm">
                    Descarga la plantilla y complétala con tus productos
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      onClick={downloadProductTemplate}
                      variant="outline"
                      className="w-full sm:flex-1 bg-transparent text-sm"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">Descargar Plantilla CSV</span>
                      <span className="sm:hidden">Plantilla CSV</span>
                    </Button>
                    <ImportExamples />
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription className="text-xs sm:text-sm">
                      <strong>Campos obligatorios:</strong> nombre, sku, categoria, subcategoria
                      <br />
                      <strong>Nota:</strong> Las categorías y subcategorías deben existir previamente en el sistema.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base sm:text-lg">Paso 2: Cargar archivo</CardTitle>
                  <CardDescription className="text-sm">Selecciona tu archivo CSV o Excel completado</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="file-upload" className="text-sm">
                        Archivo CSV o Excel
                      </Label>
                      <Input
                        id="file-upload"
                        type="file"
                        accept=".csv,.xlsx,.xls"
                        onChange={handleFileSelect}
                        ref={fileInputRef}
                        className="mt-1 text-sm"
                      />
                    </div>

                    {file && (
                      <Alert>
                        <CheckCircle className="h-4 w-4" />
                        <AlertDescription className="text-xs sm:text-sm">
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
                <CardHeader className="pb-3">
                  <CardTitle className="text-base sm:text-lg">Vista Previa de Importación</CardTitle>
                  <CardDescription className="text-sm">
                    Revisa los datos antes de importar. Se procesarán {importData.length} productos.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="max-h-60 sm:max-h-96 overflow-auto border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="min-w-[50px] text-xs sm:text-sm">Fila</TableHead>
                          <TableHead className="min-w-[120px] text-xs sm:text-sm">Nombre</TableHead>
                          <TableHead className="min-w-[80px] text-xs sm:text-sm">SKU</TableHead>
                          <TableHead className="min-w-[70px] text-xs sm:text-sm hidden sm:table-cell">
                            P. Compra
                          </TableHead>
                          <TableHead className="min-w-[70px] text-xs sm:text-sm hidden sm:table-cell">
                            P. Venta
                          </TableHead>
                          <TableHead className="min-w-[60px] text-xs sm:text-sm hidden md:table-cell">Stock</TableHead>
                          <TableHead className="min-w-[80px] text-xs sm:text-sm">Categoría</TableHead>
                          <TableHead className="min-w-[80px] text-xs sm:text-sm hidden lg:table-cell">
                            Subcategoría
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {importData.map((row, index) => (
                          <TableRow key={index}>
                            <TableCell className="text-xs sm:text-sm">{row.rowNumber}</TableCell>
                            <TableCell className="font-medium text-xs sm:text-sm">{row.name}</TableCell>
                            <TableCell className="font-mono text-xs">{row.sku}</TableCell>
                            <TableCell className="text-xs sm:text-sm hidden sm:table-cell">
                              ${row.purchasePrice}
                            </TableCell>
                            <TableCell className="text-xs sm:text-sm hidden sm:table-cell">${row.salePrice}</TableCell>
                            <TableCell className="text-xs sm:text-sm hidden md:table-cell">{row.stock}</TableCell>
                            <TableCell className="text-xs sm:text-sm">{row.categoryName}</TableCell>
                            <TableCell className="text-xs sm:text-sm hidden lg:table-cell">
                              {row.subcategoryName}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-center gap-2 mt-4">
                    <Button variant="outline" onClick={resetImport} className="w-full sm:w-auto text-sm bg-transparent">
                      Cancelar
                    </Button>
                    <Button onClick={executeProductImport} disabled={isProcessing} className="w-full sm:w-auto text-sm">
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
                      <div className="flex justify-between text-xs sm:text-sm mb-2">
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
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base sm:text-lg">Resultados de la Importación</CardTitle>
                      <CardDescription className="text-sm">
                        Resumen del proceso de importación completado
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 mb-4">
                        <div className="text-center p-2 border rounded">
                          <div className="text-lg sm:text-2xl font-bold">{importResult.total}</div>
                          <div className="text-xs sm:text-sm text-gray-600">Total</div>
                        </div>
                        <div className="text-center p-2 border rounded">
                          <div className="text-lg sm:text-2xl font-bold text-green-600">{importResult.success}</div>
                          <div className="text-xs sm:text-sm text-gray-600">Exitosos</div>
                        </div>
                        <div className="text-center p-2 border rounded">
                          <div className="text-lg sm:text-2xl font-bold text-yellow-600">{importResult.skipped}</div>
                          <div className="text-xs sm:text-sm text-gray-600">Omitidos</div>
                        </div>
                        <div className="text-center p-2 border rounded">
                          <div className="text-lg sm:text-2xl font-bold text-red-600">{importResult.errors}</div>
                          <div className="text-xs sm:text-sm text-gray-600">Errores</div>
                        </div>
                      </div>

                      {importResult.errors > 0 && (
                        <Alert variant="destructive" className="mb-4">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription className="text-sm">
                            Se encontraron {importResult.errors} errores durante la importación.
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base sm:text-lg">Detalles por Fila</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="max-h-60 sm:max-h-96 overflow-auto border rounded-md">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="min-w-[60px] text-xs sm:text-sm">Estado</TableHead>
                              <TableHead className="min-w-[50px] text-xs sm:text-sm">Fila</TableHead>
                              <TableHead className="min-w-[120px] text-xs sm:text-sm">Producto</TableHead>
                              <TableHead className="min-w-[80px] text-xs sm:text-sm hidden sm:table-cell">
                                SKU
                              </TableHead>
                              <TableHead className="min-w-[80px] text-xs sm:text-sm">Resultado</TableHead>
                              <TableHead className="min-w-[150px] text-xs sm:text-sm hidden md:table-cell">
                                Error/Nota
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {importResult.details.map((row, index) => (
                              <TableRow key={index}>
                                <TableCell>{getStatusIcon(row.status)}</TableCell>
                                <TableCell className="text-xs sm:text-sm">{row.rowNumber}</TableCell>
                                <TableCell className="font-medium text-xs sm:text-sm">{row.name}</TableCell>
                                <TableCell className="font-mono text-xs hidden sm:table-cell">{row.sku}</TableCell>
                                <TableCell>{getStatusBadge(row.status)}</TableCell>
                                <TableCell className="text-xs text-gray-600 hidden md:table-cell">
                                  {row.error || "Procesado correctamente"}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="flex justify-end mt-4">
                        <Button onClick={() => setIsImportOpen(false)} className="w-full sm:w-auto text-sm">
                          Cerrar
                        </Button>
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
