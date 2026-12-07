/**
 * Precomputed offline demonstration dataset strictly labelled as Sample Data.
 * Matches Part 24 Demo Scenario so judges can inspect the entire 13-step cycle
 * clearly even before configuring a live LLM API key.
 */
export const SAMPLE_DEMO_PROJECT = {
  isSampleData: true,
  label: 'Precomputed Sample Data — Offline Presentation Reference (Not Live AI)',
  projectName: 'Atelier Thread — Clothing E-Commerce Platform',
  projectCategory: 'E-commerce Website',
  originalClientRequest:
    'Build a modern e-commerce website for a clothing brand. Customers should be able to browse products, add items to their cart and place orders. The website should look attractive and load quickly. We need an admin panel to manage products. The project should be completed as soon as possible.',
  projectSummary:
    'A clothing brand e-commerce storefront allowing customers to browse products, manage a shopping cart, and place orders, paired with an admin panel for product management. Several critical technical, payment, and timeline details remain unspecified.',
  readinessMetrics: {
    readinessScore: 44,
    totalRequirements: 9,
    confirmedCount: 3,
    unclearCount: 3,
    missingCount: 3,
    criticalUnresolvedCount: 2,
    pendingQuestionsCount: 4,
    resolvedQuestionsCount: 1,
    isReadyForBuild: false,
    formulaDescription:
      'Weighted score: Confirmed = 100%, Unclear = 50%, Missing = 0% (Priority weights: Critical=4, High=3, Medium=2, Low=1).',
  },
  requirements: [
    {
      requirementId: 'REQ-001',
      title: 'Clothing Brand E-Commerce Storefront & Product Browsing',
      description:
        'Customers can browse clothing products on an e-commerce website.',
      category: 'functional',
      status: 'confirmed',
      priority: 'high',
      sourceEvidence: [
        {
          quote: 'e-commerce website for a clothing brand. Customers should be able to browse products',
          startIndex: 15,
          endIndex: 99,
          verified: true,
          verificationNote: 'Exact quote verified in original request.',
        },
      ],
      explanation:
        'Explicitly requested by the client as the core storefront capability.',
      elaboratedDescription:
        'The application will provide a public storefront tailored for a clothing brand where visitors can browse listed garments.',
      suggestions: [
        {
          suggestionId: 'REQ-001-SUG-1',
          text: 'Add size, colour variant selectors, and category filtering (Men/Women/Accessories).',
          rationale: 'Clothing stores typically require variant selection before adding to cart.',
          status: 'pending',
        },
      ],
    },
    {
      requirementId: 'REQ-002',
      title: 'Shopping Cart and Order Placement',
      description:
        'Customers can add items to a shopping cart and place orders.',
      category: 'functional',
      status: 'confirmed',
      priority: 'critical',
      sourceEvidence: [
        {
          quote: 'add items to their cart and place orders',
          startIndex: 101,
          endIndex: 141,
          verified: true,
          verificationNote: 'Exact quote verified in original request.',
        },
      ],
      explanation: 'Explicitly stated core purchasing flow.',
      elaboratedDescription:
        'Customers can add selected items to a persistent cart, review quantities, and submit an order.',
      suggestions: [
        {
          suggestionId: 'REQ-002-SUG-1',
          text: 'Support promo codes and automatic stock reservation during checkout.',
          rationale: 'Prevents overselling limited clothing inventory.',
          status: 'pending',
        },
      ],
    },
    {
      requirementId: 'REQ-003',
      title: 'Admin Product Management Panel',
      description: 'An admin panel to manage store products.',
      category: 'functional',
      status: 'confirmed',
      priority: 'high',
      sourceEvidence: [
        {
          quote: 'We need an admin panel to manage products',
          startIndex: 193,
          endIndex: 234,
          verified: true,
          verificationNote: 'Exact quote verified in original request.',
        },
      ],
      explanation: 'Explicitly requested administrative capability.',
      elaboratedDescription:
        'Authenticated store administrators can create, update, and remove product listings.',
      suggestions: [],
    },
    {
      requirementId: 'REQ-004',
      title: 'Visual Design Direction ("Modern & Attractive")',
      description:
        'The storefront is expected to feel modern and attractive, without visual references, brand colours, or layout expectations defined.',
      category: 'design',
      status: 'unclear',
      priority: 'medium',
      sourceEvidence: [
        {
          quote: 'modern',
          startIndex: 8,
          endIndex: 14,
          verified: true,
          verificationNote: 'Exact quote verified in original request.',
        },
        {
          quote: 'The website should look attractive',
          startIndex: 143,
          endIndex: 177,
          verified: true,
          verificationNote: 'Exact quote verified in original request.',
        },
      ],
      explanation:
        'Subjective aesthetic terms ("modern", "attractive") cannot be translated into UI deliverables without brand guidelines or references.',
    },
    {
      requirementId: 'REQ-005',
      title: 'Loading Performance Target ("Load Quickly")',
      description:
        'Expects fast loading without specifying page-speed budgets, target regions, or image volume.',
      category: 'non_functional',
      status: 'unclear',
      priority: 'medium',
      sourceEvidence: [
        {
          quote: 'load quickly',
          startIndex: 182,
          endIndex: 191,
          verified: true,
          verificationNote: 'Exact quote verified in original request.',
        },
      ],
      explanation:
        'No measurable latency target (e.g., LCP under 2.5s on 4G mobile) is defined.',
    },
    {
      requirementId: 'REQ-006',
      title: 'Project Delivery Timeline ("As Soon As Possible")',
      description:
        'Urgency is expressed without a concrete launch date or milestone schedule.',
      category: 'deadline',
      status: 'unclear',
      priority: 'high',
      sourceEvidence: [
        {
          quote: 'completed as soon as possible',
          startIndex: 254,
          endIndex: 284,
          verified: true,
          verificationNote: 'Exact quote verified in original request.',
        },
      ],
      explanation:
        '"As soon as possible" is open to conflicting interpretations regarding launch date and MVP scope.',
    },
    {
      requirementId: 'REQ-007',
      title: 'Payment Gateway & Checkout Methods',
      description:
        'No payment provider (Stripe, Razorpay, PayPal), cash-on-delivery option, or supported currencies are specified.',
      category: 'technical',
      status: 'missing',
      priority: 'critical',
      sourceEvidence: [],
      explanation:
        'No supporting statement found in original client request. Critical blocker before checkout implementation.',
    },
    {
      requirementId: 'REQ-008',
      title: 'Customer Authentication & Guest Checkout Policy',
      description:
        'Unspecified whether customers must register/log in to place an order or can buy as guests.',
      category: 'user_role',
      status: 'missing',
      priority: 'high',
      sourceEvidence: [],
      explanation: 'No supporting statement found in original client request.',
    },
    {
      requirementId: 'REQ-009',
      title: 'Shipping, Returns & Order Tracking Workflow',
      description:
        'Missing rules for shipping regions, carrier integration, order status updates, and return handling.',
      category: 'scope',
      status: 'missing',
      priority: 'critical',
      sourceEvidence: [],
      explanation: 'No supporting statement found in original client request.',
    },
  ],
  ambiguities: [
    {
      ambiguityId: 'AMB-001',
      phrase: 'modern',
      location: 'Characters 8–14',
      whyAmbiguous:
        '"Modern" spans minimalist editorial, streetwear brutalist, luxury lookbook, and standard grid storefronts.',
      missingInfo: 'Brand palette, typography, and 2–3 reference websites.',
      possibleInterpretations: [
        'Minimal editorial lookbook with large photography',
        'High-density catalog grid with quick-buy cards',
      ],
      recommendedQuestion:
        'Can you share 2–3 clothing websites whose design style matches what you have in mind?',
    },
    {
      ambiguityId: 'AMB-002',
      phrase: 'load quickly',
      location: 'Characters 182–191',
      whyAmbiguous:
        'No target load time, image count, or mobile network baseline is specified.',
      missingInfo: 'Target Core Web Vitals / load time and expected catalog size.',
      possibleInterpretations: [
        'Sub-2s First Contentful Paint on 4G mobile',
        'Fast admin search across 10,000+ SKUs',
      ],
      recommendedQuestion:
        'Roughly how many products/images will be live at launch, and do you have a specific speed target?',
    },
    {
      ambiguityId: 'AMB-003',
      phrase: 'as soon as possible',
      location: 'Characters 264–284',
      whyAmbiguous:
        'Could mean 2 weeks for an MVP or 8 weeks for a full launch.',
      missingInfo: 'Exact calendar target date and phased release willingness.',
      possibleInterpretations: [
        'Hard launch tied to a seasonal collection drop',
        'Flexible timeline prioritizing low cost',
      ],
      recommendedQuestion:
        'Do you have an exact target launch date or upcoming collection drop deadline?',
    },
  ],
  clarificationLoopSample: [
    {
      questionId: 'Q-001',
      requirementId: 'REQ-007',
      priority: 'critical',
      questionText: 'Which payment methods and gateway (e.g., Stripe, Razorpay, PayPal, Cash on Delivery) should the checkout support?',
      reason: 'Directly determines checkout architecture, compliance, and third-party API integration.',
      clientAnswer: 'Any popular payment gateway is fine.',
      aiClassification: 'ambiguous',
      aiReasoning:
        'The client has not selected a specific provider, currency, or regional support requirement.',
      followUpQuestion:
        'Which country/currency are you selling in, and do you prefer Stripe, Razorpay, or PayPal?',
    },
    {
      questionId: 'Q-002',
      requirementId: 'REQ-006',
      priority: 'high',
      questionText: 'What is your target calendar launch date for the first release?',
      reason: 'Prevents unrealistic expectations around "ASAP".',
      clientAnswer: 'Next week.',
      aiClassification: 'partially_clarified',
      aiReasoning:
        'A general timeframe was provided, but no exact date or scope compromise for a 7-day timeline was confirmed.',
      followUpQuestion:
        'Could you confirm the exact launch date and whether you are open to a Phase 1 MVP (browse + cart + Stripe) first?',
    },
    {
      questionId: 'Q-003',
      requirementId: 'REQ-008',
      priority: 'high',
      questionText: 'Should customers be required to create an account before placing an order, or allow guest checkout?',
      reason: 'Affects authentication flow, cart persistence, and order lookup.',
      clientAnswer: 'Every customer must register before checkout.',
      aiClassification: 'contradictory',
      contradictionDetected: {
        originalStatement: 'Hypothetical prior note: "Allow guest checkout for faster conversion."',
        newResponse: 'Every customer must register before checkout.',
        explanation:
          'Guest checkout conflicts with mandatory customer registration prior to checkout.',
        resolutionQuestion:
          'Please confirm whether guest checkout should be removed entirely in favor of mandatory account registration.',
      },
    },
  ],
  deliverablesChecklist: [
    {
      deliverableId: 'DEL-001',
      title: 'Public clothing storefront & product browsing interface',
      sourceType: 'confirmed',
      completed: false,
      requirementId: 'REQ-001',
    },
    {
      deliverableId: 'DEL-002',
      title: 'Shopping cart & order submission flow',
      sourceType: 'confirmed',
      completed: false,
      requirementId: 'REQ-002',
    },
    {
      deliverableId: 'DEL-003',
      title: 'Admin product CRUD management panel',
      sourceType: 'confirmed',
      completed: false,
      requirementId: 'REQ-003',
    },
    {
      deliverableId: 'DEL-004',
      title: 'Size/colour variant selector & category filters (Optional Suggestion)',
      sourceType: 'suggested',
      completed: false,
      requirementId: 'REQ-001',
    },
  ],
};
