/**
 * @fileoverview Middleware para la gestión de subida de archivos (Multer).
 * 
 * Centraliza la configuración de almacenamiento y validación de tipos de archivos.
 * Esto permite desacoplar la lógica de subida de las definiciones de rutas.
 */

const multer = require('multer');
const path = require('path');

// 1. Configuración de almacenamiento persistente
const storage = multer.diskStorage({
  // Ruta de destino (se crean carpetas si no existen según la lógica del FS)
  destination(req, file, cb) {
    cb(null, 'uploads/avatars/');
  },
  // Generación de nombre único para evitar colisiones de archivos
  filename(req, file, cb) {
    cb(
      null,
      `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

// 2. Filtro de tipos de archivos permitidos (Seguridad)
const fileFilter = (req, file, cb) => {
  const filetypes = /jpg|jpeg|png|webp/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    // Si el tipo no coincide, lanzamos un error que atrapará el controlador
    cb(new Error('Solo se permiten imágenes (JPG, PNG, WEBP)'), false);
  }
};

// 3. Inicialización del objeto Multer con límites de tamaño (ej: 2MB)
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB máximo por archivo
});

module.exports = {
  uploadAvatar: upload.single('image')
};
