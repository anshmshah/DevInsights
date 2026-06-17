class TechDebtEngine {
  analyze(fileTree, rulesFindings) {
    let score = 100;
    const recommendations = [];

    if (!rulesFindings.hasTests) {
      score -= 30;
      recommendations.push("Implement comprehensive unit and integration tests.");
    }

    const largeFiles = fileTree.filter(f => f.size > 20000); // arbitrarily >20KB
    if (largeFiles.length > 0) {
      score -= Math.min(largeFiles.length * 5, 20);
      recommendations.push(`Found ${largeFiles.length} large file(s) (>20KB). Consider refactoring and breaking them into smaller modules.`);
    }

    if (!rulesFindings.hasReadme) {
       score -= 10;
       recommendations.push("Missing README documentation. Document your setup and project goals.");
    }

    // Tight coupling is harder to determine without AST parsing, so we rely on pattern detection
    // but we can deduct points if it's a monolith without services
    if (rulesFindings.hasControllers && !rulesFindings.hasServices) {
       score -= 15;
       recommendations.push("Business logic might be tightly coupled to controllers. Move logic to a service layer.");
    }

    return {
      technicalDebtScore: Math.max(0, score),
      recommendations
    };
  }
}

module.exports = new TechDebtEngine();
