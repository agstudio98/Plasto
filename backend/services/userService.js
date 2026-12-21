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
const { sendVerificationCode } = require('./emailService');
const User = require('../models/User');

const GOOGLE_CLIENT_ID = '179075373398-m4luve9oitf58ldl8ldu1ff84mk993b2.apps.googleusercontent.com';
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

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
    audience: GOOGLE_CLIENT_ID,
  });
  
  const payload = ticket.getPayload();
  const { email, name, picture, sub: googleId, email_verified: emailVerified } = payload;
  if (!email || !emailVerified) throw new Error('Google no confirmó la dirección de correo');

  let user = await User.findOne({ email });

  if (!user) {
    const displayName = name || email.split('@')[0];
    const username = displayName.toLowerCase().replace(/\s+/g, '') + googleId.substring(0, 4);
    user = await User.create({
      name: displayName,
      username,
      email,
      password: crypto.randomBytes(16).toString('hex'), 
      avatar: picture,
      role: 'student',
      emailVerified: true,
    });
  } else if (!user.avatar || user.avatar === '' || !user.emailVerified) {
    if (!user.avatar) user.avatar = picture;
    user.emailVerified = true;
    await user.save();
  }

  const googleUser = user.toObject();
  delete googleUser.password;
  return {
    ...googleUser,
    token: generateToken(user._id),
  };
};

/**
 * Lógica para el registro manual de usuarios.
 */
const registerService = async (userData) => {
  const { name, password, username } = userData;
  const email = typeof userData.email === 'string' ? userData.email.trim().toLowerCase() : '';
  const finalUsername = username || (name ? name.toLowerCase().replace(/\s+/g, '') : undefined);

  if (!/^\S+@\S+\.\S+$/.test(email) || !name?.trim() || typeof password !== 'string' || password.length < 10 || !/^[a-z0-9._-]{3,30}$/.test(finalUsername || '')) {
    throw new Error('Ingresa un correo válido, nombre y contraseña de al menos 10 caracteres');
  }

  const userExists = await User.findOne({ $or: [{ email }, { username: finalUsername }] });
  if (userExists) {
    throw new Error(`El ${userExists.email === email ? 'email' : 'usuario'} ya está registrado`);
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const code = crypto.randomInt(100000, 1000000).toString();
  const user = await User.create({
    name,
    username: finalUsername,
    email,
    password: hashedPassword,
    emailVerified: false,
    emailVerificationCodeHash: crypto.createHash('sha256').update(code).digest('hex'),
    emailVerificationExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
    emailVerificationAttempts: 0,
  });
  try { await sendVerificationCode(email, code); }
  catch (error) { await User.deleteOne({ _id: user._id }); throw error; }
  return { message: 'Código enviado. Ingrésalo para confirmar tu cuenta.', requiresEmailVerification: true };
};

const verifyEmailService = async (emailInput, code) => {
  const email = typeof emailInput === 'string' ? emailInput.trim().toLowerCase() : '';
  if (!/^\S+@\S+\.\S+$/.test(email) || !/^\d{6}$/.test(String(code || ''))) throw new Error('Correo o código inválido');
  const user = await User.findOne({ email }).select('+emailVerificationCodeHash +emailVerificationExpiresAt +emailVerificationAttempts');
  if (!user || user.emailVerified || !user.emailVerificationCodeHash || user.emailVerificationExpiresAt < new Date() || user.emailVerificationAttempts >= 5) throw new Error('El código venció o no es válido. Regístrate nuevamente para recibir otro.');
  if (crypto.createHash('sha256').update(String(code)).digest('hex') !== user.emailVerificationCodeHash) {
    user.emailVerificationAttempts += 1;
    await user.save();
    throw new Error('Código incorrecto');
  }
  user.emailVerified = true;
  user.emailVerificationCodeHash = undefined;
  user.emailVerificationExpiresAt = undefined;
  await user.save();
  return { message: 'Correo confirmado. Ya puedes iniciar sesión.' };
};

/**
 * Lógica para autenticar con email y password.
 */
const loginService = async (email, password) => {
  const user = await User.findOne({ email: String(email || '').trim().toLowerCase() }).select('+password');

  if (user && (await user.matchPassword(password))) {
    if (!user.emailVerified) throw new Error('Confirma tu correo antes de iniciar sesión');
    const userData = user.toObject();
    delete userData.password;
    return {
      ...userData,
      token: generateToken(user._id),
    };
  } else {
    throw new Error('Email o contraseña incorrectos');
  }
};

module.exports = {
  googleAuthService,
  registerService,
  verifyEmailService,
  loginService,
};
