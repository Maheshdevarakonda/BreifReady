import express from 'express';
import { PROJECT_TEMPLATES } from '../data/templates.js';

const router = express.Router();

router.get('/', (_req, res) => {
  res.json({
    templates: PROJECT_TEMPLATES,
  });
});

export default router;
