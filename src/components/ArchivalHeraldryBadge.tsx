import React from 'react';
import { HeraldryBadge, HeraldryShieldShape, SeekerProgressionStats } from '../types';
import { getBadgeProgressMetricCurrent } from '../data/seekerHeraldry';
import { Lock, Sparkles, Pin, CheckCircle2 } from 'lucide-react';

interface ArchivalHeraldryBadgeProps {
  badge: HeraldryBadge;
  isUnlocked: boolean;
  isPinned?: boolean;
  stats?: SeekerProgressionStats;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const ArchivalHeraldryBadge: React.FC<ArchivalHeraldryBadgeProps> = ({
  badge,
  isUnlocked,
  isPinned = false,
  stats,
  onClick,
  size = 'md',
  showLabel = true
}) => {
  const currentMetric = stats ? getBadgeProgressMetricCurrent(badge, stats) : 0;
  const targetMetric = badge.requirement.target;
  const progressPercent = Math.min(100, Math.round((currentMetric / targetMetric) * 100));

  // Size configurations
  const sizeClasses = {
    sm: 'w-16 h-20',
    md: 'w-24 h-30 sm:w-28 sm:h-34',
    lg: 'w-36 h-44 sm:w-40 sm:h-48'
  }[size];

  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-11 h-11 sm:w-13 sm:h-13',
    lg: 'w-18 h-18 sm:w-20 sm:h-20'
  }[size];

  // Rarity color mappings
  const rarityBorders: Record<string, string> = {
    canon: 'border-amber-600/40 text-amber-300',
    venerable: 'border-blue-500/50 text-blue-300',
    pontifical: 'border-emerald-500/50 text-emerald-300',
    supernal: 'border-purple-500/50 text-purple-300',
    relic: 'border-amber-400 text-yellow-300'
  };

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      className={`group relative flex flex-col items-center select-none transition-all duration-300 cursor-pointer ${
        isUnlocked ? 'hover:scale-105 active:scale-95' : 'opacity-70 hover:opacity-90'
      }`}
      title={`${badge.title} (${badge.latinTitle}) - ${isUnlocked ? 'UNLOCKED' : 'LOCKED'}`}
    >
      {/* Pinned Badge Ribbon Indicator */}
      {isPinned && (
        <div className="absolute -top-2.5 z-20 flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 text-[9px] font-mono font-extrabold shadow-md border border-yellow-200 animate-pulse">
          <Pin className="w-2.5 h-2.5 fill-current" />
          <span>PINNED</span>
        </div>
      )}

