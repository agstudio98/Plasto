/**
 * @fileoverview Punto de entrada principal (Entry Point) del Frontend.
 * 
 * Se encarga de inicializar React, configurar el proveedor de Google OAuth
 * e importar los estilos globales y configuraciones de i18n (internacionalización).
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google'

// Importación de Estilos Globales (Tailwind CSS)
import './index.css'

// Configuración de i18n (Carga de idiomas antes que la App)
import './i18n'

// Componente raíz de la aplicación
import { App } from './App.tsx'

/**
 * Identificador de cliente para Google OAuth.
 * Se intenta obtener de las variables de entorno para mayor seguridad (desacoplamiento).
 */
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "404436395526-aki46dpctv25ukqps01ohjtui8h1rua7.apps.googleusercontent.com";

// Renderizado de la aplicación en el DOM
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Envolvemos la App con el proveedor de Google para habilitar el login social en cualquier parte */}
    <GoogleOAuthProvider clientId={googleClientId}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>,
)
