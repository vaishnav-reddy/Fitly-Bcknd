import fs from 'fs';
import mime from 'mime-types';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GENAI_API_KEY);

// ✅ Analyze Image & Recommend Outfit in a single request
export const analyzeImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const filePath = req.file.path;
    const imageBytes = fs.readFileSync(filePath).toString("base64");
    const mimeType = mime.lookup(filePath) || "image/jpeg";

    console.log("📸 Analyzing file:", filePath);
    console.log("📦 Detected mime type:", mimeType);

    // 🔍 Use Gemini Vision model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // 🧠 Prompt: combined analysis + outfit recommendation
    const result = await model.generateContent([
      { inlineData: { mimeType, data: imageBytes } },
      `You are a fashion expert. Analyze this person's body shape and skin tone based on the uploaded image.
Then suggest multiple stylish outfit options — for both formal and casual settings — considering current fashion trends and personal style.
Also include accessory and grooming tips.`
    ]);

    const text = result.response.text();
    console.log("✅ Gemini output:", text);

    res.json({ message: text });
  } catch (err) {
    console.error("❌ analyzeImage error:", err.message);
    console.error("📄 Full error:", err);
    res.status(500).json({ error: "Gemini analysis failed." });
  } finally {
    // 🧹 Clean up uploaded file after response
    if (req.file?.path) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.warn("⚠️ Failed to delete uploaded image:", err.message);
      });
    }
  }
};
