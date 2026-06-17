# DevInsight AI

DevInsight AI is an advanced, multi-agent software engineering review platform. It acts as a virtual panel of senior engineers, objectively evaluating software repositories through a combination of deterministic engines and AI-driven analysis.

## Features

- **Multi-Agent Review System:** Architect, Security, Recruiter, Interviewer, and Senior Engineer Agents providing tailored feedback.
- **Deterministic Analysis:** Includes Rules Engine, Repository Health Engine, Security & Dependency Scanner, and Architecture Pattern Detection.
- **Interactive Interview Simulation:** AI-driven technical interviews based on your specific project architecture and vulnerabilities.
- **Industry Benchmarking:** Compare your project against Internship, Fresher, Startup, and Enterprise levels.
- **Self Review Mode:** A dedicated feature to analyze DevInsight's own codebase against strict target metrics.

## Architecture

- **Frontend:** React, Vite, TailwindCSS (v4), Zustand, React Query
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB
- **Security:** Helmet, CORS, Rate Limiting, Mongo Sanitization, XSS Protection, Zod Validation, RBAC with JWT
- **AI Integration:** Google Gemini API (`@google/genai`)

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB instance (local or Atlas)
- GitHub Personal Access Token
- Google Gemini API Key

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-org/devinsight-ai.git
   cd devinsight-ai
   ```

2. **Setup Backend:**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/devinsight
   JWT_SECRET=your_jwt_secret
   GEMINI_API_KEY=your_gemini_api_key
   GITHUB_TOKEN=your_github_token
   NODE_ENV=development
   ```
   Run the backend:
   ```bash
   npm run dev
   ```

3. **Setup Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Deployment Guide

### Backend (Render / Heroku)
1. Add environment variables to your hosting provider.
2. Set the build command to `npm install`.
3. Set the start command to `node index.js`.

### Frontend (Vercel / Netlify)
1. Set the build command to `npm run build`.
2. Ensure the output directory is `dist`.
3. Set the `VITE_API_URL` environment variable to point to your deployed backend URL (if configured dynamically in `api.js`).

## Security Audit
This application passes basic security checks via:
- Zod schema validation to prevent malformed injections.
- Rate limiters to prevent DoS.
- Express Mongo Sanitize and XSS Clean.
- Centralized Winston logging for audit trails.

---

*DevInsight AI - Elevating code reviews from syntax checking to engineering evaluation.*
