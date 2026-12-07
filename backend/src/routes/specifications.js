import crypto from 'crypto';
import express from 'express';
import { Project } from '../models/Project.js';
import { Requirement } from '../models/Requirement.js';
import { ClarificationQuestion } from '../models/ClarificationQuestion.js';
import { ClarificationHistory } from '../models/ClarificationHistory.js';
import { Specification } from '../models/Specification.js';
import { requireAuth } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/security.js';
import { AppError } from '../middleware/errorHandler.js';
import { compileProjectSpecification } from '../services/ai/specGenerator.js';

export const publicSpecRouter = express.Router();

async function getOwnedProject(projectId, userId) {
  const project = await Project.findOne({ _id: projectId, userId });
  if (!project) {
    throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND');
  }
  return project;
}

// Public read-only shared specification endpoint
publicSpecRouter.get('/:token', async (req, res, next) => {
  try {
    const spec = await Specification.findOne({
      shareToken: req.params.token,
      isShared: true,
    }).lean();

    if (!spec) {
      throw new AppError(
        'Shared specification link is invalid or sharing has been disabled.',
        404,
        'SHARED_SPEC_NOT_FOUND'
      );
    }

    const project = await Project.findById(spec.projectId)
      .select('projectName projectCategory readinessMetrics workflowStatus')
      .lean();

    res.json({
      specification: spec,
      project,
    });
  } catch (err) {
    next(err);
  }
});

const router = express.Router();

// Authenticated specification routes
router.use(requireAuth);

