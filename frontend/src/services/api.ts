/**
 * @fileoverview Servicio de API centralizado.
 * 
 * Este módulo actúa como una capa de abstracción para todas las peticiones HTTP
 * hacia el backend. Sigue el principio de Responsabilidad Única (SRP) al centralizar
 * la configuración de fetch, headers y manejo de respuestas.
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

/**
 * Manejador genérico de respuestas del servidor.
 * Procesa el JSON y gestiona los estados de error de forma unificada.
 * 
 * @param {Response} response - Objeto de respuesta de la Fetch API.
 * @returns {Promise<any>} Datos parseados o error rechazado.
 */
async function handleResponse(response: Response) {
  const contentType = response.headers.get('content-type');
  const isJson = contentType && contentType.includes('application/json');
  const result = isJson ? await response.json() : null;

  // Si la respuesta no es exitosa (2xx), lanzamos un error
  if (!response.ok) {
    const error = (result && result.message) || response.statusText;
    return Promise.reject(error);
  }

  // Desenvolvimiento automático: si el backend sigue el estándar { success, data }, devolvemos solo data
  return (result && Object.prototype.hasOwnProperty.call(result, 'data')) ? result.data : result;
}

/**
 * Interfaz para las opciones adicionales de la petición.
 */
interface RequestOptions {
  token?: string;
  isFormData?: boolean;
}

/**
 * Objeto de servicio API.
 * Proporciona métodos desacoplados para realizar operaciones CRUD.
 */
export const api = {
  /**
   * Realiza una petición GET.
   * 
   * @param {string} endpoint - Ruta del recurso (ej: '/users/profile').
   * @param {string} [token] - Token JWT opcional para autenticación.
   */
  get: async (endpoint: string, token?: string) => {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'GET',
      headers,
    });
    return handleResponse(response);
  },

  /**
   * Realiza una petición POST.
   * 
   * @param {string} endpoint - Ruta del recurso.
   * @param {any} body - Cuerpo de la petición.
   * @param {RequestOptions} [options] - Opciones como token o si es FormData.
   */
  post: async (endpoint: string, body: any, options: RequestOptions = {}) => {
    const { token, isFormData = false } = options;
    const headers: HeadersInit = {};
    
    // Si no es FormData, asumimos JSON por defecto
    if (!isFormData) headers['Content-Type'] = 'application/json';
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: isFormData ? body : JSON.stringify(body),
    });
    return handleResponse(response);
  },

  /**
   * Realiza una petición PUT.
   * 
   * @param {string} endpoint - Ruta del recurso.
   * @param {any} body - Datos a actualizar.
   * @param {string} [token] - Token JWT.
   */
  put: async (endpoint: string, body: any, token?: string) => {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body),
    });
    return handleResponse(response);
  },

  /**
   * Realiza una petición DELETE.
   * 
   * @param {string} endpoint - Ruta del recurso.
   * @param {string} [token] - Token JWT.
   */
  delete: async (endpoint: string, token?: string) => {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers,
    });
    return handleResponse(response);
  },
};
