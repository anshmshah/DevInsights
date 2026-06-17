const { GoogleGenerativeAI } = require('@google/genai');
const logger = require('../config/logger');

class AIService {
  constructor() {
    this.ai = new GoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async invokeAgent(agentRole, projectData) {
    try {
      const model = this.ai.getGenerativeModel({ model: "gemini-1.5-pro" });
      let prompt = `You are a Senior ${agentRole}. Analyze the following deterministic structured project data and provide actionable feedback.
      Do not invent or hallucinate metrics, strictly base your feedback on the findings provided.
      Respond ONLY in valid JSON format.
      
      Project Data:
      ${JSON.stringify(projectData, null, 2)}
      
      Output JSON Format:
      {
        "feedback": "string",
        "strengths": ["string"],
        "weaknesses": ["string"],
        "actionItems": ["string"]
      }`;

      if (agentRole === 'Interviewer Agent') {
         prompt = `You are a Technical Interviewer. Based on the provided project data, generate 3 specific technical questions you would ask the candidate in an interview about their project.
         Project Data:
         ${JSON.stringify(projectData, null, 2)}
         
         Output JSON Format:
         {
            "questions": [
               { "category": "Architecture|Security|General", "question": "string" }
            ]
         }`;
      }

      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();
      // clean markdown code blocks if any
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(text);
    } catch (error) {
      logger.error(`Error invoking ${agentRole}: ${error.message}`);
      return { error: 'Agent failed to generate response' };
    }
  }

  async evaluateAnswer(question, answer, projectData) {
     try {
      const model = this.ai.getGenerativeModel({ model: "gemini-1.5-pro" });
      const prompt = `You are a Technical Interviewer. Evaluate the candidate's answer to the following question.
      Question: ${question}
      Candidate Answer: ${answer}
      
      Output JSON Format:
      {
        "score": number (0-100),
        "feedback": "string explaining the evaluation"
      }`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(text);
     } catch (error) {
       return { score: 0, feedback: 'Error evaluating answer' };
     }
  }
}

module.exports = new AIService();
