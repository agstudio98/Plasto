/**
 * @fileoverview Punto de entrada principal (Entry Point) del Backend
 *
 * Configura y arranca el servidor Express, define los middlewares globales,
 * establece la conexión con la base de datos y enruta las peticiones (Routing).
 */

// 1. Carga de Librerías (Dependencias externas)
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// 2. Importación de configuraciones y servicios locales
const connectDB = require('./config/db');
const seedService = require('./services/seedService');

// 3. Inicialización de variables de entorno
dotenv.config();

// 4. Conexión a la Base de Datos e Inicialización de Datos (Seed)
connectDB().then(() => {
  // Ejecutamos el chequeo de seed de forma asíncrona tras conectar la BBDD
  seedService.checkAndSeed();
});

// 5. Creación de la aplicación Express
const app = express();

// --- 6. MIDDLEWARES GLOBALES ---
// Los middlewares son funciones que se ejecutan antes de llegar a las rutas finales.

// Habilitar CORS para permitir peticiones desde el frontend (Dominio cruzado)
app.use(cors());

// Middleware de Logging (Registro de peticiones entrantes para depuración)
app.use((req, res, next) => {
  console.log(`[Petición Entrante]: ${req.method} ${req.url}`);
  next(); // IMPORTANTE: next() pasa el control al siguiente middleware o ruta.
});

// Middleware para parsear el cuerpo de las peticiones en formato JSON (Límite de 10mb para no saturar la memoria)
app.use(express.json({ limit: '10mb' }));
// Middleware para parsear datos codificados en la URL (formularios)
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// --- 7. RECURSOS ESTÁTICOS ---
// Servir la carpeta 'uploads' estáticamente para acceder a imágenes y avatares.
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- 8. ENRUTAMIENTO (ROUTING) ---
// Centralizamos las rutas de la API bajo el prefijo '/api' (Separación de intereses)
const apiRoutes = require('./routes/index');

// Acoplar todas las rutas del dominio a la aplicación principal
app.use('/api', apiRoutes);

// Ruta de comprobación de estado de salud del servidor (Health check)
app.get('/', (req, res) => {
  res.send('Plasto API está funcionando correctamente...');
});

// --- 9. MANEJO DE ERRORES ---

// Middleware para manejar rutas no encontradas (404 Not Found)
app.use((req, res, next) => {
  console.log(`[404 NO ENCONTRADO]: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    debug: {
      originalUrl: req.originalUrl,
      baseUrl: req.baseUrl,
      path: req.path
    }
  });
});

// Middleware Global de Manejo de Errores (Atrapa cualquier error lanzado en las rutas o middlewares anteriores)
app.use((err, req, res, next) => {
  // Si el status code sigue siendo 200, significa que el error fue inesperado y lo marcamos como 500
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  console.error(`[Error de Sistema]: ${err.message}`);
  
  res.status(statusCode).json({
    success: false,
    message: err.message,
    // La pila de errores (stack) solo se envía en modo desarrollo para seguridad
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

// --- 10. INICIO DEL SERVIDOR ---
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en el puerto ${PORT}`);
});
