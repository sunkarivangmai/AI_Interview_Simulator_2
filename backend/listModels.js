const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function testModels() {
    const modelsToTry = [
        "gemini-2.5-flash-preview-05-20",
        "gemini-2.0-flash",
        "gemini-1.5-flash",
        "gemini-1.5-pro",
    ];

    for (const model of modelsToTry) {
        try {
            const result = await genAI.models.generateContent({
                model: model,
                contents: "Say hello in one word.",
            });
            console.log(`✅ ${model} works! Response: ${result.text}`);
        } catch (e) {
            console.log(`❌ ${model} failed: ${e.message?.substring(0, 100)}`);
        }
    }
}

testModels();