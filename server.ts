import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ALLOWED_ASPECT_RATIOS = new Set(['16:9', '9:16']);
const ALLOWED_DURATIONS = new Set(['3s', '4s', '5s', '6s', '7s', '8s', '9s', '10s', '11s', '12s', '13s', '14s', '15s']);

interface AnimateVideoBody {
  imageBase64?: unknown;
  mimeType?: unknown;
  prompt?: unknown;
  aspectRatio?: unknown;
  duration?: unknown;
}

function parseErrorPayload(error: unknown): { status: number; message: string; code: string } {
  if (!error || typeof error !== 'object') {
    return { status: 500, message: 'Video generation failed due to an unexpected error.', code: 'UNKNOWN_ERROR' };
  }

  const errObj = error as { status?: number; statusCode?: number; message?: string; code?: string };
  const rawMessage = typeof errObj.message === 'string' ? errObj.message : 'Video generation request failed.';
  const status = typeof errObj.status === 'number'
    ? errObj.status
    : typeof errObj.statusCode === 'number'
      ? errObj.statusCode
      : 500;

  const upper = rawMessage.toUpperCase();
  if (status === 403 || upper.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message: 'API key permission denied. Please verify a valid Gemini API key with billing enabled in Settings > Secrets.',
    };
  }
  if (status === 429 || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('QUOTA')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message: 'Quota exhausted or paid API key required for gemini-omni-1.2-flash. Select a billing-enabled API key in Settings > Secrets.',
    };
  }
  if (status === 400 || upper.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      code: 'INVALID_REQUEST',
      message: rawMessage,
    };
  }
  if (status === 404 || upper.includes('NOT_FOUND')) {
    return {
      status: 404,
      code: 'NOT_FOUND',
      message: `Model or resource not found: ${rawMessage}`,
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    code: typeof errObj.code === 'string' ? errObj.code : 'API_ERROR',
    message: rawMessage,
  };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/animate-video', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const body = (req.body || {}) as AnimateVideoBody;
    const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim() : '';
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const aspectRatio = typeof body.aspectRatio === 'string' ? body.aspectRatio.trim() : '16:9';
    const duration = typeof body.duration === 'string' ? body.duration.trim() : '8s';

    if (!imageBase64) {
      res.status(400).json({ error: 'Please provide an image to animate.', code: 'MISSING_IMAGE' });
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
      res.status(400).json({ error: 'Unsupported image format. Please upload a PNG, JPEG, or WebP image.', code: 'INVALID_MIME_TYPE' });
      return;
    }
    if (!prompt || prompt.length < 3 || prompt.length > 2000) {
      res.status(400).json({ error: 'Please provide a motion prompt between 3 and 2000 characters.', code: 'INVALID_PROMPT' });
      return;
    }
    if (!ALLOWED_ASPECT_RATIOS.has(aspectRatio)) {
      res.status(400).json({ error: 'Aspect ratio must be either 16:9 or 9:16.', code: 'INVALID_ASPECT_RATIO' });
      return;
    }
    if (!ALLOWED_DURATIONS.has(duration)) {
      res.status(400).json({ error: 'Duration must be between 3s and 15s.', code: 'INVALID_DURATION' });
      return;
    }

    const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
    if (cleanBase64.length > 20 * 1024 * 1024) {
      res.status(413).json({ error: 'Uploaded image exceeds the 15MB limit.', code: 'PAYLOAD_TOO_LARGE' });
      return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const interaction = await ai.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          input: [
            {
              type: 'image',
              mime_type: mimeType,
              data: cleanBase64,
            },
            {
              type: 'text',
              text: prompt,
            },
          ],
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: aspectRatio as '16:9' | '9:16',
            duration,
            resolution: '720p',
          },
        },
        { timeout: 300000 }
      );

      const videoPart = interaction.output_video;
      if (!videoPart || (!videoPart.data && !videoPart.uri)) {
        res.status(502).json({
          error: 'The model completed without returning video data. Please try again with a clearer motion prompt.',
          code: 'EMPTY_VIDEO_OUTPUT',
        });
        return;
      }

      const outMime = videoPart.mime_type || 'video/mp4';
      res.json({
        videoDataUrl: videoPart.data ? `data:${outMime};base64,${videoPart.data}` : null,
        videoUri: videoPart.uri || null,
        mimeType: outMime,
        aspectRatio,
        duration,
        resolution: '720p',
        model: 'gemini-omni-1.2-flash',
      });
    } catch (error) {
      const parsed = parseErrorPayload(error);
      res.status(parsed.status).json({
        error: parsed.message,
        code: parsed.code,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp();
