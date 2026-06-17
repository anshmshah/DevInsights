const benchmarkService = require('./benchmark.service');

class ScoringEngine {
  calculate(health, security, production, architecture, techDebt) {
    // Architecture Score (Based on Pattern Confidence & Tech Debt)
    const architectureScore = Math.max(0, Math.round((architecture.confidenceScore * 0.7) + (techDebt.technicalDebtScore * 0.3)));

    // Security Score (From Security Engine)
    const securityScore = security.securityScore;

    // Maintainability Score (Based on Health & Tech Debt)
    const maintainabilityScore = Math.max(0, Math.round((health.totalScore * 0.4) + (techDebt.technicalDebtScore * 0.6)));

    // Production Readiness Score
    const productionReadinessScore = production.productionScore;

    // Recruiter Appeal Score (Based on Health, Architecture & Prod Readiness)
    const recruiterAppealScore = Math.max(0, Math.round((health.totalScore * 0.3) + (architectureScore * 0.4) + (productionReadinessScore * 0.3)));

    // Final Weighted Formula (from PRD)
    // Architecture = 25%
    // Security = 25%
    // Maintainability = 20%
    // Production Readiness = 15%
    // Recruiter Appeal = 15%
    const finalEngineeringScore = Math.round(
      (architectureScore * 0.25) +
      (securityScore * 0.25) +
      (maintainabilityScore * 0.20) +
      (productionReadinessScore * 0.15) +
      (recruiterAppealScore * 0.15)
    );

    const benchmark = benchmarkService.rank(finalEngineeringScore);

    return {
      scores: {
        architecture: architectureScore,
        security: securityScore,
        maintainability: maintainabilityScore,
        productionReadiness: productionReadinessScore,
        recruiterAppeal: recruiterAppealScore,
        finalEngineeringScore
      },
      benchmark
    };
  }
}

module.exports = new ScoringEngine();
