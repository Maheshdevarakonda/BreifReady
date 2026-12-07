import express from 'express';
import { z } from 'zod';
import { Project } from '../models/Project.js';
import { Requirement } from '../models/Requirement.js';
import { ClarificationQuestion } from '../models/ClarificationQuestion.js';
import { ClarificationHistory } from '../models/ClarificationHistory.js';
import { requireAuth } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/security.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  analyzeClientRequest,
  elaborateRequirement,
} from '../services/ai/requirementAnalyzer.js';
import { recalculateAndSaveProjectMetrics } from '../services/ai/completenessEngine.js';

const router = express.Router();
router.use(requireAuth);

async function getOwnedProject(projectId, userId) {
  const project = await Project.findOne({ _id: projectId, userId });
  if (!project) {
    throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND');
  }
  return project;
}

// POST /api/projects/:id/analyze — run AI requirement extraction, classification & ambiguity detection
router.post('/projects/:id/analyze', aiRateLimiter, async (req, res, next) => {
  try {
    const project = await getOwnedProject(req.params.id, req.user._id);

    const analysis = await analyzeClientRequest({
      projectName: project.projectName,
      projectCategory: project.projectCategory,
      originalClientRequest: project.originalClientRequest,
      projectContext: project.projectContext,
      expectedDeadline: project.expectedDeadline,
      budgetInfo: project.budgetInfo,
    });

    // Replace prior extracted set cleanly on fresh analysis
    await Promise.all([
      Requirement.deleteMany({ projectId: project._id }),
      ClarificationQuestion.deleteMany({ projectId: project._id }),
      ClarificationHistory.deleteMany({ projectId: project._id }),
    ]);

    const savedRequirements = await Requirement.insertMany(
      analysis.requirements.map((r) => ({
        ...r,
        projectId: project._id,
      }))
    );

    const savedQuestions =
      analysis.questions.length > 0
        ? await ClarificationQuestion.insertMany(
            analysis.questions.map((q) => ({
              ...q,
              projectId: project._id,
            }))
          )
        : [];

    project.projectSummary = analysis.projectSummary;
    project.projectObjectives = analysis.projectObjectives;
    project.lastAnalyzedAt = new Date();
    await project.save();

    const { metrics, workflowStatus } = await recalculateAndSaveProjectMetrics(
      project._id
    );

    res.json({
      project: {
        ...project.toObject(),
        readinessMetrics: metrics,
        workflowStatus,
      },
      requirements: savedRequirements,
      questions: savedQuestions,
    });
  } catch (err) {
    next(err);
  }
});

const manualRequirementSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().min(2).max(3000),
  category: z.string().default('functional'),
  status: z.enum(['confirmed', 'unclear', 'missing']).default('unclear'),
  priority: z.enum(['critical', 'high', 'medium', 'low']).default('medium'),
  explanation: z.string().max(1000).optional().default('Manually added by freelancer.'),
});

// POST /api/projects/:id/requirements — manually add requirement
router.post('/projects/:id/requirements', async (req, res, next) => {
  try {
    const parsed = manualRequirementSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0].message, 400, 'VALIDATION_ERROR');
    }

    const project = await getOwnedProject(req.params.id, req.user._id);
    const existing = await Requirement.find({ projectId: project._id })
      .select('requirementId')
      .lean();

    const maxNum = existing.reduce((max, r) => {
      const m = /^REQ-(\d+)$/.exec(r.requirementId);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0);
    const nextId = `REQ-${String(maxNum + 1).padStart(3, '0')}`;

    const created = await Requirement.create({
      projectId: project._id,
      requirementId: nextId,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      status: parsed.data.status,
      priority: parsed.data.priority,
      explanation: parsed.data.explanation,
      sourceEvidence: [],
      clarificationStatus:
        parsed.data.status === 'confirmed' ? 'not_needed' : 'pending_question',
      userModified: true,
      modificationHistory: [
        {
          note: 'Manually added by user',
          previousStatus: 'none',
          newStatus: parsed.data.status,
        },
      ],
    });

    const metrics = await recalculateAndSaveProjectMetrics(project._id);
    res.status(201).json({ requirement: created, ...metrics });
  } catch (err) {
    next(err);
  }
});

const editRequirementSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  description: z.string().trim().min(2).max(3000).optional(),
  category: z.string().optional(),
  status: z.enum(['confirmed', 'unclear', 'missing']).optional(),
  priority: z.enum(['critical', 'high', 'medium', 'low']).optional(),
  elaboratedDescription: z.string().max(3000).optional(),
  modificationNote: z.string().max(300).optional(),
});

