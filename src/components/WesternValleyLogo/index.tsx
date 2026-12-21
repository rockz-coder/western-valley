import React from 'react'

import { cn } from '@/utilities/ui'

/*
 * Western Valley: brand logo — Dhaka Western Valley.
 * Redrawn in code from the owner's sign: a gold infinity-heart (two heart loops, one band
 * crossing over the other), "DHAKA" in red, "WESTERN" in gold with a tall W and N,
 * "VALLEY" in red with wide letter spacing.
 * A static copy for other uses is in public/brand/western-valley-logo.svg.
 */

export const WV_GOLD = '#d4a017'
export const WV_RED = '#b0222b'
export const WV_CHARCOAL = '#1f1d1a'

/** Lighter colours that read well on the charcoal footer. */
const ON_DARK = { gold: '#f2c64f', red: '#ff6b72' }
const ON_LIGHT = { gold: WV_GOLD, red: WV_RED }

const SLAB = "var(--font-zilla), 'Zilla Slab', Georgia, serif"
const SANS = "var(--font-manrope), 'Manrope', Arial, sans-serif"

/** Centre line of the infinity-heart, drawn with a thick stroke (box 30 58 730 392). */
export const HEART_PATH =
  'M338 288 L240 386 L104 250 C62 208 70 106 175 106 C225 106 255 130 290 165 L540 386 L676 250 C718 208 708 98 600 98 C550 98 510 128 462 172'

const Heart: React.FC<{ color: string }> = ({ color }) => (
  <path
    d={HEART_PATH}
    fill="none"
    stroke={color}
    strokeLinejoin="miter"
    strokeMiterlimit={10}
    strokeWidth={66}
  />
)

type LogoProps = {
  className?: string
  /** Height in pixels (width follows). */
  height?: number
  /** "light" = brighter gold and red, for dark backgrounds. */
  variant?: 'color' | 'light'
  /** Kept for the shared header/footer code (this logo has no tagline). */
  hideTagline?: boolean
}

/** Horizontal logo: heart on the left, DHAKA / WESTERN / VALLEY stacked on the right. */
export const WesternValleyLogo: React.FC<LogoProps> = ({ className, height = 56, variant = 'color' }) => {
  const c = variant === 'light' ? ON_DARK : ON_LIGHT
  const vbW = 322
  const vbH = 100
  const s = 64 / 392 // heart scale (64 units high)
  const cx = 226 // centre of the words
  return (
    <svg
      aria-label="Dhaka Western Valley"
      className={cn('block shrink-0', className)}
      height={height}
      role="img"
      viewBox={`0 0 ${vbW} ${vbH}`}
      width={Math.round((height * vbW) / vbH)}
    >
      <g transform={`translate(0 18) scale(${s}) translate(-30 -58)`}>
        <Heart color={c.gold} />
      </g>
      <text
        fill={c.red}
        fontSize="17"
        fontWeight="800"
        lengthAdjust="spacingAndGlyphs"
        style={{ fontFamily: SANS }}
        textAnchor="middle"
        textLength="82"
        x={cx}
        y="25"
      >
        DHAKA
      </text>
      <text
        fill={c.gold}
        fontSize="38"
        fontWeight="700"
        lengthAdjust="spacingAndGlyphs"
        style={{ fontFamily: SLAB }}
        textAnchor="middle"
        textLength="188"
        x={cx}
        y="64"
      >
        <tspan fontSize="46">W</tspan>ESTER<tspan fontSize="46">N</tspan>
      </text>
      <text
        fill={c.red}
        fontSize="19"
        fontWeight="700"
        lengthAdjust="spacing"
        style={{ fontFamily: SLAB }}
        textAnchor="middle"
        textLength="150"
        x={cx}
        y="92"
      >
        VALLEY
      </text>
    </svg>
  )
}

type MarkProps = {
  size?: number
  /** Background of the rounded square. */
  bg?: string
  /** Colour of the heart. */
  color?: string
}

/** Square icon: the gold infinity-heart on a charcoal square (admin, favicon, small places). */
export const WesternValleyMark: React.FC<MarkProps> = ({
  size = 42,
  bg = WV_CHARCOAL,
  color = '#e0b22c',
}) => (
  <svg aria-hidden="true" height={size} viewBox="0 0 128 128" width={size}>
    <rect fill={bg} height="128" rx="26" width="128" />
    <g transform={`translate(14 38) scale(${100 / 730}) translate(-30 -58)`}>
      <Heart color={color} />
    </g>
  </svg>
)
