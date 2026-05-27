/**
 * @fileoverview Definición de Rutas para el Bot de Soporte.
 */

const express = require('express');
const router = express.Router();
const { handleSupportMessage } = require('../controllers/supportController');

// El soporte es un endpoint público de interacción
router.post('/', handleSupportMessage);

module.exports = router;
