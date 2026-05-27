/**
 * @fileoverview Componente Principal de la Aplicación (App)
 * 
 * Este archivo centraliza la configuración del Router de React y 
 * define la estructura base (Layout) que se repite en todas las páginas.
 * Aplica el principio de Composición al envolver toda la app con el AuthProvider.
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// -- COMPONENTES DE ESTRUCTURA (Layout) --
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// -- PROVEEDORES DE CONTEXTO (Global State) --
import { AuthProvider } from './context/AuthContext';

// -- PÁGINAS (Vistas principales) --
import { Home } from './pages/Home/Home';
import { Support } from './pages/Support/Support';
import { Login } from './pages/Auth/Login';
import { Register } from './pages/Auth/Register';
import { GestorUser } from './pages/User/GestorUser';
import { Creator } from './pages/Creator/Creator';
import { Catalog } from './pages/Catalog/Catalog';
import { Forum } from './pages/Forum/Forum';
import { CourseDetail } from './pages/Catalog/CourseDetail';

// Configuración de i18n
import './i18n';

/**
 * Componente App: Orquestador de Rutas y Estado Global.
 */
export const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        {/* Contenedor principal con flexbox para empujar el footer al fondo si hay poco contenido */}
        <div className="flex flex-col min-h-screen bg-white text-gray-900 transition-colors duration-300">
          
          {/* Barra de Navegación superior */}
          <Navbar />
          
          {/* Área de Contenido Dinámico (Cambiante según la URL) */}
          <main className="flex-grow flex flex-col">
            <Routes>
              {/* Definición de Rutas Públicas y Privadas */}
              <Route path="/" element={<Home />} />
              <Route path="/catalog" element={<Catalog />} />
              <Route path="/forum" element={<Forum />} />
              <Route path="/course/:id" element={<CourseDetail />} />
              <Route path="/support" element={<Support />} />
              
              {/* Rutas de Autenticación */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Rutas de Usuario y Gestión */}
              <Route path="/profile" element={<GestorUser />} />
              <Route path="/creator" element={<Creator />} />
            </Routes>
          </main>
          
          {/* Pie de página compartido */}
          <Footer />
          
        </div>
      </Router>
    </AuthProvider>
  );
};
