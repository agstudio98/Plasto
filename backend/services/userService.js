/**
 * @fileoverview Servicio de Lógica de Negocio para Usuarios.
 * 
 * Este módulo contiene la lógica pura de negocio y acceso a datos. 
 * Desacopla la base de datos de los controladores, facilitando pruebas
 * unitarias y futuras migraciones de base de datos o lógica.
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/**
 * Genera un token JWT para la sesión del usuario.
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

/**
 * Lógica para autenticar con Google.
 */
const googleAuthService = async (credential) => {
  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  
  const payload = ticket.getPayload();
  const { email, name, picture, sub: googleId } = payload;

  let user = await User.findOne({ email });

  if (!user) {
    const username = name.toLowerCase().replace(/\s+/g, '') + googleId.substring(0, 4);
    user = await User.create({
      name,
      username,
      email,
      password: crypto.randomBytes(16).toString('hex'), 
      avatar: picture,
      role: 'student'
    });
  } else if (!user.avatar || user.avatar === '') {
    user.avatar = picture;
    await user.save();
  }

  return {
    ...user.toObject(),
    token: generateToken(user._id),
  };
};

/**
 * Lógica para el registro manual de usuarios.
 */
const registerService = async (userData) => {
  const { name, email, password, username } = userData;
  const finalUsername = username || (name ? name.toLowerCase().replace(/\s+/g, '') : undefined);

  if (!name || !email || !password || !finalUsername) {
    throw new Error('Faltan campos requeridos para el registro');
  }

  const userExists = await User.findOne({ $or: [{ email }, { username: finalUsername }] });
  if (userExists) {
    throw new Error(`El ${userExists.email === email ? 'email' : 'usuario'} ya está registrado`);
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    username: finalUsername,
    email,
    password: hashedPassword,
  });

  return {
    ...user.toObject(),
    token: generateToken(user._id),
  };
};

/**
 * Lógica para autenticar con email y password.
 */
const loginService = async (email, password) => {
  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    return {
      ...user.toObject(),
      token: generateToken(user._id),
    };
  } else {
    throw new Error('Email o contraseña incorrectos');
  }
};

module.exports = {
  googleAuthService,
  registerService,
  loginService,
};
