import mongoose from 'mongoose';

const contradictionSchema = new mongoose.Schema(
  {
    originalStatement: { type: String, required: true },
    newResponse: { type: String, required: true },
    explanation: { type: String, required: true },
    resolutionQuestion: { type: String, required: true },
    resolved: { type: Boolean, default: false },
    resolutionChoice: { type: String, default: '' },
    resolvedAt: { type: Date, default: null },
  },
  { _id: false }
);

const clarificationHistorySchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    requirementId: {
      type: String,
      required: true,
    },
    questionId: {
      type: String,
      required: true,
    },
    roundNumber: {
      type: Number,
      default: 1,
    },
    originalQuestion: {
      type: String,
      required: true,
    },
    clientAnswer: {
      type: String,
      required: true,
    },
    AIAnalysis: {
      classification: {
        type: String,
        enum: [
          'complete',
          'incomplete',
          'ambiguous',
          'contradictory',
          'partially_clarified',
        ],
        required: true,
      },
      reasoning: { type: String, required: true },
      clarifiedRequirementText: { type: String, default: '' },
      newlyIntroducedRequirements: { type: [String], default: [] },
      additionalMissingDecisions: { type: [String], default: [] },
    },
    detectedContradictions: {
      type: [contradictionSchema],
      default: [],
    },
    followUpQuestions: {
      type: [
        {
          questionId: String,
          questionText: String,
          priority: String,
          reason: String,
        },
      ],
      default: [],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const ClarificationHistory = mongoose.model(
  'ClarificationHistory',
  clarificationHistorySchema
);
