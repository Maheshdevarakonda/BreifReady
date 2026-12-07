import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import { CheckCircle2, AlertTriangle, HelpCircle, Sparkles } from 'lucide-react';

/**
 * Original 3D-inspired interactive spatial brief composition.
 * Uses layered perspective planes, soft studio shadows, and pointer parallax.
 */
export function Hero3DPrism() {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const layerOffsetX = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const layerOffsetY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  const handlePointerMove = (e) => {
    if (shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full max-w-[540px] mx-auto aspect-[1/0.96] flex items-center justify-center select-none"
      style={{ perspective: 1200 }}
    >
      {/* Subtle studio ambient backdrop */}
      <div
        className="absolute inset-8 rounded-[40px] bg-[#F6F6F4] border border-[#E7E7E5]"
        aria-hidden="true"
      />

      {/* Floating geometric accent sphere / pill */}
      <motion.div
        animate={
          shouldReduceMotion
            ? {}
            : { y: [0, -10, 0], rotate: [0, 3, 0] }
        }
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-5 right-6 w-24 h-24 rounded-full bg-[#A6E7D5]/60 blur-[1px] border border-[#238B64]/15 shadow-inner"
        aria-hidden="true"
      />
      <motion.div
        animate={
          shouldReduceMotion
            ? {}
            : { y: [0, 8, 0], rotate: [0, -4, 0] }
        }
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-8 left-4 w-20 h-20 rounded-2xl rotate-12 bg-[#F2A6D7]/45 border border-[#111111]/10"
        aria-hidden="true"
      />

      {/* Main 3D tilted composition */}
      <motion.div
        style={
          shouldReduceMotion
            ? {}
            : { rotateX, rotateY, transformStyle: 'preserve-3d' }
        }
        className="relative w-[88%] bg-white border border-[#111111]/12 rounded-3xl p-6 shadow-[0_32px_70px_-20px_rgba(17,17,17,0.16)]"
      >
        {/* Top bar of the brief artifact */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E7E7E5]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#111111]" />
            <span className="font-mono-meta text-[11px] uppercase tracking-widest text-[#737373]">
              SPEC_PIPELINE // LIVE TRACE
            </span>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#7357FF]/10 text-[#7357FF] text-[11px] font-medium">
            <Sparkles className="w-3 h-3" />
            Evidence Checked
          </span>
        </div>

        {/* Raw request strip */}
        <div className="mt-4 p-3.5 rounded-2xl bg-[#F6F6F4] border border-[#E7E7E5]">
          <p className="font-mono-meta text-[10px] uppercase tracking-wider text-[#737373] mb-1">
            Original Client Message
          </p>
          <p className="text-xs sm:text-sm text-[#111111] leading-relaxed">
            “Need a{' '}
            <span className="bg-[#F2A6D7]/45 px-1 rounded font-medium">
              modern
            </span>{' '}
            clothing store with{' '}
            <span className="bg-[#A6E7D5]/60 px-1 rounded font-medium">
              cart & admin panel
            </span>
            , ready{' '}
            <span className="bg-[#E7A23B]/25 px-1 rounded font-medium">
              ASAP
            </span>
            .”
          </p>
        </div>

        {/* Connected modular nodes */}
        <div className="mt-4 grid grid-cols-1 gap-2.5">
          <div className="flex items-center justify-between p-3 rounded-xl border border-[#238B64]/25 bg-[#238B64]/[0.04]">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#238B64] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#111111]">
                  REQ-001 · Cart & Admin Panel
                </p>
                <p className="text-[11px] text-[#737373]">
                  Quote verified · Confirmed scope
                </p>
              </div>
            </div>
            <span className="font-mono-meta text-[10px] text-[#238B64] font-semibold">
              100%
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl border border-[#E7A23B]/35 bg-[#E7A23B]/[0.05]">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#B87714] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#111111]">
                  AMB-001 · “modern” & “ASAP”
                </p>
                <p className="text-[11px] text-[#737373]">
                  Needs style references & target date
                </p>
              </div>
            </div>
            <span className="font-mono-meta text-[10px] text-[#B87714] font-semibold">
              UNCLEAR
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl border border-[#D95757]/25 bg-[#D95757]/[0.04]">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-4 h-4 text-[#D95757] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#111111]">
                  REQ-004 · Payment Gateway
                </p>
                <p className="text-[11px] text-[#737373]">
                  No supporting evidence found
                </p>
              </div>
            </div>
            <span className="font-mono-meta text-[10px] text-[#D95757] font-semibold">
              MISSING
            </span>
          </div>
        </div>

        {/* Floating 3D foreground badge */}
        <motion.div
          style={
            shouldReduceMotion
              ? {}
              : { x: layerOffsetX, y: layerOffsetY, translateZ: 40 }
          }
          className="mt-4 flex items-center justify-between bg-[#111111] text-white rounded-2xl px-4 py-3 shadow-xl"
        >
          <div>
            <p className="font-mono-meta text-[10px] uppercase tracking-wider text-white/60">
              AI Clarification Core
            </p>
            <p className="text-xs font-medium mt-0.5">
              “Which payment provider: Stripe or Razorpay?”
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#7357FF] text-[11px] font-semibold shrink-0">
            Q-001 · Critical
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
}
