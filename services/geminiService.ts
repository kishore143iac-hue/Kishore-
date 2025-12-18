
import { GoogleGenAI, Type } from "@google/genai";
import { SecurityReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeSecurityCode = async (code: string): Promise<SecurityReport> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Analyze the following code for network security vulnerabilities, performance bottlenecks, and general improvements. Return a detailed report in JSON format. Code:\n\n${code}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            vulnerabilities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  severity: { type: Type.STRING, enum: ["Low", "Medium", "High", "Critical"] },
                  type: { type: Type.STRING },
                  description: { type: Type.STRING },
                  fix: { type: Type.STRING }
                },
                required: ["severity", "type", "description", "fix"]
              }
            },
            optimizationTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            threatLevel: { type: Type.NUMBER, description: "Scale 0-100" }
          },
          required: ["summary", "vulnerabilities", "optimizationTips", "threatLevel"]
        },
        thinkingConfig: { thinkingBudget: 4000 }
      },
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const chatWithSecurityAI = async (message: string, context?: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `${context ? `Context: ${context}\n\n` : ''}User Question: ${message}`,
      config: {
        systemInstruction: "You are a senior network security analyst. Be concise, technical, and helpful. Use markdown for code blocks.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Chat Error:", error);
    return "I'm sorry, I encountered an error while processing your request.";
  }
};
