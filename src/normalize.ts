import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({
  model: 'gemini-2.0-flash-lite',
  systemInstruction:
    'You are a product data extraction assistant. Extract structured product information from raw supplier text. Return ONLY valid JSON with these fields: name (string), description (string), category (string - one of: tyre, brake, battery, light, motor, controller, other). No markdown, no explanation, just JSON.',
});

export interface NormalizedProduct {
  name: string;
  description: string;
  category: 'tyre' | 'brake' | 'battery' | 'light' | 'motor' | 'controller' | 'other';
}

export async function normalizeProduct(rawText: string): Promise<NormalizedProduct> {
  const result = await model.generateContent(rawText);
  const text = result.response.text().trim();
  return JSON.parse(text) as NormalizedProduct;
}
