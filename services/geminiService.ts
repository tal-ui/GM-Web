import { GoogleGenAI, Type, Schema } from "@google/genai";
import { CarRecommendation } from "../types";

// NOTE: In a real app, do not expose API keys on the client side.
// This is for demonstration based on the prompt instructions.
const API_KEY = process.env.API_KEY || "";

const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Polishes a raw email draft into a professional inquiry.
 * Uses gemini-2.5-flash-lite-latest for low latency.
 */
export const polishEmailDraft = async (draft: string, language: 'en' | 'he'): Promise<string> => {
  try {
    const prompt = `You are a professional luxury car concierge assistant. 
    Rewrite the following user request into a polite, professional, and sophisticated email inquiry for Gem Motors.
    Language: ${language === 'en' ? 'English' : 'Hebrew'}.
    
    User Draft: "${draft}"
    
    Return ONLY the polished body text.`;

    // FAST AI RESPONSE REQUIREMENT: Using flash-lite
    const response = await ai.models.generateContent({
      model: "gemini-flash-lite-latest",
      contents: prompt,
    });

    return response.text || draft;
  } catch (error) {
    console.error("Error polishing email:", error);
    return draft; // Fallback to original
  }
};

/**
 * Analyzes user lifestyle description and suggests cars.
 * Uses gemini-2.5-flash with structured JSON output.
 */
export const getCarRecommendations = async (description: string, language: 'en' | 'he'): Promise<CarRecommendation[]> => {
  try {
    const schema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          make: { type: Type.STRING },
          model: { type: Type.STRING },
          year: { type: Type.NUMBER },
          estimatedPrice: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
        required: ["make", "model", "year", "estimatedPrice", "reason"],
      },
    };

    const prompt = `Analyze this user's lifestyle and needs to suggest 3 luxury car models available for import.
    User description: "${description}".
    Output language: ${language === 'en' ? 'English' : 'Hebrew'}.
    Prices should be estimates in ${language === 'en' ? 'USD' : 'ILS'}.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    if (response.text) {
        return JSON.parse(response.text) as CarRecommendation[];
    }
    return [];

  } catch (error) {
    console.error("Error getting recommendations:", error);
    return [];
  }
};

/**
 * Chat concierge with Search Grounding.
 * Uses gemini-2.5-flash with googleSearch tool.
 */
export const chatWithConcierge = async (
  message: string, 
  history: { role: string; parts: { text: string }[] }[]
): Promise<{ text: string; sources: string[] }> => {
  try {
    // SEARCH GROUNDING REQUIREMENT
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        ...history.map(h => ({ role: h.role, parts: h.parts })),
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are a helpful, sophisticated luxury car import expert for Gem Motors. Answer briefly and professionally.",
      },
    });

    const text = response.text || "I apologize, I couldn't process that.";
    
    // Extract grounding chunks if available
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = chunks
      .map((c: any) => c.web?.uri)
      .filter((uri: string | undefined) => uri !== undefined) as string[];

    return { text, sources: [...new Set(sources)] }; // Unique sources
  } catch (error) {
    console.error("Error in chat:", error);
    return { text: "I am currently experiencing high traffic. Please try again later.", sources: [] };
  }
};