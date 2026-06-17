const { z } = require('zod');

const analyzeRepoSchema = z.object({
  body: z.object({
    repoUrl: z.string().url("Must be a valid URL").regex(/github\.com/, "Must be a GitHub repository URL"),
  })
});

module.exports = {
  analyzeRepoSchema
};
