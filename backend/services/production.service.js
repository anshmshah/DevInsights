class ProductionReadinessEngine {
  analyze(rulesFindings, fileTree) {
    const findings = [];
    let score = 100;
    const paths = fileTree.map(p => p.path);

    if (!rulesFindings.hasDockerfile) {
      score -= 20;
      findings.push('Missing Dockerfile for containerized deployment.');
    }

    if (!rulesFindings.hasTests) {
      score -= 30;
      findings.push('Missing automated tests. Critical for production.');
    }

    const hasCI = paths.some(p => p.includes('.github/workflows') || p.includes('.gitlab-ci.yml') || p.includes('jenkinsfile'));
    if (!hasCI) {
      score -= 15;
      findings.push('No CI/CD pipeline configuration detected.');
    }

    const hasLogging = paths.some(p => p.includes('logger') || p.includes('winston') || p.includes('morgan'));
    if (!hasLogging) {
      score -= 15;
      findings.push('No centralized logging configuration found.');
    }

    const hasErrorHandling = paths.some(p => p.includes('error') || p.includes('exceptions'));
    if (!hasErrorHandling) {
      score -= 10;
      findings.push('Global error handling patterns are missing.');
    }

    return {
      productionScore: Math.max(0, score),
      findings
    };
  }
}

module.exports = new ProductionReadinessEngine();
