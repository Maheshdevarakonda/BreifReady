import mongoose from 'mongoose';

const sourceEvidenceSchema = new mongoose.Schema(
  {
    quote: { type: String, required: true },
    startIndex: { type: Number, default: null },
    endIndex: { type: Number, default: null },
    verified: { type: Boolean, default: false },
    verificationNote: { type: String, default: '' },
  },
  { _id: false }
);

const suggestionSchema = new mongoose.Schema(
  {
    suggestionId: { type: String, required: true },
    text: { type: String, required: true },
    rationale: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    reviewedAt: { type: Date, default: null },
  },
  { _id: false }
);

const ambiguitySchema = new mongoose.Schema(
  {
    ambiguityId: { type: String, required: true },
    phrase: { type: String, required: true },
    location: { type: String, default: '' },
    startIndex: { type: Number, default: null },
    endIndex: { type: Number, default: null },
    verifiedInSource: { type: Boolean, default: false },
    whyAmbiguous: { type: String, required: true },
    missingInfo: { type: String, required: true },
    possibleInterpretations: { type: [String], default: [] },
    recommendedQuestion: { type: String, required: true },
    resolved: { type: Boolean, default: false },
  },
  { _id: false }
);

const requirementSchema = new mongoose.Schema(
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
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      required: true,
      maxlength: 3000,
    },
    category: {
      type: String,
      enum: [
        'objective',
        'scope',
        'functional',
        'non_functional',
        'feature',
        'deliverable',
        'deadline',
        'constraint',
        'client_responsibility',
        'developer_responsibility',
        'design',
        'technical',
        'user_role',
        'acceptance_criteria',
      ],
      default: 'functional',
    },
    status: {
      type: String,
      enum: ['confirmed', 'unclear', 'missing'],
      required: true,
      default: 'unclear',
    },
    priority: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low'],
      default: 'medium',
    },
    sourceEvidence: {
      type: [sourceEvidenceSchema],
      default: [],
    },
    explanation: {
      type: String,
      default: '',
    },
    suggestedClarification: {
      type: String,
      default: '',
    },
    elaboratedDescription: {
      type: String,
      default: '',
    },
    suggestions: {
      type: [suggestionSchema],
      default: [],
    },
    ambiguities: {
      type: [ambiguitySchema],
      default: [],
    },
    clarificationStatus: {
      type: String,
      enum: [
        'not_needed',
        'pending_question',
        'awaiting_answer',
        'partially_clarified',
        'clarified_by_client',
        'contradiction_detected',
        'closed_pending',
      ],
      default: 'pending_question',
    },
    userModified: {
      type: Boolean,
      default: false,
    },
    modificationHistory: {
      type: [
        {
          note: String,
          previousStatus: String,
          newStatus: String,
          modifiedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

requirementSchema.index({ projectId: 1, requirementId: 1 }, { unique: true });

export const Requirement = mongoose.model('Requirement', requirementSchema);
