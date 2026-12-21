import React from 'react'

/* Goldeneye: small line icons copied from the design (stroke = current text colour). */

type IconProps = { className?: string; size?: number }

const base = (size: number) => ({
  'aria-hidden': true,
  fill: 'none',
  height: size,
  stroke: 'currentColor',
  strokeWidth: 2,
  viewBox: '0 0 24 24',
  width: size,
})

export const PhoneIcon = ({ className, size = 14 }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
  </svg>
)

export const MailIcon = ({ className, size = 14 }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect height="16" rx="2" width="20" x="2" y="4" />
    <path d="m22 6-10 7L2 6" />
  </svg>
)

export const WhatsAppIcon = ({ className, size = 14 }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" />
  </svg>
)

export const ArrowIcon = ({ className, size = 16 }: IconProps) => (
  <svg {...base(size)} className={className} strokeWidth={2.2}>
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
)

export const ChevronIcon = ({ className, size = 12 }: IconProps) => (
  <svg {...base(size)} className={className} strokeWidth={2.4}>
    <path d="m6 9 6 6 6-6" />
  </svg>
)

export const MenuIcon = ({ className, size = 20 }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M4 8h16M4 16h16" />
  </svg>
)

export const FacebookIcon = ({ className, size = 16 }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
)

export const InstagramIcon = ({ className, size = 16 }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect height="20" rx="5" width="20" x="2" y="2" />
    <circle cx="12" cy="12" r="4" />
  </svg>
)

export const YouTubeIcon = ({ className, size = 16 }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect height="14" rx="4" width="20" x="2" y="5" />
    <path d="m10 9 5 3-5 3z" />
  </svg>
)

export const LinkedInIcon = ({ className, size = 16 }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" />
  </svg>
)
