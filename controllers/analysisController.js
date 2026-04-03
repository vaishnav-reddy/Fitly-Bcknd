import fs from 'fs';
import mime from 'mime-types';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import { saveAnalysis } from '../utils/historyStore.js';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GENAI_API_KEY);

export const analyzeImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const imageBytes = fs.readFileSync(filePath).toString('base64');
    const mimeType = mime.lookup(filePath) || 'image/jpeg';

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const result = await model.generateContent([
      { inlineData: { mimeType, data: imageBytes } },
      `You are a professional fashion stylist and image consultant. Analyze this person's photo and provide a detailed style report in the following JSON format:
      {
        "bodyShape": "identified body shape (e.g. Hourglass, Rectangle, Triangle, etc.)",
        "skinTone": "identified skin tone (e.g. Fair, Medium, Olive, Dark)",
        "faceShape": "identified face shape (e.g. Oval, Round, Square, Heart)",
        "colorPalette": ["list", "of", "recommended", "colors"],
        "formalOutfits": ["outfit suggestion 1", "outfit suggestion 2", "outfit suggestion 3"],
        "casualOutfits": ["outfit suggestion 1", "outfit suggestion 2", "outfit suggestion 3"],
        "accessories": ["accessory tip 1", "accessory tip 2"],
        "groomingTips": ["tip 1", "tip 2"],
        "summary": "A 2-3 sentence personalized style summary"
      }
      Return ONLY valid JSON, no markdown, no extra text.`,
    ]);

    const text = result.response.text().trim();

    // Strip markdown code fences if Gemini wraps in ```json
    const cleaned = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      // Fallback: return raw text if JSON parse fails
      parsed = { summary: cleaned, raw: true };
    }

    // Save to history
    const entry = saveAnalysis({
      result: parsed,
      filename: req.file.originalname,
      timestamp: new Date().toISOString(),
    });

    res.json({ id: entry.id, result: parsed });
  } catch (err) {
    console.error('analyzeImage error:', err.message);
    console.error('Full error:', JSON.stringify(err, null, 2));
    // Surface the real Gemini error to help debug
    const detail = err?.errorDetails?.[0]?.reason || err?.status || err?.message || 'unknown';
    res.status(500).json({ error: 'Analysis failed: ' + detail });
  } finally {
    if (req.file?.path) {
      fs.unlink(req.file.path, () => {});
    }
  }
};
