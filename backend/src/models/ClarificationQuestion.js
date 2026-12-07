import mongoose from 'mongoose';

const clarificationQuestionSchema = new mongoose.Schema(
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
      trim: true,
    },
    questionId: {
      type: String,
      required: true,
      trim: true,
    },
    questionText: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    priority: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low'],
      default: 'medium',
    },
    reason: {
      type: String,
      default: '',
      maxlength: 1000,
    },
    impactArea: {
      type: String,
      default: 'scope',
    },
    answer: {
      type: String,
      default: '',
      maxlength: 5000,
    },
    answerStatus: {
      type: String,
      enum: [
        'pending',
        'sent',
        'answered',
        'needs_followup',
        'clarified',
        'contradiction',
        'closed_pending',
      ],
      default: 'pending',
    },
    followUpCount: {
      type: Number,
      default: 0,
    },
    roundNumber: {
      type: Number,
      default: 1,
    },
    parentQuestionId: {
      type: String,
      default: null,
    },
    isUserCustom: {
      type: Boolean,
      default: false,
    },
    lastAnalyzedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

clarificationQuestionSchema.index(
  { projectId: 1, questionId: 1 },
  { unique: true }
);

export const ClarificationQuestion = mongoose.model(
  'ClarificationQuestion',
  clarificationQuestionSchema
);
