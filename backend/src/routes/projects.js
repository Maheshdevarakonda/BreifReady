import express from 'express';
import { z } from 'zod';
import { Project, PROJECT_CATEGORIES } from '../models/Project.js';
import { Requirement } from '../models/Requirement.js';
import { ClarificationQuestion } from '../models/ClarificationQuestion.js';
import { ClarificationHistory } from '../models/ClarificationHistory.js';
import { Specification } from '../models/Specification.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();
router.use(requireAuth);

const createProjectSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(2, 'Project name must be at least 2 characters')
    .max(140),
  projectCategory: z.enum(PROJECT_CATEGORIES).default('Other'),
  originalClientRequest: z
    .string()
    .trim()
    .min(10, 'Client request must be at least 10 characters')
    .max(15000),
  projectContext: z.string().max(5000).optional().default(''),
  expectedDeadline: z.string().max(200).optional().default(''),
  budgetInfo: z.string().max(200).optional().default(''),
  templateUsed: z.string().max(100).nullable().optional().default(null),
  maxFollowUpRounds: z.number().int().min(1).max(10).optional().default(3),
});

const updateProjectSchema = z.object({
  projectName: z.string().trim().min(2).max(140).optional(),
  projectCategory: z.enum(PROJECT_CATEGORIES).optional(),
  projectContext: z.string().max(5000).optional(),
  expectedDeadline: z.string().max(200).optional(),
  budgetInfo: z.string().max(200).optional(),
  maxFollowUpRounds: z.number().int().min(1).max(10).optional(),
});

async function assertUserOwnsProject(projectId, userId) {
  const project = await Project.findOne({ _id: projectId, userId });
  if (!project) {
    throw new AppError('Project not found.', 404, 'PROJECT_NOT_FOUND');
  }
  return project;
}

// GET /api/projects — list user's projects + real computed dashboard statistics
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { search = '', status = 'all' } = req.query;

    const allUserProjects = await Project.find({ userId })
      .sort({ updatedAt: -1 })
      .lean();

    const projectIds = allUserProjects.map((p) => p._id);
    const specCount = await Specification.countDocuments({
      projectId: { $in: projectIds },
    });

    // Real DB-derived dashboard metrics
    const stats = allUserProjects.reduce(
      (acc, p) => {
        acc.totalProjects += 1;
        acc.confirmedRequirements += p.readinessMetrics?.confirmedCount || 0;
        acc.pendingClarifications += p.readinessMetrics?.pendingQuestionsCount || 0;
        return acc;
      },
      {
        totalProjects: 0,
        confirmedRequirements: 0,
        pendingClarifications: 0,
        completedSpecifications: specCount,
      }
    );

    const searchLower = search.trim().toLowerCase();
    const filtered = allUserProjects.filter((p) => {
      const matchesSearch =
        !searchLower ||
        p.projectName.toLowerCase().includes(searchLower) ||
        p.projectCategory.toLowerCase().includes(searchLower);
      const matchesStatus =
        status === 'all' || p.workflowStatus === status;
      return matchesSearch && matchesStatus;
    });

    res.json({
      stats,
      projects: filtered,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects — create project preserving original client text verbatim
router.post('/', async (req, res, next) => {
  try {
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0].message, 400, 'VALIDATION_ERROR');
    }

    const project = await Project.create({
      userId: req.user._id,
      projectName: parsed.data.projectName,
      projectCategory: parsed.data.projectCategory,
      originalClientRequest: req.body.originalClientRequest, // preserve exact whitespace/text
      projectContext: parsed.data.projectContext,
      expectedDeadline: parsed.data.expectedDeadline,
      budgetInfo: parsed.data.budgetInfo,
      templateUsed: parsed.data.templateUsed,
      maxFollowUpRounds: parsed.data.maxFollowUpRounds,
      workflowStatus: 'draft',
    });

    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/:id — full project workspace bundle
router.get('/:id', async (req, res, next) => {
  try {
    const project = await assertUserOwnsProject(req.params.id, req.user._id);

    const [requirements, questions, history, specification] = await Promise.all([
      Requirement.find({ projectId: project._id }).sort({ requirementId: 1 }).lean(),
      ClarificationQuestion.find({ projectId: project._id })
        .sort({ createdAt: 1 })
        .lean(),
      ClarificationHistory.find({ projectId: project._id })
        .sort({ createdAt: -1 })
        .lean(),
      Specification.findOne({ projectId: project._id }).lean(),
    ]);

    res.json({
      project,
      requirements,
      questions,
      history,
      hasSpecification: Boolean(specification),
      specificationUpdatedAt: specification?.updatedAt || null,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/projects/:id — update project metadata
router.patch('/:id', async (req, res, next) => {
  try {
    const parsed = updateProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0].message, 400, 'VALIDATION_ERROR');
    }

    const project = await assertUserOwnsProject(req.params.id, req.user._id);
    Object.assign(project, parsed.data);
    await project.save();

    res.json({ project });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/duplicate — duplicate project & its requirements/questions
router.post('/:id/duplicate', async (req, res, next) => {
  try {
    const source = await assertUserOwnsProject(req.params.id, req.user._id);
    const [reqs, qs] = await Promise.all([
      Requirement.find({ projectId: source._id }).lean(),
      ClarificationQuestion.find({ projectId: source._id }).lean(),
    ]);

    const cloned = await Project.create({
      userId: req.user._id,
      projectName: `${source.projectName} (Copy)`.slice(0, 140),
      projectCategory: source.projectCategory,
      originalClientRequest: source.originalClientRequest,
      projectContext: source.projectContext,
      expectedDeadline: source.expectedDeadline,
      budgetInfo: source.budgetInfo,
      projectSummary: source.projectSummary,
      projectObjectives: source.projectObjectives,
      workflowStatus: source.workflowStatus,
      maxFollowUpRounds: source.maxFollowUpRounds,
      templateUsed: source.templateUsed,
      readinessMetrics: source.readinessMetrics,
    });

    if (reqs.length > 0) {
      await Requirement.insertMany(
        reqs.map(({ _id, createdAt, updatedAt, ...rest }) => ({
          ...rest,
          projectId: cloned._id,
        }))
      );
    }

    if (qs.length > 0) {
      await ClarificationQuestion.insertMany(
        qs.map(({ _id, createdAt, updatedAt, ...rest }) => ({
          ...rest,
          projectId: cloned._id,
        }))
      );
    }

    res.status(201).json({ project: cloned });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/projects/:id — delete project and all related records
router.delete('/:id', async (req, res, next) => {
  try {
    const project = await assertUserOwnsProject(req.params.id, req.user._id);

    await Promise.all([
      Requirement.deleteMany({ projectId: project._id }),
      ClarificationQuestion.deleteMany({ projectId: project._id }),
      ClarificationHistory.deleteMany({ projectId: project._id }),
      Specification.deleteMany({ projectId: project._id }),
      Project.deleteOne({ _id: project._id }),
    ]);

    res.json({ deleted: true, projectId: project._id });
  } catch (err) {
    next(err);
  }
});

export default router;
