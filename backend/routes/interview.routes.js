const express = require('express');
const { startInterview, submitAnswer, completeInterview, getSession } = require('../controllers/interview.controller');
const { protect } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { startInterviewSchema, submitAnswerSchema } = require('../validators/interview.validator');

const router = express.Router();

router.post('/start', protect, validate(startInterviewSchema), startInterview);
router.post('/:id/answer', protect, validate(submitAnswerSchema), submitAnswer);
router.post('/:id/complete', protect, completeInterview);
router.get('/:id', protect, getSession);

module.exports = router;
