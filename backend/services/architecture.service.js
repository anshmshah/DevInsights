class ArchitectureEngine {
  analyze(fileTree) {
    const paths = fileTree.map(item => item.path);
    let pattern = "Monolithic / Undefined";
    let confidence = 0;
    const breakdown = {
      controllers: paths.filter(p => p.includes('controllers/')).length,
      services: paths.filter(p => p.includes('services/')).length,
      repositories: paths.filter(p => p.includes('repositories/') || p.includes('dao/')).length,
      models: paths.filter(p => p.includes('models/')).length,
      routes: paths.filter(p => p.includes('routes/')).length,
    };

    if (breakdown.controllers > 0 && breakdown.models > 0 && breakdown.routes > 0 && breakdown.services === 0) {
      pattern = "MVC";
      confidence = 80;
    } else if (breakdown.controllers > 0 && breakdown.services > 0 && breakdown.repositories === 0) {
      pattern = "Layered Architecture (Controller-Service-Model)";
      confidence = 90;
    } else if (breakdown.controllers > 0 && breakdown.services > 0 && breakdown.repositories > 0) {
      pattern = "Repository Pattern / Clean Architecture";
      confidence = 95;
    }

    return {
      pattern,
      confidenceScore: confidence,
      layerBreakdown: breakdown
    };
  }
}

module.exports = new ArchitectureEngine();
