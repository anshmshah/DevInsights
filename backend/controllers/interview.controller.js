const InterviewSession = require('../models/InterviewSession');
const InterviewResult = require('../models/InterviewResult');
const AnalysisResult = require('../models/AnalysisResult');
const Project = require('../models/Project');
const aiService = require('../services/ai.service');
const logger = require('../config/logger');

exports.startInterview = async (req, res) => {
  try {
    const { projectId } = req.body;
    
    // Ensure user owns project
    const project = await Project.findOne({ _id: projectId, user: req.user.id });
    if (!project) return res.status(404).json({ success: false, error: 'Project not found' });

    // Fetch previous analysis to context
    const analysis = await AnalysisResult.findOne({ project: projectId }).sort('-createdAt');
    if (!analysis) return res.status(400).json({ success: false, error: 'Please analyze the project first' });

    // Generate questions using AI
    const projectData = {
        name: project.name,
        languages: project.languages,
        architecture: analysis.patternDetection.pattern,
        techDebt: analysis.technicalDebt.recommendations
    };

    const aiResponse = await aiService.invokeAgent('Interviewer Agent', projectData);

    const questions = (aiResponse.questions || []).map(q => ({
        questionText: q.question,
        category: q.category
    }));

    const session = await InterviewSession.create({
        user: req.user.id,
        project: project._id,
        questions
    });

    res.status(201).json({ success: true, data: session });
  } catch (err) {
      logger.error(`Start Interview Error: ${err.message}`);
      res.status(500).json({ success: false, error: err.message });
  }
};

exports.submitAnswer = async (req, res) => {
    try {
        const { id } = req.params; // Session ID
        const { questionId, answer } = req.body;

        const session = await InterviewSession.findOne({ _id: id, user: req.user.id });
        if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
        if (session.status === 'completed') return res.status(400).json({ success: false, error: 'Session already completed' });

        const questionIndex = session.questions.findIndex(q => q._id.toString() === questionId);
        if (questionIndex === -1) return res.status(404).json({ success: false, error: 'Question not found' });

        // Get project context
        const analysis = await AnalysisResult.findOne({ project: session.project }).sort('-createdAt');
        
        // Evaluate answer
        const evaluation = await aiService.evaluateAnswer(session.questions[questionIndex].questionText, answer, analysis);

        session.questions[questionIndex].userAnswer = answer;
        session.questions[questionIndex].evaluation = {
            score: evaluation.score || 0,
            feedback: evaluation.feedback || 'No feedback generated'
        };

        await session.save();

        res.status(200).json({ success: true, data: session.questions[questionIndex] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.completeInterview = async (req, res) => {
    try {
        const { id } = req.params;
        const session = await InterviewSession.findOne({ _id: id, user: req.user.id });
        
        if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

        session.status = 'completed';
        session.completedAt = Date.now();
        await session.save();

        let totalScore = 0;
        let answered = 0;
        const categoryScores = { architecture: 0, security: 0, technical: 0 };
        const categoryCounts = { architecture: 0, security: 0, technical: 0 };

        session.questions.forEach(q => {
            if (q.evaluation && q.evaluation.score !== undefined) {
                totalScore += q.evaluation.score;
                answered++;
                
                const cat = q.category ? q.category.toLowerCase() : 'technical';
                if (categoryScores[cat] !== undefined) {
                    categoryScores[cat] += q.evaluation.score;
                    categoryCounts[cat]++;
                } else {
                    categoryScores.technical += q.evaluation.score;
                    categoryCounts.technical++;
                }
            }
        });

        const overallScore = answered > 0 ? Math.round(totalScore / answered) : 0;
        
        Object.keys(categoryScores).forEach(key => {
            if (categoryCounts[key] > 0) {
                categoryScores[key] = Math.round(categoryScores[key] / categoryCounts[key]);
            }
        });

        const result = await InterviewResult.create({
            session: session._id,
            user: req.user.id,
            overallScore,
            categoryScores,
            detailedFeedback: 'Overall interview completed successfully. Check individual answers for specific feedback.',
            strengths: overallScore > 80 ? ['Strong technical understanding', 'Clear communication'] : [],
            weaknesses: overallScore < 60 ? ['Needs deeper understanding of core concepts'] : []
        });

        res.status(200).json({ success: true, data: result });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getSession = async (req, res) => {
    try {
        const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user.id });
        if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
        res.status(200).json({ success: true, data: session });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
