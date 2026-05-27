const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  title: { type: String, required: true },
  titleEn: { type: String },
  content: { type: String, required: true },
  contentEn: { type: String },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, default: 'General' },
  categoryEn: { type: String },
  tags: [String],
}, { timestamps: true });

module.exports = mongoose.model('Topic', topicSchema);