// GET /api/specifications — cross-project list of specifications for user
router.get('/specifications', async (req, res, next) => {
  try {
    const userProjects = await Project.find({ userId: req.user._id })
      .select('_id projectName projectCategory workflowStatus readinessMetrics')
      .lean();
    const projectMap = new Map(userProjects.map((p) => [p._id.toString(), p]));
    const projectIds = userProjects.map((p) => p._id);

    const specs = await Specification.find({
      projectId: { $in: projectIds },
    })
      .sort({ updatedAt: -1 })
      .lean();

    res.json({
      specifications: specs.map((s) => ({
        ...s,
        project: projectMap.get(s.projectId.toString()) || null,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/specification/generate
router.post(
  '/projects/:id/specification/generate',
  aiRateLimiter,
  async (req, res, next) => {
    try {
      const project = await getOwnedProject(req.params.id, req.user._id);
      const [requirements, questions, history] = await Promise.all([
        Requirement.find({ projectId: project._id }).sort({ requirementId: 1 }).lean(),
        ClarificationQuestion.find({ projectId: project._id }).lean(),
        ClarificationHistory.find({ projectId: project._id }).lean(),
      ]);

      if (requirements.length === 0) {
        throw new AppError(
          'Please analyze or add requirements before generating a specification.',
          400,
          'NO_REQUIREMENTS'
        );
      }

      const { aiEnhanced, specData } = await compileProjectSpecification({
        project,
        requirements,
        questions,
        history,
      });

      const existing = await Specification.findOne({ projectId: project._id });
      let specification;
      if (existing) {
        Object.assign(existing, specData);
        await existing.save();
        specification = existing;
      } else {
        specification = await Specification.create({
          projectId: project._id,
          ...specData,
        });
      }

      res.json({
        specification,
        aiEnhanced,
        project,
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/projects/:id/specification
router.get('/projects/:id/specification', async (req, res, next) => {
  try {
    const project = await getOwnedProject(req.params.id, req.user._id);
    const specification = await Specification.findOne({
      projectId: project._id,
    }).lean();

    res.json({
      specification: specification || null,
      project,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/projects/:id/specification — edit specification fields directly
router.patch('/projects/:id/specification', async (req, res, next) => {
  try {
    const project = await getOwnedProject(req.params.id, req.user._id);
    const specification = await Specification.findOne({ projectId: project._id });
    if (!specification) {
      throw new AppError('Specification not generated yet.', 404, 'SPEC_NOT_FOUND');
    }

    const editableKeys = [
      'projectOverview',
      'confirmedScope',
      'functionalRequirements',
      'nonFunctionalRequirements',
      'websitePagesAndFeatures',
      'userRoles',
      'technicalRequirements',
      'designRequirements',
      'responsibilities',
      'deadlines',
      'acceptanceCriteria',
      'unresolvedDecisions',
      'deliverables',
    ];

    for (const key of editableKeys) {
      if (req.body[key] !== undefined) {
        specification[key] = req.body[key];
      }
    }

    await specification.save();
    res.json({ specification });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/specification/deliverables — add deliverable task
router.post('/projects/:id/specification/deliverables', async (req, res, next) => {
  try {
    const project = await getOwnedProject(req.params.id, req.user._id);
    const specification = await Specification.findOne({ projectId: project._id });
    if (!specification) {
      throw new AppError('Specification not generated yet.', 404, 'SPEC_NOT_FOUND');
    }

    const title = (req.body?.title || '').trim();
    if (title.length < 2) {
      throw new AppError('Deliverable title is required.', 400, 'VALIDATION_ERROR');
    }

    const sourceType =
      req.body?.sourceType === 'suggested' ? 'suggested' : 'confirmed';

    const newItem = {
      deliverableId: `DEL-${Date.now().toString().slice(-5)}`,
      title,
      category: req.body?.category || 'Development',
      sourceType,
      completed: false,
      requirementId: req.body?.requirementId || '',
      notes: req.body?.notes || '',
    };

    specification.deliverables.push(newItem);
    await specification.save();
    res.status(201).json({ specification });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/projects/:id/specification/deliverables/:delId — toggle/edit deliverable
router.patch(
  '/projects/:id/specification/deliverables/:delId',
  async (req, res, next) => {
    try {
      const project = await getOwnedProject(req.params.id, req.user._id);
      const specification = await Specification.findOne({ projectId: project._id });
      if (!specification) {
        throw new AppError('Specification not generated yet.', 404, 'SPEC_NOT_FOUND');
      }

      const item = specification.deliverables.find(
        (d) => d.deliverableId === req.params.delId
      );
      if (!item) {
        throw new AppError('Deliverable not found.', 404, 'NOT_FOUND');
      }

      if (typeof req.body.completed === 'boolean') item.completed = req.body.completed;
      if (typeof req.body.title === 'string' && req.body.title.trim())
        item.title = req.body.title.trim();
      if (typeof req.body.notes === 'string') item.notes = req.body.notes;

      await specification.save();
      res.json({ specification });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/projects/:id/specification/deliverables/:delId
router.delete(
  '/projects/:id/specification/deliverables/:delId',
  async (req, res, next) => {
    try {
      const project = await getOwnedProject(req.params.id, req.user._id);
      const specification = await Specification.findOne({ projectId: project._id });
      if (!specification) {
        throw new AppError('Specification not generated yet.', 404, 'SPEC_NOT_FOUND');
      }

      specification.deliverables = specification.deliverables.filter(
        (d) => d.deliverableId !== req.params.delId
      );
      await specification.save();
      res.json({ specification });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/projects/:id/specification/share — toggle shareable link
router.post('/projects/:id/specification/share', async (req, res, next) => {
  try {
    const project = await getOwnedProject(req.params.id, req.user._id);
    const specification = await Specification.findOne({ projectId: project._id });
    if (!specification) {
      throw new AppError('Specification not generated yet.', 404, 'SPEC_NOT_FOUND');
    }

    const enable = Boolean(req.body?.enable ?? !specification.isShared);
    specification.isShared = enable;
    if (enable && !specification.shareToken) {
      specification.shareToken = crypto.randomBytes(16).toString('hex');
    }

    await specification.save();
    res.json({
      isShared: specification.isShared,
      shareToken: specification.isShared ? specification.shareToken : null,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
