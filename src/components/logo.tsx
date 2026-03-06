'use client'

import { useId } from 'react'

export function Logo({ size = 36, className }: { size?: number; className?: string }) {
  const uid = useId()
  const gradId = `logo-grad-${uid}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="36" x2="36" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="50%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      {/* Hexagonal frame */}
      <polygon
        points="18,3.5 30,10.5 30,25 18,32 6,25 6,10.5"
        stroke={`url(#${gradId})`}
        strokeWidth="2"
        fill="none"
      />
      {/* 6 outer vertex nodes */}
      {[
        [18, 3.5], [30, 10.5], [30, 25], [18, 32], [6, 25], [6, 10.5]
      ].map(([cx, cy], i) => (
        <circle key={`o${i}`} cx={cx} cy={cy} r={2.5} fill={`url(#${gradId})`} />
      ))}
      {/* 3 inner nodes on S-curve */}
      {[
        [10, 22.5], [18, 17.5], [26, 12.5]
      ].map(([cx, cy], i) => (
        <circle key={`i${i}`} cx={cx} cy={cy} r={1.8} fill={`url(#${gradId})`} />
      ))}
      {/* S-curve connection */}
      <path
        d="M10,22.5 Q18,22 18,17.5 Q18,13 26,12.5"
        stroke={`url(#${gradId})`}
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}
