import React from 'react'

import { WesternValleyMark } from '@/components/WesternValleyLogo'

/* Goldeneye: admin branding (login logo, small icon, login heading). */

const Mark: React.FC<{ size: number }> = ({ size }) => <WesternValleyMark size={size} />

/** Shown on the login / create-first-user screens. */
export const AdminLogo: React.FC = () => (
  <span className="ge-brand">
    <Mark size={46} />
    <span className="ge-brand__text">
      <span className="ge-brand__name">Western Valley</span>
      <span className="ge-brand__sub">Admin</span>
    </span>
  </span>
)

/** Small mark used by Payload in the top bar. */
export const AdminIcon: React.FC = () => <Mark size={26} />

/** Heading above the login form (design A1). */
export const LoginHeading: React.FC = () => (
  <div className="ge-login-heading">
    <h1>Sign in</h1>
    <p>Dhaka Western Valley · website admin</p>
  </div>
)
