// server/src/routes/job.routes.js
import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import Job from '../models/Job.js';

const router = Router();
const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

// ---------- helpers ----------
const asOptionalDate = z.preprocess(
  (v) => {
    if (v === '' || v == null) return undefined; // "", null, undefined -> undefined
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? undefined : d;
  },
  z.date().optional()
);

const jobSchema = z.object({
  company: z.string().min(1, 'Company is required'),
  position: z.string().min(1, 'Position is required'),
  status: z.enum(STATUSES).optional(),
  appliedAt: asOptionalDate,
  interviewAt: asOptionalDate,
  notes: z.string().optional(),
});

function escapeRegex(s = '') {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isId(id = '') {
  return mongoose.isValidObjectId(id);
}

// ---------- CREATE ----------
router.post('/', async (req, res) => {
  const parsed = jobSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ error: parsed.error.errors?.[0]?.message || 'Invalid input' });
  }
  try {
    const job = await Job.create({ ...parsed.data });
    return res.status(201).json(job);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// ---------- STATS (counts by status) ----------
// Keep specific routes ABOVE `/:id`
router.get('/_stats/summary', async (_req, res) => {
  try {
    const agg = await Job.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const result = Object.fromEntries(agg.map((a) => [a._id, a.count]));
    return res.json(result);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// ---------- LIST (filter by q + status) ----------
// GET /api/jobs?q=text&status=Applied
router.get('/', async (req, res) => {
  try {
    const { q = '', status = '' } = req.query;

    const filter = {};
    if (typeof status === 'string' && STATUSES.includes(status)) {
      filter.status = status;
    }

    if (typeof q === 'string' && q.trim()) {
      const rx = new RegExp(escapeRegex(q.trim()), 'i');
      filter.$or = [{ company: rx }, { position: rx }, { notes: rx }];
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1, _id: -1 });
    return res.json(jobs);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// ---------- READ ONE ----------
router.get('/:id', async (req, res) => {
  if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid id' });
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Not found' });
    return res.json(job);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// ---------- UPDATE ----------
const updateSchema = jobSchema
  .partial()
  .refine((obj) => Object.keys(obj).length > 0, { message: 'No fields to update' });

router.patch('/:id', async (req, res) => {
  if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid id' });

  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ error: parsed.error.errors?.[0]?.message || 'Invalid input' });
  }

  try {
    const job = await Job.findByIdAndUpdate(req.params.id, parsed.data, {
      new: true,
      runValidators: true, // enforce enum/status, etc.
    });
    if (!job) return res.status(404).json({ error: 'Not found' });
    return res.json(job);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// ---------- DELETE ----------
router.delete('/:id', async (req, res) => {
  if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid id' });
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ error: 'Not found' });
    return res.json({ ok: true, id: job._id });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
