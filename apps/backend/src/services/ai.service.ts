import aiClient from '../config/ai';

export class AIService {
  async generate(prompt: string, systemPrompt?: string): Promise<string> {
    try {
      return await aiClient.generate(prompt, systemPrompt);
    } catch (error) {
      console.error('AI generation error:', error);
      return '';
    }
  }

  async checkHealth(): Promise<{ provider: string; healthy: boolean; fallbacks: string[] }> {
    return aiClient.checkHealth();
  }

  async optimizeResume(resumeContent: any, jobDescription: string): Promise<any> {
    const prompt = `Analyze this resume against the job description and provide optimization suggestions.

Resume:
${JSON.stringify(resumeContent)}

Job Description:
${jobDescription}

Provide response as JSON with: optimizedBullets (array), missingKeywords (array), suggestedSummary (string), atsScore (number 0-100)`;

    const response = await this.generate(prompt);

    try {
      return JSON.parse(response);
    } catch {
      return {
        optimizedBullets: [],
        missingKeywords: [],
        suggestedSummary: response,
        atsScore: 0,
      };
    }
  }

  async generateCoverLetter(profile: any, job: any): Promise<string> {
    const prompt = `Generate a professional cover letter for this candidate applying to this job.

Candidate Profile:
${JSON.stringify(profile)}

Job Details:
${JSON.stringify(job)}

Generate a 3-4 paragraph cover letter that matches their experience to the job requirements.`;

    return await this.generate(prompt);
  }

  async calculateJobMatch(profile: any, job: any): Promise<{
    score: number;
    breakdown: any;
    explanation: string;
  }> {
    const prompt = `Calculate a job match score between this candidate and this job (0-100).

Candidate:
${JSON.stringify(profile)}

Job:
${JSON.stringify(job)}

Provide response as JSON with: score (0-100), breakdown (object with skills, experience, location, education, salary, availability scores), explanation (string)`;

    const response = await this.generate(prompt);

    try {
      return JSON.parse(response);
    } catch {
      return {
        score: 0,
        breakdown: {},
        explanation: response,
      };
    }
  }

  async rankCandidates(job: any, candidates: any[]): Promise<Array<{ candidateId: string; score: number; rationale: string }>> {
    const prompt = `Rank these candidates for this job position from best to worst fit.

Job:
${JSON.stringify(job)}

Candidates:
${JSON.stringify(candidates)}

For each candidate, provide a JSON array with: candidateId, score (0-100), rationale (string)`;

    const response = await this.generate(prompt);

    try {
      return JSON.parse(response);
    } catch {
      return candidates.map((c) => ({
        candidateId: c.id,
        score: 0,
        rationale: response,
      }));
    }
  }

  async generateInterviewPrep(job: any, company: any): Promise<{
    questions: string[];
    tips: string[];
    companyInsights: string;
  }> {
    const prompt = `Generate interview preparation materials for this job.

Job:
${JSON.stringify(job)}

Company:
${JSON.stringify(company)}

Provide response as JSON with: questions (array of likely interview questions), tips (array of preparation tips), companyInsights (string about company culture)`;

    const response = await this.generate(prompt);

    try {
      return JSON.parse(response);
    } catch {
      return {
        questions: [],
        tips: [],
        companyInsights: response,
      };
    }
  }

  async suggestResumeBullets(experience: any): Promise<string[]> {
    const prompt = `Generate 3-5 strong achievement-focused bullet points for this work experience.

Experience:
${JSON.stringify(experience)}

Return as JSON array of strings with action verbs and quantifiable results.`;

    const response = await this.generate(prompt);

    try {
      return JSON.parse(response);
    } catch {
      return [response];
    }
  }

  async analyzeResumeForATS(resumeText: string, jobDescription: string): Promise<{
    score: number;
    gaps: string[];
    suggestions: string[];
  }> {
    const prompt = `Analyze this resume for ATS (Applicant Tracking System) compatibility.

Resume Text:
${resumeText}

Job Description:
${jobDescription}

Provide response as JSON with: score (0-100 ATS score), gaps (array of missing elements), suggestions (array of improvements)`;

    const response = await this.generate(prompt);

    try {
      return JSON.parse(response);
    } catch {
      return {
        score: 0,
        gaps: [],
        suggestions: [response],
      };
    }
  }
}

export const aiService = new AIService();
export default aiService;
