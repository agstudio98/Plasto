/**
 * @fileoverview Controlador de Usuarios.
 * 
 * Gestiona las peticiones HTTP relacionadas con usuarios.
 * Sigue el principio de Responsabilidad Única (SRP) delegando la lógica al servicio.
 * Utiliza utilidades estandarizadas para respuestas y manejo de errores.
 */

const User = require('../models/User');
const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * Autentica con Google.
 */
const authGoogle = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  const result = await userService.googleAuthService(credential);
  successResponse(res, result, 'Autenticación con Google exitosa');
});

/**
 * Registra un nuevo usuario.
 */
const registerUser = asyncHandler(async (req, res) => {
  const result = await userService.registerService(req.body);
  successResponse(res, result, 'Usuario registrado exitosamente', 201);
});

const verifyEmail = asyncHandler(async (req, res) => {
  const result = await userService.verifyEmailService(req.body.email, req.body.code);
  successResponse(res, result, 'Correo confirmado');
});

/**
 * Inicia sesión (Login tradicional).
 */
const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await userService.loginService(email, password);
  successResponse(res, result, 'Inicio de sesión exitoso');
});

/**
 * Obtiene el perfil del usuario actual.
 */
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  if (!user) return errorResponse(res, 'Usuario no encontrado', 404);
  successResponse(res, user);
});

/**
 * Actualiza el perfil del usuario actual.
 */
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) return errorResponse(res, 'Usuario no encontrado', 404);

  user.name = req.body.name || user.name;
  user.avatar = req.body.avatar || user.avatar;
  user.preferences = req.body.preferences || user.preferences;

  if (req.body.password) {
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(req.body.password, salt);
  }

  const updatedUser = await user.save();
  successResponse(res, updatedUser, 'Perfil actualizado correctamente');
});

/**
 * Controlador para la subida de avatares.
 */
const uploadAvatarController = (req, res) => {
  if (!req.file) {
    return errorResponse(res, 'No se ha subido ningún archivo', 400);
  }
  
  const path = `/uploads/avatars/${req.file.filename}`;
  successResponse(res, { path }, 'Archivo subido con éxito');
};

module.exports = {
  registerUser,
  verifyEmail,
  authUser,
  authGoogle,
  getUserProfile,
  updateUserProfile,
  uploadAvatarController,
};
