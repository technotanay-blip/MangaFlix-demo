
import { GoogleGenAI } from "@google/genai";
import { Manga } from "../types";

export const getAIRecommendations = async (userHistory: string[], allManga: Manga[]) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
    const historyTitles = userHistory.map(id => allManga.find(m => m.id === id)?.title).filter(Boolean);
    
    if (historyTitles.length === 0) return [];

    const prompt = `Based on these manga/manhwa I've read: ${historyTitles.join(', ')}. 
    Suggest 3 more from this available list: ${allManga.map(m => m.title).join(', ')}.
    Return ONLY a JSON array of manga titles.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    const text = response.text || "[]";
    const cleanedJson = text.replace(/```json|```/g, "").trim();
    const recommendedTitles: string[] = JSON.parse(cleanedJson);
    
    return allManga.filter(m => recommendedTitles.includes(m.title));
  } catch (error) {
    console.error("AI Recommendation Error:", error);
    return [];
  }
};
