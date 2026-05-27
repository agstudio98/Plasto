/**
 * @fileoverview Middleware de envoltura para funciones asíncronas (Higher-Order Function).
 * 
 * Elimina la necesidad de repetir bloques 'try-catch' en cada controlador.
 * Captura automáticamente cualquier error y lo pasa al middleware global de manejo de errores (next).
 * Esto promueve el principio DRY (Don't Repeat Yourself).
 */

const asyncHandler = (fn) => (req, res, next) => {
  // Resolvemos la promesa de la función 'fn' y, si falla, llamamos a 'next(error)'
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
