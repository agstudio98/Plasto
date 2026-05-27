/**
 * @fileoverview Servicio de Lógica de Negocio para Cursos.
 */

const Course = require('../models/Course');
const Comment = require('../models/Comment');
const mongoose = require('mongoose');

/**
 * Obtiene todos los cursos con información del creador.
 */
const getAllCourses = async (queryParams = {}) => {
  const query = {};
  
  // Si se solicita filtrar por creador
  if (queryParams.creator) {
    if (mongoose.Types.ObjectId.isValid(queryParams.creator)) {
      query.creator = new mongoose.Types.ObjectId(queryParams.creator);
    } else {
      // Si el ID proporcionado no es válido, devolvemos array vacío 
      // para evitar devolver TODOS los cursos por error.
      return [];
    }
  }
  
  const courses = await Course.find(query).populate('creator', 'name email');
  return courses.map(course => ({
    ...course._doc,
    instructor: { username: course.creator ? course.creator.name : 'Admin' }
  }));
};

/**
 * Obtiene un curso por ID incluyendo sus comentarios.
 */
const getCourseById = async (id) => {
  const course = await Course.findById(id).populate('creator', 'name email');
  if (!course) return null;
  
  const comments = await Comment.find({ course: id }).populate('user', 'name avatar');
  return { ...course.toObject(), comments };
};

/**
 * Crea un nuevo curso.
 */
const createCourse = async (courseData, userId) => {
  const course = new Course({
    ...courseData,
    creator: userId,
  });
  return await course.save();
};

/**
 * Actualiza un curso existente verificando autoría.
 */
const updateCourse = async (id, updateData, userId) => {
  const course = await Course.findById(id);
  if (!course) throw new Error('Curso no encontrado');
  
  if (course.creator.toString() !== userId.toString()) {
    throw new Error('Usuario no autorizado para editar este curso');
  }

  Object.assign(course, updateData);
  return await course.save();
};

/**
 * Elimina un curso.
 */
const deleteCourse = async (id, userId) => {
  const course = await Course.findById(id);
  if (!course) throw new Error('Curso no encontrado');
  
  if (course.creator.toString() !== userId.toString()) {
    throw new Error('Usuario no autorizado para eliminar este curso');
  }

  await Course.findByIdAndDelete(id);
  return { message: 'Curso eliminado exitosamente' };
};

/**
 * Añade un comentario a un curso.
 */
const addCourseComment = async (courseId, commentData, userId) => {
  const course = await Course.findById(courseId);
  if (!course) throw new Error('Curso no encontrado');

  const comment = new Comment({
    course: courseId,
    user: userId,
    ...commentData,
  });
  return await comment.save();
};

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addCourseComment,
};
