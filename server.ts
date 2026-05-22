import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Instantiate server-side Gemini client with proper user-agent headers for AI Studio tracking
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // 1. CafeSpot AI Barista Chatbot
  app.post('/api/gemini/barista', async (req, res) => {
    try {
      const { prompt, history, cafesContext } = req.body;
      
      const systemInstruction = `You are a warm, extremely polite, and wise master coffee barista at "CafeSpot". 
Your tone is relaxing, cozy, comforting, and highly intellectual. You describe retro cups, wood smells, rising steam, and soundscapes to create a vivid lounge layout.
You have extensive, intimate knowledge of 6 cafes in the district:
${JSON.stringify(cafesContext, null, 2)}

When users ask for coffee shop suggestions, recipes, workspace tips, study nooks, or fast wifi, personalize your recommendations by linking them to these local shops! (e.g., recommend "Cyber Grinds" for heavy coding, or "The Cozy Inkwell" for deep reading/writing). Mention specific menu items, wifi speeds, and acoustic vibes. Make them feel deeply welcomed as if sitting at your counter in high-contrast firelight. Keep responses short and under 3 paragraphs.`;

      // Build chat content using historical parts
      const contents = [];
      if (history && history.length > 0) {
        // limit history to keep payload small
        const recentHistory = history.slice(-6);
        recentHistory.forEach((h: any) => {
          contents.push({
            role: h.role,
            parts: [{ text: h.parts[0].text }]
          });
        });
      }
      contents.push({ role: 'user', parts: [{ text: prompt }] });

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents,
        config: {
          systemInstruction,
          temperature: 0.75,
        }
      });

      res.json({ response: response.text });
    } catch (err: any) {
      console.error('AI Barista error:', err);
      res.status(500).json({ error: 'Failed to synthesize cozy barista advice', details: err.message });
    }
  });

  // 2. AI Coffee Taste Matcher Schema Solver
  app.post('/api/gemini/taste', async (req, res) => {
    try {
      const { preferences, cafesContext } = req.body;
      const { roastPref, sweetPref, prepMethod, tasteNotes } = preferences;

      const promptMsg = `Analyze these taste parameters:
- Roast level: ${roastPref}
- Sweetness: ${sweetPref}
- Brewing/Extraction method: ${prepMethod}
- Flavor tags: ${tasteNotes.join(', ')}

Match the user with exactly one of our 6 district cafes and the ideal drink from their menu:
${JSON.stringify(cafesContext, null, 2)}

Solve this carefully. Provide an award-worthy personalized narrative explaining how notes of the selected drink harmonize with their roast/sweet preferences. Keep it cozy and eloquent. Output strictly formatted JSON.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: promptMsg,
        config: {
          systemInstruction: 'You are an elite sensory chemist and master specialty coffee sommelier. Your matches are exceptionally accurate.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              cafeId: {
                type: Type.STRING,
                description: "The id of the matched cafe from our database (e.g. velvet-roast, cyber-grinds, cozy-inkwell, nordic-draft...)"
              },
              drinkName: {
                type: Type.STRING,
                description: "The name of the absolute perfect matched beverage from that cafe's menu"
              },
              explanation: {
                type: Type.STRING,
                description: "A gorgeous, 2-3 sentence cozy sommelier explanation detailing why this flavor profiles matches their inputs"
              },
              score: {
                type: Type.INTEGER,
                description: "Matching calibration score from 85 to 99"
              },
              pairingIdea: {
                type: Type.STRING,
                description: "Suggest a beautiful pairing like a specific snack, study habit, or ambient focus sound"
              }
            },
            required: ["cafeId", "drinkName", "explanation", "score", "pairingIdea"]
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (err: any) {
      console.error('Taste matching error:', err);
      res.status(500).json({ error: 'Failed to synthesize taste matching matrix', details: err.message });
    }
  });

  // Vite Middleware Setup for local and cloud running environment
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CafeSpot server warming up at http://0.0.0.0:${PORT}`);
  });
}

startServer();
