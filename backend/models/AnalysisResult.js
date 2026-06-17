const mongoose = require('mongoose');

const analysisResultSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  
  // Deterministic Engine Outputs
  rulesEngineFindings: { type: mongoose.Schema.Types.Mixed },
  healthMetrics: { type: mongoose.Schema.Types.Mixed },
  securityFindings: { type: mongoose.Schema.Types.Mixed },
  patternDetection: { type: mongoose.Schema.Types.Mixed },
  technicalDebt: { type: mongoose.Schema.Types.Mixed },

  // Calculated Scores (Weighted Formulas)
  scores: {
    architecture: { type: Number, default: 0 },
    security: { type: Number, default: 0 },
    maintainability: { type: Number, default: 0 },
    productionReadiness: { type: Number, default: 0 },
    recruiterAppeal: { type: Number, default: 0 },
    finalEngineeringScore: { type: Number, default: 0 }
  },

  // Benchmarks
  benchmark: {
    percentileRanking: { type: String },
    category: { type: String }
  },

  // AI Agent Feedback (Explanations based on deterministic data)
  aiFeedback: {
    architect: { type: mongoose.Schema.Types.Mixed },
    security: { type: mongoose.Schema.Types.Mixed },
    recruiter: { type: mongoose.Schema.Types.Mixed },
    seniorEngineer: { type: mongoose.Schema.Types.Mixed }
  },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AnalysisResult', analysisResultSchema);