      {/* Heraldry Shield Container */}
      <div
        className={`relative ${sizeClasses} flex items-center justify-center p-1 rounded-2xl transition-all ${
          isUnlocked
            ? 'filter drop-shadow-[0_4px_16px_rgba(212,175,55,0.25)] group-hover:drop-shadow-[0_8px_24px_rgba(212,175,55,0.45)]'
            : 'filter grayscale contrast-75'
        }`}
      >
        {/* SVG Shield Base with Authentic Heraldic Outlines */}
        <svg
          viewBox="0 0 100 120"
          className="w-full h-full absolute inset-0 overflow-visible transition-transform duration-300"
        >
          <defs>
            {/* Gilded Edge Metallic Gradient */}
            <linearGradient id={`goldGrad-${badge.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="35%" stopColor="#d4af37" />
              <stop offset="70%" stopColor="#854d0e" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>

            {/* Shield Field Enamel Gradient */}
            <radialGradient id={`fieldGrad-${badge.id}`} cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor={badge.themeColor} stopOpacity={isUnlocked ? '0.9' : '0.2'} />
              <stop offset="85%" stopColor="#0c0a09" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#050403" stopOpacity="1" />
            </radialGradient>

            {/* Inner Ray Pattern */}
            <radialGradient id={`rayGlow-${badge.id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={badge.glowColor} stopOpacity={isUnlocked ? '0.4' : '0'} />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Shield Shape Geometry: Heater vs Cartouche vs Escutcheon vs Vesica vs Roundel */}
          {badge.shieldShape === 'heater' && (
            <path
              d="M 12 10 L 88 10 C 88 45, 82 82, 50 112 C 18 82, 12 45, 12 10 Z"
              fill={`url(#fieldGrad-${badge.id})`}
              stroke={`url(#goldGrad-${badge.id})`}
              strokeWidth={isUnlocked ? '3' : '1.5'}
            />
          )}

          {badge.shieldShape === 'cartouche' && (
            <path
              d="M 20 8 Q 50 2, 80 8 Q 94 40, 85 75 Q 70 108, 50 114 Q 30 108, 15 75 Q 6 40, 20 8 Z"
              fill={`url(#fieldGrad-${badge.id})`}
              stroke={`url(#goldGrad-${badge.id})`}
              strokeWidth={isUnlocked ? '3' : '1.5'}
            />
          )}

          {badge.shieldShape === 'escutcheon' && (
            <path
              d="M 10 12 L 90 12 L 90 65 Q 90 95, 50 115 Q 10 95, 10 65 Z"
              fill={`url(#fieldGrad-${badge.id})`}
              stroke={`url(#goldGrad-${badge.id})`}
              strokeWidth={isUnlocked ? '3' : '1.5'}
            />
          )}

          {badge.shieldShape === 'vesica' && (
            <path
              d="M 50 4 C 88 28, 88 92, 50 116 C 12 92, 12 28, 50 4 Z"
              fill={`url(#fieldGrad-${badge.id})`}
              stroke={`url(#goldGrad-${badge.id})`}
              strokeWidth={isUnlocked ? '3' : '1.5'}
            />
          )}

          {badge.shieldShape === 'roundel' && (
            <ellipse
              cx="50"
              cy="60"
              rx="42"
              ry="52"
              fill={`url(#fieldGrad-${badge.id})`}
              stroke={`url(#goldGrad-${badge.id})`}
              strokeWidth={isUnlocked ? '3' : '1.5'}
            />
          )}

          {/* Internal Radiance Overlay */}
          <circle cx="50" cy="55" r="38" fill={`url(#rayGlow-${badge.id})`} />

          {/* Heraldic Inner Inlaid Border Filigree */}
          {isUnlocked && (
            <>
              <path
                d="M 18 16 L 82 16 C 82 46, 76 76, 50 104 C 24 76, 18 46, 18 16 Z"
                fill="none"
                stroke="#d4af37"
                strokeWidth="0.8"
                strokeDasharray="2,2"
                opacity="0.6"
              />
              {/* Corner Boss Studs */}
              <circle cx="20" cy="18" r="2" fill="#fef08a" />
              <circle cx="80" cy="18" r="2" fill="#fef08a" />
              <circle cx="50" cy="106" r="2.5" fill="#fef08a" />
            </>
          )}
        </svg>

        {/* Heraldic Crest SVG Icons Centerpiece */}
        <div className={`relative z-10 flex items-center justify-center ${iconSizes}`}>
          {/* 1. Scribe Quill & Inkpot */}
          {badge.sealIcon === 'quill-ink' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              <path
                d="M38 6 C32 12, 22 24, 18 34 L14 36 L16 32 C20 22, 30 12, 38 6 Z"
                fill="#fde68a"
                stroke="#b45309"
                strokeWidth="1.5"
              />
              <path d="M14 36 L8 42 L16 40 Z" fill="#d4af37" />
              <path d="M28 32 C26 36, 22 42, 16 42 L34 42 C38 42, 38 36, 36 32 Z" fill="#78350f" />
              <circle cx="28" cy="38" r="2" fill="#fbbf24" />
            </svg>
          )}

