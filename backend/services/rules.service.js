class RulesEngine {
  analyze(fileTree) {
    const paths = fileTree.map(item => item.path);
    const findings = {
      hasControllers: paths.some(p => p.includes('controllers/')),
      hasServices: paths.some(p => p.includes('services/')),
      hasModels: paths.some(p => p.includes('models/') || p.includes('schemas/')),
      hasTests: paths.some(p => p.includes('tests/') || p.includes('__tests__/') || p.endsWith('.test.js')),
      hasReadme: paths.some(p => p.toLowerCase() === 'readme.md'),
      hasDockerfile: paths.some(p => p === 'Dockerfile'),
      hasEnvExample: paths.some(p => p === '.env.example'),
      hasPackageJson: paths.some(p => p === 'package.json'),
      hasValidation: paths.some(p => p.includes('validators/') || p.includes('validations/')),
      hasMiddlewares: paths.some(p => p.includes('middlewares/')),
    };

    return findings;
  }
}

module.exports = new RulesEngine();
