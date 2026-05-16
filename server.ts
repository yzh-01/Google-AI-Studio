import express from 'express';
import path from 'path';
import multer from 'multer';
import cors from 'cors';
import { GoogleGenAI, Modality } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

// Setup Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Configure multer for image uploads
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB limit

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// API Endpoint: Analyze image and generate story
app.post('/api/generate-story', upload.single('image'), async (req, res) => {
  try {
    let base64Data: string;
    let mimeType: string;

    if (req.file) {
      base64Data = req.file.buffer.toString('base64');
      mimeType = req.file.mimetype;
    } else if (req.body.image) {
      // Handle base64 from body if sent that way
      const matches = req.body.image.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
      if (!matches) {
        return res.status(400).json({ error: 'Invalid image format' });
      }
      base64Data = matches[2];
      mimeType = matches[1];
    } else {
      return res.status(400).json({ error: 'No image provided' });
    }

    const prompt = `Analyze this image's mood, setting, and sensory details. Based on this, write a single evocative opening paragraph (approx 60-90 words) for a story set in this world. Focus on grounding the reader in the atmosphere and character perspective. Do not include any titles or introductory text—just the paragraph itself.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType } },
          { text: prompt },
        ],
      },
    });

    const story = response.text;
    res.json({ story });
  } catch (error) {
    console.error('Error generating story:', error);
    res.status(500).json({ error: 'Failed to generate story' });
  }
});

// API Endpoint: Generate speech from text
app.post('/api/generate-audio', async (req, res) => {
  try {
    const { text, voice = 'Kore' } = req.body;
    if (!text) return res.status(400).json({ error: 'No text provided' });

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-tts-preview',
      contents: [{ parts: [{ text: `Read this story segment with an atmospheric and expressive tone: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice as any },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(500).json({ error: 'Failed to generate audio data' });
    }

    res.json({ audio: base64Audio });
  } catch (error) {
    console.error('Error generating audio:', error);
    res.status(500).json({ error: 'Failed to generate audio' });
  }
});

async function startServer() {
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