// PATCH /api/projects/:id/requirements/:reqId — edit or verify status
router.patch('/projects/:id/requirements/:reqId', async (req, res, next) => {
  try {
    const parsed = editRequirementSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0].message, 400, 'VALIDATION_ERROR');
    }

    const project = await getOwnedProject(req.params.id, req.user._id);
    const requirement = await Requirement.findOne({
      projectId: project._id,
      requirementId: req.params.reqId,
    });
    if (!requirement) {
      throw new AppError('Requirement not found.', 404, 'REQUIREMENT_NOT_FOUND');
    }

    const prevStatus = requirement.status;
    if (parsed.data.title !== undefined) requirement.title = parsed.data.title;
    if (parsed.data.description !== undefined)
      requirement.description = parsed.data.description;
    if (parsed.data.category !== undefined)
      requirement.category = parsed.data.category;
    if (parsed.data.priority !== undefined)
      requirement.priority = parsed.data.priority;
    if (parsed.data.elaboratedDescription !== undefined)
      requirement.elaboratedDescription = parsed.data.elaboratedDescription;

    if (parsed.data.status !== undefined && parsed.data.status !== prevStatus) {
      requirement.status = parsed.data.status;
      if (parsed.data.status === 'confirmed') {
        requirement.clarificationStatus = 'clarified_by_client';
      }
    }

    requirement.userModified = true;
    requirement.modificationHistory.push({
      note: parsed.data.modificationNote || 'Manual user review/edit',
      previousStatus: prevStatus,
      newStatus: requirement.status,
    });

    await requirement.save();
    const metrics = await recalculateAndSaveProjectMetrics(project._id);
    res.json({ requirement, ...metrics });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/projects/:id/requirements/:reqId
router.delete('/projects/:id/requirements/:reqId', async (req, res, next) => {
  try {
    const project = await getOwnedProject(req.params.id, req.user._id);
    const deleted = await Requirement.findOneAndDelete({
      projectId: project._id,
      requirementId: req.params.reqId,
    });
    if (!deleted) {
      throw new AppError('Requirement not found.', 404, 'REQUIREMENT_NOT_FOUND');
    }

    const metrics = await recalculateAndSaveProjectMetrics(project._id);
    res.json({ deleted: true, requirementId: req.params.reqId, ...metrics });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/requirements/:reqId/elaborate
router.post(
  '/projects/:id/requirements/:reqId/elaborate',
  aiRateLimiter,
  async (req, res, next) => {
    try {
      const project = await getOwnedProject(req.params.id, req.user._id);
      const requirement = await Requirement.findOne({
        projectId: project._id,
        requirementId: req.params.reqId,
      });
      if (!requirement) {
        throw new AppError('Requirement not found.', 404, 'REQUIREMENT_NOT_FOUND');
      }

      const elaboration = await elaborateRequirement({
        projectName: project.projectName,
        projectCategory: project.projectCategory,
        originalClientRequest: project.originalClientRequest,
        requirement,
      });

      requirement.elaboratedDescription = elaboration.elaboratedDescription;
      requirement.suggestions = elaboration.suggestions;
      await requirement.save();

      res.json({ requirement });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/projects/:id/requirements/:reqId/suggestions/:sugId — accept or reject suggestion manually
router.patch(
  '/projects/:id/requirements/:reqId/suggestions/:sugId',
  async (req, res, next) => {
    try {
      const status = req.body?.status;
      if (!['accepted', 'rejected', 'pending'].includes(status)) {
        throw new AppError('Invalid suggestion status.', 400, 'VALIDATION_ERROR');
      }

      const project = await getOwnedProject(req.params.id, req.user._id);
      const requirement = await Requirement.findOne({
        projectId: project._id,
        requirementId: req.params.reqId,
      });
      if (!requirement) {
        throw new AppError('Requirement not found.', 404, 'REQUIREMENT_NOT_FOUND');
      }

      const suggestion = requirement.suggestions.find(
        (s) => s.suggestionId === req.params.sugId
      );
      if (!suggestion) {
        throw new AppError('Suggestion not found.', 404, 'SUGGESTION_NOT_FOUND');
      }

      suggestion.status = status;
      suggestion.reviewedAt = new Date();
      requirement.userModified = true;
      await requirement.save();

      res.json({ requirement });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/projects/:id/requirements/:reqId/ambiguities/:ambId — mark ambiguity resolved
router.patch(
  '/projects/:id/requirements/:reqId/ambiguities/:ambId',
  async (req, res, next) => {
    try {
      const project = await getOwnedProject(req.params.id, req.user._id);
      const requirement = await Requirement.findOne({
        projectId: project._id,
        requirementId: req.params.reqId,
      });
      if (!requirement) {
        throw new AppError('Requirement not found.', 404, 'REQUIREMENT_NOT_FOUND');
      }

      const amb = requirement.ambiguities.find(
        (a) => a.ambiguityId === req.params.ambId
      );
      if (!amb) {
        throw new AppError('Ambiguity entry not found.', 404, 'AMBIGUITY_NOT_FOUND');
      }

      amb.resolved = Boolean(req.body?.resolved ?? true);
      await requirement.save();
      res.json({ requirement });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
