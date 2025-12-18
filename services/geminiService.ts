
import { GoogleGenAI } from "@google/genai";

// Initialize with a named parameter as required by coding guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateManagementInsight(data: any) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        As a property management analyst, analyze the following monthly data for a commercial office building and provide 3 key insights or recommendations for the property manager.
        Data: ${JSON.stringify(data)}
        Keep the response professional, concise, and in Chinese.
      `,
    });
    // The .text property is used directly, not called as a method.
    return response.text;
  } catch (error) {
    console.error("Gemini AI error:", error);
    return "无法生成智能分析，请检查网络或API配置。";
  }
}
