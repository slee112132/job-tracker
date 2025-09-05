import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import jobRoutes from './src/routes/job.routes.js';
import aiRoutes from './src/routes/ai.routes.js';
import discoverRoutes from './src/routes/discover.routes.js';


const app = express();

app.use(morgan('dev'));
app.use(cookieParser());

app.use(cors({ origin: true, credentials: true }));

app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/ai', aiRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/discover', discoverRoutes);



const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API http://localhost:${PORT}`)))
  .catch(err => { console.error('Mongo error:', err.message); process.exit(1); });
