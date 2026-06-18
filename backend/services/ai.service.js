const { GoogleGenAI } = require('@google/genai');
const Groq = require('groq-sdk');
const logger = require('../config/logger');

class AIService {
  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    // Initialize Groq. If key is missing, it will throw an error when used
    this.groq = new Groq({ 
        apiKey: process.env.GROQ_API_KEY || 'missing_key',
        dangerouslyAllowBrowser: false
    });
  }

  async _generateWithFallback(prompt) {
    try {
      // Primary: Google Gemini
      const response = await this.ai.models.generateContent({
        model: 'gemini-1.5-pro',
        contents: prompt
      });
      
      let text = response.text;
      if (!text) {
          text = response.candidates?.[0]?.content?.parts?.[0]?.text || '';
      }
      return text;
    } catch (geminiError) {
      console.error(`=== GEMINI API ERROR ===`, geminiError.message || geminiError);
      logger.warn(`Gemini API failed: ${geminiError.message}. Falling back to Groq API...`);
      
      try {
        // Fallback: Groq (Llama 3.3)
        const chatCompletion = await this.groq.chat.completions.create({
           messages: [{ role: 'user', content: prompt }],
           model: 'llama-3.3-70b-versatile',
           temperature: 0.2,
           response_format: { type: "json_object" }
        });
        
        return chatCompletion.choices[0]?.message?.content || '';
      } catch (groqError) {
        console.error(`=== GROQ API ERROR ===`, groqError.message || groqError);
        throw new Error(`Both Gemini and Groq APIs failed.`);
      }
    }
  }

  async invokeAgent(agentRole, projectData) {
    try {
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

      let text = await this._generateWithFallback(prompt);
      
      // clean markdown code blocks if any
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(text);
    } catch (error) {
      logger.error(`Error invoking ${agentRole}: ${error.message}`);
      return { error: 'Agent failed to generate response', details: error.message };
    }
  }

  async evaluateAnswer(question, answer, projectData) {
     try {
      const prompt = `You are a Technical Interviewer. Evaluate the candidate's answer to the following question.
      Question: ${question}
      Candidate Answer: ${answer}
      
      Output JSON Format:
      {
        "score": number (0-100),
        "feedback": "string explaining the evaluation"
      }`;

      let text = await this._generateWithFallback(prompt);
      
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(text);
     } catch (error) {
       logger.error(`Error evaluating answer: ${error.message}`);
       return { score: 0, feedback: 'Error evaluating answer', details: error.message };
     }
  }
}

module.exports = new AIService();
