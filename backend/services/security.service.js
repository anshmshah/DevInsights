class SecurityEngine {
  async analyze(fileTree, githubService, owner, repo, defaultBranch) {
    const findings = [];
    let securityScore = 100;

    // Check for package.json to scan dependencies
    const packageJsonNode = fileTree.find(n => n.path === 'package.json');
    if (packageJsonNode) {
      const pkgContent = await githubService.getFileContent(owner, repo, 'package.json', defaultBranch);
      if (pkgContent) {
         try {
           const pkg = JSON.parse(pkgContent);
           const deps = { ...pkg.dependencies, ...pkg.devDependencies };
           // Dummy check for common vulnerable versions or missing updates
           if (!deps['helmet']) {
              findings.push({ issue: 'Missing helmet', risk: 'Medium', recommendation: 'Install and configure helmet for secure HTTP headers' });
              securityScore -= 10;
           }
           if (!deps['cors']) {
              findings.push({ issue: 'Missing CORS control', risk: 'Low', recommendation: 'Explicitly define CORS policies' });
              securityScore -= 5;
           }
         } catch(e) {}
      }
    } else {
        securityScore -= 20;
        findings.push({ issue: 'No dependency file found', risk: 'High', recommendation: 'Use package managers securely' });
    }

    // Check for exposed env variables
    const hasEnv = fileTree.some(n => n.path === '.env');
    if (hasEnv) {
        findings.push({ issue: 'Exposed .env file', risk: 'Critical', recommendation: 'Never commit .env files to source control. Use .env.example instead.' });
        securityScore -= 40;
    }

    // Check hardcoded secrets by looking for filenames or simple regex on text files (simulated here for performance, real static analyzer would regex check all code)
    const hasSecretFile = fileTree.some(n => n.path.includes('secret') || n.path.includes('credentials') || n.path.includes('key.js'));
    if (hasSecretFile) {
        findings.push({ issue: 'Potential hardcoded secrets found in filenames', risk: 'High', recommendation: 'Use environment variables or a secrets manager' });
        securityScore -= 20;
    }

    return {
      securityScore: Math.max(0, securityScore),
      findings
    };
  }
}

module.exports = new SecurityEngine();
