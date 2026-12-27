/*
  PawIcon.jsx — Reusable Inline SVG Icon Component
  Using an inline SVG avoids needing external icon packages while keeping icons crisp at any size.
*/
import React from 'react';

function PawIcon({ className = 'paw-svg', size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <circle cx="7" cy="8.5" r="2.1" />
      <circle cx="11.2" cy="6.2" r="2" />
      <circle cx="15.8" cy="7.2" r="2" />
      <circle cx="18.5" cy="11.2" r="1.9" />
      <path d="M12.2 11.2c-2.9 0-5.4 2.4-5.4 4.8 0 1.7 1.3 2.8 3 2.8 1 0 1.7-.4 2.5-.4s1.5.4 2.5.4c1.7 0 3-1.1 3-2.8 0-2.4-2.7-4.8-5.6-4.8z" />
    </svg>
  );
}

export default PawIcon;
