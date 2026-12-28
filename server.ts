import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';
const ROOT = process.cwd();

const DOWNLOAD_ALLOWLIST = new Set([
  'Slaughterbot_v4_Colab.ipynb',
  'Slaughterbot_v4_PreRun_Outputs.zip',
  'Slaughterbot_v5_Scratch_Colab.ipynb',
  'Slaughterbot_v5_Scratch_ModelPack.zip',
  'exhibition_run.json',
  'rl_policies.json',
  'acoustic_model.json',
  'acoustic_model_v5.json',
  'v5_metrics_summary.json',
  'synthetic_meat_multimodal.csv',
]);

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BASE64_LENGTH = 9 * 1024 * 1024; // ~6.7 MB decoded image

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MEAT_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    isMeatImage: { type: 'boolean', description: 'True if the photo shows raw/fresh meat, poultry, or butchered cut.' },
    detectedCut: { type: 'string', description: 'Short name of the apparent cut or sample (e.g., Goat Rib Rack, Mutton Shoulder, Beef Steak, Synthetic Sample).' },
    summary: { type: 'string', description: 'Concise 2-sentence observation for a CBSE science exhibition judge.' },
    qualityNote: { type: 'string', description: 'Brief note on lighting, glare, focus, or occlusion affecting detection.' },
    estimatedTier: {
      type: 'string',
      enum: ['Tier_A_Tender', 'Tier_B_Standard', 'Tier_C_Tough_HighDrip', 'Uncertain'],
      description: 'Visual texture/marbling educational tier estimate (not food safety).',
    },
    tissueBreakdown: {
      type: 'object',
      properties: {
        lean_muscle: { type: 'number', description: 'Estimated visible area percentage 0-100.' },
        marbling_fat: { type: 'number', description: 'Intramuscular flecks/veins of fat percentage 0-100.' },
        subcutaneous_fat: { type: 'number', description: 'Outer rim/edge fat cap percentage 0-100.' },
        intermuscular_fat: { type: 'number', description: 'Seam fat between muscle bundles percentage 0-100.' },
        cartilage: { type: 'number', description: 'Smooth bluish/pearly translucent cartilage percentage 0-100.' },
        fascia_connective: { type: 'number', description: 'Silver skin / fascia / connective tissue percentage 0-100.' },
        bone: { type: 'number', description: 'Visible bone cross-section percentage 0-100.' },
        uncertain_glare: { type: 'number', description: 'Glare, shadow, background or ambiguous area percentage 0-100.' },
      },
      required: [
        'lean_muscle',
        'marbling_fat',
        'subcutaneous_fat',
        'intermuscular_fat',
        'cartilage',
        'fascia_connective',
        'bone',
        'uncertain_glare',
      ],
    },
    regions: {
      type: 'array',
      description: 'Detected bounding polygons/boxes in normalized 0-1000 image coordinates (box_2d: [ymin, xmin, ymax, xmax]). Return 6 to 24 most prominent distinct regions covering fat types, cartilage, fascia, bone, lean muscle, and glare.',
      items: {
        type: 'object',
        properties: {
          label: {
            type: 'string',
            enum: [
              'lean_muscle',
              'marbling_fat',
              'subcutaneous_fat',
              'intermuscular_fat',
              'cartilage',
              'fascia_connective',
              'bone',
              'uncertain_glare',
            ],
          },
          title: { type: 'string', description: 'Specific human-readable label (e.g., Subcutaneous fat rim, Rib cartilage plate).' },
          confidence: { type: 'number', description: 'Visual confidence between 0 and 1.' },
          box_2d: {
            type: 'array',
            items: { type: 'number' },
            minItems: 4,
            maxItems: 4,
            description: 'Normalized coordinates [ymin, xmin, ymax, xmax] in 0..1000.',
          },
          note: { type: 'string', description: 'Brief 4-8 word cue explaining what is visible there.' },
        },
        required: ['label', 'title', 'confidence', 'box_2d', 'note'],
      },
    },
  },
  required: ['isMeatImage', 'detectedCut', 'summary', 'qualityNote', 'estimatedTier', 'tissueBreakdown', 'regions'],
};

