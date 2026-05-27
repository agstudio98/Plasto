/**
 * @fileoverview Definición de Rutas para el Foro (Debates).
 */

const express = require('express');
const router = express.Router();
const topicController = require('../controllers/topicController');
const { protect } = require('../middleware/authMiddleware');

// --- RUTAS PÚBLICAS ---
router.get('/', topicController.getTopics);
router.get('/:id', topicController.getTopicById);
router.get('/:id/comments', topicController.getTopicComments);

// --- RUTAS PRIVADAS ---
router.post('/', protect, topicController.createTopic);
router.put('/:id', protect, topicController.updateTopic);
router.post('/:id/comments', protect, topicController.addComment);
router.delete('/:id', protect, topicController.deleteTopic);

module.exports = router;
