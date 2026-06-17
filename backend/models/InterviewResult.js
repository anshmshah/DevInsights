const mongoose = require('mongoose');

const interviewResultSchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'InterviewSession', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  overallScore: { type: Number, default: 0 },
  categoryScores: {
    architecture: { type: Number, default: 0 },
    security: { type: Number, default: 0 },
    technical: { type: Number, default: 0 }
  },
  detailedFeedback: { type: String },
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('InterviewResult', interviewResultSchema);