async function start() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Force clean attachment downloads for allowlisted notebook & output bundle files
  app.get('/api/download/:filename', (req, res) => {
    const { filename } = req.params;
    if (!DOWNLOAD_ALLOWLIST.has(filename)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    const candidates = [
      path.join(ROOT, 'public/downloads', filename),
      path.join(ROOT, 'dist/downloads', filename),
    ];
    const found = candidates.find((p) => fs.existsSync(p));
    if (!found) {
      res.status(404).json({ error: 'Download artifact unavailable.' });
      return;
    }
    const ext = path.extname(filename).toLowerCase();
    const mimeByExt: Record<string, string> = {
      '.zip': 'application/zip',
      '.json': 'application/json; charset=utf-8',
      '.csv': 'text/csv; charset=utf-8',
      '.ipynb': 'application/x-ipynb+json; charset=utf-8',
    };
    const stat = fs.statSync(found);
    res.setHeader('Content-Type', mimeByExt[ext] ?? 'application/octet-stream');
    res.setHeader('Content-Length', String(stat.size));
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'no-store, no-transform');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'none');
    fs.createReadStream(found).pipe(res);
  });

  // Real meat photo multi-tissue inspection via server-side Gemini Interactions API
  app.post('/api/analyze-meat-photo', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body ?? {};
      if (typeof imageBase64 !== 'string' || typeof mimeType !== 'string') {
        res.status(400).json({ error: 'Missing imageBase64 or mimeType.' });
        return;
      }
      if (!ALLOWED_IMAGE_MIMES.has(mimeType)) {
        res.status(400).json({ error: 'Unsupported image format. Please upload JPEG, PNG, or WebP.' });
        return;
      }
      const cleaned = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
      if (!cleaned || cleaned.length > MAX_BASE64_LENGTH || !/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
        res.status(400).json({ error: 'Invalid or oversized image payload (max ~6 MB).' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Real-photo AI analysis is not configured yet. Please check Settings > Secrets, or use the offline Colab / Pixel Spectral mode.',
        });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are an educational meat-science visual inspection assistant for a CBSE science exhibition digital twin. ' +
          'Analyze visible tissue regions accurately and conservatively without making food safety, freshness, or consumption claims. ' +
          'Distinguish clearly between lean muscle, intramuscular marbling fat, subcutaneous edge fat, intermuscular seam fat, ' +
          'cartilage (translucent bluish/pearly smooth tissue), fascia/connective tissue (silver-white ribbons), bone, and uncertain/glare regions. ' +
          'Make sure tissueBreakdown percentages roughly sum to 100 and only include tissue types that actually appear visibly (>0).',
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: cleaned,
          },
          {
            type: 'text',
            text:
              'Identify all visible meat tissue types in this image: lean muscle, marbling fat, subcutaneous fat, intermuscular fat, ' +
              'cartilage, fascia/connective tissue, bone, and uncertain/glare regions. ' +
              'Return bounding boxes in normalized [ymin, xmin, ymax, xmax] coordinates (0 to 1000) for the clearest visible regions.',
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: MEAT_ANALYSIS_SCHEMA,
        },
        generation_config: {
          thinking_level: 'low',
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Vision model returned an empty response.' });
        return;
      }
      const parsed = JSON.parse(rawText);
      res.json({ ok: true, analysis: parsed, source: 'gemini_vision_live' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unexpected vision analysis error.';
      console.error('[/api/analyze-meat-photo]', msg);
      res.status(502).json({ error: `Vision analysis failed: ${msg}` });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Slaughter Bot server listening on http://localhost:${PORT} (${isProd ? 'prod' : 'dev'})`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
