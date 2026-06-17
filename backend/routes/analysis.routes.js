const express = require('express');
const { analyzeRepository, getProjectHistory, getAnalysisResult } = require('../controllers/analysis.controller');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { analyzeRepoSchema } = require('../validators/analysis.validator');

const router = express.Router();

router.post('/', protect, validate(analyzeRepoSchema), analyzeRepository);
router.get('/projects', protect, getProjectHistory);
router.get('/:id', protect, getAnalysisResult);

module.exports = router;
