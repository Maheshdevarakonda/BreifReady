import express from 'express';
import { z } from 'zod';
import { Project } from '../models/Project.js';
import { Requirement } from '../models/Requirement.js';
import { ClarificationQuestion } from '../models/ClarificationQuestion.js';
import { ClarificationHistory } from '../models/ClarificationHistory.js';
import { requireAuth } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/security.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateClarificationQuestions } from '../services/ai/questionGenerator.js';
import { analyzeClientAnswer } from '../services/ai/answerAnalyzer.js';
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

async function getNextQuestionId(projectId) {
  const existing = await ClarificationQuestion.find({ projectId })
    .select('questionId')
    .lean();
  const maxNum = existing.reduce((max, q) => {
    const m = /^Q-(\d+)$/.exec(q.questionId);
    return m ? Math.max(max, Number(m[1])) : max;
  }, 0);
  return `Q-${String(maxNum + 1).padStart(3, '0')}`;
}

// GET /api/clarifications — cross-project clarification hub for authenticated user
router.get('/clarifications', async (req, res, next) => {
  try {
    const userProjects = await Project.find({ userId: req.user._id })
      .select('_id projectName projectCategory workflowStatus')
      .lean();
    const projectMap = new Map(userProjects.map((p) => [p._id.toString(), p]));
    const projectIds = userProjects.map((p) => p._id);

    const questions = await ClarificationQuestion.find({
      projectId: { $in: projectIds },
    })
      .sort({ updatedAt: -1 })
      .lean();

    const enriched = questions.map((q) => ({
      ...q,
      project: projectMap.get(q.projectId.toString()) || null,
    }));

    res.json({ questions: enriched });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/questions/generate — AI question generation
router.post(
  '/projects/:id/questions/generate',
  aiRateLimiter,
  async (req, res, next) => {
    try {
      const project = await getOwnedProject(req.params.id, req.user._id);
      const [requirements, existingQuestions] = await Promise.all([
        Requirement.find({ projectId: project._id }).lean(),
        ClarificationQuestion.find({ projectId: project._id }).lean(),
      ]);

      if (requirements.length === 0) {
        throw new AppError(
          'Please analyze requirements first before generating clarification questions.',
          400,
          'NO_REQUIREMENTS'
        );
      }

      const generated = await generateClarificationQuestions({
        projectName: project.projectName,
        projectCategory: project.projectCategory,
        originalClientRequest: project.originalClientRequest,
        requirements,
        existingQuestions,
      });

      let maxNum = existingQuestions.reduce((max, q) => {
        const m = /^Q-(\d+)$/.exec(q.questionId);
        return m ? Math.max(max, Number(m[1])) : max;
      }, 0);

      const created = await ClarificationQuestion.insertMany(
        generated.map((g) => {
          maxNum += 1;
          return {
            projectId: project._id,
            requirementId: g.requirementId,
            questionId: `Q-${String(maxNum).padStart(3, '0')}`,
            questionText: g.questionText,
            priority: g.priority,
            reason: g.reason,
            impactArea: g.impactArea,
            answerStatus: 'pending',
            roundNumber: 1,
          };
        })
      );

      const metrics = await recalculateAndSaveProjectMetrics(project._id);
      res.status(201).json({ questions: created, ...metrics });
    } catch (err) {
      next(err);
    }
  }
);

const createQuestionSchema = z.object({
  requirementId: z.string().trim().min(1).default('GENERAL'),
  questionText: z.string().trim().min(5).max(2000),
  priority: z.enum(['critical', 'high', 'medium', 'low']).default('medium'),
  reason: z.string().max(1000).optional().default('Added manually by freelancer.'),
});

// POST /api/projects/:id/questions — manually add question
router.post('/projects/:id/questions', async (req, res, next) => {
  try {
    const parsed = createQuestionSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0].message, 400, 'VALIDATION_ERROR');
    }

    const project = await getOwnedProject(req.params.id, req.user._id);
    const questionId = await getNextQuestionId(project._id);

    const created = await ClarificationQuestion.create({
      projectId: project._id,
      requirementId: parsed.data.requirementId,
      questionId,
      questionText: parsed.data.questionText,
      priority: parsed.data.priority,
      reason: parsed.data.reason,
      isUserCustom: true,
      answerStatus: 'pending',
      roundNumber: 1,
    });

    const metrics = await recalculateAndSaveProjectMetrics(project._id);
    res.status(201).json({ question: created, ...metrics });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/projects/:id/questions/:qId — edit question or mark sent
router.patch('/projects/:id/questions/:qId', async (req, res, next) => {
  try {
    const project = await getOwnedProject(req.params.id, req.user._id);
    const question = await ClarificationQuestion.findOne({
      projectId: project._id,
      questionId: req.params.qId,
    });
    if (!question) {
      throw new AppError('Clarification question not found.', 404, 'QUESTION_NOT_FOUND');
    }

    if (typeof req.body.questionText === 'string' && req.body.questionText.trim().length >= 5) {
      question.questionText = req.body.questionText.trim();
    }
    if (['critical', 'high', 'medium', 'low'].includes(req.body.priority)) {
      question.priority = req.body.priority;
    }
    if (['pending', 'sent', 'closed_pending'].includes(req.body.answerStatus)) {
      question.answerStatus = req.body.answerStatus;
    }
    if (typeof req.body.reason === 'string') {
      question.reason = req.body.reason;
    }

    await question.save();
    const metrics = await recalculateAndSaveProjectMetrics(project._id);
    res.json({ question, ...metrics });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/projects/:id/questions/:qId
router.delete('/projects/:id/questions/:qId', async (req, res, next) => {
  try {
    const project = await getOwnedProject(req.params.id, req.user._id);
    const deleted = await ClarificationQuestion.findOneAndDelete({
      projectId: project._id,
      questionId: req.params.qId,
    });
    if (!deleted) {
      throw new AppError('Clarification question not found.', 404, 'QUESTION_NOT_FOUND');
    }

    const metrics = await recalculateAndSaveProjectMetrics(project._id);
    res.json({ deleted: true, questionId: req.params.qId, ...metrics });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/questions/:qId/answer — submit client answer and run AI answer validation
router.post(
  '/projects/:id/questions/:qId/answer',
  aiRateLimiter,
  async (req, res, next) => {
    try {
      const clientAnswer = (req.body?.answer || '').trim();
      if (clientAnswer.length < 2) {
        throw new AppError(
          'Please enter the client response before submitting.',
          400,
          'VALIDATION_ERROR'
        );
      }

      const project = await getOwnedProject(req.params.id, req.user._id);
      const question = await ClarificationQuestion.findOne({
        projectId: project._id,
        questionId: req.params.qId,
      });
      if (!question) {
        throw new AppError('Clarification question not found.', 404, 'QUESTION_NOT_FOUND');
      }

      const [allRequirements, previousHistory] = await Promise.all([
        Requirement.find({ projectId: project._id }),
        ClarificationHistory.find({
          projectId: project._id,
          requirementId: question.requirementId,
        })
          .sort({ roundNumber: 1 })
          .lean(),
      ]);

      const requirement = allRequirements.find(
        (r) => r.requirementId === question.requirementId
      );

      // Save client answer immediately so it is never lost even if AI fails
      question.answer = clientAnswer;
      question.answerStatus = 'answered';
      await question.save();

      const analysis = await analyzeClientAnswer({
        projectName: project.projectName,
        projectCategory: project.projectCategory,
        originalClientRequest: project.originalClientRequest,
        requirement,
        question,
        clientAnswer,
        allRequirements,
        previousHistory,
        maxFollowUpRounds: project.maxFollowUpRounds || 3,
      });

      const hasContradictions = analysis.contradictions.length > 0;
      const needsFollowUp =
        !hasContradictions && analysis.followUpQuestion?.needed && analysis.followUpQuestion?.questionText;

      let followUpQuestionDoc = null;
      if (needsFollowUp || (hasContradictions && !analysis.maxRoundsReached)) {
        const followUpText = hasContradictions
          ? analysis.contradictions[0].resolutionQuestion
          : analysis.followUpQuestion.questionText;

        const nextQId = await getNextQuestionId(project._id);
        followUpQuestionDoc = await ClarificationQuestion.create({
          projectId: project._id,
          requirementId: question.requirementId,
          questionId: nextQId,
          questionText: followUpText,
          priority: hasContradictions
            ? 'critical'
            : analysis.followUpQuestion.priority || question.priority,
          reason: hasContradictions
            ? 'Contradiction resolution required before implementation.'
            : analysis.followUpQuestion.reason || 'Follow-up required for incomplete answer.',
          answerStatus: 'pending',
          followUpCount: (question.followUpCount || 0) + 1,
          roundNumber: (question.roundNumber || 1) + 1,
          parentQuestionId: question.questionId,
        });
      }

      // Update current question status
      if (hasContradictions) {
        question.answerStatus = 'contradiction';
      } else if (analysis.classification === 'complete') {
        question.answerStatus = 'clarified';
      } else if (followUpQuestionDoc) {
        question.answerStatus = 'needs_followup';
      } else {
        question.answerStatus = 'closed_pending';
      }
      question.lastAnalyzedAt = new Date();
      await question.save();

      // Update linked requirement status transparently
      if (requirement) {
        if (hasContradictions) {
          requirement.clarificationStatus = 'contradiction_detected';
          requirement.status = 'unclear';
        } else if (
          analysis.classification === 'complete' &&
          analysis.updatedRequirementStatus === 'confirmed'
        ) {
          requirement.status = 'confirmed';
          requirement.clarificationStatus = 'clarified_by_client';
          if (analysis.clarifiedRequirementText) {
            requirement.elaboratedDescription = analysis.clarifiedRequirementText;
          }
          requirement.explanation = `Clarified by client answer to ${question.questionId}: "${clientAnswer}"`;
        } else {
          requirement.clarificationStatus =
            analysis.classification === 'partially_clarified'
              ? 'partially_clarified'
              : 'awaiting_answer';
        }
        await requirement.save();
      }

      // Record newly introduced requirements as unclear (for freelancer review, never auto-confirmed without review)
      const createdNewReqs = [];
      if (analysis.newlyIntroducedRequirements?.length > 0) {
        let maxReqNum = allRequirements.reduce((max, r) => {
          const m = /^REQ-(\d+)$/.exec(r.requirementId);
          return m ? Math.max(max, Number(m[1])) : max;
        }, 0);

        for (const newReq of analysis.newlyIntroducedRequirements) {
          maxReqNum += 1;
          const doc = await Requirement.create({
            projectId: project._id,
            requirementId: `REQ-${String(maxReqNum).padStart(3, '0')}`,
            title: newReq.title,
            description: newReq.description,
            category: newReq.category,
            status: 'unclear',
            priority: newReq.priority,
            sourceEvidence: newReq.evidenceQuote
              ? [
                  {
                    quote: newReq.evidenceQuote,
                    verified: clientAnswer.includes(newReq.evidenceQuote),
                    verificationNote: 'Quoted from client clarification response.',
                  },
                ]
              : [],
            explanation: `Surfaced during client answer to ${question.questionId}; confirm scope before building.`,
            clarificationStatus: 'pending_question',
          });
          createdNewReqs.push(doc);
        }
      }

      const historyEntry = await ClarificationHistory.create({
        projectId: project._id,
        requirementId: question.requirementId,
        questionId: question.questionId,
        roundNumber: question.roundNumber || 1,
        originalQuestion: question.questionText,
        clientAnswer,
        AIAnalysis: {
          classification: analysis.classification,
          reasoning: analysis.reasoning,
          clarifiedRequirementText: analysis.clarifiedRequirementText || '',
          newlyIntroducedRequirements: (
            analysis.newlyIntroducedRequirements || []
          ).map((r) => r.title),
          additionalMissingDecisions:
            analysis.additionalMissingDecisions || [],
        },
        detectedContradictions: (analysis.contradictions || []).map((c) => ({
          ...c,
          resolved: false,
        })),
        followUpQuestions: followUpQuestionDoc
          ? [
              {
                questionId: followUpQuestionDoc.questionId,
                questionText: followUpQuestionDoc.questionText,
                priority: followUpQuestionDoc.priority,
                reason: followUpQuestionDoc.reason,
              },
            ]
          : [],
      });

      const metrics = await recalculateAndSaveProjectMetrics(project._id);

      res.json({
        question,
        historyEntry,
        followUpQuestion: followUpQuestionDoc,
        newlyIntroducedRequirements: createdNewReqs,
        maxRoundsReached: analysis.maxRoundsReached,
        ...metrics,
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/projects/:id/questions/:qId/close-pending — manual closure with pending status
router.post(
  '/projects/:id/questions/:qId/close-pending',
  async (req, res, next) => {
    try {
      const project = await getOwnedProject(req.params.id, req.user._id);
      const question = await ClarificationQuestion.findOne({
        projectId: project._id,
        questionId: req.params.qId,
      });
      if (!question) {
        throw new AppError('Clarification question not found.', 404, 'QUESTION_NOT_FOUND');
      }

      question.answerStatus = 'closed_pending';
      await question.save();

      await Requirement.updateOne(
        { projectId: project._id, requirementId: question.requirementId },
        { $set: { clarificationStatus: 'closed_pending' } }
      );

      const metrics = await recalculateAndSaveProjectMetrics(project._id);
      res.json({ question, ...metrics });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/projects/:id/contradictions/:historyId/resolve — manual contradiction resolution
router.post(
  '/projects/:id/contradictions/:historyId/resolve',
  async (req, res, next) => {
    try {
      const resolutionChoice = (req.body?.resolutionChoice || '').trim();
      const updatedStatus = req.body?.updatedStatus === 'confirmed' ? 'confirmed' : 'unclear';
      if (resolutionChoice.length < 3) {
        throw new AppError(
          'Please provide the confirmed resolution statement.',
          400,
          'VALIDATION_ERROR'
        );
      }

      const project = await getOwnedProject(req.params.id, req.user._id);
      const historyEntry = await ClarificationHistory.findOne({
        _id: req.params.historyId,
        projectId: project._id,
      });
      if (!historyEntry) {
        throw new AppError('Clarification history record not found.', 404, 'NOT_FOUND');
      }

      historyEntry.detectedContradictions = historyEntry.detectedContradictions.map(
        (c) => ({
          ...c.toObject(),
          resolved: true,
          resolutionChoice,
          resolvedAt: new Date(),
        })
      );
      await historyEntry.save();

      await ClarificationQuestion.updateOne(
        { projectId: project._id, questionId: historyEntry.questionId },
        {
          $set: {
            answerStatus:
              updatedStatus === 'confirmed' ? 'clarified' : 'closed_pending',
          },
        }
      );

      const requirement = await Requirement.findOne({
        projectId: project._id,
        requirementId: historyEntry.requirementId,
      });
      if (requirement) {
        requirement.status = updatedStatus;
        requirement.clarificationStatus =
          updatedStatus === 'confirmed' ? 'clarified_by_client' : 'pending_question';
        requirement.elaboratedDescription = resolutionChoice;
        requirement.userModified = true;
        requirement.modificationHistory.push({
          note: `Contradiction resolved manually: ${resolutionChoice}`,
          previousStatus: 'unclear',
          newStatus: updatedStatus,
        });
        await requirement.save();
      }

      const metrics = await recalculateAndSaveProjectMetrics(project._id);
      res.json({ historyEntry, requirement, ...metrics });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
