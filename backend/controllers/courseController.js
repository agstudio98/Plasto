/**
 * @fileoverview Controlador de Cursos.
 */

const courseService = require('../services/courseService');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * Obtiene todos los cursos.
 */
const getCourses = asyncHandler(async (req, res) => {
  const courses = await courseService.getAllCourses(req.query);
  successResponse(res, courses);
});

/**
 * Obtiene un curso por su ID.
 */
const getCourseById = asyncHandler(async (req, res) => {
  const course = await courseService.getCourseById(req.params.id);
  if (!course) return errorResponse(res, 'Curso no encontrado', 404);
  successResponse(res, course);
});

/**
 * Crea un nuevo curso.
 */
const createCourse = asyncHandler(async (req, res) => {
  const course = await courseService.createCourse(req.body, req.user._id);
  successResponse(res, course, 'Curso creado exitosamente', 201);
});

/**
 * Actualiza un curso existente.
 */
const updateCourse = asyncHandler(async (req, res) => {
  const updatedCourse = await courseService.updateCourse(req.params.id, req.body, req.user._id);
  successResponse(res, updatedCourse, 'Curso actualizado correctamente');
});

/**
 * Elimina un curso.
 */
const deleteCourse = asyncHandler(async (req, res) => {
  const result = await courseService.deleteCourse(req.params.id, req.user._id);
  successResponse(res, result);
});

/**
 * Añade un comentario a un curso.
 */
const addComment = asyncHandler(async (req, res) => {
  const comment = await courseService.addCourseComment(req.params.id, req.body, req.user._id);
  successResponse(res, comment, 'Comentario añadido exitosamente', 201);
});

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addComment,
};
