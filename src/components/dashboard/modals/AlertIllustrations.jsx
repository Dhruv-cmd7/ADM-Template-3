import React from 'react';

export function ErasingIllustration({ className = 'w-28 h-20' }) {
  return (
    <svg viewBox="0 0 160 110" fill="none" xmlns="http://www.w3.org/2000/svg" className={`mx-auto select-none ${className}`} aria-hidden="true">
      <circle cx="80" cy="55" r="48" fill="#FDA4AF" fillOpacity="0.12" />
      <circle cx="80" cy="55" r="40" stroke="#FDA4AF" strokeWidth="1.5" strokeDasharray="4 3" />
      <rect x="52" y="27" width="56" height="56" rx="16" fill="#FDA4AF" stroke="#9F1239" strokeWidth="1.5" />
      <rect x="57" y="32" width="46" height="46" rx="12" fill="#FFFFFF" fillOpacity="0.4" stroke="#9F1239" strokeWidth="1" strokeOpacity="0.25" />
      <g transform="translate(67, 42)">
        <path d="M6 5 L20 5 M10 5 V3 C10 2.45 10.45 2 11 2 H15 C15.55 2 16 2.45 16 3 V5" stroke="#9F1239" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7.5 7 L8.5 21 C8.5 22.1 9.4 23 10.5 23 H15.5 C16.6 23 17.5 22.1 17.5 21 L18.5 7" stroke="#9F1239" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="11" y1="10" x2="11" y2="19" stroke="#9F1239" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="15" y1="10" x2="15" y2="19" stroke="#9F1239" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function WarningIllustration({ className = 'w-28 h-20' }) {
  return (
    <svg viewBox="0 0 160 110" fill="none" xmlns="http://www.w3.org/2000/svg" className={`mx-auto select-none ${className}`} aria-hidden="true">
      <circle cx="80" cy="55" r="48" fill="#FDE68A" fillOpacity="0.14" />
      <circle cx="80" cy="55" r="40" stroke="#FDE68A" strokeWidth="1.5" strokeDasharray="4 3" />
      <rect x="52" y="27" width="56" height="56" rx="16" fill="#FDE68A" stroke="#854D0E" strokeWidth="1.5" />
      <path d="M80 41V59" stroke="#854D0E" strokeWidth="3" strokeLinecap="round" />
      <circle cx="80" cy="67" r="2.2" fill="#854D0E" />
    </svg>
  );
}

export function LogoutIllustration({ className = 'w-28 h-20' }) {
  return (
    <svg viewBox="0 0 160 110" fill="none" xmlns="http://www.w3.org/2000/svg" className={`mx-auto select-none ${className}`} aria-hidden="true">
      <circle cx="80" cy="55" r="48" fill="#FED7AA" fillOpacity="0.14" />
      <circle cx="80" cy="55" r="40" stroke="#FED7AA" strokeWidth="1.5" strokeDasharray="4 3" />
      <rect x="52" y="27" width="56" height="56" rx="16" fill="#FED7AA" stroke="#9A3412" strokeWidth="1.5" />
      <path d="M75 43H69C67.9 43 67 43.9 67 45V65C67 66.1 67.9 67 69 67H75" stroke="#9A3412" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M85 49L92 55L85 61M92 55H75" stroke="#9A3412" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function InfoIllustration({ className = 'w-28 h-20' }) {
  return (
    <svg viewBox="0 0 160 110" fill="none" xmlns="http://www.w3.org/2000/svg" className={`mx-auto select-none ${className}`} aria-hidden="true">
      <circle cx="80" cy="55" r="48" fill="#BAE6FD" fillOpacity="0.14" />
      <circle cx="80" cy="55" r="40" stroke="#BAE6FD" strokeWidth="1.5" strokeDasharray="4 3" />
      <rect x="52" y="27" width="56" height="56" rx="16" fill="#BAE6FD" stroke="#0369A1" strokeWidth="1.5" />
      <circle cx="80" cy="44" r="2.2" fill="#0369A1" />
      <path d="M80 51V67" stroke="#0369A1" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function SuccessIllustration({ className = 'w-28 h-20' }) {
  return (
    <svg viewBox="0 0 160 110" fill="none" xmlns="http://www.w3.org/2000/svg" className={`mx-auto select-none ${className}`} aria-hidden="true">
      <circle cx="80" cy="55" r="48" fill="#34D399" fillOpacity="0.14" />
      <circle cx="80" cy="55" r="40" stroke="#34D399" strokeWidth="1.5" strokeDasharray="4 3" />
      <rect x="52" y="27" width="56" height="56" rx="16" fill="#34D399" stroke="#064E3B" strokeWidth="1.5" />
      <path d="M69 55.5L76.5 63L91 47" stroke="#064E3B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
