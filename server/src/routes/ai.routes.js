import { Router } from 'express';
import { z } from 'zod';
import OpenAI from 'openai';
import { isOnTopic } from '../policies/topic.js';


const router = Router();
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// quick ping to prove the router is mounted
router.get('/ping', (_req, res) => res.json({ ok: true }));

const bodySchema = z.object({
  prompt: z.string().min(1, 'prompt is required'),
});

// router.post('/chat', async (req, res) => {
//   const parsed = bodySchema.safeParse(req.body);
//   if (!parsed.success) {
//     return res.status(400).json({ error: parsed.error.errors?.[0]?.message || 'Invalid input' });
//   }
//   try {
//     const response = await client.responses.create({
//       model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
//       instructions: 'You are a concise assistant for a Job Tracker app.',
//       input: [{ role: 'user', content: parsed.data.prompt }],
//     });
//     const text = response.output_text || '';
//     return res.json({ text });
//   } catch (e) {
//     console.error('OpenAI error:', e?.status, e?.message);
//     return res.status(500).json({ error: e?.response?.data?.error?.message || e.message });
//   }
// });

// export default router;
router.post('/chat', async (req, res) => {
    const parsed = bodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors?.[0]?.message || 'Invalid input' });
    }
  
    // 🔒 Topic gate
    if (!isOnTopic(parsed.data.prompt)) {
      return res.status(400).json({
        error:
          'Please keep this to job search topics (resume, interviews, recruiters, offers, salary negotiation, etc.).'
      });
    }
  
    // (your existing mock/live logic below)
    if (!process.env.OPENAI_API_KEY || process.env.AI_MODE === 'mock') {
      const prompt = parsed.data.prompt.trim();
      return res.json({ text: `(mock) You asked: "${prompt}". Here's a short, helpful reply.` });
    }
  
    try {
      const response = await client.responses.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        instructions: 'You are a concise assistant for a Job Tracker app.',
        input: [{ role: 'user', content: parsed.data.prompt }],
      });
      const text = response.output_text || '';
      return res.json({ text });
    } catch (e) {
      const status = e?.status || e?.response?.status || 500;
      const msg = e?.response?.data?.error?.message || e.message || 'AI error';
      return res.status(status).json({ error: msg, code: status });
    }
  });
  
  export default router;

