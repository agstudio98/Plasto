/**
 * @fileoverview Utilidad para estandarizar las respuestas de la API.
 * 
 * Sigue el patrón DTO (Data Transfer Object) para asegurar que el frontend siempre
 * reciba la misma estructura de datos, facilitando el manejo de estados.
 */

/**
 * Envía una respuesta de éxito estandarizada.
 * 
 * @param {Object} res - Objeto de respuesta Express.
 * @param {any} data - Datos a enviar al cliente.
 * @param {string} [message] - Mensaje opcional de éxito.
 * @param {number} [statusCode=200] - Código de estado HTTP.
 */
const successResponse = (res, data, message = 'Operación exitosa', statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Envía una respuesta de error estandarizada.
 * 
 * @param {Object} res - Objeto de respuesta Express.
 * @param {string} message - Mensaje de error descriptivo.
 * @param {number} [statusCode=500] - Código de estado HTTP.
 * @param {any} [errors=null] - Detalles adicionales del error (ej: validaciones).
 */
const errorResponse = (res, message, statusCode = 500, errors = null) => {
  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

module.exports = {
  successResponse,
  errorResponse,
};
