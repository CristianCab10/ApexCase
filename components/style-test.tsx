"use client"

export function StyleTest() {
  return (
    <div className="p-8 bg-blue-100 dark:bg-blue-900 rounded-lg shadow-lg">
      <h1 className="text-2xl font-bold text-blue-800 dark:text-blue-200 mb-4">Test de Estilos Tailwind</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-md shadow">
          <h2 className="font-semibold text-gray-900 dark:text-white">Card 1</h2>
          <p className="text-gray-600 dark:text-gray-300">Contenido de prueba</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-md shadow">
          <h2 className="font-semibold text-gray-900 dark:text-white">Card 2</h2>
          <p className="text-gray-600 dark:text-gray-300">Contenido de prueba</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-md shadow">
          <h2 className="font-semibold text-gray-900 dark:text-white">Card 3</h2>
          <p className="text-gray-600 dark:text-gray-300">Contenido de prueba</p>
        </div>
      </div>
      <button className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors">
        Botón de Prueba
      </button>
    </div>
  )
}
