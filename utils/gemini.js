// Provide the AI service integration.
const { GoogleGenAI } = require('@google/genai');

// Helper: generate airesponse.
async function generateAIResponse(prompt) {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('Gemini API key is not configured.');
    }

    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
        config: {
            temperature: 0.3,
            maxOutputTokens: 2048
        }
    });

    if (!response.text) {
        throw new Error('AI returned an empty response.');
    }

    return response.text;
}

module.exports = { generateAIResponse };