import { motion } from 'framer-motion';
import type { WheelServiceId } from '../data/wheelServices';

interface ServiceShowcaseVisualProps {
  id: WheelServiceId;
  compact?: boolean;
}

/**
 * Twelve bespoke, futuristic, animated visual interfaces—one per wheel service.
 * Supports both full-screen service experience mode and compact wheel hover HUD mode.
 */
export function ServiceShowcaseVisual({
  id,
  compact = false,
}: ServiceShowcaseVisualProps) {
  const heightClass = compact ? 'h-32' : 'h-[320px] sm:h-[400px]';

  const frameClass = `relative ${heightClass} w-full overflow-hidden rounded-2xl border border-white/12 bg-[#04070E] flex items-center justify-center`;

  switch (id) {
    case 'website-development':
      return (
        <div className={frameClass} style={{ perspective: '1000px' }}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 60% 50% at 50% 45%, rgba(56,189,248,0.16) 0%, transparent 72%)',
            }}
          />
          <motion.div
            animate={{ rotateY: compact ? -6 : [-10, 8, -10], rotateX: compact ? 4 : [6, -2, 6] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformStyle: 'preserve-3d' }}
            className={`relative ${compact ? 'w-[78%] h-[78%]' : 'w-[78%] max-w-[500px] h-[72%]'} rounded-xl border border-[#38BDF8]/40 bg-[#080E1B]/95 shadow-[0_24px_70px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden`}
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#050A14] px-3 py-2">
              <div className="flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#38BDF8]/80" />
                <span className="h-2 w-2 rounded-full bg-[#CBD5E1]/60" />
                <span className="h-2 w-2 rounded-full bg-[#A855F7]/80" />
              </div>
              <div className="h-2.5 w-32 rounded bg-white/8" />
              <div className="h-2 w-6 rounded bg-[#38BDF8]/40" />
            </div>
            <div className="flex-1 p-4 sm:p-6 grid grid-cols-12 gap-3 sm:gap-4">
              <div className="col-span-7 flex flex-col justify-center gap-2.5">
                <div className="h-2 w-16 rounded bg-[#38BDF8]/70" />
                <div className="h-3.5 sm:h-5 w-full rounded bg-gradient-to-r from-[#F8FAFC] to-[#94A3B8]" />
                <div className="h-3 sm:h-4 w-4/5 rounded bg-white/25" />
                <div className="mt-2 flex gap-2">
                  <div className="h-5 sm:h-7 w-20 rounded-md bg-gradient-to-r from-[#2563EB] to-[#7C3AED]" />
                  <div className="h-5 sm:h-7 w-16 rounded-md border border-white/20" />
                </div>
              </div>
              <div className="col-span-5 grid grid-rows-2 gap-2.5">
                <motion.div
                  animate={{ opacity: [0.65, 1, 0.65] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="rounded-lg border border-[#38BDF8]/30 bg-gradient-to-br from-[#2563EB]/25 to-[#7C3AED]/15"
                />
                <div className="rounded-lg border border-white/10 bg-white/5" />
              </div>
            </div>
          </motion.div>

          {!compact && (
            <motion.div
              animate={{ y: [-8, 8, -8] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex absolute right-8 bottom-8 w-44 rounded-xl border border-[#A855F7]/40 bg-[#080C18]/96 p-3.5 flex-col gap-2 shadow-2xl"
            >
              <div className="flex items-center justify-between text-[9px] font-mono text-[#A855F7]">
                <span>RESPONSIVE VIEW</span>
                <span>100%</span>
              </div>
              <div className="h-1.5 w-full rounded bg-white/10 overflow-hidden">
                <motion.div
                  animate={{ x: ['-40%', '0%', '-20%'] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="h-full w-full bg-gradient-to-r from-[#38BDF8] to-[#A855F7]"
                />
              </div>
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <div className="h-6 rounded bg-white/8 border border-white/10" />
                <div className="h-6 rounded bg-[#38BDF8]/20 border border-[#38BDF8]/30" />
                <div className="h-6 rounded bg-white/8 border border-white/10" />
              </div>
            </motion.div>
          )}
        </div>
      );

    case 'mobile-app-development':
      return (
        <div className={frameClass} style={{ perspective: '1100px' }}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 55% 55% at 50% 50%, rgba(168,85,247,0.18) 0%, transparent 72%)',
            }}
          />
          <div className="relative flex items-center justify-center gap-4 sm:gap-8">
            <motion.div
              animate={{ y: compact ? [-2, 2, -2] : [-10, 10, -10], rotateY: 16 }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className={`${compact ? 'w-16 h-24 rounded-xl p-1.5' : 'w-40 sm:w-44 h-[260px] sm:h-[300px] rounded-[28px] p-2.5'} border-2 border-[#CBD5E1]/35 bg-[#080D1A] shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col gap-2`}
            >
              <div className="mx-auto h-1 w-10 rounded-full bg-white/25" />
              <div className="flex-1 rounded-2xl bg-gradient-to-b from-[#111D38] to-[#060911] p-2.5 flex flex-col gap-2 overflow-hidden">
                <div className="h-2 w-1/2 rounded bg-[#38BDF8]/80" />
                <div className="h-12 sm:h-20 rounded-xl bg-gradient-to-br from-[#2563EB]/40 to-[#7C3AED]/30 border border-[#38BDF8]/30" />
                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded bg-white/15" />
                  <div className="h-2 w-3/4 rounded bg-white/10" />
                </div>
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                  className="mt-auto h-5 sm:h-7 rounded-lg bg-[#38BDF8]/25 border border-[#38BDF8]/40"
                />
              </div>
            </motion.div>

            {!compact && (
              <motion.div
                animate={{ y: [10, -10, 10], rotateY: -18 }}
                transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-36 sm:w-40 h-[230px] sm:h-[268px] rounded-[26px] border-2 border-[#A855F7]/40 bg-[#090B18] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col gap-2"
              >
                <div className="mx-auto h-1 w-9 rounded-full bg-white/20" />
                <div className="flex-1 rounded-2xl bg-[#060912] p-2.5 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <div className="h-5 w-5 rounded-full bg-[#A855F7]/30 border border-[#A855F7]/50" />
                    <div className="h-1.5 w-10 rounded bg-white/20" />
                  </div>
                  {[0, 1, 2].map((row) => (
                    <motion.div
                      key={row}
                      animate={{ x: [0, 3, 0] }}
                      transition={{ duration: 3, delay: row * 0.4, repeat: Infinity }}
                      className="rounded-lg border border-white/10 bg-white/5 p-2 space-y-1"
                    >
                      <div className="h-1.5 w-2/3 rounded bg-white/40" />
                      <div className="h-1 w-1/2 rounded bg-[#38BDF8]/50" />
                    </motion.div>
                  ))}
                  <div className="mt-auto grid grid-cols-4 gap-1.5">
                    {[0, 1, 2, 3].map((dot) => (
                      <div
                        key={dot}
                        className={`h-2 rounded ${dot === 1 ? 'bg-[#A855F7]' : 'bg-white/15'}`}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      );

    case 'telegram-bot-development':
      return (
        <div className={frameClass}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(56,189,248,0.16) 0%, transparent 70%)',
            }}
          />
          <div className={`relative z-10 w-full ${compact ? 'max-w-[220px] px-3 gap-1.5' : 'max-w-lg px-6 gap-3.5'} flex flex-col`}>
            <motion.div
              initial={{ opacity: 0.7, x: -6 }}
              animate={{ opacity: [0.8, 1, 0.8], x: 0 }}
              transition={{ duration: 3, repeat: Infinity }}
              className={`self-start rounded-xl rounded-bl-sm border border-[#38BDF8]/40 bg-[#0D1A30] ${compact ? 'px-2.5 py-1 text-[10px]' : 'px-4 py-2.5 text-sm'} font-mono text-[#38BDF8]`}
            >
              /status pipeline
            </motion.div>

            <motion.div
              animate={{ opacity: [0.75, 1, 0.75] }}
              transition={{ duration: 2.8, delay: 0.35, repeat: Infinity }}
              className={`self-end rounded-xl rounded-br-sm border border-[#A855F7]/40 bg-gradient-to-r from-[#2563EB]/25 to-[#7C3AED]/30 ${compact ? 'px-2.5 py-1 text-[10px]' : 'px-5 py-3 text-xs sm:text-sm'} text-[#F1F5F9] space-y-1.5`}
            >
              <p className="font-medium">Bot Response · Webhook Synced</p>
              {!compact && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {['[ Alerts ]', '[ Reports ]', '[ Sync API ]'].map((btn) => (
                    <span
                      key={btn}
                      className="rounded border border-white/20 bg-black/35 px-2.5 py-1 font-mono text-[10px] text-[#CBD5E1]"
                    >
                      {btn}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>

            {!compact && (
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                {['/start', '/notify', '/export'].map((cmd, idx) => (
                  <motion.div
                    key={cmd}
                    animate={{ borderColor: ['rgba(255,255,255,0.1)', 'rgba(56,189,248,0.55)', 'rgba(255,255,255,0.1)'] }}
                    transition={{ duration: 3, delay: idx * 0.6, repeat: Infinity }}
                    className="rounded-lg border bg-[#060C18] px-3 py-2 text-center font-mono text-xs text-[#CBD5E1]"
                  >
                    {cmd}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      );

    case 'whatsapp-bot-automation':
      return (
        <div className={frameClass}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(56,189,248,0.14) 0%, rgba(16,185,129,0.08) 55%, transparent 78%)',
            }}
          />
          <div className={`relative z-10 w-full ${compact ? 'max-w-[230px] px-3 gap-1.5' : 'max-w-lg px-6 gap-3.5'} flex flex-col`}>
            <div className="self-start rounded-xl rounded-bl-sm border border-white/15 bg-[#0D1524] px-3.5 py-2 text-[11px] sm:text-sm text-[#E2E8F0]">
              {compact ? 'Hi, need details' : 'Hello, I want details about your service.'}
            </div>
            <div className="flex items-center gap-2 pl-3">
              <motion.span
                animate={{ scaleX: [0.3, 1, 0.3] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="h-[1.5px] w-14 origin-left bg-gradient-to-r from-[#38BDF8] to-emerald-400"
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#64748B]">
                Business API Route
              </span>
            </div>
            <motion.div
              animate={{ opacity: [0.85, 1, 0.85] }}
              transition={{ duration: 2.6, repeat: Infinity }}
              className="self-end rounded-xl rounded-br-sm border border-emerald-400/35 bg-emerald-950/45 px-4 py-2.5 text-[11px] sm:text-sm text-emerald-100"
            >
              {compact
                ? 'Auto-reply + CRM synced'
                : 'Instant reply sent · Lead routed to CRM & team alert.'}
            </motion.div>
            {!compact && (
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                {['Auto-Reply', 'Broadcast', 'Webhook Sync'].map((tag) => (
                  <div
                    key={tag}
                    className="rounded-lg border border-white/10 bg-[#070E18] px-3 py-2.5 text-center font-mono text-[11px] text-[#CBD5E1]"
                  >
                    {tag}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );

    case 'software-development':
      return (
        <div className={frameClass}>
          <svg viewBox="0 0 420 260" className="w-full h-full max-w-[520px]" aria-hidden="true">
            <defs>
              <linearGradient id="swStackGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
            {[0, 1, 2, 3].map((layer) => (
              <motion.g
                key={layer}
                animate={{ y: [0, -5 - layer, 0] }}
                transition={{ duration: 3.4 + layer * 0.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <polygon
                  points={`210,${36 + layer * 42} 330,${80 + layer * 42} 210,${124 + layer * 42} 90,${80 + layer * 42}`}
                  fill={layer === 1 ? 'rgba(37,99,235,0.22)' : layer === 2 ? 'rgba(124,58,237,0.16)' : 'rgba(10,16,30,0.9)'}
                  stroke={layer === 0 ? '#38BDF8' : layer === 1 ? 'url(#swStackGrad)' : '#64748B'}
                  strokeWidth="1.6"
                />
                {!compact && (
                  <text
                    x="210"
                    y={84 + layer * 42}
                    textAnchor="middle"
                    fill="#E2E8F0"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    letterSpacing="2"
                  >
                    {['CLIENT UI', 'API GATEWAY', 'CORE ENGINE', 'DATA LAYER'][layer]}
                  </text>
                )}
              </motion.g>
            ))}
          </svg>
        </div>
      );

    case 'artificial-intelligence':
      return (
        <div className={frameClass}>
          <svg viewBox="0 0 420 260" className="w-full h-full max-w-[520px]" aria-hidden="true">
            {[
              [80, 70], [80, 130], [80, 190],
              [175, 55], [175, 105], [175, 155], [175, 205],
              [270, 80], [270, 130], [270, 180],
              [350, 130],
            ].map(([x, y], i, arr) => (
              <g key={`${x}-${y}`}>
                {arr
                  .filter(([nx]) => nx > x && nx - x < 110)
                  .map(([nx, ny], j) => (
                    <motion.line
                      key={`${i}-${j}`}
                      x1={x}
                      y1={y}
                      x2={nx}
                      y2={ny}
                      stroke={j % 2 === 0 ? '#38BDF8' : '#A855F7'}
                      strokeOpacity="0.28"
                      strokeWidth="1.2"
                      animate={{ strokeOpacity: [0.16, 0.72, 0.16] }}
                      transition={{ duration: 2.6, delay: (i + j) * 0.18, repeat: Infinity }}
                    />
                  ))}
              </g>
            ))}
            {[
              [80, 70], [80, 130], [80, 190],
              [175, 55], [175, 105], [175, 155], [175, 205],
              [270, 80], [270, 130], [270, 180],
              [350, 130],
            ].map(([x, y], i) => (
              <motion.circle
                key={`n-${i}`}
                cx={x}
                cy={y}
                r={x === 350 ? 11 : 7}
                fill={x === 350 ? 'rgba(56,189,248,0.28)' : '#0B1222'}
                stroke={i % 2 === 0 ? '#38BDF8' : '#A855F7'}
                strokeWidth="1.8"
                animate={{ scale: [0.92, 1.15, 0.92] }}
                transition={{ duration: 2.4, delay: i * 0.16, repeat: Infinity }}
                style={{ transformOrigin: `${x}px ${y}px` }}
              />
            ))}
          </svg>
        </div>
      );

    case 'ai-agents-automation':
      return (
        <div className={frameClass}>
          <svg viewBox="0 0 420 260" className="w-full h-full max-w-[520px]" aria-hidden="true">
            <motion.ellipse
              cx="210"
              cy="130"
              rx="145"
              ry="58"
              fill="none"
              stroke="#38BDF8"
              strokeOpacity="0.35"
              strokeWidth="1.4"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '210px 130px' }}
            />
            <motion.ellipse
              cx="210"
              cy="130"
              rx="145"
              ry="58"
              fill="none"
              stroke="#A855F7"
              strokeOpacity="0.35"
              strokeWidth="1.4"
              animate={{ rotate: [60, -300] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '210px 130px' }}
            />
            {[
              { x: 210, y: 42, label: 'PLAN' },
              { x: 325, y: 130, label: 'CALL API' },
              { x: 210, y: 218, label: 'VERIFY' },
              { x: 95, y: 130, label: 'EXECUTE' },
            ].map((node, idx) => (
              <g key={node.label}>
                <line x1="210" y1="130" x2={node.x} y2={node.y} stroke="#475569" strokeDasharray="3 4" />
                <motion.rect
                  x={node.x - 40}
                  y={node.y - 16}
                  width="80"
                  height="32"
                  rx="8"
                  fill="#0A1120"
                  stroke={idx % 2 === 0 ? '#38BDF8' : '#A855F7'}
                  strokeWidth="1.5"
                  animate={{ opacity: [0.65, 1, 0.65] }}
                  transition={{ duration: 2.5, delay: idx * 0.45, repeat: Infinity }}
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fill="#F1F5F9"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.label}
                </text>
              </g>
            ))}
            <motion.polygon
              points="210,98 242,130 210,162 178,130"
              fill="rgba(37,99,235,0.32)"
              stroke="#E2E8F0"
              strokeWidth="1.8"
              animate={{ scale: [0.94, 1.08, 0.94] }}
              transition={{ duration: 3, repeat: Infinity }}
              style={{ transformOrigin: '210px 130px' }}
            />
          </svg>
        </div>
      );

    case 'ecommerce-development':
      return (
        <div className={frameClass}>
          <div className={`relative z-10 w-full ${compact ? 'max-w-[230px] p-3' : 'max-w-xl p-6'} grid grid-cols-12 gap-3`}>
            <div className="col-span-8 grid grid-cols-2 gap-2.5">
              {[0, 1, 2, 3].map((item) => (
                <motion.div
                  key={item}
                  animate={{ y: compact ? 0 : [0, item % 2 === 0 ? -4 : 4, 0] }}
                  transition={{ duration: 3.5 + item * 0.3, repeat: Infinity }}
                  className={`rounded-xl border border-white/12 bg-[#09101E] ${compact ? 'p-2' : 'p-3.5'} space-y-2`}
                >
                  <div className={`${compact ? 'h-5' : 'h-16'} rounded-lg bg-gradient-to-br ${item === 1 ? 'from-[#2563EB]/35 to-[#7C3AED]/25' : 'from-white/10 to-white/4'}`} />
                  {!compact && <div className="h-2 w-2/3 rounded bg-white/40" />}
                  <div className="h-1.5 w-1/2 rounded bg-[#38BDF8]/65" />
                </motion.div>
              ))}
            </div>
            <div className="col-span-4 rounded-xl border border-[#38BDF8]/35 bg-[#081224] p-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="h-2 w-2/3 rounded bg-[#38BDF8]" />
                <div className="h-1.5 w-full rounded bg-white/15" />
                <div className="h-1.5 w-4/5 rounded bg-white/15" />
              </div>
              <div className="h-6 sm:h-9 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#7C3AED]" />
            </div>
          </div>
        </div>
      );

    case 'digital-business-solutions':
      return (
        <div className={frameClass}>
          <svg viewBox="0 0 420 260" className="w-full h-full max-w-[520px]" aria-hidden="true">
            {[
              { x: 75, y: 70, label: 'WEB' },
              { x: 345, y: 70, label: 'CRM' },
              { x: 75, y: 190, label: 'BOTS' },
              { x: 345, y: 190, label: 'DATA' },
            ].map((node, i) => (
              <g key={node.label}>
                <motion.line
                  x1="210"
                  y1="130"
                  x2={node.x}
                  y2={node.y}
                  stroke={i % 2 === 0 ? '#38BDF8' : '#A855F7'}
                  strokeWidth="1.6"
                  strokeDasharray="5 5"
                  animate={{ strokeOpacity: [0.3, 0.9, 0.3] }}
                  transition={{ duration: 2.4, delay: i * 0.35, repeat: Infinity }}
                />
                <rect x={node.x - 42} y={node.y - 20} width="84" height="40" rx="10" fill="#091121" stroke="rgba(203,213,225,0.28)" />
                <text x={node.x} y={node.y + 4} textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  {node.label}
                </text>
              </g>
            ))}
            <circle cx="210" cy="130" r="38" fill="#0A152B" stroke="#38BDF8" strokeWidth="1.8" />
            <text x="210" y="134" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="Outfit, sans-serif" fontWeight="600" letterSpacing="2">
              A³ HUB
            </text>
          </svg>
        </div>
      );

    case 'electronics-gadgets':
      return (
        <div className={frameClass}>
          <svg viewBox="0 0 420 260" className="w-full h-full max-w-[520px]" aria-hidden="true">
            <path d="M30 85 H135 L155 105 M30 175 H125 L150 150 M390 85 H285 L265 105 M390 175 H295 L270 150 M210 20 V75 M210 185 V240" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="2" fill="none" />
            <rect x="148" y="72" width="124" height="116" rx="14" fill="#0B1221" stroke="#CBD5E1" strokeWidth="1.8" />
            <rect x="172" y="96" width="76" height="68" rx="8" fill="rgba(37,99,235,0.24)" stroke="#38BDF8" strokeWidth="1.4" />
            <motion.rect
              x="190"
              y="114"
              width="40"
              height="32"
              rx="4"
              fill="#38BDF8"
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            {[94, 118, 142, 166].map((py) => (
              <g key={py}>
                <line x1="134" y1={py} x2="148" y2={py} stroke="#94A3B8" strokeWidth="3" />
                <line x1="272" y1={py} x2="286" y2={py} stroke="#94A3B8" strokeWidth="3" />
              </g>
            ))}
          </svg>
        </div>
      );

    case 'landing-page-development':
      return (
        <div className={frameClass}>
          <div className={`relative ${compact ? 'w-[78%] h-[76%] p-3' : 'w-[80%] max-w-[460px] h-[72%] p-6'} rounded-2xl border border-[#A855F7]/35 bg-[#080D1A] overflow-hidden flex flex-col justify-between`}>
            <div className="space-y-3">
              <div className="h-2.5 w-20 rounded bg-[#A855F7]/70" />
              <div className="h-4 sm:h-7 w-4/5 rounded bg-gradient-to-r from-white to-[#94A3B8]" />
              <div className="h-2.5 w-full rounded bg-white/15" />
              <div className="h-2.5 w-3/5 rounded bg-white/10" />
            </div>
            <div className="flex items-center justify-between pt-3">
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2.4, repeat: Infinity }}
                className={`${compact ? 'h-5 w-16' : 'h-10 w-36'} rounded-lg bg-gradient-to-r from-[#2563EB] to-[#7C3AED]`}
              />
              <div className={`${compact ? 'h-7 w-12' : 'h-16 w-28'} rounded-xl border border-[#38BDF8]/35 bg-[#38BDF8]/12`} />
            </div>
            <motion.div
              animate={{ x: ['-120%', '260%'] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-20deg]"
            />
          </div>
        </div>
      );

    case 'custom-technology-solutions':
      return (
        <div className={frameClass}>
          <svg viewBox="0 0 420 260" className="w-full h-full max-w-[520px]" aria-hidden="true">
            {[
              { x: 210, y: 130, r: 44, stroke: '#38BDF8' },
              { x: 145, y: 92, r: 30, stroke: '#A855F7' },
              { x: 275, y: 92, r: 30, stroke: '#CBD5E1' },
              { x: 145, y: 168, r: 30, stroke: '#CBD5E1' },
              { x: 275, y: 168, r: 30, stroke: '#38BDF8' },
            ].map((hex, idx) => {
              const pts = Array.from({ length: 6 }, (_, i) => {
                const a = ((60 * i - 30) * Math.PI) / 180;
                return `${(hex.x + hex.r * Math.cos(a)).toFixed(1)},${(hex.y + hex.r * Math.sin(a)).toFixed(1)}`;
              }).join(' ');
              return (
                <motion.polygon
                  key={idx}
                  points={pts}
                  fill={idx === 0 ? 'rgba(37,99,235,0.22)' : 'rgba(11,18,34,0.85)'}
                  stroke={hex.stroke}
                  strokeWidth="1.6"
                  animate={{ opacity: [0.65, 1, 0.65], scale: [0.97, 1.04, 0.97] }}
                  transition={{ duration: 3, delay: idx * 0.35, repeat: Infinity }}
                  style={{ transformOrigin: `${hex.x}px ${hex.y}px` }}
                />
              );
            })}
            <text x="210" y="135" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontFamily="Outfit, sans-serif" fontWeight="600" letterSpacing="2">
              A³
            </text>
          </svg>
        </div>
      );
  }
}
