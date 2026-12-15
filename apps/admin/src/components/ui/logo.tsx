import React from 'react';

interface LogoProps {
  className?: string;
  height?: number;
}

export function OpenHireLogo({ className = '', height = 36 }: LogoProps) {
  return (
    <img
      src="/logo.svg"
      alt="OpenHire"
      className={className}
      style={{ height, width: 'auto', filter: 'brightness(0) invert(1)' }}
      draggable={false}
    />
  );
}
