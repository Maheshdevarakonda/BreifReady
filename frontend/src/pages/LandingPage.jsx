import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Menu,
  X,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ShieldCheck,
  FileCheck2,
  GitCompare,
  Layers,
  Quote,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { Logo } from '../components/ui/Logo.jsx';
import { Hero3DPrism } from '../components/landing/Hero3DPrism.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const HOW_IT_WORKS_STAGES = [
  {
    num: '01',
    title: 'Submit Client Request',
    desc: 'Paste raw emails, WhatsApp messages, or call notes verbatim. BriefReady locks the original wording as an immutable baseline.',
  },
  {
    num: '02',
    title: 'Extract Requirements',
    desc: 'AI separates objectives, functional scope, roles, and constraints—verifying every confirmed quote against the original text.',
  },
  {
    num: '03',
    title: 'Detect Missing Information',
    desc: 'Ambiguous adjectives like “modern” or “fast” are isolated, and silent gaps like payment providers or deadlines are flagged.',
  },
  {
    num: '04',
    title: 'Ask Intelligent Questions',
    desc: 'Context-aware questions are generated and ranked Critical, High, Medium, or Low so you ask what actually impacts architecture.',
  },
  {
    num: '05',
    title: 'Validate Client Answers',
    desc: 'Enter client replies to detect incomplete answers, lingering vagueness, or contradictions against earlier commitments.',
  },
  {
    num: '06',
    title: 'Generate Project Specification',
    desc: 'Compile an editable specification, traceable evidence matrix, unresolved “To be confirmed” ledger, and PDF deliverables checklist.',
  },
];

const RESEARCH_REFERENCES = [
  {
    id: '01',
    citation: 'IAG Consulting (2008)',
    title: 'Assessing the Impact of Poor Requirements on Companies',
    focus: 'Documents how unclear upfront requirements drive rework, schedule slips, and budget overruns across software projects.',
  },
  {
    id: '02',
    citation: 'Mohammad & Kollamana (2024)',
    title: 'Causes and Mitigation Practices of Requirement Volatility in Agile Software Development',
    focus: 'Identifies communication gaps and shifting stakeholder expectations as primary drivers of mid-sprint scope instability.',
  },
  {
    id: '03',
    citation: 'Hoy & Xu (2023)',
    title: 'Agile Software Requirements Engineering Challenges–Solutions',
    focus: 'Examines lightweight documentation and structured validation techniques to prevent implicit assumptions.',
  },
  {
    id: '04',
    citation: 'Published Empirical Study (2002)',
    title: 'A Study of the Impact of Requirements Volatility on Software Project Performance',
    focus: 'Analyzes how unresolved requirement changes degrade delivery predictability and software quality.',
  },
];

