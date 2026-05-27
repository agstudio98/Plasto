/**
 * @fileoverview Controlador del Foro (Temas y Comentarios).
 */

const topicService = require('../services/topicService');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * Obtiene la lista de temas.
 */
const getTopics = asyncHandler(async (req, res) => {
  const result = await topicService.getTopics(req.query);
  successResponse(res, result);
});

/**
 * Obtiene un tema por su ID.
 */
const getTopicById = asyncHandler(async (req, res) => {
  const topic = await topicService.getTopicById(req.params.id);
  if (!topic) return errorResponse(res, 'Tema no encontrado', 404);
  successResponse(res, topic);
});

/**
 * Crea un nuevo tema de debate.
 */
const createTopic = asyncHandler(async (req, res) => {
  const topic = await topicService.createTopic(req.body, req.user._id);
  successResponse(res, topic, 'Debate publicado exitosamente', 201);
});

/**
 * Actualiza un tema de debate existente.
 */
const updateTopic = asyncHandler(async (req, res) => {
  const topic = await topicService.updateTopic(req.params.id, req.body, req.user._id);
  successResponse(res, topic, 'Debate actualizado exitosamente');
});

/**
 * Obtiene los comentarios estructurados de un tema.
 */
const getTopicComments = asyncHandler(async (req, res) => {
  const comments = await topicService.getThreadedComments(req.params.id);
  successResponse(res, comments);
});

/**
 * Añade un comentario a un debate.
 */
const addComment = asyncHandler(async (req, res) => {
  const comment = await topicService.addTopicComment(req.params.id, req.body, req.user._id);
  successResponse(res, comment, 'Comentario publicado', 201);
});

/**
 * Elimina un tema.
 */
const deleteTopic = asyncHandler(async (req, res) => {
  try {
    await topicService.deleteTopic(req.params.id, req.user._id);
    successResponse(res, null, 'Debate eliminado con éxito');
  } catch (error) {
    errorResponse(res, error.message, error.statusCode || 500);
  }
});

module.exports = {
  getTopics,
  getTopicById,
  createTopic,
  updateTopic,
  getTopicComments,
  addComment,
  deleteTopic,
};
