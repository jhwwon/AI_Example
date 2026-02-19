import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, Recommendation, ChatMessage } from "../types";

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const getInsuranceRecommendations = async (profile: UserProfile): Promise<Recommendation[]> => {
  const ai = getAIClient();
  
  const prompt = `
    Analyze the following user profile and recommend 3 optimal insurance products.
    
    User Profile:
    - Age: ${profile.age}
    - Gender: ${profile.gender}
    - Job: ${profile.job}
    - Monthly Income: $${profile.monthlyIncome}
    - Budget for Insurance: $${profile.budget}
    - Health Conditions: ${profile.hasExistingConditions ? profile.conditionsDetail : 'None'}
    - Family History: ${profile.familyHistory || 'None'}
    - Smoker: ${profile.isSmoker ? 'Yes' : 'No'}
    - Owns Car: ${profile.hasCar ? 'Yes' : 'No'}

    Consider their life stage, financial stability, and risks.
    Provide realistic estimated monthly premiums based on current market averages.
    The score should be a suitability match from 0-100.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              productName: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['Life', 'Health', 'Cancer', 'Pension', 'Auto', 'Dental', 'Travel', 'Other'] },
              reason: { type: Type.STRING },
              pros: { type: Type.ARRAY, items: { type: Type.STRING } },
              cons: { type: Type.ARRAY, items: { type: Type.STRING } },
              estimatedPrice: { type: Type.NUMBER },
              score: { type: Type.INTEGER },
            },
            required: ["id", "productName", "type", "reason", "pros", "cons", "estimatedPrice", "score"]
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as Recommendation[];
    }
    return [];
  } catch (error) {
    console.error("AI Recommendation Error:", error);
    throw error;
  }
};

export const getChatResponse = async (history: ChatMessage[], newMessage: string, profile: UserProfile): Promise<string> => {
    const ai = getAIClient();
    
    // Construct a context-aware system instruction
    const systemInstruction = `
      You are InsureAI, a helpful, professional, and empathetic insurance consultant.
      You are talking to a user with the following profile:
      ${JSON.stringify(profile)}
      
      Your goal is to answer their questions about insurance, explain terms, and help them decide.
      Keep answers concise (under 150 words) unless asked for detail.
      Do not give medical advice.
    `;

    // Map history to Gemini format
    const chatHistory = history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
    }));

    const chat = ai.chats.create({
        model: "gemini-2.5-flash",
        config: {
            systemInstruction: systemInstruction,
        },
        history: chatHistory
    });

    try {
        const result = await chat.sendMessage({ message: newMessage });
        return result.text || "I'm sorry, I couldn't generate a response.";
    } catch (error) {
        console.error("Chat Error:", error);
        return "I'm having trouble connecting to the server right now.";
    }
};