export function LandingPage() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive Product Preview state
  const [previewTab, setPreviewTab] = useState('confirmed');
  const [previewAnswer, setPreviewAnswer] = useState('any');

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      {/* Sticky Minimal Navigation */}
      <header className="sticky top-0 z-40 bg-white/88 backdrop-blur-md border-b border-[#E7E7E5]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" aria-label="BriefReady Home">
            <Logo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#525252]">
            <a href="#product-preview" className="hover:text-[#111111] transition-colors">
              Product
            </a>
            <a href="#how-it-works" className="hover:text-[#111111] transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-[#111111] transition-colors">
              Features
            </a>
            <a href="#about" className="hover:text-[#111111] transition-colors">
              About
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-white text-sm font-medium hover:bg-[#2a2a2a] transition-colors"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-medium text-[#111111] hover:bg-[#F6F6F4] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7357FF] text-white text-sm font-medium hover:bg-[#5f43eb] transition-colors shadow-sm"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl border border-[#E7E7E5] text-[#111111]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Animated Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-[#E7E7E5] bg-white overflow-hidden"
            >
              <div className="px-5 py-5 flex flex-col gap-3 text-sm font-medium">
                <a
                  href="#product-preview"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-[#111111]"
                >
                  Product
                </a>
                <a
                  href="#how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-[#111111]"
                >
                  How It Works
                </a>
                <a
                  href="#features"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-[#111111]"
                >
                  Features
                </a>
                <a
                  href="#about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-[#111111]"
                >
                  About
                </a>
                <div className="pt-3 border-t border-[#E7E7E5] flex flex-col gap-2">
                  <Link
                    to="/demo"
                    className="w-full text-center py-2.5 rounded-xl border border-[#E7E7E5] text-[#111111]"
                  >
                    Try Interactive Demo
                  </Link>
                  {user ? (
                    <Link
                      to="/dashboard"
                      className="w-full text-center py-2.5 rounded-xl bg-[#111111] text-white"
                    >
                      Open Dashboard
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="w-full text-center py-2.5 rounded-xl bg-[#F6F6F4] text-[#111111]"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/signup"
                        className="w-full text-center py-2.5 rounded-xl bg-[#7357FF] text-white"
                      >
                        Get Started
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28 border-b border-[#E7E7E5]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F6F6F4] border border-[#E7E7E5] text-xs font-medium text-[#525252] mb-6">
              <span className="w-2 h-2 rounded-full bg-[#7357FF]" />
              <span>AI-Powered Requirement Clarification Platform</span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-[68px] font-extrabold tracking-[-0.035em] leading-[1.02] text-[#111111]">
              Understand the Brief.
              <br />
              <span className="text-[#7357FF]">Before</span> You Build.
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-[#737373] max-w-xl leading-relaxed">
              Turn unclear client requests into structured, validated and
              development-ready project specifications with AI.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                to={user ? '/new-brief' : '/signup'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#7357FF] hover:bg-[#5f43eb] text-white font-medium text-sm sm:text-base transition-all shadow-sm"
              >
                Start Clarifying
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#F6F6F4] hover:bg-[#E7E7E5] text-[#111111] font-medium text-sm sm:text-base transition-colors"
              >
                Explore How It Works
              </a>
              <Link
                to="/demo"
                className="inline-flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium text-[#525252] hover:text-[#7357FF] transition-colors"
              >
                View Sample Project →
              </Link>
            </div>

            <p className="mt-6 text-xs font-mono-meta text-[#737373] tracking-wide">
              EVIDENCE-BACKED EXTRACTION · AMBIGUITY DETECTION · ZERO SILENT ASSUMPTIONS
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <Hero3DPrism />
          </motion.div>
        </div>
      </section>

      {/* Trust & Problem Section */}
      <section className="py-20 sm:py-28 bg-[#F6F6F4] border-b border-[#E7E7E5]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono-meta text-xs uppercase tracking-widest text-[#737373] mb-3">
                The Real Bottleneck
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111111] leading-[1.08]">
                Great software starts with clear requirements.
              </h2>
            </div>
            <p className="lg:col-span-5 text-base text-[#525252] leading-relaxed">
              Freelancers and small engineering teams rarely receive formal
              PRDs. They receive WhatsApp texts, short emails, and rushed
              calls—forcing developers to guess what the client meant.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E7E7E5] rounded-3xl p-7">
              <span className="font-mono-meta text-xs text-[#7357FF] font-semibold">
                PROBLEM 01
              </span>
              <h3 className="font-display text-xl font-bold mt-3 text-[#111111]">
                Vague client requests.
              </h3>
              <p className="text-sm text-[#737373] mt-3 leading-relaxed">
                Phrases like “modern design”, “simple flow”, and “fast loading”
                mean completely different things to clients and engineers.
              </p>
            </div>

            <div className="bg-white border border-[#E7E7E5] rounded-3xl p-7">
              <span className="font-mono-meta text-xs text-[#E7A23B] font-semibold">
                PROBLEM 02
              </span>
              <h3 className="font-display text-xl font-bold mt-3 text-[#111111]">
                Missing project decisions.
              </h3>
              <p className="text-sm text-[#737373] mt-3 leading-relaxed">
                Payment gateways, login rules, admin permissions, hosting
                ownership, and exact deadlines are frequently left unsaid.
              </p>
            </div>

            <div className="bg-white border border-[#E7E7E5] rounded-3xl p-7">
              <span className="font-mono-meta text-xs text-[#D95757] font-semibold">
                PROBLEM 03
              </span>
              <h3 className="font-display text-xl font-bold mt-3 text-[#111111]">
                Expensive misunderstandings.
              </h3>
              <p className="text-sm text-[#737373] mt-3 leading-relaxed">
                Coding on unverified assumptions triggers scope disputes,
                unpaid revisions, delayed launches, and client friction.
              </p>
            </div>
          </div>

          <div className="mt-8 bg-white border border-[#E7E7E5] rounded-3xl p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h4 className="font-display text-lg font-bold text-[#111111]">
                How BriefReady resolves this before line one of code
              </h4>
              <p className="text-sm text-[#737373] mt-1.5 leading-relaxed">
                BriefReady acts as a structured requirements analyst between
                your client and your codebase—pinning every confirmed claim to a
                verified quote, separating AI suggestions from confirmed scope,
                and running an iterative clarification loop until nothing critical
                is left to guesswork.
              </p>
            </div>
            <Link
              to="/demo"
              className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#111111] text-white text-sm font-medium hover:bg-[#2a2a2a] transition-colors"
            >
              Inspect Sample Workflow
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 sm:py-28 border-b border-[#E7E7E5]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono-meta text-xs uppercase tracking-widest text-[#7357FF] mb-3">
              Clarification Architecture
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111111]">
              Six disciplined stages from raw message to build-ready spec.
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {HOW_IT_WORKS_STAGES.map((stage, i) => (
              <motion.div
                key={stage.num}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="relative bg-white border border-[#E7E7E5] rounded-3xl p-7 hover:border-[#111111]/30 transition-colors"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono-meta text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#F6F6F4] text-[#111111]">
                    {stage.num}
                  </span>
                  <div className="h-px flex-1 mx-4 bg-[#E7E7E5]" />
                  <span className="w-2 h-2 rounded-full bg-[#7357FF]" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#111111]">
                  {stage.title}
                </h3>
                <p className="text-sm text-[#737373] mt-2.5 leading-relaxed">
                  {stage.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Anubi-Inspired Creative Feature Showcase Gallery */}
      <section id="features" className="py-20 sm:py-28 bg-[#F6F6F4] border-b border-[#E7E7E5]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="font-mono-meta text-xs uppercase tracking-widest text-[#737373] mb-3">
                Core Capabilities
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111111]">
                Built like an engineer.
                <br />
                Verified like an auditor.
              </h2>
            </div>
            <p className="text-sm text-[#525252] max-w-sm">
              Five specialized requirements engineering modules working together—not
              a generic chat box.
            </p>
          </div>

          {/* Varied asymmetric gallery layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Card 1 - Wide */}
            <motion.div
              whileHover={{ y: -3 }}
              className="lg:col-span-7 bg-white border border-[#E7E7E5] rounded-3xl p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-meta text-xs text-[#238B64] font-semibold">
                    01 · EVIDENCE-BASED EXTRACTION
                  </span>
                  <Quote className="w-5 h-5 text-[#238B64]" />
                </div>
                <h3 className="font-display text-2xl font-bold mt-4">
                  Every confirmed requirement is pinned to verbatim client evidence.
                </h3>
                <p className="text-sm text-[#737373] mt-2.5 leading-relaxed max-w-xl">
                  Our deterministic validator cross-checks every AI-quoted snippet
                  against the exact original client text. Unverified quotes are
                  automatically downgraded so hallucinations never slip into scope.
                </p>
              </div>
              <div className="mt-6 p-4 rounded-2xl bg-[#F6F6F4] border border-[#E7E7E5] font-mono-meta text-xs space-y-2">
                <div className="flex items-center justify-between text-[#238B64]">
                  <span>REQ-002 · Shopping Cart</span>
                  <span>VERIFIED [101–141]</span>
                </div>
                <p className="text-[#111111] font-sans">
                  Evidence: “add items to their cart and place orders”
                </p>
              </div>
            </motion.div>

            {/* Card 2 */}
            <motion.div
              whileHover={{ y: -3 }}
              className="lg:col-span-5 bg-[#111111] text-white rounded-3xl p-8 flex flex-col justify-between"
            >
              <div>
                <span className="font-mono-meta text-xs text-[#F2A6D7] font-semibold">
                  02 · AMBIGUITY DETECTION
                </span>
                <h3 className="font-display text-2xl font-bold mt-4">
                  Spots slippery words before estimates go wrong.
                </h3>
                <p className="text-sm text-white/70 mt-2.5 leading-relaxed">
                  Flags subjective terms like “modern”, “fast”, “secure”, or “ASAP”,
                  explains what engineering decisions are missing, and lists possible
                  interpretations without approving any.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {['modern', 'fast', 'simple', 'ASAP', 'attractive'].map((word) => (
                  <span
                    key={word}
                    className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-mono-meta text-[#F2A6D7]"
                  >
                    “{word}”
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Card 3 */}
            <motion.div
              whileHover={{ y: -3 }}
              className="lg:col-span-4 bg-white border border-[#E7E7E5] rounded-3xl p-8 flex flex-col justify-between"
            >
              <div>
                <span className="font-mono-meta text-xs text-[#7357FF] font-semibold">
                  03 · PRIORITISED QUESTIONS
                </span>
                <h3 className="font-display text-xl font-bold mt-4">
                  Ask Critical questions first, cosmetic ones last.
                </h3>
                <p className="text-sm text-[#737373] mt-2 leading-relaxed">
                  Questions are ranked by impact on core architecture, cost,
                  security, and delivery—ready to copy and send via WhatsApp or
                  email.
                </p>
              </div>
              <div className="mt-6 space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[#D95757]/10 text-[#D95757] font-medium">
                  CRITICAL · Which payment provider?
                </div>
                <div className="p-2.5 rounded-xl bg-[#E7A23B]/12 text-[#B87714] font-medium">
                  HIGH · Guest checkout or login?
                </div>
              </div>
            </motion.div>

            {/* Card 4 */}
            <motion.div
              whileHover={{ y: -3 }}
              className="lg:col-span-4 bg-white border border-[#E7E7E5] rounded-3xl p-8 flex flex-col justify-between"
            >
              <div>
                <span className="font-mono-meta text-xs text-[#B87714] font-semibold">
                  04 · ANSWER VALIDATION
                </span>
                <h3 className="font-display text-xl font-bold mt-4">
                  Catches vague replies & scope contradictions.
                </h3>
                <p className="text-sm text-[#737373] mt-2 leading-relaxed">
                  If a client replies “any popular gateway” or contradicts an earlier
                  promise, BriefReady triggers a targeted follow-up or conflict alert.
                </p>
              </div>
              <div className="mt-6 p-3 rounded-xl bg-[#F6F6F4] border border-[#E7E7E5] text-xs text-[#111111] flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-[#D95757] shrink-0" />
                <span>Conflict detected: Guest checkout vs. mandatory login</span>
              </div>
            </motion.div>

            {/* Card 5 */}
            <motion.div
              whileHover={{ y: -3 }}
              className="lg:col-span-4 bg-[#A6E7D5]/35 border border-[#238B64]/20 rounded-3xl p-8 flex flex-col justify-between"
            >
              <div>
                <span className="font-mono-meta text-xs text-[#238B64] font-semibold">
                  05 · SPECIFICATION EXPORT
                </span>
                <h3 className="font-display text-xl font-bold mt-4">
                  Editable spec, traceability & PDF checklist.
                </h3>
                <p className="text-sm text-[#111111]/75 mt-2 leading-relaxed">
                  Generates a structured specification keeping confirmed deliverables
                  separate from unresolved “To be confirmed” decisions.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-2 text-xs font-medium text-[#111111]">
                <FileCheck2 className="w-4 h-4 text-[#238B64]" />
                <span>PDF Export · Markdown Copy · Share Link</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Interactive Product Preview */}
      <section id="product-preview" className="py-20 sm:py-28 border-b border-[#E7E7E5]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="font-mono-meta text-xs uppercase tracking-widest text-[#7357FF] mb-3">
              Interactive Preview
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111111]">
              See how BriefReady dissects a single sentence.
            </h2>
          </div>

          <div className="bg-[#F6F6F4] border border-[#E7E7E5] rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Original Request & Interactive Tabs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white border border-[#E7E7E5] rounded-2xl p-6">
                <p className="font-mono-meta text-[11px] uppercase tracking-wider text-[#737373] mb-2">
                  Sample Client Message
                </p>
                <p className="text-lg font-medium text-[#111111] leading-relaxed">
                  “I need a{' '}
                  <button
                    onClick={() => setPreviewTab('unclear')}
                    className={`px-1.5 py-0.5 rounded transition-colors ${
                      previewTab === 'unclear'
                        ? 'bg-[#E7A23B]/35 ring-2 ring-[#E7A23B]'
                        : 'bg-[#E7A23B]/20'
                    }`}
                  >
                    modern
                  </button>{' '}
                  <button
                    onClick={() => setPreviewTab('confirmed')}
                    className={`px-1.5 py-0.5 rounded transition-colors ${
                      previewTab === 'confirmed'
                        ? 'bg-[#A6E7D5] ring-2 ring-[#238B64]'
                        : 'bg-[#A6E7D5]/60'
                    }`}
                  >
                    shopping website with product listings
                  </button>{' '}
                  and{' '}
                  <button
                    onClick={() => setPreviewTab('unclear')}
                    className={`px-1.5 py-0.5 rounded transition-colors ${
                      previewTab === 'unclear'
                        ? 'bg-[#E7A23B]/35 ring-2 ring-[#E7A23B]'
                        : 'bg-[#E7A23B]/20'
                    }`}
                  >
                    secure payments
                  </button>
                  .”
                </p>
                <p className="text-xs text-[#737373] mt-3">
                  Click highlighted phrases or switch tabs below to inspect classification:
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'confirmed', label: 'Confirmed (2)', color: 'text-[#238B64]' },
                  { id: 'unclear', label: 'Unclear (2)', color: 'text-[#B87714]' },
                  { id: 'missing', label: 'Missing (3)', color: 'text-[#D95757]' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setPreviewTab(t.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                      previewTab === t.id
                        ? 'bg-white border-[#111111] shadow-xs text-[#111111]'
                        : 'bg-transparent border-[#E7E7E5] text-[#737373] hover:bg-white/60'
                    }`}
                  >
                    <span className={t.color}>●</span> {t.label}
                  </button>
                ))}
              </div>

              <div className="bg-white border border-[#E7E7E5] rounded-2xl p-6 space-y-3">
                {previewTab === 'confirmed' && (
                  <>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#238B64] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm">Shopping Website</p>
                        <p className="text-xs text-[#737373]">
                          Verified Evidence: “shopping website”
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 pt-3 border-t border-[#E7E7E5]">
                      <CheckCircle2 className="w-5 h-5 text-[#238B64] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm">Product Listings</p>
                        <p className="text-xs text-[#737373]">
                          Verified Evidence: “product listings”
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {previewTab === 'unclear' && (
                  <>
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-[#B87714] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm">Modern Design</p>
                        <p className="text-xs text-[#737373]">
                          Evidence: “modern” — Lacks colours, typography, and reference sites.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 pt-3 border-t border-[#E7E7E5]">
                      <AlertTriangle className="w-5 h-5 text-[#B87714] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm">Secure Payments (Unspecified Method)</p>
                        <p className="text-xs text-[#737373]">
                          Evidence: “secure payments” — Mentions security but omits provider & compliance needs.
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {previewTab === 'missing' && (
                  <div className="space-y-3">
                    {[
                      'Payment provider (Stripe, Razorpay, PayPal, etc.)',
                      'User login / guest checkout policy',
                      'Delivery tracking & shipping workflow',
                    ].map((item) => (
                      <div key={item} className="flex items-start gap-3">
                        <HelpCircle className="w-5 h-5 text-[#D95757] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-sm">{item}</p>
                          <p className="text-xs text-[#737373]">
                            No supporting statement found in original request.
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Interactive Clarification Simulation */}
            <div className="lg:col-span-5 bg-white border border-[#E7E7E5] rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[#7357FF] font-semibold">
                    Clarification Loop Preview
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#D95757]/10 text-[#D95757] font-mono-meta text-[10px] font-semibold">
                    CRITICAL
                  </span>
                </div>
                <p className="font-display font-bold text-base text-[#111111]">
                  “Which payment gateway and currencies should the checkout support?”
                </p>
                <p className="text-xs text-[#737373] mt-2">
                  Test how BriefReady evaluates two sample client answers:
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPreviewAnswer('any')}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      previewAnswer === 'any'
                        ? 'border-[#7357FF] bg-[#7357FF]/5 text-[#111111]'
                        : 'border-[#E7E7E5] text-[#737373]'
                    }`}
                  >
                    <span className="font-semibold block">Vague Reply:</span>
                    “Any popular payment gateway.”
                  </button>
                  <button
                    onClick={() => setPreviewAnswer('stripe')}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      previewAnswer === 'stripe'
                        ? 'border-[#238B64] bg-[#238B64]/5 text-[#111111]'
                        : 'border-[#E7E7E5] text-[#737373]'
                    }`}
                  >
                    <span className="font-semibold block">Specific Reply:</span>
                    “Stripe for USD cards and Apple Pay.”
                  </button>
                </div>

                <div className="mt-5 p-4 rounded-xl bg-[#F6F6F4] border border-[#E7E7E5]">
                  {previewAnswer === 'any' ? (
                    <div className="space-y-2">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#E7A23B]/20 text-[#B87714] text-[11px] font-semibold">
                        AI Analysis: Unclear · Follow-up Generated
                      </span>
                      <p className="text-xs text-[#525252] leading-relaxed">
                        The client has not selected a concrete provider. Cannot
                        confirm checkout integration yet.
                      </p>
                      <p className="text-xs font-medium text-[#111111] pt-1 border-t border-[#E7E7E5]">
                        Follow-up: “Would you prefer Razorpay, Stripe, or PayPal?”
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#238B64]/15 text-[#238B64] text-[11px] font-semibold">
                        AI Analysis: Complete · Confirmed
                      </span>
                      <p className="text-xs text-[#525252] leading-relaxed">
                        Specific gateway (Stripe), currency (USD), and payment
                        methods (Cards, Apple Pay) are confirmed and ready for the
                        specification.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E7E7E5] flex items-center justify-between">
                <span className="text-[11px] text-[#737373]">
                  Illustrative UI preview
                </span>
                <Link
                  to="/demo"
                  className="text-xs font-semibold text-[#7357FF] hover:underline inline-flex items-center gap-1"
                >
                  Open Full 13-Step Demo
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Responsible AI Section */}
      <section className="py-20 sm:py-28 bg-[#111111] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-mono-meta text-[#A6E7D5] mb-5">
                <ShieldCheck className="w-4 h-4" />
                <span>RESPONSIBLE AI PRINCIPLE</span>
              </div>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.06]">
                AI should clarify.
                <br />
                Not assume.
              </h2>
              <p className="mt-5 text-white/70 text-base leading-relaxed">
                Generic AI tools hallucinate entire feature lists and present
                guesses as client scope. BriefReady enforces strict provenance
                boundaries at every layer.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10">
                <p className="font-mono-meta text-xs text-[#A6E7D5]">
                  01 · ORIGINAL CLIENT STATEMENTS
                </p>
                <p className="text-sm text-white/80 mt-2 leading-relaxed">
                  Preserved verbatim in MongoDB. Every confirmed requirement must
                  match an actual substring or verified client reply.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10">
                <p className="font-mono-meta text-xs text-[#F2A6D7]">
                  02 · AI INTERPRETATIONS
                </p>
                <p className="text-sm text-white/80 mt-2 leading-relaxed">
                  Elaborated descriptions remain clearly separated from raw
                  quotes and editable by the developer at any point.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10">
                <p className="font-mono-meta text-xs text-[#7357FF]">
                  03 · AI SUGGESTIONS
                </p>
                <p className="text-sm text-white/80 mt-2 leading-relaxed">
                  Helpful ideas (like promo codes or filters) sit in a separate
                  suggestion queue and require manual approval.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10">
                <p className="font-mono-meta text-xs text-[#E7A23B]">
                  04 · CLIENT-CONFIRMED DECISIONS
                </p>
                <p className="text-sm text-white/80 mt-2 leading-relaxed">
                  Unresolved gaps stay visibly labelled “To be confirmed” in the
                  final specification—never silently approved.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About & Research Validation Section (Part 20) */}
      <section id="about" className="py-20 sm:py-28 bg-[#F6F6F4] border-b border-[#E7E7E5]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono-meta uppercase tracking-widest text-[#737373] mb-3">
                <BookOpen className="w-4 h-4 text-[#7357FF]" />
                <span>Research & Problem Validation</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
                Grounded in requirements engineering literature.
              </h2>
            </div>
            <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-white border border-[#E7E7E5] text-xs text-[#737373]">
              Published Background Research · Primary Field Study Pending
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {RESEARCH_REFERENCES.map((ref) => (
              <div
                key={ref.id}
                className="bg-white border border-[#E7E7E5] rounded-2xl p-6"
              >
                <div className="flex items-center justify-between text-xs font-mono-meta text-[#737373]">
                  <span>REF {ref.id}</span>
                  <span className="text-[#7357FF] font-semibold">
                    {ref.citation}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-[#111111] mt-2">
                  {ref.title}
                </h3>
                <p className="text-sm text-[#737373] mt-2 leading-relaxed">
                  {ref.focus}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 bg-white border border-dashed border-[#D0D0CC] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono-meta uppercase tracking-wider text-[#737373]">
                Primary Team User Research Log
              </p>
              <p className="text-sm text-[#525252] mt-1">
                No fabricated survey numbers or interviews are displayed. Field
                surveys and freelancer interview observations will be logged here
                once primary validation is conducted.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono-meta text-[#737373] shrink-0">
              <span>Surveys: 0 recorded</span>
              <span>Interviews: 0 recorded</span>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 sm:py-32 text-center px-5">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-[#111111] leading-[1.06]">
            Build the right product from the right brief.
          </h2>
          <p className="mt-5 text-lg text-[#737373]">
            Replace guesswork with evidence-backed specifications before you write
            a single line of code.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={user ? '/new-brief' : '/signup'}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-[#7357FF] hover:bg-[#5f43eb] text-white font-medium text-base transition-colors shadow-sm"
            >
              Create Your First Brief
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/demo"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-[#F6F6F4] hover:bg-[#E7E7E5] text-[#111111] font-medium text-base transition-colors"
            >
              Explore Demo Flow
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E7E7E5] bg-[#F6F6F4] py-12 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <Logo size="sm" showTagline />
            <p className="text-xs text-[#737373] mt-3 max-w-sm">
              From Unclear Requests to Clear Deliverables. Built for freelancers
              and software teams.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-[#525252]">
            <a href="#product-preview" className="hover:text-[#111111]">
              Product
            </a>
            <a href="#features" className="hover:text-[#111111]">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#111111]">
              How It Works
            </a>
            <Link to="/demo" className="hover:text-[#111111]">
              Demo
            </Link>
            <a href="#about" className="hover:text-[#111111]">
              Privacy & Research
            </a>
            <a href="mailto:hello@briefready.app" className="hover:text-[#111111]">
              Contact
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-[#E7E7E5] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#737373]">
          <span>© {new Date().getFullYear()} BriefReady. All rights reserved.</span>
          <span>Clarity before development.</span>
        </div>
      </footer>
    </div>
  );
}
