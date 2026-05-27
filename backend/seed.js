/**
 * @fileoverview Script manual para forzar la población de datos (Seed).
 * 
 * Este archivo ahora es solo un wrapper que invoca al SeedService centralizado.
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { runSeed } = require('./services/seedService');

dotenv.config();

const forceSeed = async () => {
  try {
    console.log('--- FORZANDO SEED MANUAL ---');
    await mongoose.connect(process.env.MONGODB_URI);
    await runSeed();
    console.log('Seed manual completado.');
    process.exit(0);
  } catch (error) {
    console.error('Error en seed manual:', error);
    process.exit(1);
  }
};

forceSeed();
