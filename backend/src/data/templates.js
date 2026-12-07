export const PROJECT_TEMPLATES = [
  {
    id: 'ecommerce-website',
    name: 'E-commerce Website',
    category: 'E-commerce Website',
    tagline: 'Online storefront, cart, checkout, payments, and order management.',
    samplePrompt:
      'Build a modern e-commerce website for a clothing brand. Customers should be able to browse products, add items to their cart and place orders. The website should look attractive and load quickly. We need an admin panel to manage products. The project should be completed as soon as possible.',
    suggestedCategories: [
      'Product catalogue & variants (size, colour, stock)',
      'Product categories & search filtering',
      'Shopping cart & guest vs. registered checkout',
      'Payment gateway & tax/shipping rules',
      'Order tracking & email notifications',
      'Customer accounts & order history',
      'Admin dashboard & inventory management',
    ],
    suggestedQuestions: [
      {
        priority: 'critical',
        question: 'Which payment gateways and currencies must be supported at launch?',
      },
      {
        priority: 'high',
        question: 'Should customers be able to check out as guests or is account registration mandatory?',
      },
      {
        priority: 'high',
        question: 'Do products require variants such as sizes, colours, and SKU-level inventory tracking?',
      },
      {
        priority: 'medium',
        question: 'How should shipping rates, taxes, and promo codes be calculated?',
      },
    ],
  },
  {
    id: 'portfolio-website',
    name: 'Portfolio Website',
    category: 'Portfolio Website',
    tagline: 'Editorial showcase, case studies, inquiry flow, and CMS updates.',
    samplePrompt:
      'I want a minimal creative portfolio website to showcase my architecture projects. Visitors should see my work cleanly and contact me easily. It needs to feel premium and work nicely on phones.',
    suggestedCategories: [
      'Project gallery & filterable case study layout',
      'CMS or static content update workflow',
      'Contact / lead capture form & spam protection',
      'Media optimization (high-res images / video)',
      'SEO metadata & analytics integration',
    ],
    suggestedQuestions: [
      {
        priority: 'high',
        question: 'Do you need a CMS to add and edit case studies yourself without developer help?',
      },
      {
        priority: 'medium',
        question: 'How many portfolio case studies and pages are planned for launch?',
      },
      {
        priority: 'low',
        question: 'Do you have existing brand guidelines, typography, and copy ready?',
      },
    ],
  },
  {
    id: 'business-website',
    name: 'Business Website',
    category: 'Business Website',
    tagline: 'Company overview, service pages, lead capture, and compliance.',
    samplePrompt:
      'We need a professional business website for our accounting consultancy. Clients should understand our services, book an appointment, and trust our brand.',
    suggestedCategories: [
      'Service offerings & pricing presentation',
      'Appointment booking or CRM integration',
      'Team & credentials pages',
      'Blog or resource center',
      'Privacy policy, cookie consent & accessibility',
    ],
    suggestedQuestions: [
      {
        priority: 'critical',
        question: 'Which booking tool or calendar system (e.g. Calendly, Cal.com, custom form) should be integrated?',
      },
      {
        priority: 'high',
        question: 'Who will provide the final website copy, team photos, and legal compliance text?',
      },
      {
        priority: 'medium',
        question: 'Do you require multi-language support or regional domain routing?',
      },
    ],
  },
  {
    id: 'school-management-system',
    name: 'School Management System',
    category: 'School Management System',
    tagline: 'Multi-role portal for admins, teachers, students, attendance, and fees.',
    samplePrompt:
      'We need a school management system where teachers can mark attendance and upload grades, parents can see reports, and the school admin manages students and fees securely.',
    suggestedCategories: [
      'Role-based access control (Admin, Teacher, Student, Parent)',
      'Student enrollment & class/section records',
      'Daily attendance & timetable management',
      'Assessments, grading & report card export',
      'Fee invoicing, receipts & payment tracking',
      'Data privacy & audit logging',
    ],
    suggestedQuestions: [
      {
        priority: 'critical',
        question: 'Which user roles require separate logins, and what permissions are restricted per role?',
      },
      {
        priority: 'critical',
        question: 'Will fee payments be processed online through a gateway or recorded manually by staff?',
      },
      {
        priority: 'high',
        question: 'Are there existing student records (CSV/Excel) that must be imported at launch?',
      },
    ],
  },
  {
    id: 'mobile-application',
    name: 'Mobile Application',
    category: 'Mobile Application',
    tagline: 'iOS & Android app workflow, offline sync, push alerts, and store launch.',
    samplePrompt:
      'We want a simple mobile app for fitness coaching. Users should log workouts, message their coach, and get reminders. It must be fast and ready soon.',
    suggestedCategories: [
      'Target platforms (iOS, Android, or cross-platform)',
      'Authentication & onboarding flow',
      'Push notifications & scheduling',
      'Offline data persistence & sync',
      'App Store / Play Store deployment responsibilities',
    ],
    suggestedQuestions: [
      {
        priority: 'critical',
        question: 'Should the app target iOS, Android, or both platforms at initial launch?',
      },
      {
        priority: 'high',
        question: 'Does the app need to work offline and sync workouts when connectivity returns?',
      },
      {
        priority: 'high',
        question: 'Will you provide Apple Developer and Google Play publisher accounts?',
      },
    ],
  },
];
