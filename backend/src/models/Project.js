import mongoose from 'mongoose';

export const PROJECT_CATEGORIES = [
  'E-commerce Website',
  'Portfolio Website',
  'Business Website',
  'School Management System',
  'Mobile Application',
  'Custom Software',
  'Other',
];

export const WORKFLOW_STATUSES = [
  'draft',
  'in_progress',
  'needs_clarification',
  'completed',
];

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    projectName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    projectCategory: {
      type: String,
      enum: PROJECT_CATEGORIES,
      default: 'Other',
    },
    originalClientRequest: {
      type: String,
      required: true,
      maxlength: 15000,
    },
    projectContext: {
      type: String,
      default: '',
      maxlength: 5000,
    },
    expectedDeadline: {
      type: String,
      default: '',
      maxlength: 200,
    },
    budgetInfo: {
      type: String,
      default: '',
      maxlength: 200,
    },
    projectSummary: {
      type: String,
      default: '',
      maxlength: 3000,
    },
    projectObjectives: {
      type: [String],
      default: [],
    },
    workflowStatus: {
      type: String,
      enum: WORKFLOW_STATUSES,
      default: 'draft',
    },
    maxFollowUpRounds: {
      type: Number,
      default: 3,
      min: 1,
      max: 10,
    },
    templateUsed: {
      type: String,
      default: null,
    },
    lastAnalyzedAt: {
      type: Date,
      default: null,
    },
    readinessMetrics: {
      readinessScore: { type: Number, default: 0 },
      totalRequirements: { type: Number, default: 0 },
      confirmedCount: { type: Number, default: 0 },
      unclearCount: { type: Number, default: 0 },
      missingCount: { type: Number, default: 0 },
      criticalUnresolvedCount: { type: Number, default: 0 },
      pendingQuestionsCount: { type: Number, default: 0 },
      resolvedQuestionsCount: { type: Number, default: 0 },
      isReadyForBuild: { type: Boolean, default: false },
      formulaDescription: {
        type: String,
        default:
          'Weighted score: Confirmed = 100%, Unclear = 50%, Missing = 0% (Priority weights: Critical=4, High=3, Medium=2, Low=1).',
      },
    },
  },
  {
    timestamps: true,
  }
);

projectSchema.index({ userId: 1, updatedAt: -1 });

export const Project = mongoose.model('Project', projectSchema);
