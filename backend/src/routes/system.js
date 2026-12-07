import express from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { SAMPLE_DEMO_PROJECT } from '../data/sampleDemo.js';

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'briefready-backend',
    database:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    aiConfigured: env.isAiConfigured,
    timestamp: new Date().toISOString(),
  });
});

// Non-sensitive AI configuration metadata only (never exposes API keys)
router.get('/ai-status', (_req, res) => {
  res.json({
    configured: env.isAiConfigured,
    provider: env.llmProvider,
    model: env.llmModel,
    maxFollowUpRounds: env.maxFollowUpRounds,
    privacyNotice:
      'When live AI analysis is invoked, client request text is sent server-side to the configured LLM provider. Keys are stored only in server environment variables.',
  });
});

// Precomputed sample demo reference for offline hackathon evaluation
router.get('/demo/sample', (_req, res) => {
  res.json(SAMPLE_DEMO_PROJECT);
});

export default router;
