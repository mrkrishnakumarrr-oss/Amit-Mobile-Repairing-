import { GoogleGenAI } from "@google/genai";

// NOTE: API Key should be in process.env.API_KEY
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const generateMarketingText = async (prompt: string): Promise<string> => {
  if (!apiKey) return "API Key missing. Cannot generate text.";
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are an assistant for a mobile repair shop owner named Krishna. 
      Draft a short, professional text for: ${prompt}. 
      Keep it under 50 words.`,
    });
    return response.text || "No response generated.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Error generating content.";
  }
};

export const analyzeAppointment = async (description: string, device: string): Promise<string> => {
  if (!apiKey) return "Estimation unavailable.";
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze this repair request: Device: ${device}, Issue: ${description}. 
      Suggest 3 potential technical causes and a very rough estimated time to repair. 
      Format as a bulleted list.`,
    });
    return response.text || "No analysis available.";
  } catch (error) {
    return "Error analyzing request.";
  }
};