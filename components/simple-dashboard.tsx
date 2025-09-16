"use client"

export function SimpleDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Dashboard de Inventario</h2>
        <p className="text-gray-600">Resumen general de tu sistema de gestión de stock</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="card">
          <div className="card-header">
            <h3 className="font-medium text-sm">Total Productos</h3>
          </div>
          <div className="card-content">
            <div className="text-2xl font-bold text-blue-600">0</div>
            <p className="text-xs text-gray-500">Productos en inventario</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="font-medium text-sm">Categorías</h3>
          </div>
          <div className="card-content">
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-gray-500">Categorías principales</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="font-medium text-sm">Subcategorías</h3>
          </div>
          <div className="card-content">
            <div className="text-2xl font-bold">23</div>
            <p className="text-xs text-gray-500">Subcategorías activas</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="font-medium text-sm">Stock Bajo</h3>
          </div>
          <div className="card-content">
            <div className="text-2xl font-bold text-red-600">0</div>
            <p className="text-xs text-gray-500">Productos con stock mínimo</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="font-medium text-sm">Total Ventas</h3>
          </div>
          <div className="card-content">
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-gray-500">Transacciones realizadas</p>
          </div>
        </div>

        <div className="card bg-green-50">
          <div className="card-header">
            <h3 className="font-medium text-sm">Monto Ventas</h3>
          </div>
          <div className="card-content">
            <div className="text-2xl font-bold text-green-600">$0</div>
            <p className="text-xs text-gray-500">Ingresos por ventas</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Valor Total del Inventario</h3>
            <p className="card-description">Valor monetario total de todos los productos</p>
          </div>
          <div className="card-content">
            <div className="text-3xl font-bold text-green-600">$0</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Productos con Stock Bajo</h3>
            <p className="card-description">Productos que necesitan reabastecimiento</p>
          </div>
          <div className="card-content">
            <p className="text-sm text-gray-500">✅ Todos los productos tienen stock suficiente</p>
          </div>
        </div>
      </div>
    </div>
  )
}
