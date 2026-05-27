/**
 * @fileoverview Servicio de Lógica de Negocio para el Foro.
 * 
 * Gestiona la obtención de temas incluyendo metadatos dinámicos como
 * el conteo de comentarios y la valoración media (estrellas).
 */

const Topic = require('../models/Topic');
const Comment = require('../models/Comment');
const User = require('../models/User');
const mongoose = require('mongoose');

/**
 * Obtiene la lista de temas con estadísticas calculadas.
 */
const getTopics = async (queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = parseInt(queryParams.limit, 10) || 10;
  const search = queryParams.search || '';
  const category = queryParams.category || 'All';
  const authorId = queryParams.author;

  const query = {};
  
  // 1. Filtro de Autor (Prioritario para GestorUser)
  // Intentamos obtener el ID tanto de query.author como de query.authorId por si acaso
  const finalAuthorId = authorId || queryParams.authorId;
  if (finalAuthorId && mongoose.Types.ObjectId.isValid(finalAuthorId)) {
    query.author = new mongoose.Types.ObjectId(finalAuthorId);
  }

  // 2. Filtro de Búsqueda (Solo si no estamos filtrando por autor explícito)
  if (search && !query.author) {
    if (search.startsWith('@')) {
      const username = search.substring(1);
      const author = await User.findOne({ 
        username: { $regex: new RegExp(`^${username}$`, 'i') } 
      });
      if (author) {
        query.author = author._id;
      } else {
        query._id = new mongoose.Types.ObjectId();
      }
    } else {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }
  }

  // 3. Filtro de Categoría
  if (category && category !== 'All') {
    query.category = category;
  }

  // 1. Consulta base de temas
  const [total, topics] = await Promise.all([
    Topic.countDocuments(query),
    Topic.find(query)
      .populate('author', 'username name avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
  ]);

  // 2. Cálculo de estadísticas por cada tema (Conteo y Valoración Media)
  const topicsWithStats = await Promise.all(topics.map(async (topic) => {
    const stats = await Comment.aggregate([
      { $match: { topic: topic._id, rating: { $exists: true, $ne: null, $gt: 0 } } },
      { 
        $group: { 
          _id: null, 
          averageRating: { $avg: "$rating" },
          totalRatings: { $sum: 1 }
        } 
      }
    ]);

    const commentCount = await Comment.countDocuments({ topic: topic._id });
    
    return { 
      ...topic, 
      commentCount,
      averageRating: stats.length > 0 ? parseFloat(stats[0].averageRating.toFixed(1)) : 0,
      totalRatings: stats.length > 0 ? stats[0].totalRatings : 0
    };
  }));

  return {
    topics: topicsWithStats,
    page,
    pages: Math.ceil(total / limit) || 1,
    total
  };
};

/**
 * Obtiene un tema detallado incluyendo su valoración actual.
 */
const getTopicById = async (id) => {
  const topic = await Topic.findById(id).populate('author', 'username name avatar').lean();
  if (!topic) return null;

  // Calculamos la valoración específica para este tema
  const stats = await Comment.aggregate([
    { $match: { topic: new mongoose.Types.ObjectId(id), rating: { $exists: true, $ne: null, $gt: 0 } } },
    { 
      $group: { 
        _id: null, 
        averageRating: { $avg: "$rating" },
        totalRatings: { $sum: 1 }
      } 
    }
  ]);

  return {
    ...topic,
    averageRating: stats.length > 0 ? parseFloat(stats[0].averageRating.toFixed(1)) : 0,
    totalRatings: stats.length > 0 ? stats[0].totalRatings : 0
  };
};

/**
 * Lógica para crear temas y comentarios (Se mantienen igual)
 */
const createTopic = async (topicData, userId) => {
  const topic = new Topic({ ...topicData, author: userId });
  return await topic.save();
};

/**
 * Actualiza un tema existente.
 */
const updateTopic = async (id, updateData, userId) => {
  const topic = await Topic.findById(id);
  if (!topic) {
    const error = new Error('Tema no encontrado');
    error.statusCode = 404;
    throw error;
  }

  if (topic.author.toString() !== userId.toString()) {
    const error = new Error('No tienes permisos para editar este debate');
    error.statusCode = 403;
    throw error;
  }

  Object.assign(topic, updateData);
  return await topic.save();
};

const getThreadedComments = async (topicId) => {
  const comments = await Comment.find({ topic: topicId })
    .populate('user', 'username name avatar')
    .sort({ createdAt: 1 });
  
  const commentMap = {};
  const threadedComments = [];

  comments.forEach(comment => {
    if (comment.user) {
      commentMap[comment._id.toString()] = { ...comment._doc, replies: [] };
    }
  });

  comments.forEach(comment => {
    if (!comment.user) return;
    const commentId = comment._id.toString();
    if (comment.parentComment) {
      const parentId = comment.parentComment.toString();
      if (commentMap[parentId]) {
        commentMap[parentId].replies.push(commentMap[commentId]);
      } else {
        threadedComments.push(commentMap[commentId]);
      }
    } else {
      threadedComments.push(commentMap[commentId]);
    }
  });

  return threadedComments;
};

const addTopicComment = async (topicId, commentData, userId) => {
  const comment = new Comment({ topic: topicId, user: userId, ...commentData });
  const savedComment = await comment.save();
  return await savedComment.populate('user', 'username name avatar');
};

/**
 * Elimina un tema de debate y sus comentarios asociados.
 */
const deleteTopic = async (topicId, userId) => {
  const topic = await Topic.findById(topicId);
  if (!topic) {
    const error = new Error('Tema no encontrado');
    error.statusCode = 404;
    throw error;
  }

  // Verificación estricta de autoría
  if (topic.author.toString() !== userId.toString()) {
    const error = new Error('No tienes permisos para eliminar este debate');
    error.statusCode = 403;
    throw error;
  }

  // Eliminación atómica/en cascada
  await Comment.deleteMany({ topic: topicId });
  await Topic.findByIdAndDelete(topicId);

  return true;
};

module.exports = {
  getTopics,
  getTopicById,
  createTopic,
  updateTopic,
  getThreadedComments,
  addTopicComment,
  deleteTopic,
};
