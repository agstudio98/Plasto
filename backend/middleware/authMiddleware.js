/**
 * @fileoverview Middleware de Protección de Rutas (Autenticación JWT).
 * 
 * Este middleware verifica la validez del token JWT en el encabezado de la petición.
 * Sigue el principio de Responsabilidad Única asegurando que solo usuarios
 * autenticados accedan a recursos privados.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { errorResponse } = require('../utils/apiResponse');

/**
 * Middleware 'protect': Valida el token Bearer y añade el usuario a la petición.
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // 1. Extraer token del encabezado 'Authorization'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // 2. Decodificar y verificar token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 3. Obtener el usuario del token (sin la contraseña)
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return errorResponse(res, 'Usuario no encontrado en el sistema', 401);
      }
      
      return next(); // Continuar a la siguiente función
      
    } catch (error) {
      console.error('[AuthMiddleware] Fallo de verificación:', error.message);
      return errorResponse(res, 'Token no válido o expirado', 401);
    }
  }

  // 4. Fallback si no hay token
  if (!token) {
    return errorResponse(res, 'No autorizado, falta el token de acceso', 401);
  }
});

module.exports = { protect };
