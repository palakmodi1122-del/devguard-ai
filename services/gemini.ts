import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { AnalysisResult, SecurityScanResult, AnalysisIssue } from "../types";

const apiKey = process.env.GEMINI_API_KEY || '';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey });

// Helper to strip markdown code fences
const cleanCodeBlock = (text: string): string => {
  if (!text) return '';
  // Remove starting ```[language]
  let cleaned = text.replace(/^```[a-z]*\s*/i, '');
  // Remove ending ```
  cleaned = cleaned.replace(/\s*```$/, '');
  return cleaned;
};

// Error formatter
const formatError = (error: any): string => {
  if (error?.status) {
    return `API Error ${error.status}: ${error.statusText || error.message}`;
  }
  if (error?.message) {
    if (error.message.includes('429')) return "Rate Limit Exceeded (429). The AI model is currently overloaded. Please try again in a few moments.";
    if (error.message.includes('403')) return "Permission Denied (403). Check your API Key.";
    if (error.message.includes('500')) return "Internal Server Error (500). Gemini API is experiencing issues.";
    return `Gemini API Error: ${error.message}`;
  }
  return "An unknown error occurred while communicating with the AI service.";
};

// Retry logic helper
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function callWithRetry<T>(fn: () => Promise<T>, retries = 3, initialDelay = 1000): Promise<T> {
  let currentDelay = initialDelay;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      // Check for 429 or quota related errors
      const isRateLimit = 
        error?.status === 429 || 
        error?.code === 429 || 
        (error?.message && (
          error.message.includes('429') || 
          error.message.includes('quota') || 
          error.message.includes('RESOURCE_EXHAUSTED')
        ));

      if (isRateLimit) {
        if (i < retries - 1) {
          console.warn(`Rate limit hit. Retrying in ${currentDelay}ms...`);
          await delay(currentDelay);
          currentDelay *= 2; // Exponential backoff
        } else {
           throw new Error("API quota exceeded. Please try again later.");
        }
      } else {
        throw error;
      }
    }
  }
  throw new Error("Unknown error");
}

// Fallback helper
async function callWithFallback<T>(
    primaryFn: () => Promise<T>, 
    fallbackFn: () => Promise<T>
): Promise<T> {
    try {
        return await callWithRetry(primaryFn);
    } catch (error: any) {
        if (error.message?.includes("quota") || error.message?.includes("429")) {
            console.warn("Primary model quota exceeded, attempting fallback...");
            return await callWithRetry(fallbackFn);
        }
        throw error;
    }
}

export const analyzeCode = async (code: string, language: string = 'Auto'): Promise<AnalysisResult> => {
  if (!code.trim()) throw new Error("Code cannot be empty");

  const langContext = language !== 'Auto' ? `\nLanguage: ${language}` : '';
  const prompt = `Analyze the following code snippet for potential bugs, code quality issues, and logical errors. 
  Provide a structured JSON response containing a list of issues, a summary, and a quality score (0-100).
  ${langContext}
  Code:
  ${code}
  `;

  const config = {
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        issues: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              line: { type: Type.INTEGER },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              severity: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
              suggestion: { type: Type.STRING }
            },
            required: ['title', 'description', 'severity', 'suggestion']
          }
        },
        summary: { type: Type.STRING },
        qualityScore: { type: Type.INTEGER }
      },
      required: ['issues', 'summary', 'qualityScore']
    }
  };

  try {
    const response: GenerateContentResponse = await callWithFallback(
        () => ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
            config
        }),
        () => ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config
        })
    );

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as AnalysisResult;
  } catch (error: any) {
    throw new Error(formatError(error));
  }
};

export const generateUnitTests = async (code: string, language: string = 'Auto'): Promise<string> => {
  const langContext = language !== 'Auto' ? ` in ${language}` : '';
  const prompt = `Generate comprehensive unit tests for the following code${langContext}. 
  Use the most popular and appropriate testing framework for this language (e.g. Jest for JS/TS, Pytest for Python, JUnit for Java).
  Include edge cases and error handling tests. Output ONLY the code block.
  
  Code:
  ${code}`;

  try {
    const response: GenerateContentResponse = await callWithFallback(
        () => ai.models.generateContent({
          model: 'gemini-3-pro-preview',
          contents: prompt,
        }),
        () => ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: prompt,
        })
    );
    return cleanCodeBlock(response.text || '// No code generated');
  } catch (error: any) {
    throw new Error(formatError(error));
  }
};

export const generateDocstrings = async (code: string, language: string = 'Auto'): Promise<string> => {
  const langContext = language !== 'Auto' ? ` (${language})` : '';
  const prompt = `Add comprehensive JSDoc (or appropriate language standard documentation like Docstrings for Python, Javadoc for Java) comments to the following code${langContext}.
  Document functions, parameters, return values, and complex logic. 
  Return the full code with documentation added. Do not change the logic. 
  Output ONLY the code content (no markdown fences).

  Code:
  ${code}`;

  try {
    const response: GenerateContentResponse = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    }));
    return cleanCodeBlock(response.text || code);
  } catch (error: any) {
     throw new Error(formatError(error));
  }
};

export const fixCodeIssues = async (code: string, issues: AnalysisIssue[], language: string = 'Auto'): Promise<string> => {
  const issuesDescription = issues.map(i => `- [Line ${i.line || '?'}] ${i.title}: ${i.suggestion}`).join('\n');
  const langContext = language !== 'Auto' ? `\nLanguage: ${language}` : '';
  
  const prompt = `You are an expert code fixer. Fix the issues identified in the following code.
  Return ONLY the corrected code without markdown formatting or explanation.
  ${langContext}
  Issues to fix:
  ${issuesDescription}

  Original Code:
  ${code}`;

  try {
    const response: GenerateContentResponse = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    }));
    return cleanCodeBlock(response.text || code);
  } catch (error: any) {
    throw new Error(formatError(error));
  }
};

export const scanForSecurity = async (content: string, type: 'CODE' | 'CONFIG'): Promise<SecurityScanResult> => {
  const context = type === 'CODE' ? 'source code' : 'configuration file';
  const prompt = `Perform a deep security audit on the following ${context}. Look for vulnerabilities such as SQL Injection, XSS, sensitive data exposure, misconfigurations, and weak cryptography.
  Return the result as JSON.

  Content:
  ${content}
  `;

  const config = {
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        vulnerabilities: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              severity: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
              cwe: { type: Type.STRING },
              remediation: { type: Type.STRING }
            },
            required: ['name', 'description', 'severity', 'remediation']
          }
        },
        securityScore: { type: Type.INTEGER }
      },
      required: ['vulnerabilities', 'securityScore']
    }
  };

  try {
    const response: GenerateContentResponse = await callWithFallback(
        () => ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
            config
        }),
        () => ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config
        })
    );

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as SecurityScanResult;
  } catch (error: any) {
    throw new Error(formatError(error));
  }
};

export const fixSecurityVulnerabilities = async (content: string, vulnerabilities: any[], type: 'CODE' | 'CONFIG'): Promise<string> => {
  const context = type === 'CODE' ? 'source code' : 'configuration file';
  const vulnDescription = vulnerabilities.map(v => `- ${v.name}: ${v.remediation}`).join('\n');
  
  const prompt = `You are a security expert. Fix the following security vulnerabilities in the provided ${context}. 
  Return ONLY the corrected ${context} without markdown formatting or explanation. 
  Ensure the fix strictly follows the remediation advice provided.
  
  Vulnerabilities to fix:
  ${vulnDescription}

  Original ${context}:
  ${content}`;

  try {
    const response: GenerateContentResponse = await callWithFallback(
        () => ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
        }),
        () => ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        })
    );
    return cleanCodeBlock(response.text || content);
  } catch (error: any) {
    throw new Error(formatError(error));
  }
};

export const generateApiTestPlan = async (method: string, url: string, body: string): Promise<string> => {
  const prompt = `I am testing an API endpoint: ${method} ${url}.
  Request Body: ${body || 'None'}.
  
  Suggest a list of test cases I should run (e.g., happy path, validation errors, auth checks, boundary values). 
  Format the output as a clean Markdown list.`;

  try {
    const response: GenerateContentResponse = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    }));
    return response.text || 'No test plan generated.';
  } catch (error: any) {
    throw new Error(formatError(error));
  }
};