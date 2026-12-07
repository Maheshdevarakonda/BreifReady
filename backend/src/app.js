import express from 'express';
import { applySecurityMiddleware } from './middleware/security.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import analysisRoutes from './routes/analysis.js';
import clarificationRoutes from './routes/clarifications.js';
import specificationRoutes, { publicSpecRouter } from './routes/specifications.js';
import templateRoutes from './routes/templates.js';
import systemRoutes from './routes/system.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  applySecurityMiddleware(app);
  app.use(express.json({ limit: '120kb' }));

  app.use('/api/system', systemRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/templates', templateRoutes);
  app.use('/api/shared', publicSpecRouter);
  app.use('/api/projects', projectRoutes);
  app.use('/api', analysisRoutes);
  app.use('/api', clarificationRoutes);
  app.use('/api', specificationRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
