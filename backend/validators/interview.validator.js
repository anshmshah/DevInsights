const { z } = require('zod');

const startInterviewSchema = z.object({
  body: z.object({
    projectId: z.string().min(1, "Project ID is required")
  })
});

const submitAnswerSchema = z.object({
  body: z.object({
    questionId: z.string().min(1, "Question ID is required"),
    answer: z.string().min(5, "Answer is too short")
  })
});

module.exports = {
  startInterviewSchema,
  submitAnswerSchema
};
