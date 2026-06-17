const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  repoUrl: { type: String },
  isZip: { type: Boolean, default: false },
  name: { type: String, required: true },
  description: { type: String },
  stars: { type: Number, default: 0 },
  forks: { type: Number, default: 0 },
  watchers: { type: Number, default: 0 },
  contributors: { type: Number, default: 0 },
  commits: { type: Number, default: 0 },
  languages: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', projectSchema);
