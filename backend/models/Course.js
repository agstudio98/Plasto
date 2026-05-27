const mongoose = require('mongoose');

const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true }, // Spanish content
  contentEn: { type: String }, // English content
  type: { type: String, enum: ['text', 'video'], default: 'text' }
});

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  titleEn: { type: String },
  description: { type: String, required: true },
  descriptionEn: { type: String },
  translationKey: { type: String },
  category: { type: String, required: true },
  coverImage: { type: String, required: true },
  modules: [moduleSchema],
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
