/**
 * @fileoverview Definición de Rutas para Cursos.
 */

const express = require('express');
const router = express.Router();
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addComment,
} = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');

// --- RUTAS PÚBLICAS ---
router.get('/', getCourses);
router.get('/:id', getCourseById);

// --- RUTAS PRIVADAS ---
router.post('/', protect, createCourse);
router.put('/:id', protect, updateCourse);
router.delete('/:id', protect, deleteCourse);
router.post('/:id/comments', protect, addComment);

module.exports = router;
