/**
 * @fileoverview Orquestador Central de Rutas de la API.
 * 
 * Este archivo centraliza todas las rutas secundarias del backend. 
 * Aplica el principio de Abierto/Cerrado (OCP): Para añadir nuevas entidades
 * solo se debe registrar aquí, sin modificar el punto de entrada principal (index.js).
 */

const express = require('express');
const router = express.Router();

// 1. Importación de las rutas de dominio (Features)
const userRoutes = require('./userRoutes');
const courseRoutes = require('./courseRoutes');
const supportRoutes = require('./supportRoutes');
const topicRoutes = require('./topicRoutes');

// 2. Registro de prefijos de ruta (Routing Tables)
router.use('/users', userRoutes);
router.use('/courses', courseRoutes);
router.use('/support', supportRoutes);
router.use('/topics', topicRoutes);

// 3. Exportación del router principal de la API
module.exports = router;
