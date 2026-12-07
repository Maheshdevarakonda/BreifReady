import mongoose from 'mongoose';

const deliverableItemSchema = new mongoose.Schema(
  {
    deliverableId: { type: String, required: true },
    title: { type: String, required: true },
    category: { type: String, default: 'Development' },
    sourceType: {
      type: String,
      enum: ['confirmed', 'suggested'],
      default: 'confirmed',
    },
    completed: { type: Boolean, default: false },
    requirementId: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const specificationSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      unique: true,
    },
    projectOverview: {
      projectName: { type: String, default: '' },
      projectCategory: { type: String, default: '' },
      objectives: { type: [String], default: [] },
      originalClientRequest: { type: String, default: '' },
      summary: { type: String, default: '' },
    },
    confirmedScope: {
      type: [
        {
          requirementId: String,
          title: String,
          description: String,
          evidenceQuote: String,
        },
      ],
      default: [],
    },
    functionalRequirements: {
      type: [
        {
          requirementId: String,
          title: String,
          description: String,
          priority: String,
          status: String,
        },
      ],
      default: [],
    },
    nonFunctionalRequirements: {
      type: [
        {
          category: String,
          requirementId: String,
          description: String,
          status: String,
        },
      ],
      default: [],
    },
    websitePagesAndFeatures: {
      type: [
        {
          name: String,
          description: String,
          status: String,
          requirementId: String,
        },
      ],
      default: [],
    },
    userRoles: {
      type: [
        {
          roleName: String,
          permissions: String,
          status: String,
          requirementId: String,
        },
      ],
      default: [],
    },
    technicalRequirements: {
      type: [
        {
          area: String,
          specification: String,
          status: String,
        },
      ],
      default: [],
    },
    designRequirements: {
      type: [
        {
          area: String,
          specification: String,
          status: String,
        },
      ],
      default: [],
    },
    unapprovedSuggestions: {
      type: [
        {
          requirementId: String,
          suggestionText: String,
          status: String,
        },
      ],
      default: [],
    },
    responsibilities: {
      client: { type: [String], default: [] },
      developer: { type: [String], default: [] },
      toBeConfirmed: { type: [String], default: [] },
    },
    deadlines: {
      expectedDeadline: { type: String, default: 'To be confirmed' },
      budgetInfo: { type: String, default: 'To be confirmed' },
      milestones: {
        type: [
          {
            title: String,
            targetDate: String,
            status: String,
          },
        ],
        default: [],
      },
    },
    acceptanceCriteria: {
      type: [
        {
          requirementId: String,
          criterion: String,
          status: String,
        },
      ],
      default: [],
    },
    unresolvedDecisions: {
      type: [
        {
          requirementId: String,
          title: String,
          status: String,
          reason: String,
          recommendedQuestion: String,
        },
      ],
      default: [],
    },
    deliverables: {
      type: [deliverableItemSchema],
      default: [],
    },
    traceabilityMatrix: {
      type: [
        {
          requirementId: String,
          title: String,
          originalWording: String,
          clarificationQuestion: String,
          clientAnswer: String,
          finalStatus: String,
          finalRequirement: String,
        },
      ],
      default: [],
    },
    shareToken: {
      type: String,
      default: null,
      index: true,
    },
    isShared: {
      type: Boolean,
      default: false,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const Specification = mongoose.model(
  'Specification',
  specificationSchema
);
