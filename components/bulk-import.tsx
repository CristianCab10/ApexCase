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
import { Upload, Download, FileSpreadsheet, AlertTriangle, CheckCircle, XCircle, Loader2, Info } from "lucide-react"

interface ImportRow {
  categoryName: string
  categoryDescription?: string
  subcategoryName?: string
  subcategoryDescription?: string
  rowNumber: number
  status: "pending" | "success" | "error" | "skipped"
  error?: string
}

interface ImportResult {
  total: number
  success: number
  errors: number
  skipped: number
  details: ImportRow[]
}

export function BulkImport() {
  const { categories, addCategory, addSubcategory } = useInventory()
  const [isOpen, setIsOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [importData, setImportData] = useState<ImportRow[]>([])
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [activeTab, setActiveTab] = useState("upload")
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Función para descargar plantilla
  const downloadTemplate = () => {
    const csvContent = [
      "categoria_nombre,categoria_descripcion,subcategoria_nombre,subcategoria_descripcion",
      "Electrónicos,Dispositivos electrónicos y tecnología,Smartphones,Teléfonos inteligentes",
      "Electrónicos,,Laptops,Computadoras portátiles",
      "Ropa,Prendas de vestir y accesorios,Camisas,Camisas para hombre y mujer",
      "Ropa,,Pantalones,Pantalones y jeans",
      "Hogar,Artículos para el hogar,,",
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", "plantilla_categorias.csv")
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
        // Simple CSV parser - en producción usarías una librería como papaparse
        const row = line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""))
        result.push(row)
      }
    }

    return result
  }

  // Función para procesar archivo
  const processFile = async (file: File) => {
    return new Promise<ImportRow[]>((resolve, reject) => {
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
            "categoria_nombre",
            "categoria_descripcion",
            "subcategoria_nombre",
            "subcategoria_descripcion",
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
          const importRows: ImportRow[] = []

          for (let i = 1; i < rows.length; i++) {
            const row = rows[i]
            if (row.length >= 1 && row[0]) {
              // Al menos debe tener nombre de categoría
              importRows.push({
                categoryName: row[0] || "",
                categoryDescription: row[1] || "",
                subcategoryName: row[2] || "",
                subcategoryDescription: row[3] || "",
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

    // Validar tipo de archivo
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
      const data = await processFile(selectedFile)
      setImportData(data)
      setActiveTab("preview")
    } catch (error) {
      console.error("Error processing file:", error)
      alert(error instanceof Error ? error.message : "Error al procesar el archivo")
    }
  }

  // Ejecutar importación
  const executeImport = async () => {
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

    const categoryMap = new Map<string, string>() // nombre -> id

    // Mapear categorías existentes
    categories.forEach((cat) => {
      categoryMap.set(cat.name.toLowerCase(), cat.id)
    })

    for (let i = 0; i < importData.length; i++) {
      const row = importData[i]

      try {
        let categoryId = categoryMap.get(row.categoryName.toLowerCase())

        // Crear categoría si no existe
        if (!categoryId) {
          try {
            const newCategory = await addCategory({
              name: row.categoryName,
              description: row.categoryDescription,
            })
            categoryId = newCategory.id
            categoryMap.set(row.categoryName.toLowerCase(), categoryId)

            result.details[i].status = "success"
          } catch (error) {
            // Si la categoría ya existe (error de duplicado), intentar buscarla
            const existingCategory = categories.find((cat) => cat.name.toLowerCase() === row.categoryName.toLowerCase())
            if (existingCategory) {
              categoryId = existingCategory.id
              categoryMap.set(row.categoryName.toLowerCase(), categoryId)
              result.details[i].status = "skipped"
              result.details[i].error = "Categoría ya existe"
              result.skipped++
            } else {
              result.details[i].status = "error"
              result.details[i].error = `Error al crear categoría: ${error}`
              result.errors++
              setProgress(((i + 1) / importData.length) * 100)
              continue
            }
          }
        } else {
          result.details[i].status = "skipped"
          result.details[i].error = "Categoría ya existe"
          result.skipped++
        }

        // Crear subcategoría si se especifica
        if (row.subcategoryName && categoryId) {
          try {
            await addSubcategory({
              name: row.subcategoryName,
              description: row.subcategoryDescription,
              categoryId: categoryId,
            })

            if (result.details[i].status !== "error") {
              result.details[i].status = "success"
              result.success++
            }
          } catch (error) {
            if (result.details[i].status !== "error") {
              result.details[i].status = "error"
              result.details[i].error = `Error al crear subcategoría: ${error}`
              result.errors++
            }
          }
        } else if (result.details[i].status === "success") {
          result.success++
        }
      } catch (error) {
        result.details[i].status = "error"
        result.details[i].error = `Error general: ${error}`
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

  const getStatusIcon = (status: ImportRow["status"]) => {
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

  const getStatusBadge = (status: ImportRow["status"]) => {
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
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full sm:w-auto bg-transparent p-2">
          <Upload className="h-4 w-4 mr-2" />
          <span className="sm:inline ">Importar desde Excel/CSV</span>
          <span className="sm:hidden">Importar</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <FileSpreadsheet className="h-5 w-5" />
            <span className="sm:inline">Importación Masiva de Categorías</span>
            <span className="sm:hidden">Importar Categorías</span>
          </DialogTitle>
          <DialogDescription className="text-sm">
            Importa múltiples categorías y subcategorías desde un archivo Excel o CSV
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 text-xs sm:text-sm">
            <TabsTrigger value="upload" className="px-2 py-1">
              <span className="sm:inline">1. Cargar Archivo</span>
              <span className="sm:hidden">Cargar</span>
            </TabsTrigger>
            <TabsTrigger value="preview" disabled={!file} className="px-2 py-1">
              <span className="sm:inline">2. Vista Previa</span>
              <span className="sm:hidden">Vista</span>
            </TabsTrigger>
            <TabsTrigger value="results" disabled={!importResult} className="px-2 py-1">
              <span className="sm:inline">3. Resultados</span>
              <span className="sm:hidden">Resultado</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Paso 1: Preparar archivo</CardTitle>
                <CardDescription className="text-sm">
                  Descarga la plantilla y complétala con tus categorías y subcategorías
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  onClick={downloadTemplate}
                  variant="outline"
                  className="w-full bg-transparent text-sm sm:text-base"
                >
                  <Download className="h-4 w-4 mr-2" />
                  <span className="sm:inline">Descargar Plantilla CSV</span>
                  <span className="sm:hidden">Descargar Plantilla</span>
                </Button>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    <strong>Formato del archivo:</strong>
                    <ul className="list-disc list-inside mt-2 space-y-1 text-xs sm:text-sm">
                      <li>
                        <strong>categoria_nombre:</strong> Nombre de la categoría (obligatorio)
                      </li>
                      <li>
                        <strong>categoria_descripcion:</strong> Descripción de la categoría (opcional)
                      </li>
                      <li>
                        <strong>subcategoria_nombre:</strong> Nombre de la subcategoría (opcional)
                      </li>
                      <li>
                        <strong>subcategoria_descripcion:</strong> Descripción de la subcategoría (opcional)
                      </li>
                    </ul>
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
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
                      <AlertDescription className="text-sm">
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
                <CardTitle className="text-base sm:text-lg">Vista Previa de Importación</CardTitle>
                <CardDescription className="text-sm">
                  Revisa los datos antes de importar. Se procesarán {importData.length} filas.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="max-h-96 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs sm:text-sm min-w-[50px]">Fila</TableHead>
                        <TableHead className="text-xs sm:text-sm min-w-[120px]">Categoría</TableHead>
                        <TableHead className="text-xs sm:text-sm min-w-[100px] hidden sm:table-cell">
                          Descripción Cat.
                        </TableHead>
                        <TableHead className="text-xs sm:text-sm min-w-[120px]">Subcategoría</TableHead>
                        <TableHead className="text-xs sm:text-sm min-w-[100px] hidden sm:table-cell">
                          Descripción Sub.
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {importData.map((row, index) => (
                        <TableRow key={index}>
                          <TableCell className="text-xs sm:text-sm">{row.rowNumber}</TableCell>
                          <TableCell className="font-medium text-xs sm:text-sm">{row.categoryName}</TableCell>
                          <TableCell className="text-xs text-gray-600 hidden sm:table-cell">
                            {row.categoryDescription || "-"}
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm">{row.subcategoryName || "-"}</TableCell>
                          <TableCell className="text-xs text-gray-600 hidden sm:table-cell">
                            {row.subcategoryDescription || "-"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0 mt-4">
                  <Button variant="outline" onClick={resetImport} className="w-full sm:w-auto text-sm bg-transparent">
                    Cancelar
                  </Button>
                  <Button onClick={executeImport} disabled={isProcessing} className="w-full sm:w-auto text-sm">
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
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Resultados de la Importación</CardTitle>
                    <CardDescription className="text-sm">Resumen del proceso de importación completado</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-lg sm:text-2xl font-bold">{importResult.total}</div>
                        <div className="text-xs sm:text-sm text-gray-600">Total</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg sm:text-2xl font-bold text-green-600">{importResult.success}</div>
                        <div className="text-xs sm:text-sm text-gray-600">Exitosos</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg sm:text-2xl font-bold text-yellow-600">{importResult.skipped}</div>
                        <div className="text-xs sm:text-sm text-gray-600">Omitidos</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg sm:text-2xl font-bold text-red-600">{importResult.errors}</div>
                        <div className="text-xs sm:text-sm text-gray-600">Errores</div>
                      </div>
                    </div>

                    {importResult.errors > 0 && (
                      <Alert variant="destructive" className="mb-4">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription className="text-sm">
                          Se encontraron {importResult.errors} errores durante la importación. Revisa los detalles
                          abajo.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Detalles por Fila</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="max-h-96 overflow-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm min-w-[60px]">Estado</TableHead>
                            <TableHead className="text-xs sm:text-sm min-w-[50px]">Fila</TableHead>
                            <TableHead className="text-xs sm:text-sm min-w-[120px]">Categoría</TableHead>
                            <TableHead className="text-xs sm:text-sm min-w-[120px] hidden sm:table-cell">
                              Subcategoría
                            </TableHead>
                            <TableHead className="text-xs sm:text-sm min-w-[80px]">Resultado</TableHead>
                            <TableHead className="text-xs sm:text-sm min-w-[150px] hidden md:table-cell">
                              Error/Nota
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {importResult.details.map((row, index) => (
                            <TableRow key={index}>
                              <TableCell>{getStatusIcon(row.status)}</TableCell>
                              <TableCell className="text-xs sm:text-sm">{row.rowNumber}</TableCell>
                              <TableCell className="font-medium text-xs sm:text-sm">{row.categoryName}</TableCell>
                              <TableCell className="text-xs sm:text-sm hidden sm:table-cell">
                                {row.subcategoryName || "-"}
                              </TableCell>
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
                      <Button onClick={() => setIsOpen(false)} className="w-full sm:w-auto text-sm">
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
  )
}
