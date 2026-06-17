const mongoose = require('mongoose');

const interviewSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  status: { type: String, enum: ['active', 'completed'], default: 'active' },
  questions: [
    {
      questionText: String,
      category: String, // e.g., 'Architecture', 'Security'
      userAnswer: String,
      evaluation: {
        score: Number,
        feedback: String
      }
    }
  ],
  createdAt: { type: Date, default: Date.now },
  completedAt: { type: Date }
});

module.exports = mongoose.model('InterviewSession', interviewSessionSchema);
