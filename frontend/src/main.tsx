/**
 * @fileoverview Punto de entrada principal (Entry Point) del Frontend.
 * 
 * Se encarga de inicializar React e importar los estilos globales y
 * configuraciones de i18n (internacionalización).
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Importación de Estilos Globales (Tailwind CSS)
import './index.css'

// Configuración de i18n (Carga de idiomas antes que la App)
import './i18n'

// Componente raíz de la aplicación
import { App } from './App.tsx'

// Renderizado de la aplicación en el DOM
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
