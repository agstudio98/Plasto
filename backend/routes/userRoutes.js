/**
 * @fileoverview Definición de Rutas para la Gestión de Usuarios.
 * 
 * Gestiona el registro, autenticación, perfiles y subida de recursos de usuario.
 */

const express = require('express');
const router = express.Router();
const {
  registerUser,
  verifyEmail,
  authUser,
  authGoogle,
  getUserProfile,
  updateUserProfile,
  uploadAvatarController,
} = require('../controllers/userController');

// 1. Importación de middlewares de seguridad y recursos
const { protect } = require('../middleware/authMiddleware');
const { uploadAvatar } = require('../middleware/uploadMiddleware');

// --- RUTAS PÚBLICAS ---
router.post('/register', registerUser);
router.post('/verify-email', verifyEmail);
router.post('/login', authUser);
router.post('/google', authGoogle);

// --- RUTAS PRIVADAS (Requieren Token JWT) ---
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

/**
 * Ruta de subida de imágenes de perfil.
 * Utiliza un middleware específico para Multer desacoplado del ruteo.
 */
router.post('/upload', protect, uploadAvatar, uploadAvatarController);

module.exports = router;
