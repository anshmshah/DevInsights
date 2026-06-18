const Project = require('../models/Project');
const AnalysisResult = require('../models/AnalysisResult');
const AuditLog = require('../models/AuditLog');
const githubService = require('../services/github.service');
const rulesEngine = require('../services/rules.service');
const healthEngine = require('../services/health.service');
const securityEngine = require('../services/security.service');
const productionEngine = require('../services/production.service');
const architectureEngine = require('../services/architecture.service');
const techDebtEngine = require('../services/techdebt.service');
const aiService = require('../services/ai.service');
const scoringEngine = require('../services/scoring.service');
const logger = require('../config/logger');

exports.analyzeRepository = async (req, res) => {
  try {
    const { repoUrl } = req.body;
    const { owner, repo } = githubService.parseRepoUrl(repoUrl);

    // 1. Fetch from GitHub
    const metadata = await githubService.getRepoMetadata(owner, repo);
    const languages = await githubService.getRepoLanguages(owner, repo);
    const contributors = await githubService.getRepoContributors(owner, repo);
    metadata.contributors = contributors;
    
    const fileTree = await githubService.getRepoTree(owner, repo, metadata.defaultBranch);
    const recentCommits = await githubService.getRecentCommitsActivity(owner, repo);

    // Create or Update Project Record
    let project = await Project.findOne({ repoUrl, user: req.user.id });
    if (!project) {
        project = await Project.create({
            user: req.user.id,
            repoUrl,
            name: metadata.name,
            description: metadata.description,
            stars: metadata.stars,
            forks: metadata.forks,
            watchers: metadata.watchers,
            contributors: metadata.contributors,
            commits: recentCommits,
            languages
        });
    }

    // 2. Run Deterministic Engines
    const rulesFindings = rulesEngine.analyze(fileTree);
    const healthMetrics = healthEngine.analyze(metadata, recentCommits);
    const securityFindings = await securityEngine.analyze(fileTree, githubService, owner, repo, metadata.defaultBranch);
    const productionFindings = productionEngine.analyze(rulesFindings, fileTree);
    const patternDetection = architectureEngine.analyze(fileTree);
    const techDebt = techDebtEngine.analyze(fileTree, rulesFindings);

    // 3. Scoring Engine
    const { scores, benchmark } = scoringEngine.calculate(healthMetrics, securityFindings, productionFindings, patternDetection, techDebt);

    // 4. Multi-Agent AI Pipeline
    const projectDataForAgents = {
        rulesFindings, healthMetrics, securityFindings, productionFindings, patternDetection, techDebt, scores, benchmark
    };

    const architectFeedback = await aiService.invokeAgent('Architect', projectDataForAgents);
    const securityFeedback = await aiService.invokeAgent('Security Engineer', projectDataForAgents);
    const recruiterFeedback = await aiService.invokeAgent('Recruiter', projectDataForAgents);
    const seniorEngineerFeedback = await aiService.invokeAgent('Senior Engineer', projectDataForAgents);

    // 5. Save Results
    const analysisResult = await AnalysisResult.create({
        project: project._id,
        rulesEngineFindings: rulesFindings,
        healthMetrics,
        securityFindings,
        patternDetection,
        technicalDebt: techDebt,
        scores,
        benchmark,
        aiFeedback: {
            architect: architectFeedback,
            security: securityFeedback,
            recruiter: recruiterFeedback,
            seniorEngineer: seniorEngineerFeedback
        }
    });

    await AuditLog.create({
        user: req.user.id,
        action: 'ANALYZE_REPO',
        resource: repoUrl,
        ipAddress: req.ip
    });

    res.status(200).json({
        success: true,
        data: analysisResult
    });

  } catch (err) {
    logger.error(`Analyze Error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getProjectHistory = async (req, res) => {
    try {
        const projects = await Project.find({ user: req.user.id }).sort('-updatedAt');
        res.status(200).json({ success: true, data: projects });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getAnalysisResult = async (req, res) => {
    try {
        let result = await AnalysisResult.findById(req.params.id).populate('project');
        
        // If not found by AnalysisResult ID, try finding by Project ID
        if (!result) {
            result = await AnalysisResult.findOne({ project: req.params.id }).sort('-createdAt').populate('project');
        }

        if (!result) return res.status(404).json({ success: false, error: 'Result not found' });
        
        // Ensure user owns project
        if (result.project.user.toString() !== req.user.id) {
            return res.status(403).json({ success: false, error: 'Not authorized' });
        }

        res.status(200).json({ success: true, data: result });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
