import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GENAI_API_KEY);

export const chatWithAI = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message) return res.status(400).json({ error: 'Message is required' });

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const chat = model.startChat({
      history: history.map((h) => ({
        role: h.role,
        parts: [{ text: h.text }],
      })),
      systemInstruction:
        'You are Fitly, a friendly AI fashion stylist. Answer questions about fashion, outfits, style tips, color matching, and personal styling. Keep responses concise and helpful.',
    });

    const result = await chat.sendMessage(message);
    const reply = result.response.text();

    res.json({ reply });
  } catch (err) {
    console.error('chatWithAI error:', err.message);
    res.status(500).json({ error: 'Chat failed. Please try again.' });
  }
};