          {/* 2. Essene Qumran Terracotta Jar */}
          {badge.sealIcon === 'qumran-jar' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Jar Body */}
              <path
                d="M18 14 L30 14 L34 22 C36 28, 36 38, 30 42 L18 42 C12 38, 12 28, 14 22 Z"
                fill="#b45309"
                stroke="#fde68a"
                strokeWidth="1.5"
              />
              {/* Lid */}
              <path d="M16 14 Q24 8 32 14 Z" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
              {/* Scroll Peeking Out */}
              <rect x="22" y="6" width="4" height="8" rx="1" fill="#fef3c7" />
              {/* Ancient Inscription Line */}
              <path d="M18 28 L30 28 M16 33 L32 33" stroke="#fef08a" strokeWidth="1" strokeDasharray="2,2" />
            </svg>
          )}

          {/* 3. Open Codex & Heraldic Lions */}
          {badge.sealIcon === 'open-codex-lions' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Open Parchment Book */}
              <path
                d="M6 16 Q24 12 24 38 Q12 36 6 38 Z"
                fill="#fef3c7"
                stroke="#78350f"
                strokeWidth="1.5"
              />
              <path
                d="M42 16 Q24 12 24 38 Q36 36 42 38 Z"
                fill="#fde68a"
                stroke="#78350f"
                strokeWidth="1.5"
              />
              <line x1="24" y1="14" x2="24" y2="38" stroke="#b45309" strokeWidth="2" />
              {/* Golden Star above book */}
              <polygon points="24,6 26,11 31,11 27,14 29,19 24,16 19,19 21,14 17,11 22,11" fill="#d4af37" />
            </svg>
          )}

          {/* 4. Double Headed Sovereign Eagle */}
          {badge.sealIcon === 'double-eagle-seal' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Double Heads */}
              <path d="M18 16 Q14 12 10 14 Q14 18 18 20" fill="none" stroke="#fbbf24" strokeWidth="2" />
              <path d="M30 16 Q34 12 38 14 Q34 18 30 20" fill="none" stroke="#fbbf24" strokeWidth="2" />
              {/* Papal Crown Center */}
              <path d="M20 10 L24 6 L28 10 L24 14 Z" fill="#d4af37" stroke="#fef08a" strokeWidth="1" />
              {/* Wing Wingspan */}
              <path
                d="M6 24 C12 20, 18 24, 24 28 C30 24, 36 20, 42 24 C38 34, 30 38, 24 44 C18 38, 10 34, 6 24 Z"
                fill="#d4af37"
                stroke="#78350f"
                strokeWidth="1.5"
              />
              {/* Heart Shield */}
              <circle cx="24" cy="30" r="4" fill="#991b1b" stroke="#fef08a" strokeWidth="1" />
            </svg>
          )}

          {/* 5. Crossed Keys of Saint Peter */}
          {badge.sealIcon === 'crossed-keys' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Gold Key (Right to Left) */}
              <g stroke="#fde047" strokeWidth="2" strokeLinecap="round">
                <line x1="12" y1="36" x2="34" y2="14" />
                <circle cx="10" cy="38" r="4" fill="none" />
                <path d="M34 14 L38 18 M31 11 L35 15" />
              </g>
              {/* Silver Key (Left to Right) */}
              <g stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round">
                <line x1="36" y1="36" x2="14" y2="14" />
                <circle cx="38" cy="38" r="4" fill="none" />
                <path d="M14 14 L10 18 M17 11 L13 15" />
              </g>
              {/* Pontifical Red Cord */}
              <path d="M20 28 Q24 34 28 28" fill="none" stroke="#ef4444" strokeWidth="1.8" />
              <circle cx="24" cy="24" r="2.5" fill="#f59e0b" />
            </svg>
          )}

          {/* 6. Cardinal Wind Rose Compass */}
          {badge.sealIcon === 'cardinal-compass' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              <circle cx="24" cy="24" r="18" fill="none" stroke="#d4af37" strokeWidth="1.5" />
              <circle cx="24" cy="24" r="12" fill="none" stroke="#60a5fa" strokeWidth="1" strokeDasharray="3,2" />
              {/* 4 Cardinal Points */}
              <polygon points="24,4 27,21 44,24 27,27 24,44 21,27 4,24 21,21" fill="#fde68a" stroke="#854d0e" strokeWidth="1" />
              <polygon points="24,10 26,22 38,24 26,26 24,38 22,26 10,24 22,22" fill="#3b82f6" opacity="0.6" />
              <circle cx="24" cy="24" r="2.5" fill="#fef08a" />
            </svg>
          )}

          {/* 7. Celestial Astrolabe */}
          {badge.sealIcon === 'celestial-astrolabe' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              <circle cx="24" cy="26" r="16" fill="none" stroke="#fbbf24" strokeWidth="2" />
              <circle cx="24" cy="26" r="10" fill="none" stroke="#fef08a" strokeWidth="1" />
              <ellipse cx="24" cy="26" rx="14" ry="7" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
              {/* Top Suspension Throne Loop */}
              <circle cx="24" cy="8" r="3" fill="none" stroke="#fbbf24" strokeWidth="2" />
              <line x1="24" y1="11" x2="24" y2="42" stroke="#d4af37" strokeWidth="1.5" />
              <line x1="8" y1="26" x2="40" y2="26" stroke="#d4af37" strokeWidth="1.5" />
              <circle cx="24" cy="26" r="3" fill="#fde047" />
            </svg>
          )}

          {/* 8. Scottish Castle Cloister Flame */}
          {badge.sealIcon === 'castle-tower-flame' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Stone Bastion Tower */}
              <path
                d="M14 42 L14 22 L12 20 L12 14 L16 14 L16 16 L20 16 L20 14 L24 14 L24 16 L28 16 L28 14 L32 14 L32 16 L36 16 L36 14 L36 20 L34 22 L34 42 Z"
                fill="#334155"
                stroke="#94a3b8"
                strokeWidth="1.5"
              />
              {/* Archway Portal */}
              <path d="M20 42 L20 32 Q24 28 28 32 L28 42 Z" fill="#0f172a" />
              {/* Brazier Flame Above Tower */}
              <path
                d="M24 6 C28 10, 30 14, 28 18 C26 22, 22 22, 20 18 C18 14, 20 10, 24 6 Z"
                fill="#f59e0b"
                stroke="#fef08a"
                strokeWidth="1"
              />
              <circle cx="24" cy="16" r="2" fill="#ef4444" />
            </svg>
          )}

          {/* 9. Tree of Life & 10 Sephirot */}
          {badge.sealIcon === 'tree-of-life-sephirot' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* 22 Connecting Paths */}
              <g stroke="#c084fc" strokeWidth="1" opacity="0.7">
                <line x1="24" y1="8" x2="14" y2="14" />
                <line x1="24" y1="8" x2="34" y2="14" />
                <line x1="14" y1="14" x2="34" y2="14" />
                <line x1="14" y1="14" x2="14" y2="24" />
                <line x1="34" y1="14" x2="34" y2="24" />
                <line x1="14" y1="24" x2="24" y2="28" />
                <line x1="34" y1="24" x2="24" y2="28" />
                <line x1="24" y1="28" x2="24" y2="40" />
                <line x1="14" y1="24" x2="34" y2="24" />
              </g>
              {/* 10 Glowing Jewel Nodes */}
              <circle cx="24" cy="8" r="3" fill="#fef08a" stroke="#d4af37" strokeWidth="1" />
              <circle cx="14" cy="14" r="2.5" fill="#9333ea" stroke="#d4af37" strokeWidth="1" />
              <circle cx="34" cy="14" r="2.5" fill="#9333ea" stroke="#d4af37" strokeWidth="1" />
              <circle cx="14" cy="24" r="2.5" fill="#ef4444" stroke="#d4af37" strokeWidth="1" />
              <circle cx="34" cy="24" r="2.5" fill="#3b82f6" stroke="#d4af37" strokeWidth="1" />
              <circle cx="24" cy="28" r="3" fill="#fbbf24" stroke="#d4af37" strokeWidth="1" />
              <circle cx="14" cy="34" r="2.5" fill="#10b981" stroke="#d4af37" strokeWidth="1" />
              <circle cx="34" cy="34" r="2.5" fill="#f97316" stroke="#d4af37" strokeWidth="1" />
              <circle cx="24" cy="36" r="2.5" fill="#a855f7" stroke="#d4af37" strokeWidth="1" />
              <circle cx="24" cy="42" r="3" fill="#64748b" stroke="#d4af37" strokeWidth="1" />
            </svg>
          )}

          {/* 10. Spatial Hypercube Hologram */}
          {badge.sealIcon === 'spatial-hypercube' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Outer Isometric Cube */}
              <polygon points="24,8 38,16 38,32 24,40 10,32 10,16" fill="none" stroke="#22d3ee" strokeWidth="1.5" />
              {/* Inner Cube */}
              <polygon points="24,16 31,20 31,28 24,32 17,28 17,20" fill="#0891b2" opacity="0.5" stroke="#67e8f9" strokeWidth="1" />
              {/* Connecting Projection Rays */}
              <line x1="10" y1="16" x2="17" y2="20" stroke="#a5f3fc" strokeWidth="1" />
              <line x1="38" y1="16" x2="31" y2="20" stroke="#a5f3fc" strokeWidth="1" />
              <line x1="38" y1="32" x2="31" y2="28" stroke="#a5f3fc" strokeWidth="1" />
              <line x1="10" y1="32" x2="17" y2="28" stroke="#a5f3fc" strokeWidth="1" />
              <line x1="24" y1="8" x2="24" y2="16" stroke="#a5f3fc" strokeWidth="1" />
              <line x1="24" y1="40" x2="24" y2="32" stroke="#a5f3fc" strokeWidth="1" />
              <circle cx="24" cy="24" r="2" fill="#ffffff" />
            </svg>
          )}

          {/* 11. Silk Ribbon Wax Seal */}
          {badge.sealIcon === 'wax-seal-ribbon' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Silk V-Ribbon */}
              <path d="M18 10 L18 36 L24 30 L30 36 L30 10 Z" fill="#991b1b" stroke="#f87171" strokeWidth="1" />
              {/* Red Wax Seal */}
              <circle cx="24" cy="20" r="10" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.5" />
              <circle cx="24" cy="20" r="7" fill="#b91c1c" />
              {/* Cross on seal */}
              <path d="M24 15 L24 25 M19 19 L29 19" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          )}

          {/* 12. Curatorial Coffer & Pearls */}
          {badge.sealIcon === 'treasure-chest-pearls' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Chest Body */}
              <rect x="10" y="22" width="28" height="18" rx="2" fill="#78350f" stroke="#d4af37" strokeWidth="1.5" />
              {/* Arched Lid */}
              <path d="M10 22 Q24 12 38 22 Z" fill="#b45309" stroke="#fde68a" strokeWidth="1.5" />
              {/* Gilded Bands */}
              <line x1="18" y1="16" x2="18" y2="40" stroke="#fef08a" strokeWidth="1.5" />
              <line x1="30" y1="16" x2="30" y2="40" stroke="#fef08a" strokeWidth="1.5" />
              {/* Keyhole Boss */}
              <circle cx="24" cy="26" r="3" fill="#fde047" stroke="#78350f" strokeWidth="1" />
              {/* Pearls */}
              <circle cx="14" cy="40" r="1.5" fill="#f8fafc" />
              <circle cx="24" cy="40" r="1.5" fill="#f8fafc" />
              <circle cx="34" cy="40" r="1.5" fill="#f8fafc" />
            </svg>
          )}

          {/* 13. Gothic Cathedral Library Arches */}
          {badge.sealIcon === 'gothic-cathedral-shelves' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Tripartite Lancet Arches */}
              <path d="M8 42 L8 22 Q16 12 24 6 Q32 12 40 22 L40 42 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
              <path d="M14 42 L14 26 Q18 18 24 14 Q30 18 34 26 L34 42 Z" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1" />
              {/* Rose Window Tracery */}
              <circle cx="24" cy="20" r="4" fill="none" stroke="#d4af37" strokeWidth="1" />
              {/* Book Spine Stacks */}
              <line x1="16" y1="36" x2="32" y2="36" stroke="#fde68a" strokeWidth="2" strokeDasharray="3,1" />
              <line x1="16" y1="40" x2="32" y2="40" stroke="#fde68a" strokeWidth="2" strokeDasharray="2,1" />
            </svg>
          )}

          {/* 14. Davidic Harp & Cherub Chant */}
          {badge.sealIcon === 'golden-harp-trumpet' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Golden Harp Frame */}
              <path d="M14 12 C14 28, 20 38, 30 40 L34 38 C28 32, 28 20, 36 12 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.5" />
              {/* Strings */}
              <line x1="18" y1="16" x2="22" y2="36" stroke="#fde68a" strokeWidth="1" />
              <line x1="22" y1="16" x2="25" y2="36" stroke="#fde68a" strokeWidth="1" />
              <line x1="26" y1="15" x2="28" y2="36" stroke="#fde68a" strokeWidth="1" />
              <line x1="30" y1="14" x2="31" y2="36" stroke="#fde68a" strokeWidth="1" />
              {/* Acoustic Wave Ripple */}
              <path d="M36 20 Q42 24 36 28" fill="none" stroke="#ec4899" strokeWidth="1.5" />
              <path d="M39 16 Q46 24 39 32" fill="none" stroke="#ec4899" strokeWidth="1.2" opacity="0.6" />
            </svg>
          )}

          {/* 15. All Seeing Prism Eye */}
          {badge.sealIcon === 'all-seeing-prism-eye' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Radiant Triangle */}
              <polygon points="24,6 42,38 6,38" fill="none" stroke="#a855f7" strokeWidth="2" />
              {/* Eye Shape */}
              <path d="M12 24 Q24 14 36 24 Q24 34 12 24 Z" fill="#f3e8ff" stroke="#7e22ce" strokeWidth="1.5" />
              <circle cx="24" cy="24" r="5" fill="#9333ea" />
              <circle cx="24" cy="24" r="2" fill="#0f172a" />
              {/* Refraction Rays */}
              <line x1="24" y1="38" x2="24" y2="44" stroke="#c084fc" strokeWidth="1.5" />
              <line x1="34" y1="38" x2="38" y2="44" stroke="#ec4899" strokeWidth="1.5" />
              <line x1="14" y1="38" x2="10" y2="44" stroke="#3b82f6" strokeWidth="1.5" />
            </svg>
          )}

          {/* 16. Supreme Pontifical Tiara & Sunburst */}
          {badge.sealIcon === 'pontifical-tiara-sunburst' && (
            <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow">
              {/* Radiant Sunburst Background */}
              <g stroke="#fef08a" strokeWidth="1" opacity="0.8">
                <line x1="24" y1="2" x2="24" y2="6" />
                <line x1="36" y1="6" x2="33" y2="10" />
                <line x1="12" y1="6" x2="15" y2="10" />
                <line x1="44" y1="20" x2="38" y2="20" />
                <line x1="4" y1="20" x2="10" y2="20" />
              </g>
              {/* 3-Tier Pontifical Tiara */}
              <path d="M18 36 L30 36 L32 40 L16 40 Z" fill="#d4af37" stroke="#fef08a" strokeWidth="1" />
              <path d="M19 28 L29 28 L31 34 L17 34 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
              <path d="M20 20 L28 20 L30 26 L18 26 Z" fill="#d4af37" stroke="#fef08a" strokeWidth="1" />
              <path d="M21 12 Q24 8 27 12 L29 18 L19 18 Z" fill="#fef08a" stroke="#d4af37" strokeWidth="1" />
              {/* Cross at Tiara Apex */}
              <path d="M24 4 L24 8 M22 6 L26 6" stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" />
              {/* Ruby & Emerald Insets */}
              <circle cx="24" cy="31" r="1.5" fill="#ef4444" />
              <circle cx="24" cy="23" r="1.5" fill="#10b981" />
              <circle cx="24" cy="15" r="1.5" fill="#3b82f6" />
            </svg>
          )}

          {/* Locked State Overlay */}
          {!isUnlocked && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[1px] rounded-xl">
              <Lock className="w-5 h-5 text-amber-300/80 drop-shadow" />
              <span className="text-[9px] font-mono text-amber-200/90 font-bold mt-1">
                {progressPercent}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Label and Motto Subtitle */}
      {showLabel && (
        <div className="text-center mt-2 max-w-[130px] flex flex-col items-center">
          <h4
            className={`font-serif font-bold text-xs leading-tight line-clamp-1 ${
              isUnlocked ? 'text-amber-100' : 'text-stone-400'
            }`}
          >
            {badge.title}
          </h4>
          <span className="text-[10px] font-serif italic text-amber-300/70 truncate block">
            {badge.latinTitle}
          </span>
          <div className="flex items-center gap-1 mt-1">
            <span
              className={`text-[9px] font-mono uppercase px-1.5 py-0.2 rounded-full border ${
                rarityBorders[badge.rarity] || 'border-stone-600 text-stone-400'
              }`}
            >
              {badge.rarity}
            </span>
            <span className="text-[9px] font-mono text-amber-400">+{badge.xpValue} XP</span>
          </div>
        </div>
      )}
    </div>
  );
};
